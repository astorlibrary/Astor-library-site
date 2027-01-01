const fs = require('fs');
const path = require('path');
const authorProfileData = require('./author-profiles');
const { metadata: pageMetadata } = require('./seo-validation');
const { hardbacks } = require('./format-release-data');
const { bookEditionSchemas, paperbackEditionSchema } = require('./book-edition-schema');
const septemberCatalogue = require('./september-catalogue-data.json');
const conciseCatalogue = require('./concise-catalogue-data.json');
const octoberCatalogue = require('./october-catalogue-data.json');
const decemberCatalogue = require('./december-catalogue-data.json');
const { seasons, booksFor, hrefFor } = require('./seasonal-helpers');
const { loadBooks } = require('./book-data');
const { accentFor, motifSvg, motifSvgByName, motifName, identityFor } = require('./book-motifs');
const { restructureBookPage, plateAttributes, ASTOR_PRO } = require('./book-page');
const { plainHubPage } = require('./hub-pages');
const { useHubDesign } = require('./hub-design');
const { usePassageDesign } = require('./passage-design');
const { passageRoutes } = require('./passage-routes');
const { openingSentences, searchDescription } = require('./text-excerpt');
const { astorHomeCalendar } = require('./home-calendar-rules');
const { astorHomeFeature } = require('./home-feature-rules');
const { leadingSeason, withLeader } = require('./season-order');
const { mastheadHtml, colophonHtml } = require('./masthead');

const root = process.cwd();
const seasonalStylesVersion = require('crypto').createHash('sha256').update(fs.readFileSync(path.join(root, 'assets/seasons.css'))).digest('hex').slice(0, 10);
// Every other stylesheet and shared script is stamped with a hash of its own
// contents. A reader holding an hour-old stylesheet with a fresh script is how
// the map came to have no height at all on a phone; a changed file now arrives
// under a new address and cannot be served from a stale cache.
const assetVersions = new Map();
function versionOf(assetPath) {
  if (!assetVersions.has(assetPath)) {
    const file = path.join(root, assetPath.replace(/^\//, ''));
    const hash = fs.existsSync(file)
      ? require('crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 10)
      : '';
    assetVersions.set(assetPath, hash);
  }
  return assetVersions.get(assetPath);
}

// Decorative plates for the collection and publisher openings. The register of
// collection records, artists and permissions is in docs/frontispieces.md.
const FRONTISPIECES = new Map([
  ['/ancient-epic/', 'ancient-epic'],
  ['/renaissance-early-modern/', 'renaissance-early-modern'],
  ['/restoration-enlightenment/', 'restoration-enlightenment'],
  ['/russian/', 'russian'],
  ['/american/', 'american'],
  ['/romantic-regency/', 'romantic-regency'],
  ['/victorian/', 'victorian'],
  ['/modern/', 'modern'],
  ['/shakespeare/', 'hamlet'],
  ['/shakespeare/expanded-scholarly-editions/', 'midsummer'],
  ['/study/', 'printing'],
  ['/about/', 'astor-interior']
]);

const VERSIONED_ASSETS = [
  '/assets/styles.css', '/assets/astor-study.css', '/assets/home.css', '/assets/seasons.css',
  '/assets/account.css', '/assets/site.js', '/assets/catalogue.js', '/assets/seasonal-theme.css',
  '/assets/theme.css', '/assets/editorial.css', '/assets/house.css', '/assets/library.css',
  '/assets/library-app.css', '/assets/study-design.css', '/assets/pro.css'
];

function versionAssets(html) {
  for (const asset of VERSIONED_ASSETS) {
    const version = versionOf(asset);
    if (!version) continue;
    const escaped = asset.replace(/[/.]/g, character => '\\' + character);
    html = html.replace(new RegExp('((?:href|src)=["\'])' + escaped + '(?:\\?[^"\']*)?(["\'])', 'g'), '$1' + asset + '?v=' + version + '$2');
  }
  return html;
}

const navigationVersion = require('crypto').createHash('sha256')
  .update(fs.readFileSync(path.join(root, 'assets/navigation.css')))
  .update(fs.readFileSync(path.join(root, 'assets/astor/palette.mjs')))
  .digest('hex').slice(0, 10);
const { copyProApp, useProApp, useProLaunch, hideProPage } = require('./build-pro');
const { writeTermsPdf } = require('./pro-terms-pdf');
const outDir = path.join(root, 'dist');
const SITE_URL = 'https://astorlibrary.com';
const discoveryFile = path.join(root, 'assets', 'content-index.json');
const discovery = fs.existsSync(discoveryFile)
  ? JSON.parse(fs.readFileSync(discoveryFile, 'utf8'))
  : { books: [] };
// One structured record per title drives the study toolkit injected below.
const studyData = new Map(loadBooks().map(book => [book.slug, book]));
// A record can name other book pages that present the same text; those pages
// carry the same toolkit, addressed to themselves.
const studyEditions = new Map();
for (const book of studyData.values()) {
  for (const edition of book.editions || []) studyEditions.set(edition, book);
}

const thumbnailMapFile = path.join(root, 'assets', 'book-thumbnails.json');
const bookThumbnails = fs.existsSync(thumbnailMapFile)
  ? JSON.parse(fs.readFileSync(thumbnailMapFile, 'utf8'))
  : {};

// Social previews, JSON-LD and the image sitemap should advertise the optimised
// catalogue thumbnails, never the multi-megabyte original uploads.
function optimisedImage(imagePath) {
  if (!imagePath) return imagePath;
  return bookThumbnails[imagePath] || imagePath;
}

const excluded = new Set([
  '.agents',
  // The retired slide guides are kept for the record but never published.
  'archive',
  '.git',
  '.github',
  '.gitignore',
  '.wrangler',
  '.dev.vars.example',
  'dist',
  'node_modules',
  'scripts',
  'tests',
  'supabase',
  'worker',
  'docs',
  'README.md',
  'EDITORIAL_GUIDE.md',
  'AUTH_SETUP.md',
  'package.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'wrangler.toml',
  '.DS_Store'
]);

function addImageHints(tag) {
  let result = tag;
  if (!/\bloading=/.test(result)) result = result.replace('<img', '<img loading="lazy"');
  if (!/\bdecoding=/.test(result)) result = result.replace('<img', '<img decoding="async"');
  return result;
}

function promoteFirstMainImage(html) {
  const mainStart = html.search(/<main\b/i);
  if (mainStart === -1) return html;
  const beforeMain = html.slice(0, mainStart);
  // Images marked data-no-priority (large sample spreads) must not become the
  // page's highest-priority fetch; promote the first ordinary image instead.
  let promoted = false;
  const mainAndAfter = html.slice(mainStart).replace(/<img\b[^>]*>/gi, function (tag) {
    if (promoted || /\bdata-no-priority\b/i.test(tag)) return tag;
    promoted = true;
    let result = tag.replace(/\bloading="lazy"/i, 'loading="eager"');
    if (!/\bloading=/i.test(result)) result = result.replace('<img', '<img loading="eager"');
    if (!/\bfetchpriority=/i.test(result)) result = result.replace('<img', '<img fetchpriority="high"');
    return result;
  });
  return beforeMain + mainAndAfter;
}

// The widths covers in lists are actually shown at, on a phone and wider,
// measured across the site. Without them a phone took the 640px file for a
// 72px cover (sizes was the declared width, or there was no srcset at all).
const LIST_COVER_SIZES = {
  'catalog-cover': '(max-width: 560px) 30vw, 200px',
  'collection-entry-cover': '(max-width: 560px) 31vw, 260px',
  'hub-book-cover': '(max-width: 560px) 31vw, 260px',
  'al-hub-cover': '(max-width: 1100px) 120px, 150px',
  'guides-set-cover': '(max-width: 560px) 40vw, 180px',
  'explore-card-image': '64px',
  'context-image-cover': '52px',
  'resource-thumb': '52px',
  'hub-entry-covers': '(max-width: 560px) 64px, 96px',
  'book-format-cover': '48px'
};

function listCoverSizes(tag, wrapper) {
  const own = tag.match(/\bclass="([^"]*)"/i)?.[1] || '';
  for (const name of (own + ' ' + wrapper).split(/\s+/)) {
    if (LIST_COVER_SIZES[name]) return LIST_COVER_SIZES[name];
  }
  return '';
}

function useBookThumbnail(tag, sourceFile, wrapper = '') {
  const source = tag.match(/\bsrc="([^"]+)"/i)?.[1];
  if (!source || /^(?:[a-z]+:|\/\/)/i.test(source)) return tag;
  const pageDirectory = path.posix.dirname(pageHref(sourceFile));
  const resolvedSource = source.startsWith('/')
    ? source
    : path.posix.resolve(pageDirectory, source);
  const alreadyThumbnail = resolvedSource.startsWith('/assets/book-thumbs/') && !/-360\.jpg$/.test(resolvedSource);
  const thumbnail = bookThumbnails[resolvedSource] || (alreadyThumbnail ? resolvedSource : '');
  if (!thumbnail) return tag;
  let result = tag.replace(/\bsrc="[^"]+"/i, 'src="' + thumbnail + '"');
  // Lazy images with a declared width also get the 320px variant so small
  // cells stop downloading the 640px file. The sizes value is the declared width,
  // never "auto": browsers lay an auto-sized lazy image out at the wrong shape
  // until it decodes, which showed as squashed covers. Undeclared widths keep
  // the plain 720px source.
  const smallThumbnail = thumbnail.replace(/\.jpg$/, '-360.jpg');
  const listSizes = listCoverSizes(result, wrapper);
  if (listSizes && thumbnail.startsWith('/assets/book-thumbs/') && fs.existsSync(path.join(root, smallThumbnail.replace(/^\//, '')))) {
    return result.replace(/\s(?:srcset|sizes)="[^"]*"/gi, '')
      .replace('<img', '<img srcset="' + smallThumbnail + ' 320w, ' + thumbnail + ' 640w" sizes="' + listSizes + '"');
  }
  const declaredWidth = result.match(/\bwidth="(\d+)"/i)?.[1];
  if (declaredWidth && /\bloading="lazy"/i.test(result) && !/\bsrcset=/i.test(result) &&
      thumbnail.startsWith('/assets/book-thumbs/') &&
      fs.existsSync(path.join(root, smallThumbnail.replace(/^\//, '')))) {
    result = result.replace('<img', '<img srcset="' + smallThumbnail + ' 320w, ' + thumbnail + ' 640w" sizes="' + declaredWidth + 'px"');
  }
  return result;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeEntities(value) {
  const named = {
    amp: '&', apos: "'", copy: '©', eacute: 'é', euml: 'ë', gt: '>', hellip: '…', laquo: '«',
    ldquo: '“', lsquo: '‘', lt: '<', mdash: '—', ndash: '–', nbsp: ' ', quot: '"', raquo: '»',
    rdquo: '”', rsquo: '’'
  };
  return String(value)
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&([a-z]+);/gi, (entity, name) => named[name.toLowerCase()] || entity);
}

function plainText(value) {
  return decodeEntities(String(value).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/\s+([:;,.!?])/g, '$1').trim());
}

function pageHref(source) {
  const relative = path.relative(root, source).split(path.sep).join('/');
  if (relative === 'index.html') return '/';
  if (relative.endsWith('/index.html')) return '/' + relative.slice(0, -'index.html'.length);
  return '/' + relative;
}

function absoluteUrl(value) {
  const href = String(value || '/');
  if (/^https?:\/\//i.test(href)) return href;
  return SITE_URL + (href.startsWith('/') ? href : '/' + href);
}

function bookContext(source) {
  const relative = path.relative(root, source).split(path.sep).join('/');
  if (!relative.startsWith('books/') || !relative.endsWith('/index.html')) return null;

  const href = '/' + path.posix.dirname(relative) + '/';
  const book = discovery.books.find(item => item.href === href);
  if (!book) return null;
  const collection = discovery.collections?.find(item => item.title === book.collection);
  return { book, collection };
}

function authorContext(source) {
  const href = pageHref(source);
  if (!href.startsWith('/authors/') || href === '/authors/') return null;
  const author = discovery.authors?.find(item => item.href === href);
  return author || null;
}

function passageContext(source) {
  const href = pageHref(source);
  if (!href.startsWith('/passage-room/') || href === '/passage-room/') return null;
  return discovery.passages?.find(item => item.href === href) || null;
}

// A close reading ends with where to go next: its lines in the key
// quotations, its scene, the study guide, Revise and the editions.
function addPassageRoutes(html, source) {
  const passage = passageContext(source);
  if (!passage) return html;
  const related = passage.relatedBooks || [];
  const book = related.map(href => studyData.get(href.split('/')[2]) || studyEditions.get(href.split('/')[2])).find(Boolean) || null;
  return passageRoutes(html, { book, bookHref: related[0] || '', discovery });
}

function studyContext(source) {
  const href = pageHref(source);
  if (!href.startsWith('/study/') || href === '/study/') return null;
  return discovery.studyEditions?.find(item => item.href === href) || null;
}

function addBookStructuredData(html, source) {
  const context = bookContext(source);
  if (!context) return html;
  const { book, collection } = context;
  if (!book) return html;
  const pairedFormats = hardbacks.find(edition => edition.href === book.href);
  const suppliedPaperback = [...septemberCatalogue, ...conciseCatalogue, ...octoberCatalogue, ...decemberCatalogue].find(edition => edition.href === book.href && edition.format === 'paperback');
  const editionImageUrl = filename => absoluteUrl(optimisedImage('/' + encodeURIComponent(filename).replace(/'/g, '%27')));
  const bookAuthors = authorProfileData.authorNamesForBook(book).map(name => ({
    '@type': name === 'Astor Library' ? 'Organization' : 'Person',
    name,
    url: absoluteUrl(discovery.authors?.find(author => author.title === name)?.href || book.authorHref || '/authors/')
  }));

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: book.title + ' | Astor Library',
    description: book.description,
    url: absoluteUrl(book.href),
    inLanguage: 'en-GB',
    publisher: {
      '@type': 'Organization',
      '@id': SITE_URL + '/#organization',
      name: 'Astor Library',
      url: SITE_URL + '/'
    },
    author: {
      '@type': 'Organization',
      '@id': SITE_URL + '/#organization',
      name: 'Astor Library',
      url: SITE_URL + '/'
    },
    publishingPrinciples: absoluteUrl('/about/'),
    isPartOf: {
      '@type': 'CollectionPage',
      name: book.collection,
      url: absoluteUrl(collection?.href || '/library/')
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'All books', item: absoluteUrl('/library/') },
        { '@type': 'ListItem', position: 2, name: book.collection, item: absoluteUrl(collection?.href || '/library/') },
        { '@type': 'ListItem', position: 3, name: book.title, item: absoluteUrl(book.href) }
      ]
    },
    about: {
      '@type': 'Book',
      name: book.title,
      url: absoluteUrl(book.href),
      image: absoluteUrl(optimisedImage(book.image)),
      genre: (book.subjects || []).map(subject => subject.title),
      author: bookAuthors.length === 1 ? bookAuthors[0] : bookAuthors,
      ...(pairedFormats ? {
        workExample: bookEditionSchemas(pairedFormats, absoluteUrl(book.href), editionImageUrl)
      } : suppliedPaperback ? {
        workExample: [paperbackEditionSchema(suppliedPaperback, absoluteUrl(book.href), editionImageUrl)]
      } : {})
    }
  };

  const canonical = html.includes('rel="canonical"') ? '' : '<link rel="canonical" href="' + absoluteUrl(book.href) + '">';
  const json = JSON.stringify(schema).replace(/</g, '\\u003c');
  const structuredData = html.includes('data-astor-book-schema')
    ? ''
    : '<script type="application/ld+json" data-astor-book-schema>' + json + '</script>';
  return html.replace('</head>', canonical + structuredData + '</head>');
}

function addAuthorStructuredData(html, source) {
  const author = authorContext(source);
  if (!author || html.includes('data-astor-author-schema')) return html;
  const profile = authorProfileData.find(item => item.name === author.title);
  const dates = profile || {};
  const description = plainText(html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]+)"/i)?.[1] || author.description);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: author.title + ' | Astor Library',
    description,
    url: absoluteUrl(author.href),
    inLanguage: 'en-GB',
    isPartOf: { '@type': 'CollectionPage', name: 'Writers in Astor Library', url: absoluteUrl('/authors/') },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Writers', item: absoluteUrl('/authors/') },
        { '@type': 'ListItem', position: 2, name: author.title, item: absoluteUrl(author.href) }
      ]
    },
    mainEntity: {
      '@type': 'Person',
      '@id': absoluteUrl(author.href) + '#person',
      name: author.title,
      url: absoluteUrl(author.href),
      birthDate: dates.birthDate,
      deathDate: dates.deathDate,
      mainEntityOfPage: absoluteUrl(author.href),
      subjectOf: author.books.map(book => ({ '@type': 'Book', name: book.title, url: absoluteUrl(book.href), image: absoluteUrl(optimisedImage(book.image)) }))
    },
    publisher: { '@type': 'Organization', '@id': SITE_URL + '/#organization', name: 'Astor Library', url: SITE_URL + '/' }
  };
  const json = JSON.stringify(schema).replace(/</g, '\\u003c');
  return html.replace('</head>', '<script type="application/ld+json" data-astor-author-schema>' + json + '</script></head>');
}

function addStudyStructuredData(html, source) {
  const study = studyContext(source);
  if (!study || html.includes('data-astor-study-schema')) return html;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: study.title + ' Study Edition',
    description: study.description,
    url: absoluteUrl(study.href),
    sameAs: study.externalUrl || undefined,
    image: study.image ? absoluteUrl(optimisedImage(study.image)) : undefined,
    inLanguage: 'en-GB',
    learningResourceType: 'Study edition',
    educationalUse: ['Reading', 'Study', 'Teaching', 'Exam preparation'],
    creator: { '@type': 'Organization', '@id': SITE_URL + '/#organization', name: 'Astor Library', url: SITE_URL + '/' },
    publisher: { '@type': 'Organization', '@id': SITE_URL + '/#organization', name: 'Astor Library', url: SITE_URL + '/' },
    publishingPrinciples: absoluteUrl('/about/'),
    isPartOf: { '@type': 'CollectionPage', name: 'Astor Library Study Editions', url: absoluteUrl('/study/') },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Study editions', item: absoluteUrl('/study/') },
        { '@type': 'ListItem', position: 2, name: study.title, item: absoluteUrl(study.href) }
      ]
    }
  };
  const canonical = html.includes('rel="canonical"') ? '' : '<link rel="canonical" href="' + absoluteUrl(study.href) + '">';
  const json = JSON.stringify(schema).replace(/</g, '\\u003c');
  return html.replace('</head>', canonical + '<script type="application/ld+json" data-astor-study-schema>' + json + '</script></head>');
}

function addCollectionStructuredData(html, source) {
  const href = pageHref(source);
  if (html.includes('data-astor-collection-schema')) return html;

  const collection = discovery.collections?.find(item => item.href === href);
  let items = [];
  let kind = '';
  const pageLinks = () => {
    const seen = new Set();
    return [...html.matchAll(/<a\b[^>]*href="(\/[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)]
      .map(match => ({ href: match[1], title: plainText(match[2]) }))
      .filter(item => item.href !== href && item.title && !seen.has(item.href) && seen.add(item.href));
  };

  if (href === '/library/' || href === '/classic-literature/') {
    items = discovery.books || [];
    kind = 'Classic literature books';
  } else if (href === '/seasons/') {
    items = discovery.seasons || [];
    kind = 'Seasonal reading';
  } else if (href === '/authors/') {
    items = discovery.authors || [];
    kind = 'Classic authors and writers';
  } else if (collection) {
    items = collection.relatedBooks?.length
      ? collection.relatedBooks.map(href => (discovery.books || []).find(book => book.href === href)).filter(Boolean)
      : (discovery.books || []).filter(book => book.collection === collection.title);
    kind = collection.title + ' books';
  } else if (href === '/study/') {
    items = discovery.studyEditions || [];
    kind = 'Literature study editions';
  } else if (href === '/passage-room/') {
    items = discovery.passages || [];
    kind = 'Close readings of classic literature';
  } else if (href === '/explore/') {
    items = [
      ...(discovery.books || []),
      ...(discovery.studyEditions || []),
      ...(discovery.authors || []),
      ...(discovery.passages || []),
      ...(discovery.seasons || [])
    ];
    kind = 'Search the Astor Library catalogue';
  } else {
    return html;
  }

  const title = plainText(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || kind);
  const description = plainText(html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]+)"/i)?.[1] || kind);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    url: absoluteUrl(href),
    inLanguage: 'en-GB',
    isPartOf: { '@type': 'WebSite', '@id': SITE_URL + '/#website', name: 'Astor Library', url: SITE_URL + '/' },
    publisher: { '@type': 'Organization', '@id': SITE_URL + '/#organization', name: 'Astor Library', url: SITE_URL + '/' },
    author: { '@type': 'Organization', '@id': SITE_URL + '/#organization', name: 'Astor Library', url: SITE_URL + '/' },
    publishingPrinciples: absoluteUrl('/about/'),
    mainEntity: {
      '@type': 'ItemList',
      name: kind,
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.title,
        url: absoluteUrl(item.href)
      }))
    }
  };
  const json = JSON.stringify(schema).replace(/</g, '\\u003c');
  return html.replace('</head>', '<script type="application/ld+json" data-astor-collection-schema>' + json + '</script></head>');
}

function addPassageStructuredData(html, source) {
  const passage = passageContext(source);
  if (!passage || html.includes('data-astor-passage-schema')) return html;
  const relatedBook = discovery.books?.find(book => passage.relatedBooks?.includes(book.href));
  const title = plainText(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || passage.title);
  const description = plainText(html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]+)"/i)?.[1] || passage.description);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    url: absoluteUrl(passage.href),
    mainEntityOfPage: absoluteUrl(passage.href),
    inLanguage: 'en-GB',
    educationalUse: ['Reading', 'Study', 'Teaching'],
    learningResourceType: 'Close reading',
    image: absoluteUrl(optimisedImage(passage.image)),
    author: { '@type': 'Organization', '@id': SITE_URL + '/#organization', name: 'Astor Library', url: SITE_URL + '/' },
    publisher: { '@type': 'Organization', '@id': SITE_URL + '/#organization', name: 'Astor Library', url: SITE_URL + '/', logo: { '@type': 'ImageObject', url: absoluteUrl('/icon-512.png') } },
    publishingPrinciples: absoluteUrl('/about/'),
    about: relatedBook ? { '@type': 'Book', name: relatedBook.title, url: absoluteUrl(relatedBook.href), author: { '@type': 'Person', name: relatedBook.author } } : undefined,
    isPartOf: { '@type': 'CollectionPage', name: 'Close readings', url: absoluteUrl('/passage-room/') },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Close readings', item: absoluteUrl('/passage-room/') },
        ...(relatedBook ? [{ '@type': 'ListItem', position: 2, name: relatedBook.title, item: absoluteUrl(relatedBook.href) }] : []),
        { '@type': 'ListItem', position: relatedBook ? 3 : 2, name: passage.title, item: absoluteUrl(passage.href) }
      ]
    }
  };
  const json = JSON.stringify(schema).replace(/</g, '\\u003c');
  return html.replace('</head>', '<script type="application/ld+json" data-astor-passage-schema>' + json + '</script></head>');
}

// Every close reading carries its book's cover in the hero, so the page
// announces which edition it belongs to before the passage is read.
function addPassageHeroCover(html, source) {
  const passage = passageContext(source);
  if (!passage || !passage.image || html.includes('class="passage-hero-cover"')) return html;
  const relatedBook = discovery.books?.find(book => passage.relatedBooks?.includes(book.href));
  const cover = optimisedImage(passage.image);
  const alt = escapeHtml(passage.imageAlt || (relatedBook ? relatedBook.title + ' cover' : 'Book cover'));
  const figure = '<a class="passage-hero-cover" href="' + (relatedBook ? relatedBook.href : '/passage-room/') + '"><img src="' + cover + '" alt="' + alt + '" width="180" height="270"></a>';
  return html.replace(/(<section class="passage-reading-hero">[\s\S]*?<aside>)/, '$1' + figure);
}

// Each reading's room is the paper treatment set on its own page; the hub is
// shelved the same way, so the related strip below a reading offers the
// nearest neighbours by author first and then by form.
const PASSAGE_FORMS = [
  ['paper-script', 'playhouse', 'Playscript'],
  ['paper-verse', 'verse', 'Verse'],
  ['paper-journal', 'manuscripts', 'Manuscript'],
  ['paper-opening', 'openings', 'Opening'],
  ['paper-closing', 'endings', 'Ending'],
  ['paper-aphorism', 'prose', 'Aphorisms']
];
function passageForm(html) {
  const classes = (html.match(/<div class="passage-paper([^"]*)"/) || [, ''])[1].split(/\s+/);
  for (const [cls, room, label] of PASSAGE_FORMS) if (classes.includes(cls)) return { room, label };
  return { room: 'prose', label: 'Prose' };
}
const passageRooms = new Map();
for (const passage of discovery.passages || []) {
  const file = path.join(root, passage.href.slice(1), 'index.html');
  if (!fs.existsSync(file)) continue;
  const book = discovery.books?.find(item => passage.relatedBooks?.includes(item.href));
  passageRooms.set(passage.href, { ...passageForm(fs.readFileSync(file, 'utf8')), author: book?.author || '', bookTitle: book?.title || '' });
}
function addPassageRelated(html, source) {
  const passage = passageContext(source);
  if (!passage || html.includes('class="passage-related"')) return html;
  const self = passageRooms.get(passage.href);
  if (!self) return html;
  const others = (discovery.passages || []).filter(item => item.href !== passage.href && passageRooms.has(item.href));
  const byAuthor = others.filter(item => self.author && passageRooms.get(item.href).author === self.author);
  const byRoom = others.filter(item => passageRooms.get(item.href).room === self.room && !byAuthor.includes(item));
  const picks = byAuthor.concat(byRoom).slice(0, 3);
  if (picks.length < 3) picks.push(...others.filter(item => !picks.includes(item)).slice(0, 3 - picks.length));
  const heading = byAuthor.length >= 2 ? 'More from ' + escapeHtml(self.author.split(' ').slice(-1)[0]) + '.' : 'More ' + { playhouse: 'passages from plays', verse: 'poems', manuscripts: 'letters, journals and documents', openings: 'openings', endings: 'endings', prose: 'passages of prose' }[self.room];
  const cards = picks.map(item => {
    const info = passageRooms.get(item.href);
    return '<a href="' + item.href + '"><small>' + escapeHtml(info.label) + '</small><strong>' + item.title + '</strong><em>' + escapeHtml(info.bookTitle) + '</em></a>';
  }).join('');
  const section = '<section class="passage-related" aria-labelledby="passage-related-title"><div class="passage-related-head"><span>Keep reading</span><h2 id="passage-related-title">' + heading + '</h2></div><div class="passage-related-grid">' + cards + '</div></section>\n  ';
  return html.replace('<nav class="passage-end-nav"', section + '<nav class="passage-end-nav"');
}

const ASTOR_FOUNDER = {
  '@type': 'Person',
  name: 'Haydn Wood',
  jobTitle: 'Founder and editor',
  url: SITE_URL + '/about/#editor',
  image: SITE_URL + '/assets/about/haydn-wood-portrait-480.jpg'
};

// Search descriptions are cut to whole sentences, and a one-sentence description
// borrows the next sentence of the page's deck, so results pages show a complete thought.
function tightenSearchDescription(html) {
  const tag = html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]*)"[^>]*>/i);
  if (!tag) return html;
  const current = plainText(tag[1]);
  const deck = plainText(html.match(/<p class="deck">([\s\S]*?)<\/p>/i)?.[1] || '');
  const tightened = searchDescription(current, deck);
  if (tightened === current) return html;
  const replacement = tag[0].replace(/content="[^"]*"/, 'content="' + escapeHtml(tightened) + '"');
  return html.replace(tag[0], () => replacement);
}

function addGlobalMetadata(html, source) {
  if (/http-equiv="refresh"/i.test(html)) return html;
  html = tightenSearchDescription(html);
  const href = pageHref(source);
  const title = plainText(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || 'Astor Library');
  const description = plainText(html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]+)"/i)?.[1] || 'Complete classic texts, study editions and explanatory notes from Astor Library.');
  const book = bookContext(source)?.book;
  const author = authorContext(source);
  const passage = passageContext(source);
  const study = studyContext(source);
  const season = discovery.seasons?.find(item => item.href === href);
  const imageOwner = book || passage || study || author || season;
  const image = optimisedImage(imageOwner?.image) || '/assets/og-logo.jpg';
  const imageAlt = imageOwner?.imageAlt || (imageOwner?.title
    ? plainText(imageOwner.title) + ', Astor Library'
    : 'Astor Library classic literature editions');
  let metadata = '';
  const absoluteHref = absoluteUrl(href);
  const absoluteImage = absoluteUrl(image);
  if (!html.includes('rel="canonical"')) metadata += '<link rel="canonical" href="' + escapeHtml(absoluteHref) + '">';
  if (!/name="robots"/i.test(html)) metadata += '<meta name="robots" content="index,follow,max-image-preview:large" data-astor-global-meta>';
  if (!/property="og:site_name"/i.test(html)) metadata += '<meta property="og:site_name" content="Astor Library">';
  if (!/property="og:locale"/i.test(html)) metadata += '<meta property="og:locale" content="en_GB">';
  if (!/property="og:title"/i.test(html)) metadata += '<meta property="og:title" content="' + escapeHtml(title) + '">';
  if (!/property="og:description"/i.test(html)) metadata += '<meta property="og:description" content="' + escapeHtml(description) + '">';
  if (!/property="og:type"/i.test(html)) metadata += '<meta property="og:type" content="' + (href === '/' ? 'website' : 'article') + '">';
  if (!/property="og:url"/i.test(html)) metadata += '<meta property="og:url" content="' + escapeHtml(absoluteHref) + '">';
  if (!/property="og:image"/i.test(html)) metadata += '<meta property="og:image" content="' + escapeHtml(absoluteImage) + '">';
  if (!/property="og:image:alt"/i.test(html)) metadata += '<meta property="og:image:alt" content="' + escapeHtml(imageAlt) + '">';
  if (!/name="twitter:card"/i.test(html)) metadata += '<meta name="twitter:card" content="summary_large_image">';
  if (!/name="twitter:title"/i.test(html)) metadata += '<meta name="twitter:title" content="' + escapeHtml(title) + '">';
  if (!/name="twitter:description"/i.test(html)) metadata += '<meta name="twitter:description" content="' + escapeHtml(description) + '">';
  if (!/name="twitter:image"/i.test(html)) metadata += '<meta name="twitter:image" content="' + escapeHtml(absoluteImage) + '">';
  if (!/name="author"/i.test(html)) metadata += '<meta name="author" content="Astor Library">';
  if (!/rel="icon"/i.test(html)) {
    metadata += '<link rel="icon" href="/icon-512.png" type="image/png" sizes="512x512">';
    metadata += '<link rel="icon" href="/favicon-48x48.png" type="image/png" sizes="48x48">';
    metadata += '<link rel="icon" href="/favicon.ico" sizes="any">';
    metadata += '<link rel="icon" href="/favicon.svg" type="image/svg+xml">';
    metadata += '<link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32">';
    metadata += '<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">';
    metadata += '<link rel="manifest" href="/site.webmanifest">';
  }
  if (!/name="theme-color"/i.test(html)) metadata += '<meta name="theme-color" content="#f9f4ed">';

  if (href === '/' && !html.includes('data-astor-website-schema')) {
    const websiteSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': SITE_URL + '/#organization',
          name: 'Astor Library',
          alternateName: ['Astor Library Editions', 'Astor Editions', 'astorlibrary.com'],
          url: SITE_URL + '/',
          logo: { '@type': 'ImageObject', url: absoluteUrl('/icon-512.png'), width: 512, height: 512 },
          description: 'Astor Library is an independent publisher of annotated classic literature editions, study editions and study guides.',
          sameAs: ['https://ko-fi.com/astorlibrary'],
          publishingPrinciples: absoluteUrl('/about/'),
          founder: ASTOR_FOUNDER,
          knowsAbout: ['Classic literature', 'English literature', 'Shakespeare', 'Literature study guides']
        },
        {
          '@type': 'WebSite',
          '@id': SITE_URL + '/#website',
          name: 'Astor Library',
          alternateName: ['Astor Library Editions', 'Astor Editions', 'astorlibrary.com'],
          url: SITE_URL + '/',
          inLanguage: 'en-GB',
          description,
          publisher: { '@id': SITE_URL + '/#organization' },
          potentialAction: {
            '@type': 'SearchAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: SITE_URL + '/explore/?q={search_term_string}'
            },
            'query-input': 'required name=search_term_string'
          }
        }
      ]
    };
    metadata += '<script type="application/ld+json" data-astor-website-schema>' + JSON.stringify(websiteSchema).replace(/</g, '\\u003c') + '</script>';
  }
  if (href === '/about/' && !html.includes('data-astor-identity-schema')) {
    const identitySchema = {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: title,
      description,
      url: absoluteHref,
      inLanguage: 'en-GB',
      author: { '@id': SITE_URL + '/#organization' },
      publisher: { '@id': SITE_URL + '/#organization' },
      about: {
        '@type': 'Organization',
        '@id': SITE_URL + '/#organization',
        name: 'Astor Library',
        alternateName: ['Astor Library Editions', 'Astor Editions'],
        url: SITE_URL + '/',
        logo: absoluteUrl('/icon-512.png'),
        sameAs: ['https://ko-fi.com/astorlibrary'],
        publishingPrinciples: absoluteUrl('/about/'),
        founder: ASTOR_FOUNDER
      }
    };
    metadata += '<script type="application/ld+json" data-astor-identity-schema>' + JSON.stringify(identitySchema).replace(/</g, '\\u003c') + '</script>';
  }
  return html.replace('</head>', metadata + '</head>');
}




// Aggregate a writer's close readings onto their author page — the per-book
// shelves already sit on each book page; this gathers them in one place.
function addAuthorPassageLinks(html, source) {
  const author = authorContext(source);
  if (!author || html.includes('class="author-passage-shelf"')) return html;
  const bookHrefs = new Set((author.books || []).map(book => book.href));
  const passages = (discovery.passages || []).filter(passage =>
    (passage.relatedBooks || []).some(href => bookHrefs.has(href)));
  if (!passages.length) return html;

  const shown = passages.slice(0, 8);
  const cards = shown.map(function (passage) {
    const number = String((discovery.passages || []).indexOf(passage) + 1).padStart(2, '0');
    const book = (discovery.books || []).find(item => (passage.relatedBooks || []).includes(item.href));
    return '<a href="' + escapeHtml(passage.href) + '">' +
      '<span>' + number + ' · ' + escapeHtml(book ? book.title : 'Close reading') + '</span>' +
      '<blockquote>' + escapeHtml(passage.title) + '</blockquote>' +
      '<p>' + escapeHtml(passage.description) + '</p>' +
      '<b>Read the annotated passage <span aria-hidden="true">&rarr;</span></b></a>';
  }).join('');
  const more = passages.length > shown.length
    ? '<a class="author-passage-more" href="/passage-room/">All ' + passages.length + ' close readings from this writer <span aria-hidden="true">&rarr;</span></a>'
    : '';
  const section = '<section class="book-passage-shelf author-passage-shelf" aria-labelledby="author-passage-title">' +
    '<div class="book-passage-shelf-head"><div><p class="kicker">Annotated passages</p><h2 id="author-passage-title">Close readings from this writer.</h2></div>' +
    '<p>Short passages from the writer&rsquo;s work, explained line by line.</p></div>' +
    '<div class="book-passage-grid">' + cards + '</div>' + more + '</section>';
  const anchor = html.includes('<section class="author-sources"') ? '<section class="author-sources"' : '</main>';
  return anchor === '</main>'
    ? html.replace('</main>', section + '</main>')
    : html.replace(anchor, section + anchor);
}

function addEditorialCredit(html, source) {
  const book = bookContext(source)?.book;
  if (!book || html.includes('class="astor-page-credit"')) return html;
  // A short catalogue page that has not yet been written up lists no sources
  // to check its claims against, so it says only where its copy came from.
  const conciseEdition = book && conciseCatalogue.find(edition => edition.href === book.href);
  const copy = conciseEdition && !(conciseEdition.sources || []).length
    ? 'Edition contents and description supplied by Astor Library.'
    : book
    ? 'Dates, publication details and historical claims are checked against the sources listed on this page.'
    : 'For reading, teaching and independent study.';
  const sourcesLink = book && /\bid="sources"/.test(html) ? '<a href="#sources">The sources <span aria-hidden="true">&darr;</span></a>' : '';
  const credit = '<aside class="astor-page-credit" aria-label="About this page"><span><b>Edited by Haydn Wood</b>' + copy + '</span>' + sourcesLink + '<a href="/about/#editor">About the editor <span aria-hidden="true">&rarr;</span></a></aside>';
  const withIntro = html.replace(/(<section class="[^"]*\bpage-intro\b[^"]*"[\s\S]*?<\/section>)/i, '$1' + credit);
  return withIntro === html ? html.replace(/(<main\b[^>]*>)/i, '$1' + credit) : withIntro;
}

// Every format of a book that can be bought: paperback, any second
// paperback edition, hardback, Kindle and Study Edition.
// scripts/book-formats.json is the only list of formats and links.
const bookFormats = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'book-formats.json'), 'utf8'));

// The Shakespeare page's genre panel listed four plays of each kind. It now
// lists every play and poem on the page, grouped by the genre each entry
// already names.
function shakespeareByGenre(html) {
  const groups = [['Histories', []], ['Comedies', []], ['Tragedies', []], ['Late plays', []], ['Poems', []]];
  const place = (label, title) => {
    if (/history/i.test(label)) return 0;
    if (/romance/i.test(label)) return 3;
    if (/poem|poetry/i.test(label)) return 4;
    if (/tragedy/i.test(label) || /^Julius Caesar$/.test(title)) return 2;
    if (/comedy|problem/i.test(label)) return 1;
    return -1;
  };
  for (const card of html.matchAll(/<article class="edition-card[^"]*">([\s\S]*?)<\/article>/g)) {
    const label = (card[1].match(/<p class="year">([^<]*)<\/p>/) || [])[1] || '';
    const title = ((card[1].match(/<h2>([\s\S]*?)<\/h2>/) || [])[1] || '').replace(/<[^>]+>/g, '').replace(/,\s*William Shakespeare$/, '').trim();
    const page = (card[1].match(/<a class="button primary" href="(?:\.\.)?(\/books\/[^"]+)"/) || [])[1];
    const index = place(label, title);
    if (page && title && index >= 0) groups[index][1].push('<a href="' + page + '">' + title + '</a>');
  }
  const sortKey = link => link.replace(/<[^>]+>/g, '').replace(/^The /, '');
  for (const group of groups) group[1].sort((a, b) => sortKey(a).localeCompare(sortKey(b), 'en'));
  const genreId = name => 'shakespeare-' + name.toLowerCase().replace(/[^a-z]+/g, '-');
  const table = '<div class="shakespeare-reading-table">' + groups.filter(group => group[1].length)
    .map(([name, links]) => '<article><h3><a href="#' + genreId(name) + '">' + name + '</a></h3>' + links.join('') + '</article>').join('') + '</div>';
  html = html
    .replace(/<div class="shakespeare-reading-table">[\s\S]*?<\/div>(?=<div class="button-row">)/, table)
    .replace('<h2 id="shakespeare-room-title">Browse the plays by genre.</h2>', '<h2 id="shakespeare-room-title">The plays and poems by genre</h2>')
    // The heading and the page's own count already say both of these.
    .replace(/(<div class="shakespeare-reading-room-head"><div>)<p class="kicker">[^<]*<\/p>(<h2\b[^>]*>[^<]*<\/h2><\/div>)<div>[\s\S]*?<\/div>(?=<\/div>)/, '$1$2');

  // The shelf below the panel had run in the order the editions were added
  // to the catalogue (Julius Caesar, Romeo and Juliet, Henry VI Part 3, Much
  // Ado...). It now follows the panel: the same five genres, the same
  // alphabetical order, each under its own heading. The cards themselves are
  // moved whole, so every link in them is kept.
  return html.replace(/<section class="timeline" id="full-shelf">([\s\S]*?)<\/section>/, (whole, shelf) => {
    const poemNote = (shelf.match(/<div class="section-title shakespeare-poem-divider">[\s\S]*?<\/h2>\s*(<p>[\s\S]*?<\/p>)/) || [])[1] || '';
    const shelves = groups.map(([name]) => [name, []]);
    const unplaced = [];
    for (const card of shelf.matchAll(/<article class="edition-card[^"]*">[\s\S]*?<\/article>/g)) {
      const label = (card[0].match(/<p class="year">([^<]*)<\/p>/) || [])[1] || '';
      const title = ((card[0].match(/<h2>([\s\S]*?)<\/h2>/) || [])[1] || '').replace(/<[^>]+>/g, '').replace(/,\s*William Shakespeare$/, '').trim();
      const index = place(label, title);
      (index >= 0 ? shelves[index][1] : unplaced).push([title, card[0]]);
    }
    if (unplaced.length) shelves.push(['More editions', unplaced]);
    const sections = shelves.filter(([, cards]) => cards.length).map(([name, cards]) => {
      cards.sort((a, b) => sortKey(a[0]).localeCompare(sortKey(b[0]), 'en'));
      const id = genreId(name);
      return '<section class="shakespeare-genre" id="' + id + '" aria-labelledby="' + id + '-title">' +
        '<header class="shakespeare-genre-head"><h2 id="' + id + '-title">' + name + '</h2>' +
        (name === 'Poems' && poemNote ? poemNote.replace('<p>', '<p class="shakespeare-genre-note">') : '') +
        '</header><div class="shakespeare-genre-entries">' + cards.map(card => card[1]).join('') + '</div></section>';
    }).join('');
    return '<section class="timeline shakespeare-shelf" id="full-shelf" aria-label="Every edition, by genre">' + sections + '</section>';
  });
}

// A period collection lists its books one under another. The page gets a
// class for the plain listing style, and its title loses the full stop and
// the "Period" label above it.
function markCollectionPage(html, source) {
  const href = pageHref(source);
  if (!(discovery.collections || []).some(item => item.href === href)) return html;
  html = html.replace(/<main\b([^>]*)\bclass="([^"]*)"/, (whole, before, classes) => '<main' + before + 'class="' + classes + ' collection-page"');
  html = html.replace(/(<section class="page-intro"><div>)<p class="kicker">[^<]*<\/p>(<h1>[\s\S]*?)\.(<\/h1>)/, '$1$2$3');
  if (href === '/shakespeare/') html = shakespeareByGenre(html);
  // On the Shakespeare page each entry sits under its genre's heading.
  const titleTag = href === '/shakespeare/' ? 'h3' : 'h2';
  // Each entry is rebuilt to the same shape: the cover and the title lead to
  // the book's page, then the author, the description and where to buy it.
  // The cards had been written at different times with different labels
  // ("Paperback · author", a bare year, "Christmas book · 1844") and two
  // buttons each.
  return html.replace(/<article class="edition-card([^"]*)">([\s\S]*?)<\/article>/g, (whole, extra, body) => {
    const page = ((body.match(/<a class="button primary" href="(?:\.\.)?(\/books\/[^"]+)"/) || [])[1]);
    const book = page && (discovery.books || []).find(item => item.href === page);
    if (!book) return whole;
    const image = (body.match(/<img\b[^>]*>/) || [''])[0];
    const description = (body.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/) || [])[1] || escapeHtml(book.description || '');
    const buy = (body.match(/<a class="button secondary" href="(https?:[^"]+)"/) || [])[1];
    // An entry whose author's page is the page it is on (every one on the
    // Shakespeare page) does not repeat the name and a link back to itself.
    const author = book.authorHref === href
      ? ''
      : book.authorHref
      ? '<a href="' + escapeHtml(book.authorHref) + '">' + escapeHtml(book.author) + '</a>'
      : escapeHtml(book.author || '');
    return '<article class="edition-card collection-entry' + extra + '">' +
      '<a class="collection-entry-cover" href="' + escapeHtml(page) + '" tabindex="-1" aria-hidden="true">' + image + '</a>' +
      '<div><' + titleTag + '><a href="' + escapeHtml(page) + '"><em>' + escapeHtml(book.title) + '</em></a></' + titleTag + '>' +
      (author ? '<p class="collection-entry-author">' + author + '</p>' : '') +
      '<p>' + openingSentences(description) + '</p>' +
      (buy ? '<p class="collection-entry-links"><a href="' + escapeHtml(buy) + '" rel="noopener">Buy on Amazon</a></p>' : '') +
      '</div></article>';
  });
}

// The Shakespeare page's two sister shelves, the scholarly editions and the
// Apocrypha, opened on a coloured banner of fanned covers with two buttons,
// a strip of figures and a section heading, then boxed cards with two or
// three buttons each. They are now set as the main Shakespeare page is: the
// title large opposite its account, the three Shakespeare shelves beneath,
// then the editions as entries in two columns. The source pages are kept as
// they are (the site checks read them); every link is carried across.
function plainSpecialistShelf(html) {
  if (!/<main\b[^>]*class="[^"]*\bspecialist-collection-page\b/.test(html)) return html;
  const hero = html.match(/<section class="specialist-collection-hero">[\s\S]*?<\/section>/)?.[0];
  if (!hero) return html;
  const title = hero.match(/<h1>([\s\S]*?)<\/h1>/)?.[1] || '';
  const deck = hero.match(/<p class="deck">([\s\S]*?)<\/p>/)?.[1] || '';
  const note = (html.match(/<section class="specialist-collection-note"><p><strong>[^<]*<\/strong>\s*([\s\S]*?)<\/p><\/section>/) || [])[1] || '';
  // The scholarly editions' note says where the standard editions are; the
  // Apocrypha's repeats the deck's "in numerical order".
  const extra = /counterpart/.test(note) ? ' ' + note.trim() : '';
  // A series title is set as a line above the name: "The Astor Shakespeare"
  // over "Scholarly Editions". The heading's words are unchanged.
  const heading = title.replace(/^(The Astor Shakespeare):\s*/, '<span class="collection-series">$1<span class="collection-series-colon">:</span></span> ');
  const intro = '<section class="page-intro"><div><h1>' + heading + '</h1><p class="deck">' + deck + extra + '</p></div></section>';
  const routes = html.match(/<nav class="shakespeare-collection-routes"[\s\S]*?<\/nav>/)?.[0] || '';
  const grid = html.match(/<section class="specialist-volume-grid">([\s\S]*?)<\/section>/);
  if (!grid) return html;
  const shelfName = (html.match(/<section class="section-title" id="complete-range">[\s\S]*?<h2>([^<]*)<\/h2>/) || [])[1]?.replace(/\.$/, '') || 'The editions';
  const entries = grid[1]
    .replace(/<article class="specialist-volume-card">([\s\S]*?)<\/article>/g, (whole, body) => {
      const page = body.match(/<a class="button primary" href="(\/books\/[^"]+)"/)?.[1];
      if (!page) return whole;
      const buy = body.match(/<a class="button secondary" href="(https?:[^"]+)"/)?.[1];
      const standard = body.match(/<a class="button secondary" href="(\/books\/[^"]+)">Standard edition<\/a>/)?.[1];
      // The edition's own cover (the second of a pair, or the only one).
      const images = body.match(/<img\b[^>]*>/g) || [];
      const image = images[images.length - 1] || '';
      const label = body.match(/<p class="year">([^<]*)<\/p>/)?.[1] || '';
      const name = body.match(/<h2>([\s\S]*?)<\/h2>/)?.[1] || '';
      const description = body.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1] || '';
      // "Volume I" numbers a volume; "Expanded Scholarly Edition", the same
      // on every entry, is the page's own title.
      const volume = /^Volume\b/.test(label) ? '<p class="collection-entry-volume">' + label + '</p>' : '';
      const links = [
        buy ? '<a href="' + buy + '" rel="noopener">Buy on Amazon</a>' : '',
        standard ? '<a href="' + standard + '">The standard edition</a>' : ''
      ].filter(Boolean).join('');
      return '<article class="specialist-volume-card collection-entry">' +
        '<a class="collection-entry-cover" href="' + page + '" tabindex="-1" aria-hidden="true">' + image + '</a>' +
        '<div>' + volume + '<h2><a href="' + page + '">' + name + '</a></h2>' +
        '<p>' + openingSentences(description) + '</p>' +
        (links ? '<p class="collection-entry-links">' + links + '</p>' : '') +
        '</div></article>';
    });
  const shelf = '<section class="timeline specialist-shelf" id="complete-range" aria-label="' + shelfName + '">' + entries + '</section>';
  return html
    .replace(routes, () => '')
    .replace(hero, () => intro + routes)
    .replace(/\s*<section class="specialist-collection-note">[\s\S]*?<\/section>/, '')
    .replace(/\s*<section class="section-title" id="complete-range">[\s\S]*?<\/section>/, '')
    .replace(grid[0], () => shelf)
    .replace(/(<main\b[^>]*class="[^"]*)"/, '$1 specialist-shelf-page"');
}

// A guide's opening page prints its cover on a plate of the cover's own
// colour, as the book's page does, so the guide and the edition read as one.
function addGuidePlate(html) {
  if (!/<main\b[^>]*class="[^"]*\bguide-home\b/.test(html)) return html;
  const slug = html.match(/data-guide-href="\/books\/([a-z0-9-]+)\/"/)?.[1];
  const attributes = slug ? plateAttributes(slug) : '';
  return attributes ? html.replace('<header class="guide-intro">', '<header class="guide-intro"' + attributes + '>') : html;
}

function addContextImageShelf(html, source) {
  if (html.includes('class="context-image-shelf"')) return html;
  const href = pageHref(source);
  const book = bookContext(source)?.book;
  const study = studyContext(source);
  const passage = passageContext(source);
  let candidates = [];
  let heading = 'Related editions and guides.';
  let label = 'Related catalogue pages';

  const booksFor = routes => (routes || []).map(route => discovery.books.find(item => item.href === route)).filter(Boolean);
  const studiesFor = routes => (discovery.studyEditions || []).filter(item => item.relatedBooks?.some(route => routes.includes(route)));

  if (book) {
    const routes = [book.href];
    // The paired study edition leads the shelf so the four-card cap can never
    // push a book's own study edition off its page.
    candidates = [
      ...studiesFor(routes),
      ...(discovery.books || []).filter(item => item.collection === book.collection && item.href !== book.href)
    ];
    label = 'For this book';
  } else if (study) {
    const routes = study.relatedBooks || [];
    candidates = [
      ...booksFor(routes),
      ...studiesFor(routes).filter(item => item.href !== study.href)
    ];
    label = 'Books and related study';
  } else if (passage) {
    const routes = passage.relatedBooks || [];
    candidates = [...booksFor(routes), ...studiesFor(routes)];
    label = 'Related to this passage';
  } else {
    return html;
  }

  const seen = new Set();
  const items = candidates.filter(item => {
    if (!item?.href || !item?.image || item.href === href || seen.has(item.href)) return false;
    seen.add(item.href);
    return true;
  }).slice(0, 4);
  if (items.length < 2) return html;

  const cards = items.map(item => {
    const external = /^https?:\/\//i.test(item.href);
    const externalAttributes = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return '<a class="context-image-card" href="' + escapeHtml(item.href) + '"' + externalAttributes + '>' +
      '<span class="context-image-cover"><img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.imageAlt || item.title + ' cover') + '" width="360" height="576" loading="lazy"></span>' +
      '<span class="context-image-copy"><small>' + escapeHtml(item.typeLabel || 'Astor Library') + '</small><strong>' + escapeHtml(item.title) + '</strong><span class="context-image-link">Open page <span aria-hidden="true">&rarr;</span></span></span></a>';
  }).join('');

  const sectionClass = book ? 'context-image-shelf context-image-shelf-book' : 'context-image-shelf';
  const section = '<section class="' + sectionClass + '" aria-labelledby="context-image-shelf-title">' +
    '<header><p class="kicker">' + escapeHtml(label) + '</p><h2 id="context-image-shelf-title">' + escapeHtml(heading) + '</h2></header>' +
    '<div>' + cards + '</div></section>';
  // The shelf comes before the page's last way on (the next book, the next
  // passage), so a page still ends with where to go next.
  const beforeEndNavigation = html.replace(/(<nav class="(?:book|passage)-end-nav\b)/i, section + '$1');
  return beforeEndNavigation === html ? html.replace('</main>', section + '</main>') : beforeEndNavigation;
}

function addSiteIndexLink(html, source) {
  if (!html.includes('<footer')) return html;
  const href = pageHref(source);
  const links = [];
  if (href !== '/authors/' && !html.includes('href="/authors/"')) links.push('<a href="/authors/">Writers</a>');
  if (href !== '/classic-literature/' && !html.includes('href="/classic-literature/"')) links.push('<a href="/classic-literature/">Classic literature</a>');
  if (!links.length) return html;
  if (html.includes('class="footer-links"')) {
    return html.replace(/(<div class="footer-links">[\s\S]*?)(<\/div>)/i, '$1' + links.join('') + '$2');
  }
  return html.replace('</footer>', '<div class="footer-links">' + links.join('') + '</div></footer>');
}

function addDiscoveryNavigation(html, source) {
  const href = pageHref(source);
  if (html.includes('class="site-header"') && !html.includes('href="/authors/"')) {
    html = html.replace(/(<a class="nav-link" href="\/explore\/">[\s\S]*?<\/a>)/i, '$1<a class="nav-link" href="/authors/">Writers</a>');
  }
  if (href.startsWith('/authors/') && html.includes('href="/authors/"')) {
    html = html.replace(/<a class="nav-link" href="\/authors\/">Writers<\/a>/i, '<a class="nav-link" href="/authors/" aria-current="page">Writers</a>');
  }
  return html;
}


// Seasonal dress. A season with a siteTheme block in seasonal-data.json gets
// a ribbon above the header on every page, a badge on the book pages in its
// collection and a marker on their catalogue cards. The reader's browser
// decides whether to show them: the script below sets data-season on <html>
// only between the season's dates, so the dress comes off on its own when
// the season ends, with no deploy. Out of season, ?season=<slug> previews it.
const themedSeasons = seasons.filter(season => season.siteTheme);
const seasonSwitch = '<script data-season-switch>(function(h){var t=' +
  JSON.stringify(themedSeasons.map(season => [season.slug, season.siteTheme.from, season.siteTheme.to])) +
  ',d=new Date(),k=("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2),q=/[?&]season=([a-z-]+)/.exec(location.search),i,f,e;' +
  'for(i=0;i<t.length;i++){f=t[i][1];e=t[i][2];if(q?q[1]===t[i][0]:(f<=e?k>=f&&k<=e:k>=f||k<=e)){h.setAttribute("data-season",t[i][0]);break}}})(document.documentElement)</script>';

function addSeasonalTheme(html, source) {
  if (!themedSeasons.length || /http-equiv=["']refresh["']/i.test(html) || !/<\/head>/i.test(html)) return html;
  const href = pageHref(source);
  if (!html.includes('data-season-switch')) {
    html = /<meta charset="utf-8">/i.test(html)
      ? html.replace(/<meta charset="utf-8">/i, match => match + seasonSwitch)
      : html.replace(/<head>/i, match => match + seasonSwitch);
  }
  if (!html.includes('/assets/seasonal-theme.css')) {
    html = html.replace('</head>', '<link rel="stylesheet" href="/assets/seasonal-theme.css"></head>');
  }
  for (const season of themedSeasons) {
    const theme = season.siteTheme;
    const seasonHref = hrefFor(season);
    // The homepage and the season's own page already wear the season.
    if (href !== '/' && href !== seasonHref && html.includes('<header class="al-masthead"') && !html.includes('data-season-ribbon="' + season.slug + '"')) {
      const ribbon = '<div class="astor-season-ribbon-region" data-season-ribbon-region="' + season.slug + '" role="region" aria-label="The Seasonal Library: ' + escapeHtml(theme.ribbon) + '">' +
        '<a class="astor-season-ribbon" data-season-ribbon="' + season.slug + '" href="' + seasonHref + '">' +
        '<strong>' + escapeHtml(theme.ribbon) + '</strong><span class="astor-season-ribbon-note">' + escapeHtml(theme.ribbonNote) + '</span>' +
        '<span class="astor-season-ribbon-link">' + escapeHtml(theme.ribbonLink) + ' <span aria-hidden="true">&rarr;</span></span></a></div>\n';
      html = html.replace('<header class="al-masthead"', ribbon + '<header class="al-masthead"');
    }
    const shelf = new Set(booksFor(season));
    if (shelf.has(href) && !html.includes('data-season-badge="' + season.slug + '"')) {
      const badge = '<p class="astor-season-badge" data-season-badge="' + season.slug + '"><a href="' + seasonHref + '">' + escapeHtml(theme.badge) + ' <span aria-hidden="true">&rarr;</span></a></p>';
      html = html.replace(/(<section class="page-intro[^"]*">\s*<div>|<div class="book-top-text">|<div class="al-work-hero-title">)/, '$1' + badge);
    }
    if (href === '/library/') {
      html = html.replace(/<article class="catalog-card"([^>]*)>(\s*<a class="catalog-cover" href="([^"]+)")/g, (match, attributes, rest, cardHref) =>
        shelf.has(cardHref) && !attributes.includes('data-season-shelf') ? '<article class="catalog-card"' + attributes + ' data-season-shelf="' + season.slug + '">' + rest : match);
    }
  }
  return versionAssets(html);
}

// Light and dark themes. Before anything is painted, a few lines read the
// reader's saved choice (astor-theme) or, failing that, the system setting, and
// put data-theme on <html>. They sit ahead of every stylesheet so a dark page
// never starts light. assets/theme.css holds the dark palette and site.js the
// toggle; the theme-color meta tells the phone's address bar which to wear.
const themeInit = '<meta name="color-scheme" content="light dark"><meta name="theme-color" content="#f9f4ed">' +
  '<script data-theme-init>(function(d){var t,m;try{t=localStorage.getItem("astor-theme")}catch(e){}' +
  'if(t!=="light"&&t!=="dark"){try{t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){t="light"}}' +
  'd.setAttribute("data-theme",t);d.style.colorScheme=t;m=d.querySelector("meta[name=theme-color]");' +
  'if(m&&t==="dark")m.setAttribute("content","#141518")})(document.documentElement)</script>';

const themeGuard = '<script data-theme-guard>(function(d){if(d.getAttribute("data-theme")&&!getComputedStyle(d).getPropertyValue("--theme-aware").trim()){' +
  'd.removeAttribute("data-theme");d.style.colorScheme=""}})(document.documentElement)</script>';

function addThemeSupport(html) {
  if (/http-equiv=["']refresh["']/i.test(html) || !/<\/head>/i.test(html) || html.includes('data-theme-init')) return html;
  html = html.replace(/<meta\b[^>]*name=["']theme-color["'][^>]*>/gi, '');
  html = /<meta charset="utf-8">/i.test(html)
    ? html.replace(/<meta charset="utf-8">/i, match => match + themeInit)
    : html.replace(/<head>/i, match => match + themeInit);
  // Last stylesheet in <head>, so the dark palette follows everything it overrides.
  // The guard runs once the stylesheets are in and before anything is painted: the
  // base stylesheets carry --theme-aware, so if a page ever meets an older cached
  // one it drops back to the light theme instead of showing dark text on dark.
  // The house stylesheet and its typeface go in just ahead of the dark palette.
  // house.css carries the house type and colour into the older page stylesheets.
  const fontPreload = ['source-serif-4-latin-opsz-normal', 'schibsted-grotesk-latin-wght-normal', 'eb-garamond-latin']
    .map(name => '<link rel="preload" href="/assets/fonts/' + name + '.woff2" as="font" type="font/woff2" crossorigin>').join('');
  const editorial = html.includes('/assets/editorial.css') ? '' : '<link rel="stylesheet" href="/assets/editorial.css">';
  const house = html.includes('/assets/house.css') ? '' : '<link rel="stylesheet" href="/assets/house.css">';
  return html.replace('</head>', fontPreload + editorial + house + '<link rel="stylesheet" href="/assets/theme.css">' + themeGuard + '</head>');
}

function addGlobalNavigation(html, source) {
  const href = pageHref(source);
  // The masthead and the footer (scripts/masthead.js). Astor Pro has its place
  // among the reader's own things at the top right and in the footer's Study
  // group, but nothing is printed for it until ASTOR_PRO (scripts/book-page.js)
  // has an address.
  const header = mastheadHtml(href, ASTOR_PRO);
  const footer = colophonHtml(ASTOR_PRO);

  html = html.replace(/<header\b[^>]*\bclass=(?:"[^"]*\b(?:site-header|home-masthead|al-masthead)\b[^"]*"|'[^']*\b(?:site-header|home-masthead)\b[^']*')[^>]*>[\s\S]*?<\/header>/i, header);
  html = html.replace(/<footer\b[^>]*\bclass=(?:"[^"]*\b(?:site-footer|al-colophon)\b[^"]*"|'[^']*\bsite-footer\b[^']*')[^>]*>[\s\S]*?<\/footer>/i, footer);

  if (!/href=["']\/assets\/navigation\.css["']/i.test(html)) {
    html = html.replace('</head>', '<link rel="stylesheet" href="/assets/navigation.css"></head>');
  }
  // The palette opens over any page, so it ships with the shared navigation.
  // It fetches its index only when a reader actually opens it.
  if (!html.includes('/assets/astor/palette.mjs')) {
    html = html.replace('</head>', '<script type="module" src="/assets/astor/palette.mjs"></script></head>');
  }
  // Version both assets together so an offline cache cannot mix old search
  // behaviour with the current shared navigation styles.
  html = html.replace(/(href=["'])\/assets\/navigation\.css(?:\?[^"']*)?(["'])/g, '$1/assets/navigation.css?v=' + navigationVersion + '$2');
  html = html.replace(/(src=["'])\/assets\/astor\/palette\.mjs(?:\?[^"']*)?(["'])/g, '$1/assets/astor/palette.mjs?v=' + navigationVersion + '$2');
  return versionAssets(html);
}

function discoveryTitle(href) {
  for (const group of ['books', 'studyEditions', 'passages', 'authors', 'collections', 'seasons']) {
    const found = (discovery[group] || []).find(item => item.href === href);
    if (found) return plainText(found.title);
  }
  return null;
}





// Every book page is rebuilt into one shape by book-page.js: the book, the
// edition and how to buy it, the way into the study guide, then the book's own
// history and sources.
// The scholarly editions and the Apocrypha are listed on shelves of their
// own, not on the main Shakespeare page; their pages' breadcrumb, collection
// line and closing link lead to the shelf that lists them.
const specialistShelves = {
  apocrypha: { title: 'Shakespeare Apocrypha', href: '/shakespeare/apocrypha/' },
  expanded: { title: 'Shakespeare: Scholarly Editions', href: '/shakespeare/expanded-scholarly-editions/' }
};
const specialistShelfBySlug = new Map(require('./edition-update-data')
  .filter(entry => specialistShelves[entry.range])
  .map(entry => [entry.slug, specialistShelves[entry.range]]));

// Every book's page is built as a work's own page (work-page.js): the book,
// its edition and, where it has one, its study guide together.
const passageCards = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'passage-cards.json'), 'utf8'));

// Beside a work: its other Astor editions (an Expanded Scholarly Edition),
// then the writer's other books that have a study guide, then the writer's
// other books; six at most.
function relatedEditions(slug, book, record) {
  const out = [];
  const add = (href, note) => {
    const item = (discovery.books || []).find(entry => entry.href === href);
    if (!item || href === book.href || out.some(entry => entry.href === href) || out.length >= 6) return;
    out.push({ href, title: item.title, image: optimisedImage(item.image), note });
  };
  for (const edition of (record && record.editions) || []) add('/books/' + edition + '/', 'Expanded Scholarly Edition');
  const byWriter = (discovery.books || []).filter(entry => entry.author === book.author && entry.href !== book.href);
  for (const entry of byWriter) if (studyData.has(entry.href.split('/')[2])) add(entry.href, '');
  for (const entry of byWriter) add(entry.href, '');
  return out;
}

function buildBookPage(html, source) {
  const context = bookContext(source);
  if (!context) return html;
  const slug = context.book.href.split('/')[2];
  const shelf = specialistShelfBySlug.get(slug);
  const book = shelf ? { ...context.book, collection: shelf.title } : context.book;
  const collection = shelf || context.collection;
  const record = studyData.get(slug) || studyEditions.get(slug);
  const passages = (discovery.passages || []).filter(passage => (passage.relatedBooks || []).includes(book.href) || (record && (passage.relatedBooks || []).includes(record.href)));
  const seasonLinks = seasons.filter(season => booksFor(season).includes(book.href)).map(season => ({ href: hrefFor(season), title: season.shortTitle || season.title }));
  const workPage = true;
  html = restructureBookPage(html, {
    workPage,
    related: workPage ? relatedEditions(slug, book, record) : [],
    cards: passageCards,
    book,
    href: book.href,
    collectionHref: collection?.href,
    formats: bookFormats[slug],
    guideSlug: record ? record.slug : null,
    passages,
    seasons: seasonLinks,
    record: studyData.get(slug) || null,
    creditNote: ''
  });
  if (!html.includes('href="/assets/seasons.css"')) html = html.replace('</head>', '<link rel="stylesheet" href="/assets/seasons.css"></head>');
  return html;
}

// A Study Edition page describes one printed book: what it contains, how to
// buy it, and where its free study guide and standard edition are. The words
// come from scripts/study-editions.json, which is checked against each
// edition's own title and contents; the page's older study material now lives
// in the guides.
const studyEditionCopy = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'study-editions.json'), 'utf8'));

function addStudyEditionPage(html, source) {
  const href = pageHref(source);
  if (!/^\/study\/[^/]+\/$/.test(href)) return html;
  const copy = studyEditionCopy.editions[href];
  if (!copy) return html;
  const mainOpen = html.match(/<main\b[^>]*>/);
  if (!mainOpen) return html;
  const start = mainOpen.index + mainOpen[0].length;
  const end = html.lastIndexOf('</main>');
  const record = [...studyData.values()].find(book => book.studyHref === href || book.href === copy.book);
  // Only a guide that exists is offered.
  const guide = record && fs.existsSync(path.join(root, 'guides', record.slug, 'index.html')) ? '/guides/' + record.slug + '/' : '';
  // The list below names the contents, so the sentence that names them
  // again ("It contains the full text…") is left out of the introduction.
  const description = (copy.contents || []).length
    ? copy.description.map(text => text.replace(/\s*It contains [^.]*\./, '')).filter(text => text.trim())
    : copy.description;
  const paragraphs = description
    .map(text => text.replace('Study Edition of ' + copy.title + ' ', 'Study Edition of <em>' + copy.title + '</em> '))
    .map(text => '<p>' + text + '</p>').join('');
  const contents = (copy.contents || []).length ? '<ul class="al-study-contents">' + copy.contents.map(item => '<li>' + escapeHtml(item) + '</li>').join('') + '</ul>' : '';
  // The edition's own record in book-formats.json, found by its buying link,
  // gives the same pages, date and ISBN its standard edition's page shows.
  const format = Object.values(bookFormats).flat().find(entry => entry && entry.url === copy.buy) || {};
  const details = [
    format.pages ? format.pages + ' pages' : '',
    format.published ? 'Published ' + format.published : '',
    format.isbn ? 'ISBN ' + format.isbn : ''
  ].filter(Boolean).map(text => '<span>' + escapeHtml(text) + '</span>').join('&nbsp;· ');
  const buy = '<ul class="al-work-formats astor-buy-list"><li class="book-format astor-buy-item"><div class="book-format-text"><p class="book-format-name">Astor Study Edition</p>' +
    (details ? '<p class="book-format-details">' + details + '</p>' : '') +
    '</div><p class="astor-buy-actions"><a class="book-format-buy astor-buy-button" href="' + escapeHtml(copy.buy) + '" rel="noopener">Buy on Amazon</a></p></li></ul>';
  const actions = [
    guide ? '<a class="al-button" href="' + guide + '">The study guide</a>' : '',
    copy.book ? '<a class="al-arrow" href="' + escapeHtml(copy.book) + '">The standard Astor edition</a>' : ''
  ].filter(Boolean).join('');
  // The writer's name links to their page when the library has one.
  const authorSlug = String(copy.author || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const author = authorSlug && fs.existsSync(path.join(root, 'authors', authorSlug, 'index.html'))
    ? '<a href="/authors/' + authorSlug + '/">' + escapeHtml(copy.author) + '</a>'
    : escapeHtml(copy.author);
  const main = '\n<header class="al-work-hero has-cover al-study-hero"><div class="al-wrap al-work-hero-text">' +
    '<nav class="book-breadcrumb" aria-label="Breadcrumb"><a href="/library/">Books</a><span aria-hidden="true">/</span><a href="/study/">Study Editions</a></nav>' +
    '<div class="al-work-hero-grid"><div class="al-work-hero-title">' +
    '<p class="al-work-author">' + author + '</p>' +
    '<h1>' + escapeHtml(copy.title) + '</h1>' +
    '<p class="al-work-facts">Astor Study Edition</p>' +
    '</div><figure class="book-cover al-work-hero-cover"><img src="' + escapeHtml(copy.cover) + '" alt="' + escapeHtml(copy.title) + ', Astor Study Edition cover" width="400" height="600"></figure></div></div></header>' +
    '<section class="al-section al-work-intro" id="introduction" aria-labelledby="introduction-title"><div class="al-wrap al-work-intro-grid is-single"><div class="al-work-intro-text">' +
    '<h2 id="introduction-title">This edition</h2><div class="al-work-deck">' + paragraphs + '</div>' +
    (actions ? '<p class="al-work-actions">' + actions + '</p>' : '') +
    '</div></div></section>' +
    '<section class="al-section is-tint al-work-edition" id="buy" aria-labelledby="buy-title"><div class="al-wrap"><div class="al-work-edition-grid"><div class="al-work-edition-text">' +
    '<h2 id="buy-title">Contents</h2>' + (contents ? '<div class="al-work-edition-note">' + contents + '</div>' : '') +
    '</div>' + buy + '</div></div></section>' +
    '<footer class="al-wrap al-work-foot"><nav class="book-end-nav" aria-label="End of page"><a href="/study/">All Study Editions</a>' + (copy.book ? '<a href="' + escapeHtml(copy.book) + '">' + escapeHtml(copy.title) + '</a>' : '') + '<a href="/guides/">Study guides</a></nav></footer>\n';
  html = html.slice(0, start) + main + html.slice(end);
  html = html.replace(/<main\b([^>]*)>/, (whole, attributes) => '<main' + attributes.replace(/\sclass="[^"]*"/, '').replace(/\sdata-design="[^"]*"/, '') + ' class="book-page al-work al-study-edition" data-design="library">');
  return html.replace(/<style>[\s\S]*?<\/style>/g, '');
}

// The number of books is counted, never typed: any page can write
// <span data-count="books">N</span> and the build puts the real figure in.
const catalogueBookCount = fs.readdirSync(path.join(root, 'books'))
  .filter(slug => fs.existsSync(path.join(root, 'books', slug, 'index.html'))).length;

// The Revise pages carry the shelf (assets/revise-index.json) in the page
// itself, so choosing a book never waits on, or fails with, a second request.
const REVISE_SCRIPTS = /\/assets\/astor\/(?:revise-hub|quiz-page|flashcard-deck)\.mjs/;
const reviseShelfJson = (() => {
  const file = path.join(root, 'assets', 'revise-index.json');
  return fs.existsSync(file) ? JSON.stringify(JSON.parse(fs.readFileSync(file, 'utf8'))).replace(/</g, '\\u003c') : '';
})();

// A watchdog in plain ES5, so it runs in any browser even when the modules do
// not. If Revise has not started after fifteen seconds it clears this site's
// service worker and caches and reloads, once; if that does not help, it says
// so on the page with the error and the browser, so a reader can report it.
const REVISE_WATCHDOG = `<script data-revise-watchdog>(function () {
  var notes = [];
  function note(text) { if (text && notes.length < 4) notes.push(String(text).slice(0, 160)); }
  window.addEventListener('error', function (event) {
    var target = event.target;
    if (target && target !== window && (target.src || target.href)) note('Could not load ' + String(target.src || target.href).replace(location.origin, ''));
    else note(event.message);
  }, true);
  window.addEventListener('unhandledrejection', function (event) { var reason = event.reason; note(reason && reason.message ? reason.message : reason); });
  function browser() {
    var ua = navigator.userAgent, device = (ua.match(/iPhone|iPad|Android|Macintosh|Windows|Linux/) || ['unknown device'])[0];
    var name = (ua.match(/(Edg|Firefox|CriOS|FxiOS|Chrome)\\/(\\d+)/) || ua.match(/Version\\/([\\d.]+).*(Safari)/) || []);
    return (name.length ? (name[2] === 'Safari' ? 'Safari ' + name[1] : name[1] + ' ' + name[2]) : 'browser') + ' on ' + device;
  }
  function remembered(key, value) {
    try { if (value) sessionStorage.setItem(key, value); return sessionStorage.getItem(key); } catch (error) { return null; }
  }
  function reset(then) {
    var jobs = [];
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      jobs.push(navigator.serviceWorker.getRegistrations().then(function (all) { return Promise.all(all.map(function (one) { return one.unregister(); })); }));
    }
    if (window.caches && caches.keys) {
      jobs.push(caches.keys().then(function (keys) { return Promise.all(keys.map(function (key) { return caches.delete(key); })); }));
    }
    Promise.all(jobs).then(then, then);
  }
  setTimeout(function () {
    var mount = document.querySelector('#rv-hub, #astor-game, #astor-flashcards');
    if (!mount) return;
    var first = mount.firstElementChild;
    if (first && !(mount.children.length === 1 && first.className === 'rv-loading')) return;
    if (!remembered('astor-revise-reset')) {
      remembered('astor-revise-reset', '1');
      reset(function () { location.reload(); });
      return;
    }
    var panel = document.createElement('div');
    panel.className = 'rv-empty rx-load-failed';
    var message = document.createElement('p');
    message.textContent = 'Revise has not started in this browser.';
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'rx-button is-primary';
    button.textContent = 'Reset and try again';
    button.onclick = function () { reset(function () { location.reload(); }); };
    var reason = document.createElement('p');
    reason.className = 'rx-load-reason';
    reason.textContent = 'Reason: ' + (notes.length ? notes.join(' / ') : 'no error was reported') + ' (' + browser() + ')';
    while (mount.firstChild) mount.removeChild(mount.firstChild);
    panel.appendChild(message);
    panel.appendChild(button);
    panel.appendChild(reason);
    mount.appendChild(panel);
  }, 15000);
})();</script>`;

function addReviseShelf(html) {
  if (!reviseShelfJson || !REVISE_SCRIPTS.test(html) || html.includes('id="astor-shelf"')) return html;
  return html
    .replace(/<head>/, '<head>\n' + REVISE_WATCHDOG)
    .replace('</body>', '<script type="application/json" id="astor-shelf">' + reviseShelfJson + '</script>\n</body>');
}

// Headings close without a full stop across the site, as the book and hub
// pages already do. The homepage and the seasonal pages keep their wording,
// and an abbreviation keeps its point ("The Sigsand MS.").
function plainHeadingStops(html, source) {
  const href = pageHref(source);
  if (href === '/' || href.startsWith('/seasons/')) return html;
  return html.replace(/(<(h[1-3])\b[^>]*>)([\s\S]*?)<\/\2>/g, (whole, open, tag, inner) =>
    open + inner.replace(/(?<!\b(?:[A-Z]|MS|St|Mr|Mrs|Dr))\.(\s*)$/, '$1') + '</' + tag + '>');
}

// The homepage's seasonal hero follows the calendar. The committed page holds
// the season it was last regenerated in; the build puts in the one for the
// day it runs (from the fragments rebuild-seasons writes and check-site
// checks), so a deploy never serves an old season for the reader's browser
// to swap out after loading.
function currentSeasonHero(html, source) {
  if (path.relative(root, source) !== 'index.html') return html;
  const committed = (html.match(/data-home-theme="([a-z-]+)"/) || [])[1];
  const { calendar } = require('./homepage-data');
  const date = process.env.ASTOR_HOME_DATE ? new Date(process.env.ASTOR_HOME_DATE + 'T12:00:00') : new Date();
  const today = process.env.ASTOR_HOME_SEASON || astorHomeCalendar(date, calendar).theme;
  const fragment = path.join(root, 'assets', 'home-heroes', today + '.json');
  if (!committed || today === committed || !fs.existsSync(fragment)) return html;
  const marker = '<!-- seasonal-hero:start -->';
  const from = html.indexOf(marker);
  const to = html.indexOf('<script data-home-calendar>', from);
  if (from === -1 || to === -1) return html;
  const hero = JSON.parse(fs.readFileSync(fragment, 'utf8')).html;
  return html.slice(0, from + marker.length) + '\n  ' + hero + '\n  ' + html.slice(to);
}

// The Seasonal Library index opens on the collection in season, as the
// homepage does: the committed page keeps the order it was last regenerated
// in, and the build puts in the order for the day it runs.
function currentSeasonOrder(html, source) {
  if (path.relative(root, source) !== path.join('seasons', 'index.html')) return html;
  return withLeader(html, leadingSeason());
}

// The homepage's close reading of the week, as the seasonal hero above it: the
// committed page carries one reading, and the build puts in the one for the
// day it runs. ASTOR_HOME_FEATURE=<slug> forces a reading.
function currentHomeFeature(html, source) {
  if (path.relative(root, source) !== 'index.html') return html;
  const committed = (html.match(/data-home-feature="([a-z0-9-]+)"/) || [])[1];
  if (!committed) return html;
  const { closeReadingPlan: plan } = require('./homepage-data');
  const date = process.env.ASTOR_HOME_DATE ? new Date(process.env.ASTOR_HOME_DATE + 'T12:00:00') : new Date();
  const today = process.env.ASTOR_HOME_FEATURE || astorHomeFeature(date, plan);
  const fragment = path.join(root, 'assets', 'home-features', today + '.json');
  if (!today || today === committed || !fs.existsSync(fragment)) return html;
  const marker = '<!-- home-feature:start -->';
  const from = html.indexOf(marker);
  const to = html.indexOf('<script data-home-feature-calendar>', from);
  if (from === -1 || to === -1) return html;
  return html.slice(0, from + marker.length) + '\n  ' + JSON.parse(fs.readFileSync(fragment, 'utf8')).html + '\n  ' + html.slice(to);
}

// The six books From the Library on the day the build runs, and any
// recommendation whose dates include it, written again between their markers.
function currentHomeSections(html, source) {
  if (path.relative(root, source) !== 'index.html') return html;
  const { fromTheLibraryHtml, picksHtml } = require('./homepage-sections');
  for (const [name, render] of [['library', fromTheLibraryHtml], ['recommendations', picksHtml]]) {
    const start = '<!-- ' + name + ':start -->';
    const end = '<!-- ' + name + ':end -->';
    const from = html.indexOf(start);
    const to = html.indexOf(end, from);
    if (from === -1 || to === -1) continue;
    html = html.slice(0, from + start.length) + '\n  ' + render() + '\n  ' + html.slice(to);
  }
  return html;
}

// The house style sets a curly apostrophe, but titles and older pages carry
// the straight one, so a list could show "A Midsummer Night's Dream" beside
// "Love’s Labour’s Lost". In the text a reader sees (not in scripts, code,
// attributes or the data behind them), one between two letters is curled.
function curlApostrophes(html) {
  return html.replace(/(<(script|style|pre|code|textarea)\b[\s\S]*?<\/\2>)|(<[^>]*>)|([^<]+)/gi, (match, skip, _name, tag, text) =>
    text ? text.replace(/(\p{L})(?:'|&#39;|&#x27;)(?=\p{L})/gu, '$1’') : match);
}

// Titles that can only mean the book: none is also the name of a character,
// a place or an object in its own story, so wherever one appears in running
// prose it is set in italics. Quotations, headings, links, labels and anything
// already styled keep the styling they were written with.
const PROSE_TITLES = [
  'A Journey in Search of Christmas', 'Dead Souls', 'Eikon Basilike', 'Revolt in the Desert',
  'The Birds’ Christmas Carol', 'The Jew of Malta', 'The King’s Cabinet Opened', 'The Return of the Native',
  'A Christmas Carol', 'A Connecticut Yankee in King Arthur’s Court', 'A Doll’s House',
  'A Midsummer Night’s Dream', 'A Room of One’s Own', 'A Study in Scarlet', 'A Yorkshire Tragedy',
  'Adventures of Huckleberry Finn', 'Alice’s Adventures in Wonderland', 'All’s Well That Ends Well',
  'American Christmas Stories', 'American Ghost Stories', 'An Essay on Criticism', 'As You Like It',
  'Common Sense', 'Frankenstein; or, The Modern Prometheus', 'Great Expectations', 'Gulliver’s Travels',
  'Heart of Darkness', 'Home to Harlem', 'Love’s Labour’s Lost', 'Lyrical Ballads', 'Measure for Measure',
  'Moby-Dick', 'Much Ado About Nothing', 'Narrative of the Life of Frederick Douglass',
  'Notes from Underground', 'Pamela; or, Virtue Rewarded', 'Paradise Lost', 'Pride and Prejudice',
  'Sense and Sensibility', 'Seven Pillars of Wisdom', 'Sleepy Hollow and Other American Halloween Stories',
  'Songs of Innocence and of Experience', 'Strange Case of Dr Jekyll and Mr Hyde',
  'The Adventures of Sherlock Holmes', 'The Adventures of Tom Sawyer', 'The Aeneid', 'The American Crisis',
  'The Call of the Wild', 'The Castle of Otranto', 'The Comedy of Errors', 'The Death of Ivan Ilyich',
  'The Diary of a Nobody', 'The Giant Wistaria', 'The Great Gatsby', 'The Haunted Man and the Ghost’s Bargain',
  'The Iliad', 'The Importance of Being Earnest', 'The Man Who Was Thursday', 'The Merry Wives of Windsor',
  'The Metamorphosis', 'The Odyssey', 'The Picture of Dorian Gray', 'The Railway Children', 'The Railway Children Return',
  'The Rape of Lucrece', 'The Rape of the Lock', 'The Red Badge of Courage', 'The Rime of the Ancient Mariner',
  'The Scarlet Letter', 'The Sign of Four', 'The Sorrows of Young Werther', 'The Taming of the Shrew',
  'The Tragedy of Pudd’nhead Wilson', 'The Turn of the Screw', 'The Two Gentlemen of Verona',
  'The War of the Worlds', 'The Wind in the Willows', 'The Winter’s Tale', 'The Woman in White',
  'The Yellow Wall-Paper', 'Three Men in a Boat', 'To the Lighthouse', 'Uncle Tom’s Cabin',
  'Victorian Ghost Stories', 'Iliad', 'Odyssey', 'Aeneid', 'Lady Audley’s Secret', 'The Tempest',
  'The Chimes', 'The Cricket on the Hearth', 'The Haunted Man', 'The Battle of Life', 'The Awakening',
  'White Nights', 'White Nights and Other Stories', 'The Heart of Darkness', 'A Victorian Christmas',
  'A Victorian Bonfire Night', 'Problems of Dostoevsky’s Poetics',
  'Tess of the d’Urbervilles', 'Anne of Green Gables', 'The Duchess of Malfi', 'The Brothers Karamazov',
  'The Blue Castle', 'The Willows', 'The Overcoat', 'The Mantle', 'The Mantle and Other Stories', 'Poor Folk',
  'The Doves’ Nest and Other Stories', 'The Open Boat and Other Stories', 'The Lost Valley and Other Stories',
  'The Listener and Other Stories', 'The House on the Borderland', 'The House on the Borderland and Other Novels',
  'The Boats of the Glen Carrig', 'The Boats of the ‘Glen Carrig’', 'The Ghost Pirates', 'In a Glass Darkly',
  'Visible and Invisible', 'The Room in the Tower and Other Stories', 'Ghost Stories of an Antiquary',
  'More Ghost Stories', 'A Thin Ghost and Others', 'A Warning to the Curious and Other Ghost Stories', 'Famous Modern Ghost Stories', 'Supernatural Horror in Literature',
  'Youth: A Narrative, and Two Other Stories', 'Maggie: A Girl of the Streets', 'The Yellow Wallpaper',
  'The Pickwick Papers', 'The Age of Innocence', 'To Kill a Mockingbird', 'Life on the Mississippi',
  'Anna Karenina', 'Nineteen Eighty-Four', 'The Invisible Man', 'Biographia Literaria', 'Shamela',
  'Charles I: Selected Writings', 'The London Prodigal', 'The Puritan', 'The Puritan; or, the Widow of Watling Street',
  'The Spanish Tragedy', 'The Two Noble Kinsmen', 'Love’s Labour’s Won', 'Tamburlaine', 'The Palace of Pleasure',
  'Histoires tragiques', 'Supposes', 'Menaechmi', 'Metamorphoses', 'Decameron', 'Troublesome Reign of King John',
  'The First Part of the Contention', 'The True Tragedy of Richard Duke of York', 'The Tragedie of King Lear',
  'The Tragedie of Romeo and Juliet', 'The Tragedy of Hamlet', 'Henry IV, Part 1', 'Henry IV, Part 2',
  'Henry IV, Parts 1 and 2', 'Henry VI, Part 3', 'The Sign of the Four', 'The Sign of the Four; or, The Problem of the Sholtos',
  'A Pure Woman Faithfully Presented', 'Lippincott’s Monthly Magazine', 'Blackwood’s Edinburgh Magazine',
  'Pearson’s Magazine', 'The Century Magazine', 'All the Year Round', 'Household Words', 'Harper’s Weekly',
  'The National Era', 'The Dark Blue', 'The Mercury Theatre on the Air', 'Vampyr', 'The Vampire Lovers', 'The Angel of Pain',
  'The House by the Churchyard', 'Dublin University Magazine', 'The Phantom World', 'Basilikon Doron', 'Being and Time',
  'Existentialism from Dostoevsky to Sartre', 'Green Hills of Africa', 'Ikiru', 'Iván Ilých and Hadji Murád',
  'Prospero’s Books', 'Four Nights of a Dreamer', 'The Great Tradition', 'Apocalypse Now', 'Winter Notes on Summer Impressions', 'Poems on Various Subjects',
  'The Troublesome Reign of King John', 'More Ghost Stories of an Antiquary', 'A Key to Uncle Tom’s Cabin', 'The Authoress of the Odyssey',
  'Scrooge; or, Marley’s Ghost', 'Blackwood’s Magazine', 'Beeton’s Christmas Annual', 'Quarterly Review', 'Otechestvennye zapiski', 'Epokha',
  'The Strand Magazine', 'Strand Magazine', 'Sibylline Leaves', 'Poems of Coleridge', 'The Sketch Book of Geoffrey Crayon, Gent.',
  'The Insulted and Injured', 'Rights of Man',
  // Titles first gathered from the timeline labels.
  'The Passionate Pilgrim', 'Palladis Tamia', 'Orlando Furioso', 'Hecatommithi', 'Promos and Cassandra',
  'Astrophil and Stella', 'Through the Looking-Glass', 'The Marriage of Heaven and Hell', 'Le Morte d’Arthur',
  'Lady Windermere’s Fan', 'A Woman of No Importance', 'An Ideal Husband', 'The Time Machine',
  'The Island of Doctor Moreau', 'Wide Sargasso Sea', 'Crime and Punishment', 'War and Peace', 'Mansfield Park',
  'Northanger Abbey', 'Jude the Obscure', 'Far from the Madding Crowd', 'The Mayor of Casterbridge',
  'David Copperfield', 'The House of Mirth', 'The Custom of the Country', 'Twice-Told Tales',
  'The House of the Seven Gables', 'What Maisie Knew', 'Paradise Regained', 'Samson Agonistes', 'Areopagitica',
  'A Tale of a Tub', 'The Battle of the Books', 'A Modest Proposal', 'Pillars of Society', 'Doktor Faustus',
  'West Side Story', 'Kiss Me, Kate', 'Chimes at Midnight', 'Romeo + Juliet', 'The Napoleon of Notting Hill',
  'The Night Land', 'The Voyage Out', 'Jacob’s Room', 'The Common Reader', 'Life of Charlotte Brontë',
  'Seven Books of the Iliads', 'Troilus and Criseyde', 'Recuyell of the Historyes of Troye',
  'The Shortest Way with the Dissenters', 'My Bondage and My Freedom', 'Life and Times of Frederick Douglass',
  'A Vindication of the Rights of Woman', 'On the Origin of Species', 'Phantasms of the Living', 'Sir John in Love',
  'Die lustigen Weiber von Windsor', 'Das Heimchen am Herd', 'Roméo et Juliette', 'Le notti bianche',
  'The Boys from Syracuse', 'Catharine and Petruchio', 'Sauny the Scot', 'The Law Against Lovers',
  'The Injured Princess', 'The Supernatural in Modern English Fiction', 'The Wind in the Rose-bush',
  'Pictorial Review', 'The Two Magics', 'Idle Thoughts of an Idle Fellow', 'Three Men on the Bummel',
  'The Story of the Treasure Seekers', 'Daemonologie', 'Declaration of Egregious Popish Impostures',
  'The Famous Victories of Henry the Fifth', 'The True Tragedy of Richard the Third', 'The Taming of a Shrew',
  'Seneca His Tenne Tragedies', 'Scillaes Metamorphosis', 'Farewell to Military Profession', 'Il Pecorone',
  'Gesta Danorum', 'Anti-Machiavel', 'The Praise of Folly', 'Studies in the History of the Renaissance',
  'Lord Arthur Savile’s Crime', 'Alice’s Adventures Under Ground', 'The Muppet Christmas Carol',
  'Whistle and I’ll Come to You', 'Collier’s Weekly', 'The London Magazine', 'The New Magazine',
  'Pall Mall Magazine', 'Weird Tales', 'Critical Review', 'Et dukkehjem', 'Kandukondain Kandukondain',
  'Presumption; or, The Fate of Frankenstein', 'Travels into Several Remote Nations of the World',
  'The Farther Adventures of Robinson Crusoe', 'Serious Reflections During the Life of Robinson Crusoe',
  'A Yankee at the Court of King Arthur', 'The Drapier’s Letters', 'Essay on the Principle of Population',
  'A Discovery of the Barmudas', 'A Voyage Round the World', 'General History of the Turks',
  'The History of Timon of Athens, the Man-Hater', 'The Woman’s Prize, or The Tamer Tamed',
  'Poems by Currer, Ellis and Acton Bell',
  'Lamia, Isabella, The Eve of St. Agnes, and Other Poems', 'Troy Sentinel', 'Illustrated London News'
];
// After a writer's possessive ("Collins’s The Moonstone", "Joyce’s Dubliners")
// these can only be the work, though elsewhere they also name a place or thing.
const POSSESSIVE_TITLES = [
  'Animal Farm', 'Dubliners', 'Pygmalion', 'The Moonstone', 'The Prince', 'Utopia', 'Wuthering Heights',
  'The Willows', 'The Wendigo', 'Tess of the d’Urbervilles', 'Anne of Green Gables', 'Robinson Crusoe',
  'Mrs Dalloway', 'Doctor Faustus', 'Duchess of Malfi', 'The Merchant of Venice',
  'The Hound of the Baskervilles', 'Middlemarch', 'Oroonoko', 'Pamela', 'Frankenstein',
  'Jane Eyre', 'Jekyll and Hyde', 'Dracula', 'The Tower', 'White Nights',
  'Ethan Frome', 'Chronicles', 'Poetics', 'Pandosto', 'History of Civilization', 'Masquerade', 'Manfred', 'Dead of Night', 'Life of William Blake',
  'Carmilla', 'Toad of Toad Hall', 'The Pioneer', 'Pastorals'
];
// In a run of titles ("The Woman in White and The Moonstone") a name that
// sits next to an italic title is a title too.
const LISTED_TITLES = POSSESSIVE_TITLES.concat([
  'Alice', 'Tom Sawyer', 'Huckleberry Finn', 'Hamlet', 'Macbeth', 'Othello', 'King Lear', 'Julius Caesar',
  'Coriolanus', 'Cymbeline', 'Richard II', 'Richard III', 'Henry V', 'White Fang', 'Carmilla', 'Twelfth Night',
  'Romeo and Juliet', 'Antony and Cleopatra', 'Titus Andronicus', 'Wuthering Heights', 'The Moonstone',
  'Moreau', 'Troilus and Cressida', 'Pericles', 'Uncle Silas', 'The Double'
]);
// Titles that are also the name of a character, a king or a place, set in
// italics only where the sentence means the work. Each phrase is matched as
// written, and the parts in braces are the titles.
const TITLE_PHRASES = [
  'In {Mrs Dalloway} a veteran',
  'counted as his, with {Edward III}',
  'is in {Michael Robartes and the Dancer}',
  'letter to {The Times}',
  'cut from {The Times}',
  'pasted from {The Times}',
  'out of {The Times}',
  'leading article in {The Times}',
  'the subtitle {A Nightmare}',
  'described in {A Confession}',
  'his poem {Hero and Leander}',
  'the {Daily Chronicle} had called',
  'Ealing film {Dead of Night}',
  '{Cymbeline Refinished} replaces',
  '{An Essay on the Dramatic Character of Sir John Falstaff} argued',
  '{Oxford Lectures on Poetry} reprinted',
  'same year as {Jekyll and Hyde}',
  'Meres includes {King John}',
  'He read {Moby Dick} as',
  'Error, in {The Faerie Queene},',
  'uses in {The Merchant of Venice}',
  '{The Graphic} was a weekly',
  'called the novel {A Solitary Soul}',
  'praises the {Essay} in {The Spectator}',
  'Brontë’s {Agnes Grey}',
  'seventeen from {The Room in the Tower}',
  'among the histories, between {King John} and',
  '{Hamlet} survives in three early texts',
  'as a series in {Punch}',
  'called in {The Spectator}',
  'praised it in {The Spectator}',
  'Ainsworth called {Guy Fawkes}',
  'Paget’s {The Bonfire}',
  'complete {Pudd’nhead Wilson} novel',
  '{Macbeth} survives only in the 1623 Folio',
  'The larger Astor {Othello}',
  'In the older play of {King Leir}',
  'after praising his {Hamlet} in 1876',
  'spoiled part of {Jane Eyre} by',
  'half the length of {Hamlet}',
  'longer than {Macbeth} and shorter than {Hamlet}',
  'two lines from {Cymbeline}',
  'after {Hamlet}, the longest play',
  'from {Oroonoko} in 1688 to {Pamela} in 1740',
  'the Brutus of {Julius Caesar}, which',
  'readers may think of {Othello}',
  'acted badly in {Romeo and Juliet}',
  'the subject of {Richard II}. The Percys',
  '{Othello} was written at about the same time',
  'as he is in {Henry IV}.',
  'in the play {Edward III}, which',
  'had used them in {Doctor Faustus}',
  'much the same in {King Lear}',
  'this book and {The Moonstone}',
  'sit close to {King Lear}',
  'printed between {Romeo and Juliet} and {Julius Caesar}',
  'the same words in {Othello}, where',
  'by the Fool in {King Lear}',
  'who read {Utopia} in manuscript',
  'only of {King John} and one or two',
  'a similar one in {Othello}',
  'comes from {Pamela}, the novel',
  'with {Macbeth}, which was written soon after',
  'the opening of {Mrs Dalloway}, on a June',
  '{Frankenstein} opens and closes on',
  'The first half of {Oroonoko: or, The Royal Slave}',
  '{Papal Tyranny in the Reign of King John}',
  // Douglass’s book by its short name; other characters’ “Narratives” are
  // sections of a novel (Dr. Lanyon’s, Hartright’s) and stay in roman.
  'Douglass’s {Narrative}', 'read the {Narrative} for his account',
  'from {King John} to {Henry VIII}, with {Macbeth} and {King Lear} for comparison',
  'move from {King John} to {Henry VIII}', '{Macbeth} and {King Lear} sit at the edge',
  'beside {Othello} and {Macbeth}, from Indu', '{Othello} and {Macbeth} remade in film',
  '{Macbeth} and {Jekyll and Hyde} in one volume', '{Romeo and Juliet} and {Jekyll and Hyde} in one volume',
  'rival {Macbeth} performances', 'a formidable rival to {Macbeth}, {Lear}, {Hamlet} and {Othello}',
  'an earlier quarto against it as in {Hamlet} or {Othello}', 'Ophelia’s language in {Hamlet}',
  ', {Troilus and Cressida} and {Hamlet} as plays that raise', 'puts it with {Hamlet} and the other plays',
  '{Coriolanus} might be less interesting than {Hamlet} but was, with {Antony and Cleopatra},',
  'In an essay mainly about {Hamlet}, Eliot named {Coriolanus} and {Antony and Cleopatra}',
  'in a reversal of {Hamlet}', 'the theatre {Hamlet} was written for', 'Art criticism since {Hamlet} had',
  'find each in {Hamlet} or {Titus Andronicus}',
  'alongside {Othello} and the other so-called problem plays', 'the 1608 quarto of {King Lear}',
  'from {Titus Andronicus} to {King Lear}', 'between {King Lear} and {Coriolanus}',
  'the second quarto of {Romeo and Juliet}', '{Julius Caesar} opens in Rome', '{Julius Caesar} was first printed',
  'commonly connected with {Julius Caesar}', 'close to {Henry V} and {Julius Caesar}',
  'set between {Romeo and Juliet} and {Julius Caesar}', 'framework for {Cymbeline}', 'Nobody in {Cymbeline} is killed',
  'dirge from {Cymbeline}', 'funeral song in {Cymbeline}', 'Composed alongside {Pericles},',
  'The deposition staged in {Richard II}', 'run from {Richard II} to {Henry V}', 'arc from {Richard II} to {Henry V}',
  'ahead of {Richard II}', 'the gardeners in {Richard II}', 'cut down to two, {Henry VI} and {Edward IV}, with {Richard III} to finish',
  'the RSC’s 2022 {Henry VI} and {Richard III} productions renewed public access to the {Henry VI} / {Richard III} sequence',
  'The early {Henry VI} plays and {Richard III} begin',
  '{Henry VI} Parts 1–3 and {Richard III} form the earlier-written first tetralogy; {Richard II}, {Henry IV} Parts 1–2 and {Henry V} form the second',
  'the later {Richard II}, two {Henry IV} plays and {Henry V} go back', 'the war with France in {Henry V}',
  '{Henry V} has repeatedly been recruited', '{King John}’s pageantry', 'an adapted {Henry VI} / Wars of the Roses',
  'printing the play as the third part of {Henry VI}', 'carried the plays from {Henry VI} through {Richard III}',
  'All three parts of {Henry VI}, the plays', 'Both parts of {Henry IV} in one volume', 'built from both parts of {Henry IV}',
  'as in {Henry IV Part 2}', 'the first part of {Henry IV} was printed', 'the two parts of {Henry IV} never allow',
  'the dedication of {Venus and Adonis} (1593)', 'but {Venus and Adonis} ends with a flower and {Lucrece} with the fall',
  'The opening of {Venus and Adonis}:', '{Edward III} was printed without', '{Edward III} belongs to that commercial world',
  'gave to a king in {Edward III}', 'the book in which {Carmilla} appeared', 'In the Prologue to {Carmilla}',
  'printed {Carmilla} first', 'from {Carmilla}, and Hammer Films’', 'for whom {Carmilla} was one of the sources of {Dracula}',
  '{Carmilla} begins from the same situation', 'and {Carmilla} is collected with', 'its vampire plot from {Carmilla} and',
  '{Carmilla} appeared twenty-five years before {Dracula}', 'Polidori’s {Vampyre}, {Varney}, {Carmilla} and {Dracula} itself',
  'from Poe and {The Moonstone} to Sherlock Holmes, with {Dracula} and {Jekyll and Hyde} as investigations',
  'How {Dracula} was written', 'Van Helsing gives in {Dracula}', 'rests on {Jane Eyre} alone', 'the novel’s echoes of {Jane Eyre}',
  'Behn published {Oroonoko} in', 'publishes {Oroonoko: or, The Royal Slave}', '{Oroonoko: or, The Royal Slave} moves',
  'the European {Pamela} afterlife', '{White Fang} first appeared in six monthly instalments in {Outing}',
  'instalments in {Outing} from', 'The edition places {White Fang} within',
  'Betteredge uses with {Robinson Crusoe} itself in {The Moonstone}', 'a voice built out of {Robinson Crusoe},',
  'closes the book with {Robinson Crusoe}, as he opened it', 'his {Robinson Crusoe} at the opening of {The Moonstone}',
  'and {Huckleberry Finn}, nine years later', '{Pudd’nhead Wilson} appeared in seven instalments',
  'The trial in {Pudd’nhead Wilson}', 'courtroom scene in {Pudd’nhead Wilson}', 'How {Pudd’nhead Wilson} was written',
  'The opening of {Ethan Frome}:', 'concrete concerns in {Ethan Frome} and the London novels. {Frankenstein} uses',
  'The opening of {Mrs Dalloway}:', '{The Moonstone} ran in', 'prologue of {The Moonstone}', 'How {The Moonstone} was written',
  'Sergeant Cuff in {The Moonstone}', '{The Wendigo} first appeared', 'publication of {The Wendigo}',
  'every reading of {Utopia} as blueprint', 'Nothing in {Utopia} reaches the reader',
  '1921, {Michael Robartes and the Dancer} contains', 'Everything in {Werther} is', 'We read {Werther} with no narrator',
  'a Wall Street office in {Bartleby}', '{Animal Farm} is still in copyright',
  'does in {Animal Farm}', '{Animal Farm} follows Soviet history', 'in the {Russian Messenger}', 'the subtitle {A Nightmare}; {Orthodoxy} followed',
  'two months before the {War of the Worlds} broadcast', 'related 1594 quarto {A Shrew}', 'translating {ungeheueres Ungeziefer}',
  'called {The Prince} the book of republicans', 'seventeen from {The Room in the Tower} and',
  'William Harrison Ainsworth’s {Guy Fawkes}', 'Eliot called {The Moonstone} the first', '{The Moonstone} distributes its evidence',
  'still call {Titus Andronicus} the best', 'rewrote it as {Titus Andronicus, or The Rape of Lavinia}',
  '{Julius Caesar} extends the Shakespeare selection', 'close to {Romeo and Juliet}; no document',
  'The same year as {Jekyll and Hyde}', 'Tourist: {Dracula} and the Anxiety', '{King Lear} exists in two versions',
  'In {Venus and Adonis} the goddess', 'In {Venus and Adonis}, the goddess', 'witness his {Venus and Adonis} and his {Lucrece}',
  'keep {Venus and Adonis} under his pillow', 'opens the path to {Richard III}', 'Geneva summer as {Frankenstein}',
  'consults {Robinson Crusoe} in every crisis', 'recommends {Robinson Crusoe} as the whole', 'In {Wuthering Heights}, who owns the house',
  '{Utopia} comes from the same circle', 'plays names {King John}', '{Timon of Athens} appears under two names',
  'strength of {Jane Eyre}’s success', 'shaped how {Jane Eyre} was read', 'titled it {Moriae Encomium}, a pun',
  'In {Émile}, Rousseau recommends', 'hunting; in {Lucrece} a Roman wife', 'which {Lucrece} (1594) supplied',
  'tragedy {Appius and Virginia}', '(1863) and {Uncle Silas} (1864)',
  // Benson's first volume shares its name with its title story; this means the book.
  'preface to {The Room in the Tower}',
  // Melville's novel had a different title in London; Blackwood's first
  // collection is named for a story; the magazine is often just Blackwood's.
  'as {The Whale} in London', '{The Empty House}, Blackwood’s first collection', '{Carmilla} begins in',
  'in {Blackwood’s}', 'in {The Strand} in August 1901', 'in {The Gift}, an annual',
  'follows {Tales} of 1845', '{John Silence} published', 'the film {Scrooge}',
  'for the {Poetical Works} of 1893', 'collected {Poetical Works} he oversaw',
  'out of Gogol’s {Overcoat}',
  // Carnacki's first stories appeared in a magazine whose name is also a word.
  'for {The Idler} and', 'published in {The Idler} in 1910',
  // The opening sentences on the collection shelves.
  'Dickens’s {Hard Times} examines', 'Gaskell’s {North and South} follows', 'Eliot’s {Silas Marner: The Weaver of Raveloe} follows',
  'Austen’s {Emma} follows', 'McKay’s {Harlem Shadows} is one', '{Incidents in the Life of a Slave Girl} is Harriet',
  'Cather’s {My Ántonia} follows', 'Buchan’s {The Thirty-Nine Steps} follows', 'Woolf’s {Orlando: A Biography} follows',
  'appeared in the {New England Magazine} seven months apart'
];
// Timeline labels whose titles none of the lists above can catch: the name
// is also a character, a role or a common word, or the title is a rare one.
// Each is the whole label as the guide data gives it, with its titles in
// braces, and it is matched only as a whole label.
const TIMELINE_LABELS = [
  'Dickens begins reading the {Carol} in public', 'George Washington Cable gives Twain Malory’s {Le Morte d’Arthur}',
  'British edition published as {A Yankee at the Court of King Arthur}', '{Peer Gynt} published',
  '{Pillars of Society} published', '{Et dukkehjem} published in Copenhagen', 'Ibsen’s {Ghosts} published',
  'Francis Meres lists the play in {Palladis Tamia}', '{The Hound of the Baskervilles} begins serialisation',
  '{Alice’s Adventures Under Ground} given to Alice Liddell', '{Through the Looking-Glass} appears',
  'Disney’s animated {Alice in Wonderland}', 'Painter’s {Palace of Pleasure}',
  'Dorothy Scarborough’s {The Supernatural in Modern English Fiction}',
  'Edith Wharton’s ‘Bewitched’ in {Pictorial Review}', 'Mary Sidney’s {Antonius} printed',
  'Samuel Daniel’s {Cleopatra} published', '{Julius Caesar} first performed',
  '{Antony and Cleopatra} most likely written', 'Dryden’s {All for Love} published', 'Lodge’s {Rosalynde} published',
  'Marlowe’s {Hero and Leander} published', '{White Fang} published', 'First five stories published in {The Idler}',
  '‘The Thing Invisible’ published in {The New Magazine}', 'Thomas Hull’s {The Twins}',
  '{The Boys from Syracuse} opens on Broadway', 'North’s translation of Plutarch’s {Lives}',
  'Shakespeare writes {Julius Caesar}', 'Shakespeare writes {Antony and Cleopatra}',
  'Boucicault’s {Dot} opens in New York', 'Goldmark’s opera {Das Heimchen am Herd}', '{Cymbeline} written',
  'D’Urfey rewrites it as {The Injured Princess}', 'Goethe’s {Faust, Part One}', 'Thomas Mann’s {Doktor Faustus}',
  'Walter Pater’s {Studies in the History of the Renaissance}',
  'Wilde publishes {Intentions} and {Lord Arthur Savile’s Crime}', '{De Profundis} is written in Reading Gaol',
  'Polidori’s {The Vampyre} is published', '{Dracula} published by Archibald Constable and Company',
  'Murnau’s {Nosferatu}', 'Two stories in the {Pall Mall Magazine}', 'Wharton’s {The House of Mirth} published',
  '{Ethan Frome} published', 'Wharton’s {The Custom of the Country} published',
  '{Frankenstein} published anonymously in three volumes',
  '{Presumption; or, The Fate of Frankenstein} opens in London', '{David Copperfield} completed',
  '{A Tale of a Tub} and {The Battle of the Books} published', 'Swift writes {The Drapier’s Letters}',
  '{Travels into Several Remote Nations of the World} published', 'Swift’s {A Modest Proposal} published',
  'Saxo Grammaticus writes the Amleth story into the {Gesta Danorum}', '{Hamlet} most likely completed',
  'Kenneth Branagh films a full-text {Hamlet}', '{Almayer’s Folly}',
  '{The Famous Victories of Henry the Fifth} printed', 'Orson Welles’s {Chimes at Midnight}',
  '{Henry V} written and first performed', '{Poems by Currer, Ellis and Acton Bell}', '{Jane Eyre} published',
  '{Wuthering Heights} and {Agnes Grey} appear', 'Gaskell’s {Life of Charlotte Brontë}',
  'Stevenson’s {Kidnapped} published', 'Orson Welles’s modern-dress {Caesar}', 'Shakespeare writes {King John}',
  'Sidney’s {Arcadia}', 'The anonymous {King Leir} performed',
  'Harsnett’s {Declaration of Egregious Popish Impostures}', 'Nahum Tate’s {History of King Lear}',
  'Coleridge begins {The Ancyent Marinere} on a walk', 'Southey’s hostile review in the {Critical Review}',
  '{A Warning to the Curious} published', '{The Collected Ghost Stories} published',
  'Jonathan Miller’s BBC film {Whistle and I’ll Come to You}', '{Macbeth} most likely written and first performed',
  'Verdi’s {Macbeth} premieres in Florence',
  'Orson Welles directs the Federal Theatre Project’s Black-cast {Macbeth}', 'Cinthio’s {Hecatommithi}',
  'George Whetstone’s {Promos and Cassandra}', 'Davenant’s {The Law Against Lovers}', '{Henry IV Part 1} printed',
  'Nicolai’s {Die lustigen Weiber von Windsor}', 'Verdi’s {Falstaff}', 'Vaughan Williams’s {Sir John in Love}',
  '{Pierre} is published and the reviews turn hostile', '{The Voyage Out} published', '{Jacob’s Room} published',
  '{Mrs Dalloway} published on 14 May', 'Woolf’s {The Common Reader} published',
  'Ariosto’s {Orlando Furioso} first published', 'Bandello’s {Novelle}',
  'Sir John Harington translates {Orlando Furioso}', 'The {Narrative} published in Boston',
  'Chernyshevsky’s {What Is to Be Done?}', 'Cinthio’s {Hecatommithi} published',
  'Knolles’s {General History of the Turks}', '{Areopagitica} published',
  '{Paradise Regained} and {Samson Agonistes} published together', 'Blake begins {The Marriage of Heaven and Hell}',
  '{Mansfield Park} published', '{Emma} published', '{Northanger Abbey} and {Persuasion} published together',
  'Galton’s {Finger Prints} published', 'Serialised in {The Century}',
  '{The True Tragedy of Richard the Third} printed', '{Robinson Crusoe} published',
  '{The Farther Adventures of Robinson Crusoe} published',
  '{Serious Reflections During the Life of Robinson Crusoe} published', 'Matteo Bandello publishes his {Novelle}',
  'Arthur Brooke’s poem {Romeus and Juliet} published', 'Gounod’s {Roméo et Juliette}', '{West Side Story} opens',
  'Baz Luhrmann’s {Romeo + Juliet}', 'Early version, {Elinor and Marianne}, probably written',
  '{Kandukondain Kandukondain}, a Tamil film adaptation', 'Sidney’s {Astrophil and Stella} printed',
  '{Venus and Adonis} published', 'Sonnets 138 and 144 printed in {The Passionate Pilgrim}',
  'Gilchrist’s {Life of Blake}', '{The Taming of a Shrew}, a closely related play, printed',
  'Fletcher’s {The Woman’s Prize, or The Tamer Tamed}', 'John Lacy’s {Sauny the Scot}',
  'Garrick’s {Catharine and Petruchio}', '{Kiss Me, Kate} opens on Broadway', 'Serialised in {The Graphic}',
  'Roman Polanski’s {Tess}', '{Pudd’nhead Wilson} published', '{At Fault}, Chopin’s first novel, published',
  'Chopin’s {Bayou Folk} published', 'Chopin begins the novel, then titled {A Solitary Soul}',
  'Malthus’s {Essay on the Principle of Population}', '{War and Peace} completed', '{Punch} begins publication',
  'The serial begins in {Punch}', '{The White Devil} printed',
  'National prohibition takes effect, and {This Side of Paradise} is published', 'Basil Rathbone’s {Hound}',
  'Hammer’s {Hound}', 'Hodgson’s {The Night Land} published',
  '{Lady Windermere’s Fan} opens at the St James’s Theatre', '{A Woman of No Importance} opens',
  '{Earnest} written, largely at Worthing', '{An Ideal Husband} opens in January',
  'Chesterton’s first novel, {The Napoleon of Notting Hill}', 'Chesterton dies; his {Autobiography} published',
  '{The Moonstone} serialised', 'James Joyce’s {Ulysses}',
  '‘The Nose’ appears, {The Government Inspector} is staged, and Gogol leaves Russia',
  'Frederick of Prussia’s {Anti-Machiavel} appears',
  '{The Story of the Treasure Seekers}, and the move to Well Hall', 'Serialisation in {The London Magazine}',
  'George Shelvocke’s {A Voyage Round the World} published', 'Cook’s {Resolution} crosses the Antarctic Circle',
  '{Frankenstein} quotes the poem', 'Hawthorne’s {Twice-Told Tales} published',
  'Hawthorne’s {The House of the Seven Gables} published', 'Jourdain’s {A Discovery of the Barmudas} printed',
  'Dryden and Davenant’s {The Enchanted Island}', '{Guy Domville} fails at the St James’s Theatre',
  '{What Maisie Knew} published', 'Serialised in {Collier’s Weekly}', 'Jack Clayton’s film {The Innocents}',
  'Montemayor’s {Diana}', '{The Wendigo} published', '{The Golden Age} published',
  'Jonson mocks plays of this kind in {Bartholomew Fair}', 'Garrick’s {Florizel and Perdita}',
  '{HMS Pinafore} opens in London', 'Jerome’s {Idle Thoughts of an Idle Fellow} published',
  'The serial begins in {Home Chimes}', '{Three Men on the Bummel}, the sequel, published',
  'Shadwell’s {The History of Timon of Athens, the Man-Hater}',
  '{The New Oxford Shakespeare} prints it as a collaboration', '{Seneca His Tenne Tragedies} printed in English',
  '{Titus Andronicus} written', 'Julie Taymor’s film {Titus}', 'Chaucer finishes {Troilus and Criseyde}',
  'Caxton prints the {Recuyell of the Historyes of Troye}', 'Lydgate’s {Troy Book} printed',
  'Chapman’s {Seven Books of the Iliads}', 'A rival {Troilus} for the Admiral’s Men',
  'Dryden’s {Truth Found Too Late}', 'Barnabe Riche’s {Farewell to Military Profession}',
  '{The Praise of Folly} printed', 'Machiavelli writes {The Prince}', 'Lodge’s {Scillaes Metamorphosis}',
  '{The Time Machine} published', '{The Island of Doctor Moreau} published', '{White Fang} serialised and published',
  'Visconti’s {Le notti bianche}', '{Poems by Currer, Ellis and Acton Bell} published',
  '{Wuthering Heights} published', '{The Muppet Christmas Carol}',
  'William Dean Howells praises the book in {Harper’s}', '{BBC Television Shakespeare}',
  'Madeline Yale Wynne’s ‘The Little Room’ in {Harper’s}',
  'Mary Wilkins Freeman collects {The Wind in the Rose-bush}',
  'Olivia Howard Dunbar’s ‘The Shell of Sense’ in {Harper’s}', 'Ellen Glasgow’s ‘The Shadowy Third’ in {Scribner’s}',
  '{See If You Like It; or, ’Tis All a Mistake}', 'A periodical called {The Cricket} is proposed and dropped',
  'Dickens edits the {Daily News}', 'Mary Wollstonecraft publishes {A Vindication of the Rights of Woman}',
  'William Godwin publishes {Political Justice}', 'Edison Studios releases the first screen {Frankenstein}',
  '{Wide Sargasso Sea}', 'Darwin publishes {On the Origin of Species}', 'Francis Meres lists it in {Palladis Tamia}',
  'James VI publishes {Daemonologie}', 'Simon Forman records seeing {Macbeth} at the Globe',
  'Douglass founds {The North Star} in Rochester', 'Douglass publishes {My Bondage and My Freedom}',
  'Douglass publishes {Life and Times of Frederick Douglass}',
  'Defoe pilloried for {The Shortest Way with the Dissenters}', 'Lovecraft’s ‘The Outsider’ in {Weird Tales}',
  'Wilkie Collins publishes {The Moonstone}', '{Far from the Madding Crowd}', '{The Mayor of Casterbridge}',
  'The {Hound} in {The Strand}', '{Arabesques} includes ‘Nevsky Prospect’, ‘The Portrait’ and ‘Diary of a Madman’',
  'The first {Rape of the Lock}', 'The {Sea Venture} wrecked on Bermuda', 'Collected in {The Two Magics}',
  'Jerome publishes {My Life and Times}', 'Jonson jokes about it in {Bartholomew Fair}', '{Visum et Repertum}',
  '{Uncle Silas}', '{Rights of Man}', 'Dickens reads the {Cricket} in public', 'Huysmans publishes {À rebours}',
  '{Phantasms of the Living}', '{Dodo}', '{Dead of Night}', 'The whaleship {Essex} is sunk by a sperm whale',
  '{Typee} makes him briefly famous', '{Crime and Punishment}', '{L’Esprit souterrain}',
  '{First Impressions} drafted', '{First Impressions} offered to a publisher and refused', '{Plessy v. Ferguson}',
  '{Songs of Innocence}', '{Songs of Experience} and the prospectus', 'The combined {Songs}', '{Jude the Obscure}',
  '{A Confession}', 'Chesterton publishes {Heretics}', '{Il Pecorone} reaches print', 'The {Pastorals}',
  '{The Dunciad}', '{Felix and Philiomena} at court', '{Diana} in English', '{The Nursery ‘Alice’}'
];
const timelineLabels = new Map(TIMELINE_LABELS.map(label => [label.replace(/[{}]/g, ''), label]));
const usedTimelineLabels = new Set();
const phraseText = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/’/g, '(?:’|&rsquo;|&#8217;)');
const titlePhrases = TITLE_PHRASES.map(phrase => {
  const parts = phrase.split(/(\{[^}]+\})/).filter(Boolean);
  return {
    phrase,
    titles: parts.map(part => part.startsWith('{')),
    pattern: new RegExp('(?<![\\p{L}\\p{N}])' + parts.map(part => '(' + phraseText(part.replace(/^\{|\}$/g, '')) + ')').join('') + '(?![\\p{L}\\p{N}])', 'gu')
  };
});
const usedTitlePhrases = new Set();
// Ships' names, as in the house style for any named vessel.
const shipPattern = /(?<=\b(?:[Tt]he|whaler) )(Pequod|Acushnet|Demeter)(?![\p{L}\p{N}])/gu;
const titleAlternation = titles => titles.slice().sort((a, b) => b.length - a.length)
  .map(title => title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/’/g, '(?:’|&rsquo;|&#8217;)'))
  .join('|');
const titleEnd = '(?![\\p{L}\\p{N}”"])(?!&rdquo;)(?!(?:’|&rsquo;|&#8217;)(?!s\\b))';
const proseTitlePattern = new RegExp(
  '(?<![\\p{L}\\p{N}‘“"\'])(?<!&lsquo;)(?<!&ldquo;)(?<!\\bsigned )(?<!\\bsigned his papers )(' + titleAlternation(PROSE_TITLES) + ')' + titleEnd +
  '|(?<=\\b\\p{Lu}[\\p{L}.-]+(?:’|&rsquo;)s? )(' + titleAlternation(POSSESSIVE_TITLES) + ')' + titleEnd, 'gu');
// Two titles that are also names for something else: Twelfth Night the
// feast ("Twelfth Night celebrations", "· Twelfth Night" in a list of customs)
// and Dickens at Christmas the subject ("an essay on Dickens at Christmas").
const occasionTitlePattern = /(?<!· )(?<![\p{L}\p{N}‘“"'])(?<!\b(?:on|at|of|for|until|before|after) )(Twelfth Night|Dickens at Christmas)(?! (?:celebrations|cake|cakes|customs|party|parties|revels|games|feast|festivities|Eve))(?![\p{L}\p{N}”"])(?!(?:’|&rsquo;)(?!s\b))/gu;
const listJoin = '(?:,| and| or| to|, and|, or)';
const listedTitlePattern = new RegExp(
  '(?<=</em>' + listJoin + ' )(' + titleAlternation(LISTED_TITLES) + ')' + titleEnd +
  '|(?<![\\p{L}\\p{N}‘“"\'>])(' + titleAlternation(LISTED_TITLES) + ')(?=' + listJoin + ' <em>)', 'gu');
// An initial is a capital and a full stop, followed by another initial or a
// name. "I." is the pronoun or a regnal numeral, and a sentence that ends on a
// letter ("Act V. It", "Hand D. The") is left to break as usual.
const initialPattern = /(?<![\p{L}\p{N}.])((?!I\.)\p{Lu}\.) (?=\p{Lu}\.|(?!(?:The|It|He|She|They|We|This|That|These|In|On|At|As|A|An|His|Her|Its|But|And|From|Most|When|Then|There)(?![\p{L}’']))\p{Lu}[\p{L}’'])/gu;
const PROSE_BLOCKS = new Set(['p', 'li', 'dd', 'td', 'figcaption']);
const PROSE_SKIP_ANYWHERE = new Set(['nav', 'header', 'footer', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'select', 'button', 'label', 'summary', 'title']);
const PROSE_SKIP_INSIDE = new Set(['a', 'em', 'i', 'cite', 'strong', 'b', 'q', 'code', 'small', 'time', 'abbr', 'mark', 'sup', 'option']);
const VOID_ELEMENTS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
// Two lines that sit in a page's header are prose rather than labels: a
// guide's "Written ..." line and a collection's opening sentence. Their
// titles are set like any other prose's.
const PROSE_LINE_IN_HEADER = /\bclass="[^"]*\b(?:guide-dates-line|season-deck)\b/;
const titleReport = process.env.ASTOR_TITLE_REPORT ? [] : null;

function italiciseProseTitles(html, source) {
  if (pageHref(source) === '/seasons/halloween/') return html;
  const start = html.search(/<main\b/i);
  const end = html.lastIndexOf('</main>');
  if (start < 0 || end < start) return html;
  const stack = [];
  // A passage's running head names the book in plain type, as a printed
  // page's running head does, so it is left as it is.
  const runningHeads = [];
  const proseLines = [];
  const body = html.slice(start, end).replace(/<!--[\s\S]*?-->|<(script|style|svg|textarea|pre)\b[\s\S]*?<\/\1>|<(\/?)([a-zA-Z][\w-]*)\b[^>]*>|[^<]+/g, (token, rawElement, closing, name) => {
    if (rawElement || token.startsWith('<!--')) return token;
    if (name) {
      const tag = name.toLowerCase();
      if (closing) {
        const at = stack.lastIndexOf(tag);
        if (at >= 0) { stack.length = at; runningHeads.length = at; proseLines.length = at; }
      } else if (!VOID_ELEMENTS.has(tag) && !token.endsWith('/>')) {
        stack.push(tag);
        runningHeads.push(/\bclass="[^"]*\bpassage-running-head\b/.test(token));
        proseLines.push(PROSE_LINE_IN_HEADER.test(token));
      }
      return token;
    }
    let block = -1;
    for (let index = stack.length - 1; index >= 0; index -= 1) {
      if (PROSE_BLOCKS.has(stack[index])) { block = index; break; }
    }
    // A timeline entry's bold label is a phrase of prose like any other
    // ("Carmilla appears in In a Glass Darkly"), so its titles are set too.
    const inside = stack.slice(block + 1);
    const timelineLabel = stack[block] === 'dd' && inside.length === 1 && inside[0] === 'strong';
    const proseLine = proseLines.includes(true);
    if (block < 0 || runningHeads.includes(true) || stack.some(tag => PROSE_SKIP_ANYWHERE.has(tag) && !(proseLine && tag === 'header')) || (!timelineLabel && inside.some(tag => PROSE_SKIP_INSIDE.has(tag)))) return token;
    if (timelineLabel) {
      const marked = timelineLabels.get(token.replace(/&rsquo;|&#8217;/g, '’').replace(/&amp;/g, '&'));
      if (marked) {
        usedTimelineLabels.add(marked);
        return marked.replace(/&/g, '&amp;').replace(/\{([^}]+)\}/g, '<em>$1</em>').replace(initialPattern, '$1&nbsp;');
      }
    }
    const mark = (title, offset, text) => {
      if (titleReport) titleReport.push(pageHref(source) + '\t' + text.slice(Math.max(0, offset - 50), offset).replace(/\s+/g, ' ') + '[' + title + ']' + text.slice(offset + title.length, offset + title.length + 30).replace(/\s+/g, ' '));
      return '<em>' + title + '</em>';
    };
    let result = token.replace(proseTitlePattern, (title, _plain, _possessive, offset, text) => mark(title, offset, text));
    result = result.replace(occasionTitlePattern, (title, _name, offset, text) => mark(title, offset, text));
    for (const { phrase, titles, pattern } of titlePhrases) {
      result = result.replace(pattern, (...match) => {
        usedTitlePhrases.add(phrase);
        const text = match[titles.length + 2];
        let offset = match[titles.length + 1];
        return titles.map((isTitle, index) => {
          const part = match[index + 1];
          const out = isTitle ? mark(part, offset, text) : part;
          offset += part.length;
          return out;
        }).join('');
      });
    }
    result = result.replace(shipPattern, (ship, _name, offset, text) => mark(ship, offset, text));
    for (let round = 0; round < 4 && result.includes('<em>'); round += 1) {
      const next = result.replace(listedTitlePattern, (title, _after, _before, offset, text) => mark(title, offset, text));
      if (next === result) break;
      result = next;
    }
    // A name's initials stay with each other and with the surname
    // ("E. F. Benson"), so no line ends on a stranded initial.
    return result.replace(initialPattern, '$1&nbsp;');
  });
  return html.slice(0, start) + body + html.slice(end);
}

function prepareHtml(html, source) {
  html = hideProPage(html, pageHref(source));
  html = currentSeasonHero(html, source);
  html = currentHomeFeature(html, source);
  html = currentHomeSections(html, source);
  html = currentSeasonOrder(html, source);
  html = html.replace(/(<span data-count="books">)\d+(<\/span>)/g, '$1' + catalogueBookCount + '$2');
  // The site publishes British English and stamps en-GB metadata everywhere;
  // normalise the bare lang="en" used by older source pages to match.
  html = html.replace(/(<html\b[^>]*\blang=")en(")/i, '$1en-GB$2');
  // The illustrated banners that once headed the collection pages are gone;
  // the covers on each page say more about a collection than a drawing did.
  html = html.replace(/<figure class="collection-page-banner">[\s\S]*?<\/figure>\s*/g, '');
  html = addBookStructuredData(html, source);
  html = addStudyStructuredData(html, source);
  html = addAuthorStructuredData(html, source);
  html = addCollectionStructuredData(html, source);
  html = addPassageStructuredData(html, source);
  html = addPassageHeroCover(html, source);
  html = addPassageRelated(html, source);
  html = addGlobalMetadata(html, source);
  html = addDiscoveryNavigation(html, source);
  const isBookPage = Boolean(bookContext(source));
  if (isBookPage) {
    html = buildBookPage(html, source);
  } else {
    html = addAuthorPassageLinks(html, source);
    html = addEditorialCredit(html, source);
    html = addContextImageShelf(html, source);
    html = markCollectionPage(html, source);
    html = plainSpecialistShelf(html);
    html = addStudyEditionPage(html, source);
    html = addGuidePlate(html);
    html = addPassageRoutes(html, source);
    html = plainHubPage(html, pageHref(source), discovery);
    html = useHubDesign(html, pageHref(source), discovery);
    html = usePassageDesign(html, pageHref(source));
  }
  html = addReviseShelf(html);
  html = plainHeadingStops(html, source);
  html = addSiteIndexLink(html, source);
  html = addGlobalNavigation(html, source);
  html = addSeasonalTheme(html, source);
  html = addThemeSupport(html);
  html = html.replace(/href="\/assets\/seasons\.css"/g, 'href="/assets/seasons.css?v=' + seasonalStylesVersion + '"');

  if (!html.includes('/assets/site.js')) {
    html = html.replace('</head>', '<script src="/assets/site.js" defer></script></head>');
  }
  if (!/http-equiv=["']refresh["']/i.test(html) && !html.includes('/assets/auth.js')) {
    html = html.replace('</head>', '<script src="/assets/auth.js" defer></script></head>');
  }

  if (html.includes('<main') && !html.includes('class="skip-link"')) {
    html = html.replace(/<main(?![^>]*\bid=)([^>]*)>/, '<main id="main-content"$1>');
    html = html.replace(/<body([^>]*)>/, '<body$1><a class="skip-link" href="#main-content">Skip to main content</a>');
  }

  html = html.replace(/<img\b[^>]*>/gi, addImageHints);
  html = promoteFirstMainImage(html);
  html = html.replace(/<img\b[^>]*>/gi, function (tag, offset, whole) {
    // The class of the nearest element opened before the image: the cover's
    // own wrapper in every list that LIST_COVER_SIZES knows.
    const before = whole.slice(Math.max(0, offset - 400), offset);
    const wrapper = [...before.matchAll(/<(?!img\b)[a-z][^>]*\bclass="([^"]*)"/gi)].pop()?.[1] || '';
    return useBookThumbnail(tag, source, wrapper);
  });
  html = curlApostrophes(html);
  html = italiciseProseTitles(html, source);
  html = useLibraryDesign(html);
  const route = pageHref(source);
  html = useAppType(html, route);
  const plate = FRONTISPIECES.get(route);
  if (plate) html = html.replace('<main ', '<main data-frontispiece="' + plate + '" ');
  // Keep the theme-aware base stylesheet last for both generations of pages.
  if (/^\/(?:guides|passage-room|explore|play|today)\//.test(route)) {
    html = html.replace(/<link rel="stylesheet" href="\/assets\/(?:theme|library)\.css/, match =>
      '<link rel="stylesheet" href="/assets/study-design.css">' + match);
  }
  html = useProLaunch(useProApp(html));
  // Last of all, once every script and stylesheet this page will load has been
  // added: stamp each with a version taken from its contents.
  return versionAssets(html);
}

// The working pages (Revise, Explore, Today, My Library) keep the older
// stylesheets their quizzes, timeline, map and search are laid out with, and
// take the current type from library-app.css, loaded after the house rules and
// before the dark palette. Their <main> is marked al-app.
// The account pages, About, Privacy, Picture credits and the pages for a
// missing or retired address are treated the same way; on the last four
// (al-app-prose) the running text stays in the serif.
const APP_PAGES = /^\/(?:play|explore|today|my-library|account|offline)\//;
const PROSE_PAGES = /^\/(?:about|privacy|picture-credits|gone)\/$|^\/404\.html$/;
function useAppType(html, href) {
  const prose = PROSE_PAGES.test(href);
  if (!prose && !APP_PAGES.test(href)) return html;
  const open = html.match(/<main\b[^>]*>/);
  if (!open || /data-design=/.test(open[0]) || !/assets\/theme\.css/.test(html)) return html;
  const classes = prose ? 'al-app al-app-prose' : 'al-app';
  const newOpen = /\bclass="/.test(open[0])
    ? open[0].replace(/\bclass="([^"]*)"/, (whole, value) => 'class="' + value + ' ' + classes + '"')
    : open[0].replace(/>$/, ' class="' + classes + '">');
  html = html.replace(open[0], newOpen);
  return html.replace(/<link rel="stylesheet" href="(?:\/|(?:\.\.\/)+)assets\/theme\.css/, match => '<link rel="stylesheet" href="/assets/library-app.css">' + match);
}

// A page built in the current design (<main data-design="library">) loads
// navigation.css and library.css and none of the older page stylesheets,
// whose rules were written for the pages they came with.
const OLDER_STYLESHEETS = /<link rel="stylesheet" href="(?:\/|(?:\.\.\/)+)assets\/(?:styles|editorial|house|home|seasons|theme|catalogue|account)\.css(?:\?[^"]*)?">\s*/g;
function useLibraryDesign(html) {
  if (!/<main\b[^>]*\bdata-design="library"/.test(html)) return html;
  html = html.replace(OLDER_STYLESHEETS, '');
  if (!html.includes('/assets/library.css')) {
    const sheet = '<link rel="stylesheet" href="/assets/library.css">';
    html = html.includes('<script data-theme-guard>')
      ? html.replace('<script data-theme-guard>', sheet + '<script data-theme-guard>')
      : html.replace('</head>', sheet + '</head>');
  }
  return html;
}

function copyRecursive(source, destination) {
  const stat = fs.statSync(source);
  const name = path.basename(source);

  // Local environment files can contain production credentials and never belong in dist.
  if (name === '.dev.vars' || name.startsWith('.dev.vars.') || name === '.env' || name.startsWith('.env.') || name === '.npmrc') return;
  // The thumbnail manifest is a build-time lookup only; publishing it would also
  // make every original upload look referenced to the dist image prune below.
  if (name === 'book-thumbnails.json') return;

  // The Pro reader is published by scripts/build-pro.js, at an address that
  // changes with its contents; its reading page has a shell of its own.
  if (source === path.join(root, 'pro', 'app')) return copyProApp(outDir);
  if (source === path.join(root, 'pro', 'links.json')) return;
  if (source === path.join(root, 'pro', 'read', 'index.html')) {
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, useProApp(fs.readFileSync(source, 'utf8')));
    return;
  }

  if (stat.isDirectory()) {
    fs.mkdirSync(destination, { recursive: true });
    for (const entry of fs.readdirSync(source)) {
      copyRecursive(path.join(source, entry), path.join(destination, entry));
    }
    return;
  }

  if (stat.isFile()) {
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    if (path.extname(source) === '.html') {
      const html = prepareHtml(fs.readFileSync(source, 'utf8'), source);
      fs.writeFileSync(destination, html);
    } else if (path.extname(source) === '.json' && /^(?:assets|data)\//.test(path.relative(root, source).split(path.sep).join('/'))) {
      // Published data is minified, which the explorers parse faster; the
      // repository keeps the readable copy.
      const text = fs.readFileSync(source, 'utf8');
      let minified = null;
      try { minified = JSON.stringify(JSON.parse(text)); } catch { minified = null; }
      if (minified === null) fs.copyFileSync(source, destination);
      else fs.writeFileSync(destination, minified);
    } else {
      fs.copyFileSync(source, destination);
    }
  }
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const entry of fs.readdirSync(root)) {
  if (excluded.has(entry)) continue;
  if (entry.startsWith('.') && entry !== '.well-known') continue;
  copyRecursive(path.join(root, entry), path.join(outDir, entry));
}

// The painted collection banners and homepage images in assets/home/ are no
// longer shown anywhere, and the house uses no generated imagery, so they are
// not published. The files stay in the repository for the record.
fs.rmSync(path.join(outDir, 'assets', 'home'), { recursive: true, force: true });

// The homepage's seasonal heroes and weekly close readings are also published
// as fragments, which the reader's browser swaps in when the day has moved on
// since the build. Each is set as the hero built into the page is: its
// apostrophes curled and its titles in italic, as they would be on the
// homepage itself.
for (const dir of ['home-heroes', 'home-features']) {
  const fragmentDir = path.join(outDir, 'assets', dir);
  if (!fs.existsSync(fragmentDir)) continue;
  for (const name of fs.readdirSync(fragmentDir).filter(file => file.endsWith('.json'))) {
    const file = path.join(fragmentDir, name);
    const fragment = JSON.parse(fs.readFileSync(file, 'utf8'));
    const set = italiciseProseTitles('<main>' + curlApostrophes(fragment.html) + '</main>', path.join(root, 'index.html'));
    fragment.html = set.slice('<main>'.length, -'</main>'.length);
    fs.writeFileSync(file, JSON.stringify(fragment));
  }
}

// The published discovery index drives client-side related-book shelves and
// search results; point its images at the optimised thumbnails so those
// features never load multi-megabyte original covers.
const distDiscoveryFile = path.join(outDir, 'assets', 'content-index.json');
if (fs.existsSync(distDiscoveryFile)) {
  const distDiscovery = JSON.parse(fs.readFileSync(distDiscoveryFile, 'utf8'));
  for (const value of Object.values(distDiscovery)) {
    if (!Array.isArray(value)) continue;
    for (const item of value) {
      if (item && typeof item.image === 'string') item.image = optimisedImage(item.image);
    }
  }
  fs.writeFileSync(distDiscoveryFile, JSON.stringify(distDiscovery));
}

const sitemapUrls = [];
function collectSitemap(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      collectSitemap(fullPath);
      continue;
    }
    if (!entry.isFile() || path.extname(entry.name) !== '.html') continue;
    const html = fs.readFileSync(fullPath, 'utf8');
    const metadata = pageMetadata(html);
    if (metadata.redirect || metadata.noindex) continue;
    const image = html.match(/<meta property="og:image" content="([^"]+)"/i)?.[1] || '';
    const imageTitle = html.match(/<meta property="og:title" content="([^"]+)"/i)?.[1] || '';
    sitemapUrls.push({
      url: absoluteUrl(pageHref(path.join(root, path.relative(outDir, fullPath)))),
      image: image && !/\/(?:Logo|assets\/og-logo)\.(?:png|jpe?g|webp)$/i.test(image) ? absoluteUrl(image) : '',
      imageTitle: imageTitle
    });
  }
}

collectSitemap(outDir);
sitemapUrls.sort((a, b) => a.url.localeCompare(b.url, 'en'));

// Each book's record is also published as a module (export default {...}),
// which Revise loads the way it loads its own scripts. Some browsers and
// networks refuse a page's script-made requests for data while letting its
// scripts through; the JSON stays for everything else.
{
  const booksDir = path.join(outDir, 'data', 'books');
  for (const name of fs.existsSync(booksDir) ? fs.readdirSync(booksDir) : []) {
    if (!name.endsWith('.json')) continue;
    const record = JSON.stringify(JSON.parse(fs.readFileSync(path.join(booksDir, name), 'utf8')));
    fs.writeFileSync(path.join(booksDir, name.replace(/\.json$/, '.mjs')), 'export default ' + record + ';\n');
  }
}
// The service worker is stamped with a version drawn from the files it keeps,
// so a deploy that changes any of them is a new worker and a fresh cache.
{
  const workerFile = path.join(outDir, 'sw.js');
  if (fs.existsSync(workerFile)) {
    const moduleDir = path.join(outDir, 'assets', 'astor');
    const modules = fs.readdirSync(moduleDir).filter(name => name.endsWith('.mjs')).sort().map(name => '/assets/astor/' + name);
    const hash = require('crypto').createHash('sha256');
    for (const file of modules.map(name => path.join(outDir, name)).concat([
      path.join(outDir, 'assets', 'astor-study.css'),
      path.join(outDir, 'assets', 'styles.css'),
      path.join(outDir, 'assets', 'navigation.css'),
      path.join(outDir, 'assets', 'study-index.json'),
      path.join(outDir, 'sw.js')
    ])) {
      if (fs.existsSync(file)) hash.update(fs.readFileSync(file));
    }
    const stamped = fs.readFileSync(workerFile, 'utf8')
      .replace('__ASTOR_BUILD__', hash.digest('hex').slice(0, 12))
      .replace('__ASTOR_MODULES__', JSON.stringify(modules));
    fs.writeFileSync(workerFile, stamped);
  }
}

const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
  sitemapUrls.map(page => {
    const image = page.image
      ? '<image:image><image:loc>' + escapeHtml(page.image) + '</image:loc>' +
        (page.imageTitle ? '<image:title>' + escapeHtml(decodeEntities(page.imageTitle)) + '</image:title>' : '') +
        '</image:image>'
      : '';
    // Omit optional lastmod until each page has a verified content-change date.
    // A release-wide constant misdates newer pages and gives crawlers false signals.
    return '  <url><loc>' + escapeHtml(page.url) + '</loc>' + image + '</url>';
  }).join('\n') +
  '\n</urlset>\n';
fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap);
if (titleReport) {
  const unused = TITLE_PHRASES.filter(phrase => !usedTitlePhrases.has(phrase)).map(phrase => 'UNUSED PHRASE\t' + phrase);
  unused.push(...TIMELINE_LABELS.filter(label => !usedTimelineLabels.has(label)).map(label => 'UNUSED LABEL\t' + label));
  fs.writeFileSync(process.env.ASTOR_TITLE_REPORT, titleReport.concat(unused).join('\n') + '\n');
}

fs.writeFileSync(path.join(outDir, '_headers'), `# Astor Library static hosting headers.
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: frame-ancestors 'self'
  X-Frame-Options: SAMEORIGIN
  Strict-Transport-Security: max-age=31536000

/assets/*.css
  Cache-Control: public, max-age=300, stale-while-revalidate=3600

/assets/*.js
  Cache-Control: public, max-age=0, must-revalidate

/assets/*.mjs
  Cache-Control: public, max-age=0, must-revalidate

/assets/vendor/*
  Cache-Control: public, max-age=31536000, immutable

/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable

# New files arrive here with each release. While a release is spreading, a file can
# briefly be "not found", and these rules cover that answer too. A short life with a
# long background refresh stays quick and lets a wrong answer put itself right.
/assets/book-thumbs/*
  Cache-Control: public, max-age=300, stale-while-revalidate=31536000

/assets/samples/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400

/pro/app/*
  Cache-Control: public, max-age=300, stale-while-revalidate=31536000

/pro/samples/*
  Cache-Control: public, max-age=3600, stale-while-revalidate=86400

/account/*
  Cache-Control: private, no-store
  Referrer-Policy: no-referrer
  X-Robots-Tag: noindex, nofollow

`);

// Publish only the root-level images that the generated site still references.
// The repo root keeps every original upload; readers are served thumbnails, so
// unreferenced multi-megabyte originals stay out of the deploy entirely.
const referenceableExtensions = new Set(['.html', '.css', '.js', '.mjs', '.json', '.xml', '.webmanifest', '.txt', '.svg']);
let referenceText = '';
(function collectReferenceText(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      collectReferenceText(fullPath);
      continue;
    }
    if (entry.isFile() && referenceableExtensions.has(path.extname(entry.name).toLowerCase())) {
      referenceText += fs.readFileSync(fullPath, 'utf8') + '\n';
    }
  }
})(outDir);

let prunedCount = 0;
let prunedBytes = 0;
for (const entry of fs.readdirSync(outDir)) {
  if (!/\.(?:png|jpe?g)$/i.test(entry)) continue;
  const candidates = [
    entry,
    encodeURI(entry),
    encodeURIComponent(entry),
    entry.replace(/ /g, '%20'),
    entry.replace(/ /g, '%20').replace(/'/g, '%27'),
    escapeHtml(entry)
  ];
  if (candidates.some(candidate => referenceText.includes(candidate))) continue;
  const fullPath = path.join(outDir, entry);
  prunedBytes += fs.statSync(fullPath).size;
  fs.unlinkSync(fullPath);
  prunedCount += 1;
}

console.log('Static site copied to dist/ with ' + sitemapUrls.length + ' preferred addresses and image sitemap metadata.');
if (prunedCount) {
  console.log('Left ' + prunedCount + ' unreferenced root images (' + (prunedBytes / 1024 / 1024).toFixed(0) + ' MB) out of dist/.');
}

writeTermsPdf(outDir).catch(error => { console.error(error); process.exitCode = 1; });
