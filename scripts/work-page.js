'use strict';

// A work's own page: the book, its edition and its study guide in one place.
//
// The page opens on the title over a historical picture of the work, then a
// bar of contents that stays at the top of the screen as the reader moves
// down. Below it: an introduction beside the cover, the Astor edition and its
// formats, what happens act by act, the characters, the key quotations, the
// themes, the work's context and history, close readings, revision and
// related editions. Each part is printed only when the book has the material
// for it, and each part of the guide leads on to the guide's own page, which
// keeps its address under /guides/.
//
// book-page.js gathers the material from the book's page and calls
// workPage() for the books listed in WORK_PAGES (build-static.js).

const { firstSentence, detailRun } = require('./text-excerpt');
const { workArt } = require('./work-art');
const { shortWrittenPhrase } = require('./written-phrase');

const esc = value => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = html => String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const guide = (slug, part, hash) => '/guides/' + slug + '/' + (part ? part + '/' : '') + (hash ? '#' + hash : '');
const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const count = (n, one, many) => (words[n] || n) + ' ' + (n === 1 ? one : many);

// The kind of work in a few words, from the record's genre and form, without
// saying the same thing twice: "Ghost story collection", not "Ghost story
// story collection"; "Sonnet sequence", not "Sonnet sequence poetry
// collection"; "Tragic novel", not "Tragedy novel".
const NAMES_ITS_KIND = /\b(story|tale|narrative|fable|romance|thriller|book|bildungsroman|sequence|poems|lyrics|ballad|essay|treatise|pamphlets|commonwealth|manners|memoir)$/i;
const AS_ADJECTIVE = { satire: 'Satirical', tragedy: 'Tragic' };
function kindOfWork(genre, form) {
  if (!genre || !form) return genre || form;
  if (form === 'play' || genre.toLowerCase().includes(form.toLowerCase())) return genre;
  const last = genre.split(/\s+/).pop().toLowerCase();
  const first = form.split(/\s+/)[0].toLowerCase();
  if (last === first) return genre + form.slice(first.length);
  if (/ fiction$/i.test(genre)) return genre.replace(/ fiction$/i, '') + ' ' + form;
  if (AS_ADJECTIVE[genre.toLowerCase()]) return AS_ADJECTIVE[genre.toLowerCase()] + ' ' + form;
  if (form === 'non-fiction' || (NAMES_ITS_KIND.test(genre) && (/\s/.test(genre) || genre === 'Romance' || genre === 'Bildungsroman'))) return genre;
  return genre + ' ' + form;
}

function formLine(record) {
  if (!record) return '';
  const genre = String(record.genre || '').trim();
  const form = String(record.form || '').trim();
  const kind = kindOfWork(genre, form);
  const parts = [kind ? kind.charAt(0).toUpperCase() + kind.slice(1) : ''];
  if (record.written) parts.push(shortWrittenPhrase(record.written));
  if (record.firstPublished) parts.push((Number(record.firstPublished) < 1700 ? 'First printed ' : 'First published ') + record.firstPublished);
  return parts.filter(Boolean);
}

// How the guide takes a reader through the work: a play goes scene by scene, A
// Christmas Carol stave by stave, and a book divided more freely part by part.
function stepByStep(record) {
  if (record.form === 'play') return 'scene by scene';
  if (record.form === 'story collection') return 'story by story';
  const names = [...new Set(record.structure.map(stage => stage.label.split(/[ ,]/)[0]))];
  const step = names.length === 1 && ['Book', 'Chapter', 'Chirp', 'Phase', 'Stave'].includes(names[0]) ? names[0].toLowerCase() : 'part';
  return step + ' by ' + step;
}
const sentenceCase = text => text.charAt(0).toUpperCase() + text.slice(1);

// Verse quotations mark their line ends with " / ".
function verse(text, isVerse) {
  return isVerse ? esc(text).split(' / ').join('<br>') : esc(text.replace(/ \/ /g, ' '));
}

function section(id, title, body, { tone = '', head = '', label } = {}) {
  return '<section class="al-section al-work-part' + (tone ? ' ' + tone : '') + '" id="' + id + '" aria-labelledby="' + id + '-title">' +
    '<div class="al-wrap">' +
    '<div class="al-section-head"><h2 id="' + id + '-title">' + title + '</h2>' + head + '</div>' +
    body + '</div></section>';
}

function workPage(parts) {
  const { book, titleHtml, titleText, authorHtml, introHtml, editions, coverSrc, kept, sourcesHtml,
    passages, seasons, record, guideSlug, collectionHref, related, proNote, cards, plate } = parts;
  const slug = String(book.href || '').split('/')[2] || '';
  const art = workArt(slug);
  const isVerse = record && (record.form === 'play' || record.form === 'poetry' || record.form === 'poem');
  const short = titleText.split(';')[0].trim();
  const nav = [];
  const out = [];
  // A book's own sections keep their ids, which other pages may link to; a
  // part of this page whose id one of them already uses takes another.
  const taken = new Set([...(kept || []).join('\n').matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
  const own = id => (taken.has(id) ? id + '-part' : id);

  // --- the opening -----------------------------------------------------------
  const opening = art && art.opening;
  const picture = opening
    ? '<figure class="al-work-picture">' +
      '<img src="' + esc(opening.files['1600'].path) + '" srcset="' + Object.values(opening.files).map(file => esc(file.path) + ' ' + file.width + 'w').join(', ') + '" sizes="(min-width: 901px) 58vw, 100vw"' +
      ' width="' + opening.files['1600'].width + '" height="' + opening.files['1600'].height + '" alt="' + esc(opening.alt) + '" style="object-position: ' + esc(art.focus) + '" fetchpriority="high" decoding="async">' +
      '<figcaption><cite>' + esc(opening.title) + '</cite> (detail). ' + esc(opening.artist) + ', ' + esc(opening.date) + '. ' + esc(opening.institution.replace(/, New York$|, London$/, '')) + '. <a href="/picture-credits/#work-' + esc(slug) + '">Credits</a></figcaption></figure>'
    : '';
  const crumbs = '<nav class="book-breadcrumb" aria-label="Breadcrumb"><a href="/library/">Books</a><span aria-hidden="true">/</span>' +
    '<a href="' + esc(collectionHref || '/library/') + '">' + esc(book.collection || 'All books') + '</a></nav>';
  // A book without a picture of its own opens on its cover, large, on a
  // darker ground of the cover's own colour.
  const heroCover = !opening && coverSrc;
  const facts = record ? '<p class="al-work-facts">' + detailRun(formLine(record).map(esc), ' · ') + '</p>' : '';
  // A long title is set smaller, so that it stays a few lines and not six.
  const titleSize = titleText.length > 30 ? ' class="is-longer"' : titleText.length > 16 ? ' class="is-long"' : '';
  const titleBlock = '<p class="al-work-author">' + authorHtml + '</p><h1' + titleSize + '>' + titleHtml + '</h1>' + facts;
  out.push(heroCover
    ? '<header class="al-work-hero has-cover"' + (plate || '') + '><div class="al-wrap al-work-hero-text">' + crumbs +
      '<div class="al-work-hero-grid"><div class="al-work-hero-title">' + titleBlock + '</div>' +
      '<figure class="book-cover al-work-hero-cover"><img src="' + esc(coverSrc) + '" alt="' + esc(short) + ', Astor Library edition" width="400" height="600" fetchpriority="high"></figure></div></div></header>'
    : '<header class="al-work-hero' + (opening ? ' has-picture' : ' is-plain') + '">' +
      '<div class="al-wrap al-work-hero-text">' + crumbs + titleBlock + '</div>' + picture + '</header>');

  // --- introduction and the edition ---------------------------------------------
  const introLinks = [];
  if (record && (record.structure || []).length) introLinks.push('<a class="al-button" href="' + guide(guideSlug, 'what-happens') + '">What happens, ' + stepByStep(record) + '</a>');
  if (guideSlug) introLinks.push('<a class="al-arrow" href="' + guide(guideSlug) + '">The study guide</a>');
  const cover = coverSrc && !heroCover
    ? '<figure class="book-cover al-work-cover"><img src="' + esc(coverSrc) + '" alt="' + esc(short) + ', Astor Library edition" width="400" height="600"></figure>'
    : '';
  nav.push(['introduction', 'Introduction']);
  out.push('<section class="al-section al-work-intro" id="introduction" aria-labelledby="introduction-title"><div class="al-wrap al-work-intro-grid' + (cover ? '' : ' is-single') + '">' +
    '<div class="al-work-intro-text"><h2 id="introduction-title">Introduction</h2><div class="al-work-deck">' + introHtml + '</div>' +
    (introLinks.length ? '<p class="al-work-actions">' + introLinks.join('') + '</p>' : '') + '</div>' +
    cover + '</div></section>');

  // The editions that exist, one after another: at the left the edition's
  // name and what it contains, at the right its formats, each with its details
  // and the link to buy it, with the edition's description under them, folded until
  // it is asked for: the page has already introduced the work. A work
  // with one edition needs no name for it.
  if (editions.length) {
    const several = editions.length > 1;
    nav.push(['buy', several ? 'The editions' : 'The edition']);
    const title = '<h2 id="buy-title">' + (several ? 'The Astor editions' : 'The Astor edition') + '</h2>';
    out.push('<section class="al-section is-tint al-work-edition" id="buy" aria-labelledby="buy-title"><div class="al-wrap al-editions' + (several ? ' is-several' : '') + '">' +
      (several ? title : '') +
      editions.map((edition, i) => '<div class="al-edition is-' + edition.kind + (i ? '' : ' is-first') + '">' +
        '<div class="al-edition-about">' + (several ? '<h3>' + edition.name + '</h3>' : title) +
        (edition.about ? '<div class="al-work-edition-note">' + edition.about + '</div>' : '') +
        (edition.page ? '<p class="al-edition-page"><a class="book-format-more" href="' + esc(edition.page) + '">' + esc(edition.pageName) + '</a></p>' : '') + '</div>' +
        (edition.rows ? '<ul class="al-work-formats astor-buy-list">' + edition.rows + '</ul>' : '') +
        (edition.description ? '<details class="al-work-about"><summary>Publisher’s description</summary><div class="al-work-description">' + edition.description + '</div></details>' : '') + '</div>').join('') +
      (proNote || '') + '</div></section>');
  }

  // --- the study guide, part by part -------------------------------------------
  if (record && (record.structure || []).length) {
    const acts = record.structure.map(stage => {
      const scenes = (stage.scenes || []).length;
      return '<li class="al-act" id="work-' + esc(stage.id) + '"><p class="al-act-label">' + esc(stage.label) + '</p>' +
        '<div><h3>' + esc(stage.title || stage.label) + '</h3><p>' + esc(stage.summary) + '</p>' +
        (scenes ? '<a class="al-arrow" href="' + guide(guideSlug, 'what-happens', stage.id) + '">' + esc(stage.label) + ', ' + count(scenes, record.form === 'play' ? 'scene' : 'part', record.form === 'play' ? 'scenes' : 'parts') + '</a>' : '') +
        '</div></li>';
    }).join('');
    nav.push(['what-happens', 'What happens']);
    out.push(section('what-happens', 'What happens', '<p class="al-work-summary">' + esc(record.summary) + '</p><ol class="al-acts">' + acts + '</ol>',
      { head: '<a class="al-arrow" href="' + guide(guideSlug, 'what-happens') + '">' + sentenceCase(stepByStep(record)) + '</a>' }));
  }

  if (record && (record.characters || []).length) {
    const shown = record.characters.slice(0, 9);
    const people = shown.map(person => '<li><a href="' + guide(guideSlug, 'characters', 'astor-character-' + person.id) + '">' +
      '<h3>' + esc(person.name) + '</h3>' + (person.role ? '<p class="al-person-role">' + esc(person.role) + '</p>' : '') +
      '<p>' + esc(firstSentence(person.summary || '')) + '</p></a></li>').join('');
    nav.push(['characters', 'Characters']);
    out.push(section('characters', 'Characters', '<ul class="al-people">' + people + '</ul>',
      { head: '<a class="al-arrow" href="' + guide(guideSlug, 'characters') + '">' + (record.characters.length > shown.length ? 'All ' + record.characters.length + ' characters' : 'The characters in full') + '</a>' }));
  }

  if (record && (record.quotations || []).length) {
    // The first key line of the opening part, of the middle and of the last.
    const stages = record.structure || [];
    const firstIn = stage => record.quotations.find(quotation => quotation.stage === stage.id);
    const picks = [];
    for (const stage of [stages[0], stages[Math.floor((stages.length - 1) / 2)], stages[stages.length - 1]]) {
      const found = stage && firstIn(stage);
      if (found && !picks.includes(found)) picks.push(found);
    }
    for (const quotation of record.quotations) if (picks.length < 3 && !picks.includes(quotation)) picks.push(quotation);
    const quotes = picks.map(quotation => '<li><figure class="al-quote"><blockquote><p>' + verse(quotation.text, isVerse) + '</p></blockquote>' +
      '<figcaption>' + (quotation.speaker ? '<span class="al-quote-speaker">' + esc(quotation.speaker) + '</span>' : '') +
      '<a href="' + guide(guideSlug, 'quotations', 'astor-quote-' + quotation.id) + '">' + esc(quotation.reference) + '</a></figcaption></figure></li>').join('');
    const beside = art && art.beside
      ? '<figure class="al-work-plate"><img src="' + esc(art.beside.files['800'].path) + '" srcset="' + esc(art.beside.files['800'].path) + ' 800w, ' + esc(art.beside.files['1600'].path) + ' 1600w" sizes="(min-width: 1100px) 560px, 100vw" width="' + art.beside.files['1600'].width + '" height="' + art.beside.files['1600'].height + '" alt="' + esc(art.beside.alt) + '" loading="lazy" decoding="async">' +
        '<figcaption><cite>' + esc(art.beside.title) + '</cite>' + (art.beside.detail ? ' (detail)' : '') + '. ' + esc(art.beside.artist) + ', ' + esc(art.beside.date) + '. ' + esc(art.beside.institution.replace(/, New York$|, London$/, '')) + '.</figcaption></figure>'
      : '';
    nav.push(['quotations', 'Quotations']);
    out.push(section('quotations', 'Key quotations', '<div class="al-work-quotes' + (beside ? ' has-plate' : '') + '"><ul class="al-quotes">' + quotes + '</ul>' + beside + '</div>',
      { head: '<a class="al-arrow" href="' + guide(guideSlug, 'quotations') + '">All ' + record.quotations.length + ' quotations</a>' }));
  }

  if (record && (record.themes || []).length) {
    const themes = record.themes.map(theme => '<li><a href="' + guide(guideSlug, 'themes', 'astor-theme-' + theme.id) + '"><h3>' + esc(theme.name) + '</h3>' +
      '<p>' + esc(firstSentence(theme.summary || '')) + '</p></a></li>').join('');
    nav.push(['themes', 'Themes']);
    out.push(section('themes', 'Themes', '<ul class="al-themes">' + themes + '</ul>',
      { head: '<a class="al-arrow" href="' + guide(guideSlug, 'themes') + '">The themes, with evidence</a>' }));
  }

  // --- context and history -----------------------------------------------------
  if (record) {
    const facts = [];
    const capital = text => (/^c\. ?\d/.test(text) ? text : text.charAt(0).toUpperCase() + text.slice(1));
    if (record.written) facts.push(['Written', esc(capital(String(record.written).trim()))]);
    if (record.firstPublished) facts.push([Number(record.firstPublished) < 1700 ? 'First printed' : 'First published', esc(record.firstPublished)]);
    if (record.setting) facts.push(['Setting', esc(capital(String(record.setting).trim()))]);
    if (record.lengthNote) facts.push(['Length', esc(capital(String(record.lengthNote).trim()))]);
    if (book.collection) facts.push(['Collection', '<a href="' + esc(collectionHref || '/library/') + '">' + esc(book.collection) + '</a>']);
    // A preface or a set of notes is described in roman, with the book that it
    // names marked *like this* and set in italics; a named work is all italic.
    const criticWork = work => (/\*|^(?:Introduction|Preface|Afterword|Letter|Lecture|Notes) (?:to|on)\b/.test(work)
      ? esc(work).replace(/\*([^*]+)\*/g, '<cite>$1</cite>')
      : '<cite>' + esc(work) + '</cite>');
    const critics = (record.criticalViews || []).map(view => '<li><a href="' + guide(guideSlug, 'context') + '"><strong>' + esc(view.critic) + '</strong>' +
      '<span>' + (view.work ? criticWork(view.work) + ', ' : '') + esc(view.year || '') + '</span></a></li>').join('');
    const routes = [];
    routes.push('<a class="al-arrow" href="' + guide(guideSlug, 'context') + '">Context in the study guide</a>');
    if ((record.timeline || []).length) routes.push('<a class="al-arrow" href="/explore/timeline/?book=' + esc(guideSlug) + '">On the timeline</a>');
    if ((record.places || []).length) routes.push('<a class="al-arrow" href="/explore/map/?book=' + esc(guideSlug) + '">Map of the settings</a>');
    nav.push([own('context'), 'Context']);
    out.push(section(own('context'), 'Context',
      '<div class="al-work-context"><dl class="al-facts">' + facts.map(([term, value]) => '<div><dt>' + term + '</dt><dd>' + value + '</dd></div>').join('') + '</dl>' +
      (critics ? '<div class="al-critics"><h3>Critics on ' + titleHtml + '</h3><ul>' + critics + '</ul></div>' : '') + '</div>' +
      '<p class="al-work-routes">' + routes.join('') + '</p>'));
  }

  if (kept.length) {
    const history = kept.join('\n')
      .replace(/<section class="section-title" id="([^"]+)"><h2>([\s\S]*?)<\/h2>([\s\S]*?)<\/section>/g, '<h3 class="al-history-title" id="$1">$2</h3>$3')
      .replace(/<p class="year">([^<]*)<\/p>/g, (whole, text) => (/\d/.test(text) ? whole : ''))
      .replace(/<nav class="book-contents"[\s\S]*?<\/nav>/, '');
    nav.push([own('history'), 'History']);
    out.push('<section class="al-section al-work-part al-work-history" id="' + own('history') + '" aria-labelledby="' + own('history') + '-title"><div class="al-wrap">' +
      '<div class="al-section-head"><h2 id="' + own('history') + '-title">History</h2></div><div class="al-history">' + history + '</div></div></section>');
  }

  if ((passages || []).length) {
    const list = passages.map(passage => {
      const where = cards && cards[passage.href.split('/')[2]] ? cards[passage.href.split('/')[2]].small : '';
      return '<li><a href="' + esc(passage.href) + '"><h3>' + esc(plain(passage.title)) + '</h3>' + (where ? '<span>' + esc(where) + '</span>' : '') + '</a></li>';
    }).join('');
    nav.push(['close-readings', 'Close readings']);
    out.push('<section class="al-section al-work-part book-also" id="close-readings" aria-labelledby="close-readings-title"><div class="al-wrap">' +
      '<div class="al-section-head"><h2 id="close-readings-title">Close readings</h2><a class="al-arrow" href="/passage-room/">All close readings</a></div>' +
      '<ul class="al-readings">' + list + '</ul></div></section>');
  }

  if (guideSlug) {
    nav.push(['revision', 'Revision']);
    out.push('<section class="al-section is-navy al-work-revise" id="revision" aria-labelledby="revision-title"><div class="al-wrap al-work-revise-grid">' +
      '<h2 id="revision-title">Revise ' + titleHtml + '</h2>' +
      '<p class="al-work-revise-actions"><a class="al-button" href="/play/?book=' + esc(guideSlug) + '">Quizzes and flashcards</a>' +
      '<a class="al-arrow" href="/explore/characters/?book=' + esc(guideSlug) + '">Character map</a>' +
      '<a class="al-arrow" href="/explore/compare/?a=' + esc(guideSlug) + '">Compare with another book</a>' +
      '<a class="al-arrow" href="/today/">Today’s questions</a></p></div></section>');
  }

  if ((related || []).length) {
    nav.push(['related', 'Related']);
    out.push(section('related', 'Related editions', '<ul class="al-related">' + related.map(item =>
      '<li><a href="' + esc(item.href) + '"><img src="' + esc(item.image) + '" alt="" width="220" height="330" loading="lazy" decoding="async"><strong>' + esc(item.title) + '</strong>' +
      (item.note ? '<span>' + esc(item.note) + '</span>' : '') + '</a></li>').join('') + '</ul>'));
  }

  if (sourcesHtml) {
    out.push('<section class="al-section al-work-part book-sources" aria-label="Sources"><div class="al-wrap"><div class="al-work-sources">' +
      sourcesHtml.replace('<section class="section-title" id="sources"><h2>Sources</h2></section>', '<h2 id="sources">Sources</h2>') + '</div></div></section>');
  }

  const also = (seasons || []).length
    ? '<p class="al-work-also">In the Seasonal Library: ' + seasons.map(season => '<a href="' + esc(season.href) + '">' + esc(season.title) + '</a>').join(', ') + '</p>'
    : '';
  out.push('<footer class="al-wrap al-work-foot">' + also + '<p class="book-credit">Edited by Haydn Wood.</p>' +
    '<nav class="book-end-nav" aria-label="End of page"><a href="#main-content">Back to the top</a>' +
    (book.authorHref ? '<a href="' + esc(book.authorHref) + '">More by ' + esc(book.author) + '</a>' : '') +
    ((collectionHref || '/library/') === book.authorHref ? '' : '<a href="' + esc(collectionHref || '/library/') + '">More from ' + esc(book.collection) + '</a>') + '</nav></footer>');

  // The bar of contents goes in after the opening.
  const bar = '<nav class="al-work-nav" aria-label="' + esc(short) + '"><div class="al-wrap al-work-nav-inner">' +
    '<a class="al-work-nav-title" href="#main-content">' + titleHtml + '</a>' +
    '<ul>' + nav.map(([id, label]) => '<li><a href="#' + id + '">' + esc(label) + '</a></li>').join('') + '</ul></div></nav>';
  out.splice(1, 0, bar);
  return out.join('\n');
}

module.exports = { workPage };
