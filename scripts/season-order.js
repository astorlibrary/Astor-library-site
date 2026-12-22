'use strict';

// The order of the Seasonal Library index (/seasons/): the collection in
// season first, and the rest in the order of the year after it.
//
// The committed page keeps the season it was last regenerated in, and
// build-static.js puts the day's own season first when it runs, as both do
// for the homepage's opening feature. The site check regenerates the pages
// with ASTOR_HOME_SEASON set to the committed homepage's season, so what
// rebuild-seasons.js writes then must not depend on the day.

const { calendar } = require('./homepage-data');
const { astorHomeCalendar } = require('./home-calendar-rules');
const { buildDate } = require('./editorial-data');

// Which collection is in season on a date: the same windows and the same
// rule for overlaps as the homepage (the features in homepage.json), counting only the
// windows that belong to a collection. Between two windows (the last days of
// December, after Christmas and before the winter collection begins) the
// collection whose window ended most recently is still the one in season.
// The function is also inlined into the Seasonal Library page, so that the
// page follows the reader's own date between deploys.
function astorSeasonNow(date, calendar, rule) {
  var themes = [], i, d, r;
  for (i = 0; i < calendar.themes.length; i++) if (calendar.themes[i].season) themes.push(calendar.themes[i]);
  for (i = 0; i < 366; i++) {
    d = new Date(date.getFullYear(), date.getMonth(), date.getDate() - i);
    r = rule(d, { themes: themes, notes: [] }).theme;
    if (r) { for (var j = 0; j < themes.length; j++) if (themes[j].slug === r) return themes[j].season; }
  }
  return null;
}

// The collection that leads the index: the one ASTOR_HOME_SEASON forces, or
// the one in season on the build day. A forced feature with no collection of
// its own (New Year, Easter, Shakespeare's birthday) does not say which
// collection leads, so the page's present leader is kept when it is given.
function leadingSeason(current) {
  const forced = process.env.ASTOR_HOME_SEASON;
  if (forced) {
    const feature = calendar.themes.find(theme => theme.slug === forced);
    if (feature && feature.season) return feature.season;
    if (current) return current;
  }
  return astorSeasonNow(buildDate(), calendar, astorHomeCalendar);
}

const LIST = /(<ol class="season-entries">)([\s\S]*?)(<\/ol>)/;
const ENTRY = /<li class="season-entry[ "][\s\S]*?<\/li>/g;
const slugOf = entry => (entry.match(/ data-season="([a-z-]+)"/) || [])[1];

// The collection that leads a written index page, or undefined.
function leaderOf(html) {
  const list = html.match(LIST);
  return list ? slugOf(list[2]) : undefined;
}

// A written index page with another collection first. The entries are already
// in the order of the year, so the list only turns until that one leads.
function withLeader(html, slug) {
  return html.replace(LIST, (whole, open, list, close) => {
    const entries = list.match(ENTRY) || [];
    const at = entries.findIndex(entry => slugOf(entry) === slug);
    if (at < 1) return whole;
    return open + [...entries.slice(at), ...entries.slice(0, at)].map((entry, i) =>
      entry.replace(/^<li class="season-entry(?: is-now)?/, '<li class="season-entry' + (i === 0 ? ' is-now' : ''))).join('') + close;
  });
}

module.exports = { astorSeasonNow, leadingSeason, leaderOf, withLeader };
