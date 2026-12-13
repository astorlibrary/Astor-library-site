const fs = require('fs');
const path = require('path');
const { seasons, e, hrefFor, booksFor, resourcesFor } = require('./seasonal-helpers');
const design = require('./seasonal-design');
const index = JSON.parse(fs.readFileSync('assets/content-index.json', 'utf8'));
const bookMap = new Map(index.books.map(b => [b.href, b]));
function book(href) { const b = bookMap.get(href); if (!b) throw new Error('Unknown seasonal book ' + href); return b; }
const seasonCount = ['none','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'][seasons.length] || String(seasons.length);
const SeasonCount = seasonCount.charAt(0).toUpperCase() + seasonCount.slice(1);
for (const s of seasons) if (!design.collections[s.slug]) throw new Error('No art direction for the ' + s.slug + ' collection');
const bySlug = new Map(seasons.map(s => [s.slug, s]));
const inCalendarOrder = design.calendarOrder.map(slug => bySlug.get(slug)).filter(Boolean);
if (inCalendarOrder.length !== seasons.length) throw new Error('The almanac order must list every collection once');

// "Bonfire Night", not "Bonfire Night at Astor": the page title keeps the
// longer form for search, the page itself says what it is.
const shortName = s => s.shortTitle || s.title.replace(/ at Astor$/, '');
// The dates alone, without a gloss such as "reading throughout the year".
const datesOf = s => s.period.split(' · ')[0];
const pluralise = (n, one, many) => n + ' ' + (n === 1 ? one : many);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function authorLine(b) {
  const names = b.author.split(', ');
  return names.length > 3 ? names.slice(0, 2).join(', ') + ' and others' : b.author;
}
function formatsOf(href) {
  const html = fs.readFileSync(path.join(process.cwd(), href, 'index.html'), 'utf8');
  return html.includes('is-hardback') ? 'Paperback and hardback' : 'Paperback';
}
function head(title, description) {
  return '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + e(title) + ' | Astor Library</title><meta name="description" content="' + e(description) + '"><link rel="stylesheet" href="/assets/styles.css"><link rel="stylesheet" href="/assets/seasons.css"></head><body><header class="site-header"><a class="brand" href="/">Astor Library</a><nav class="nav" aria-label="Primary navigation"><a href="/library/">All books</a><a href="/explore/">Search</a><a href="/study/">Study editions</a><a href="/seasons/">Seasons</a></nav></header>';
}
const footer = '<footer class="site-footer"></footer></body></html>';

// The year, January to December, as the almanac draws it: a bar for each
// span a collection covers and a mark on the festival's own day.
function almanacRow(s, { current = false } = {}) {
  const d = design.collections[s.slug];
  const spans = d.months.flatMap(([from, to]) => from <= to ? [[from, to]] : [[from, 12], [1, to]]);
  const bars = spans.map(([from, to]) => '<span class="season-almanac-bar" style="grid-column:' + from + '/' + (to + 1) + '"></span>').join('');
  const day = d.day ? '<span class="season-almanac-day" style="grid-column:' + d.day[0] + ';--day:' + ((d.day[1] - 0.5) / 31).toFixed(3) + '"></span>' : '';
  const label = current
    ? '<span class="season-almanac-name" aria-current="page">' + e(shortName(s)) + '</span>'
    : '<a class="season-almanac-name" href="' + hrefFor(s) + '">' + e(shortName(s)) + '</a>';
  return '<li class="season-almanac-row theme-' + e(s.theme) + '">' + label + '<span class="season-almanac-when">' + e(datesOf(s)) + '</span>' +
    '<span class="season-almanac-track" aria-hidden="true">' + bars + day + '</span></li>';
}
function almanac(currentSlug, labelledBy) {
  const months = MONTHS.map(m => '<span data-short="' + m[0] + '">' + m.slice(0, 3) + '</span>').join('');
  return '<ol class="season-almanac"' + (labelledBy ? ' aria-labelledby="' + labelledBy + '"' : '') + '>' +
    '<li class="season-almanac-months" aria-hidden="true"><span></span><span class="season-almanac-track">' + months + '</span></li>' +
    inCalendarOrder.map(s => almanacRow(s, { current: s.slug === currentSlug })).join('') + '</ol>';
}

function coverImg(b, { width = 240, eager = false } = {}) {
  return '<img src="' + e(b.image) + '" alt="' + e(b.imageAlt) + '" width="' + width + '" height="' + Math.round(width * 1.5) + '"' + (eager ? '' : ' loading="lazy"') + '>';
}
function bookEntry(href) {
  const b = book(href);
  return '<article class="season-book"><a class="season-book-image" href="' + e(href) + '">' + coverImg(b, { width: 200 }) + '</a>' +
    '<div class="season-book-copy"><h3><a href="' + e(href) + '">' + e(b.title) + '</a></h3>' +
    '<p class="season-book-author">' + e(authorLine(b)) + '</p><p>' + e(b.description) + '</p>' +
    '<p class="season-book-meta">' + e(b.collection) + ' · ' + formatsOf(href) + '</p>' +
    '<a class="season-text-link" href="' + e(href) + '">The edition <span aria-hidden="true">→</span></a></div></article>';
}
function resourceList(items) {
  return '<ul class="season-resource-list">' + items.map(r => '<li><a class="season-resource" href="' + e(r.href) + '">' +
    '<span class="season-resource-kind">' + (r.type === 'study' ? 'Study edition' : r.type === 'passage' ? 'Close reading' : 'On this site') + '</span>' +
    '<span class="season-resource-title">' + e(r.title) + '</span><span class="season-resource-text">' + e(r.description) + '</span></a></li>').join('') + '</ul>';
}
// The opening of each collection names the edition to begin with, and shows
// the others beside it.
function leadEditions(s) {
  const [first, ...others] = s.heroBooks.map(book);
  return '<div class="season-lead"><a class="season-lead-cover" href="' + e(first.href) + '">' + coverImg(first, { width: 160, eager: true }) + '</a>' +
    '<div class="season-lead-copy"><p class="season-lead-label">Begin with</p><p class="season-lead-title"><a href="' + e(first.href) + '">' + e(first.title) + '</a></p>' +
    '<p class="season-lead-author">' + e(authorLine(first)) + '</p>' +
    (others.length ? '<p class="season-lead-others">Then ' + others.map(b => '<a href="' + e(b.href) + '">' + e(b.title) + '</a>').join(' and ') + '.</p>' : '') +
    '</div></div>';
}

for (const s of seasons) {
  const d = design.collections[s.slug];
  const hrefs = booksFor(s); if (new Set(hrefs).size !== hrefs.length) throw new Error('Repeated seasonal book: ' + s.slug);
  const resources = resourcesFor(s, index); const free = resources.filter(r => r.type !== 'study'); const studies = resources.filter(r => r.type === 'study');
  const lead = design.picture(d.plates[0]);
  // Later plates stand between the shelves, one after each; any left over
  // are gathered before the note.
  const later = d.plates.slice(1);
  let plateNumber = 1;
  const nextPlate = () => later.length ? design.plate(later.shift(), ++plateNumber, { sizes: '(min-width: 1000px) 720px, 100vw', className: 'season-plate-inset' }) : '';
  const sections = s.sections.map((section, i) => '<section class="season-books" id="shelf-' + (i + 1) + '"><header class="season-section-head"><p class="season-section-number">' + design.roman(i + 1) + '</p><h2>' + e(section.title) + '</h2><p>' + e(section.description) + '</p></header>' +
    '<div class="season-book-grid">' + section.books.map(bookEntry).join('') + '</div></section>' + (i < s.sections.length - 1 ? nextPlate() : '')).join('');
  const gathered = later.length ? '<section class="season-plates" aria-label="More pictures">' + later.splice(0).map((id, i, all) => design.plate(id, ++plateNumber, { sizes: all.length > 1 ? '(min-width: 1000px) 560px, 100vw' : '(min-width: 1000px) 720px, 100vw' })).join('') + '</section>' : '';
  const contents = ['<a href="#books">' + pluralise(hrefs.length, 'book', 'books') + '</a>'];
  if (free.length) contents.push('<a href="#resources">' + pluralise(free.length, 'close reading', 'close readings') + '</a>');
  if (studies.length) contents.push('<a href="#study-editions">' + pluralise(studies.length, 'study edition', 'study editions') + '</a>');
  contents.push('<a href="#reading-note">The note</a>', '<a href="#pictures">' + pluralise(d.plates.length, 'picture', 'pictures') + '</a>');
  const schema = {'@context':'https://schema.org','@type':'CollectionPage','@id':'https://astorlibrary.com'+hrefFor(s)+'#collection',url:'https://astorlibrary.com'+hrefFor(s),name:s.title,description:s.deck,inLanguage:'en-GB',isPartOf:{'@type':'CollectionPage',url:'https://astorlibrary.com/seasons/',name:'The Seasonal Library'},breadcrumb:{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'The Seasonal Library',item:'https://astorlibrary.com/seasons/'},{'@type':'ListItem',position:2,name:s.title,item:'https://astorlibrary.com'+hrefFor(s)}]},mainEntity:{'@type':'ItemList',itemListElement:hrefs.map((href,i)=>({'@type':'ListItem',position:i+1,url:'https://astorlibrary.com'+href,name:book(href).title}))}};
  const html = head(s.title, s.deck) +
    '<main class="season-page theme-' + e(s.theme) + ' season-ground-' + d.ground + '" id="main-content">' +
    '<header class="season-hero"><div class="season-wrap">' +
    '<nav class="season-breadcrumb" aria-label="Breadcrumb"><a href="/seasons/">The Seasonal Library</a><span aria-hidden="true"> / </span><span aria-current="page">' + e(shortName(s)) + '</span></nav>' +
    '<div class="season-hero-grid season-hero-' + design.orientation(lead) + '"><div class="season-hero-copy">' +
    '<p class="season-kicker">' + e(s.kicker) + '</p><h1>' + e(shortName(s)) + '</h1><p class="season-deck">' + e(s.deck) + '</p></div>' +
    design.plate(d.plates[0], 1, { eager: true, sizes: '(min-width: 1000px) 55vw, 100vw', className: 'season-hero-plate' }) +
    '<div class="season-hero-foot">' + leadEditions(s) +
    '<p class="season-period">' + (s.kicker.startsWith(datesOf(s) + ' · ') ? '' : e(datesOf(s)) + '. ') + 'The collection stays open all year.</p></div>' +
    '</div></div></header>' +
    '<nav class="season-jump" aria-label="In this collection"><div class="season-wrap"><span class="season-jump-label">In this collection</span>' + contents.join('') + '</div></nav>' +
    '<div class="season-wrap season-content">' +
    '<section class="season-introduction" id="books"><h2 class="season-label">The collection</h2><div>' + s.intro.map(p => '<p>' + e(p) + '</p>').join('') + '</div></section>' +
    sections + gathered +
    (free.length ? '<section class="season-resources" id="resources"><header class="season-section-head"><h2>Close readings</h2><p>Passages from these books, read line by line, free on this site.</p></header>' + resourceList(free) + '</section>' : '') +
    (studies.length ? '<section class="season-resources" id="study-editions"><header class="season-section-head"><h2>Study editions</h2><p>Printed editions for students, with closer analysis, key quotations and context.</p></header>' + resourceList(studies) + '</section>' : '') +
    '<aside class="season-note" id="reading-note"><h2 class="season-label">A note on the season</h2><div><h3>' + e(s.readingNote.title) + '</h3>' + s.readingNote.paragraphs.map(p => '<p>' + e(p) + '</p>').join('') +
    (s.readingNote.sources?.length ? '<p class="season-sources-label">Sources</p><ol class="season-sources">' + s.readingNote.sources.map(r => '<li><a href="' + e(r.href) + '">' + e(r.label) + '</a></li>').join('') + '</ol>' : '') + '</div></aside>' +
    '<section class="season-credits" id="pictures"><h2 class="season-label">The pictures</h2><div><ol>' + design.credits(d.plates) + '</ol>' +
    '<p>Every picture is a historical print, drawing or printed page, reproduced from a public collection without retouching. <a href="/picture-credits/">All picture credits and rights</a>.</p></div></section>' +
    '<section class="season-year" aria-labelledby="season-year-title"><h2 class="season-label" id="season-year-title">The rest of the year</h2><div>' + almanac(s.slug) + '</div></section>' +
    '</div></main><script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, '\\u003c') + '</script>' + footer;
  const dir = path.join('seasons', s.slug); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'index.html'), html);
}

// The Seasonal Library itself: an almanac of the year, then the collections.
// A Victorian Bonfire Night is Astor's own anthology, so its collection leads
// across the width of the page; the rest follow in the order of the year.
{
  const counts = s => {
    const resources = resourcesFor(s, index);
    const parts = [pluralise(booksFor(s).length, 'book', 'books')];
    const free = resources.filter(r => r.type !== 'study').length;
    if (free) parts.push(pluralise(free, 'close reading', 'close readings'));
    return parts.join(', ');
  };
  const entry = s => {
    const d = design.collections[s.slug];
    const p = design.picture(d.plates[0]);
    const wide = s.slug === 'bonfire-night';
    const anthology = wide ? book('/books/a-victorian-bonfire-night/') : null;
    return '<li class="season-entry theme-' + e(s.theme) + ' season-ground-' + d.ground + (wide ? ' season-entry-wide' : '') + '">' +
      '<a class="season-entry-picture" href="' + hrefFor(s) + '" tabindex="-1" aria-hidden="true"><img src="' + e(p.small.path) + '" srcset="' + e(p.small.path) + ' ' + p.small.width + 'w, ' + e(p.large.path) + ' ' + p.large.width + 'w" sizes="' + (wide ? '(min-width: 1000px) 640px, 100vw' : '(min-width: 1000px) 400px, 100vw') + '" width="' + p.large.width + '" height="' + p.large.height + '" alt="" loading="lazy" decoding="async"></a>' +
      '<div class="season-entry-copy"><p class="season-kicker">' + e(s.period) + '</p><h3><a href="' + hrefFor(s) + '">' + e(shortName(s)) + '</a></h3><p>' + e(s.deck) + '</p>' +
      (anthology ? '<div class="season-entry-anthology"><a href="' + e(anthology.href) + '">' + coverImg(anthology, { width: 120 }) + '</a><p><span class="season-lead-label">The house anthology</span> <a href="' + e(anthology.href) + '">' + e(anthology.title) + '</a>. ' + e(anthology.description) + '</p></div>' : '') +
      '<p class="season-entry-count">' + counts(s) + '</p>' +
      '<p class="season-entry-credit">Picture: ' + e(p.artist) + ', <cite>' + e(p.title) + '</cite>, ' + e(p.date) + '.</p></div></li>';
  };
  const home = head('The Seasonal Library', 'Books for Halloween, Christmas, Bonfire Night and the changing seasons, with close readings and study editions.') +
    '<main class="season-page season-index" id="main-content">' +
    '<header class="season-index-head"><div class="season-wrap"><p class="season-kicker">A year of reading</p><h1>The Seasonal Library</h1>' +
    '<p class="season-deck">' + SeasonCount + ' collections for the seasons and festivals of the year, each printed with pictures from the period. Every collection stays open all year.</p></div></header>' +
    '<div class="season-wrap season-content">' +
    '<section class="season-year season-year-index" aria-labelledby="almanac-title"><h2 class="season-label" id="almanac-title">The almanac</h2><div>' + almanac(null) + '</div></section>' +
    '<section class="season-directory" aria-labelledby="collections-title"><h2 class="season-label" id="collections-title">The collections</h2><ol class="season-entries">' + [...inCalendarOrder.filter(s => s.slug === 'bonfire-night'), ...inCalendarOrder.filter(s => s.slug !== 'bonfire-night')].map(entry).join('') + '</ol></section>' +
    '<p class="season-index-credits"><a href="/picture-credits/">Picture credits and rights</a></p>' +
    '</div></main>' + footer;
  fs.writeFileSync('seasons/index.html', home);
}

// Picture credits: every picture on the site, with its source and licence,
// read from the same inventory the pages print their captions from.
{
  const used = new Set(Object.values(design.collections).flatMap(c => c.plates));
  const groups = inCalendarOrder.map(s => {
    const ids = design.collections[s.slug].plates;
    return '<section class="credits-group theme-' + e(s.theme) + '" id="' + e(s.slug) + '"><h2><a href="' + hrefFor(s) + '">' + e(shortName(s)) + '</a></h2><ol class="credits-list">' + ids.map((id, i) => {
      const p = design.picture(id);
      return '<li><img src="' + e(p.small.path) + '" width="' + p.small.width + '" height="' + p.small.height + '" alt="" loading="lazy" decoding="async"><div>' +
        '<p class="credits-title"><span class="season-plate-number">Plate ' + design.roman(i + 1) + '</span> <cite>' + e(p.title) + '</cite>' + (p.detail ? ' (detail)' : '') + '</p>' +
        '<p>' + e(p.artist) + (p.artist_dates ? ' (' + e(p.artist_dates) + ')' : '') + ', ' + e(p.date) + '. ' + e(p.medium) + '.' + (p.publication ? ' From ' + e(p.publication) + '.' : '') + '</p>' +
        '<p>' + e(p.attribution) + ' <a href="' + e(p.object_url) + '">Catalogue record</a>.</p>' +
        '<p class="credits-licence">' + e(p.licence) + '.' + (p.licence_url ? ' <a href="' + e(p.licence_url) + '">Licence</a>.' : '') + (p.attribution_basis && !/catalogued/i.test(p.attribution_basis) ? ' Attribution: ' + e(p.attribution_basis.charAt(0).toLowerCase() + p.attribution_basis.slice(1)) + '.' : '') + '</p>' +
        (p.note ? '<p class="credits-note">' + e(p.note) + '</p>' : '') + '</div></li>';
    }).join('') + '</ol></section>';
  }).join('');
  if (used.size !== design.inventory.length) throw new Error('A picture in the inventory is not used by any collection');
  const page = head('Picture credits', 'The historical engravings, drawings and printed pages used in the Astor Seasonal Library, with their artists, sources and licences.') +
    '<main class="season-page credits-page" id="main-content"><header class="season-index-head"><div class="season-wrap"><p class="season-kicker">The Seasonal Library</p><h1>Picture credits</h1>' +
    '<p class="season-deck">The pictures in the Seasonal Library are historical prints, drawings and printed pages, reproduced from public collections. Each was checked for use by a commercial publisher before it was chosen.</p></div></header>' +
    '<div class="season-wrap season-content"><section class="season-introduction"><h2 class="season-label">The rights</h2><div>' +
    '<p>Pictures from The Metropolitan Museum of Art are released by the Museum under Creative Commons Zero, and those from Wellcome Collection carry the Public Domain Mark: both may be used for any purpose. The British Library released its scans of the 1843 <cite>Christmas Carol</cite> plates, and the 1845 <cite>Chimes</cite> pages come from the University of California Libraries’ copy on the Internet Archive, recorded there as not in copyright.</p>' +
    '<p>Every artist here died more than seventy years ago. In the United Kingdom a faithful photograph or scan of a flat work that is out of copyright does not create a new copyright, so the reproductions are as free to use as the originals.</p>' +
    '<p>Pictures are cropped to the printed area and resized, and nothing else is changed: no retouching, recolouring or redrawing. Where a crop leaves out part of a picture, the caption says “detail”. Where an artist did not sign a plate, the credit says how the attribution was made.</p></div></section>' +
    groups + '</div></main>' + footer;
  fs.mkdirSync('picture-credits', { recursive: true });
  fs.writeFileSync('picture-credits/index.html', page);
}

// The homepage hero follows the calendar in home-calendar.json: a season's
// own collection for most of the year, with features for the occasions in
// between (Easter, Shakespeare's birthday, Remembrance Day and the rest).
// Every hero is built here. The one for the build date goes into index.html,
// and each is also published as a fragment under /assets/home-heroes/, so
// the calendar script in the page can swap in the right one when a date
// passes before the next deploy. ASTOR_HOME_DATE=YYYY-MM-DD builds the page
// as of another day, and ASTOR_HOME_SEASON=<theme> forces a theme.
// "Explore autumn reading", but "Explore Halloween reading": the seasons of
// the year are common nouns and the festivals are names.
function seasonName(s) {
  const name = s.shortTitle || s.title;
  return /^(spring|summer|autumn|winter)$/i.test(name) ? name.toLowerCase() : name;
}
const calendar = JSON.parse(fs.readFileSync(path.join(__dirname, 'home-calendar.json'), 'utf8'));
const { astorHomeCalendar } = require('./home-calendar-rules');
const thumbnails = JSON.parse(fs.readFileSync('assets/book-thumbnails.json', 'utf8'));

// Covers go out as the catalogue thumbnails, as build-static would make
// them, because the fragments never pass through build-static.
function cover(b, extra = '') {
  const src = thumbnails[b.image] || b.image;
  const small = src.replace(/\.jpg$/, '-360.jpg');
  const srcset = src.startsWith('/assets/book-thumbs/') && fs.existsSync(small.slice(1)) ? ' srcset="' + e(small) + ' 360w, ' + e(src) + ' 720w" sizes="240px"' : '';
  return '<img' + srcset + ' src="' + e(src) + '" alt="' + e(b.imageAlt) + '" width="240" height="360" loading="lazy"' + extra + '>';
}
// The title as the calendar gives it, without the old emphasis markers.
function headline(text) {
  return e(text.replace(/\*/g, '').replace(/ at Astor$/, ''));
}
function heroData(theme) {
  if (theme.season) {
    const s = seasons.find(x => x.slug === theme.season);
    if (!s || !s.home) throw new Error('Calendar theme ' + theme.slug + ' needs a season with a home block');
    // The running head carries the date, so a kicker that opens with the
    // same date ("31 October · Stories after dark") drops it here.
    const period = datesOf(s);
    const kicker = s.kicker.startsWith(period + ' · ') ? s.kicker.slice(period.length + 3) : s.kicker;
    return {
      visual: s.theme, collection: s.slug, headline: shortName(s),
      kicker, deck: s.deck, period, openAllYear: true,
      cta: { href: hrefFor(s), text: 'Explore ' + seasonName(s) + ' reading' },
      heroBooks: s.home.heroBooks || s.heroBooks, shelf: s.home.shelf, shelfTitle: s.home.shelfTitle, label: s.title, varied: s.home.varied !== false
    };
  }
  const f = theme.feature;
  if (!f) throw new Error('Calendar theme ' + theme.slug + ' has neither a season nor a feature');
  return { ...f, openAllYear: false, label: f.headline.replace(/\*/g, ''), varied: f.varied !== false };
}
// Each season's supplement prints that collection's first plate beside the
// copy; the occasions in between (Easter, Shakespeare's birthday and the
// rest) are set as type alone, with their three books as the picture.
function homeHero(theme) {
  const h = heroData(theme);
  if (h.heroBooks.length !== 3 || h.shelf.length !== 6) throw new Error('Calendar theme ' + theme.slug + ' needs three hero books and a shelf of six');
  const d = h.collection ? design.collections[h.collection] : null;
  const lead = d ? design.picture(d.plates[0]) : null;
  const covers = '<div class="home-season-covers">' + h.heroBooks.map((href, i) => {
    const b = book(href);
    return '<a class="season-cover season-cover-' + i + '" href="' + e(href) + '">' + cover(b) + '<span class="home-season-cover-title">' + e(b.title) + '</span></a>';
  }).join('') + '</div>';
  const shelf = h.shelf.map(item => '<a href="' + e(item.href) + '">' + cover(book(item.href), ' decoding="async"') + '<small>' + e(item.label) + '</small><strong>' + item.title + '</strong></a>').join('');
  const actions = h.cta
    ? '<p class="season-hero-actions"><a class="season-button" href="' + e(h.cta.href) + '">' + e(h.cta.text) + ' <span aria-hidden="true">&rarr;</span></a><a href="/seasons/">All ' + seasonCount + ' collections</a></p>'
    : '<p class="season-hero-actions"><a href="/seasons/">The Seasonal Library: all ' + seasonCount + ' collections</a></p>';
  const kind = lead ? 'home-season-' + design.orientation(lead) : 'home-season-occasion';
  return '<section class="home-season theme-' + e(h.visual) + ' season-ground-' + (d ? d.ground : 'paper') + ' ' + kind + '" data-home-theme="' + e(theme.slug) + '"' + (h.varied ? '' : ' data-home-single-collection') + ' aria-labelledby="home-season-title">' +
    '<div class="season-wrap"><p class="home-season-masthead"><a href="/seasons/">The Seasonal Library</a><span class="season-period">' + e(h.period) + (h.openAllYear ? '. Open all year' : '') + '</span></p>' +
    '<div class="home-season-grid"><div class="home-season-copy">' +
    '<p class="home-occasion" data-home-occasion hidden></p>' +
    '<p class="season-kicker">' + e(h.kicker) + '</p>' +
    '<h2 class="home-season-title" id="home-season-title">' + headline(h.headline) + '</h2>' +
    '<p class="season-deck">' + e(h.deck) + '</p>' + actions +
    '</div>' + (lead ? design.plate(d.plates[0], 1, { sizes: '(min-width: 1000px) 50vw, 100vw', className: 'home-season-plate' }) : '') + covers + '</div>' +
    '<nav class="season-shelf" aria-label="' + e(h.label) + ' reading from the Astor catalogue">' + (h.shelfTitle ? '<p class="season-shelf-title">' + e(h.shelfTitle) + '</p>' : '') + '<div class="season-shelf-books">' + shelf + '</div></nav>' +
    '</div></section>';
}

const heroes = new Map(calendar.themes.map(theme => [theme.slug, homeHero(theme)]));
const versions = {};
const fragmentDir = path.join('assets', 'home-heroes');
fs.mkdirSync(fragmentDir, { recursive: true });
for (const name of fs.readdirSync(fragmentDir)) {
  if (!heroes.has(name.replace(/\.json$/, ''))) fs.rmSync(path.join(fragmentDir, name));
}
for (const [slug, html] of heroes) {
  versions[slug] = require('crypto').createHash('sha256').update(html).digest('hex').slice(0, 10);
  fs.writeFileSync(path.join(fragmentDir, slug + '.json'), JSON.stringify({ slug, html }) + '\n');
}

// The script that runs in the reader's browser: the same calendar function,
// the windows (not the copy), and the version of each fragment. ?date=
// shows the homepage as it will look on another day.
const rules = fs.readFileSync(path.join(__dirname, 'home-calendar-rules.js'), 'utf8')
  .replace(/^\s*\/\/.*\n/gm, '')
  .replace(/\nif \(typeof module[\s\S]*$/, '')
  .replace(/\n\s+/g, '\n')
  .trim();
const windows = {
  themes: calendar.themes.map(theme => ({ slug: theme.slug, when: theme.when, priority: theme.priority })),
  notes: calendar.notes
};
const calendarScript = '<script data-home-calendar>(function(){var s=document.currentScript,h=s&&s.previousElementSibling;' +
  'if(!h||!h.hasAttribute("data-home-theme"))return;try{\n' + rules + '\n' +
  'var C=' + JSON.stringify(windows) + ',V=' + JSON.stringify(versions) + ',' +
  'q=/[?&]date=(\\d{4})-(\\d{2})-(\\d{2})/.exec(location.search),r=astorHomeCalendar(q?new Date(+q[1],q[2]-1,+q[3]):new Date(),C);' +
  'var notes=function(x){var p=x.querySelector("[data-home-occasion]");if(!p||!r.notes.length)return;' +
  'r.notes.forEach(function(o){var l=document.createElement("span"),t=o.text,k=t.indexOf("{link}"),a=null,m;l.className="home-occasion-line";' +
  'if(o.href){a=document.createElement("a");a.href=o.href;a.textContent=o.link}' +
  'if(k<0){l.appendChild(document.createTextNode(t));if(a){m=document.createElement("span");m.setAttribute("aria-hidden","true");m.textContent=" \u2192";a.appendChild(m);l.appendChild(document.createTextNode(" "));l.appendChild(a)}}' +
  'else{l.appendChild(document.createTextNode(t.slice(0,k)));l.appendChild(a||document.createTextNode(o.link));l.appendChild(document.createTextNode(t.slice(k+6)))}p.appendChild(l)});' +
  'p.hidden=false};' +
  'if(!r.theme||r.theme===h.getAttribute("data-home-theme")||!V[r.theme]){notes(h);return}' +
  'h.classList.add("is-switching");' +
  'fetch("/assets/home-heroes/"+r.theme+".json?v="+V[r.theme]).then(function(x){if(!x.ok)throw 0;return x.json()}).then(function(j){' +
  'var t=document.createElement("template");t.innerHTML=j.html;var f=t.content.firstElementChild;h.replaceWith(f);notes(f)})' +
  '.catch(function(){h.classList.remove("is-switching");notes(h)})' +
  '}catch(e){h.classList.remove("is-switching")}})()</script>';

const buildDate = process.env.ASTOR_HOME_DATE ? new Date(process.env.ASTOR_HOME_DATE + 'T12:00:00') : new Date();
const featured = process.env.ASTOR_HOME_SEASON || astorHomeCalendar(buildDate, calendar).theme;
if (!heroes.has(featured)) throw new Error('No homepage hero for ' + featured);
{
  const homepage = fs.readFileSync('index.html', 'utf8');
  const start = '<!-- seasonal-hero:start -->';
  const end = '<!-- seasonal-hero:end -->';
  const from = homepage.indexOf(start);
  const to = homepage.indexOf(end);
  if (from === -1 || to === -1) throw new Error('index.html is missing its seasonal hero markers');
  fs.writeFileSync('index.html', homepage.slice(0, from + start.length) + '\n  ' + heroes.get(featured) + '\n  ' + calendarScript + '\n  ' + homepage.slice(to));
  console.log('Put the ' + featured + ' hero on the homepage, with ' + heroes.size + ' calendar heroes ready to swap in.');
}
console.log('Built '+seasons.length+' permanent seasonal collections and their directory.');
