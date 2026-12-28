// Publishes the Astor Pro reader.
//
// pro/app/ is copied to an address that carries a fingerprint of its contents,
// so browsers can keep it for good and an open page never mixes two versions.
// The reader's page (pro/read/) keeps its own plain shell, without the site's
// masthead; the other pages go through the ordinary build. No book is here:
// the editions are kept in Cloudflare (docs/ASTOR-PRO.md).
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const source = path.join(root, 'pro', 'app');
const SKIP = new Set(['package.json', '.DS_Store']);

function filesIn(directory, base = '') {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => SKIP.has(entry.name) ? []
    : entry.isDirectory() ? filesIn(path.join(directory, entry.name), base + entry.name + '/') : [base + entry.name]).sort();
}

const files = filesIn(source);
const version = crypto.createHash('sha256').update(files.map(name =>
  name + ':' + crypto.createHash('sha256').update(fs.readFileSync(path.join(source, name))).digest('hex')).join('\n')).digest('hex').slice(0, 12);
const base = '/pro/app/' + version + '/';

// Everything a script imports, so the browser can fetch the lot at once.
function imports(entry, seen = new Set()) {
  if (seen.has(entry)) return seen;
  seen.add(entry);
  const text = fs.readFileSync(path.join(source, entry), 'utf8');
  for (const match of text.matchAll(/\bimport\s*(?:[\w*{}\s,$]+\bfrom\s*)?\(?['"](\.{1,2}\/[^'"]+)['"]/g)) {
    imports(path.posix.normalize(path.posix.join(path.posix.dirname(entry), match[1])), seen);
  }
  return seen;
}

/** Points a page at this version of the reader and lists its scripts. */
function useProApp(html) {
  if (!html.includes('/pro/app/')) return html;
  const entry = html.match(/<script type="module" src="\/pro\/app\/([^"]+)"/);
  const preloads = entry ? [...imports(entry[1])].filter(name => name !== entry[1]).map(name => '<link rel="modulepreload" href="/pro/app/' + name + '">').join('') : '';
  return html.replace(/(<script type="module" src="\/pro\/app\/)/, preloads + '$1')
    .replace(/((?:href|src)=")\/pro\/app\//g, '$1' + base);
}

function copyProApp(outDir) {
  for (const name of files) {
    const target = path.join(outDir, base, name);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(source, name), target);
  }
}

module.exports = { copyProApp, useProApp, proAppBase: base };
