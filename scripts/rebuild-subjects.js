const fs = require('fs');
const path = require('path');
const subjects = require('./subject-data');

const root = process.cwd();

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function siteHeader() {
  return '<header class="site-header">' +
    '<a class="brand" href="/" aria-label="Astor Library home"><span class="word">ASTOR</span><img class="torch-mark" src="/assets/astor-torch.svg" alt="Astor Library torch"><span class="word">LIBRARY</span></a>' +
    '<nav class="nav" aria-label="Primary navigation">' +
    '<a class="nav-link" href="/">Home</a><a class="nav-link" href="/explore/">Explore</a><a class="nav-link" href="/passage-room/">Passages</a><a class="nav-link" href="/subjects/">Subjects</a><a class="nav-link" href="/authors/">Writers</a><a class="nav-link" href="/library/">All books</a>' +
    '<details class="browse-menu"><summary>Browse collections</summary><div class="browse-panel">' +
    '<a class="browse-card" href="/ancient-epic/" style="--browse-image:url(\'/Ancient%20and%20Epic.png\')"><span>Ancient &amp; Epic</span></a>' +
    '<a class="browse-card" href="/renaissance-early-modern/" style="--browse-image:url(\'/Renaissance%20and%20Early%20Modern.png\')"><span>Renaissance &amp; Early Modern</span></a>' +
    '<a class="browse-card" href="/shakespeare/" style="--browse-image:url(\'/Shakespeare.png\')"><span>Shakespeare</span></a>' +
    '<a class="browse-card" href="/restoration-enlightenment/" style="--browse-image:url(\'/Restoration%20and%20Enlightenment.png\')"><span>Restoration &amp; Enlightenment</span></a>' +
    '<a class="browse-card" href="/romantic-regency/" style="--browse-image:url(\'/Romantic%20and%20Regency.png\')"><span>Romantic &amp; Regency</span></a>' +
    '<a class="browse-card" href="/victorian/" style="--browse-image:url(\'/Victorian.png\')"><span>Victorian</span></a>' +
    '<a class="browse-card" href="/american/" style="--browse-image:url(\'/American%20Classics.png\')"><span>American Classics</span></a>' +
    '<a class="browse-card" href="/modern/" style="--browse-image:url(\'/Modern%20Classics.png\')"><span>Modern Classics</span></a>' +
    '<a class="browse-card" href="/study/" style="--browse-image:url(\'/Study%20Resources.png\')"><span>Study Editions</span></a>' +
    '</div></details><a class="nav-link" href="/study/">Study editions</a><a class="nav-link" href="/resources/">Free resources</a>' +
    '</nav></header>';
}

function coverFan(books, label, className) {
  const images = books.slice(0, 3).map(function (book, index) {
    return '<img src="' + escapeHtml(book.image) + '" alt="' + escapeHtml(index === 0 ? book.title + ' Astor Library cover' : '') + '" loading="lazy">';
  }).join('');
  return '<div class="' + (className || 'subject-cover-fan') + '" aria-label="' + escapeHtml(label) + '">' + images + '</div>';
}

// A date in the timeline marks a book, so the title of any of this guide's own
// books is set in italic there ("1516 · Utopia gives an imagined island …"),
// under its usual short name too ("Pamela", "Huckleberry Finn"). A play that
// opens a range of plays ("Henry VI–Richard III") is set to match.
function factLabelHtml(label, books) {
  let html = escapeHtml(label);
  const titles = new Set();
  books.forEach(function (book) {
    titles.add(book.title);
    titles.add(book.title.split(';')[0].trim());
    titles.add(book.title.replace(/^Adventures of /, ''));
  });
  const alternatives = [...titles].map(escapeHtml).sort((a, b) => b.length - a.length)
    .map(title => title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  html = html.replace(new RegExp('(?<![\\p{L}>])(?:' + alternatives.join('|') + ')(?![\\p{L}<])', 'gu'), '<em>$&</em>');
  return html.replace(/(?<![\p{L}>])((?:Henry|Richard|Edward) [IVX]+)(?=–<em>)/gu, '<em>$1</em>');
}

function subjectPage(subject) {
  const facts = subject.facts.map(function (fact) {
    return '<div><b>' + escapeHtml(fact.value) + '</b><span>' + factLabelHtml(fact.label, subject.books) + '</span></div>';
  }).join('');
  const methods = subject.methods.map(function (method, index) {
    return '<article><span>' + String(index + 1).padStart(2, '0') + ' · ' + escapeHtml(method.label) + '</span><h3>' + escapeHtml(method.title) + '</h3><p>' + escapeHtml(method.copy) + '</p></article>';
  }).join('');
  const books = subject.books.map(function (book) {
    return '<article class="subject-book"><a href="' + escapeHtml(book.href) + '"><img src="' + escapeHtml(book.image) + '" alt="' + escapeHtml(book.title + ' Astor Library cover') + '" loading="lazy"><div><p>' + escapeHtml(book.year) + '</p><h3>' + escapeHtml(book.title) + '</h3><small>' + escapeHtml(book.author) + '</small><span>' + escapeHtml(book.copy) + '</span><b>Open the reading page <span aria-hidden="true">&rarr;</span></b></div></a></article>';
  }).join('');
  const terms = subject.terms.map(function (term) {
    return '<article><h3>' + escapeHtml(term.term) + '</h3><p>' + escapeHtml(term.copy) + '</p></article>';
  }).join('');
  const resources = subject.resources.map(function (resource) {
    return '<a href="' + escapeHtml(resource.href) + '"><b>' + escapeHtml(resource.label) + '</b><span>' + escapeHtml(resource.copy) + '</span></a>';
  }).join('');
  const sources = subject.sources.map(function (source) {
    return '<a href="' + escapeHtml(source.href) + '">' + escapeHtml(source.label) + '</a>';
  }).join('');

  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + escapeHtml(subject.title) + ': Books, History and Reading Guide | Astor Library</title><meta name="description" content="' + escapeHtml(subject.description) + '"><link rel="stylesheet" href="/assets/styles.css"></head><body>' +
    siteHeader() + '<main id="main-content" class="page-wrap subject-guide-page">' +
    '<nav class="book-breadcrumb subject-breadcrumb" aria-label="Breadcrumb"><a href="/subjects/">Subjects</a><span aria-hidden="true">/</span><span aria-current="page">' + escapeHtml(subject.title) + '</span></nav>' +
    '<section class="subject-guide-hero"><div><p class="kicker">Subject guide · ' + subject.books.length + ' books</p><h1>' + escapeHtml(subject.title) + '.</h1><p class="deck">' + escapeHtml(subject.description) + '</p><div class="button-row"><a class="button primary" href="#subject-books">Books in this guide</a><a class="button secondary" href="/subjects/">All subjects</a></div></div>' +
    coverFan(subject.books, 'Books in the ' + subject.title + ' guide', 'subject-hero-covers') + '</section>' +
    '<section class="subject-facts" aria-label="' + escapeHtml(subject.title) + ' at a glance">' + facts + '</section>' +
    '<section class="subject-opening"><p class="kicker">Definition and history</p><div><h2>' + escapeHtml(subject.introduction.heading) + '</h2>' + subject.introduction.paragraphs.map(function (paragraph) { return '<p>' + escapeHtml(paragraph) + '</p>'; }).join('') + '</div></section>' +
    '<section class="subject-method" aria-labelledby="subject-method-title"><div class="section-title"><p class="kicker">Reading method</p><h2 id="subject-method-title">Features to examine.</h2></div><div class="subject-method-grid">' + methods + '</div></section>' +
    '<section class="subject-shelf" id="subject-books" aria-labelledby="subject-books-title"><div class="subject-shelf-head"><div><p class="kicker">Astor editions</p><h2 id="subject-books-title">Books in this subject guide.</h2></div><p>Each book has its own page, with a summary, publication history and notes.</p></div><div class="subject-book-grid">' + books + '</div></section>' +
    '<section class="subject-close-reading"><div><p class="kicker">Close reading</p><h2>' + escapeHtml(subject.reading.heading) + '</h2></div><div>' + subject.reading.paragraphs.map(function (paragraph) { return '<p>' + escapeHtml(paragraph) + '</p>'; }).join('') + '</div></section>' +
    '<section class="subject-terms" aria-labelledby="subject-terms-title"><div class="section-title"><p class="kicker">Terminology</p><h2 id="subject-terms-title">Four terms used in this guide.</h2></div><div>' + terms + '</div></section>' +
    '<section class="subject-resources"><div><p class="kicker">Related resources</p><h2>Free guides and reading lists.</h2></div><div class="subject-resource-links">' + resources + '</div></section>' +
    '<section class="subject-sources"><div><p class="kicker">Sources</p><h2>Texts, archives and research collections.</h2></div><p>Where the texts, manuscripts, records and research behind this guide come from.</p><nav class="source-list" aria-label="' + escapeHtml(subject.title) + ' sources">' + sources + '</nav></section>' +
    '<nav class="book-end-nav" aria-label="End of page"><a href="#main-content">Back to the top <span aria-hidden="true">&uarr;</span></a><a href="/subjects/">All subjects</a><a href="/library/">All books</a><a href="/explore/">Search the library <span aria-hidden="true">&rarr;</span></a></nav>' +
    '</main><footer class="site-footer"><div><p class="footer-brand">Astor Library</p><p>Subject guides, complete texts and free literature resources.</p></div><div class="footer-links"><a href="/subjects/">Subjects</a><a href="/authors/">Writers</a><a href="/library/">All books</a><a href="/resources/">Free resources</a></div></footer></body></html>';
}

function subjectIndex() {
  const cards = subjects.map(function (subject, index) {
    return '<article class="subject-directory-card"><a href="/subjects/' + escapeHtml(subject.slug) + '/">' + coverFan(subject.books, 'Books in ' + subject.title, 'subject-index-covers') + '<div><p class="kicker">' + String(index + 1).padStart(2, '0') + ' · ' + subject.books.length + ' books</p><h2>' + escapeHtml(subject.title) + '</h2><p>' + escapeHtml(subject.description) + '</p><span class="home-text-link">Open the subject guide <span aria-hidden="true">&rarr;</span></span></div></a></article>';
  }).join('');

  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Literature Subjects and Genre Guides | Astor Library</title><meta name="description" content="Guides to comedy, Gothic literature, tragedy, detective fiction, epic poetry, satire, narration, slavery, freedom and abolition, with links to relevant Astor editions."><link rel="stylesheet" href="/assets/styles.css"></head><body>' +
    siteHeader() + '<main id="main-content" class="page-wrap subjects-page"><section class="subjects-hero"><div><p class="kicker">Browse by subject</p><h1>Subject and genre guides.</h1><p class="deck">Each guide explains a form or a way of reading, with a short history, four key terms and the books in the catalogue that show it.</p><div class="button-row"><a class="button primary" href="#subject-guides">Choose a subject</a><a class="button secondary" href="/reading-routes/">Browse reading lists</a></div></div><div class="subjects-hero-words" aria-hidden="true"><span>Comedy</span><span>Gothic</span><span>Freedom</span><span>Narration</span><span>Epic</span></div></section>' +
    '<section class="subjects-intro"><p>The guides distinguish related forms and explain how particular works use language, structure and narration. They also link to Astor editions and free resources for each subject.</p></section>' +
    '<section class="subject-directory" id="subject-guides" aria-labelledby="subject-guides-title"><div class="section-title"><p class="kicker">' + subjects.length + ' guides</p><h2 id="subject-guides-title">All subject guides.</h2></div>' + cards + '</section>' +
    '<section class="subjects-reference"><div><p class="kicker">Two indexes</p><h2>Subject guides and reading lists.</h2></div><div><p><strong>Subject guides explain a form or method.</strong> Each one includes a short history, terminology and links to relevant books.</p><p><strong>Reading lists group books around a question.</strong> The lists cover home, freedom, fear, power, evidence, voice and knowledge across different periods and genres.</p><div class="button-row"><a class="button primary" href="/reading-routes/">Open the reading lists</a><a class="button secondary" href="/explore/">Search the catalogue</a></div></div></section>' +
    '</main><footer class="site-footer"><div><p class="footer-brand">Astor Library</p><p>Subject guides, author pages, complete texts and study resources.</p></div><div class="footer-links"><a href="/authors/">Writers</a><a href="/library/">All books</a><a href="/reading-routes/">Reading routes</a><a href="/resources/">Free resources</a></div></footer></body></html>';
}

const subjectsRoot = path.join(root, 'subjects');
fs.mkdirSync(subjectsRoot, { recursive: true });
fs.writeFileSync(path.join(subjectsRoot, 'index.html'), subjectIndex());

for (const subject of subjects) {
  const directory = path.join(subjectsRoot, subject.slug);
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, 'index.html'), subjectPage(subject));
}

console.log('Rebuilt ' + subjects.length + ' subject guides.');
