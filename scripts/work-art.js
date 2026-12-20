'use strict';

// The pictures on a work's own page: one that opens the page, and any shown
// beside its quotations; and the one that opens the work's study guide,
// chosen to sit beside the edition's rather than repeat it. The pictures, with their sources, licences and
// credit lines, are recorded in assets/art/inventory.json; this file chooses
// among them and describes them for readers who cannot see them.
//
// `focus` is where a wide crop of the opening picture should centre, as a
// CSS object-position: the opening shows a band across the picture, and the
// caption says "detail" when it does. `guideFocus` does the same for the
// guide's picture.

const fs = require('fs');
const path = require('path');

const inventory = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'assets', 'art', 'inventory.json'), 'utf8'));
const art = new Map(inventory.map(item => [item.id, item]));

const WORKS = {
  macbeth: {
    opening: 'fuseli-smith-weird-sisters-1785',
    focus: '60% 38%',
    beside: 'blake-pity-1795',
    guide: 'martin-lupton-macbeth-1828',
    guideFocus: '45% 68%'
  }
};

const ALT = {
  'fuseli-smith-weird-sisters-1785': 'Three hooded old women in profile, side by side in the dark, each with a finger to her lips, their bony hands reaching out together; a moth with a skull on its back flies at the left.',
  'martin-lupton-macbeth-1828': 'Two Highland soldiers on a rocky heath under a storm, one reaching out towards three figures vanishing into the air at the left; an army files past a loch below, with mountains beyond.',
  'blake-pity-1795': 'A naked baby is lifted from a woman lying dead on the ground by a figure riding a white horse through the night sky; a second rider streams ahead above.'
};

function picture(id) {
  const item = art.get(id);
  if (!item) throw new Error('Unknown picture ' + id);
  if (!ALT[id]) throw new Error('No description for ' + id);
  return { ...item, alt: ALT[id] };
}

function workArt(slug) {
  const work = WORKS[slug];
  if (!work) return null;
  return {
    opening: work.opening ? picture(work.opening) : null,
    focus: work.focus || '50% 50%',
    beside: work.beside ? picture(work.beside) : null,
    guide: work.guide ? picture(work.guide) : null,
    guideFocus: work.guideFocus || '50% 50%'
  };
}

// Every picture a work's page and guide show, for the picture credits.
// `places` says where each is shown.
const PLACES = { opening: 'Opens the edition’s page.', beside: 'Beside the key quotations.', guide: 'Opens the study guide.' };

function usedByWorks() {
  return Object.entries(WORKS).map(([slug, work]) => {
    const roles = Object.keys(PLACES).filter(role => work[role]);
    return { slug, ids: roles.map(role => work[role]), places: roles.map(role => PLACES[role]) };
  });
}

module.exports = { workArt, usedByWorks, picture, WORKS };
