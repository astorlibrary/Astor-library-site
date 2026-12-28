import { BOOK, LIBRARY, READ, catalogueURL, coverURL } from './routes.js';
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
export function cover(book, className = '') {
  if (!book.cover) {
    const record = node('div', `type-cover ${className}`);
    record.append(node('span', '', book.author), node('strong', '', book.title), node('small', '', 'ASTOR LIBRARY'));
    return record;
  }
  const img = node('img', `book-cover ${className}`);
  img.src = coverURL(book.cover); img.alt = `${book.title} · Astor Library cover`; img.loading = 'lazy'; img.decoding = 'async';
  img.width = 180; img.height = 276; return img;
}
export function normalise(value) { return String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').toLocaleLowerCase(); }
let catalogue;
export async function getCatalogue() {
  if (!catalogue) catalogue = fetch(catalogueURL).then(async r => {
    if (!r.ok) throw new Error('The catalogue could not be loaded.');
    const data = await r.json();
    if (!Array.isArray(data.editions)) throw new Error('The catalogue could not be read.');
    return data.editions;
  }).catch(e => { catalogue = undefined; throw e; });
  return catalogue;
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
