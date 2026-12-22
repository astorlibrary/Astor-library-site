import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';

process.env.TZ = 'Europe/London';

const require = createRequire(import.meta.url);
const { leadingSeason, leaderOf, withLeader } = require('../scripts/season-order.js');
const { calendarOrder } = require('../scripts/seasonal-design.js');
const { calendar } = require('../scripts/homepage-data.js');
const committed = fs.readFileSync('seasons/index.html', 'utf8');
const days = ['2026-12-24', '2026-12-31', '2027-01-01', '2027-03-20', '2027-07-04', '2027-11-14'];

function under(env, run) {
  const names = ['ASTOR_HOME_SEASON', 'ASTOR_HOME_DATE'];
  const before = names.map(name => process.env[name]);
  const set = (name, value) => { if (value === undefined) delete process.env[name]; else process.env[name] = value; };
  names.forEach(name => set(name, env[name]));
  try { return run(); } finally { names.forEach((name, i) => set(name, before[i])); }
}
const slugs = html => [...html.matchAll(/<li class="season-entry[^>]* data-season="([a-z-]+)"/g)].map(match => match[1]);

test('a forced season leads the Seasonal Library whatever the day', () => {
  for (const ASTOR_HOME_DATE of days) {
    for (const theme of calendar.themes) {
      const lead = under({ ASTOR_HOME_SEASON: theme.slug, ASTOR_HOME_DATE }, () => leadingSeason('spring'));
      // A feature with no collection of its own leaves the page as it is.
      assert.equal(lead, theme.season || 'spring', theme.slug + ' on ' + ASTOR_HOME_DATE);
    }
  }
});

test('with no season forced, the Seasonal Library follows the day', () => {
  const expected = ['christmas', 'christmas', 'winter', 'spring', 'fourth-of-july', 'autumn'];
  days.forEach((ASTOR_HOME_DATE, i) => assert.equal(under({ ASTOR_HOME_DATE }, () => leadingSeason('summer')), expected[i], ASTOR_HOME_DATE));
});

test('the build turns the committed index to the season without changing its entries', () => {
  const lead = leaderOf(committed);
  assert.ok(calendarOrder.includes(lead));
  assert.equal(withLeader(committed, lead), committed);
  for (const slug of calendarOrder) {
    const turned = withLeader(committed, slug);
    const at = calendarOrder.indexOf(slug);
    assert.deepEqual(slugs(turned), [...calendarOrder.slice(at), ...calendarOrder.slice(0, at)]);
    assert.equal(turned.match(/<li class="season-entry is-now/g).length, 1);
    assert.equal(leaderOf(turned), slug);
    assert.ok(turned.includes('<li class="season-entry is-now al-theme-' + slug + ' '), slug + ' is not marked as in season');
    assert.equal(withLeader(turned, lead), committed);
  }
});

test('the built index lists every collection once, the first marked as in season', () => {
  const built = fs.readFileSync('dist/seasons/index.html', 'utf8');
  assert.deepEqual([...slugs(built)].sort(), [...calendarOrder].sort());
  assert.equal(built.match(/<li class="season-entry is-now/g).length, 1);
  assert.match(built, /<ol class="season-entries"><li class="season-entry is-now /);
});
