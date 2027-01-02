// Makes Kindle editions from Astor Pro. It reads the books and writes EPUB files; it changes nothing else.
//
//   node scripts/kindle/build.mjs <library folder> <output folder> [--covers <folder>] [--front <folder>] [key ...]
//
// The library folder holds content/<key>.json, as Astor Pro keeps it. It must not be in this public
// repository, and neither must the output, which is the whole of each book. With no keys, every
// Shakespeare title in editions.json is made.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateEdition } from '../../pro/app/reader/model.js';
import { setHeadings } from '../../pro/app/platform/section-label.js';
import { houseStyle, tidyQuotes, tidyReferences } from '../pro/library.mjs';
import { esc, renderNotes, renderText } from './render.mjs';
import { zip } from './zip.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..');
const PUBLISHER = 'Astor Library';

/** The edition exactly as Astor Pro's readers are sent it. */
export function readEdition(raw) {
  const edition = houseStyle(tidyQuotes(tidyReferences(validateEdition(JSON.parse(raw)))));
  setHeadings(edition.sections);
  return edition;
}

const page = (title, body, { type = '', className = '' } = {}) => `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en-GB" xml:lang="en-GB">
<head><title>${esc(title)}</title><link rel="stylesheet" type="text/css" href="kindle.css"/></head>
<body${type ? ` epub:type="${type}"` : ''}${className ? ` class="${className}"` : ''}>
${body}
</body>
</html>
`;

/** Scenes of one act share a file, so they follow on without a forced page between them. */
export function groupSections(sections) {
  const groups = [];
  for (const section of sections) {
    const part = (section.part || '').trim(), last = groups.at(-1);
    if (last && last.part === part && part) last.sections.push(section);
    else if (last && !part && !last.part && /sonnet/i.test(section.label) && /sonnet/i.test(last.sections[0].label)) last.sections.push(section);
    else groups.push({ part, sections: [section] });
  }
  return groups;
}

const same = (a, b) => a.toLowerCase().replace(/[^a-z0-9]+/g, '') === b.toLowerCase().replace(/[^a-z0-9]+/g, '');

function marked(unit, id = '') {
  const marks = unit.marks || [], notes = unit.notes || [], cuts = new Set([0, unit.text.length]);
  for (const mark of marks) { cuts.add(mark.start); cuts.add(mark.end); }
  for (const note of notes) cuts.add(note.at);
  const places = [...cuts].sort((a, b) => a - b); let out = '';
  places.forEach((at, index) => {
    for (const note of notes.filter(item => item.at === at)) out += `<sup><a epub:type="noteref" id="r-${id}-${note.number}" href="#${id}-${note.number}">${note.number}</a></sup>`;
    const end = places[index + 1]; if (end === undefined) return;
    const on = style => marks.some(mark => mark.style === style && mark.start <= at && mark.end >= end);
    let piece = esc(unit.text.slice(at, end)); if (on('italic')) piece = `<em>${piece}</em>`; if (on('bold')) piece = `<strong>${piece}</strong>`;
    out += piece;
  });
  return out;
}
const essayBody = (essay, id) => essay.blocks.map((block, index) => block.heading ? `<h3>${esc(block.heading)}</h3>` : `<p${index === 0 ? ' class="first"' : ''}>${marked(block, id)}</p>`).join('\n')
  + (essay.notes?.length ? `\n<h3>Notes</h3>\n${essay.notes.map(note => `<aside epub:type="footnote" id="${id}-${note.number}"><p class="note"><a epub:type="noteref" href="#r-${id}-${note.number}">${note.number}.</a> ${marked(note)}</p></aside>`).join('\n')}` : '');

export function buildEdition({ edition, key, front = null, cover = null, modified }) {
  const interval = edition.source.lineNumberInterval, files = [], contents = [], spine = [];
  const poetry = edition.kind === 'poetry';
  const add = (name, xhtml) => { files.push([`OEBPS/${name}`, xhtml]); spine.push(name); };

  // Title page
  add('title.xhtml', page(edition.title, `<h1>${esc(edition.title)}</h1>\n<p class="by">${esc(edition.author)}</p>\n<p class="kind">Complete text with annotations</p>\n<p class="house">${PUBLISHER}</p>`, { type: 'titlepage', className: 'title-page' }));
  spine.push('contents.xhtml');

  // About the edition
  const noteCount = edition.sections.reduce((sum, section) => sum + section.notes.length, 0);
  const scene = poetry ? 'section' : 'scene';
  const help = [
    `Tap a small raised number to read the note on the words before it. On most Kindles and in the Kindle app the note opens over the page. Where it opens on the page of notes instead, tap the number at the start of the note to go back to your place.`,
    `There are ${noteCount} notes. They are numbered afresh in every ${scene}, and gathered after the ${poetry ? 'poem' : 'play'}, where they can be read in order.`,
    poetry ? `Every fifth line is numbered. A note gives the number of its line.`
      : `In verse, every fifth line is numbered, beginning again in each scene. Prose has no line numbers here, because its lines depend on your screen and the size of type you choose. Every note gives its line in the printed Astor edition, in prose as in verse. Where two or more speakers share a line of verse, the later speakers’ words are set further in.`
  ];
  add('about.xhtml', page('Using this edition', `<h1>Using This Edition</h1>\n${help.map(text => `<p>${esc(text)}</p>`).join('\n')}${front?.text?.length ? `\n<h2>The text</h2>\n${front.text.map(unit => `<p>${marked(unit)}</p>`).join('\n')}` : ''}${front?.imprint?.length ? `\n<h2>Publication</h2>\n${front.imprint.map(unit => `<p>${marked(unit)}</p>`).join('\n')}` : ''}`, { className: 'plain' }));
  contents.push({ href: 'about.xhtml', label: 'Using This Edition' });

  if (front?.cast?.length) {
    add('persons.xhtml', page(front.castTitle || 'Persons of the Play', `<h1>${esc(front.castTitle || 'Persons of the Play')}</h1>\n${front.cast.map(unit => `<p${/^(The )?Scene:/i.test(unit.text) ? ' class="scene"' : ''}>${marked(unit)}</p>`).join('\n')}`, { className: 'cast' }));
    contents.push({ href: 'persons.xhtml', label: front.castTitle || 'Persons of the Play' });
  }

  // The text, and the notes that go with each part of it
  const groups = groupSections(edition.sections), notesPages = [];
  const firstText = 'text-1.xhtml';
  groups.forEach((group, index) => {
    const textFile = `text-${index + 1}.xhtml`, notesFile = `notes-${index + 1}.xhtml`;
    const alone = group.sections.length === 1 && (!group.part || same(group.part, group.sections[0].title) || same(group.part, group.sections[0].label));
    const sonnets = !group.part && group.sections.length > 1;
    const title = group.part || (sonnets ? edition.title : group.sections[0].label);
    const entry = { href: textFile, label: title, children: [] }, notesEntry = { href: notesFile, label: title, children: [] };
    const body = [`<h1>${esc(title)}</h1>`], notesBody = [`<h1>Notes: ${esc(title)}</h1>`];
    for (const section of group.sections) {
      const hasNotes = section.notes.length > 0;
      if (alone) body.push(`<div id="${section.id}">`);
      else { body.push(`<h2 id="${section.id}">${esc(section.title)}</h2>`); entry.children.push({ href: `${textFile}#${section.id}`, label: sonnets ? section.title : section.label }); }
      if (section.location) body.push(`<p class="place">${esc(section.location)}</p>`);
      if (section.summary) body.push(`<div class="summary"><p><b>${poetry ? 'Introduction' : 'Scene introduction'}.</b> ${esc(section.summary)}</p></div>`);
      body.push(renderText(section, { notesFile, interval }));
      if (alone) body.push('</div>');
      if (!hasNotes) continue;
      if (!alone) { notesBody.push(`<h2 id="notes-${section.id}">${esc(section.title)}</h2>`); notesEntry.children.push({ href: `${notesFile}#notes-${section.id}`, label: sonnets ? section.title : section.label }); }
      notesBody.push(renderNotes(section, { textFile }));
    }
    add(textFile, page(title, body.join('\n'), { type: 'bodymatter' }));
    contents.push(entry);
    if (group.sections.some(section => section.notes.length)) notesPages.push({ file: notesFile, title, html: page(`Notes: ${title}`, notesBody.join('\n'), { type: 'backmatter' }), entry: notesEntry });
  });

  // The introduction stands after the play: a reader opens the book to the text, and Amazon asks that books do not open with long editorial matter.
  if (front?.essays?.length) {
    const children = [];
    front.essays.forEach((essay, index) => {
      const name = `essay-${index + 1}.xhtml`;
      add(name, page(essay.title, `<h1>${esc(essay.title)}</h1>\n${essayBody(essay, `essay-${index + 1}`)}`, { className: 'essay' }));
      children.push({ href: name, label: essay.title });
    });
    contents.push({ href: children[0].href, label: poetry ? 'About the Poem' : 'About the Play', children });
  }
  notesPages.forEach(({ file, html }) => add(file, html));
  // Two levels is as deep as a Kindle's own list goes, so the notes are listed by act.
  contents.push({ href: notesPages[0].file, label: 'Notes', children: notesPages.map(({ file, title }) => ({ href: file, label: `Notes: ${title}` })) });

  const list = (entries, level = 0) => `<ol>${entries.map(entry => `<li><a href="${entry.href}">${esc(entry.label)}</a>${entry.children?.length ? `\n${list(entry.children, level + 1)}` : ''}</li>`).join('\n')}</ol>`;
  const nav = page('Contents', `<nav epub:type="toc" id="toc"><h1>Contents</h1>\n${list(contents)}</nav>
<nav epub:type="landmarks" id="landmarks" hidden="hidden"><ol><li><a epub:type="toc" href="contents.xhtml">Contents</a></li><li><a epub:type="bodymatter" href="${firstText}">Start of the text</a></li></ol></nav>`);

  const hash = createHash('sha256').update(`astor-library-kindle:${key}`).digest('hex');
  const uuid = `${hash.slice(0, 8)}-${hash.slice(8, 12)}-5${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
  let play = 0;
  const points = entries => entries.map(entry => { play += 1; return `<navPoint id="n${play}" playOrder="${orders.get(entry.href)}"><navLabel><text>${esc(entry.label)}</text></navLabel><content src="${entry.href}"/>${entry.children?.length ? points(entry.children) : ''}</navPoint>`; }).join('\n');
  const orders = new Map(); const walk = entries => entries.forEach(entry => { if (!orders.has(entry.href)) orders.set(entry.href, orders.size + 1); walk(entry.children || []); }); walk(contents);
  const ncx = `<?xml version="1.0" encoding="utf-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1" xml:lang="en-GB"><head><meta name="dtb:uid" content="urn:uuid:${uuid}"/><meta name="dtb:depth" content="2"/><meta name="dtb:totalPageCount" content="0"/><meta name="dtb:maxPageNumber" content="0"/></head>
<docTitle><text>${esc(edition.title)}</text></docTitle>
<navMap>${points(contents)}</navMap></ncx>
`;
  const idOf = name => name.replace(/\W+/g, '-');
  const opf = `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="en-GB">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="bookid">urn:uuid:${uuid}</dc:identifier>
<dc:title>${esc(edition.title)}</dc:title>
<dc:creator id="author">${esc(edition.author)}</dc:creator>
<meta refines="#author" property="role" scheme="marc:relators">aut</meta>
<dc:language>en-GB</dc:language>
<dc:publisher>${PUBLISHER}</dc:publisher>
<dc:source>${esc(edition.id)}</dc:source>
<meta property="dcterms:modified">${modified}</meta>
</metadata>
<manifest>
<item id="nav" href="contents.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
<item id="css" href="kindle.css" media-type="text/css"/>
${cover ? `<item id="cover-image" href="cover.${cover.type}" media-type="image/${cover.type === 'jpg' ? 'jpeg' : 'png'}" properties="cover-image"/>\n` : ''}${spine.filter(name => name !== 'contents.xhtml').map(name => `<item id="${idOf(name)}" href="${name}" media-type="application/xhtml+xml"/>`).join('\n')}
</manifest>
<spine toc="ncx">
${spine.map(name => `<itemref idref="${name === 'contents.xhtml' ? 'nav' : idOf(name)}"/>`).join('\n')}
</spine>
<guide><reference type="toc" title="Contents" href="contents.xhtml"/><reference type="text" title="Start of the text" href="${firstText}"/></guide>
</package>
`;
  return zip([
    ['mimetype', 'application/epub+zip'],
    ['META-INF/container.xml', '<?xml version="1.0" encoding="utf-8"?>\n<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>\n'],
    ['OEBPS/package.opf', opf], ['OEBPS/contents.xhtml', nav], ['OEBPS/toc.ncx', ncx],
    ['OEBPS/kindle.css', fs.readFileSync(path.join(here, 'kindle.css'))],
    ...(cover ? [[`OEBPS/cover.${cover.type}`, cover.body]] : []),
    ...files
  ]);
}

export const fileName = title => `${title.replace(/[’‘]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} - Astor Library Kindle Edition.epub`;

function main(args) {
  const option = name => { const at = args.indexOf(`--${name}`); return at < 0 ? null : args.splice(at, 2)[1]; };
  const covers = option('covers'), fronts = option('front'), [library, output, ...keys] = args;
  if (!library || !output) throw new Error('Say where the books are and where to put the EPUB files.');
  for (const folder of [library, output]) if (!path.relative(root, path.resolve(folder)).startsWith('..') && !path.resolve(folder).includes(`${path.sep}node_modules${path.sep}`)) throw new Error(`${folder} is inside this public repository. Keep whole books out of it.`);
  fs.mkdirSync(output, { recursive: true });
  const wanted = keys.length ? keys : JSON.parse(fs.readFileSync(path.join(here, 'editions.json'), 'utf8')).editions.map(item => item.key);
  for (const key of wanted) {
    const file = path.join(library, 'content', `${key}.json`), raw = fs.readFileSync(file, 'utf8'), edition = readEdition(raw);
    const frontFile = fronts && path.join(fronts, `${key}.json`), front = frontFile && fs.existsSync(frontFile) ? JSON.parse(fs.readFileSync(frontFile, 'utf8')) : null;
    const coverFile = covers && ['jpg', 'png'].map(type => path.join(covers, `${key}.${type}`)).find(name => fs.existsSync(name));
    const cover = coverFile ? { type: path.extname(coverFile).slice(1), body: fs.readFileSync(coverFile) } : null;
    const modified = fs.statSync(file).mtime.toISOString().replace(/\.\d+Z$/, 'Z');
    const epub = buildEdition({ edition, key, front, cover, modified }), target = path.join(output, fileName(edition.title));
    fs.writeFileSync(target, epub);
    console.log(JSON.stringify({ key, title: edition.title, file: path.basename(target), notes: edition.sections.reduce((sum, section) => sum + section.notes.length, 0), sections: edition.sections.length, front: Boolean(front), cover: Boolean(cover), sourceSha256: createHash('sha256').update(raw).digest('hex'), epubSha256: createHash('sha256').update(epub).digest('hex'), bytes: epub.length }));
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
