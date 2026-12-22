import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Reads the built site, so it runs after `npm run build`.
const built = slug => fs.readFileSync('dist/books/' + slug + '/index.html', 'utf8');
const main = html => html.match(/<main\b[\s\S]*?<\/main>/)[0];
const haveDist = fs.existsSync('dist/books/macbeth/index.html');

test('a book page introduces the book once and shows its cover', { skip: !haveDist && 'run npm run build first' }, () => {
  for (const slug of ['macbeth', 'hamlet', 'jane-eyre', 'the-odyssey', 'the-overcoat', 'selected-poems-of-john-skelton', 'a-victorian-christmas']) {
    const page = main(built(slug));
    assert.equal((page.match(/<h1\b/g) || []).length, 1, slug);
    const opening = page.includes('class="book-page al-work"') ? /class="al-work-hero[ "]/g : /class="book-top /g;
    assert.equal((page.match(opening) || []).length, 1, slug + ' has more than one opening');
    assert.match(page, /<figure class="book-cover(?: [^"]*)?"><img [^>]*src="[^"]+"/, slug + ' has no cover');
    assert.doesNotMatch(page, /edition-sample|astor-toolkit|class="quick-facts|class="edition-card|Standard or expanded scholarship/, slug + ' still has a retired panel');
    assert.doesNotMatch(page, /\/assets\/samples\//, slug + ' still shows inside pages');
  }
});

test('every format on a book page has its own buy link', { skip: !haveDist && 'run npm run build first' }, () => {
  const formats = JSON.parse(fs.readFileSync('scripts/book-formats.json', 'utf8'));
  for (const [slug, list] of Object.entries(formats)) {
    if (!fs.existsSync('dist/books/' + slug + '/index.html')) continue;
    const page = main(built(slug));
    for (const format of list) assert.ok(page.includes('href="' + format.url + '"'), slug + ' is missing ' + format.format + ' ' + format.url);
  }
});

test('recorded edition details are well formed', () => {
  const formats = JSON.parse(fs.readFileSync('scripts/book-formats.json', 'utf8'));
  const checkDigit = isbn => (10 - [...isbn.slice(0, 12)].reduce((sum, digit, i) => sum + Number(digit) * (i % 2 ? 3 : 1), 0) % 10) % 10;
  for (const [slug, list] of Object.entries(formats)) {
    for (const format of list) {
      if (!('pages' in format || 'published' in format || 'isbn' in format)) continue;
      const name = slug + ' ' + format.format;
      // An edition may have only some of its details recorded so far.
      if ('pages' in format) assert.ok(Number.isInteger(format.pages) && format.pages > 0, name + ' pages');
      if ('published' in format) assert.match(format.published, /^\d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d$/, name + ' date');
      if (/kindle/i.test(format.format)) assert.equal(format.isbn, undefined, name + ' has an ISBN');
      else if ('isbn' in format) {
        assert.match(format.isbn, /^97[89]\d{10}$/, name + ' ISBN');
        assert.equal(Number(format.isbn[12]), checkDigit(format.isbn), name + ' ISBN check digit');
      }
    }
  }
});

test('a printed edition shows its pages, date and ISBN', { skip: !haveDist && 'run npm run build first' }, () => {
  const formats = JSON.parse(fs.readFileSync('scripts/book-formats.json', 'utf8'));
  for (const [slug, list] of Object.entries(formats)) {
    if (!fs.existsSync('dist/books/' + slug + '/index.html')) continue;
    const page = main(built(slug));
    for (const format of list.filter(format => format.isbn)) {
      // Either in the edition's row or in the page's own table of details.
      assert.ok(page.includes(format.isbn) && page.includes(format.published), slug + ' does not show ' + format.isbn);
    }
  }
});

test('Macbeth links to its study guide, Revise and the Expanded Scholarly Edition', { skip: !haveDist && 'run npm run build first' }, () => {
  const page = main(built('macbeth'));
  assert.ok(page.includes('href="/guides/macbeth/"'));
  assert.ok(page.includes('href="/play/?book=macbeth"'));
  assert.ok(page.includes('href="/books/macbeth-expanded-scholarly-edition/"'));
  assert.ok(page.includes('Paired Study Edition'), 'the paired volumes are named as such');
  assert.doesNotMatch(page, /the critics and model paragraphs/);
});

test('a work names each kind of edition once, and has one filled button', { skip: !haveDist && 'run npm run build first' }, () => {
  const { list } = JSON.parse(fs.readFileSync('scripts/study-editions.json', 'utf8'));
  const study = new Map(list.map(edition => [edition.buy, edition]));
  const formats = JSON.parse(fs.readFileSync('scripts/book-formats.json', 'utf8'));
  for (const [slug, rows] of Object.entries(formats)) {
    if (!fs.existsSync('dist/books/' + slug + '/index.html')) continue;
    const buy = main(built(slug)).match(/<section class="al-section is-tint al-work-edition"[\s\S]*?<\/section>/)[0];
    const kinds = [...buy.matchAll(/<div class="al-edition is-([a-z]+)( is-first)?"/g)].map(match => match[1]);
    assert.equal(new Set(kinds).size, kinds.length, slug + ' repeats a kind of edition');
    const has = test => rows.some(row => study.has(row.url) && test(study.get(row.url)));
    assert.equal(kinds.includes('study'), has(edition => !edition.paired), slug + ' study edition');
    assert.equal(kinds.includes('paired'), has(edition => edition.paired), slug + ' paired editions');
    assert.equal((buy.match(/ is-first"/g) || []).length, 1, slug);
    assert.equal(buy.includes('<h3>'), kinds.length > 1, slug + ' names its editions only when there are several');
  }
});
