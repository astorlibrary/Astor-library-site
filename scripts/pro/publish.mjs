#!/usr/bin/env node
// Publishes the Astor Pro library from a private folder.
//
//   node scripts/pro/publish.mjs <folder>            check, and say what would change
//   node scripts/pro/publish.mjs <folder> --write    also write the public files here
//                                                    (catalogue, covers, samples)
//   node scripts/pro/publish.mjs <folder> --upload   also send the private files to
//                                                    Cloudflare (needs `wrangler login`)
//
// The folder holds platform/catalogue.json, content/ and assets/, as the Astor
// Pro project does. It must be outside this repository, which is public. Only
// files that have changed are sent; what was last sent is noted in the folder,
// in .astor-pro-published.json. The free plan allows 1,000 changes a day.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { catalogueEntry, hashOf, hasSample, privateFiles, readLibrary, sampleOf } from './library.mjs';

const root = path.resolve(import.meta.dirname, '..', '..');
const args = process.argv.slice(2);
const folder = args.find(arg => !arg.startsWith('--'));
const has = name => args.includes(`--${name}`);
const DAILY = 1000;

function stop(message) { console.error(message); process.exit(1); }
if (!folder) stop('Say which folder the editions are in: node scripts/pro/publish.mjs <folder>');
const source = path.resolve(folder);
if (source === root || source.startsWith(root + path.sep)) stop('Keep the editions outside this repository: it is public.');

console.log(`Reading ${source}`);
const library = readLibrary(source);
if (library.problems.length) stop(`\n${library.problems.length} to put right before publishing:\n  ${library.problems.join('\n  ')}`);
console.log(`${library.editions.size} editions, all in order.`);
if (library.held.length) console.log(`Held back, and not published: ${library.held.join(', ')}`);

// ---- The public files ---------------------------------------------------------

// pro/links.json says which page of the website sells each edition's printed book.
const links = JSON.parse(fs.readFileSync(path.join(root, 'pro', 'links.json'), 'utf8'));
const books = library.catalogue.editions.map(book => ({ ...catalogueEntry(book, library.editions.get(book.key).edition), ...(links[book.key] ? { href: links[book.key] } : {}) }));
const unlinked = books.filter(book => !book.href).map(book => book.key);
if (unlinked.length) console.log(`Not in pro/links.json, so without a link to a book page: ${unlinked.join(', ')}`);
const publicFiles = new Map([[path.join('pro', 'app', 'platform', 'catalogue.json'), JSON.stringify({ ...library.catalogue, editions: books }) + '\n']]);
for (const book of books) {
  if (book.cover) publicFiles.set(path.join('pro', 'app', book.cover), fs.readFileSync(path.join(source, book.cover)));
  if (hasSample(book.key)) publicFiles.set(path.join('pro', 'samples', `${book.key}.json`), JSON.stringify(sampleOf(library.editions.get(book.key).edition)) + '\n');
}
const stale = [path.join('pro', 'samples'), path.join('pro', 'app', 'assets', 'covers')]
  .flatMap(directory => fs.existsSync(path.join(root, directory)) ? fs.readdirSync(path.join(root, directory)).map(name => path.join(directory, name)) : [])
  .filter(name => !publicFiles.has(name));
const changed = [...publicFiles].filter(([name, body]) => {
  const file = path.join(root, name);
  return !fs.existsSync(file) || !fs.readFileSync(file).equals(Buffer.from(body));
});
console.log(`\nPublic files: ${changed.length} to write, ${stale.length} to remove.`);
if (has('write')) {
  for (const [name, body] of changed) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), body);
  }
  for (const name of stale) fs.rmSync(path.join(root, name));
  console.log('Written. Look them over, commit them and publish the site as usual.');
}

// ---- The private files ----------------------------------------------------------

if (has('write') && !has('upload') && !has('stage')) process.exit(0);

const files = privateFiles(source, library);
const noteFile = path.join(source, '.astor-pro-published.json');
const published = fs.existsSync(noteFile) ? JSON.parse(fs.readFileSync(noteFile, 'utf8')) : {};
const mark = file => hashOf(JSON.stringify(file.metadata));
// The manifest goes last: until it arrives, readers go on using the index it
// replaces.
const send = [...files].filter(([name, file]) => published[name] !== mark(file)).sort(([a], [b]) => (a === 'search/manifest.json') - (b === 'search/manifest.json'));
const drop = Object.keys(published).filter(name => !files.has(name));
const size = [...files.values()].reduce((sum, file) => sum + file.body.length, 0);
console.log(`\nPrivate files: ${files.size}, ${(size / 1e6).toFixed(0)} MB. ${send.length} to send, ${drop.length} to remove.`);
if (send.length > DAILY) console.log(`That is more than the free plan’s ${DAILY} changes a day. The first ${DAILY} go today; run this again tomorrow for the rest.`);

if (has('upload') && (send.length || drop.length)) {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'astor-pro-'));
  // Small batches, each tried again if the connection drops.
  const wrangler = (...parts) => {
    for (let attempt = 1; ; attempt += 1) {
      try { return execFileSync('npx', ['wrangler', 'kv', ...parts, '--binding', 'PRO_CONTENT', '--remote'], { cwd: root, stdio: 'inherit' }); }
      catch (error) {
        if (attempt === 6) throw error;
        console.log(`That did not go through. Trying again in ${attempt * 5} seconds.`);
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, attempt * 5000);
      }
    }
  };
  const save = () => fs.writeFileSync(noteFile, JSON.stringify(published, null, 1) + '\n');
  try {
    let batch = [], bytes = 0, number = 0;
    const flush = () => {
      if (!batch.length) return;
      const file = path.join(temporary, `batch-${number += 1}.json`);
      fs.writeFileSync(file, JSON.stringify(batch.map(([name, item]) => ({ key: name, value: item.body.toString('base64'), base64: true, metadata: item.metadata }))), { mode: 0o600 });
      wrangler('bulk', 'put', file);
      for (const [name, item] of batch) published[name] = mark(item);
      save(); batch = []; bytes = 0;
    };
    for (const entry of send.slice(0, DAILY)) {
      if (bytes + entry[1].body.length > 6e6 || entry[0] === 'search/manifest.json') flush();
      batch.push(entry); bytes += entry[1].body.length;
    }
    flush();
    if (drop.length && send.length <= DAILY) {
      const file = path.join(temporary, 'remove.json');
      fs.writeFileSync(file, JSON.stringify(drop.slice(0, DAILY)));
      wrangler('bulk', 'delete', file, '--force');
      for (const name of drop.slice(0, DAILY)) delete published[name];
      save();
    }
    console.log('\nSent.');
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
} else if (has('stage')) {
  // For testing without Cloudflare: the store as a folder.
  const target = path.resolve(args[args.indexOf('--stage') + 1] || '');
  if (target.startsWith(root + path.sep) || target === source) stop('Choose a folder outside this repository for --stage.');
  for (const [name, file] of files) {
    fs.mkdirSync(path.dirname(path.join(target, name)), { recursive: true });
    fs.writeFileSync(path.join(target, name), file.body);
  }
  fs.writeFileSync(path.join(target, 'metadata.json'), JSON.stringify(Object.fromEntries([...files].map(([name, file]) => [name, file.metadata]))));
  console.log(`Staged in ${target}`);
}
