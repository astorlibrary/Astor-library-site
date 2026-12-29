// What Astor Pro takes from the rest of the site, so that a book looks the
// same in both: its cover, the colour its page opens on, its study guide, and
// the colours of the collections. Worked out at each build from the same
// records the book pages use, so a new cover or colour reaches Pro by itself.
const fs = require('fs');
const path = require('path');
const { COLLECTIONS } = require('./homepage-sections');
const { coverThumb, discovery } = require('./editorial-data');

const root = path.join(__dirname, '..');
const json = name => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
const colours = json('assets/edition-colours.json');
const COLOUR = /^#[0-9a-f]{6}$/i;

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The tones of plateAttributes in book-page.js: what the band behind a cover is darkened by. */
function plate(slug) {
  const ground = colours[slug] && colours[slug].ground;
  if (!COLOUR.test(ground || '')) return {};
  const light = luminance(ground);
  return { colour: ground, tone: light > 0.5 ? 'pale' : light > 0.2 ? 'mid' : 'deep' };
}

const exists = address => fs.existsSync(path.join(root, decodeURIComponent(address)));

function books(catalogue) {
  const pages = new Map((discovery.books || []).map(book => [book.href, book]));
  const plates = {};
  for (const book of catalogue) {
    const page = pages.get(book.href);
    if (!page) continue;
    const slug = book.href.split('/')[2];
    const cover = coverThumb(page.image || page.cover);
    const small = String(cover).replace(/\.jpg$/, '-360.jpg');
    const guide = [slug, slug.replace(/^the-/, '')].map(name => '/guides/' + name + '/').find(href => exists(href + 'index.html'));
    plates[book.key] = {
      ...plate(slug),
      ...(/^\/assets\/book-thumbs\//.test(cover) && exists(cover) ? { cover, ...(small !== cover && exists(small) ? { small } : {}) } : {}),
      ...(guide ? { guide } : {})
    };
  }
  return plates;
}

function collections() {
  return Object.fromEntries(COLLECTIONS.map(([href, name, slug]) => {
    const { colour } = plate(slug);
    return [name, { href, colour, light: 1.05 / (luminance(colour) + 0.05) < 4.5 }];
  }));
}

module.exports = { proPlates: catalogue => ({ books: books(catalogue), collections: collections() }) };
