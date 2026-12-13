# Redesign: working decisions

Private working notes (excluded from the public build). Updated as the work
goes; the draft pull request carries the summary.

## What the books themselves say

The covers are the primary reference. Across the catalogue they share:

- a flat, deep ground in a collection colour (evergreen, oxblood, slate blue,
  sage, charcoal, ivory), never a gradient;
- fine, pale line drawings scattered or framed around the title, each set of
  motifs particular to the book (candles and keys for *Jane Eyre*, oars and
  reeds for *Three Men in a Boat*);
- the house line at the head, ASTOR, torch, LIBRARY, in widely spaced capitals;
- the title in a light classical Garamond in capitals, the author in spaced
  small capitals, and "Annotated Edition · Notes by Haydn Wood" at the foot.

The site should feel like the same hand: flat colour fields, pale line work
on deep grounds, black line work on paper, Garamond capitals used with the
same restraint as the covers, the torch used as a mark and not a decoration.

## Typography

Compared in a reading test (Newsreader, EB Garamond, Libre Caslon Text,
Libre Baskerville; see `typeface-comparison.png`):

- **EB Garamond** (Georg Duffner and Octavio Pardo, SIL Open Font License),
  roman and italic, variable weight 400–800, subset to Latin and Latin
  Extended with every OpenType feature kept: real small capitals (`smcp`,
  `c2sc`), old-style and lining figures, tabular figures, ligatures,
  superiors for note numbers. Closest of the four to the cover typography,
  and the only one with true small capitals.
- Newsreader (the previous face) is a screen newspaper face with no small
  capitals or old-style figures; Libre Caslon and Libre Baskerville both lack
  small capitals and set heavy at text sizes.
- Body text is set at 21px on large screens and 19px on phones, at weight
  430 for even colour on screen, line height 1.55, measure about 64
  characters. Old-style figures in running text, lining tabular figures in
  tables, scores and ISBNs.
- Small capitals with modest spacing replace the tiny tracked uppercase
  labels. They are used for author names, navigation and bibliographic lines,
  not as decoration above every heading.
- One family for everything but code. A system face is kept only for typed
  email addresses and passwords, where a 1 and an l must not be confused.

## Colour

One paper, three inks, one red. The red is the red of a title page (the
rubric), kept for links and for the reader's current place; there is no
second accent colour in the house chrome. Every ink clears 4.5:1 on every
paper, in both themes (checked by `tests/theme.test.mjs`).

| Token | Light | Dark |
|---|---|---|
| Paper | `#fbfaf6` | `#141518` |
| Paper, sunk (colophon, panels) | `#f2efe8` | `#1c1e22` |
| Ink | `#1b1a17` | `#ebe5d9` |
| Ink, soft | `#3d3a35` | `#cfc7b8` |
| Ink, muted | `#665f56` | `#a8a194` |
| Rule | ink at 15% | ink at 16% |
| Rubric | `#9b2c1f` | `#ec8a73` |

The dark page is a blue-black rather than the earlier warm brown, so the
book covers (mostly warm, deep grounds) sit on it without merging into it.

## Masthead, contents and colophon

- The name and torch are centred, in widely spaced capitals as on the covers.
  The torch is the original artwork, sized, never redrawn; on the dark page it
  is inverted to take the ink.
- The contents line sits beneath in small capitals: Books, Study guides (both
  menus), Close readings, Revision, Seasonal Library, About. It closes with a
  thick and a thin rule, the head of a journal rather than an app bar.
- Search, My Library, Sign in and the dark page sit small at the top right.
  On phones: one line with the name, Search, the dark page and Menu, which
  opens the contents over the whole screen.
- The colophon at the foot of every page has the stacked house device (the
  original logo, used as a mask so it takes the ink colour in both themes),
  the line about the editions from the About page, the contents in three
  groups, and the imprint ("Set in EB Garamond").
- The place for a future subscription section is noted in the build code
  (`addGlobalNavigation`): one more plain link after Seasonal Library. Nothing
  is shown for it.

## Carrying the house into the older pages

`assets/house.css` loads after every page stylesheet and before the dark
palette. It points the older colour tokens at the house palette, sets one
family everywhere but code, turns the 163 tiny tracked uppercase labels into
true small capitals, removes drop shadows and rounded corners (marks that are
round because they are dots or dials stay round), shows focus in the red on
everything, and brings page titles down to a reading size. Page families that
are redesigned set their own rules on top of it.

## The nine collections on the homepage

One cover each, chosen from the existing homepage set:
Ancient & Epic (*The Odyssey*), Renaissance (*Paradise Lost*), Shakespeare
(*Macbeth*), Restoration (*Robinson Crusoe*), Romantic & Regency (*Pride and
Prejudice*), Victorian (*Jane Eyre*), American (*Moby-Dick*), Modern (*Mrs
Dalloway*), Russian (*The Brothers Karamazov*).

## Editorial presence

Quoted only from Haydn Wood's own words on the About page, with a link to
the full account. No new first-person statements.

## Slide guides

No traffic data exists in the repository: the site loads no analytics
script, and Cloudflare analytics are not reachable from this session. The
Gamma workspace keeps view counts, but they count views of the Gamma
documents, not readers of the exported slides on the site, so they are not
recorded here as a measure of popularity.
