# Redesign working notes

This folder holds working material for the 2026 redesign: screenshots,
the historical artwork inventory and private planning notes. `docs/` is
excluded from `dist/` by `scripts/build-static.js`, so nothing here is
published.

## Checkpoint

The redesign starts from `main` at commit `3911d38`
("Set the remaining titles in timeline labels; fix a misquoted Kurtz line").
That commit is the untouched, recoverable state of the live site. To return
to it:

```sh
git checkout 3911d38
```

Baseline checks at that commit: `node scripts/build-static.js` builds 5,052
files; `node scripts/check-site.js` passes on 1,259 pages; `node --test
tests/*.test.mjs` passes 225 of 225 tests.

## The Folger-led redesign (December 2026)

This pass starts from `main` at `884f46b` (PR #110), the live site when it
began. `git checkout 884f46b` returns to it. The research behind it is in
`folger-research.md`; no Folger image, asset or code is in the repository.

How the pages are put together now:

- `assets/navigation.css`: the tokens (type, colour, spacing), the masthead
  and the footer, loaded on every page.
- `assets/library.css`: everything on a page whose `<main>` carries
  `data-design="library"`. The build strips the older stylesheets from those
  pages (`useLibraryDesign` in `scripts/build-static.js`).
- `assets/library-app.css`: the working pages (Revise, Explore, Today, My
  Library, the account pages) and About, Privacy, Picture credits and the
  missing-page notices. They keep the older stylesheets their quizzes, map,
  timeline, search and forms are laid out with, and take the current type
  from this file (`useAppType`). Recomposing them properly is the next piece
  of work, one page family at a time.
- Book pages: `scripts/book-page.js` and `scripts/work-page.js` (one page per
  work, combining the edition and its study guide). Pictures for a work are
  listed in `scripts/work-art.js`; only Macbeth has one so far.
- Browsing pages (catalogue, collections, hardbacks, writers, Study
  Editions list, classic literature, Passage Room index): `scripts/hub-design.js`.
- Close readings: `scripts/passage-design.js`.
- Study guides: `scripts/rebuild-guides.js`.
- Seasonal exhibitions: `scripts/rebuild-seasons.js` with
  `scripts/seasonal-data.json`.

The homepage needs no writing to stay current. Its opening feature follows
the seasonal calendar (`scripts/home-calendar-rules.js`, from
`scripts/homepage.json`), and the close reading under it changes every Monday
from the plan in the same file (`scripts/home-feature-rules.js`). The
calendar's seasons cover every day of the year (checked for 2027), and a
season with no hero written leaves the last one in place; outside its dated
windows the close-reading plan falls back to a standing order. Both are also
worked out in the reader's browser, so the page moves on between deploys.
`ASTOR_HOME_SEASON=christmas node scripts/build-static.js` previews a season
on any day.

## The refinement pass (December 2026)

`REFINEMENT.md` records the refinement of the Folger-led redesign. It covers
the changes in order of priority, the homepage schedule for one editor, the
catalogue information still needed, the artwork audit, the Astor Pro
compatibility notes, the study-guide points for editorial review and what
was tested.
