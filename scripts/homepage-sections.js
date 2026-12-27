'use strict';

// The parts of the homepage that are not the opening feature or the close
// reading of the week: any recommendation in season, the six books From the
// Library, the study guides and the way into the catalogue.
// rebuild-homepage.js writes them into index.html, and build-static.js
// writes the date-dependent ones again on the day it runs.

const fs = require('fs');
const path = require('path');
const { homepage } = require('./homepage-data');
const { discovery, coverThumb, buildDate, parseDay } = require('./editorial-data');
const { onDay } = require('./from-the-library');

const root = path.join(__dirname, '..');
const esc = value => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// An anthology's contributors are listed on its own page; here, the first
// and "and others".
const shortAuthor = text => { const names = String(text || '').split(/,\s*/); return names.length > 2 ? names[0] + ' and others' : text; };
const books = new Map((discovery.books || []).map(book => [book.href, book]));
const colours = JSON.parse(fs.readFileSync(path.join(root, 'assets', 'edition-colours.json'), 'utf8'));

function thumb(image, width) {
  const src = coverThumb(image);
  const small = src.replace(/\.jpg$/, '-360.jpg');
  const hasSmall = src.startsWith('/assets/book-thumbs/') && fs.existsSync(path.join(root, small.slice(1)));
  return '<img src="' + esc(hasSmall && width <= 120 ? small : src) + '"' +
    (hasSmall && width > 120 ? ' srcset="' + esc(small) + ' 320w, ' + esc(src) + ' 640w" sizes="(max-width: 560px) 45vw, ' + width + 'px"' : '') +
    ' alt="" width="' + width + '" height="' + Math.round(width * 1.5) + '" loading="lazy" decoding="async">';
}

// Six books that change every other Monday (scripts/from-the-library.js). The
// reader's browser fills the same six places again once their fortnight is
// over (assets/astor/from-the-library.js), so the page needs no deploy.
function fromTheLibraryHtml(on = buildDate()) {
  const { from, books: six } = onDay(on);
  return '<section class="al-section al-library" data-library-day="' + from + '" aria-labelledby="home-library-title"><div class="al-wrap">' +
    '<div class="al-section-head"><h2 id="home-library-title">From the Library</h2><a class="al-arrow" href="/library/">All books</a></div>' +
    '<ul class="al-library-list">' + six.map((book, i) =>
      '<li data-library-place="' + i + '"><a href="' + esc(book.href) + '"><span class="al-library-cover">' + thumb(books.get(book.href).image, 220) + '</span>' +
      '<strong>' + esc(book.title) + '</strong><span class="al-library-author" data-library-author>' + esc(book.author) + '</span></a></li>').join('') +
    '</ul></div></section>';
}

// A recommendation is shown between its dates, or not at all. Each is
// written by hand in homepage.json: a heading, a sentence, and the books.
function picksHtml(on = buildDate()) {
  const day = on.getFullYear() * 10000 + (on.getMonth() + 1) * 100 + on.getDate();
  const stamp = text => { const d = parseDay(text); return d ? d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() : null; };
  const current = (homepage.recommendations || []).filter(pick => {
    const from = stamp(pick.from), to = stamp(pick.to);
    return from && to && day >= from && day <= to;
  });
  return current.map((pick, i) => {
    const shelf = (pick.books || []).map(href => books.get(href)).filter(Boolean);
    if (!shelf.length) throw new Error('A recommendation in homepage.json names no book in the catalogue: ' + pick.heading);
    return '<section class="al-section al-pick" aria-labelledby="home-pick-' + i + '"><div class="al-wrap"><div class="al-pick-grid">' +
      '<div class="al-pick-copy"><h2 id="home-pick-' + i + '">' + esc(pick.heading) + '</h2>' + (pick.text ? '<p>' + esc(pick.text) + '</p>' : '') +
      (pick.link ? '<p><a class="al-arrow" href="' + esc(pick.link.href) + '">' + esc(pick.link.text) + '</a></p>' : '') + '</div>' +
      '<ul class="al-pick-books">' + shelf.map(book => '<li><a href="' + esc(book.href) + '">' + thumb(book.image, 220) + '<strong>' + esc(book.title) + '</strong><span>' + esc(shortAuthor(book.author)) + '</span></a></li>').join('') + '</ul>' +
      '</div></div></section>';
  }).join('');
}

// The study guides chosen in homepage.json, and the ways into study.
function studyHtml() {
  const { loadBooks } = require('./book-data');
  const guides = new Map(loadBooks().map(guide => [guide.slug, guide]));
  const chosen = homepage.study.guides.map(slug => {
    const guide = guides.get(slug);
    if (!guide) throw new Error('homepage.json lists a study guide that does not exist: ' + slug);
    return { guide, book: books.get(guide.href) };
  });
  return '<section class="al-section al-study" aria-labelledby="home-study-title"><div class="al-wrap"><div class="al-study-grid">' +
    '<div><h2 id="home-study-title">Study guides</h2>' +
    '<p class="al-study-lead">Summaries, characters, themes and quotations, with revision quizzes for every guide.</p>' +
    '<p class="al-study-actions"><a class="al-button" href="/guides/">All ' + guides.size + ' guides</a><a class="al-arrow" href="/play/">Revision</a><a class="al-arrow" href="/today/">Today’s questions</a></p></div>' +
    '<ul class="al-study-guides">' + chosen.map(({ guide, book }) =>
      '<li><a href="/guides/' + esc(guide.slug) + '/">' + (book ? thumb(book.image, 56) : '') +
      '<span><strong>' + esc(String(guide.title).split(';')[0].trim()) + '</strong><span>' + esc(guide.author) + '</span></span></a></li>').join('') +
    '</ul></div></div></section>';
}

// The collections of the catalogue, each in the colour its covers are
// printed in (assets/edition-colours.json), read from one of its books.
const COLLECTIONS = [
  ['/ancient-epic/', 'Ancient & Epic', 'the-odyssey'],
  ['/renaissance-early-modern/', 'Renaissance & Early Modern', 'paradise-lost'],
  ['/shakespeare/', 'Shakespeare', 'hamlet'],
  ['/restoration-enlightenment/', 'Restoration & Enlightenment', 'gullivers-travels'],
  ['/romantic-regency/', 'Romantic & Regency', 'frankenstein'],
  ['/victorian/', 'Victorian', 'jane-eyre'],
  ['/american/', 'American Classics', 'moby-dick'],
  ['/modern/', 'Modern Classics', 'mrs-dalloway'],
  ['/russian/', 'Russian', 'the-brothers-karamazov']
];

// White type on the dark grounds, the house ink on the light ones.
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function browseHtml() {
  const counts = {};
  for (const book of discovery.books || []) counts[book.collection] = (counts[book.collection] || 0) + 1;
  const tiles = COLLECTIONS.map(([href, name, slug]) => {
    const ground = colours[slug] && colours[slug].ground;
    if (!ground) throw new Error('No cover colour for ' + slug + ', chosen for ' + name);
    const light = 1.05 / (luminance(ground) + 0.05) < 4.5;
    const count = counts[name] || 0;
    return '<li' + (light ? ' class="is-light"' : '') + '><a href="' + href + '" style="--swatch: ' + ground + '"><strong>' + esc(name) + '</strong>' + (count ? '<span>' + count + (count === 1 ? ' book' : ' books') + '</span>' : '') + '</a></li>';
  }).join('');
  return '<section class="al-section al-browse" aria-labelledby="home-browse-title"><div class="al-wrap"><div class="al-browse-grid">' +
    '<div><h2 id="home-browse-title">The catalogue</h2>' +
    '<p class="al-browse-lead">Complete texts in paperback and hardback, with notes and a summary of every chapter or scene.</p>' +
    '<p class="al-browse-actions"><a class="al-button" href="/library/">All ' + (discovery.books || []).length + ' books</a><a class="al-arrow" href="/authors/">Writers</a><a class="al-arrow" href="/hardbacks/">Hardbacks</a></p></div>' +
    '<ul class="al-browse-index">' + tiles + '</ul>' +
    '</div></div></section>';
}

module.exports = { fromTheLibraryHtml, picksHtml, studyHtml, browseHtml, COLLECTIONS };
