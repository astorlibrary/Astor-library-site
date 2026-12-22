// What the site knows about its own editions, in one place, for the pages
// that show "what is on": the masthead's panels, the homepage and the work
// pages. Everything here is read from the records the rest of the build
// already uses; nothing is written for it.
//
//   bookByHref()       A book's title, author, collection and cover from the
//                      content index.
//   coverThumb()       The optimised cover for an uploaded cover image.
//   buildDate()        The day the site is being built for (ASTOR_HOME_DATE
//                      overrides it, for previews of another day).

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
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

module.exports = { buildDate, parseDay, bookByHref, coverThumb, discovery, MONTHS };
