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
const { proPlates } = require('./pro-plates');

const root = path.join(__dirname, '..');
const source = path.join(root, 'pro', 'app');
const SKIP = new Set(['package.json', '.DS_Store']);

function filesIn(directory, base = '') {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => SKIP.has(entry.name) ? []
    : entry.isDirectory() ? filesIn(path.join(directory, entry.name), base + entry.name + '/') : [base + entry.name]).sort();
}

const catalogue = JSON.parse(fs.readFileSync(path.join(source, 'platform', 'catalogue.json'), 'utf8')).editions;
// Written at each build beside the catalogue: the covers and colours the site
// gives these books (scripts/pro-plates.js).
const written = new Map([['platform/plates.json', JSON.stringify(proPlates(catalogue))]]);
const files = filesIn(source);
const contents = name => written.has(name) ? written.get(name) : fs.readFileSync(path.join(source, name));
const version = crypto.createHash('sha256').update([...files, ...written.keys()].map(name =>
  name + ':' + crypto.createHash('sha256').update(contents(name)).digest('hex')).join('\n')).digest('hex').slice(0, 12);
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
  for (const name of [...files, ...written.keys()]) {
    const target = path.join(outDir, base, name);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, contents(name));
  }
}

// ---- Before and after launch ---------------------------------------------------

// scripts/pro-config.json says whether Pro is public. Until it is, the pages are
// built (so they can be tried) but nothing links to them and search engines are
// told to leave them out. ASTOR_PRO_PREVIEW=1 builds the site as it will be.
const config = JSON.parse(fs.readFileSync(path.join(__dirname, 'pro-config.json'), 'utf8'));
const proPublic = config.public === true || process.env.ASTOR_PRO_PREVIEW === '1';
if (config.public === true && !config.seller) {
  throw new Error('scripts/pro-config.json: Astor Pro cannot be public until "seller" gives the legal name and postal address of whoever sells it.');
}
const escape = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Words about Pro on other pages are kept between comments until it is public. */
function useProLaunch(html) {
  html = proPublic ? html.replace(/<!--\/?pro-->/g, '') : html.replace(/<!--pro-->[\s\S]*?<!--\/pro-->/g, '');
  return html.replace('<!--pro-seller-->', config.seller
    ? 'Astor Pro is published by ' + escape(config.seller) + '.'
    : 'The name and postal address of the publisher will be printed here before membership opens.');
}

/** The pages at /pro/ and /pro/terms/ are for search engines only once public. */
function hideProPage(html, href) {
  return proPublic || !/^\/pro\//.test(href) || /name="robots"/.test(html) ? html : html.replace('</head>', '<meta name="robots" content="noindex, follow"></head>');
}

/** Where on this site each printed book can be read, by the book page's address. */
const proBooks = new Map();
if (proPublic) {
  for (const book of catalogue) if (book.href) proBooks.set(book.href, { key: book.key, notes: book.noteCount, sample: book.sample });
}

module.exports = { copyProApp, useProApp, useProLaunch, hideProPage, proPublic, proBooks, proAppBase: base };
