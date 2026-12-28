const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const childProcess = require('child_process');
const formatReleaseData = require('./format-release-data');

const root = process.cwd();
const index = JSON.parse(fs.readFileSync(path.join(root, 'assets', 'content-index.json'), 'utf8'));
const outputDirectory = path.join(root, 'assets', 'book-thumbs');
const mappingFile = path.join(root, 'assets', 'book-thumbnails.json');
const mapping = {};
const formatImages = formatReleaseData.hardbacks.map(function (hardback) {
  return {
    type: 'hardback',
    title: hardback.title + ' hardback',
    href: hardback.href,
    image: '/' + encodeURIComponent(hardback.image).replace(/'/g, '%27')
  };
});
// Covers that appear only in the buying box on a book page (second editions,
// study editions not yet in the index).
const formatBoxImages = Object.entries(JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'book-formats.json'), 'utf8')))
  .flatMap(([slug, formats]) => formats.map(format => ({
    type: 'format',
    title: [slug, format.format, format.edition].filter(Boolean).join(' '),
    image: format.image
  })));
const items = [
  ...(index.books || []),
  ...(index.studyEditions || []),
  ...(index.resources || []),
  ...(index.passages || []),
  ...(index.teachingRooms || []),
  ...(index.subjects || []),
  ...(index.authors || []),
  ...(index.collections || []),
  ...formatImages,
  ...formatBoxImages
];
const seenSources = new Set();
const force = process.argv.includes('--force');

// Covers first made at 720px tall and since remade at 960. Browsers keep a
// thumbnail for a year, so the remade files are named afresh.
const REMADE = new Set([
  '/Bartleby%2C%20The%20Scrivener%20Main%20Cover.png',
  '/0047_1_use-the-macbeth-cover-as-the-layout-refe_kRCt5L3qXb-cGJeOBWynQA__7DuExr0SPu1UECmeZ8-gQ_cover.png',
  '/Home%20to%20Harlem%20Main%20Cover.png',
  '/image%2094.png',
  '/Keats%20Poetry%20(Main%20Cover).png',
  '/Wilfred%20Owen%20War%20Poems%20Main%20Cover.png',
  '/The%20Tower%20Main%20Cover.png',
  '/To%20The%20Lighthouse.png',
  '/Selected%20Tales%20of%20Edgar%20Allan%20Poe%20Hardcover.png',
  '/American%20Christmas%20Stories%20Hardcover.png',
  '/American%20Ghost%20Stories%20Hardcover.png',
  '/Frankenstein%20Introduced.png'
]);

// Artwork replaced under the same file name, with the date it changed. The
// date is part of the thumbnail's name, for the same reason.
const REPLACED = new Map([
  ['/A%20Victorian%20Christmas%20Hardcover.png', '2026-12-28'],
  ['/Dickens%20at%20Christmas%20Hardcover.png', '2026-12-28'],
  ['/The%20Chimes%20Hardcover.png', '2026-12-28']
]);

// sips on a Mac, ImageMagick elsewhere. Covers are resized by height so every
// thumbnail keeps the 2:3 shape of the book.
function resize(sourceFile, target, height, quality) {
  if (fs.existsSync('/usr/bin/sips')) {
    childProcess.execFileSync('/usr/bin/sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', String(quality), '--resampleHeight', String(height), sourceFile, '--out', target], { stdio: 'ignore' });
    return;
  }
  childProcess.execFileSync('convert', [sourceFile + '[0]', '-background', 'white', '-alpha', 'remove', '-colorspace', 'sRGB', '-resize', 'x' + height, '-strip', '-interlace', 'Plane', '-quality', String(quality), target], { stdio: 'ignore' });
}

fs.mkdirSync(outputDirectory, { recursive: true });

for (const item of items) {
  const sourceHref = item.image;
  if (!sourceHref || /^(?:[a-z]+:|\/\/)/i.test(sourceHref) || seenSources.has(sourceHref)) continue;
  seenSources.add(sourceHref);
  const sourceFile = path.join(root, decodeURIComponent(sourceHref.replace(/^\//, '')));
  if (!fs.existsSync(sourceFile)) throw new Error('Missing cover for thumbnail: ' + sourceHref);

  const slugSource = item.type === 'book' && /^\/books\//.test(item.href || '')
    ? item.href.replace(/^\/books\//, '').replace(/\/$/, '')
    : item.title || item.href || sourceHref;
  const slug = String(slugSource)
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase() || 'catalogue-image';
  const hash = crypto.createHash('sha1').update(sourceHref + (REMADE.has(sourceHref) ? ' 960' : '') + (REPLACED.has(sourceHref) ? ' ' + REPLACED.get(sourceHref) : '')).digest('hex').slice(0, 8);
  const fileName = slug + '-' + hash + '.jpg';
  const smallFileName = slug + '-' + hash + '-360.jpg';

  // Two sizes per cover, both made from the original upload: about 640px
  // wide (960 tall) for book pages, hero covers and retina grids, and about
  // 320px wide (the "-360" file) for catalogue cells. Consumers derive the
  // small name from the mapped path, so both files always exist together.
  // Pass --force to remake every file, for instance after changing the sizes.
  for (const [height, quality, name] of [[960, 82, fileName], [480, 80, smallFileName]]) {
    const target = path.join(outputDirectory, name);
    // A thumbnail is named after its source path, so an existing file is current.
    if (fs.existsSync(target) && !force) continue;
    resize(sourceFile, target, height, quality);
  }

  mapping[sourceHref] = '/assets/book-thumbs/' + fileName;
}

const activeFiles = new Set(Object.values(mapping).flatMap(value => {
  const base = path.basename(value);
  return [base, base.replace(/\.jpg$/, '-360.jpg')];
}));
for (const fileName of fs.readdirSync(outputDirectory)) {
  if (/\.jpg$/i.test(fileName) && !activeFiles.has(fileName)) {
    fs.unlinkSync(path.join(outputDirectory, fileName));
  }
}

fs.writeFileSync(mappingFile, JSON.stringify(mapping, null, 2) + '\n');
console.log('Generated ' + Object.keys(mapping).length + ' catalogue thumbnails.');
