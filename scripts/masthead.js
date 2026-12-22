// The masthead and the footer of every page.
//
// Five sections: Books, Study, Explore, the Seasonal Library and About; and
// the reader's own things: Search, My Library and Sign in. Each section but
// About opens a panel across the page with a picture or a passage, the
// section's name and its pages. The pictures are taken from what the site
// already has on the day it is built: the first of the books From the
// Library, the season's illustration, the close reading of the week.
//
// The markup keeps the hooks site.js, auth.js and palette.mjs look for:
// [data-masthead], [data-masthead-nav], [data-masthead-toggle], details
// menus, [data-astor-palette] on the search links and [data-auth-link] on
// Sign in.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { buildDate, coverThumb } = require('./editorial-data');
const { onDay } = require('./from-the-library');
const { seasons, hrefFor } = require('./seasonal-helpers');
const { astorHomeCalendar } = require('./home-calendar-rules');
const { astorHomeFeature } = require('./home-feature-rules');
const { loadBooks } = require('./book-data');

const root = path.join(__dirname, '..');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const plain = html => String(html || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const guideCount = loadBooks().length;
const art = JSON.parse(fs.readFileSync(path.join(root, 'assets', 'art', 'inventory.json'), 'utf8'));
const discovery = JSON.parse(fs.readFileSync(path.join(root, 'assets', 'content-index.json'), 'utf8'));

// The season the homepage is showing on the build day, if it is one of the
// Seasonal Library's collections, with the first of its illustrations.
function seasonOfTheDay() {
  const { calendar } = require('./homepage-data');
  const theme = process.env.ASTOR_HOME_SEASON || astorHomeCalendar(buildDate(), calendar).theme;
  const season = seasons.find(entry => entry.slug === theme);
  if (!season) return null;
  const plate = art.find(item => item.collection === season.slug && item.shown !== false && item.files && item.files['800']);
  return { season, plate };
}

function readingOfTheWeek() {
  const { closeReadingPlan: plan } = require('./homepage-data');
  const slug = process.env.ASTOR_HOME_FEATURE || astorHomeFeature(buildDate(), plan);
  const passage = (discovery.passages || []).find(entry => entry.href === '/passage-room/' + slug + '/');
  if (!passage) return null;
  const book = (discovery.books || []).find(entry => (passage.relatedBooks || []).includes(entry.href));
  return { passage, book };
}

const COLLECTIONS = [
  ['/ancient-epic/', 'Ancient & Epic'],
  ['/renaissance-early-modern/', 'Renaissance & Early Modern'],
  ['/shakespeare/', 'Shakespeare'],
  ['/restoration-enlightenment/', 'Restoration & Enlightenment'],
  ['/romantic-regency/', 'Romantic & Regency'],
  ['/victorian/', 'Victorian'],
  ['/american/', 'American Classics'],
  ['/modern/', 'Modern Classics'],
  ['/russian/', 'Russian']
];

const EDITIONS = [
  ['/hardbacks/', 'Hardbacks', ''],
  ['/study/', 'Study Editions', 'The complete text with revision material'],
  ['/shakespeare/expanded-scholarly-editions/', 'Shakespeare: Scholarly Editions', 'Five plays with expanded introductions and criticism'],
  ['/shakespeare/apocrypha/', 'Shakespeare Apocrypha', 'Eight plays once attributed to Shakespeare']
];

const STUDY = [
  ['/guides/', 'Study guides', guideCount + ' books'],
  ['/play/', 'Revision', 'Quizzes and flashcards'],
  ['/today/', 'Today’s questions', 'Five a day, each with a hint'],
  ['/explore/quotations/', 'Quotations', 'By book, speaker or theme'],
  ['/explore/characters/', 'Character maps', 'How the connections change, act by act'],
  ['/explore/themes/', 'Themes', ''],
  ['/explore/techniques/', 'Literary terms', 'With examples from the books'],
  ['/explore/compare/', 'Compare two books', '']
];

const EXPLORE = [
  ['/passage-room/', 'Close readings', (discovery.passages || []).length + ' annotated passages'],
  ['/authors/', 'Writers', ''],
  ['/explore/timeline/', 'Timeline', 'By date of first publication'],
  ['/explore/map/', 'Map of settings', ''],
  ['/classic-literature/', 'Classic literature', 'The collections from Homer to Orwell']
];

function panelLink(href, title, note, currentHref) {
  const current = currentHref === href ? ' aria-current="page"' : '';
  return '<li><a class="al-panel-link" href="' + escapeHtml(href) + '"' + current + '><strong>' + escapeHtml(title) + '</strong>' +
    (note ? '<span>' + escapeHtml(note) + '</span>' : '') + '</a></li>';
}

function group(title, links, currentHref, wide) {
  return '<div class="al-panel-group' + (wide ? ' is-wide' : '') + '">' + (title ? '<h3>' + escapeHtml(title) + '</h3>' : '') +
    '<ul>' + links.map(([href, name, note]) => panelLink(href, name, note, currentHref)).join('') + '</ul></div>';
}

function menu(id, label, isCurrent, inner) {
  return '<li><details class="al-menu' + (isCurrent ? ' is-current' : '') + '" data-menu>' +
    '<summary aria-controls="al-panel-' + id + '">' + escapeHtml(label) + '</summary>' +
    '<div class="al-panel" id="al-panel-' + id + '">' + inner + '</div></details></li>';
}

const searchIcon = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 13l5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

// Computed once per build: the same panels on every page.
const library = onDay();
const address = file => '/' + file + '?v=' + crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex').slice(0, 10);
// When the printed book stops being the right one, and what site.js needs to
// put the next in its place.
const libraryClock = ' data-library-from="' + library.from + '" data-library-until="' + library.until +
  '" data-library-data="' + address('assets/from-the-library.json') + '" data-library-script="' + address('assets/astor/from-the-library.js') + '"';
const seasonNow = seasonOfTheDay();
const reading = readingOfTheWeek();

// The seasons in the order of the year, beginning with the one that is on.
const YEAR = ['winter', 'valentines-day', 'spring', 'summer', 'fourth-of-july', 'autumn', 'halloween', 'bonfire-night', 'christmas'];
const seasonsInOrder = (() => {
  const ordered = YEAR.map(slug => seasons.find(season => season.slug === slug)).filter(Boolean)
    .concat(seasons.filter(season => !YEAR.includes(season.slug)));
  const at = seasonNow ? ordered.indexOf(seasonNow.season) : -1;
  return at > 0 ? ordered.slice(at).concat(ordered.slice(0, at)) : ordered;
})();

function mastheadHtml(href, pro) {
  const within = route => href === route || href.startsWith(route);
  const periodRoutes = COLLECTIONS.map(([route]) => route).concat(['/classic-literature/']);
  const booksCurrent = within('/books/') || within('/library/') || within('/hardbacks/') || within('/study/') ||
    within('/shakespeare/') || periodRoutes.some(within);
  const studyCurrent = within('/guides/') || within('/play/') || href === '/today/' ||
    ['/explore/quotations/', '/explore/characters/', '/explore/themes/', '/explore/techniques/', '/explore/compare/'].includes(href);
  const exploreCurrent = within('/passage-room/') || within('/authors/') || ['/explore/timeline/', '/explore/map/'].includes(href);
  const seasonsCurrent = within('/seasons/');
  const aboutCurrent = href === '/about/';

  const [featured] = library.books;
  const booksFigure = '<figure class="al-panel-figure" data-library-place="0"' + libraryClock + '><a href="' + escapeHtml(featured.href) + '"><img class="is-cover" src="' + escapeHtml(featured.cover) +
    '" alt="" width="180" height="270" loading="lazy" decoding="async"><figcaption><strong>' + escapeHtml(featured.title) + '</strong>' +
    '<span data-library-author>' + escapeHtml(featured.author) + '</span></figcaption></a></figure>';
  const books = '<div class="al-panel-inner">' + booksFigure + '<div>' +
    '<div class="al-panel-head"><h2>Books</h2><a class="al-panel-all" href="/library/">All books</a></div>' +
    '<div class="al-panel-groups">' +
    group('Collections', COLLECTIONS.map(([route, name]) => [route, name, '']), href, true) +
    group('Editions', EDITIONS, href) +
    '</div></div></div>';

  const study = '<div class="al-panel-inner no-figure"><div>' +
    '<div class="al-panel-head"><h2>Study</h2><a class="al-panel-all" href="/guides/">All study guides</a></div>' +
    '<div class="al-panel-groups" style="--al-panel-cols:4">' +
    group('', STUDY.slice(0, 2), href) + group('', STUDY.slice(2, 4), href) + group('', STUDY.slice(4, 6), href) + group('', STUDY.slice(6), href) +
    '</div></div></div>';

  const readingFigure = reading
    ? '<figure class="al-panel-figure is-reading"><a href="' + escapeHtml(reading.passage.href) + '"><img class="is-cover" src="' +
      escapeHtml((reading.book && coverThumb(reading.book.image)) || '') + '" alt="" width="180" height="270" loading="lazy" decoding="async">' +
      '<figcaption><strong>' + escapeHtml(plain(reading.passage.title)) + '</strong>' +
      (reading.book ? escapeHtml(reading.book.title) + ': this week’s close reading' : 'This week’s close reading') + '</figcaption></a></figure>'
    : '';
  const explore = '<div class="al-panel-inner' + (readingFigure ? '' : ' no-figure') + '">' + readingFigure + '<div>' +
    '<div class="al-panel-head"><h2>Explore</h2></div>' +
    '<div class="al-panel-groups">' +
    group('', EXPLORE.slice(0, 2), href) + group('', EXPLORE.slice(2, 4), href) + group('', EXPLORE.slice(4), href) +
    '</div></div></div>';

  const plate = seasonNow && seasonNow.plate;
  const seasonFigure = plate
    ? '<figure class="al-panel-figure"><a href="' + escapeHtml(hrefFor(seasonNow.season)) + '"><img src="' + escapeHtml(plate.files['800'].path) +
      '" alt="" width="' + plate.files['800'].width + '" height="' + plate.files['800'].height + '" loading="lazy" decoding="async">' +
      '<figcaption><strong>' + escapeHtml(seasonNow.season.title) + '</strong>' + escapeHtml(plate.artist + ', ' + plate.date) + '</figcaption></a></figure>'
    : '';
  const seasonal = '<div class="al-panel-inner' + (seasonFigure ? '' : ' no-figure') + '">' + seasonFigure + '<div>' +
    '<div class="al-panel-head"><h2>Seasonal Library</h2><a class="al-panel-all" href="/seasons/">All seasons</a></div>' +
    '<div class="al-panel-groups" style="--al-panel-cols:3">' +
    [0, 3, 6].map(start => group('', seasonsInOrder.slice(start, start + 3).map(season => [hrefFor(season), season.shortTitle || season.title, season.period]), href)).join('') +
    '</div></div></div>';

  const proLink = pro && pro.href
    ? '<li><a href="' + escapeHtml(pro.href) + '"' + (pro.href.startsWith('/') && within(pro.href) ? ' aria-current="page"' : '') + '>' + escapeHtml(pro.name) + '</a></li>'
    : '';

  return '<header class="al-masthead" data-masthead>' +
    '<div class="al-masthead-inner">' +
    '<a class="al-wordmark" href="/" aria-label="Astor Library home"><span class="word">Astor</span> <img class="torch-mark" src="/assets/astor-header-mark.png" alt="" width="30" height="68"> <span class="word">Library</span></a>' +
    '<a class="al-masthead-search" href="/explore/" data-astor-palette>' + searchIcon + '<span>Search</span></a>' +
    '<button class="al-masthead-toggle" type="button" aria-expanded="false" aria-controls="site-navigation" data-masthead-toggle><span class="al-masthead-toggle-mark" aria-hidden="true"></span><span class="al-sr">Menu</span></button>' +
    '<nav class="al-nav" id="site-navigation" aria-label="Main" data-masthead-nav>' +
    '<ul class="al-nav-utility">' +
    '<li><a href="/explore/" data-astor-palette' + (href === '/explore/' ? ' aria-current="page"' : '') + '>' + searchIcon + 'Search</a></li>' +
    proLink +
    '<li><a href="/my-library/"' + (href === '/my-library/' ? ' aria-current="page"' : '') + '>My Library</a></li>' +
    '<li><a href="/account/" data-auth-link' + (within('/account/') ? ' aria-current="page"' : '') + '>Sign in</a></li>' +
    '</ul>' +
    '<ul class="al-nav-main">' +
    menu('books', 'Books', booksCurrent, books) +
    menu('study', 'Study', studyCurrent, study) +
    menu('explore', 'Explore', exploreCurrent, explore) +
    menu('seasons', 'Seasonal Library', seasonsCurrent, seasonal) +
    '<li><a href="/about/"' + (aboutCurrent ? ' aria-current="page"' : '') + '>About</a></li>' +
    '</ul>' +
    '</nav>' +
    '</div></header>';
}

function colophonHtml(pro) {
  const proLink = pro && pro.href ? '<li><a href="' + escapeHtml(pro.href) + '">' + escapeHtml(pro.name) + '</a></li>' : '';
  const list = links => '<ul>' + links.map(([href, name]) => '<li><a href="' + href + '">' + name + '</a></li>').join('') + '</ul>';
  return '<footer class="al-colophon">' +
    '<div class="al-colophon-inner">' +
    '<p class="al-colophon-mark"><a href="/" aria-label="Astor Library home"><span class="astor-device" aria-hidden="true"></span></a></p>' +
    '<nav class="al-colophon-groups" aria-label="Site contents">' +
    '<div class="al-colophon-group"><h2>Books</h2>' + list([['/library/', 'All books'], ['/shakespeare/', 'Shakespeare'], ['/hardbacks/', 'Hardbacks'], ['/study/', 'Study Editions'], ['/classic-literature/', 'Collections']]) + '</div>' +
    '<div class="al-colophon-group"><h2>Study</h2>' + list([['/guides/', 'Study guides'], ['/play/', 'Revision'], ['/today/', 'Today’s questions'], ['/explore/quotations/', 'Quotations'], ['/explore/techniques/', 'Literary terms']]).replace('</ul>', proLink + '</ul>') + '</div>' +
    '<div class="al-colophon-group"><h2>Explore</h2>' + list([['/passage-room/', 'Close readings'], ['/authors/', 'Writers'], ['/explore/timeline/', 'Timeline'], ['/explore/map/', 'Map of settings'], ['/seasons/', 'Seasonal Library']]) + '</div>' +
    '<div class="al-colophon-group"><h2>Astor Library</h2>' + list([['/about/', 'About'], ['/my-library/', 'My Library'], ['/picture-credits/', 'Picture credits'], ['/privacy/', 'Privacy'], ['https://ko-fi.com/astorlibrary', 'Support Astor Library']]) + '</div>' +
    '</nav>' +
    '<div class="al-colophon-foot"><p>Corrections and questions to <a href="mailto:support@astorlibrary.com">support@astorlibrary.com</a></p>' +
    '<button class="astor-theme-toggle" type="button" data-theme-toggle aria-pressed="false"><span class="astor-theme-switch" aria-hidden="true"></span>Dark mode</button></div>' +
    '</div></footer>';
}

module.exports = { mastheadHtml, colophonHtml };
