// Gives the writer and passage pages the same plain
// shape as the book and collection pages.
//
// These pages were built as showpieces: a coloured panel at the top with a
// fan of covers and two buttons, a row of boxed statistics, numbered cards,
// labels above every heading ("Reading method", "How the writing works") and
// a dark band of book cards. Their writing is kept. What changes is the
// setting: a plain title and introduction, plain section headings, the books
// as a list with their covers, and dates only where they are dates.

const { openingSentences } = require('./text-excerpt');

function plain(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function inner(block, tag, cls) {
  const pattern = cls
    ? new RegExp('<' + tag + '\\b[^>]*class="[^"]*\\b' + cls + '\\b[^"]*"[^>]*>([\\s\\S]*?)</' + tag + '>', 'i')
    : new RegExp('<' + tag + '\\b[^>]*>([\\s\\S]*?)</' + tag + '>', 'i');
  return (block.match(pattern) || [])[1] || '';
}

// The closing full stop of a heading goes, unless it follows an initial.
function headingText(text) {
  return String(text).replace(/<br\s*\/?>/g, ' ').replace(/\s+/g, ' ').trim().replace(/(?<!\b[A-Z])\.\s*$/, '');
}

function stripHeadingStops(html) {
  return html.replace(/<(h[1-3])(\b[^>]*)>([\s\S]*?)<\/\1>/g, (whole, tag, attributes, text) => '<' + tag + attributes + '>' + headingText(text) + '</' + tag + '>');
}

// Every label above a heading, and every pair of call-to-action buttons.
function stripLabels(html) {
  return html
    .replace(/<p class="kicker">[\s\S]*?<\/p>\s*/g, '')
    .replace(/<div class="button-row">[\s\S]*?<\/div>\s*/g, '');
}

function section(regex, html) {
  return (html.match(regex) || [''])[0];
}

// A row of boxed figures becomes a short list of dates. Figures that are not
// years ("15 novels", "2 collections represented") are left out.
function datesList(block, className) {
  const items = [...block.matchAll(/<div><b>([\s\S]*?)<\/b><span>([\s\S]*?)<\/span><\/div>/g)]
    .filter(match => /^\d{3,4}(?:[–-]\d{2,4})?$/.test(plain(match[1])))
    // "1843 · Year of birth" only repeats the dates beside the name.
    .filter(match => !/^year of (birth|death)$/i.test(plain(match[2])))
    .map(match => '<div><dt>' + plain(match[1]) + '</dt><dd>' + match[2].trim() + '</dd></div>');
  return items.length >= 2 ? '<dl class="hub-dates ' + className + '">' + items.join('') + '</dl>' : '';
}

function bookEntry({ href, image, alt, title, meta, copy, links }) {
  return '<article class="hub-book">' +
    '<a class="hub-book-cover" href="' + href + '" tabindex="-1" aria-hidden="true"><img src="' + image + '" alt="' + (alt || '') + '" loading="lazy" decoding="async"></a>' +
    '<div><h3><a href="' + href + '">' + title + '</a></h3>' +
    (meta ? '<p class="hub-book-meta">' + meta + '</p>' : '') +
    (copy ? '<p>' + openingSentences(copy) + '</p>' : '') +
    (links ? '<p class="hub-book-links">' + links + '</p>' : '') +
    '</div></article>';
}

function imageOf(card) {
  const tag = (card.match(/<img\b[^>]*>/) || [''])[0];
  return {
    image: (tag.match(/\bsrc="([^"]*)"/) || [])[1] || '',
    alt: (tag.match(/\balt="([^"]*)"/) || [])[1] || ''
  };
}

// --- writer pages -----------------------------------------------------------------
function authorPage(html) {
  return html.replace(/(<main\b[^>]*class="[^"]*\bauthor-profile-page\b[^"]*"[^>]*>)([\s\S]*?)(<\/main>)/, (whole, open, body, close) => {
    // The opening: name and one line about the writer.
    body = body.replace(/<section class="author-profile-hero">[\s\S]*?<\/section>/, hero => {
      const title = headingText(inner(hero, 'h1'));
      const deck = inner(hero, 'p', 'deck');
      return '<section class="page-intro hub-intro"><h1>' + title + '</h1>' + (deck ? '<p class="deck">' + deck + '</p>' : '') + '</section>';
    });
    body = body.replace(/<section class="author-facts"[^>]*>[\s\S]*?<\/section>/, facts => datesList(facts, 'author-dates'));
    body = body.replace(/(<section class="author-method"[\s\S]*?<\/section>)/, method => method.replace(/<article>\s*<span>\d+<\/span>/g, '<article>'));
    // The shelf: a list of the books with their covers.
    body = body.replace(/<section class="author-shelf"([^>]*)>([\s\S]*?)<\/section>/, (shelf, attributes, content) => {
      const id = (content.match(/<h2 id="([^"]+)"/) || [])[1] || 'books-title';
      const books = [...content.matchAll(/<article>\s*<a href="([^"]+)">([\s\S]*?)<\/a>\s*<\/article>/g)].map(match => ({
        href: match[1],
        card: match[2],
        meta: plain(inner(match[2].replace(/<img\b[^>]*>/, ''), 'p'))
      }));
      // The collection beside each book, only where the writer's books are in more than one.
      const oneCollection = new Set(books.map(book => book.meta)).size < 2;
      const cards = books.map(({ href, card, meta }) => bookEntry({
        href,
        ...imageOf(card),
        title: inner(card, 'h3'),
        meta: oneCollection ? '' : meta,
        copy: inner(card, 'span').replace(/<span aria-hidden="true">[\s\S]*$/, '')
      }));
      return '<section class="author-shelf hub-section"' + attributes + '><h2 id="' + id + '">Books</h2><div class="hub-books">' + cards.join('') + '</div></section>';
    });
    body = body.replace(/(<section class="author-sources"[\s\S]*?)<h2>[\s\S]*?<\/h2>/, '$1<h2>Sources</h2>');
    // Close readings: the quotation, the book and the note. Their running
    // numbers in the Passage Room mean nothing here.
    body = body.replace(/(<section class="book-passage-shelf[\s\S]*?<\/section>)/, shelf => shelf
      .replace(/<span>\d+\s*·\s*/g, '<span>')
      .replace(/<b>Read the annotated passage[\s\S]*?<\/b>/g, ''));
    body = stripHeadingStops(stripLabels(body));
    return open + body + close;
  });
}

// --- the two directories ------------------------------------------------------------
function coversOf(block, count) {
  return [...block.matchAll(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/g)].slice(0, count).map(match => '<img src="' + match[1] + '" alt="" loading="lazy" decoding="async">').join('');
}

function directoryEntry(href, covers, title, meta, copy) {
  return '<article class="hub-entry">' +
    '<a class="hub-entry-covers" href="' + href + '" tabindex="-1" aria-hidden="true">' + covers + '</a>' +
    '<div><h3><a href="' + href + '">' + title + '</a></h3>' +
    (meta ? '<p class="hub-book-meta">' + meta + '</p>' : '') +
    (copy ? '<p>' + copy + '</p>' : '') + '</div></article>';
}

function authorsIndex(html) {
  return html.replace(/(<main\b[^>]*class="[^"]*\bauthors-page\b[^"]*"[^>]*>)([\s\S]*?)(<\/main>)/, (whole, open, body, close) => {
    body = body.replace(/<section class="authors-hero">[\s\S]*?<\/section>/, hero =>
      '<section class="page-intro hub-intro"><h1>' + headingText(inner(hero, 'h1')) + '</h1></section>');
    body = body.replace(/<section class="authors-intro">[\s\S]*?<\/section>\s*/, '');
    body = body.replace(/(<section class="featured-authors"[^>]*>)([\s\S]*?)(<\/section>)/, (section, start, content, end) => {
      const heading = (content.match(/<h2 id="featured-authors-title">[\s\S]*?<\/h2>/) || [''])[0];
      const entries = [...content.matchAll(/<article class="featured-author-card"><a href="([^"]+)">([\s\S]*?)<\/a>\s*<\/article>/g)].map(match => {
        const card = match[2];
        const text = card.replace(/<div class="author-cover-stack"[\s\S]*?<\/div>/, '');
        // The covers beside the name show the books; no count of them.
        return directoryEntry(match[1], coversOf(card, 3), headingText(inner(text, 'h2')), '', inner(text.replace(/<p class="kicker">[\s\S]*?<\/p>/, ''), 'p'));
      });
      return start + heading + '<div class="hub-entries">' + entries.join('') + '</div>' + end;
    });
    body = stripHeadingStops(stripLabels(body));
    return open + body + close;
  });
}

// --- the Passage Room ---------------------------------------------------------------
function passageHub(html) {
  return html.replace(/(<main\b[^>]*class="[^"]*\bpassage-room-page\b[^"]*"[^>]*>)([\s\S]*?)(<\/main>)/, (whole, open, body, close) => {
    const manifesto = (body.match(/<section class="passage-manifesto"[^>]*>([\s\S]*?)<\/section>/) || [])[1] || '';
    body = body.replace(/<section class="passage-hub-hero">[\s\S]*?<\/section>/, hero =>
      '<section class="page-intro hub-intro"><h1>' + headingText(inner(hero, 'h1')) + '</h1>' + manifesto.replace(/<p>/g, '<p class="hub-lead">') + '</section>');
    body = body.replace(/<section class="passage-manifesto"[^>]*>[\s\S]*?<\/section>\s*/, '');
    // The kinds of passage, by name: no counts.
    body = body.replace(/(<nav class="passage-hub-nav") aria-label="Rooms"><span>Rooms<\/span>/, '$1 aria-label="Kinds of passage">');
    body = body.replace(/(<nav class="passage-hub-nav"[\s\S]*?<\/nav>)/, nav => nav.replace(/<small>\d+<\/small>/g, ''));
    // Each kind: its name as the heading and nothing more; the readings show what it holds.
    body = body.replace(/<div class="passage-room-head"><div><span>([\s\S]*?)<\/span><h3 id="([^"]+)">([\s\S]*?)<\/h3>\s*<\/div>\s*<p>([\s\S]*?)<\/p>\s*<\/div>/g,
      (head, name, id) => '<div class="passage-room-head"><h2 id="' + id + '">' + name + '</h2></div>');
    body = body.replace(/<i class="passage-card-form">[\s\S]*?<\/i>|<span class="passage-card-number">[\s\S]*?<\/span>|<b>Read with the notes <span aria-hidden="true">&rarr;<\/span><\/b>/g, '');
    body = stripHeadingStops(stripLabels(body));
    // "Scene 1" stays on one line on a narrow card.
    body = body.replace(/>[^<]+</g, text => text.replace(/\b(Act|Scene|Chapter|Stave|Book|Part|Canto) (?=(?:\d+|[IVXLC]+)\b)/g, '$1&nbsp;'));
    return open + body + close;
  });
}

// --- hardbacks ------------------------------------------------------------------------
function hardbacksPage(html) {
  return html.replace(/(<main\b[^>]*class="[^"]*\bhardback-page\b[^"]*"[^>]*>)([\s\S]*?)(<\/main>)/, (whole, open, body, close) => {
    const note = inner((body.match(/<section class="hardback-editorial-note"[\s\S]*?<\/section>/) || [''])[0], 'p');
    body = body.replace(/<section class="hardback-hero">[\s\S]*?<\/section>/, hero =>
      '<section class="page-intro hub-intro"><h1>' + headingText(inner(hero, 'h1')) + '</h1>' + (note ? '<p class="hub-lead">' + note + '</p>' : '') + '</section>');
    body = body.replace(/<section class="hardback-editorial-note"[\s\S]*?<\/section>\s*/, '');
    // Each collection by its name alone: the books beside it say what it holds.
    body = body.replace(/<div class="hardback-collection-heading"><div>[\s\S]*?(<h2[^>]*>[\s\S]*?<\/h2>)\s*<\/div>\s*(<p>[\s\S]*?<\/p>)?\s*<a class="home-text-link" href="([^"]+)">[\s\S]*?<\/a><\/div>/g,
      (heading, h2) => h2);
    body = body.replace(/<div class="hardback-grid">([\s\S]*?)<\/div>\s*(?=<\/section>)/g, (grid, cards) => {
      const entries = [...cards.matchAll(/<article class="hardback-card">([\s\S]*?)<\/article>/g)].map(match => {
        const card = match[1];
        const href = (card.match(/<a class="hardback-cover" href="([^"]+)"/) || [])[1] || '';
        const buy = (card.match(/<a class="button secondary" href="([^"]+)"/) || [])[1] || '';
        const copy = [...card.replace(/<div class="button-row">[\s\S]*?<\/div>/, '').matchAll(/<p>([\s\S]*?)<\/p>/g)].map(item => item[1]).pop() || '';
        return bookEntry({
          href,
          ...imageOf(card),
          title: inner(inner(card, 'h3'), 'a') || inner(card, 'h3'),
          meta: inner(card, 'p', 'hardback-author'),
          copy,
          links: buy ? '<a href="' + buy + '" rel="noopener">Buy the hardback on Amazon</a>' : ''
        });
      });
      return '<div class="hardback-grid hub-books">' + entries.join('') + '</div>';
    });
    body = stripHeadingStops(stripLabels(body));
    return open.replace('<main', '<main data-hub="hardbacks"') + body + close;
  });
}

// --- a single close reading --------------------------------------------------------
// The passage and its notes stay as they are. The dark panel above them, the
// running number and the labels around the classroom material go.
function passagePage(html) {
  return html.replace(/(<main\b[^>]*class="[^"]*\bpassage-reading-page\b[^"]*"[^>]*>)([\s\S]*?)(<\/main>)/, (whole, open, body, close) => {
    body = body.replace(/<section class="passage-question"><span>[\s\S]*?<\/span>\s*<h2>([\s\S]*?)<\/h2>\s*<\/section>/,
      (section, question) => '<section class="passage-question"><h2>A question to consider</h2><p>' + question + '</p></section>');
    body = body.replace(/<section class="passage-classroom"([^>]*)>([\s\S]*?)<\/section>/, (section, attributes, content) =>
      '<section class="passage-classroom"' + attributes + '><h2>Before, during and after reading</h2>' +
      content.replace(/<article><span>([\s\S]*?)<\/span>\s*<h2>([\s\S]*?)<\/h2>/g, (article, label, heading) => '<article><h3>' + headingText(heading) + '</h3><p class="passage-classroom-label">' + label + '</p>') + '</section>');
    body = body.replace(/<div class="passage-related-head"><span>[\s\S]*?<\/span>/, '<div class="passage-related-head">');
    body = body.replace(/(<section class="passage-context">[\s\S]*?)<div class="button-row">([\s\S]*?)<\/div>/, (section, start, buttons) =>
      start + '<p class="passage-context-links">' + buttons.replace(/ class="button (?:primary|secondary)"/g, '') + '</p>');
    body = stripHeadingStops(stripLabels(body));
    return open.replace('<main', '<main data-hub="passage"') + body + close;
  });
}

// --- the classic literature landing page --------------------------------------------
// Its cards gave book counts and descriptions from before the October books
// ("Modern Classics: three books"). Both now come from the catalogue index.
const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

function classicPage(html, discovery) {
  return html.replace(/(<main\b[^>]*class="[^"]*\bclassic-page\b[^"]*"[^>]*>)([\s\S]*?)(<\/main>)/, (whole, open, body, close) => {
    const collections = (discovery && discovery.collections) || [];
    const books = (discovery && discovery.books) || [];
    body = body.replace(/<section class="classic-hero">[\s\S]*?<\/section>/, hero =>
      '<section class="page-intro hub-intro"><h1>' + headingText(inner(hero, 'h1')) + '</h1><p class="deck">' + inner(hero, 'p', 'deck') + '</p></section>');
    body = body.replace(/\s*<section class="classic-intro">[\s\S]*?<\/section>/, '');
    body = body.replace(/<section class="section-title">[\s\S]*?<\/section>\s*/, '');
    body = body.replace(/<section class="classic-periods"([^>]*)>([\s\S]*?)<\/section>/, (section, attributes, content) => {
      const entries = [...content.matchAll(/<a class="classic-period" href="([^"]+)">([\s\S]*?)<\/a>/g)].map(match => {
        const href = match[1];
        const card = match[2];
        const record = collections.find(item => item.href === href);
        const title = record ? record.title : plain(inner(card, 'h2'));
        const count = books.filter(book => book.collection === title).length;
        const label = count ? (count <= 10 ? NUMBER_WORDS[count].replace(/^./, letter => letter.toUpperCase()) : String(count)) + (count === 1 ? ' book' : ' books') : '';
        return '<article class="hub-entry hub-entry-plain"><div><h3><a href="' + href + '">' + inner(card, 'h2') + '</a></h3>' +
          (label ? '<p class="hub-book-meta">' + label + '</p>' : '') +
          '<p>' + (record ? record.description : inner(card, 'p')) + '</p></div></article>';
      });
      return '<section class="classic-periods hub-section"' + attributes + '><h2>The collections</h2><div class="hub-entries">' + entries.join('') + '</div></section>';
    });
    // What the editions contain, said once and as it now stands, then the
    // other ways into the catalogue as a short list.
    body = body.replace(/<section class="classic-reading">[\s\S]*?<\/section>/,
      '<section class="classic-reading hub-section"><h2>The editions</h2><p>Astor editions print complete texts, apart from a few volumes of selected poems, stories or documents, which are described as selections on their own pages. The prose editions add chapter summaries, explanatory notes and historical context; the Shakespeare editions add scene summaries, line numbers and notes on the same page. Study Editions, printed for students, add closer analysis, key quotations and context. Some books are also published in hardback or for Kindle.</p></section>');
    body = body.replace(/<section class="section-title">[\s\S]*?<\/section>\s*<section class="classic-ways">[\s\S]*?<\/section>/,
      '<section class="classic-ways hub-section"><h2>More ways to browse</h2><ul class="hub-links">' +
      '<li><a href="/library/">All books</a></li>' +
      '<li><a href="/authors/">Writers</a></li>' +
      '<li><a href="/guides/">Study guides</a></li></ul></section>');
    body = stripHeadingStops(stripLabels(body));
    return open.replace('<main', '<main data-hub="classic"') + body + close;
  });
}

function plainHubPage(html, href, discovery) {
  html = classicPage(html, discovery);
  html = passagePage(html);
  html = hardbacksPage(html);
  html = authorPage(html);
  html = authorsIndex(html);
  html = passageHub(html);
  return html;
}

module.exports = { plainHubPage, headingText };
