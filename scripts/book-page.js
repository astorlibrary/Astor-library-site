// Gives every /books/<slug>/ page the same plain shape.
//
// The book pages were written over a year by several hands and several
// scripts, and most of them introduced the book three times: in the opening,
// in an "edition card" and again in a section on what the edition contains.
// Many also carried their own plot summaries, character lists and study
// questions, which now live in the study guide. This module rebuilds the top
// of each page from what the page already says, keeps the book's history and
// sources, and drops what repeats.
//
// The order is that of an entry in a printed publisher's catalogue: the cover
// as a plate, printed on its own colour, facing the author, the title, one
// introduction and the editions with their prices (here, the links to buy);
// then the particulars of the work (when it was written and first printed,
// its form, setting and length, and how it begins); the study guide and
// revision; the book's own history, its sources, and a short foot.

const fs = require('fs');
const path = require('path');
const { topLevelBlocks } = require('./normalise-book-page');

// The colours each cover is printed in (scripts/build-edition-colours.mjs):
// the plate behind the cover is drawn from them in editorial.css.
// The accent is the hue of the cover's drawings (scripts/build-book-accents.js).
function readAsset(name) {
  const file = path.join(__dirname, '..', 'assets', name);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
}
// Each edition's full description, word for word as the publisher supplied it
// (paragraphs, and lists of what the edition contains).
const DESCRIPTIONS = require('./book-descriptions.json');
const COVER_COLOURS = readAsset('edition-colours.json');
const COVER_ACCENTS = readAsset('book-accents.json');

function luminance(hex) {
  const value = String(hex).replace('#', '');
  const [r, g, b] = [0, 2, 4].map(at => parseInt(value.slice(at, at + 2), 16) / 255)
    .map(channel => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// The attributes that print a book's opening on its cover's colours. A pale
// cover (the Shakespeare plays are printed on a near-white) is marked so the
// stylesheet can tint its plate with the hue of the cover's drawings, enough
// for the cover to stand out on it.
function plateAttributes(slug) {
  const colours = COVER_COLOURS[slug];
  if (!colours || !/^#[0-9a-f]{6}$/i.test(colours.ground) || !/^#[0-9a-f]{6}$/i.test(colours.ink)) return '';
  const tone = luminance(colours.ground) > 0.5 ? 'pale' : luminance(colours.ground) > 0.2 ? 'mid' : 'deep';
  const accent = /^#[0-9a-f]{6}$/i.test(COVER_ACCENTS[slug] || '') ? ';--cover-accent:' + COVER_ACCENTS[slug] : '';
  return ' data-cover="' + tone + '" style="--cover:' + colours.ground + ';--cover-line:' + colours.ink + accent + '"';
}

// "Play · Tragedy", "Novel · Bildungsroman"; a genre that already names the
// form ("Gothic novella") stands alone.
function formLabel(record) {
  const form = String(record.form || '').trim();
  const genre = String(record.genre || '').trim();
  if (!form) return genre;
  const Form = form.charAt(0).toUpperCase() + form.slice(1);
  if (!genre || genre.toLowerCase() === form.toLowerCase()) return Form;
  if (genre.toLowerCase().includes(form.toLowerCase())) return genre;
  return Form + ' · ' + genre;
}

function formatYear(year) {
  const value = Number(year);
  if (!Number.isFinite(value)) return String(year);
  return value < 0 ? Math.abs(value) + ' BC' : String(value);
}

// The first sentence of a book in prose, as a catalogue quotes it. The study
// records give it as one line, so verse (whose line breaks the record does
// not keep) is left out rather than printed run together.
const PROSE_FORMS = new Set(['novel', 'novella', 'story collection', 'memoir', 'non-fiction']);
function openingHtml(record) {
  let line = String(record?.openingLine || '').trim();
  if (!line || !PROSE_FORMS.has(record.form) || line.length > 280) return '';
  // A record that stops at a comma stops mid-sentence, and says so.
  if (/[,;:]$/.test(line)) line = line.slice(0, -1) + '…';
  return '<figure class="book-opening"><blockquote><p>' + escapeHtml(line) + '</p></blockquote><figcaption>How it begins</figcaption></figure>';
}

// The particulars of the work, from its study record, with its collection,
// which every book has.
function particularsHtml(book, record, collectionHref) {
  const rows = [];
  // "c. 1606" keeps its small c.
  const capital = text => (/^c\. ?\d/.test(text) ? text : text.charAt(0).toUpperCase() + text.slice(1));
  if (record) {
    if (record.written) rows.push(['Written', escapeHtml(capital(String(record.written).trim()))]);
    if (record.firstPublished) rows.push([Number(record.firstPublished) < 1700 ? 'First printed' : 'First published', escapeHtml(formatYear(record.firstPublished))]);
    const form = formLabel(record);
    if (form) rows.push(['Form', escapeHtml(form)]);
    if (record.setting) rows.push(['Setting', escapeHtml(capital(String(record.setting).trim()))]);
    if (record.lengthNote) rows.push(['Length', escapeHtml(capital(String(record.lengthNote).trim()))]);
  }
  if (book.collection) rows.push(['Collection', '<a href="' + escapeHtml(collectionHref || '/library/') + '">' + escapeHtml(book.collection) + '</a>']);
  const opening = openingHtml(record);
  if (!rows.length && !opening) return '';
  // Without a study record a book has only its collection; it stands under
  // the entry rather than across the page.
  const shape = opening ? ' has-opening' : rows.length <= 2 ? ' is-brief' : '';
  return '<section class="book-particulars' + shape + '" aria-labelledby="book-particulars-title">' +
    '<h2 class="book-particulars-title" id="book-particulars-title">The work</h2>' + opening +
    '<dl>' + rows.map(([term, value]) => '<div><dt>' + term + '</dt><dd>' + value + '</dd></div>').join('') + '</dl></section>';
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function plain(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function decodeBasic(text) {
  return text
    .replace(/&rsquo;/g, '’').replace(/&lsquo;/g, '‘')
    .replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”')
    .replace(/&amp;/g, '&').replace(/&eacute;/g, 'é').replace(/&euml;/g, 'ë');
}

function inner(block, tag, cls) {
  const pattern = cls
    ? new RegExp('<' + tag + '\\b[^>]*class="[^"]*\\b' + cls + '\\b[^"]*"[^>]*>([\\s\\S]*?)</' + tag + '>', 'i')
    : new RegExp('<' + tag + '\\b[^>]*>([\\s\\S]*?)</' + tag + '>', 'i');
  return (block.match(pattern) || [])[1] || '';
}

// Straight apostrophes are set as the rest of the site sets them; nothing else
// in a supplied description is touched.
function descriptionHtml(blocks) {
  const set = text => escapeHtml(text.replace(/'/g, '’'));
  return blocks.map(block => Array.isArray(block)
    ? '<ul>' + block.map(item => '<li>' + set(item) + '</li>').join('') + '</ul>'
    : '<p>' + set(block) + '</p>').join('');
}

// Headings that name the book's own study material. Where a study guide
// exists, the guide carries this material and the page drops it.
const STUDY_HEADINGS = [
  /^a closer reading/i, /^at a glance/i, /^characters?\b/i, /^principal characters/i, /^four groups of characters/i,
  /^historical figures in the play/i, /^character and allegory/i, /^(five|six|three|seven|ten) (key|stages|turning|decisive)/i,
  /^key passages/i, /^passages to return to/i, /^how the (action|story|fable|farce|deceptions|novel|poem)/i,
  /^language( and| ,|,|$)/i, /^form, language/i, /^narrative (design|pace|structure)/i, /^structure and/i,
  /^reading the/i, /^ways to study/i, /^the story'?s movement/i, /^the shape of the/i, /^the plot$/i, /^the story\.?$/i,
  /^book-by-book structure/i, /^what the reader knows/i, /^what changes in/i, /^does henry mature/i, /^hal’s education/i,
  /^hamlet’s delay/i, /^jekyll’s mistakes/i, /^huck’s voice/i, /^four key words/i, /^four rhetorical/i, /^three patterns/i,
  /^who (gets believed|owns the ending|introduces)/i, /^six (key|stages|turning)/i, /^the seven phases/i, /^the twelve (books|cases)/i,
  /^four (courtships|voyages)/i, /^the (four|three) /i, /^critical guide/i, /^context and themes/i, /^the narrator/i,
  /^sense and sensibility$/i, /^pip’s world/i, /^buck’s world/i, /^court, tavern/i, /^loyalties$/i, /^evidence$/i,
  /^objects$/i, /^violence$/i, /^women$/i, /^theatre$/i, /^the crown$/i, /^the kingdom$/i, /^denmark$/i, /^messina$/i,
  /^rome and egypt$/i, /^aufidius$/i, /^a kingdom divided$/i, /^the case begins$/i, /^the celebration$/i, /^chance and cause$/i
];

// Never kept: they belong to coursework, not to a book page.
const ALWAYS_DROP = [/^questions for/i, /^topics for analysis/i, /^open questions/i, /^questions for the stage/i, /^ways to study/i, /^aqa\b/i, /^choose your edition/i];

const KICKER_RULES = {
  'edition contents': { role: 'edition' },
  'this astor edition': { role: 'edition' },
  'about the work': { role: 'study' },
  // Three one-line "routes" through the book say less than the sections
  // around them.
  'reading routes': { role: 'drop' },
  'critical reading': { role: 'study' },
  'plot and structure': { role: 'study' },
  'characters': { role: 'study' },
  'characters and speakers': { role: 'study' },
  'study questions': { role: 'drop' },
  'text and context': { role: 'keep' },
  'text, sources and performance': { role: 'keep' },
  'further reference': { role: 'sources' },
  'sources': { role: 'sources' },
  'the shape of the work': { role: 'study' },
  'book, history and form': { role: 'keep' },
  'how the work moves': { role: 'study' },
  'close reading': { role: 'study' },
  'from the archive': { role: 'keep' },
  'history and context': { role: 'keep' },
  'sources and further reading': { role: 'sources' }
};

// Blocks that carry thematic summaries in coloured panels ("Crown — Henry
// IV…"). They repeat the guide and are dropped wherever a guide exists.
const PANEL_STRIP = /^<section class="(?:[a-z]+-strip|dream-strip|north-strip|voyage-grid|scene-grid|trick-grid|ado-grid|phase-grid|ritual-grid|portrait-grid|image-wall|book-grid)\b/;

function classOf(block) {
  return (block.match(/^<[a-z]+\b[^>]*class="([^"]*)"/i) || [])[1] || '';
}

function isSectionTitle(block) {
  return /^<section class="section-title\b/.test(block);
}

function headingOf(block) {
  return decodeBasic(plain(inner(block, 'h2')));
}

function kickerOf(block) {
  return decodeBasic(plain(inner(block, 'p', 'kicker'))).toLowerCase();
}

// Turns the "what this edition contains" material into one short list or paragraph.
function editionContents(blocks, start) {
  const title = blocks[start];
  let list = (title.match(/<ul class="edition-includes">[\s\S]*?<\/ul>/) || [])[0] || '';
  let note = '';
  const intro = plain(inner(title.replace(/<h2[\s\S]*?<\/h2>/, '').replace(/<p class="kicker">[\s\S]*?<\/p>/, ''), 'p'));
  if (intro && !/^everything listed here/i.test(intro)) note = intro;
  let consumed = 1;
  const next = blocks[start + 1] || '';
  if (/^<section class="timeline"/.test(next) && /edition-card/.test(next)) {
    consumed = 2;
    if (!list) list = (next.match(/<ul class="edition-includes">[\s\S]*?<\/ul>/) || [])[0] || '';
    if (!note) {
      const paragraphs = [...next.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(match => match[1]);
      const describing = paragraphs.find(text => /\b(this|the) (astor|study|edition)\b|\bedition (contains|presents|prints|includes)|\bincludes\b/i.test(plain(text)));
      if (describing) note = describing;
    }
  }
  return { list, note, consumed };
}

function cardContents(card) {
  const list = (card.match(/<ul class="edition-includes">[\s\S]*?<\/ul>/) || [])[0] || '';
  const paragraphs = [...card.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(match => match[1]);
  const note = paragraphs.find(text => /\b(this|the) (astor|study|edition)\b|\bedition (contains|presents|prints|includes)|\bincludes\b/i.test(plain(text))) || '';
  return { list, note };
}

// Drops a heading's closing full stop, but not the one after an initial ("W. S.").
function cleanHeading(text) {
  return text.replace(/(?<!\b[A-Z])\.\s*$/, '');
}

// A section-title block, rewritten as a plain heading. The line of
// explanation many of them carried under the heading ("Before the later
// production record, Macbeth already has…") only announced what followed, and
// is left out.
function slug(text) {
  return plain(text).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function plainSectionTitle(block, heading) {
  const h2 = heading || cleanHeading(inner(block, 'h2'));
  const id = (block.match(/^<section class="section-title[^"]*"[^>]*\bid="([^"]+)"/) || [])[1] || slug(h2);
  const rest = block
    .replace(/^<section[^>]*>/, '')
    .replace(/<\/section>\s*$/, '')
    .replace(/<p\b[^>]*>[\s\S]*?<\/p>/g, '')
    .replace(/<h2[^>]*>[\s\S]*?<\/h2>/, '')
    .trim();
  return '<section class="section-title" id="' + id + '"><h2>' + h2 + '</h2>' + rest + '</section>';
}

// Groups the page's material under its section headings, so a heading and
// everything until the next heading can be kept or dropped together.
function groupSections(blocks) {
  const groups = [];
  let current = { title: null, body: [] };
  for (const block of blocks) {
    if (isSectionTitle(block)) {
      if (current.title || current.body.length) groups.push(current);
      current = { title: block, body: [] };
    } else {
      current.body.push(block);
    }
  }
  if (current.title || current.body.length) groups.push(current);
  return groups;
}

// Each Study Edition is described from its own record in study-editions.json,
// which follows the book's title and listing. A standard Astor edition already
// has the text, summaries, notes and context, so the line leaves those out.
const STUDY_EDITIONS = new Map(require('./study-editions.json').list.map(edition => [edition.buy, edition]));
const BASIC_CONTENTS = /^(the (full|complete)\b|both (texts|parts)|a summary of every|summaries$|chapter summaries|scene (and chapter )?recaps|“what’s just happened|explanatory notes|annotations|full notes|line-by-line|the 1897 text|the play, annotated|(historical )?context( boxes)?$|a guide to the context)/i;

function listWords(items) {
  if (items.length < 2) return items.join('');
  return items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1];
}

function studyNote(edition) {
  if (!edition) return '';
  if (edition.paired) return edition.title + ' in one volume, with study material for both.';
  const added = edition.contents
    .filter(item => !BASIC_CONTENTS.test(item))
    .map(item => (/^(GCSE|A-level|“)/.test(item) ? item : item.charAt(0).toLowerCase() + item.slice(1)));
  return added.length ? 'Includes ' + listWords(added) + '.' : '';
}

// What a Study Edition contains, in a sentence, from the same record.
const WHOLE_TEXT = /^(the (full|complete)\b|both parts|the 1897 text|the play, annotated)/i;
function studyContents(edition) {
  if (!edition) return '';
  const text = (edition.contents.find(item => WHOLE_TEXT.test(item)) || '').replace(/, with line numbers$/, '');
  const added = edition.contents
    .filter(item => !BASIC_CONTENTS.test(item) && !WHOLE_TEXT.test(item))
    .map(item => (/^(GCSE|A-level|“)/.test(item) ? item : item.charAt(0).toLowerCase() + item.slice(1)));
  if (!text) return studyNote(edition);
  return text + (added.length ? ', with ' + listWords(added) : '') + '.';
}

// A format note that only repeats the edition's list of contents is left out.
function repeatsList(note, listHtml) {
  if (!note || !listHtml) return false;
  const listed = plain(decodeBasic(listHtml)).toLowerCase();
  return note.split(/\s+·\s+/).every(item => listed.includes(item.trim().toLowerCase()));
}

// An edition's line of details, "174 pages · Published 9 October 2026 ·
// ISBN …", shows whichever of the three are recorded (a Kindle edition has
// no ISBN). It is left out when the page's own table of details already
// gives those figures.
function formatDetails(format) {
  return [
    format.pages ? format.pages + ' pages' : '',
    format.published ? 'Published ' + format.published : '',
    format.isbn ? 'ISBN ' + format.isbn : ''
  ].filter(Boolean);
}

function repeatsDetails(note, detailsHtml) {
  if (!note || !detailsHtml) return false;
  const numbers = note.match(/\d+/g) || [];
  const details = plain(detailsHtml);
  return numbers.length > 0 && numbers.every(number => details.includes(number));
}

// The editions whose name is the heading their formats stand under.
const NAMED_ABOVE = /^(expanded scholarly|standard) edition$/i;

// `allCovers` shows every row's cover once any row has a cover of its own (a
// hardback's differs from the paperback's), so that the rows of one list
// line up. `underHeading` is for a list that stands beside the name and
// contents of its edition: a Study Edition's row is then named by its title,
// and neither the kind of edition nor what it contains is said twice.
function formatRows(formats, mainImage, listHtml, bookTitle, detailsHtml, { allCovers = false, underHeading = false } = {}) {
  if (!formats || !formats.length) return '';
  // The Hardbacks page links to #hardback-edition on each book's page.
  const firstHardback = formats.find(format => format.format === 'Hardback');
  const someCover = allCovers && formats.some(format => format.image && format.image !== mainImage);
  return formats.map(format => {
    const isStudy = /study/i.test(format.format);
    const edition = isStudy ? STUDY_EDITIONS.get(format.url) : null;
    const label = isStudy ? (edition?.paired ? 'Paired Study Edition' : 'Study Edition') : format.format;
    // A Study Edition that covers more than this book (Henry IV, Parts 1 and
    // 2, sold on both plays' pages) says so in its name.
    const key = text => String(text).toLowerCase().replace(/[^a-z0-9]/g, '');
    const sameTitle = (a, b) => key(a).startsWith(key(b)) || key(b).startsWith(key(a));
    const editionName = format.edition || (edition && !edition.paired && bookTitle && !sameTitle(edition.title, bookTitle) ? edition.title : '');
    const named = editionName && !(underHeading && (edition || NAMED_ABOVE.test(editionName))) ? ' <span class="book-format-edition">' + escapeHtml(editionName) + '</span>' : '';
    const noteText = (repeatsList(format.note, listHtml) || repeatsDetails(format.note, detailsHtml) ? '' : format.note) || studyNote(edition);
    const note = noteText && !(underHeading && edition) ? '<p class="book-format-note">' + escapeHtml(noteText) + '</p>' : '';
    // Each item stays on one line, so a narrow screen breaks between them.
    const detailItems = formatDetails(format);
    const details = detailItems.length && !repeatsDetails(detailItems.join(' · '), detailsHtml)
      ? '<p class="book-format-details">' + detailItems.map(item => '<span>' + escapeHtml(item) + '</span>').join('&nbsp;· ') + '</p>'
      : '';
    const thumb = format.image && (format.image !== mainImage || someCover)
      ? '<img class="book-format-cover" src="' + escapeHtml(format.image) + '" alt="" width="48" height="72" loading="lazy" decoding="async">'
      : '';
    // Every link reads "Buy on Amazon"; a screen reader also hears which
    // format it buys.
    const which = isStudy
      ? label + (editionName || edition?.paired ? ', ' + (editionName || edition.title) : '')
      : (editionName ? editionName + ', ' : '') + format.format.toLowerCase();
    const more = format.page && !underHeading ? '<a class="book-format-more" href="' + escapeHtml(format.page) + '">About this edition</a>' : '';
    const unavailable = format.unavailableIn ? ' data-unavailable-in="' + escapeHtml(format.unavailableIn.join(' ')) + '"' : '';
    const anchor = format === firstHardback ? ' id="hardback-edition"' : '';
    const brief = !note && !details && !more ? ' is-brief' : '';
    return '<li class="book-format astor-buy-item' + (thumb ? ' has-cover' : '') + brief + '"' + anchor + unavailable + '>' + thumb +
      '<div class="book-format-text"><p class="book-format-name">' + (underHeading && edition ? '<strong>' + escapeHtml(edition.title) + '</strong>' : escapeHtml(label)) + named + '</p>' + note + details + more + '</div>' +
      '<p class="astor-buy-actions"><a class="book-format-buy astor-buy-button" href="' + escapeHtml(format.url) + '" rel="noopener">Buy on Amazon<span class="astor-visually-hidden">: ' + escapeHtml(which) + '</span></a></p></li>';
  }).join('');
}

// The editions of a work that exist, in one order: the edition the page is
// about with its formats, the Study Edition, the Paired Study Editions, and
// the Expanded Scholarly Edition (or, on that edition's own page, the
// standard one). Each has a name, what it contains, and its formats to buy.
const EXPANDED_NOTE = 'The complete play, with more on its text, criticism, context and performance history.';
const STANDARD_NOTE = 'The complete play with notes, in a shorter volume.';
function editionGroups({ formats, coverSrc, editionList, titleText, detailsHtml, editionHtml, description, otherEditionLink, expanded }) {
  const all = formats || [];
  const rows = (list, options) => formatRows(list, coverSrc, editionList, titleText, detailsHtml, { underHeading: true, ...options });
  const study = all.filter(format => /study/i.test(format.format));
  const paired = study.filter(format => STUDY_EDITIONS.get(format.url)?.paired);
  const single = study.filter(format => !paired.includes(format));
  const own = all.filter(format => !study.includes(format));
  // Great Expectations describes its Study Edition here, so the words go with
  // that edition; and where two paperbacks each say what they contain, a line
  // about one of them (Frankenstein's) would be wrong above both.
  const aboutStudy = single.length === 1 && /^<p>The Study Edition\b/.test(editionHtml);
  const named = own.filter(format => format.edition && format.note).length > 1;
  const aboutOne = named && /^<p>This edition\b/.test(editionHtml);
  const groups = [{
    kind: expanded ? 'expanded' : 'standard',
    name: expanded ? 'Expanded Scholarly Edition' : own.filter(format => format.format === 'Paperback').length > 1 ? 'Standard annotated editions' : 'Standard annotated edition',
    about: aboutStudy || aboutOne ? '' : editionHtml,
    description,
    rows: rows(own, { allCovers: true })
  }];
  if (single.length) {
    const several = single.length > 1;
    const about = single.map(format => {
      const edition = STUDY_EDITIONS.get(format.url);
      const contents = studyContents(edition);
      return contents ? '<p>' + (several ? '<strong>' + escapeHtml(edition.title) + '</strong> ' : '') + escapeHtml(contents) + '</p>' : '';
    }).join('');
    groups.push({
      kind: 'study', name: several ? 'Study Editions' : 'Study Edition', about: aboutStudy ? editionHtml : about, rows: rows(single),
      page: (single.find(format => format.page) || {}).page, pageName: several ? 'About the Study Edition of ' + titleText : 'About this edition'
    });
  }
  if (paired.length) {
    groups.push({
      kind: 'paired', name: paired.length > 1 ? 'Paired Study Editions' : 'Paired Study Edition',
      about: '<p>Two texts in one volume, with recaps, context, key quotations, themes and critical analysis for both.</p>', rows: rows(paired)
    });
  }
  if (otherEditionLink) {
    const other = otherEditionLink.href.split('/')[2];
    const toExpanded = /-expanded-scholarly-edition$/.test(other);
    groups.push({
      kind: toExpanded ? 'expanded' : 'standard', name: toExpanded ? 'Expanded Scholarly Edition' : 'Standard annotated edition',
      about: '<p>' + (toExpanded ? EXPANDED_NOTE : STANDARD_NOTE) + '</p>',
      rows: formatRows((require('./book-formats.json')[other] || []).filter(format => !/study/i.test(format.format)).map(({ note, ...format }) => ({ ...format, edition: toExpanded ? 'Expanded Scholarly Edition' : 'Standard edition' })), coverSrc, '', '', '', { underHeading: true }),
      page: otherEditionLink.href, pageName: 'About this edition'
    });
  }
  return groups.filter(group => group.rows || group.page);
}

// Astor Pro: the complete text on screen, with the edition's annotations. It
// is kept in the architecture but prints nothing until Pro opens: there is no
// public placeholder. When it opens, give `href` the address. Then the place
// on every book page with a study guide appears, and build-static.js adds Pro
// to the contents line of the masthead (after Seasonal Library) and to the
// colophon. `status`, if set, prints beside the name on book pages.
const ASTOR_PRO = {
  status: '',
  name: 'Astor Pro',
  // {title} is the book's title, set in italics.
  note: 'The complete text of {title} to read on screen, with the edition’s annotations beside it.',
  href: '',
  action: 'Read it in Astor Pro'
};

function astorProPlace(title) {
  if (!ASTOR_PRO.href) return '';
  const note = escapeHtml(ASTOR_PRO.note).replace('{title}', '<cite>' + escapeHtml(title) + '</cite>');
  const action = ASTOR_PRO.href
    ? '<p class="book-pro-action"><a href="' + escapeHtml(ASTOR_PRO.href) + '">' + escapeHtml(ASTOR_PRO.action) + '</a></p>'
    : '';
  return '<div class="book-pro" id="astor-pro"><p class="book-pro-head"><span class="book-pro-name">' + escapeHtml(ASTOR_PRO.name) + '</span>' +
    (ASTOR_PRO.status ? '<span class="book-pro-status">' + escapeHtml(ASTOR_PRO.status) + '</span>' : '') + '</p>' +
    '<p class="book-pro-note">' + note + '</p>' + action + '</div>';
}

function restructureBookPage(html, ctx) {
  const mainOpen = html.match(/<main\b[^>]*>/);
  if (!mainOpen) return html;
  const innerStart = mainOpen.index + mainOpen[0].length;
  const innerEnd = html.lastIndexOf('</main>');
  if (innerEnd <= innerStart) return html;
  const raw = html.slice(innerStart, innerEnd);
  let blocks = topLevelBlocks(raw).map(block => block.text.trim()).filter(text => text && !/^<!--/.test(text));

  const { book, collectionHref, formats, guideSlug, passages, seasons } = ctx;

  // --- the opening ---------------------------------------------------------------
  const heroIndex = blocks.findIndex(block => /^<section[^>]*class="[^"]*(?:page-intro|-hero)\b/.test(block));
  const hero = heroIndex >= 0 ? blocks[heroIndex] : '';
  const authorHtml = inner(hero, 'p', 'kicker') || escapeHtml(book.author || '');
  const titleHtml = cleanHeading(inner(hero, 'h1') || escapeHtml(book.title));
  const decks = [...hero.matchAll(/<p class="deck">([\s\S]*?)<\/p>/g)].map(match => match[1]);
  const aside = (hero.match(/<aside[\s\S]*?<\/aside>/) || [''])[0];
  const heroImage = (aside.match(/<img\b[^>]*\bsrc="([^"]+)"/) || [])[1];
  const coverSrc = book.image || heroImage;
  // The opening note beside the cover often says what the edition contains:
  // "Astor Library edition. The complete play with…". Labels such as
  // "Paperback · Edited by Haydn Wood" say nothing and are left out.
  let asideNote = '';
  for (const paragraph of aside.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
    const text = paragraph[1].replace(/<strong>[\s\S]*?<\/strong>\s*(?:<br>)?/, '').trim();
    if (plain(text).length > 40 && !/\b(AQA|OCR|Edexcel|WJEC|GCSE)\b/.test(text)) { asideNote = text; break; }
  }
  if (heroIndex >= 0) blocks.splice(heroIndex, 1);

  // --- what the edition contains --------------------------------------------------
  let editionList = '';
  let editionNote = '';
  for (let index = 0; index < blocks.length; index++) {
    const block = blocks[index];
    if (isSectionTitle(block) && (KICKER_RULES[kickerOf(block)]?.role === 'edition' || /^(what this (?:astor )?edition contains|text and supporting material)/i.test(headingOf(block)))) {
      const found = editionContents(blocks, index);
      editionList = editionList || found.list;
      editionNote = editionNote || found.note;
      blocks.splice(index, found.consumed);
      index -= 1;
    }
  }
  blocks = blocks.filter(block => {
    if (/^<article class="edition-card/.test(block) || (/^<section class="timeline"/.test(block) && /<article class="edition-card/.test(block) && !/<article class="prod-card/.test(block))) {
      const found = cardContents(block);
      editionList = editionList || found.list;
      editionNote = editionNote || found.note;
      return false;
    }
    return true;
  });
  const editionHtml = editionList
    ? editionList.replace('class="edition-includes"', 'class="book-edition-list"')
    : (editionNote || asideNote) ? '<p>' + (editionNote || asideNote) + '</p>' : '';

  // --- the standard and expanded editions ------------------------------------------
  // Five plays have an Expanded Scholarly Edition as well as the standard one.
  // The old "Standard or expanded scholarship" panel becomes one sentence.
  // On a work's own page it becomes a line among the other editions.
  let otherEdition = '';
  let otherEditionLink = null;
  const choice = blocks.find(block => /^<section class="edition-choice-band"/.test(block));
  if (choice) {
    const hrefs = [...choice.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
    const expanded = hrefs.find(href => /-expanded-scholarly-edition\/$/.test(href));
    const standard = hrefs.find(href => !/-expanded-scholarly-edition\/$/.test(href));
    if (expanded && ctx.href !== expanded) {
      otherEdition = '<p class="book-other-edition">There is also an <a href="' + escapeHtml(expanded) + '">Expanded Scholarly Edition</a>, with more on the text, its criticism, its context and its performance history.</p>';
      otherEditionLink = { href: expanded, name: 'Expanded Scholarly Edition', note: EXPANDED_NOTE };
    } else if (standard && ctx.href !== standard) {
      otherEdition = '<p class="book-other-edition">The <a href="' + escapeHtml(standard) + '">standard Astor edition</a> is also available.</p>';
      otherEditionLink = { href: standard, name: 'The standard Astor edition', note: '' };
    }
  }

  // --- "A closer look" ----------------------------------------------------------------
  // Thirty-one pages carry a longer account of publication and history in a
  // block of its own. Its articles join the page's sections and its sources
  // join the source list.
  let depthSources = '';
  blocks = blocks.flatMap(block => {
    if (!/^<section class="book-depth"/.test(block)) return [block];
    const grid = (block.match(/<div class="book-depth-grid">[\s\S]*?<\/div>(?=<details|<\/section>)/) || [''])[0];
    const list = (block.match(/<details class="book-depth-sources">[\s\S]*?(<ul>[\s\S]*?<\/ul>)/) || [])[1] || '';
    if (list) depthSources = '<h3>Publication and history</h3>' + list;
    return ['<section class="section-title" id="further-context"><h2>Publication and history</h2></section>', grid];
  });

  // --- the "Reader's guide" opening ---------------------------------------------------
  // Eight pages open with a reading of the book under a "Reader's guide" label.
  // Where a study guide exists, that reading belongs to the guide. Elsewhere it
  // stays under its own heading, without the label or the line announcing it.
  blocks = blocks.flatMap(block => {
    if (!/^<section class="book-editorial-opening"/.test(block)) return [block];
    if (guideSlug) return [];
    const lead = (block.match(/<div class="book-editorial-lead">([\s\S]*?)<\/div>/) || [])[1] || '';
    const heading = cleanHeading(inner(lead, 'h3'));
    const body = lead.replace(/<h3[\s\S]*?<\/h3>/, '').trim();
    if (!heading || !body) return [];
    return ['<section class="section-title" id="work"><h2>' + heading + '</h2></section>', '<div class="book-reading">' + body + '</div>'];
  });

  // --- drop what repeats or what belongs elsewhere --------------------------------
  const dropClasses = /^(quick-facts|page-contents|astor-toolkit|edition-sample|edition-format-panel|edition-choice-band|astor-buy|astor-page-credit|book-passage-shelf|context-image-shelf|season-book-backlinks|book-end-nav|book-breadcrumb|book-callout)\b/;
  blocks = blocks.filter(block => !dropClasses.test(classOf(block)) && !/^<nav class="book-breadcrumb/.test(block) && !/^<style\b/.test(block));
  if (guideSlug) blocks = blocks.filter(block => !PANEL_STRIP.test(block));

  // --- keep the book's history, in plain sections ----------------------------------
  const groups = groupSections(blocks);
  const kept = [];
  let sourcesHtml = '';
  for (const group of groups) {
    if (!group.title) {
      kept.push(...group.body);
      continue;
    }
    const heading = headingOf(group.title);
    const rule = KICKER_RULES[kickerOf(group.title)];
    if (ALWAYS_DROP.some(pattern => pattern.test(heading)) || rule?.role === 'drop') continue;
    const study = rule?.role === 'study' || (!rule && STUDY_HEADINGS.some(pattern => pattern.test(heading)));
    if (study && guideSlug) continue;
    // Only the reading list goes to the end. "Sources and story traditions"
    // and the like are about the book's own sources (Ovid, Holinshed) and
    // stay where they stand, under their own heading.
    const isSources = rule?.role === 'sources' || /^(sources|sources and further reading|texts and publication records)\.?$|^texts, archives/i.test(heading);
    const title = plainSectionTitle(group.title, isSources ? 'Sources' : undefined);
    const section = title + group.body.join('\n');
    if (isSources) sourcesHtml += section;
    else kept.push(section);
  }
  // A source list with no heading of its own still goes at the end.
  for (let index = kept.length - 1; index >= 0; index--) {
    if (/^<nav class="source-list/.test(kept[index]) && !/<section class="section-title"/.test(kept[index])) {
      sourcesHtml = '<section class="section-title" id="sources"><h2>Sources</h2></section>' + kept[index] + sourcesHtml;
      kept.splice(index, 1);
    }
  }
  if (depthSources) {
    sourcesHtml = (sourcesHtml || '<section class="section-title" id="sources"><h2>Sources</h2></section>') + '<div class="book-depth-sources">' + depthSources + '</div>';
  }
  if (sourcesHtml && !/id="sources"/.test(sourcesHtml)) sourcesHtml = sourcesHtml.replace('<section class="section-title"', '<section class="section-title" id="sources"');

  // --- the new opening --------------------------------------------------------------
  // Under the printed formats: the two free things this site has for the
  // book, by name.
  const linkLine = guideSlug
    ? '<ul class="book-study">' +
      '<li><a href="/guides/' + escapeHtml(guideSlug) + '/">Study guide</a></li>' +
      '<li><a href="/play/?book=' + escapeHtml(guideSlug) + '">Revise</a></li>' +
      '</ul>'
    : '';
  // Astor Pro, the complete text to read on screen with its annotations:
  // ASTOR_PRO above holds its wording and address. Until it has an address
  // it prints nothing; then it appears on the pages of books that have a
  // study guide.
  // The title as text, with entities such as &rsquo; turned back into
  // characters, so that escaping it again does not print the entity itself.
  const titleText = decodeBasic(plain(titleHtml));
  const proNote = ctx.pro === false || !guideSlug ? '' : astorProPlace(titleText);

  const cover = coverSrc
    ? '<figure class="book-cover"><img src="' + escapeHtml(coverSrc) + '" alt="' + escapeHtml(titleText) + ', Astor Library edition" width="400" height="600"></figure>'
    : '';
  const breadcrumb = '<nav class="book-breadcrumb" aria-label="Breadcrumb"><a href="/library/">All books</a><span aria-hidden="true">/</span>' +
    '<a href="' + escapeHtml(collectionHref || '/library/') + '">' + escapeHtml(book.collection || 'Books') + '</a><span aria-hidden="true">/</span><span aria-current="page">' + escapeHtml(titleText) + '</span></nav>';
  const author = book.authorHref && !/<a\b/.test(authorHtml)
    ? '<a href="' + escapeHtml(book.authorHref) + '">' + authorHtml + '</a>'
    : authorHtml;
  const detailsHtml = (kept.join('').match(/<dl class="book-details">[\s\S]*?<\/dl>/) || [''])[0];
  const buyRows = formatRows(formats, coverSrc, editionList, titleText, detailsHtml);
  // A work with its own page in the current design (work-page.js) is
  // assembled there from the same material.
  if (ctx.workPage) {
    const { workPage } = require('./work-page');
    // A page with an introduction of its own prints the description with the
    // edition it describes. On a page whose introduction is a paragraph of the
    // description, the whole description is the introduction.
    const supplied = DESCRIPTIONS[String(ctx.href || book.href || '').split('/')[2]];
    const description = supplied ? descriptionHtml(supplied.blocks) : '';
    const introducesPage = description && decks.length > 0 && decks.every(deck => plain(description).includes(plain(deck).replace(/&#39;/g, '’')));
    const editions = editionGroups({ formats, coverSrc, editionList, titleText, detailsHtml, editionHtml: supplied?.replacesContents ? '' : editionHtml, description: introducesPage ? '' : description, otherEditionLink, expanded: /-expanded-scholarly-edition\/$/.test(String(ctx.href || book.href || '')) });
    const keptHtml = kept.map(section => section.replace(/<p class="year">([^<]*)<\/p>/g, (whole, text) => (/\d/.test(text) ? whole : '')));
    const page = workPage({
      book, titleHtml, titleText, authorHtml: author, introHtml: introducesPage ? description : decks.map(deck => '<p>' + deck + '</p>').join(''), editions, coverSrc,
      kept: keptHtml, sourcesHtml, passages, seasons, record: ctx.record, guideSlug, collectionHref,
      related: ctx.related || [], proNote, cards: ctx.cards || {},
      plate: plateAttributes(String(ctx.href || book.href || '').split('/')[2] || '')
    });
    let out = html.slice(0, innerStart) + '\n' + page + '\n' + html.slice(innerEnd);
    out = out.replace(/<main\b([^>]*)>/, (whole, attributes) => {
      const cleaned = attributes.replace(/\sclass="[^"]*"/, '').replace(/\sdata-design="[^"]*"/, '');
      return '<main' + cleaned + ' class="book-page al-work" data-design="library"' + (guideSlug ? ' data-guide="' + escapeHtml(guideSlug) + '"' : '') + '>';
    });
    return out.replace(/<style>[\s\S]*?<\/style>/g, '');
  }

  // The plate and the entry face each other; the editions and the links to
  // buy them close the entry, as the prices close one in a printed catalogue.
  const slugOf = String(ctx.href || book.href || '').split('/')[2] || '';
  const top = '<section class="book-top page-intro"' + plateAttributes(slugOf) + '>' +
    '<div class="book-plate">' + cover + '</div>' +
    '<div class="book-top-text">' +
    '<p class="book-author kicker">' + author + '</p>' +
    '<h1' + (titleText.length > 24 ? ' class="is-long"' : '') + '>' + titleHtml + '</h1>' +
    decks.map(deck => '<p class="deck">' + deck + '</p>').join('') +
    '<section class="book-edition" id="buy" aria-labelledby="book-edition-title">' +
    '<h2 id="book-edition-title">The Astor edition</h2>' +
    (editionHtml ? '<div class="book-edition-note">' + editionHtml + '</div>' : '') +
    (buyRows ? '<ul class="book-formats astor-buy-list">' + buyRows + '</ul>' : '') +
    otherEdition +
    '</section>' +
    '</div></section>' +
    particularsHtml(book, ctx.record, collectionHref) +
    (linkLine || proNote ? '<div class="book-free">' + linkLine + proNote + '</div>' : '');

  // --- the foot --------------------------------------------------------------------
  const extras = [];
  if ((passages || []).length) {
    extras.push('<p><span>Close readings</span> ' + passages.map(passage => '<a href="' + escapeHtml(passage.href) + '">' + escapeHtml(plain(passage.title)) + '</a>').join(', ') + '</p>');
  }
  if ((seasons || []).length) {
    extras.push('<p><span>In the seasonal library</span> ' + seasons.map(season => '<a href="' + escapeHtml(season.href) + '">' + escapeHtml(season.title) + '</a>').join(', ') + '</p>');
  }
  const checked = ctx.creditNote ? ' ' + escapeHtml(ctx.creditNote) : '';
  const foot = (extras.length ? '<aside class="book-also" aria-label="Elsewhere on Astor Library">' + extras.join('') + '</aside>' : '') +
    '<p class="book-credit">Edited by Haydn Wood.' + checked + '</p>';
  const endNav = '<nav class="book-end-nav" aria-label="End of page">' +
    '<a href="#main-content">Back to the top</a>' +
    (book.authorHref ? '<a href="' + escapeHtml(book.authorHref) + '">More by ' + escapeHtml(book.author) + '</a>' : '') +
    '<a href="' + escapeHtml(collectionHref || '/library/') + '">More from ' + escapeHtml(book.collection) + '</a>' +
    '<a href="/library/">All books</a></nav>';

  // A long page gets a plain line of contents; a short one does not need it.
  const sectionLinks = kept
    .map(section => section.match(/^<section class="section-title" id="([^"]+)"><h2>([\s\S]*?)<\/h2>/))
    .filter(Boolean)
    .map(match => '<a href="#' + match[1] + '">' + plain(match[2]) + '</a>');
  if (sourcesHtml) sectionLinks.push('<a href="#sources">Sources</a>');
  const contents = sectionLinks.length >= 4
    ? '<nav class="book-contents" aria-label="On this page"><h2>On this page</h2><ul>' + sectionLinks.map(link => '<li>' + link + '</li>').join('') + '</ul></nav>'
    : '';
  // A label such as "Text" or "Sources" above an entry says less than its
  // heading does; a date says something, and stays.
  const keptHtml = kept.join('\n').replace(/<p class="year">([^<]*)<\/p>/g, (whole, text) => (/\d/.test(text) ? whole : ''));
  const body = kept.length ? '<div class="book-body">' + contents + keptHtml + '</div>' : '';
  const rebuilt = '\n' + breadcrumb + '\n' + top + '\n' + body + '\n' + (sourcesHtml ? '<div class="book-sources">' + sourcesHtml + '</div>' : '') + '\n' + foot + '\n' + endNav + '\n';
  let out = html.slice(0, innerStart) + rebuilt + html.slice(innerEnd);
  out = out.replace(/<main\b([^>]*)>/, (whole, attributes) => {
    const withClass = /class="/.test(attributes) ? attributes.replace(/class="([^"]*)"/, 'class="$1 book-page"') : attributes + ' class="page-wrap book-page"';
    return '<main' + withClass + (guideSlug ? ' data-guide="' + escapeHtml(guideSlug) + '"' : '') + '>';
  });
  // Each page's own style block only ever styled the panels removed above.
  out = out.replace(/<style>[\s\S]*?<\/style>/g, '');
  return out;
}

module.exports = { restructureBookPage, plateAttributes, STUDY_HEADINGS, ASTOR_PRO };
