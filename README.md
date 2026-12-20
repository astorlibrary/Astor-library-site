# Astor-library-site
Website for Astor Library

Future additions should follow [EDITORIAL_GUIDE.md](EDITORIAL_GUIDE.md).

After adding or revising a book, run:

```sh
node scripts/rebuild-library.js
node scripts/generate-book-thumbnails.js
node scripts/build-static.js
node scripts/check-site.js
npm test
```

The first command rebuilds the full catalogue, the Explore page and the site-wide discovery index. The thumbnail step refreshes lightweight listing images for books, study editions and free resources. Do not edit the generated book cards in `library/index.html` or `explore/index.html` by hand.

`assets/content-index.json` connects book pages to matching free guides, study editions and collections. When a new guide or study edition belongs to a book, add that connection in `scripts/rebuild-discovery.js`.

`dist/` is the generated version of the site used for publishing. It is ignored by Git. Edit the source pages, rebuild it, then run the site check before publishing.

## Publishing and book links

Start each update from the current GitHub `main` branch and merge any newer work
before publishing. A cover-image upload must not be deployed from an older local
checkout. The September restoration brings the newer About page, book-led homepage
and one-book revision layout into `main` along with the catalogue updates.

Publish the complete checked source with `wrangler deploy --keep-vars`, retaining
both Astor domains and the Worker routes listed in `wrangler.toml` (`/go/*`,
`/api/*` and the retired slide-guide addresses). Verify the homepage, `/about/`, `/play/` and a `/go/` link on the live site
afterwards. Keep the published source on GitHub so the next editor starts from it.

Permanent Amazon destinations are in `worker/book-links.json`; format buttons are
in `scripts/book-formats.json`. See [docs/BOOK-LINKS.md](docs/BOOK-LINKS.md) for new
titles, Kindle editions, country fallbacks and the supplied September descriptions.

## The homepage's close reading

Under the seasonal hero the homepage prints one short passage with two of its
notes, and changes it every Monday. Nothing is written for it: the passage, the
marked phrases and the notes are read out of a close reading under
`/passage-room/`. The `closeReadings` block of `scripts/homepage.json` says which readings suit which
part of the year (date windows, the shorter one winning where two overlap) and
the order they take turns in. To feature something else, add its slug to a
window and run `node scripts/rebuild-library.js`; `ASTOR_HOME_FEATURE=<slug>`
forces one, and `?date=YYYY-MM-DD` on the homepage shows another day's.

## Search, and the three kinds of guide

The palette that opens over any page and the Search page at `/explore/` rank
the same index (`assets/search-index.json`) with the same code
(`assets/astor/search.mjs`). Results say what they are, because two things
on the site have "guide" or "study" in their names:

- **Study guides** (`/guides/`) are web pages, free to read with no account.
- **Study Editions** (`/study/`) are printed books.

Use those two names wherever one of them is mentioned. The old slide guides
under `/resources/` were retired in December 2026; they are kept outside the
build in `archive/slide-guides/` (see its `INVENTORY.md`), and the Worker
answers their old addresses from `worker/retired-guides.mjs`.

## Astor Pro

Astor Pro has a place on book pages (under the printed formats), in the
masthead's contents line (after Seasonal Library) and in the colophon, but
nothing is printed for it until Pro opens: there is no public placeholder.
Its wording, and the address it should link to, are in `ASTOR_PRO` above
`restructureBookPage` in `scripts/book-page.js`. Once `href` is set, all three
appear: the book-page place on every book that has a study guide.

## Type, colour and the house layer

The site is set in EB Garamond (in `assets/fonts/`, SIL Open Font License),
with real small capitals and old-style figures. Its palette is one paper,
three inks and one red; the decisions behind both are in
`docs/redesign/DECISIONS.md`.

- `assets/navigation.css` declares the typeface and the house tokens
  (`--h-paper`, `--h-ink`, `--h-ink-soft`, `--h-ink-muted`, `--h-rule`,
  `--h-rubric` and so on) and styles the masthead, the contents menus, the
  colophon and the search box. `build-static.js` writes the masthead and
  colophon into every page (`addGlobalNavigation`).
- `assets/house.css` loads after every page stylesheet. It points the older
  stylesheets' tokens at the house palette, sets one family everywhere but
  code, turns small uppercase labels into small capitals and removes drop
  shadows and rounded corners. New work should use the `--h-*` tokens.

## Light and dark themes

A reader's choice is kept in `localStorage` (`astor-theme`); until they make
one, the page follows the system setting.

- `assets/theme.css` holds the whole dark palette and the toggle's styles.
  `build-static.js` adds it as the last stylesheet, puts a few lines ahead of every
  stylesheet that set `data-theme` on `<html>` before first paint, and builds the
  toggle into the masthead. `assets/site.js` wires it up.
- The `--h-*` tokens have a light value in `navigation.css` and a dark one in
  `theme.css`, so they can be used bare. In the older stylesheets a colour that
  needs a dark counterpart is written `var(--token, <light colour>)`; the token is
  defined for dark mode in `theme.css`. `tests/theme.test.mjs` fails on a bare
  dark-only token, and checks every ink against every paper.
- Book covers and pictures look the same in both themes, so do not put a
  `filter` on images (the torch, a black silhouette, is the one exception).
- Print is always light.

## Study data

`data/books/<slug>.json` holds one structured record per title: plot, characters,
themes, techniques, quotations with references, timeline, settings, critical
positions and essay questions. One record feeds the study toolkit on the book
page, the generated study page, the explorers under `/explore/`, all nine
revision games, the flashcard decks and the daily puzzle, so a correction reaches every one of them in the same build.

`scripts/book-data.js` is the schema; `check-site.js` and the test suite both
run it. Every quotation must carry a `reference` and a `source` naming the
public-domain text it was checked against, or the build fails.

Themes and techniques use identifiers shared across titles. Where more than one
book uses an identifier and names it differently, `data/vocabulary.json` supplies
the canonical name for the glossary and the cross-library filters; each book
keeps its own wording on its own page. `node scripts/rebuild-vocabulary.js`
reports what is missing and `--draft` proposes entries to edit.

Adding a title to the whole platform means adding one file to `data/books/` and
running `node scripts/rebuild-library.js`. See
[docs/REDEVELOPMENT-SUMMARY.md](docs/REDEVELOPMENT-SUMMARY.md) for the full map.
