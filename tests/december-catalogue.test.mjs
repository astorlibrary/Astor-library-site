import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import records from '../scripts/december-catalogue-data.json' with { type: 'json' };
import descriptions from '../scripts/book-descriptions.json' with { type: 'json' };
import formats from '../scripts/book-formats.json' with { type: 'json' };
import links from '../worker/book-links.json' with { type: 'json' };

const require = createRequire(import.meta.url);
const release = require('../scripts/format-release-data');
const { coverFormat } = require('../scripts/book-edition-schema');

// The 41 formats supplied on 28 December 2026: page, format, ASIN and ISBN.
const supplied = [
  ['othello', 'Kindle', 'B0F4M4QDYN'],
  ['the-age-of-innocence', 'Kindle', 'B0H9ST6X4D'],
  ['hamlet', 'Kindle', 'B0HRVX3WFC'],
  ['the-autobiography-of-an-ex-colored-man', 'Kindle', 'B0HR6164W9'],
  ['emma', 'Kindle', 'B0HR1ZSQN7'],
  ['harlem-shadows', 'Kindle', 'B0HQTGDHSD'],
  ['a-midsummer-nights-dream', 'Kindle', 'B0HFBJXMH2'],
  ['the-thirty-nine-steps', 'Kindle', 'B0HWQBGQYN'],
  ['persuasion', 'Kindle', 'B0HWR6HXSB'],
  ['much-ado-about-nothing', 'Kindle', 'B0HXT32ZJS'],
  ['richard-iii', 'Kindle', 'B0HXWG1L8H'],
  ['a-victorian-christmas', 'Hardback', 'B0G4LTB75S', '9798276833101'],
  ['american-christmas-stories', 'Hardback', 'B0HN7L9J8F', '9798162714644'],
  ['dickens-at-christmas', 'Hardback', 'B0G4QF7KZB', '9798277060636'],
  ['hamlet', 'Hardback', 'B0HRB4VZJP', '9798141562211'],
  ['the-haunted-man-and-the-ghosts-bargain', 'Hardback', 'B0HHSN48F1', '9798171877156'],
  ['julius-caesar', 'Hardback', 'B0HV82517K', '9798150116610'],
  ['king-lear', 'Hardback', 'B0HTFXQ2GV', '9798147837122'],
  ['macbeth', 'Hardback', 'B0HRB39KLH', '9798141559662'],
  ['a-midsummer-nights-dream', 'Hardback', 'B0HTFY8GDT', '9798147835586'],
  ['much-ado-about-nothing', 'Hardback', 'B0HX922Z92', '9798153644974'],
  ['othello', 'Hardback', 'B0HS36XNQ6', '9798143513051'],
  ['richard-iii', 'Hardback', 'B0HX93MRKW', '9798153647944'],
  ['romeo-and-juliet', 'Hardback', 'B0HRZH6YRT', '9798143513808'],
  ['shakespeares-sonnets', 'Hardback', 'B0HG87M1ZK', '9798194440054'],
  ['the-chimes', 'Hardback', 'B0HHSV1LFY', '9798171884864'],
  ['cricket-on-the-hearth', 'Hardback', 'B0HHSBG4Q4', '9798171880569'],
  ['twelfth-night', 'Hardback', 'B0HV8PXYGT', '9798150202832'],
  ['the-rape-of-lucrece-and-venus-and-adonis', 'Hardback', 'B0HHSCG6J2', '9798171873639'],
  ['emma', 'Paperback', 'B0HR21T9FJ', '9798141236556'],
  ['hard-times', 'Paperback', 'B0HTJ2X9HX', '9798147803967'],
  ['harlem-shadows', 'Paperback', 'B0HQTK73PS', '9798140552237'],
  ['incidents-in-the-life-of-a-slave-girl', 'Paperback', 'B0HRZCKRPN', '9798143503168'],
  ['my-antonia', 'Paperback', 'B0HSW7TQ6G', '9798145867503'],
  ['north-and-south', 'Paperback', 'B0HV5MJC6L', '9798149840229'],
  ['orlando', 'Paperback', 'B0HVD2ZX1W', '9798150111080'],
  ['persuasion', 'Paperback', 'B0HWXVWMG4', '9798153607948'],
  ['silas-marner', 'Paperback', 'B0HTFS2Z62', '9798147190715'],
  ['the-age-of-innocence', 'Paperback', 'B0HRZB4LQ2', '9798143268722'],
  ['the-autobiography-of-an-ex-colored-man', 'Paperback', 'B0HR65D3C3', '9798141247262'],
  ['the-thirty-nine-steps', 'Paperback', 'B0HWKVHCLP', '9798153209715']
];
const HOSTS = { GB: 'www.amazon.co.uk', US: 'www.amazon.com', CA: 'www.amazon.ca', AU: 'www.amazon.com.au' };
// Not listed on Amazon Australia when all four stores were read.
const notInAustralia = ['much-ado-about-nothing-hardback', 'richard-iii-hardback'];

const built = slug => fs.readFileSync('dist/books/' + slug + '/index.html', 'utf8');
// The build sets initials ("O. Henry") with a space that does not break.
const words = html => html.replace(/<[^>]+>/g, '').replace(/&#39;/g, '\'').replace(/&quot;/g, '"').replace(/&nbsp;|\u00a0/g, ' ').replace(/&amp;/g, '&');

test('each supplied format has one row, its own cover and its exact Amazon listing', () => {
  assert.equal(supplied.length, 41);
  assert.equal(new Set(supplied.map(([slug]) => slug)).size, 30);
  for (const [slug, format, asin, isbn] of supplied) {
    const route = slug + { Paperback: '', Hardback: '-hardback', Kindle: '-kindle' }[format];
    const rows = formats[slug].filter(row => row.url === 'https://astorlibrary.com/go/' + route);
    assert.equal(rows.length, 1, route);
    const [row] = rows;
    assert.equal(row.format, format, route);
    assert.equal(row.isbn, isbn, route);
    assert.ok(row.published, route);
    const cover = decodeURIComponent(row.image.slice(1));
    assert.ok(fs.existsSync(cover), cover);
    assert.equal(coverFormat(cover) === 'Hardcover', format === 'Hardback', route + ' shows ' + cover);
    if (format === 'Kindle') assert.equal(row.image, formats[slug].find(entry => entry.format === 'Paperback').image, route);
    for (const [country, host] of Object.entries(HOSTS)) {
      const destination = links.books[route].destinations[country];
      if (country === 'AU' && notInAustralia.includes(route)) {
        assert.deepEqual(destination, { kind: 'unavailable' }, route);
        assert.equal(links.books[route].fallbackCountry, 'US', route);
      } else {
        assert.deepEqual(destination, { url: `https://${host}/dp/${asin}`, kind: 'product' }, route + ' ' + country);
      }
    }
  }
});

test('each hardback stands on the hardback shelf beside its own paperback', () => {
  for (const [slug, , , isbn] of supplied.filter(([, format]) => format === 'Hardback')) {
    const record = release.hardbacks.find(book => book.slug === slug);
    assert.ok(record, slug);
    assert.equal('/' + encodeURIComponent(record.image).replace(/'/g, '%27'), formats[slug].find(row => row.isbn === isbn).image, slug);
    assert.equal('/' + encodeURIComponent(record.paperbackImage).replace(/'/g, '%27'), formats[slug].find(row => row.format === 'Paperback').image, slug);
  }
});

test('the supplied descriptions are printed whole, in order and once', () => {
  assert.deepEqual(Object.keys(descriptions).sort(), [...new Set(supplied.map(([slug]) => slug))].sort());
  for (const [slug, { blocks }] of Object.entries(descriptions)) {
    const page = built(slug);
    const expected = blocks.flat().join('\n').replace(/'/g, '’');
    const boxes = [...page.matchAll(/<div class="al-work-(?:deck|description)">([\s\S]*?)<\/div>/g)]
      .map(match => words(match[1].replace(/<\/(?:p|li)>/g, '\n')).trim());
    assert.equal(boxes.filter(text => text === expected).length, 1, slug);
  }
});

test('the twelve new books are in the catalogue, the writers’ directory and search', () => {
  assert.equal(records.length, 12);
  const library = fs.readFileSync('library/index.html', 'utf8');
  const writers = fs.readFileSync('authors/index.html', 'utf8');
  const search = JSON.parse(fs.readFileSync('assets/search-index.json', 'utf8')).entries;
  for (const book of records) {
    assert.equal(library.split(`<h2><a href="${book.href}">`).length, 2, book.slug);
    const card = library.slice(library.lastIndexOf('<article', library.indexOf(`<h2><a href="${book.href}">`)));
    assert.ok(card.startsWith(`<article class="catalog-card" data-collection="${book.collection}"`), book.slug);
    assert.ok(writers.includes(`<a href="${book.href}">`), book.slug);
    assert.equal(search.filter(entry => entry.h === book.href).length, 1, book.slug);
    assert.ok(descriptions[book.slug].blocks.some(block => typeof block === 'string' && block.replace(/'/g, '’') === book.summary), book.slug);
    const schema = JSON.parse(built(book.slug).match(/<script\b[^>]*data-astor-book-schema[^>]*>([\s\S]*?)<\/script>/)[1]);
    const paperback = schema.about.workExample.find(edition => edition.bookFormat === 'https://schema.org/Paperback');
    assert.equal(paperback.isbn, book.isbn, book.slug);
    assert.equal(paperback.numberOfPages, book.numberOfPages, book.slug);
  }
});
