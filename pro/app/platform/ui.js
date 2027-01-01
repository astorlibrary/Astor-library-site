import { setHeadings } from './section-label.js';
import { BOOK, LIBRARY, READ, catalogueURL, coverURL, platesURL } from './routes.js';
export function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}
export function link(text, href, className = '') {
  const a = node('a', className, text); a.href = href; return a;
}
export function button(text, fn, className = '') {
  const b = node('button', className, text); b.type = 'button'; b.addEventListener('click', fn); return b;
}
export function readerHref(book, sectionId, unitId) {
  const url = new URL(READ, location.href);
  url.searchParams.set('edition', book.key);
  if (unitId) url.searchParams.set('unit', unitId);
  // A general Read action lets the reader resolve the account's latest place.
  // Only a deliberately selected source section should override that resume.
  url.hash = sectionId || '';
  return url.pathname + url.search + url.hash;
}
export function bookHref(book) { return `${BOOK}?edition=${encodeURIComponent(book.key)}`; }
export function catalogueHref({collection='',author=''}={}) {
  const url=new URL(LIBRARY,location.href);
  if(collection)url.searchParams.set('collection',collection);
  if(author)url.searchParams.set('author',author);
  url.hash='catalogue';return url.pathname+url.search+url.hash;
}
/** The website's own picture of the cover (plates.json), or the one kept with the reader. */
export function cover(book, className = '', { large = false } = {}) {
  const plate = book.plate || {}, source = plate.cover || (book.cover && coverURL(book.cover));
  if (!source) {
    const record = node('div', `type-cover ${className}`.trim());
    record.append(node('span', '', book.author), node('strong', '', book.title), node('small', '', 'Astor Library'));
    return record;
  }
  const img = node('img', `book-cover-image ${className}`.trim());
  if (plate.small && !large) { img.sizes = '(max-width: 700px) 30vw, 200px'; img.srcset = `${plate.small} 320w, ${plate.cover} 640w`; }
  img.loading = large ? 'eager' : 'lazy'; img.decoding = 'async'; img.width = 400; img.height = 600;
  img.alt = `${book.title}, Astor Library edition`; img.src = source; return img;
}
/** The band a book opens on, in its cover's colour, as on the website's book pages. */
export function plateBand(element, book) {
  const { tone, colour } = book.plate || {};
  if (!tone) return element;
  element.classList.add('has-cover'); element.dataset.cover = tone; element.style.setProperty('--cover', colour);
  return element;
}
export function normalise(value) { return String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').toLocaleLowerCase(); }
let catalogue, collectionPlates = {};
/** The colour and page the website gives a collection, where it has them. */
export const collectionPlate = name => collectionPlates[name] || null;
export async function getCatalogue() {
  if (!catalogue) catalogue = Promise.all([fetch(catalogueURL), loadPlates()]).then(async ([r, plates]) => {
    if (!r.ok) throw new Error('The catalogue could not be loaded.');
    const data = await r.json();
    if (!Array.isArray(data.editions)) throw new Error('The catalogue could not be read.');
    collectionPlates = plates.collections || {};
    for (const book of data.editions) { book.plate = plates.books?.[book.key] || null; setHeadings(book.sections); }
    return data.editions;
  }).catch(e => { catalogue = undefined; throw e; });
  return catalogue;
}
// Covers and colours only: without them the library still opens.
async function loadPlates() {
  try { const response = await fetch(platesURL); return response.ok ? await response.json() : {}; }
  catch { return {}; }
}
export function announce(message) { const status = document.querySelector('#platform-status'); if (status) status.textContent = message; }
export function downloadJSON(value, filename) {
  downloadText(JSON.stringify(value, null, 2), filename, 'application/json');
}
export function downloadText(value, filename, type = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([value], {type}));
  const a = link('', url); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function dateLabel(value) {
  const date = new Date(value); return Number.isNaN(+date) ? '' : new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'short', year:'numeric'}).format(date);
}
export function closeOnBackdrop(dialog) {
  dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
}
export function errorView(root, error, retry) {
  root.replaceChildren(node('h1', '', 'The library could not be opened.'), node('p', '', error.message), button('Try again', retry, 'solid-button'));
}
