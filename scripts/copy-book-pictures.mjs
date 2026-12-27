// Copies the remaining book-page pictures from Wikimedia Commons into
// assets/book-context and points the pages at the copies.
//
//   node scripts/copy-book-pictures.mjs
//
// Run it from an ordinary internet connection: Wikimedia refuses most cloud
// servers. It asks for one picture at a time, waits when it is told to, and
// can be run again to carry on where it stopped. Then rebuild and check the
// site as usual.
import { existsSync, readdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pictures = JSON.parse(readFileSync(join(root, 'scripts/pictures-to-copy.json'), 'utf8'));
const folder = join(root, 'assets/book-context');
const record = join(root, 'docs/picture-sources.csv');
const agent = 'AstorLibraryPictureBot/1.0 (https://astorlibrary.com/)';
const licences = {
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/',
  'CC BY 2.5': 'https://creativecommons.org/licenses/by/2.5/',
  'Free Art Licence': 'https://artlibre.org/licence/lal/en/'
};
const pause = seconds => new Promise(done => setTimeout(done, seconds * 1000));
const cell = value => /[",\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;

async function download(picture) {
  const target = join(folder, picture.file);
  if (existsSync(target)) return true;
  const reply = await fetch(picture.url, { headers: { 'User-Agent': agent } });
  if (reply.ok && (reply.headers.get('content-type') || '').startsWith('image/')) {
    writeFileSync(target, Buffer.from(await reply.arrayBuffer()));
    return true;
  }
  const wait = Number(reply.headers.get('retry-after')) || 60;
  console.log(picture.file + ': refused (' + reply.status + '), waiting ' + wait + ' seconds');
  await reply.body?.cancel();
  await pause(wait);
  return false;
}

// Licences that ask for a link get one, and so does the page of the picture.
function credit(figure, picture) {
  const name = Object.keys(licences).find(key => figure.includes(key + ','));
  if (!name || /<figcaption>.*<a /s.test(figure)) return figure;
  return figure
    .replace(name + ',', '<a href="' + licences[name] + '">' + name + '</a>,')
    .replace(/Wikimedia Commons(?=\.<\/figcaption>)/, '<a href="' + picture.source + '">Wikimedia Commons</a>');
}

function placeOnPages(picture) {
  const used = [];
  for (const slug of readdirSync(join(root, 'books'))) {
    const page = join(root, 'books', slug, 'index.html');
    if (!existsSync(page)) continue;
    const before = readFileSync(page, 'utf8');
    const address = 'src="' + picture.url.replaceAll('&', '&amp;') + '"';
    const after = before.replace(/<figure>[\s\S]*?<\/figure>/g, figure => figure.includes(address)
      ? credit(figure.replace(address, 'src="/assets/book-context/' + picture.file + '"').replace(/ onerror="[^"]*"/, ''), picture)
      : figure);
    if (after === before) continue;
    writeFileSync(page, after);
    used.push('books/' + slug + '/');
  }
  return used;
}

let refusals = 0;
let copied = 0;
for (const picture of pictures) {
  const isNew = !existsSync(join(folder, picture.file));
  let ready = await download(picture);
  if (!ready) {
    refusals += 1;
    ready = await download(picture);
  }
  if (!ready && ++refusals >= 6) {
    console.log('Refused too often. Stop here and try again later, or from another connection.');
    break;
  }
  if (!ready) continue;
  for (const page of placeOnPages(picture)) {
    appendFileSync(record, [picture.file, page, picture.source, picture.maker, picture.licence, new Date().toISOString().slice(0, 10)].map(cell).join(',') + '\n');
  }
  copied += 1;
  if (isNew) await pause(2);
}
console.log(copied + ' of ' + pictures.length + ' pictures are stored on the site.');
