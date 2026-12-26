'use strict';
// Regenerates the rooms section of passage-room/index.html.
//
// The order of readings and their metadata come from the discovery index;
// each card's copy and tint come from scripts/passage-cards.json; and the
// room a reading is shelved in is derived from the paper treatment set on
// its own page, so the hub and the pages can never disagree.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const hubFile = path.join(root, 'passage-room', 'index.html');
const cardsFile = path.join(__dirname, 'passage-cards.json');
const discovery = JSON.parse(fs.readFileSync(path.join(root, 'assets', 'content-index.json'), 'utf8'));
const cards = JSON.parse(fs.readFileSync(cardsFile, 'utf8'));

const ROOMS = [
  ['playhouse', 'Plays', 'Speeches and dialogue', 'Passages from Marlowe, Shakespeare and Webster, with the speakers’ names and numbered lines.'],
  ['verse', 'Poems', 'Sonnets, epics and other verse', 'The lines are numbered. The passage from ‘The Rime of the Ancient Mariner’ has Coleridge’s own notes in the margin.'],
  ['manuscripts', 'In the first person', 'Letters, journals and life stories', 'Passages from stories told by someone who took part in them, and from Frederick Douglass’s account of his own life.'],
  ['openings', 'Openings', 'First pages', 'How ten novels and stories begin.'],
  ['endings', 'Endings', 'Last pages', 'How four novels and stories end.'],
  ['prose', 'Prose', 'Scenes, descriptions and arguments', 'Passages from novels, essays and prose translations.']
];
const FORM = [
  ['paper-script', 'playhouse', 'Playscript'],
  ['paper-verse', 'verse', 'Verse'],
  ['paper-journal', 'manuscripts', 'Manuscript'],
  ['paper-opening', 'openings', 'Opening'],
  ['paper-closing', 'endings', 'Ending'],
  ['paper-aphorism', 'prose', 'Aphorisms']
];

function roomFor(slug) {
  const page = fs.readFileSync(path.join(root, 'passage-room', slug, 'index.html'), 'utf8');
  const classes = (page.match(/<div class="passage-paper([^"]*)"/) || [, ''])[1].split(/\s+/);
  for (const [cls, room, label] of FORM) if (classes.includes(cls)) return { room, label };
  return { room: 'prose', label: 'Prose' };
}

const groups = Object.fromEntries(ROOMS.map(([key]) => [key, []]));
discovery.passages.forEach((passage, index) => {
  const slug = passage.href.split('/')[2];
  const card = cards[slug];
  if (!card) throw new Error('No card copy in scripts/passage-cards.json for ' + slug);
  const { room, label } = roomFor(slug);
  const number = String(index + 1).padStart(2, '0');
  const search = (label + ' ' + card.small + ' ' + card.quote + ' ' + card.blurb + ' ' + (passage.search || ''))
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/"/g, '');
  groups[room].push(
    '<a class="passage-card ' + card.tint + '" href="' + passage.href + '" data-search="' + search + '">' +
    '<i class="passage-card-form">' + label + '</i>' +
    '<span class="passage-card-number">' + number + '</span>' +
    '<small>' + card.small + '</small>' +
    '<blockquote>' + card.quote + '</blockquote>' +
    '<p>' + card.blurb + '</p>' +
    '<b>Read with the notes <span aria-hidden="true">&rarr;</span></b></a>'
  );
});

const nav = '<nav class="passage-hub-nav" aria-label="Rooms"><span>Rooms</span>' +
  ROOMS.map(([key, title]) => '<a href="#' + key + '">' + title + '<small>' + groups[key].length + '</small></a>').join('') +
  '</nav>';
const sections = ROOMS.map(([key, title, heading, deck]) =>
  '    <section class="passage-room" id="' + key + '" aria-labelledby="' + key + '-title">\n' +
  '      <div class="passage-room-head"><div><span>' + title + '</span><h3 id="' + key + '-title">' + heading + '</h3></div><p>' + deck + '</p></div>\n' +
  '      <div class="passage-card-grid">\n' +
  groups[key].map(card => '        ' + card + '\n').join('') +
  '      </div>\n    </section>\n'
).join('');

let hub = fs.readFileSync(hubFile, 'utf8');
const start = hub.indexOf('    <nav class="passage-hub-nav"');
const end = hub.lastIndexOf('  </section>\n</main>');
if (start < 0 || end < 0) throw new Error('Could not find the rooms section of the Passage Room hub');
hub = hub.slice(0, start) + '    ' + nav + '\n' + sections + hub.slice(end);

const total = discovery.passages.length;
const words = { 15: 'Fifteen', 30: 'Thirty', 42: 'Forty-two', 54: 'Fifty-four', 66: 'Sixty-six', 78: 'Seventy-eight', 90: 'Ninety' };
const word = words[total] || String(total);
hub = hub.replace(/<p class="kicker">[A-Za-z-]+ close readings<\/p>/, '<p class="kicker">' + word + ' close readings</p>');
hub = hub.replace(/<p class="deck">[A-Za-z-]+ passages from drama/, '<p class="deck">' + word + ' passages from drama');
hub = hub.replace(/content="Read [a-z-]+ passages from/, 'content="Read ' + word.toLowerCase() + ' passages from');
fs.writeFileSync(hubFile, hub);
console.log('Rebuilt the Passage Room hub with ' + total + ' readings in ' + ROOMS.length + ' rooms: ' + ROOMS.map(([k, t]) => t + ' ' + groups[k].length).join(', ') + '.');
