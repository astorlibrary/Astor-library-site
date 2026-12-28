// The browsing pages in the current design: the catalogue, its collections,
// the Shakespeare shelves, Hardbacks, Study Editions, Writers and Classic
// literature.
//
// Each opens on a band: in its collection's cover colour where it has one
// (assets/edition-colours.json, read from the book chosen for the collection
// in homepage-sections.js), otherwise the house navy. The band holds the
// title, the number of books and a few of the covers; the books follow as a
// grid of covers. The markup the scripts and checks rely on (#catalog-search,
// .catalog-card, .collection-entry and the rest) is kept, and only moved.

const fs = require('fs');
const path = require('path');
const { COLLECTIONS } = require('./homepage-sections');

const root = path.join(__dirname, '..');
const colours = JSON.parse(fs.readFileSync(path.join(root, 'assets', 'edition-colours.json'), 'utf8'));
const accents = JSON.parse(fs.readFileSync(path.join(root, 'assets', 'book-accents.json'), 'utf8'));

const PAGES = {
  '/library/': 'catalogue',
  '/study/': 'study',
  '/hardbacks/': 'hardbacks',
  '/authors/': 'authors',
  '/classic-literature/': 'classic',
  '/passage-room/': 'passages'
};

const ALL_BOOKS = ['/library/', 'All books'];
const CRUMBS = {
  '/hardbacks/': [ALL_BOOKS],
  '/shakespeare/apocrypha/': [ALL_BOOKS, ['/shakespeare/', 'Shakespeare']],
  '/shakespeare/expanded-scholarly-editions/': [ALL_BOOKS, ['/shakespeare/', 'Shakespeare']]
};

// Two decks written for the old showcase pages, said more shortly in the
// band. The pages' meta descriptions are unchanged.
const DECKS = {
  '/classic-literature/': 'Every Astor edition, arranged by period, from Homer to Orwell.',
  '/shakespeare/apocrypha/': 'Plays once attributed to Shakespeare, numbered as a series of volumes.',
  '/shakespeare/expanded-scholarly-editions/': 'Editions with longer introductions, textual discussion, criticism and stage history. Each links to the standard edition of the same play.'
};

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const count = (n, one, many) => (n <= 10 ? WORDS[n] : String(n)) + ' ' + (n === 1 ? one : many);

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// The colour of a collection's band, and the ink that reads on it: white on
// the dark grounds, the house ink on the light ones. A cover printed on a
// near-white paper (the Shakespeare plays) gives its band the colour of its
// lettering instead.
function swatch(slug) {
  let ground = colours[slug] && colours[slug].ground;
  if (!/^#[0-9a-f]{6}$/i.test(ground || '')) return '';
  if (luminance(ground) > 0.6 && /^#[0-9a-f]{6}$/i.test(accents[slug] || '')) ground = accents[slug];
  const light = 1.05 / (luminance(ground) + 0.05) < 4.5;
  return ' data-ground="' + (light ? 'light' : 'dark') + '" style="--swatch:' + ground + '"';
}

const slugOf = href => (String(href).match(/^\/books\/([^/]+)\//) || [])[1] || '';

function crumbsHtml(trail, current) {
  return '<nav class="book-breadcrumb" aria-label="Breadcrumb">' +
    trail.map(([href, name]) => '<a href="' + href + '">' + escapeHtml(name) + '</a><span aria-hidden="true">/</span>').join('') +
    '<span aria-current="page">' + current + '</span></nav>';
}

// Four covers from the page's own entries, the collection's chosen book
// first. They repeat covers shown below, so they are hidden from assistive
// technology and carry no alt text.
function bandCovers(main, firstSlug, entryCover, fewest = 8, most = 4) {
  const pattern = new RegExp('<a class="' + entryCover + '" href="([^"]+)"[^>]*>(<img\\b[^>]*>)', 'g');
  const found = [...main.matchAll(pattern)].map(match => ({ slug: slugOf(match[1].replace(/#.*$/, '')), img: match[2] }));
  // A shelf of a few books shows them all just below; the band stays plain.
  if (found.length < fewest) return '';
  const first = Math.max(0, found.findIndex(item => item.slug === firstSlug));
  const lead = found.splice(first, 1);
  // The others are taken from across the shelf, not its first few, which on
  // the Shakespeare page are the two parts of Henry IV and the two together.
  const step = found.length / (most - 1);
  const others = found.length <= most - 1 ? found : [...Array(most - 1).keys()].map(i => found[Math.floor(i * step + step / 2)]);
  const covers = lead.concat(others).map(item => item.img
    .replace(/\s(?:alt|loading|fetchpriority|decoding|srcset|sizes)="[^"]*"/g, '')
    .replace('<img', '<img alt=""'));
  return '<div class="al-hub-covers" aria-hidden="true">' + covers.map(img => '<span class="al-hub-cover">' + img + '</span>').join('') + '</div>';
}

function hubKind(href, discovery) {
  if (PAGES[href]) return PAGES[href];
  if (/^\/authors\/[^/]+\/$/.test(href)) return 'author';
  return (discovery.collections || []).some(item => item.href === href) ? 'collection' : '';
}

function useHubDesign(html, href, discovery) {
  const kind = hubKind(href, discovery);
  if (!kind) return html;
  const open = html.match(/<main\b[^>]*>/);
  if (!open || /data-design=/.test(open[0])) return html;
  const start = open.index + open[0].length;
  const end = html.indexOf('</main>', start);
  if (end < 0) return html;
  let main = html.slice(start, end);

  // The page's own breadcrumb, if it has one, moves into the band.
  let crumbs = '';
  main = main.replace(/^\s*<nav class="book-breadcrumb[^"]*"[\s\S]*?<\/nav>\s*/, whole => { crumbs = whole.trim(); return ''; });

  const intro = main.match(/<(section|header)\b[^>]*\bclass="(?:page-intro|catalog-hero|editorial-intro)\b[^"]*"[^>]*>[\s\S]*?<\/\1>/);
  if (!intro) return html;
  const title = (intro[0].match(/<h1>([\s\S]*?)<\/h1>/) || [])[1] || '';
  const deck = DECKS[href] || (intro[0].match(/<p class="(?:deck|editorial-lede)">([\s\S]*?)<\/p>/) || [])[1] || '';
  const titleText = title.replace(/<span class="collection-series-colon">:<\/span>/, '').replace(/<[^>]+>/g, '').trim();

  if (!crumbs) {
    const trail = CRUMBS[href] || (kind === 'collection' ? [ALL_BOOKS] : null);
    if (trail) crumbs = crumbsHtml(trail, titleText);
  } else {
    // "Home / Shakespeare / Scholarly Editions" reads from the catalogue.
    crumbs = crumbs.replace(/<a href="\/">Home<\/a>/, '<a href="/library/">All books</a>');
  }

  const collection = COLLECTIONS.find(([route]) => route === href);
  const entryCover = kind === 'hardbacks' || kind === 'author' ? 'hub-book-cover' : 'collection-entry-cover';
  const firstEntry = (main.match(new RegExp('<a class="' + entryCover + '" href="([^"]+)"')) || [])[1] || '';
  // A writer's page takes the colour of the first of their books.
  const chosen = collection ? collection[2] : (kind === 'collection' || kind === 'author') ? slugOf(firstEntry) : '';
  const ground = chosen ? swatch(chosen) : '';

  let number = '';
  if (kind === 'collection') {
    const books = (main.match(/<article class="[^"]*\bcollection-entry\b/g) || []).length;
    // The Shakespeare page lists the standard editions; the scholarly editions
    // and the Apocrypha, counted with them in the catalogue, have their own.
    if (books) number = href === '/shakespeare/' ? count(books, 'standard edition', 'standard editions') : count(books, 'book', 'books');
  } else if (kind === 'hardbacks' || kind === 'author') {
    number = count((main.match(/<article class="hub-book\b/g) || []).length, 'book', 'books');
  } else if (kind === 'study') {
    number = count((main.match(/<a class="study-card\b/g) || []).length, 'edition', 'editions');
  } else if (kind === 'passages') {
    number = count((main.match(/<a class="passage-card\b/g) || []).length, 'close reading', 'close readings');
  } else if (kind === 'authors') {
    number = count((main.match(/<article class="author-directory-card\b/g) || []).length, 'writer', 'writers');
  }

  const covers = kind === 'author'
    ? bandCovers(main, chosen, entryCover, 1, 3)
    : (kind === 'collection' || kind === 'hardbacks') ? bandCovers(main, chosen, entryCover) : '';
  const tag = intro[1];
  const introClass = (intro[0].match(/class="([^"]*)"/) || [])[1] || '';
  let band = '<' + tag + ' class="' + introClass + ' al-hub-head' + (covers ? ' has-covers' : '') + '"' + ground + '>' +
    '<div class="al-hub-head-inner"><div class="al-hub-head-text">' + crumbs +
    '<h1>' + title + '</h1>' +
    (deck ? '<p class="al-hub-deck">' + deck + '</p>' : '') +
    (number ? '<p class="al-hub-count">' + number + '</p>' : '') +
    '</div>' + covers + '</div>';

  // The catalogue's search and filters sit in its band.
  if (kind === 'catalogue') {
    const tools = main.match(/<section class="catalog-tools"[\s\S]*?<\/section>\s*/);
    if (tools) {
      main = main.replace(tools[0], '');
      band += tools[0].trim();
    }
  }
  band += '</' + tag + '>';
  main = main.replace(intro[0], band);

  // Classic literature lists the collections: each in its colour.
  if (kind === 'classic') {
    main = main.replace(/<article class="hub-entry hub-entry-plain"><div><h3><a href="([^"]+)">/g, (whole, route) => {
      const item = COLLECTIONS.find(([itemHref]) => itemHref === route);
      return '<article class="hub-entry hub-entry-plain"' + (item ? swatch(item[2]) : '') + '><div><h3><a href="' + route + '">';
    });
  }

  const classes = ' al-hub al-hub-' + kind;
  const newOpen = /\bclass="/.test(open[0])
    ? open[0].replace(/\bclass="([^"]*)"/, (whole, value) => 'class="' + value + classes + '"').replace(/>$/, ' data-design="library">')
    : open[0].replace(/>$/, ' class="' + classes.trim() + '" data-design="library">');
  return html.slice(0, open.index) + newOpen + main + html.slice(end);
}

module.exports = { useHubDesign };
