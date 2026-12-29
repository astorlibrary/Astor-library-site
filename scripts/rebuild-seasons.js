const fs = require('fs');
const path = require('path');
const { seasons, e, hrefFor, booksFor, resourcesFor } = require('./seasonal-helpers');
const design = require('./seasonal-design');
const { astorSeasonNow, leadingSeason, leaderOf } = require('./season-order');
const index = JSON.parse(fs.readFileSync('assets/content-index.json', 'utf8'));
const bookMap = new Map(index.books.map(b => [b.href, b]));
const thumbnails = JSON.parse(fs.readFileSync('assets/book-thumbnails.json', 'utf8'));
function book(href) { const b = bookMap.get(href); if (!b) throw new Error('Unknown seasonal book ' + href); return b; }
const seasonCount = ['none','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'][seasons.length] || String(seasons.length);
const SeasonCount = seasonCount.charAt(0).toUpperCase() + seasonCount.slice(1);
for (const s of seasons) if (!design.collections[s.slug]) throw new Error('No art direction for the ' + s.slug + ' collection');
const bySlug = new Map(seasons.map(s => [s.slug, s]));
const inCalendarOrder = design.calendarOrder.map(slug => bySlug.get(slug)).filter(Boolean);
if (inCalendarOrder.length !== seasons.length) throw new Error('The order of the year must list every collection once');

// "Bonfire Night", not "Bonfire Night at Astor": the page title keeps the
// longer form for search, the page itself says what it is.
const shortName = s => s.shortTitle || s.title.replace(/ at Astor$/, '');
// The dates alone, without a gloss such as "reading throughout the year".
const datesOf = s => s.period.split(' · ')[0];
const pluralise = (n, one, many) => n + ' ' + (n === 1 ? one : many);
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

const headingOf = s => s.heading || s.title;

// The other collections, in the order of the year from the one after s.
function yearFrom(slug) {
  const at = inCalendarOrder.findIndex(x => x.slug === slug);
  return [...inCalendarOrder.slice(at + 1), ...inCalendarOrder.slice(0, at)];
}

// A book on a collection's shelf: the cover first and large, then the title,
// the author, a sentence and the formats.
function bookEntry(href) {
  const b = book(href);
  return '<article class="season-book"><a class="season-book-image" href="' + e(href) + '" tabindex="-1" aria-hidden="true">' + cover(b, ' decoding="async"').replace(/ alt="[^"]*"/, ' alt=""') + '</a>' +
    '<div class="season-book-copy"><h3><a href="' + e(href) + '">' + e(b.title) + '</a></h3>' +
    '<p class="season-book-author">' + e(authorLine(b)) + '</p><p class="season-book-text">' + e(b.description) + '</p>' +
    '<p class="season-book-meta">' + formatsOf(href) + '</p></div></article>';
}
// The description is a paragraph, not a span, so that the site's pass that
// sets titles in italic reads it as prose, as it reads a paragraph anywhere.
function resourceList(items) {
  return '<ul class="season-resource-list">' + items.map(r => '<li><a class="season-resource" href="' + e(r.href) + '">' +
    '<span class="season-resource-title">' + e(r.title) + '</span><p class="season-resource-text">' + e(r.description) + '</p></a></li>').join('') + '</ul>';
}

// A picture hung on its own, as an exhibition hangs one: whole, large, on the
// collection's colour, with its label beneath.
function hung(id) {
  return '<section class="al-season-hang" aria-label="Picture">' + design.plate(id, { sizes: '(min-width: 1000px) 60vw, 100vw', className: 'al-season-hung' }) + '</section>';
}

// Where a collection's later pictures hang. A collection may name the shelf
// each belongs with (`shelves` in seasonal-design.js). Otherwise they hang in
// turn from the second shelf: a wide picture alone across the page before a
// shelf of five or more books, any other beside the shelf's books, so that a
// tall picture never stands alone in a band of empty colour. Any left over
// hang together after the books.
function placePictures(sections, d) {
  const later = d.plates.slice(1);
  const places = sections.map(() => ({ before: '', beside: '', set: [] }));
  if (d.shelves) {
    for (const [number, shelf] of Object.entries(d.shelves)) {
      const place = places[Number(number) - 1];
      if (!place) throw new Error('No shelf ' + number + ' to hang a picture by');
      if (shelf.beside) place.beside = shelf.beside;
      if (shelf.set) place.set = shelf.set.slice();
    }
  } else {
    const queue = later.slice();
    sections.forEach((section, i) => {
      if (i === 0 || !queue.length) return;
      const id = queue.shift();
      const wide = design.orientation(design.picture(id)) === 'landscape';
      if (wide && section.books.length >= 5) places[i].before = id;
      else places[i].beside = id;
    });
  }
  const used = new Set(places.flatMap(place => [place.before, place.beside, ...place.set].filter(Boolean)));
  return { places, left: later.filter(id => !used.has(id)) };
}

// A shelf is laid out for the number of books on it, so that no row ends in
// a gap. Four or fewer set each cover beside its text, and so do four or more
// beside a picture, two to a row; six, seven and eight have rows of their own.
// A wide picture with six books takes the first two of eight places.
function bookGrid(books, besidePicture, woven) {
  const n = books.length;
  const layout = woven ? ' is-woven' : besidePicture && n >= 4 ? ' is-few is-pairs' : (n <= 4 ? ' is-few' : '') + ' is-n' + n;
  return '<div class="season-book-grid' + layout + '">' + (woven || '') + books.map(bookEntry).join('') + '</div>';
}
const weaves = (id, books) => design.orientation(design.picture(id)) === 'landscape' && books.length === 6;

// Each collection is an exhibition: it opens on its picture in its own
// colours, and its other pictures hang between the shelves or beside them.
for (const s of seasons) {
  const d = design.collections[s.slug];
  const hrefs = booksFor(s); if (new Set(hrefs).size !== hrefs.length) throw new Error('Repeated seasonal book: ' + s.slug);
  const resources = resourcesFor(s, index); const free = resources.filter(r => r.type !== 'study'); const studies = resources.filter(r => r.type === 'study');
  const lead = design.picture(d.plates[0]);
  const { places, left } = placePictures(s.sections, d);
  const gather = (ids, label) => '<section class="al-season-hang is-gathered' + (ids.length > 3 ? ' is-set' : '') + '" aria-label="' + label + '"><div class="al-season-gathered">' +
    ids.map(id => design.plate(id, { sizes: '(min-width: 1000px) ' + (ids.length > 3 ? '24vw' : '30vw') + ', 100vw' })).join('') + '</div></section>';
  const sections = s.sections.map((section, i) => {
    const place = places[i];
    const before = place.before ? hung(place.before) : '';
    const woven = place.beside && weaves(place.beside, section.books) ? design.plate(place.beside, { sizes: '(min-width: 1000px) 46vw, 100vw', className: 'al-season-woven' }) : '';
    const beside = place.beside && !woven ? design.plate(place.beside, { sizes: '(min-width: 1000px) 36vw, 100vw', className: 'al-season-beside' }) : '';
    return before + '<section class="al-section season-books al-season-shelf' + (beside ? ' has-picture' + (section.books.length >= 4 ? ' has-pairs' : '') : '') + (place.set.length ? ' has-set' : '') + (section.books.length === 1 && !beside ? ' is-single' : '') + '" id="shelf-' + (i + 1) + '" aria-labelledby="shelf-' + (i + 1) + '-title"><div class="al-wrap">' +
      (beside ? '<div class="al-season-shelf-grid">' + beside + '<div>' : '') +
      '<div class="al-season-shelf-head"><h2 id="shelf-' + (i + 1) + '-title">' + e(section.title) + '</h2>' +
      (section.description ? '<p>' + e(section.description) + '</p>' : '') + '</div>' +
      bookGrid(section.books, Boolean(beside), woven) +
      (beside ? '</div></div>' : '') + '</div></section>' +
      (place.set.length ? gather(place.set, 'Pictures') : '');
  }).join('');
  const gathered = left.length ? gather(left, 'More pictures') : '';
  const others = yearFrom(s.slug).map(x => {
    const p = design.picture(design.collections[x.slug].plates[0]);
    return '<li class="al-theme-' + e(x.theme) + '"><a href="' + hrefFor(x) + '"><img src="' + e(p.small.path) + '" width="' + p.small.width + '" height="' + p.small.height + '" alt="" loading="lazy" decoding="async"><span><strong>' + e(shortName(x)) + '</strong><small>' + e(datesOf(x)) + '</small></span></a></li>';
  }).join('');
  const shelves = s.sections.map((section, i) => '<li><a href="#shelf-' + (i + 1) + '">' + e(section.title) + '</a></li>').join('');
  const schema = {'@context':'https://schema.org','@type':'CollectionPage','@id':'https://astorlibrary.com'+hrefFor(s)+'#collection',url:'https://astorlibrary.com'+hrefFor(s),name:s.title,description:s.deck,inLanguage:'en-GB',isPartOf:{'@type':'CollectionPage',url:'https://astorlibrary.com/seasons/',name:'The Seasonal Library'},breadcrumb:{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'The Seasonal Library',item:'https://astorlibrary.com/seasons/'},{'@type':'ListItem',position:2,name:s.title,item:'https://astorlibrary.com'+hrefFor(s)}]},mainEntity:{'@type':'ItemList',itemListElement:hrefs.map((href,i)=>({'@type':'ListItem',position:i+1,url:'https://astorlibrary.com'+href,name:book(href).title}))}};
  const html = head(s.title, s.deck) +
    '<main class="season-page al-season al-theme-' + e(s.theme) + ' theme-' + e(s.theme) + ' season-ground-' + d.ground + '" id="main-content" data-design="library">' +
    '<header class="al-season-hero al-theme-' + e(s.theme) + ' is-' + design.orientation(lead) + '"><div class="al-season-hero-grid">' +
    '<div class="al-season-hero-copy">' +
    '<nav class="book-breadcrumb season-breadcrumb" aria-label="Breadcrumb"><a href="/seasons/">The Seasonal Library</a></nav>' +
    '<div class="al-season-hero-text"><h1>' + headline(headingOf(s)) + '</h1><p class="season-period">' + e(datesOf(s)) + '</p>' +
    '<p class="al-season-deck">' + e(s.deck) + '</p>' +
    (s.sections.length > 1 ? '<ol class="al-season-contents" aria-label="The shelves">' + shelves + '</ol>' : '') + '</div></div>' +
    design.plate(d.plates[0], { eager: true, sizes: '(min-width: 1000px) 50vw, 100vw', className: 'al-season-hero-picture' }) +
    '</div></header>' +
    '<div class="al-season-body" id="books">' +
    (s.intro.length ? '<section class="al-section al-season-intro"><div class="al-wrap"><div class="al-season-intro-text">' + s.intro.map(p => '<p>' + e(p) + '</p>').join('') + '</div></div></section>' : '') +
    sections + gathered +
    (free.length ? '<section class="al-section is-tint al-season-resources" id="resources" aria-labelledby="resources-title"><div class="al-wrap"><div class="al-section-head"><h2 id="resources-title">Close readings</h2><a class="al-arrow" href="/passage-room/">All close readings</a></div>' + resourceList(free) + '</div></section>' : '') +
    (studies.length ? '<section class="al-section al-season-resources is-study" id="study-editions" aria-labelledby="study-editions-title"><div class="al-wrap"><div class="al-section-head"><h2 id="study-editions-title">Study editions</h2></div>' + resourceList(studies) + '</div></section>' : '') +
    '<aside class="al-section is-navy al-season-note" id="reading-note" aria-labelledby="reading-note-title"><div class="al-wrap al-season-note-grid"><h2 id="reading-note-title">' + e(s.readingNote.title) + '</h2><div class="al-season-note-text">' + s.readingNote.paragraphs.map(p => '<p>' + e(p) + '</p>').join('') +
    (s.readingNote.sources?.length ? '<h3>Sources</h3><ol class="season-sources">' + s.readingNote.sources.map(r => '<li><a href="' + e(r.href) + '">' + e(r.label) + '</a></li>').join('') + '</ol>' : '') + '</div></div></aside>' +
    '<nav class="al-section al-season-others" aria-labelledby="season-others-title"><div class="al-wrap"><div class="al-section-head"><h2 id="season-others-title">The rest of the year</h2><a class="al-arrow" href="/seasons/">The Seasonal Library</a></div><ul>' + others + '</ul></div></nav>' +
    '<section class="al-season-credits" id="pictures" aria-labelledby="pictures-title"><div class="al-wrap"><h2 id="pictures-title">Pictures</h2><ol>' + design.credits(d.plates) + '</ol>' +
    '<p><a href="/picture-credits/#' + e(s.slug) + '">All picture credits</a></p></div></section>' +
    '</div></main><script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, '\\u003c') + '</script>' + footer;
  const dir = path.join('seasons', s.slug); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'index.html'), html);
}

// The Seasonal Library itself: an illustrated contents of the year. The
// collection in season comes first, across the width of the page; the rest
// follow in the order of the year from it. The page is written for the build
// date, or for the season ASTOR_HOME_SEASON forces (see season-order.js), and
// a small script puts the reader's own season first when the date has moved
// on since.
const { calendar } = require('./homepage-data');
const { astorHomeCalendar } = require('./home-calendar-rules');
const buildDate = process.env.ASTOR_HOME_DATE ? new Date(process.env.ASTOR_HOME_DATE + 'T12:00:00') : new Date();
{
  const entry = s => {
    const d = design.collections[s.slug];
    const p = design.picture(d.plates[0]);
    return '<li class="season-entry al-theme-' + e(s.theme) + ' theme-' + e(s.theme) + ' season-ground-' + d.ground + '" data-season="' + e(s.slug) + '">' +
      '<figure class="season-entry-picture"><a href="' + hrefFor(s) + '" tabindex="-1" aria-hidden="true"><img src="' + e(p.small.path) + '" srcset="' + e(p.small.path) + ' ' + p.small.width + 'w, ' + e(p.large.path) + ' ' + p.large.width + 'w" sizes="(min-width: 1000px) 640px, 100vw" width="' + p.large.width + '" height="' + p.large.height + '" alt="" loading="lazy" decoding="async"></a>' +
      '</figure>' +
      '<div class="season-entry-copy"><h2><a href="' + hrefFor(s) + '">' + e(shortName(s)) + '</a></h2><p class="season-entry-when">' + e(datesOf(s)) + '</p><p class="season-entry-deck">' + e(s.deck) + '</p>' +
      '<p class="season-entry-credit"><cite>' + e(p.title) + '</cite>' + (p.detail ? ' (detail)' : '') + '. ' + e(p.artist) + ', ' + e(p.date) + '</p></div></li>';
  };
  const file = 'seasons/index.html';
  const now = leadingSeason(fs.existsSync(file) ? leaderOf(fs.readFileSync(file, 'utf8')) : undefined) || inCalendarOrder[0].slug;
  const order = [bySlug.get(now), ...yearFrom(now)];
  const rules = fs.readFileSync(path.join(__dirname, 'home-calendar-rules.js'), 'utf8')
    .replace(/^\s*\/\/.*\n/gm, '').replace(/\nif \(typeof module[\s\S]*$/, '').replace(/\n\s+/g, '\n').trim();
  const windows = { themes: calendar.themes.filter(t => t.season).map(t => ({ slug: t.slug, season: t.season, when: t.when, priority: t.priority })) };
  // Puts the collection in season for the reader's date first and the rest
  // in the order of the year after it. ?date=YYYY-MM-DD shows another day.
  const orderScript = '<script data-season-order>(function(){try{\n' + rules + '\n' + astorSeasonNow.toString() + '\n' +
    'var C=' + JSON.stringify(windows) + ',Y=' + JSON.stringify(inCalendarOrder.map(x => x.slug)) + ',' +
    'q=/[?&]date=(\\d{4})-(\\d{2})-(\\d{2})/.exec(location.search),n=astorSeasonNow(q?new Date(+q[1],q[2]-1,+q[3]):new Date(),C,astorHomeCalendar),' +
    'l=document.querySelector(".season-entries");if(!n||!l||l.firstElementChild.getAttribute("data-season")===n)return;' +
    'var k=Y.indexOf(n),i,x,o=Y.slice(k).concat(Y.slice(0,k));for(i=0;i<o.length;i++){x=l.querySelector("[data-season=\\""+o[i]+"\\"]");if(x){x.classList.toggle("is-now",i===0);l.appendChild(x)}}' +
    '}catch(e){}})()</script>';
  const home = head('The Seasonal Library', 'Books for Halloween, Christmas, Bonfire Night and the changing seasons, with close readings and study editions.') +
    '<main class="season-page season-index al-season-index" id="main-content" data-design="library">' +
    '<header class="al-season-index-head"><div class="al-wrap"><h1>The Seasonal Library</h1></div></header>' +
    '<div class="al-wrap al-season-index-body">' +
    '<ol class="season-entries">' + order.map((s, i) => entry(s).replace('class="season-entry ', 'class="season-entry' + (i === 0 ? ' is-now' : '') + ' ')).join('') + '</ol>' + orderScript +
    '<p class="season-index-credits"><a href="/picture-credits/">Picture credits</a></p>' +
    '</div></main>' + footer;
  fs.writeFileSync(file, home);
}

// Picture credits: every picture on the site, with its source and licence,
// read from the same inventory the pages print their captions from.
{
  const { usedByWorks, picture: workPicture } = require('./work-art');
  const used = new Set(Object.values(design.collections).flatMap(c => [c.home, ...c.plates]));
  for (const work of usedByWorks()) for (const id of work.ids) used.add(id);
  // Pictures that open the homepage on an occasion and hang nowhere else.
  const occasions = calendar.themes.filter(t => t.feature && t.feature.image);
  for (const t of occasions) used.add(t.feature.image);
  const groups = inCalendarOrder.map(s => {
    const c = design.collections[s.slug];
    const ids = [...c.plates, c.home];
    return '<section class="credits-group theme-' + e(s.theme) + '" id="' + e(s.slug) + '"><h2><a href="' + hrefFor(s) + '">' + e(headingOf(s)) + '</a></h2><ol class="credits-list">' + ids.map(id => {
      const p = design.picture(id);
      return '<li><img src="' + e(p.small.path) + '" width="' + p.small.width + '" height="' + p.small.height + '" alt="" loading="lazy" decoding="async"><div>' +
        '<p class="credits-title"><cite>' + e(p.title) + '</cite>' + (p.detail ? ' (detail)' : '') + '</p>' +
        (id === c.home ? '<p>On the homepage while the collection is in season.</p>' : '') +
        '<p>' + e(p.artist) + (p.artist_dates ? ' (' + e(p.artist_dates) + ')' : '') + ', ' + e(p.date) + '. ' + e(p.medium) + '.' + (p.publication ? ' From ' + e(p.publication) + '.' : '') + '</p>' +
        '<p>' + e(p.attribution) + ' <a href="' + e(p.object_url) + '">Catalogue record</a>.</p>' +
        '<p class="credits-licence">' + e(p.licence) + '.' + (p.licence_url ? ' <a href="' + e(p.licence_url) + '">Licence</a>.' : '') + (p.attribution_basis && !/catalogued/i.test(p.attribution_basis) ? ' Attribution: ' + e(p.attribution_basis.charAt(0).toLowerCase() + p.attribution_basis.slice(1)) + '.' : '') + '</p>' +
        (p.note ? '<p class="credits-note">' + e(p.note) + '</p>' : '') + '</div></li>';
    }).join('') + '</ol></section>';
  }).join('');
  const occasionItems = occasions.filter(t => design.art.get(t.feature.image)?.collection === 'occasions');
  const occasionGroup = '<section class="credits-group" id="occasions"><h2>Occasions on the homepage</h2><ol class="credits-list">' + occasionItems.map(t => {
    const p = design.picture(t.feature.image);
    return '<li><img src="' + e(p.small.path) + '" width="' + p.small.width + '" height="' + p.small.height + '" alt="" loading="lazy" decoding="async"><div>' +
      '<p class="credits-title"><cite>' + e(p.title) + '</cite>' + (p.detail ? ' (detail)' : '') + '</p>' +
      '<p>On the homepage: ' + e(t.feature.period) + '.</p>' +
      '<p>' + e(p.artist) + (p.artist_dates ? ' (' + e(p.artist_dates) + ')' : '') + ', ' + e(p.date) + '. ' + e(p.medium) + '.</p>' +
      '<p>' + e(p.attribution) + ' <a href="' + e(p.object_url) + '">Catalogue record</a>.</p>' +
      '<p class="credits-licence">' + e(p.licence) + '.' + (p.licence_url ? ' <a href="' + e(p.licence_url) + '">Licence</a>.' : '') + '</p>' +
      (p.note ? '<p class="credits-note">' + e(p.note) + '</p>' : '') + '</div></li>';
  }).join('') + '</ol></section>';
  // The pictures on the works' own pages, after the collections.
  const titles = new Map(index.books.map(b => [b.href.split('/')[2], b.title]));
  const workGroups = usedByWorks().map(work => '<section class="credits-group" id="work-' + e(work.slug) + '"><h2><a href="/books/' + e(work.slug) + '/">' + e(titles.get(work.slug) || work.slug) + '</a></h2><ol class="credits-list">' + work.ids.map((id, i) => {
    const p = workPicture(id);
    const small = p.files['800'];
    return '<li><img src="' + e(small.path) + '" width="' + small.width + '" height="' + small.height + '" alt="" loading="lazy" decoding="async"><div>' +
      '<p class="credits-title"><cite>' + e(p.title) + '</cite>' + (p.detail ? ' (detail)' : '') + '</p>' +
      (work.places[i] ? '<p>' + e(work.places[i]) + '</p>' : '') +
      '<p>' + e(p.artist) + (p.artist_dates ? ' (' + e(p.artist_dates) + ')' : '') + ', ' + e(p.date) + '. ' + e(p.medium) + '.</p>' +
      '<p>' + e(p.attribution) + ' <a href="' + e(p.object_url) + '">Catalogue record</a>.</p>' +
      '<p class="credits-licence">' + e(p.licence) + '.' + (p.licence_url ? ' <a href="' + e(p.licence_url) + '">Licence</a>.' : '') + '</p>' +
      (p.note ? '<p class="credits-note">' + e(p.note) + '</p>' : '') + '</div></li>';
  }).join('') + '</ol></section>').join('');
  // Every picture in the inventory is shown somewhere, except one the inventory
  // itself marks as not shown (its record and licence are kept all the same).
  const shown = design.inventory.filter(item => item.shown !== false);
  if (shown.some(item => !used.has(item.id))) throw new Error('A picture in the inventory is not used by any collection');
  if (design.inventory.some(item => item.shown === false && used.has(item.id))) throw new Error('A picture the inventory marks as not shown is in use');
  const page = head('Picture credits', 'The historical engravings, drawings and printed pages used on Astor Library, with their artists, sources and licences.') +
    '<main class="season-page credits-page" id="main-content"><header class="season-index-head"><div class="season-wrap"><h1>Picture credits</h1>' +
    '<p class="season-deck">The pictures in the Seasonal Library and on the books’ own pages are historical prints, drawings and printed pages, reproduced from public collections.</p></div></header>' +
    '<div class="season-wrap season-content"><section class="season-introduction credits-rights"><h2>The rights</h2><div>' +
    '<p>Pictures from The Metropolitan Museum of Art and The Cleveland Museum of Art are released by the museums under Creative Commons Zero, and those from Wellcome Collection carry the Public Domain Mark: both may be used for any purpose. The British Library released its scans of the 1843 <cite>Christmas Carol</cite> plates, and the 1845 <cite>Chimes</cite> pages come from the University of California Libraries’ copy on the Internet Archive, recorded there as not in copyright.</p>' +
    '<p>Every artist here died more than seventy years ago. In the United Kingdom a faithful photograph or scan of a flat work that is out of copyright does not create a new copyright, so the reproductions are as free to use as the originals.</p>' +
    '<p>Pictures are cropped to the printed area and resized, and nothing else is changed: no retouching, recolouring or redrawing. Where a crop leaves out part of a picture, the caption says ‘detail’. Where an artist did not sign a plate, the credit says how the attribution was made.</p></div></section>' +
    groups + occasionGroup + workGroups + '</div></main>' + footer;
  fs.mkdirSync('picture-credits', { recursive: true });
  fs.writeFileSync('picture-credits/index.html', page);
}

// The homepage hero follows the features in homepage.json: a season's
// own collection for most of the year, with features for the occasions in
// between (Easter, Shakespeare's birthday, Remembrance Day and the rest).
// Every hero is built here. The one for the build date goes into index.html,
// and each is also published as a fragment under /assets/home-heroes/, so
// the calendar script in the page can swap in the right one when a date
// passes before the next deploy. ASTOR_HOME_DATE=YYYY-MM-DD builds the page
// as of another day, and ASTOR_HOME_SEASON=<theme> forces a theme.

// Covers go out as the catalogue thumbnails, as build-static would make
// them, because the fragments never pass through build-static.
function cover(b, extra = '') {
  const src = thumbnails[b.image] || b.image;
  const small = src.replace(/\.jpg$/, '-360.jpg');
  const srcset = src.startsWith('/assets/book-thumbs/') && fs.existsSync(small.slice(1)) ? ' srcset="' + e(small) + ' 320w, ' + e(src) + ' 640w" sizes="240px"' : '';
  return '<img' + srcset + ' src="' + e(src) + '" alt="' + e(b.imageAlt) + '" width="240" height="360" loading="lazy"' + extra + '>';
}
// The title as the calendar gives it, without the old emphasis markers, and
// with the house named in full: "Christmas at Astor Library".
function headline(text) {
  return e(text.replace(/\*/g, '').replace(/ at Astor$/, ' at Astor Library'));
}
// "Explore the Shakespeare collection" becomes "The Shakespeare collection":
// a link is named for where it goes.
function linkText(text) {
  const t = text.replace(/^Explore /, '');
  return t.charAt(0).toUpperCase() + t.slice(1);
}
function heroData(theme) {
  if (theme.season) {
    const s = seasons.find(x => x.slug === theme.season);
    if (!s || !s.home) throw new Error('Calendar theme ' + theme.slug + ' needs a season with a home block');
    return {
      collection: s.slug, headline: shortName(s) + ' at Astor', kicker: 'The Seasonal Library',
      deck: s.deck, period: datesOf(s),
      cta: { href: hrefFor(s), text: 'The ' + shortName(s) + ' collection' },
      shelf: s.home.shelf, shelfTitle: s.home.shelfTitle, label: s.title, varied: s.home.varied !== false
    };
  }
  const f = theme.feature;
  if (!f) throw new Error('Calendar theme ' + theme.slug + ' has neither a season nor a feature');
  const target = f.cta && seasons.find(x => hrefFor(x) === f.cta.href);
  return {
    ...f, cta: f.cta && { href: f.cta.href, text: target ? 'The ' + shortName(target) + ' collection' : linkText(f.cta.text) },
    label: f.headline.replace(/\*/g, ''), varied: f.varied !== false
  };
}
// The feature that opens the homepage. A season prints the picture kept for
// the homepage (never the one that heads the collection's own page) at full
// height beside the copy, with its six books in a band beneath. An occasion
// between seasons (New Year, Easter, Shakespeare's birthday and the rest)
// names its picture in homepage.json: a page or an upright print is shown
// whole, as a plate on the band's colour (is-plate). An occasion that names
// none has its six covers beside the copy instead.
function homeHero(theme) {
  const h = heroData(theme);
  if (h.shelf.length !== 6) throw new Error('Calendar theme ' + theme.slug + ' needs a shelf of six');
  const d = h.collection ? design.collections[h.collection] : null;
  const p = d ? design.picture(d.home) : h.image ? design.picture(h.image) : null;
  const books = '<ul class="al-feature-books">' + h.shelf.map(item => '<li><a href="' + e(item.href) + '">' + cover(book(item.href), ' decoding="async"') + '<strong>' + item.title + '</strong>' + (item.label ? '<small>' + e(item.label) + '</small>' : '') + '</a></li>').join('') + '</ul>';
  const shelf = '<nav class="al-feature-shelf" aria-labelledby="home-season-shelf"><div class="al-feature-shelf-inner"><h3 id="home-season-shelf">' + e(h.shelfTitle || 'Six books') + '</h3>' + books + '</div></nav>';
  const actions = '<p class="al-feature-actions">' + (h.cta ? '<a class="al-button" href="' + e(h.cta.href) + '">' + e(h.cta.text) + '</a>' : '') + '<a class="al-arrow" href="/seasons/">' + (h.collection ? 'All ' + seasonCount + ' collections' : 'The Seasonal Library') + '</a></p>';
  const copy = '<div class="al-feature-copy">' +
    '<p class="al-feature-kicker">' + e(h.kicker) + '</p>' +
    '<h2 class="al-feature-title" id="home-season-title">' + headline(h.headline) + '</h2>' +
    '<p class="al-feature-text">' + e(h.deck) + '</p>' +
    // An occasion's kicker already gives its day; the days it opens the
    // homepage are the calendar's business, not the reader's.
    (h.collection ? '<p class="al-feature-when">' + e(h.period) + '</p>' : '') +
    '<p class="al-feature-occasion" data-home-occasion hidden></p>' +
    actions + '</div>';
  const picture = p ? '<figure class="al-feature-picture">' +
    '<img src="' + e(p.large.path) + '" srcset="' + e(p.small.path) + ' ' + p.small.width + 'w, ' + e(p.large.path) + ' ' + p.large.width + 'w" sizes="(min-width: 1120px) 46vw, 100vw" width="' + p.large.width + '" height="' + p.large.height + '" alt="' + e(p.alt) + '" fetchpriority="high" decoding="async">' +
    '<figcaption><cite>' + e(p.title) + '</cite>' + (p.detail ? ' (detail)' : '') + '. ' + e(p.artist) + ', ' + e(p.date) + '</figcaption></figure>' : '';
  const shape = !p ? ' is-type' : !d && design.orientation(p) !== 'landscape' ? ' is-plate' : ' is-' + design.orientation(p);
  return '<section class="al-feature al-theme-' + e(theme.slug) + shape + '" data-home-theme="' + e(theme.slug) + '"' + (h.varied ? '' : ' data-home-single-collection') + ' aria-labelledby="home-season-title">' +
    '<div class="al-feature-grid">' + copy + (p ? picture : '<div class="al-feature-beside">' + shelf + '</div>') + '</div>' +
    (p ? shelf : '') + '</section>';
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
  'r.notes.forEach(function(o){var l=document.createElement("span"),t=o.text,k=t.indexOf("{link}"),a=null;l.className="home-occasion-line";' +
  'if(o.href){a=document.createElement("a");a.href=o.href;a.textContent=o.link}' +
  'if(k<0){l.appendChild(document.createTextNode(t));if(a){l.appendChild(document.createTextNode(" "));l.appendChild(a)}}' +
  'else{l.appendChild(document.createTextNode(t.slice(0,k)));l.appendChild(a||document.createTextNode(o.link));l.appendChild(document.createTextNode(t.slice(k+6)))}p.appendChild(l)});' +
  'p.hidden=false};' +
  'if(!r.theme||r.theme===h.getAttribute("data-home-theme")||!V[r.theme]){notes(h);return}' +
  'h.classList.add("is-switching");' +
  'fetch("/assets/home-heroes/"+r.theme+".json?v="+V[r.theme]).then(function(x){if(!x.ok)throw 0;return x.json()}).then(function(j){' +
  'var t=document.createElement("template");t.innerHTML=j.html;var f=t.content.firstElementChild;h.replaceWith(f);notes(f)})' +
  '.catch(function(){h.classList.remove("is-switching");notes(h)})' +
  '}catch(e){h.classList.remove("is-switching")}})()</script>';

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
