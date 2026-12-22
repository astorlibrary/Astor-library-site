'use strict';

// Writes index.html: the opening feature with its shelf of books, any
// recommendation in season, the close reading of the week, six books From the
// Library, the study guides and the way into the catalogue.
//
// Everything on the page comes from scripts/homepage.json and the catalogue's
// own records, so the homepage is changed by editing that one file and
// running `node scripts/rebuild-library.js`. The opening feature and the
// close reading are written between their markers by rebuild-seasons.js and
// rebuild-home-feature.js, which run after this; what is between the markers
// now is kept, so running this alone leaves them as they are.

const fs = require('fs');
const path = require('path');
const { fromTheLibraryHtml, picksHtml, studyHtml, browseHtml } = require('./homepage-sections');
const { write } = require('./from-the-library');

const root = path.join(__dirname, '..');
const file = path.join(root, 'index.html');
const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';

function kept(start, end, fallback) {
  const from = current.indexOf(start);
  const to = current.indexOf(end);
  return from === -1 || to === -1 ? fallback : current.slice(from + start.length, to);
}

const hero = kept('<!-- seasonal-hero:start -->', '<!-- seasonal-hero:end -->', '\n  ');
const reading = kept('<!-- home-feature:start -->', '<!-- home-feature:end -->', '\n  ');

// The six in the committed page stay those of the fortnight it was last
// written for, so that regenerating it on another day changes nothing; the
// build and the reader's browser put in the day's own.
write();
const day = process.env.ASTOR_HOME_DATE || (current.match(/data-library-day="(\d{4}-\d{2}-\d{2})"/) || [])[1];
const library = day ? fromTheLibraryHtml(new Date(day + 'T12:00:00')) : fromTheLibraryHtml();

const page = `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Astor Library | Annotated Editions of Classic Literature</title>
  <meta name="description" content="Classic novels, plays and poems in annotated paperback and hardback editions, with a free page for every book: plot, characters, background and study guides.">
  <link rel="stylesheet" href="/assets/navigation.css">
  <script src="/assets/site.js" defer></script>
</head>
<body>
<header class="site-header"></header>

<main class="home" id="main-content" data-design="library">
  <h1 class="al-hidden" id="home-title">Astor Library</h1>
  <!-- seasonal-hero:start -->${hero}<!-- seasonal-hero:end -->
  <!-- recommendations:start -->
  ${picksHtml()}
  <!-- recommendations:end -->
  <!-- home-feature:start -->${reading}<!-- home-feature:end -->
  <!-- library:start -->
  ${library}
  <!-- library:end -->
  ${studyHtml()}
  ${browseHtml()}
</main>

<footer class="site-footer"></footer>
</body>
</html>
`;

fs.writeFileSync(file, page);
console.log('Wrote the homepage.');
