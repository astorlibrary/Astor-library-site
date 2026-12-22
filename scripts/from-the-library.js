'use strict';

// From the Library: six books for the homepage, changing every other Monday.
//
// This works out the selections for the next twenty years and writes them to
// assets/from-the-library.json. The page finds the current one by the date
// (assets/astor/from-the-library.js), so nothing has to be published, edited
// or deployed for the six to change.
//
// How a fortnight's six are chosen:
//
//   The catalogue is kept as queues, one for each colour the covers are
//   printed in: the collections, with the Shakespeare Apocrypha apart. Each
//   fortnight takes one book from Shakespeare, one from the Victorian, one
//   from the American and one from the Modern queue, and two from the smaller
//   collections in turn. The six are therefore always of six colours, and from
//   at least five periods.
//
//   The book at the head of a queue is taken and goes to the back, so every
//   book has its turn before any has a second. No title is favoured.
//
//   A book is passed over, and keeps its place, in a fortnight when it is on
//   the shelf of any seasonal feature the homepage shows in those two weeks,
//   or is the subject of the close reading, or shares an author with a book
//   already chosen.
//
// Left out altogether: a second edition of a work that has its own page (the
// Expanded Scholarly Editions and the volumes under "leaveOut" in
// homepage.json), and the books in the homepage's own Study guides band, which
// are printed directly below. A book published after the start joins the back
// of its queue on its publication date, so adding one does not disturb the
// fortnights already settled.
//
//   node scripts/from-the-library.js 2027      prints a year's selections

const fs = require('fs');
const path = require('path');
const { homepage, calendar, closeReadingPlan } = require('./homepage-data');
const { discovery, coverThumb, parseDay, buildDate } = require('./editorial-data');
const { astorHomeCalendar } = require('./home-calendar-rules');
const { astorHomeFeature } = require('./home-feature-rules');
const { selection } = require('../assets/astor/from-the-library.js');

const root = path.join(__dirname, '..');
const FILE = path.join(root, 'assets', 'from-the-library.json');

const START = '2026-12-21'; // a Monday
const DAYS = 14;
const FORTNIGHTS = 520;
const SIZE = 6;
const DAY = 864e5;

const settings = homepage.fromTheLibrary;
const colours = JSON.parse(fs.readFileSync(path.join(root, 'assets', 'edition-colours.json'), 'utf8'));
const formats = require('./book-formats.json');
const catalogue = new Map((discovery.books || []).map(book => [book.href, book]));
const slugOf = href => href.split('/')[2];

const iso = date => date.toISOString().slice(0, 10);
const utc = text => new Date(text + 'T00:00:00Z');
const later = (text, days) => iso(new Date(utc(text).getTime() + days * DAY));
// The calendar rules read a date's local parts.
const local = text => { const [y, m, d] = text.split('-').map(Number); return new Date(y, m - 1, d); };

// An anthology's contributors are listed on its own page; here, the first
// and "and others".
const names = book => String(book.author || '').split(/,\s*/).filter(Boolean);
const shortAuthor = text => { const list = String(text || '').split(/,\s*/); return list.length > 2 ? list[0] + ' and others' : text; };

function studyBand() {
  const { loadBooks } = require('./book-data');
  const guides = new Map(loadBooks().map(guide => [guide.slug, guide.href]));
  return homepage.study.guides.map(slug => guides.get(slug));
}

function guided() {
  const { loadBooks } = require('./book-data');
  return new Set(loadBooks().map(guide => guide.href));
}

// The work a seasonal shelf shows, whichever of its editions is on it.
const standard = href => href.replace(/-expanded-scholarly-edition\/$/, '/');

function eligible() {
  const out = new Set([...settings.leaveOut, ...studyBand()]);
  for (const href of out) if (!catalogue.has(href)) throw new Error('From the Library leaves out a book that is not in the catalogue: ' + href);
  return [...catalogue.values()].filter(book => !out.has(book.href) && standard(book.href) === book.href);
}

// Shakespeare's own works stay in one queue whatever their cover: Edward III
// is printed in the purple of the Apocrypha but is his on the title page.
function queueOf(book) {
  if (book.collection !== 'Shakespeare') return book.collection;
  return names(book).includes('William Shakespeare') ? 'Shakespeare' : 'Shakespeare Apocrypha';
}
const LARGE = ['Shakespeare', 'Victorian', 'American Classics', 'Modern Classics'];

function rgb(hex) { return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); }
function groundOf(book) {
  const colour = colours[slugOf(book.href)];
  if (!colour) throw new Error('No cover colour recorded for ' + book.href);
  return colour.ground;
}
function contrast(a, b) {
  const [p, q] = [rgb(groundOf(a)), rgb(groundOf(b))];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}
// The covers of a collection share a colour, so the queue names it, except for
// Edward III: its purple belongs with the Apocrypha.
function colourOf(book) {
  return book.collection === 'Shakespeare' && rgb(groundOf(book))[0] < 128 ? 'Shakespeare Apocrypha' : queueOf(book);
}
// A book is not shown again for at least this many fortnights.
const REST = 8;

// A fixed shuffle: the same catalogue always gives the same order.
function hash(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;
  return h >>> 0;
}
// In that order, but with books by one author kept apart.
function shuffled(books) {
  const waiting = books.slice().sort((a, b) => hash(a.href) - hash(b.href));
  const out = [];
  while (waiting.length) {
    const recent = out.slice(-3).flatMap(names).filter(name => name !== 'William Shakespeare');
    const at = waiting.findIndex(book => !names(book).some(name => recent.includes(name)));
    out.push(waiting.splice(Math.max(at, 0), 1)[0]);
  }
  return out;
}

// The books the homepage shows elsewhere during a fortnight. A day is added
// at each end, because the seasonal feature follows the reader's own clock.
const shelves = new Map(calendar.themes.map(theme => {
  const { seasons } = require('./seasonal-helpers');
  const source = theme.season ? seasons.find(season => season.slug === theme.season).home : theme.feature;
  return [theme.slug, source.shelf.map(item => standard(item.href))];
}));
const readings = new Map((discovery.passages || []).map(passage => [slugOf(passage.href), passage.relatedBooks || []]));
function elsewhere(from) {
  const shown = new Set();
  for (let day = -1; day <= DAYS; day++) {
    const date = local(later(from, day));
    for (const href of shelves.get(astorHomeCalendar(date, calendar).theme) || []) shown.add(href);
    for (const href of readings.get(astorHomeFeature(date, closeReadingPlan)) || []) shown.add(standard(href));
  }
  for (const pick of homepage.recommendations || []) {
    const [start, end] = [parseDay(pick.from), parseDay(pick.to)];
    if (start && end && local(from) <= end && local(later(from, DAYS)) >= start) for (const href of pick.books || []) shown.add(standard(href));
  }
  return shown;
}

// A book named for a festival comes out only in its part of the year.
function inItsTime(book, from) {
  const months = settings.onlyBetween[book.href];
  if (!months) return true;
  const to = later(from, DAYS - 1);
  return from.slice(0, 4) === to.slice(0, 4) && from.slice(5) >= months[0] && to.slice(5) <= months[1];
}

function published(book) {
  const dates = (formats[slugOf(book.href)] || []).map(format => parseDay(format.published)).filter(Boolean);
  if (!dates.length) return '';
  const first = new Date(Math.min(...dates));
  return [first.getFullYear(), String(first.getMonth() + 1).padStart(2, '0'), String(first.getDate()).padStart(2, '0')].join('-');
}

// Left to right with each cover beside one unlike it; on a phone the six
// stand three across, so the cover above counts as well.
function arranged(lead, others) {
  let best = null, bestScore = -1;
  const place = (row, rest) => {
    if (!rest.length) {
      let score = 0, least = Infinity;
      for (let i = 1; i < row.length; i++) { const c = contrast(row[i - 1], row[i]); score += c; least = Math.min(least, c); }
      for (let i = 3; i < row.length; i++) score += contrast(row[i - 3], row[i]) / 2;
      score += least * 3;
      if (score > bestScore) { best = row; bestScore = score; }
      return;
    }
    rest.forEach((book, i) => place(row.concat(book), rest.filter((_, j) => j !== i)));
  };
  place([lead], others);
  return best;
}

function plan() {
  const all = eligible();
  const withGuide = guided();
  const joining = all.filter(book => published(book) > START).sort((a, b) => published(a) < published(b) ? -1 : 1);
  const queues = new Map();
  for (const book of shuffled(all.filter(book => !joining.includes(book)))) {
    const name = queueOf(book);
    if (!queues.has(name)) queues.set(name, []);
    queues.get(name).push(book);
  }
  const credit = new Map();   // the smaller collections' turns
  const led = new Map();      // how often a book has stood first
  const last = new Map();     // the fortnight a book was last shown
  const out = [];

  for (let turn = 0; turn < FORTNIGHTS; turn++) {
    const from = later(START, turn * DAYS);
    while (joining.length && published(joining[0]) <= from) {
      const book = joining.shift(), name = queueOf(book);
      if (!queues.has(name)) queues.set(name, []);
      queues.get(name).push(book);
    }
    const busy = elsewhere(from);
    const six = [];
    const fits = book => !busy.has(book.href) && inItsTime(book, from) && turn - (last.get(book) ?? -99) > REST &&
      !six.some(other => names(other).some(name => names(book).includes(name)) || colourOf(other) === colourOf(book));
    const take = name => {
      const queue = queues.get(name);
      // A festival's own book goes first while its weeks last.
      let at = queue.findIndex(book => settings.onlyBetween[book.href] && fits(book) && turn - (last.get(book) ?? -99) > 20);
      if (at === -1) at = queue.findIndex(fits);
      if (at === -1) return false;
      const [book] = queue.splice(at, 1);
      queue.push(book);
      six.push(book);
      last.set(book, turn);
      return true;
    };

    // Two from the smaller collections, each collection as often as its size
    // earns, spread evenly through the year.
    const small = [...queues.keys()].filter(name => !LARGE.includes(name)).sort();
    const total = small.reduce((sum, name) => sum + queues.get(name).length, 0);
    for (let n = 0; n < 2; n++) {
      for (const name of small) credit.set(name, (credit.get(name) || 0) + queues.get(name).length);
      const order = small.slice().sort((a, b) => credit.get(b) - credit.get(a) || (a < b ? -1 : 1));
      const chosen = order.find(take);
      if (!chosen) throw new Error('From the Library has too few books for the fortnight of ' + from);
      credit.set(chosen, credit.get(chosen) - total);
    }
    for (const name of LARGE) if (!take(name)) throw new Error('From the Library has no ' + name + ' book for the fortnight of ' + from);

    // The first of the six also stands beside the Books menu. It goes to the
    // one that has been there least, and before that to a book without a
    // study guide, which has fewer ways to be found.
    const lead = six.slice().sort((a, b) =>
      (led.get(a) || 0) + withGuide.has(a.href) - (led.get(b) || 0) - withGuide.has(b.href) || hash(a.href + turn) - hash(b.href + turn))[0];
    led.set(lead, (led.get(lead) || 0) + 1);
    out.push(arranged(lead, six.filter(book => book !== lead)));
  }
  return out;
}

// A selection made by hand in homepage.json takes the place of the automatic
// one between its dates.
function overrides() {
  return (settings.overrides || []).map(set => {
    const valid = text => /^\d{4}-\d{2}-\d{2}$/.test(text || '') && iso(utc(text)) === text;
    if (!valid(set.from) || !valid(set.to) || set.from > set.to) throw new Error('A From the Library override needs "from" and "to" dates, as YYYY-MM-DD: ' + JSON.stringify(set));
    const list = (set.books || []).map(href => {
      const book = catalogue.get(href);
      if (!book) throw new Error('A From the Library override names a book that is not in the catalogue: ' + href);
      return book;
    });
    if (list.length !== SIZE || new Set(list.map(book => standard(book.href))).size !== SIZE) throw new Error('A From the Library override needs six different works: ' + set.from);
    return { from: set.from, to: set.to, books: list };
  });
}

let made = null;
function rotation() {
  if (made) return made;
  const turns = plan(), byHand = overrides();
  const used = new Set([...turns, ...byHand.map(set => set.books)].flat());
  const books = [...used].sort((a, b) => a.href < b.href ? -1 : 1);
  const index = new Map(books.map((book, i) => [book, i]));
  made = {
    start: START,
    days: DAYS,
    overrides: byHand.map(set => ({ from: set.from, to: set.to, books: set.books.map(book => index.get(book)) })),
    books: books.map(book => ({ href: book.href, title: book.title, author: shortAuthor(book.author), cover: coverThumb(book.image) })),
    fortnights: turns.map(six => six.map(book => index.get(book)))
  };
  return made;
}

function write() {
  const data = rotation();
  const lines = list => list.map(item => '    ' + JSON.stringify(item)).join(',\n');
  fs.writeFileSync(FILE, '{\n  "start": ' + JSON.stringify(data.start) + ',\n  "days": ' + data.days +
    ',\n  "overrides": ' + JSON.stringify(data.overrides) +
    ',\n  "books": [\n' + lines(data.books) + '\n  ],\n  "fortnights": [\n' + lines(data.fortnights) + '\n  ]\n}\n');
  return data;
}

// What the build prints: the day's six, and the days between which they are
// right, so that the page knows when to look for the next.
function onDay(date = buildDate()) {
  const data = rotation();
  const today = iso(new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())));
  const now = selection(data, today);
  let from = today, until = later(today, 1);
  while (selection(data, later(from, -1)).key === now.key) from = later(from, -1);
  while (selection(data, until).key === now.key) until = later(until, 1);
  return { from, until, key: now.key, books: now.books };
}

module.exports = { rotation, write, onDay, eligible, elsewhere, queueOf, colourOf, inItsTime, START, DAYS, FORTNIGHTS, FILE };

if (require.main === module) {
  const year = process.argv[2] || String(new Date().getFullYear());
  let day = later(START, 0);
  while (day.slice(0, 4) < year) day = later(day, DAYS);
  for (; day.slice(0, 4) === year; day = later(day, DAYS)) {
    console.log(day + '  ' + selection(rotation(), day).books.map(book => book.title).join(' | '));
  }
}
