// What the site knows about its own editions, in one place, for the pages
// that show "what is new" or "what is on": the masthead's panels, the
// homepage and the work pages. Everything here is read from the records the
// rest of the build already uses; nothing is written for it.
//
//   recentEditions()   Astor editions by the date each was published, as
//                      recorded in scripts/book-formats.json, newest first.
//   bookByHref()       A book's title, author, collection and cover from the
//                      content index.
//   coverThumb()       The optimised cover for an uploaded cover image.
//   buildDate()        The day the site is being built for (ASTOR_HOME_DATE
//                      overrides it, for previews of another day).

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const formats = require('./book-formats.json');
const discovery = JSON.parse(fs.readFileSync(path.join(root, 'assets', 'content-index.json'), 'utf8'));
const thumbnails = fs.existsSync(path.join(root, 'assets', 'book-thumbnails.json'))
  ? JSON.parse(fs.readFileSync(path.join(root, 'assets', 'book-thumbnails.json'), 'utf8'))
  : {};

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function buildDate() {
  return process.env.ASTOR_HOME_DATE ? new Date(process.env.ASTOR_HOME_DATE + 'T12:00:00') : new Date();
}

// "25 October 2026" -> a date at noon, or null.
function parseDay(text) {
  const match = String(text || '').trim().match(/^(\d{1,2}) ([A-Z][a-z]+) (\d{4})$/);
  if (!match) return null;
  const month = MONTHS.indexOf(match[2]);
  if (month < 0) return null;
  return new Date(Number(match[3]), month, Number(match[1]), 12);
}

const books = new Map((discovery.books || []).map(book => [book.href, book]));

function bookByHref(href) {
  return books.get(href) || null;
}

function coverThumb(image) {
  if (!image) return '';
  return thumbnails[image] || image;
}

// The formats that make a new edition: a printed book. A Kindle file of a
// book already in print is not a new edition.
const PRINTED = new Set(['Paperback', 'Hardback', 'Study edition']);

// Each book once, at the date of its most recent printed edition, newest
// first. Editions dated after the build day are not yet published and are
// left out.
function recentEditions({ limit = 8, on = buildDate() } = {}) {
  const rows = [];
  for (const [slug, list] of Object.entries(formats)) {
    const href = '/books/' + slug + '/';
    const book = books.get(href);
    if (!book) continue;
    for (const format of list) {
      if (!PRINTED.has(format.format)) continue;
      const date = parseDay(format.published);
      if (!date || date > on) continue;
      rows.push({
        slug,
        href,
        title: book.title,
        author: book.author || '',
        collection: book.collection || '',
        format: format.format,
        date,
        dateLabel: format.published,
        image: format.image || book.image,
        cover: coverThumb(format.image || book.image)
      });
    }
  }
  rows.sort((a, b) => b.date - a.date || a.title.localeCompare(b.title));
  const seen = new Set();
  const out = [];
  for (const row of rows) {
    if (seen.has(row.slug)) continue;
    seen.add(row.slug);
    out.push(row);
    if (out.length >= limit) break;
  }
  return out;
}

module.exports = { buildDate, parseDay, bookByHref, coverThumb, recentEditions, discovery, MONTHS };
