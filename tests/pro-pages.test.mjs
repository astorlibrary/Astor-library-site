import vm from 'node:vm';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createRequire } from 'node:module';
import { validateEdition } from '../pro/app/reader/model.js';
import { curlQuotes, houseStyle, privateFiles, readLibrary, sampleOf, tidyReference } from '../scripts/pro/library.mjs';
import { GRACE_DAYS, NOT_AVAILABLE_IN, PLANS, PRICES } from '../worker/pro/plans.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const catalogue = JSON.parse(read('pro/app/platform/catalogue.json')).editions;
const samples = fs.readdirSync(path.join(root, 'pro/samples')).map(name => name.replace(/\.json$/, ''));

test('the Pro page, the terms and the account page state what the checkout charges', () => {
  const page = read('pro/index.html'), terms = read('pro/terms/index.html'), script = read('assets/pro.js');
  for (const plan of Object.values(PLANS)) {
    const form = page.match(new RegExp(`data-pro-plan="${plan.id}"[\\s\\S]*?</form>`))[0];
    assert.ok(form.includes(`<p class="pro-price"><span data-pro-price="${plan.id}">${PRICES.gb[plan.id].text}</span>`), plan.id);
    assert.equal(/It will not renew/.test(form), !plan.renews);
    assert.equal(/renews each month until you cancel/.test(form), plan.renews);
    for (const list of ['gb', 'us', 'world']) assert.ok(terms.includes(PRICES[list][plan.id].text), `${list} ${plan.id}`);
  }
  assert.ok(!/[£$]\d/.test(script), 'the script is told the price and does not state one of its own');
  assert.match(terms, /The law usually gives you 14 days to cancel[^<]*we ask you to give up that right\. It ends when the library opens, and we confirm this by email\./);
  assert.doesNotMatch(script, /refund/i);
  assert.equal(GRACE_DAYS, 7);
  assert.ok(terms.includes('go on reading for seven days'));
});

test('the open part of the library is samples and a catalogue, and nothing more', () => {
  assert.equal(new Set(catalogue.map(book => book.key)).size, catalogue.length);
  for (const book of catalogue) {
    assert.equal(book.sample, !NOT_AVAILABLE_IN[book.key], book.key);
    assert.equal(samples.includes(book.key), book.sample, book.key);
    if (book.href) assert.ok(fs.existsSync(path.join(root, book.href, 'index.html')), `${book.key} → ${book.href}`);
    if (book.cover) assert.ok(fs.existsSync(path.join(root, 'pro/app', book.cover)), book.cover);
  }
  assert.equal(samples.length, catalogue.filter(book => book.sample).length);
  for (const key of samples) {
    const book = catalogue.find(item => item.key === key);
    const sample = validateEdition(JSON.parse(read(`pro/samples/${key}.json`)));
    const words = sample.sections.flatMap(section => section.blocks).reduce((sum, block) => sum + (JSON.stringify([block.text, block.lines?.map(line => line.text), block.parts?.map(part => part.text), block.paragraphs?.map(part => part.text)]).match(/[\p{L}\p{N}]+/gu) || []).length, 0);
    assert.ok(words < 3_200, `${key} gives away ${words} words`);
    assert.ok(sample.sample.of === book.sectionCount && sample.sections.reduce((sum, section) => sum + section.notes.length, 0) <= book.noteCount);
  }
});

test('a free opening stops at the end of a short stanza or speech, never inside it', () => {
  for (const key of samples) {
    const whole = JSON.parse(read(`pro/samples/${key}.json`)), last = sampleOf(whole).sections.at(-1).blocks.at(-1);
    const source = whole.sections.flatMap(section => section.blocks).find(block => block.id === last.id);
    if (source?.lines?.length <= 20) assert.equal(last.lines.length, source.lines.length, `${key} stops inside ${last.id}`);
  }
});

test('nothing on the site points to Pro until it is made public', () => {
  const { ASTOR_PRO } = require('../scripts/book-page.js');
  const { proPublic, useProLaunch, hideProPage } = require('../scripts/build-pro.js');
  const config = JSON.parse(read('scripts/pro-config.json'));
  assert.ok(!('seller' in config), 'the legal name and address are a setting on the Worker, never in this public repository');
  if (config.public) { assert.equal(ASTOR_PRO.href, '/pro/'); return; }
  if (process.env.ASTOR_PRO_PREVIEW === '1') return;
  assert.equal(proPublic, false);
  assert.equal(ASTOR_PRO.href, '');
  assert.equal(useProLaunch('a<!--pro--> secret<!--/pro--> b'), 'a b');
  assert.match(hideProPage('<head></head>', '/pro/'), /noindex/);
  assert.equal(hideProPage('<head></head>', '/books/'), '<head></head>');
  assert.ok(!useProLaunch(read('privacy/index.html')).includes('Stripe'));
});

test('no edition names its editor, or the place its file was kept', () => {
  const styled = houseStyle({ author: 'Various authors · Notes by A. Person', edition: 'Astor Library Edition · Revised October 2026', source: { filename: 'Emma.pdf', originalPath: '/Users/someone/Emma.pdf' } });
  assert.deepEqual(styled, { author: 'Various authors', edition: 'Astor Library Edition · Revised October 2026', source: { filename: 'Emma.pdf' } });
  for (const file of ['pro/app/platform/catalogue.json', ...samples.map(key => `pro/samples/${key}.json`)]) assert.doesNotMatch(read(file), / · (?:Notes|Edited) by |"originalPath"|\/Users\//, file);
});

test('the reader asks for whole books only from the guarded address', () => {
  const routes = read('pro/app/platform/routes.js');
  assert.match(routes, /editionURL = .*\/api\/pro\/editions\//);
  assert.match(routes, /searchIndexURL = .*\/api\/pro\/search\//);
  for (const name of fs.readdirSync(path.join(root, 'pro/app/platform'))) assert.ok(!['search-index', 'content'].includes(name), name);
  assert.ok(!fs.existsSync(path.join(root, 'pro/app/content')));
});

test('the reading page opens dark for a reader who has the site dark', async () => {
  const page = read('pro/read/index.html');
  assert.ok(page.indexOf('data-reading-theme') < page.indexOf('rel="stylesheet"'));
  const { normaliseReadingAppearance } = await import('../pro/app/platform/reading-appearance.js');
  const saved = { localStorage: globalThis.localStorage, matchMedia: globalThis.matchMedia };
  try {
    globalThis.localStorage = { getItem: () => 'dark' };
    assert.equal(normaliseReadingAppearance({}).theme, 'night');
    assert.equal(normaliseReadingAppearance({ theme: 'paper' }).theme, 'paper');
    globalThis.localStorage = { getItem: () => 'light' };
    assert.equal(normaliseReadingAppearance({}).theme, 'paper');
  } finally { Object.assign(globalThis, saved); }
});

test('publishing sets curly quotation marks in the notes', () => {
  const set = (straight, curly) => { assert.equal(curlQuotes(straight), curly); assert.equal(curlQuotes(straight).length, straight.length); };
  set("'Sirrah' is the Duke's word ('boy').", '‘Sirrah’ is the Duke’s word (‘boy’).');
  set("the mockers' joke: ''Tis new to thee'", 'the mockers’ joke: ‘’Tis new to thee’');
  set("'bear up and board 'em' means drink up; 'em' is short for them", '‘bear up and board ’em’ means drink up; ‘em’ is short for them');
  set("speak to th' mariners. Fall to 't", 'speak to th’ mariners. Fall to ’t');
  set('sworn "With this hand."', 'sworn “With this hand.”');
  set('‘Already curly’, and it’s left alone', '‘Already curly’, and it’s left alone');
});

test('publishing holds a book back when told to, and tidies references without changing a word of the notes', () => {
  assert.equal(tidyReference('Emma, supplied Astor edition · Chapter X · physical PDF page(s) 149, 150'), 'Emma, Astor Library edition · Chapter X');
  assert.equal(tidyReference('Webster’s Unabridged Dictionary, entry ‘fugitive’ (historical senses checked against the sentence).'), 'Webster’s Unabridged Dictionary, entry ‘fugitive’');
  assert.equal(tidyReference('Plutarch, Life of Antony, ch. 33'), 'Plutarch, Life of Antony, ch. 33');

  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'pro-library-'));
  try {
    const sample = JSON.parse(fs.readFileSync(path.join(root, 'pro/samples/macbeth.json'), 'utf8'));
    for (const name of ['platform', 'content']) fs.mkdirSync(path.join(folder, name));
    const edition = key => ({ ...sample, id: `${key}-edition`, sections: sample.sections.map(section => ({ ...section, blocks: section.blocks.filter(block => !block.src) })) });
    for (const key of ['open-book', 'held-book']) fs.writeFileSync(path.join(folder, 'content', `${key}.json`), JSON.stringify(edition(key)));
    fs.writeFileSync(path.join(folder, 'platform/catalogue.json'), JSON.stringify({ editions: [
      { key: 'open-book', id: 'open-book-edition', title: sample.title }, { key: 'held-book', id: 'held-book-edition', title: sample.title, held: true }] }));
    const library = readLibrary(folder);
    assert.deepEqual(library.problems, []);
    assert.deepEqual(library.held, ['held-book']);
    assert.deepEqual([...library.editions.keys()], ['open-book']);
    assert.ok(![...privateFiles(folder, library).keys()].some(name => name.includes('held-book')));
    const bodies = value => value.sections.flatMap(section => section.notes.map(note => note.body));
    assert.deepEqual(bodies(library.editions.get('open-book').edition), bodies(sample).map(curlQuotes));
  } finally { fs.rmSync(folder, { recursive: true }); }
});

test('the Pro page does not promise more books or notes than are on offer', () => {
  const promised = Number(read('pro/index.html').match(/more than (\d+) classic books/)?.[1]);
  assert.ok(promised < catalogue.length, `${promised} promised, ${catalogue.length} on offer`);
  const notes = Number(read('pro/index.html').match(/more than ([\d,]+) notes/)?.[1].replace(/,/g, '')), held = catalogue.reduce((sum, book) => sum + book.noteCount, 0);
  assert.ok(notes < held, `${notes} notes promised, ${held} in the library`);
});

// The join button in the page's own script, with a small stand-in page. Joining
// is two presses: the first opens the terms, the second agrees to them.
async function pressJoin(answers, { presses = 2, open = false } = {}) {
  const listeners = {}, asked = [], went = [], ordered = [], waits = [];
  const button = { textContent: 'Join monthly', disabled: false, hidden: false };
  const note = { textContent: '', hidden: true, dataset: {} }, status = { textContent: '', hidden: true, dataset: {}, append() {} };
  const terms = { open, addEventListener: (_, run) => { listeners.toggle = run; }, scrollIntoView() {}, querySelector: () => ({ focus() {} }) };
  const form = { dataset: { proPlan: 'month' }, querySelector: name => ({ button, '[data-pro-agree]': terms })[name] || note, addEventListener: (_, run) => { listeners.submit = run; } };
  const section = { querySelector: () => status, querySelectorAll: name => name === '[data-pro-plan]' ? [form] : [] };
  const fetch = async (url, options) => {
    const area = url.split('/').at(-1); asked.push(area);
    if (area === 'checkout') ordered.push(JSON.parse(options.body));
    const { status: code, body } = answers[area].length > 1 ? answers[area].shift() : answers[area][0];
    return { ok: code === 200, status: code, json: async () => body };
  };
  vm.runInNewContext(read('assets/pro.js'), {
    fetch, Intl, setTimeout: run => waits.push(run), document: { querySelector: name => name === '[data-pro-join]' ? section : null },
    window: { location: { assign: url => went.push(url) }, addEventListener() {} }
  });
  const seen = [];
  for (let press = 1; press <= presses; press += 1) {
    const pressed = listeners.submit({ preventDefault() {} });
    const atOnce = { text: button.textContent, disabled: button.disabled };
    await pressed;
    seen.push({ atOnce, text: button.textContent, disabled: button.disabled, open: terms.open, went: [...went], asked: [...asked] });
    waits.splice(0).forEach(run => run());
  }
  return { seen, button, note, asked, went, ordered, terms };
}
const openTo = user => ({ status: 200, body: { user, entitlement: null, sales: { open: true, here: true, prices: { year: '£24', month: '£2.99', note: '' } } } });
const paymentPage = { status: 200, body: { url: 'https://checkout.stripe.com/c/pay/test' } };

test('Join opens the terms first, and only agreeing to them leads to the payment page', async () => {
  const { seen, ordered } = await pressJoin({ session: [openTo({ id: 'u' })], checkout: [paymentPage] });
  assert.deepEqual(seen[0].atOnce, { text: 'One moment…', disabled: true }, 'the button answers at once');
  // A double press is ignored: the button waits while the terms come into view.
  assert.deepEqual([seen[0].open, seen[0].text, seen[0].disabled, seen[0].went, seen[0].asked], [true, 'Agree and continue', true, [], ['session']]);
  assert.deepEqual(seen[1].atOnce, { text: 'One moment…', disabled: true });
  assert.deepEqual(seen[1].went, ['https://checkout.stripe.com/c/pay/test']);
  assert.deepEqual(ordered, [{ plan: 'month', openNow: true }]);

  // Terms left open before the page knew who was reading: the button still said Join, so nothing was agreed.
  const early = await pressJoin({ session: [openTo({ id: 'u' })], checkout: [paymentPage] }, { open: true, presses: 1 });
  assert.deepEqual([early.button.textContent, early.ordered], ['Agree and continue', []]);

  // The first look at the account failed: the press asks again instead of doing nothing.
  const again = await pressJoin({ session: [{ status: 503, body: { error: 'Not now.' } }, openTo({ id: 'u' })], checkout: [paymentPage] });
  assert.deepEqual(again.asked, ['session', 'session', 'checkout']);
  assert.deepEqual(again.went, ['https://checkout.stripe.com/c/pay/test']);

  const stranger = await pressJoin({ session: [openTo(null)] }, { presses: 1 });
  assert.deepEqual([stranger.terms.open, stranger.went], [false, ['/account/?mode=register&next=%2Fpro%2F%23join']], 'nobody agrees to anything before they have an account');
});

test('a join that fails is explained by its button, which can be pressed again', async () => {
  const refused = await pressJoin({ session: [openTo({ id: 'u' })], checkout: [{ status: 502, body: { error: 'The payment service did not answer as expected.' } }] });
  assert.deepEqual(refused.went, []);
  assert.equal(refused.note.textContent, 'The payment service did not answer as expected.');
  assert.equal(refused.note.hidden, false);
  assert.deepEqual([refused.button.textContent, refused.button.disabled], ['Agree and continue', false]);
  assert.equal(read('pro/index.html').match(/<button class="al-button" type="submit">[^<]+<\/button>\s*<p class="pro-status" data-pro-note role="status" hidden>/g).length, 2);
});

test('the covers shown at the top of the Pro page on phones are books in the library', () => {
  const list = /<ul class="pro-opening-books"[\s\S]*?<\/ul>/.exec(read('pro/index.html'))[0];
  const books = [...list.matchAll(/edition=([a-z0-9-]+)"><img src="\/([^"]+)" alt="([^"]+)"/g)];
  assert.equal(books.length, 6);
  for (const [, key, cover, title] of books) {
    assert.equal(catalogue.find(edition => edition.key === key)?.title, title);
    assert.ok(fs.existsSync(path.join(root, cover)), cover);
  }
});
