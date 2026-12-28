/** Portable copies of personal notes. Pure formatters: no storage, network or DOM access. */
const identifier = value => typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,199}$/.test(value);
const text = value => typeof value === 'string' ? value : '';
const lines = value => text(value).replace(/\r\n?/g, '\n');
const html = value => text(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
// Escape prose rather than interpreting personal notes as formatting or embedded HTML.
const markdown = value => lines(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[\\`*{}\[\]()#+.!_|~:@-]/g, '\\$&');
const markdownLines = value => markdown(value).split('\n').map(line => line ? `${line}  ` : '').join('\n');
const dateFormatter = new Intl.DateTimeFormat('en-GB', {day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});

function date(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const parsed = new Date(value);
  return Number.isFinite(parsed.valueOf()) ? {label:dateFormatter.format(parsed),iso:parsed.toISOString()} : null;
}

function readerBase(options) {
  const value = options.baseURL;
  if (typeof value !== 'string' || typeof options.expectedOrigin !== 'string' || !/^https?:\/\//i.test(value) || /[\u0000-\u0020\u007f\\]/.test(value)) return null;
  try {
    const base = new URL(value);
    if (!['http:','https:'].includes(base.protocol) || base.username || base.password || !base.hostname) return null;
    const expected = new URL(options.expectedOrigin);
    if (!['http:','https:'].includes(expected.protocol) || expected.username || expected.password || expected.origin !== base.origin || expected.pathname !== '/' || expected.search || expected.hash) return null;
    const reader = new URL('/pro/read/', base);
    return reader.origin === base.origin ? reader : null;
  } catch { return null; }
}

function readerLink(base, book, section, mark) {
  if (!base || !book || !section || !/^[a-z0-9][a-z0-9-]{0,199}$/.test(text(book.key)) || !identifier(section.id)) return null;
  // Catalogue and mark hrefs are deliberately ignored; only the shared reader route is used.
  const url = new URL(base.href);
  url.searchParams.set('edition', book.key);
  if (identifier(mark.unitId)) url.searchParams.set('unit', mark.unitId);
  url.hash = section.id;
  return url.href;
}

function sectionLabel(section) {
  const label = text(section?.label) || text(section?.title);
  const part = text(section?.part).trim();
  if (!part) return label;
  if (!label) return part;
  const normalise = value => value.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase();
  const escapedPart = normalise(part).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // A whole label is required: “Volume I” is not already present in “Volume II”.
  const present = new RegExp(`(?:^|[^\\p{L}\\p{N}])${escapedPart}(?:$|[^\\p{L}\\p{N}])`, 'u').test(normalise(label));
  return present ? label : `${part} · ${label}`;
}

function notebook(catalogue, marks, options) {
  const records = Array.isArray(catalogue) ? catalogue : Array.isArray(catalogue?.editions) ? catalogue.editions : [];
  const books = new Map();
  for (const book of records) if (book && typeof book.id === 'string' && !books.has(book.id)) books.set(book.id, book);
  const base = readerBase(options);
  const entries = (Array.isArray(marks) ? marks : []).filter(mark => mark && typeof mark === 'object').map(mark => {
    const book = books.get(mark.editionId);
    const section = Array.isArray(book?.sections) ? book.sections.find(section => section?.id === mark.sectionId) : null;
    const href = readerLink(base, book, section, mark);
    return {
      title:text(book?.title) || 'Edition outside this library',
      author:text(book?.author),edition:text(book?.edition),
      editionId:text(mark.editionId),sectionId:text(mark.sectionId),
      section:sectionLabel(section),
      kind:mark.kind === 'bookmark' ? 'Bookmark' : 'Highlight',
      quote:lines(mark.quote),note:lines(mark.note),saved:date(mark.createdAt),
      edited:mark.updatedAt !== mark.createdAt ? date(mark.updatedAt) : null,
      href,
      unavailable:!book ? 'This edition is not currently in the library.' : !section ? 'The saved section is not currently listed in this edition.' : !href ? 'A reader link could not be included in this copy.' : '',
    };
  });
  return {title:text(options.title).trim() || 'My Astor notebook',exported:date(options.exportedAt),entries};
}

/**
 * Pass the current platform page as baseURL and location.origin as expectedOrigin.
 * Supply exportedAt (ISO date) for a dated export. Identical inputs always produce
 * identical output; entry order is retained so callers may export a filtered view.
 */
export function notebookMarkdown(catalogue, marks, options = {}) {
  const book = notebook(catalogue, marks, options);
  const output = [`# ${markdown(book.title)}`, '', 'Astor Pro · Personal notebook', ''];
  if (book.exported) output.push(`Exported ${book.exported.label} · UTC`, '');
  output.push(`${book.entries.length} ${book.entries.length === 1 ? 'entry' : 'entries'}`, '');
  if (!book.entries.length) output.push('No passages or personal notes were included in this copy.', '');
  for (const [index, entry] of book.entries.entries()) {
    output.push(`## ${index + 1}. ${markdown(entry.title)}`, '');
    if (entry.author) output.push(`By ${markdown(entry.author)}`, '');
    if (entry.edition) output.push(`Edition: ${markdown(entry.edition)}`, '');
    if (!entry.edition) output.push(`Edition identifier: ${markdown(entry.editionId || 'Not recorded')}`, '');
    output.push(entry.section ? `Section: ${markdown(entry.section)}` : `Saved section identifier: ${markdown(entry.sectionId || 'Not recorded')}`, '');
    output.push(`${entry.kind}${entry.saved ? ` · Saved ${entry.saved.label} · UTC` : ' · Save date unavailable'}`, '');
    if (entry.edited) output.push(`Last edited ${entry.edited.label} · UTC`, '');
    if (entry.quote) output.push('**Saved quotation**', '', ...markdownLines(entry.quote).split('\n').map(line => `> ${line}`), '');
    else output.push('Bookmarked place; no quotation saved.', '');
    if (entry.note) output.push('**Your thoughts**', '', markdownLines(entry.note), '');
    if (entry.href) output.push(`[Return to passage](<${entry.href}>)`, '');
    if (entry.unavailable) output.push(entry.unavailable, '');
  }
  output.push('---', '', 'A private copy of your reading notebook. Quotations are kept separate from your personal thoughts.', '');
  return output.join('\n');
}

const printStyles = `
:root { color-scheme: light; font-size: 16px; }
* { box-sizing: border-box; }
body { margin: 0; background: #f5f1e8; color: #292722; font-family: Georgia, 'Times New Roman', serif; line-height: 1.65; }
main { max-width: 49rem; margin: 0 auto; padding: 4rem 3.5rem; }
header { padding-bottom: 2rem; border-bottom: 1px solid #bdb3a3; }
.imprint, .kind, .thoughts h3 { font: 0.75rem/1.6 system-ui, sans-serif; letter-spacing: 0.1em; text-transform: uppercase; }
.imprint { color: #743e40; margin: 0 0 1rem; }
h1 { font-size: clamp(2rem, 6vw, 3.1rem); font-weight: normal; line-height: 1.15; margin: 0 0 1.4rem; }
h2 { font-size: 1.6rem; font-weight: normal; line-height: 1.3; margin: 0 0 0.35rem; }
.byline, .edition, .section, .dates, .summary { margin: 0.3rem 0; }
.edition, .section, .dates, .summary, .unavailable, footer { color: #655f56; font-size: 0.875rem; }
.section { margin-top: 0.8rem; }
.kind { margin: 1.5rem 0 0.4rem; color: #743e40; }
article { padding: 2.3rem 0; border-bottom: 1px solid #c9c0b2; }
blockquote { margin: 1rem 0 1.3rem; padding: 0 0 0 1.2rem; border-left: 2px solid #bfa66d; font-size: 1.13rem; }
.preserve { white-space: pre-wrap; overflow-wrap: anywhere; }
.thoughts { margin-top: 1.3rem; }
.thoughts h3 { margin: 0 0 0.4rem; color: #655f56; }
.thoughts p { margin: 0; }
a { color: #743e40; text-underline-offset: 0.2em; overflow-wrap: anywhere; }
.return { margin: 1.3rem 0 0; font-size: 0.85rem; }
footer { margin-top: 2rem; }
.empty { margin: 2rem 0; }
@media (max-width: 600px) { main { padding: 2.2rem 1.3rem; } }
@page { size: auto; margin: 20mm 19mm; }
@media print {
  body { background: white; color: black; font-size: 10.5pt; }
  main { max-width: none; padding: 0; }
  header { padding-bottom: 1.2rem; }
  h1 { font-size: 27pt; }
  h2 { font-size: 17pt; break-after: avoid; }
  article { break-inside: avoid; padding: 1.5rem 0; }
  blockquote, .thoughts { orphans: 3; widows: 3; }
  a { color: inherit; }
  .return a::after { content: ' · ' attr(href); font-size: 8pt; }
  footer { font-size: 8.5pt; }
}`;

/** A standalone, printable document with no scripts, fonts, images or remote resources. */
export function notebookHTML(catalogue, marks, options = {}) {
  const book = notebook(catalogue, marks, options);
  const entries = book.entries.map(entry => `<article>
<h2>${html(entry.title)}</h2>
${entry.author ? `<p class="byline">${html(entry.author)}</p>` : ''}
${entry.edition ? `<p class="edition">${html(entry.edition)}</p>` : `<p class="edition">Edition identifier: ${html(entry.editionId || 'Not recorded')}</p>`}
<p class="section">${entry.section ? html(entry.section) : `Saved section identifier: ${html(entry.sectionId || 'Not recorded')}`}</p>
<p class="kind">${entry.kind}</p>
<p class="dates">${entry.saved ? `Saved <time datetime="${entry.saved.iso}">${entry.saved.label}</time> · UTC` : 'Save date unavailable'}${entry.edited ? `<br>Last edited <time datetime="${entry.edited.iso}">${entry.edited.label}</time> · UTC` : ''}</p>
${entry.quote ? `<blockquote class="preserve">${html(entry.quote)}</blockquote>` : '<p>Bookmarked place; no quotation saved.</p>'}
${entry.note ? `<section class="thoughts"><h3>Your thoughts</h3><p class="preserve">${html(entry.note)}</p></section>` : ''}
${entry.href ? `<p class="return"><a href="${html(entry.href)}" rel="noreferrer">Return to passage</a></p>` : ''}
${entry.unavailable ? `<p class="unavailable">${entry.unavailable}</p>` : ''}
</article>`).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'none'; font-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; object-src 'none'">
<meta name="referrer" content="no-referrer">
<title>${html(book.title)} · Astor Pro</title>
<style>${printStyles}</style>
</head>
<body>
<main>
<header><p class="imprint">Astor Pro · Personal notebook</p><h1>${html(book.title)}</h1>
${book.exported ? `<p class="summary">Exported <time datetime="${book.exported.iso}">${book.exported.label}</time> · UTC</p>` : ''}
<p class="summary">${book.entries.length} ${book.entries.length === 1 ? 'entry' : 'entries'}</p></header>
${entries || '<p class="empty">No passages or personal notes were included in this copy.</p>'}
<footer>A private copy of your reading notebook. Quotations are kept separate from your personal thoughts.</footer>
</main>
</body>
</html>\n`;
}
