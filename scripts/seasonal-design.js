'use strict';

// The art direction of the Seasonal Library: which historical pictures each
// collection prints, in what order, and when in the year it falls. The
// pictures themselves, with their sources, licences and credit lines, are
// recorded in assets/art/inventory.json (see docs/redesign/ARTWORK.md); this
// file only chooses among them and describes them for readers who cannot see
// them. Colours live in assets/seasons.css under .theme-<slug>.
const fs = require('fs');
const path = require('path');

const inventory = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'assets', 'art', 'inventory.json'), 'utf8'));
const art = new Map(inventory.map(item => [item.id, item]));

// What each picture shows, for its alt text. Written from the pictures, not
// from the titles, so a reader using a screen reader is told what is there.
const alt = {
  'rowlandson-bonfire-1813': 'Boys dance round a bonfire while effigies of Guy Fawkes and Napoleon hang from a gallows above the flames, and onlookers wave their hats.',
  'rowlandson-bonfire-1813-sheet': 'The whole print: the bonfire scene above, and beneath it two columns of lettered verse headed ‘Guy Faux’s Dying Speech’ and ‘Napoleon Buonaparte’s Dying Speech’.',
  'cruikshank-dee-guy-fawkes-1841': 'In a dark timbered cell, two robed men bend over a wounded man on a pallet and hold a phial to his lips.',
  'visscher-execution-1606': 'A crowded town square: the conspirators are drawn on hurdles behind horses, hanged and quartered before rows of spectators, under a lettered cartouche.',
  'leech-fezziwig-1843': 'Mr and Mrs Fezziwig dance in the middle of a crowded room hung with mistletoe while a fiddler plays and the guests look on.',
  'leech-marleys-ghost-1843': 'Scrooge sits in an armchair in his nightcap beside a candle as the chained ghost of Marley stands before him.',
  'leech-third-visitor-1843': 'A giant robed figure crowned with holly holds up a torch over a heap of Christmas food, while Scrooge in his nightgown looks on.',
  'maclise-chimes-frontispiece-1845': 'Spirits and goblins swarm round the great bells inside a Gothic bell tower.',
  'stanfield-chimes-old-church-1845': 'A church tower against a cloudy sky; below, an old man stoops to go in at the open church door. Lines of the story are printed beside the picture.',
  'doyle-chimes-first-quarter-1845': 'An opening page: a church tower in an ornamental frame above the heading ‘First Quarter’, with an old man and a child in the initial letter and the first lines of the story.',
  'doyle-chimes-third-quarter-1845': 'Goblins and spirits cluster round two great bells above a kneeling old man, beside the heading ‘Third Quarter’ and the opening lines.',
  'stothard-halloween-1835': 'Young people crowd round an old woman by a fire at night; one girl stoops to reach across the floor while the others whisper and watch. Lettered ‘Halloween’.',
  'palmer-lonely-tower-1879': 'Night: a tower with a lit window stands on a hilltop under a starry sky and a crescent moon, while shepherds rest with their flock in the foreground.',
  'palmer-weary-ploughman': 'Dusk: a ploughman leads his oxen home along a lane under a dark hill as the moon rises through the clouds.',
  'palmer-rising-moon': 'A full moon rises behind hills and cypresses as a shepherd watches over sheep resting in a field.',
  'palmer-folding-last-sheep-1850': 'Moonlight: a shepherd drives the last sheep into the fold beside a thatched cottage with a lit window, while children hold the gate.',
  'leech-winter-pike': 'On a frozen pond, a boy swings a pickaxe at the ice while an old gentleman in a muffler stands by with his fishing rod.',
  'palmer-early-ploughman-1861': 'Dawn: a ploughman drives two oxen across a hillside field beneath tall cypresses, with birds rising into a bright sky.',
  'palmer-skylark-1850': 'Early morning: a labourer leaves a cottage gate with his dog beside a field of corn, and a lark rises into the sky.',
  'greenaway-under-the-window-1878': 'A pencil study of a girl in a bonnet and frilled cape, seen from behind, walking across a field with a basket and an umbrella.',
  'leech-riverside': 'A man sits fishing on a riverbank under windblown trees, with cattle grazing in the meadow beyond.',
  'leech-hot-weather': 'A boy sits laughing in the spray from the back of a street water-cart while a girl runs up to join him.',
  'greenaway-valentine-couple-1876': 'A young woman in blue and a young man in a brown coat sit on a brick wall holding hands, framed by a border of lace paper.',
  'greenaway-valentine-doves-1876': 'Two children sit in a wheatfield, framed by a border of white doves and lilies.',
  'lace-valentine-1880': 'A pink rose in a gilt oval at the centre of a card of embossed white lace paper laid over coloured paper.',
  'homer-fireworks-1868': 'A dense crowd of men, women and children look up at fireworks in the night sky.',
  'homer-tompkins-square-1868': 'A policeman faces a large crowd of children on an open square, with firecrackers going off on the ground and houses beyond.',
  'quidor-headless-horseman-1858': 'Moonlight on a forest road: Ichabod Crane clings to his bolting white horse as the headless rider on a black horse lifts a pumpkin to throw.',
  'holst-frankenstein-1831': 'The creature sits up on the floor of a dark study among bones and an open book, staring at his own body, while Victor Frankenstein looks back in horror from the doorway.',
  'bouve-fugitives-song-1845': 'A sheet-music cover: Frederick Douglass, barefoot in a striped shirt with a bundle on a stick, flees through woods while riders follow on the far bank of a river. The dedication to him is lettered beneath.',
  'leech-chimes-new-years-dance-1845': 'A printed page: neighbours dance in the New Year, led by an old man and a stout woman in a bonnet, while a man beats a drum above them. Lines of the story run beside the picture.',
  'blake-innocence-title-1789': 'Beneath the painted words ‘Songs of Innocence’, a woman sits under an apple tree with a book open in her lap while two children lean in to read it.',
  'blake-innocence-introduction-1789': 'A hand-lettered page: the poem ‘Introduction’, which begins ‘Piping down the valleys wild’, between two columns of twisting stems coloured orange, green and blue.',
  'thomson-pride-prejudice-ch34-1894': 'In a neat parlour, Darcy stands by the fireplace, leaning forward with his hands clasped, and Elizabeth looks up at him from an armchair.',
  'rackham-grove-or-green-1908': 'Titania in a blowing blue cloak and Oberon in a red one confront each other on a windy hillside under storm clouds, with fairies crouching in the grass.',
  'nevinson-returning-to-the-trenches-1916': 'A dense column of soldiers with rifles and heavy packs leans forward on the march, drawn in sharp overlapping angles so that they run together.',
  'homer-thanksgiving-dinner-1858': 'A large family sits at a long table while a man standing at the head carves the turkey, with children eating at a small table in front.'
};

// home: the picture the homepage prints while the collection is in season.
// plates: the pictures on the collection's own page, the first at its head.
// No picture is used in both places.
// months: the spans the collection belongs to, as [first month, last month];
// day: the festival's own date, [month, day].
// ground: 'night' prints the collection's opening on a dark ground.
// shelves: where the pictures after the first hang, by shelf number (1 is
// the first shelf): `beside` stands one picture beside the shelf's books,
// `set` hangs several together on the collection's colour after them. A
// collection without it hangs them in turn (rebuild-seasons.js).
const collections = {
  'winter': { home: 'leech-winter-pike', plates: ['palmer-folding-last-sheep-1850', 'leech-chimes-new-years-dance-1845'], shelves: { 3: { beside: 'leech-chimes-new-years-dance-1845' } }, months: [[12, 2]], ground: 'paper' },
  'valentines-day': { home: 'greenaway-valentine-couple-1876', plates: ['greenaway-valentine-doves-1876', 'lace-valentine-1880'], shelves: { 1: { beside: 'lace-valentine-1880' } }, months: [[2, 2]], day: [2, 14], ground: 'paper' },
  'spring': { home: 'palmer-early-ploughman-1861', plates: ['palmer-skylark-1850', 'greenaway-under-the-window-1878'], months: [[3, 5]], ground: 'paper' },
  'summer': { home: 'leech-hot-weather', plates: ['leech-riverside'], months: [[6, 8]], ground: 'paper' },
  'fourth-of-july': { home: 'homer-fireworks-1868', plates: ['homer-tompkins-square-1868', 'bouve-fugitives-song-1845'], shelves: { 1: { beside: 'bouve-fugitives-song-1845' } }, months: [[7, 7]], day: [7, 4], ground: 'night' },
  'autumn': { home: 'palmer-rising-moon', plates: ['palmer-weary-ploughman', 'quidor-headless-horseman-1858'], shelves: { 1: { beside: 'quidor-headless-horseman-1858' } }, months: [[9, 11]], ground: 'paper' },
  'halloween': { home: 'stothard-halloween-1835', plates: ['palmer-lonely-tower-1879', 'holst-frankenstein-1831'], shelves: { 3: { beside: 'holst-frankenstein-1831' } }, months: [[10, 10]], day: [10, 31], ground: 'night' },
  'bonfire-night': { home: 'rowlandson-bonfire-1813', plates: ['visscher-execution-1606', 'cruikshank-dee-guy-fawkes-1841'], shelves: { 1: { beside: 'cruikshank-dee-guy-fawkes-1841' } }, months: [[11, 11]], day: [11, 5], ground: 'night' },
  // The four pages from the first edition of The Chimes hang together after
  // Dickens's Christmas books, where The Chimes is.
  'christmas': { home: 'leech-fezziwig-1843', plates: ['leech-third-visitor-1843', 'maclise-chimes-frontispiece-1845', 'leech-marleys-ghost-1843', 'stanfield-chimes-old-church-1845', 'doyle-chimes-first-quarter-1845', 'doyle-chimes-third-quarter-1845'], shelves: { 2: { set: ['maclise-chimes-frontispiece-1845', 'doyle-chimes-first-quarter-1845', 'doyle-chimes-third-quarter-1845', 'stanfield-chimes-old-church-1845'] }, 3: { beside: 'leech-marleys-ghost-1843' } }, months: [[12, 1]], day: [12, 25], ground: 'night' }
};
// The collections in the order of the year, from January.
const calendarOrder = Object.keys(collections);

for (const [slug, c] of Object.entries(collections)) {
  if (c.plates.includes(c.home)) throw new Error(slug + ' prints its homepage picture on its own page as well');
  const hung = Object.values(c.shelves || {}).flatMap(shelf => [shelf.beside, ...(shelf.set || [])].filter(Boolean));
  for (const id of hung) if (!c.plates.slice(1).includes(id)) throw new Error(slug + ' hangs a picture by a shelf that is not among its later plates: ' + id);
  if (new Set(hung).size !== hung.length) throw new Error(slug + ' hangs a picture by two shelves');
  for (const id of [c.home, ...c.plates]) {
    if (!art.has(id)) throw new Error(slug + ' names a picture missing from the inventory: ' + id);
    if (!alt[id]) throw new Error('No description for the picture ' + id);
  }
}

const roman = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][n] || String(n);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// "The Metropolitan Museum of Art" rather than the whole institution field.
function holder(item) {
  return item.institution.replace(/, New York$|, London$|, Washington, DC$/, '').replace(/ \(.*\)$/, '');
}
function picture(id) {
  const item = art.get(id);
  if (!item) throw new Error('Unknown picture ' + id);
  return { ...item, alt: alt[id], small: item.files['800'], large: item.files['1600'] };
}
function orientation(item) {
  const ratio = item.large.width / item.large.height;
  return ratio > 1.15 ? 'landscape' : ratio < 0.87 ? 'portrait' : 'square';
}
// One picture and a caption that names the work, the artist and where it is
// kept. sizes is the layout's own guess.
function plate(id, { sizes = '(min-width: 1000px) 50vw, 100vw', eager = false, className = '' } = {}) {
  const p = picture(id);
  const caption = '<figcaption><cite>' + esc(p.title) + '</cite>' + (p.detail ? ' (detail)' : '') + '. ' + esc(p.artist) + ', ' + esc(p.date) + '. ' +
    '<span class="season-plate-holder">' + esc(holder(p)) + '.</span></figcaption>';
  return '<figure class="season-plate season-plate-' + orientation(p) + (className ? ' ' + className : '') + '">' +
    '<img src="' + esc(p.small.path) + '" srcset="' + esc(p.small.path) + ' ' + p.small.width + 'w, ' + esc(p.large.path) + ' ' + p.large.width + 'w" sizes="' + esc(sizes) + '"' +
    ' width="' + p.large.width + '" height="' + p.large.height + '" alt="' + esc(p.alt) + '"' + (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">' +
    caption + '</figure>';
}
// The credit list printed at the foot of each collection.
function credits(ids) {
  return ids.map(id => {
    const p = picture(id);
    return '<li>' + esc(p.attribution) + ' ' +
      '<a href="' + esc(p.object_url) + '">Catalogue record</a>. ' + esc(p.licence.replace(/ \(.*\)$/, '')) + '.</li>';
  }).join('');
}

module.exports = { inventory, art, alt, collections, calendarOrder, picture, plate, credits, orientation, holder, roman };
