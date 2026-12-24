// The study guide pages under /guides/<slug>/.
//
// Every word of a guide is in the page as it arrives. This module adds what
// needs a reader in front of it: remembering the visit, the save button on the
// contents page, a tick for each act or section read, the character map, the
// map of places, a way to keep a quotation in the commonplace book, and on a
// phone a way through the notes.

import { el, announce } from './util.mjs';
import {
  isRemembering, recordVisit, isSaved, toggleSaved,
  bookProgress, markStage, toggleCommonplace, inCommonplace
} from './store.mjs';

const main = document.querySelector('main[data-guide]');
if (main) enhance(main);

function enhance(root) {
  const book = {
    slug: root.dataset.guide,
    title: root.dataset.guideTitle,
    href: root.dataset.guideHref
  };
  recordVisit({ href: book.href, title: book.title, slug: book.slug, kind: 'book' });
  const live = el('p', { class: 'astor-game-live', 'aria-live': 'polite', role: 'status' });
  root.append(live);
  setUpSave(root, book, live);
  setUpProgress(root, book, live);
  setUpKeep(root, book, live);
  setUpFind(root);
  showCurrentPart(root);
  setUpNoteNavigation(root);
  keepTarget();
  embedCharacterMap(root);
  embedPlaces(root);
}

function setUpSave(root, book, live) {
  const button = root.querySelector('[data-guide-save]');
  if (!button || !isRemembering()) return;
  button.hidden = false;
  const paint = () => {
    const saved = isSaved(book.href);
    button.setAttribute('aria-pressed', String(saved));
    button.textContent = saved ? 'Saved to My Library' : 'Save to My Library';
  };
  paint();
  button.addEventListener('click', () => {
    const saved = toggleSaved({ href: book.href, title: book.title, slug: book.slug, kind: 'book' });
    paint();
    announce(live, saved ? book.title + ' saved to My Library.' : book.title + ' removed from My Library.');
  });
}

// "Read" ticks on What happens. They feed My Library's progress list.
function setUpProgress(root, book, live) {
  if (!isRemembering()) return;
  for (const stage of root.querySelectorAll('.guide-stage[data-stage]')) {
    const id = stage.dataset.stage;
    const label = stage.querySelector('h2')?.firstChild?.textContent?.trim() || 'this part';
    // The name begins with the words on the button, so that someone using
    // voice control can say what they see; aria-pressed carries the state.
    const button = el('button', { class: 'guide-read', type: 'button', 'aria-label': 'Mark as read: ' + label });
    const paint = () => {
      const done = bookProgress(book.slug).stages.includes(id);
      button.setAttribute('aria-pressed', String(done));
      button.textContent = done ? 'Read' : 'Mark as read';
    };
    button.addEventListener('click', () => {
      const done = bookProgress(book.slug).stages.includes(id);
      markStage(book.slug, id, !done);
      paint();
      announce(live, label + (done ? ' unmarked.' : ' marked as read.'));
    });
    paint();
    stage.append(button);
  }
}

function setUpKeep(root, book, live) {
  if (!isRemembering()) return;
  for (const figure of root.querySelectorAll('.guide-quote[data-quote-id]')) {
    const caption = figure.querySelector('figcaption');
    if (!caption) continue;
    const id = book.slug + ':' + figure.dataset.quoteId;
    // A line break in verse is kept as " / ", as the flashcards keep it;
    // textContent alone ran the lines together ("spiritsThat tend").
    const line = figure.querySelector('blockquote p');
    const text = line
      ? [...line.childNodes].map(node => node.nodeName === 'BR' ? ' / ' : node.textContent).join('').replace(/\s+/g, ' ').trim()
      : '';
    const reference = figure.dataset.reference || caption.textContent || '';
    const button = el('button', { class: 'guide-keep', type: 'button' });
    const paint = () => {
      const kept = inCommonplace(id);
      button.setAttribute('aria-pressed', String(kept));
      button.textContent = kept ? 'Kept' : 'Keep';
      // The name begins with the word on the button, so that someone using
      // voice control can say what they see; aria-pressed carries the state.
      button.setAttribute('aria-label', (kept ? 'Kept' : 'Keep') + ' in your commonplace book');
    };
    button.addEventListener('click', () => {
      toggleCommonplace({ id, text, reference, book: book.title, bookHref: book.href });
      paint();
      announce(live, inCommonplace(id) ? 'Kept in your commonplace book.' : 'Removed from your commonplace book.');
    });
    paint();
    caption.append(button);
  }
}

// Key quotations: a box that narrows the page to the lines containing a
// word, a speaker or a reference, and a way to show one theme's lines
// (/guides/macbeth/quotations/?theme=guilt, linked from the Themes page).
// A function declaration, so it exists when enhance() runs at the top of the module.
function foldText(text) {
  return String(text || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘']/g, '').replace(/[^\p{L}\p{N}.]+/gu, ' ').trim();
}

function setUpFind(root) {
  const box = root.querySelector('[data-guide-find]');
  if (!box) return;
  const input = box.querySelector('input');
  const status = box.querySelector('[data-guide-find-status]');
  const figures = [...root.querySelectorAll('.guide-quote[data-quote-id]')];
  const groups = [...root.querySelectorAll('.guide-quote-group')];
  const extras = [...root.querySelectorAll('.guide-jump, .guide-line-index')];
  let themeNames = {};
  try { themeNames = JSON.parse(box.dataset.themes || '{}'); } catch { /* no theme names */ }
  let characterNames = {};
  try { characterNames = JSON.parse(box.dataset.characters || '{}'); } catch { /* no character names */ }
  const text = new Map(figures.map(figure => [figure, foldText(
    (figure.querySelector('blockquote')?.textContent || '') + ' ' + (figure.dataset.reference || '')
  )]));
  const params = new URLSearchParams(window.location.search);
  let theme = themeNames[params.get('theme')] ? params.get('theme') : '';
  // A link from a character on the Characters page: their lines only.
  let character = characterNames[params.get('character')] ? params.get('character') : '';
  const themeLinks = [...box.querySelectorAll('[data-theme]')];
  box.hidden = false;

  // A theme link narrows the page in place; the address follows, so the
  // narrowed page can be shared. A second tap on the same theme lets go.
  function chooseTheme(next) {
    theme = next === theme ? '' : next;
    character = '';
    const url = new URL(window.location.href);
    if (theme) url.searchParams.set('theme', theme); else url.searchParams.delete('theme');
    url.searchParams.delete('character');
    url.hash = '';
    window.history.replaceState(null, '', url);
    apply();
  }
  for (const link of themeLinks) {
    link.addEventListener('click', event => {
      event.preventDefault();
      chooseTheme(link.dataset.theme);
    });
  }

  function apply() {
    for (const link of themeLinks) {
      if (link.dataset.theme === theme) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
    }
    const words = foldText(input.value).split(' ').filter(Boolean);
    let shown = 0;
    for (const figure of figures) {
      const inTheme = !theme || (figure.dataset.themes || '').split(' ').includes(theme);
      const ofCharacter = !character || (figure.dataset.characters || '').split(' ').includes(character);
      const match = inTheme && ofCharacter && words.every(word => text.get(figure).includes(word));
      figure.hidden = !match;
      if (match) shown += 1;
    }
    for (const group of groups) group.hidden = !group.querySelector('.guide-quote:not([hidden])');
    const narrowed = Boolean(words.length || theme || character);
    for (const extra of extras) extra.hidden = narrowed;
    status.textContent = '';
    if (!narrowed) return;
    const topic = theme ? themeNames[theme] : character ? characterNames[character] : '';
    const what = topic ? (shown === 1 ? ' line on ' : ' lines on ') + topic : (shown === 1 ? ' line' : ' lines');
    status.append(shown ? shown + what + (words.length ? ' matching ‘' + input.value.trim() + '’' : '') + '. ' : 'No key line matches. ');
    const all = el('button', { type: 'button', text: 'Show all ' + figures.length });
    all.addEventListener('click', () => {
      input.value = '';
      theme = '';
      character = '';
      const url = new URL(window.location.href);
      url.searchParams.delete('theme');
      url.searchParams.delete('character');
      window.history.replaceState(null, '', url);
      apply();
      input.focus();
    });
    status.append(all);
    // A narrowed page is a revision sheet: print it as it stands.
    if (shown) {
      const print = el('button', { type: 'button', class: 'guide-print', text: shown === 1 ? 'Print this line' : 'Print these ' + shown });
      print.addEventListener('click', () => window.print());
      status.append(' ', print);
    }
  }

  input.addEventListener('input', apply);
  if (theme || character) apply();
}

// On a phone the notes follow their text, so a part of a guide grows long.
// The line of links under the heading stays at the top of the screen (the
// stylesheet makes it sticky below 900px); this marks the act, theme or
// person being read, keeps that link in view, and adds two steps that go to
// the previous and the next note. Above 900px the steps are hidden and the
// notes sit in the margin.

function setUpNoteNavigation(root) {
  const jump = root.querySelector('.guide-part .guide-body > .guide-jump');
  if (!jump) return;
  // What counts as a note: a key quotation, a character, theme or term, a
  // line of evidence, a scene, a section of the context and a critic.
  const noteSelector = [
    '.guide-quote',
    '.guide-entry',
    '.guide-evidence-item',
    '.guide-scenes > div',
    '.guide-dates',
    '.guide-places',
    '.guide-criticism',
    '.guide-critic'
  ].join(', ');
  const list = jump.querySelector('ul');
  const links = [...jump.querySelectorAll('a[href^="#"]')];
  const marks = links
    .map(link => ({ link, target: document.getElementById(decodeURIComponent(link.hash.slice(1))) }))
    .filter(mark => mark.target);
  const header = document.querySelector('.astor-global-header');
  const phone = window.matchMedia('(max-width: 900px)');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  const arrow = d => '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="' + d +
    '" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="square"/></svg>';
  const steps = el('span', { class: 'guide-steps' });
  const back = el('button', { type: 'button', class: 'guide-step', 'aria-label': 'Previous note' });
  const on = el('button', { type: 'button', class: 'guide-step', 'aria-label': 'Next note' });
  back.innerHTML = arrow('M3.5 10.5 8 6l4.5 4.5');
  on.innerHTML = arrow('M3.5 5.5 8 10l4.5-4.5');
  steps.append(back, on);
  jump.append(steps);

  // How far down the screen the reading line sits: under the masthead, if it
  // stays put, and under this line of links.
  function measure() {
    const position = header ? getComputedStyle(header).position : '';
    const top = header && (position === 'sticky' || position === 'fixed') ? Math.round(header.getBoundingClientRect().height) : 0;
    document.documentElement.style.setProperty('--guide-sticky-top', top + 'px');
    document.documentElement.style.setProperty('--guide-jump-height', (phone.matches ? Math.round(jump.getBoundingClientRect().height) : 0) + 'px');
    return top + (phone.matches ? jump.getBoundingClientRect().height : 0);
  }
  let line = measure();

  const notes = () => [...root.querySelectorAll(noteSelector)].filter(note => note.offsetParent !== null);

  function go(direction) {
    const all = notes();
    const edge = line + 16;
    const target = direction > 0
      ? all.find(note => note.getBoundingClientRect().top > edge + 2)
      : all.filter(note => note.getBoundingClientRect().top < edge - 2).pop();
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    window.scrollTo({
      top: window.scrollY + target.getBoundingClientRect().top - line - 14,
      behavior: still.matches ? 'auto' : 'smooth'
    });
    target.focus({ preventScroll: true });
  }
  back.addEventListener('click', () => go(-1));
  on.addEventListener('click', () => go(1));

  let current = null;
  function mark() {
    let next = null;
    for (const item of marks) {
      if (item.target.getBoundingClientRect().top - line - 24 <= 0) next = item;
    }
    if (next !== current) {
      current?.link.removeAttribute('aria-current');
      current = next;
      if (current) current.link.setAttribute('aria-current', 'true');
      // Above the first section the strip goes back to its start, so a
      // reader who jumps to the top sees the first entry again.
      if (phone.matches && list && list.scrollWidth > list.clientWidth) {
        list.scrollLeft = current ? Math.max(0, current.link.closest('li').offsetLeft - list.offsetLeft) : 0;
      }
    }
    const all = notes();
    const edge = line + 16;
    back.disabled = !all.some(note => note.getBoundingClientRect().top < edge - 2);
    on.disabled = !all.some(note => note.getBoundingClientRect().top > edge + 2);
  }

  let queued = false;
  const update = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; mark(); });
  };
  window.addEventListener('scroll', update, { passive: true });
  const remeasure = () => { line = measure(); update(); };
  window.addEventListener('resize', remeasure);
  phone.addEventListener?.('change', remeasure);
  // The masthead is taller until the page has settled (its menu collapses
  // once the script behind it runs), so measure again whenever it changes.
  if (header && 'ResizeObserver' in window) new ResizeObserver(remeasure).observe(header);
  mark();
}

// A reader sent to one line (…/quotations/#astor-quote-out-damned-spot) should
// arrive at it. The buttons and the finder added above change the height of
// what comes before the line, so once they are in, go to it again.
function keepTarget() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  const target = id && document.getElementById(id);
  if (!target) return;
  requestAnimationFrame(() => {
    try { target.scrollIntoView({ block: 'start', behavior: 'instant' }); } catch { target.scrollIntoView(); }
  });
}

// On a phone the guide's parts run in one line that scrolls sideways; bring
// the part being read into view without moving the page.
function showCurrentPart(root) {
  const list = root.querySelector('.guide-toc ol');
  const current = list?.querySelector('[aria-current="page"]');
  if (!list || !current || list.scrollWidth <= list.clientWidth) return;
  const item = current.closest('li');
  list.scrollLeft = Math.max(0, item.offsetLeft - list.offsetLeft - (list.clientWidth - item.offsetWidth) / 2);
}

function embedCharacterMap(root) {
  const box = root.querySelector('[data-astor-character-map]');
  if (!box) return;
  import('./characters.mjs')
    .then(module => module.embedCharacterMap(box, box.dataset.astorCharacterMap))
    .catch(() => { /* the link to the full map stays */ });
}

function embedPlaces(root) {
  const box = root.querySelector('[data-astor-book-map]');
  if (!box) return;
  import('./map.mjs')
    .then(module => module.embedBookMap(box, box.dataset.astorBookMap))
    .then(map => { if (!map) box.remove(); })
    .catch(() => box.remove());
}
