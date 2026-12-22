import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const library = require('../scripts/from-the-library.js');
const { selection } = require('../assets/astor/from-the-library.js');
const { calendar, homepage } = require('../scripts/homepage-data.js');
const { astorHomeCalendar } = require('../scripts/home-calendar-rules.js');
const { discovery } = require('../scripts/editorial-data.js');

const DAY = 864e5;
const data = JSON.parse(fs.readFileSync(new URL('../assets/from-the-library.json', import.meta.url), 'utf8'));
const catalogue = new Map(discovery.books.map(book => [book.href, book]));
const later = (iso, days) => new Date(Date.parse(iso + 'T00:00:00Z') + days * DAY).toISOString().slice(0, 10);
const turns = data.fortnights.map((six, i) => ({ from: later(data.start, i * data.days), six: six.map(n => data.books[n]) }));
const shelfOn = iso => {
  const [y, m, d] = iso.split('-').map(Number);
  const theme = calendar.themes.find(item => item.slug === astorHomeCalendar(new Date(y, m - 1, d), calendar).theme);
  const { seasons } = require('../scripts/seasonal-helpers.js');
  return (theme.season ? seasons.find(season => season.slug === theme.season).home : theme.feature).shelf.map(item => item.href);
};

test('the published list is the one the rules make', () => {
  assert.deepEqual(data, library.rotation());
  assert.equal(new Date(data.start + 'T00:00:00Z').getUTCDay(), 1, 'fortnights begin on a Monday');
  assert.ok(turns.length * 14 > 365 * 19, 'nearly twenty years are settled');
});

test('each fortnight has six works, by different writers, in six cover colours', () => {
  for (const { from, six } of turns) {
    const books = six.map(book => catalogue.get(book.href));
    assert.equal(new Set(books).size, 6, from);
    assert.equal(new Set(books.map(library.colourOf)).size, 6, from + ' repeats a colour');
    assert.ok(new Set(books.map(book => book.collection)).size >= 5, from + ' has too few periods');
    const writers = books.flatMap(book => book.author.split(/,\s*/));
    assert.equal(new Set(writers).size, writers.length, from + ' repeats a writer');
  }
});

test('no fortnight repeats a book from the seasonal shelf on any of its days', () => {
  for (const { from, six } of turns) {
    for (let day = 0; day < data.days; day++) {
      const shelf = shelfOn(later(from, day));
      for (const book of six) assert.ok(!shelf.includes(book.href), later(from, day) + ': ' + book.href);
    }
  }
});

test('one edition of each work: no scholarly or gathered volume', () => {
  for (const book of data.books) {
    assert.doesNotMatch(book.href, /expanded-scholarly-edition/);
    assert.ok(!homepage.fromTheLibrary.leaveOut.includes(book.href), book.href);
  }
});

test('the whole eligible catalogue takes its turn, and no book is favoured', () => {
  const shown = new Map(library.eligible().map(book => [book.href, []]));
  turns.forEach(({ six }, i) => six.forEach(book => shown.get(book.href).push(i)));
  for (const [href, at] of shown) {
    assert.ok(at.length, href + ' is never shown');
    assert.ok(at[0] < 52, href + ' waits more than two years for its first turn');
    for (let i = 1; i < at.length; i++) assert.ok(at[i] - at[i - 1] > 8, href + ' comes round too soon');
  }
  // Within a collection every book has had the same number of turns, or
  // nearly: those often on a seasonal shelf have fewer here.
  const guides = new Set(require('../scripts/book-data.js').loadBooks().map(guide => guide.href));
  const mean = list => list.reduce((sum, n) => sum + n, 0) / list.length;
  const counts = known => [...shown].filter(([href]) => guides.has(href) === known).map(([, at]) => at.length);
  assert.ok(mean(counts(false)) >= mean(counts(true)), 'books without a study guide have at least as many turns');
});

test('a book named for a festival is kept to its part of the year', () => {
  for (const { from, six } of turns) {
    for (const book of six) {
      const months = homepage.fromTheLibrary.onlyBetween[book.href];
      if (months) assert.ok(from.slice(5) >= months[0] && later(from, 13).slice(5) <= months[1], from + ' ' + book.title);
    }
  }
});

test('the selection holds for fourteen days and turns on a Monday, over the New Year too', () => {
  for (let i = 0; i < 80; i++) {
    const from = later(data.start, i * 14);
    const key = selection(data, from).key;
    for (let day = 0; day < 14; day++) assert.equal(selection(data, later(from, day)).key, key);
    assert.notEqual(selection(data, later(from, 14)).key, key);
  }
  assert.equal(selection(data, '2026-12-31').key, selection(data, '2027-01-01').key);
  // Beyond the list, and before it, a day still has six books.
  for (const day of ['2060-01-01', '2020-06-15']) assert.equal(selection(data, day).books.length, 6);
});

test('a selection made by hand is shown between its dates and not otherwise', () => {
  const byHand = { ...data, overrides: [{ from: '2027-03-01', to: '2027-03-10', books: [0, 1, 2, 3, 4, 5] }] };
  assert.equal(selection(byHand, '2027-02-28').key, selection(data, '2027-02-28').key);
  assert.deepEqual(selection(byHand, '2027-03-01').books, data.books.slice(0, 6));
  assert.deepEqual(selection(byHand, '2027-03-10').books, data.books.slice(0, 6));
  assert.deepEqual(selection(byHand, '2027-03-11'), selection(data, '2027-03-11'));
});

const haveDist = fs.existsSync('dist/index.html');
test('the built homepage shows covers, titles and authors only, after the close reading', { skip: !haveDist && 'run npm run build first' }, () => {
  const html = fs.readFileSync('dist/index.html', 'utf8');
  const section = html.match(/<section class="al-section al-library"[\s\S]*?<\/section>/)[0];
  assert.equal((section.match(/<li\b/g) || []).length, 6);
  assert.doesNotMatch(section, /<time|<p\b|Paperback|Hardback|Kindle|Published|recommend|favourite|bestsell/i);
  assert.ok(section.includes('href="/library/"'));
  assert.doesNotMatch(html, /Recently published/i);
  const order = ['al-feature ', 'al-feature-shelf', 'al-section al-reading', 'al-section al-library', 'al-section al-study', 'al-section al-browse', 'al-colophon'].map(name => html.indexOf('class="' + name));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  const menu = html.match(/<figure class="al-panel-figure" data-library-place="0"[\s\S]*?<\/figure>/)[0];
  assert.equal(menu.match(/href="([^"]+)"/)[1], section.match(/<li[^>]*><a href="([^"]+)"/)[1], 'the Books menu shows the first of the six');
  assert.doesNotMatch(menu.replace(/<[^>]+>/g, ' '), /20\d\d|published|paperback/i);
});
