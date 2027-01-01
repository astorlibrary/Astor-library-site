# Redesign: working decisions

Private working notes (excluded from the public build). Updated as the work
goes; the draft pull request carries the summary.

## The editorial pass

Haydn's brief for the second editorial and design pass asked for less: fewer
rules, almost no small capitals, italics only for titles and emphasis, no
introductions that describe what is beneath them, no counts, no labels that
repeat a heading, and a homepage that reaches the books at once. The
literary writing was not to be rewritten without review; `EDITORIAL-REPORT.md`
lists what was removed from the interface, with the originals, and flags the
close-reading prose that reads as generated, with proposals. Haydn asked for
all of them to be applied, and they were. `removed-copy.json` holds the removed seasonal, collection
and instruction copy, so it can be restored.

**What other publishers do.** Eleven publishers' and journals' homepages were
measured at 1440px. The table gives, for each homepage, the number of rules,
the number of runs of spaced capitals, and the number of italic runs:

| Site | Rules | Spaced capitals | Italic runs |
|---|---|---|---|
| Persephone | 18 | 4 | 3 |
| Slightly Foxed | 26 | 0 | 3 |
| Fitzcarraldo | 24 | 0 | 27 |
| Faber | 0 | 0 | 28 |
| Folio | 5 | 42 | 51 |
| NYRB | 12 | 4 | 2 |
| LRB | 69 | 14 | 2 |
| Paris Review | 13 | 41 | 8 |
| Public Domain Review | 8 | 0 | 12 |
| McNally | 8 | 0 | 15 |
| Pushkin | 9 | 16 | 18 |

What they share is not a look but a habit. The book's cover and its title
do the work. Copy says what a book is and stops. Rules appear where they
separate things a reader must tell apart, such as price rows and tables,
and nowhere else. Nothing was copied from them.

**Measures**, totalled across the same 36 pages at 1440px:

| | Original | First redesign (live) | This pass |
|---|---|---|---|
| Rules | 2234 | 1294 | 283 |
| Runs of spaced capitals | 368 | 314 | 4 |
| Italic runs | 130 | 1783 | 244 |
| Distinct type treatments | 728 | 687 | 546 |
| Distinct colours | 256 | 226 | 187 |
| Total page height (px) | 233,688 | 223,319 | 202,976 |
| Words before the first h2 | 5163 | 4540 | 4080 |

The underlined runs that remain are links.

The changes below are grouped by area.

**Rules and type**

- The double rule under the contents line stays.
- The rules that remain mark purchase rows, tables, forms and the
  quotation rule beside quoted lines.
- Author names, breadcrumbs and labels are set in roman.
- Italic is kept for titles, emphasis and a few editorial details, such as
  a character's role in a guide.
- Lines quoted in the study guides are now in roman, as in the text.

**The homepage**

- The headline is gone, and the visible page begins with one sentence and
  the search box.
- The `h1` is now "Astor Library", visually hidden. This is the one heading
  change on the site that affects search engines; titles, descriptions,
  canonicals and structured data are unchanged on every page (compared
  page by page against the live build).
- The first cover now sits 327px down at 1440px, against 488px on the live
  site.

**The Seasonal Library**

- The almanac chart is removed. The index lists the collections in the
  order the homepage calendar uses (`astorSeasonNow`), so the season in
  force comes first. Before, Bonfire Night came first while Christmas was
  showing.
- The collections are titled as before the first redesign, such as
  "Christmas at Astor" and "For Valentine's Day". Their `h1`s change with
  them.
- Each collection's homepage picture and its own plates are now distinct.
  Leech's *Mr Fezziwig's Ball* is on the homepage only; the Christmas page
  leads with *Scrooge's Third Visitor*.
- Rowlandson's whole sheet of the 1813 Bonfire print is no longer shown,
  because the homepage shows a detail of it. The inventory marks it
  `"shown": false` with the reason. `rebuild-seasons.js` now requires every
  other inventory picture to be used, and this one not to be.
- The arrows on the calendar's occasion links are gone.
- On phones the homepage's six-book shelf is a three-column grid instead
  of a sideways scroller, so all six books are visible.
- Shelf captions that only repeated the title are removed. The template
  now omits an empty caption.

**Close readings**

- At rest the passage reads as a printed page, with discreet superscripts
  and no underlining.
- A mark and its note light together on hover, keyboard focus or tap.
- On a phone, a tap scrolls to the note and moves focus to it.
- The rooms are called Plays, Poems, In the first person, Openings,
  Endings and Prose.

**Book pages**

- The dates in the timeline keep their column when a picture fails to
  load. The card's inner wrapper is `display: contents` for every card,
  not only those with pictures.
- The study links carry no descriptions.

**Left alone**

- The study guides' prose, apart from one *Doctor Faustus* line that repeated a superlative cut from its close reading. The close-reading prose was flagged in the report, and on Haydn's instruction every proposal was applied (see the report's *What was applied*).
- The seasonal collection descriptions, which double as meta descriptions.
- The wording in Revise and My Library, beside Astor Pro work.
- "Free study guides" and "Open all year", at Haydn's request.

## The second pass

Haydn's review of the first pass kept the centred masthead, the double rule
under the contents line and the nine collections on the homepage, and asked
for: larger titles and headings; less tiny spaced uppercase, with more
variety in author names, breadcrumbs, controls and buttons; a little of the
old warmth in the paper and the old deep burgundy for the actions that
matter and every link to buy; a more deliberate homepage opening; book pages
recomposed as a printed publisher's catalogue presents one edition; and more
difference between kinds of page. The sections below are updated in place;
the new ones are *The type's three voices*, *Book pages*, *Collection pages*,
*The indexes*, *Search* and *The reference tools*, and *The study guides*
gains *A guide's opening page*.

## What was taken out

Haydn's third note: remove what is unnecessary, and stop explaining and
reassuring. Withdrawn, each with a permanent redirect in `_redirects` and a
check in `check-site.js` that the pages and links stay gone:

- the twelve subject guides and their index (`/subjects/*` to `/guides/`);
- the reading routes, which the site also called reading lists
  (`/reading-routes/*` to `/library/`);
- the editorial standards page (to `/about/`) and the site index (to
  `/explore/`, whose "Everything, by name" lists the same pages).

Book pages lose their Subject row; the subjects stay in the data only as the
genre in each book's structured data. Close readings lose the "Read the
tragedy guide" buttons; the retired slide guides that redirected to a subject
now go to Shakespeare or Ancient & Epic.

Lines cut because they explained or reassured: "free to read here with no
account", "every quotation has been checked against a named text", "each one
covers …", "Free on the web" in search results, "The summaries are our own",
"checked for use by a commercial publisher", the book pages' "Dates and
publication details are checked against the sources listed", About's *How
the facts are checked* and *What needs an account*, and the account page's
"Nothing on the site" aside. Intros on the guides, Study Editions, hardbacks,
All books, close readings and quotations pages are now a line each. The
privacy notice keeps the wording Haydn approved, less its mention of subject
pages.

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
  labels, and since the second pass they are kept for the house's own
  headings only (see *The type's three voices* below).
- Titles are larger than in the first pass: a page title runs from 38px to
  60px, a collection's name to 88px, and a book's title on its own page to
  92px, which is the largest type on the site after the masthead.
- One family for everything but code. A system face is kept only for typed
  email addresses and passwords, where a 1 and an l must not be confused.

### The type's three voices

The first pass put small capitals almost everywhere a label stood, which
made a new formula of its own. Now the type speaks in three voices, each
with its own work, and the lists in `assets/house.css` do not overlap:

- **Small capitals** for the house's own headings only: the masthead's
  contents line, the collection names (in the catalogue, on the homepage and
  in the index of guides), running heads, speakers' names in the texts, the
  almanac's months and the seasonal plates' numbers.
- **Italic** for the editor's labels: the kind of a thing, its period, a
  caption, a kicker, the author's name under a title, the note under a
  search field.
- **Roman** for what a reader does or counts: breadcrumbs, buttons, form
  labels, tabs, filters, figures, dates and the utility links at the top
  right.

A sweep of 33 pages for text still set at weight 650 or more, or in tiny
tracked capitals, found the last of the old controls: the Keep and Remove
buttons, the quotation explorer, the timeline's switches, the close
readings' ways on and the account page's danger button. They are now in the
roman voice.

**Titles that head an entry.** A book's title heading its own entry, beside
its cover, was set two ways: in italic on the collection pages, the Study
Editions and the Hardbacks, and in roman in the catalogue, on the writers'
and subjects' pages and in the seasonal collections. It is now italic in all
of them, as titles are in the text, and so is a title named in a seasonal
collection's opening ("Then *American Christmas Stories* and *A Victorian
Christmas*"). Lists that are an index of links keep the roman: the guides,
the search results, the Shakespeare table and the homepage's six books for
the season, where each title sits under its note in italic. The reading
routes' books and the shelf of editions that closes each close reading are
entries of this kind, a cover with its title beneath, and take the italic
too.

## Colour

One paper, three inks, one burgundy. The burgundy is the original site's
deep wine, restored in the second pass in place of the brighter rubric red:
it is the ground of the actions that matter most on a page (Search, Start,
Sign in) and of every link to buy a book, and the colour of links and the
reader's current place. There is no second accent colour in the house
chrome. The paper is warmer than in the first pass, closer to the original
site's, without its pink. Every ink clears 4.5:1 on every paper, in both
themes (checked by `tests/theme.test.mjs`).

| Token | Light | Dark |
|---|---|---|
| Paper | `#f9f4ed` | `#141518` |
| Paper, sunk (colophon, panels, the GCSE band) | `#f1eae0` | `#1c1e22` |
| Paper, raised | `#fffcf7` | `#23262b` |
| Ink | `#1f1b18` | `#ebe5d9` |
| Ink, soft | `#3f3933` | `#cfc7b8` |
| Ink, muted | `#645b51` | `#a8a194` |
| Rule | ink at 15% | ink at 16% |
| Burgundy (links, rubric) | `#6e1f2b` | `#e8a6b0` |
| Burgundy (action ground) | `#6e1f2b`, `#561821` on hover | `#7d2a37`, `#93394a` on hover |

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
- The section one is in is marked once: in burgundy, underlined, on the
  contents line. The Search page is marked only by Search at the top right;
  it had also marked the Study guides menu, because the menu's reference
  column lists it, which gave the page two marks and set a search of the
  whole site under the guides.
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

## The homepage

Three parts, in the order of a periodical's front pages:

1. **The house and its books.** Recomposed in the second pass on the same
   nine-column grid as the row of covers beneath it, so the opening reads as
   one composition: the line saying what Astor publishes runs across the
   top, then the short deck over five columns and the search over the other
   four, with three searches to try under it (a line of *Macbeth*, the
   Gothic, Austen). The search is no longer stranded on its own; it is the
   partner of the deck, the same width as the four covers beneath it. Then
   the head of the shelf, with "See all the books" and "Free study guides",
   and one cover from each of the nine collections in a single row, each
   named beneath (collection in small capitals, title in italic) and linking
   to the collection. On a tablet the nine run five and four; on a phone
   three by three, so all nine are always shown. There is still no line of
   catalogue statistics.
2. **The seasonal supplement**, described under the Seasonal Library below.
3. **The close reading of the week**, set as a page of an annotated edition:
   a running head, the heading and ways on in the inner column, the passage
   in the text block with its two marked phrases, and their notes in the
   outer margin. Notes are numbered in red figures, not in filled circles.
   On a tablet the notes run in two columns under the passage; on a phone
   they follow it. Between 1000px and 1200px, where three columns left the
   introduction about twenty characters wide, the heading and ways on keep
   the inner column and the notes go under the passage in two columns, as
   on a tablet. The weekly rotation, the passages and the notes are
   unchanged and still read from the close readings themselves.

A development-only page, `docs/redesign/seasonal-preview/index.html`
(rebuilt by `node docs/redesign/seasonal-preview/build.js`), prints all
sixteen seasonal variants in calendar order with their dates, with a light
and dark switch. It opens straight from the file and is outside the build.

## The Halloween dress

From 1 to 31 October every page carries a slim ribbon above the header and
the books on the Halloween shelf carry a line above the author's name. Both
are now set in the house manner, in the Halloween collection's own night
colours: the name in small capitals, the note in italic, the link in small
capitals. The drawn bat, the pumpkins (including the one laid over catalogue
covers), the glowing torch, the bats in the header and the churchyard
skyline in the footer are gone, with their three SVG files. The dates, the
switch that turns the dress on and off without a deploy, and the
`?season=halloween` preview are unchanged. The line on book pages was not
appearing on the current book-page layout; it is restored.

## The nine collections on the homepage

One cover each, chosen from the existing homepage set:
Ancient & Epic (*The Odyssey*), Renaissance (*Paradise Lost*), Shakespeare
(*Macbeth*), Restoration (*Robinson Crusoe*), Romantic & Regency (*Pride and
Prejudice*), Victorian (*Jane Eyre*), American (*Moby-Dick*), Modern (*Mrs
Dalloway*), Russian (*The Brothers Karamazov*).

## The catalogue

All books has two views of the same list, and remembers which one a reader
last chose:

- **Covers.** The covers are the catalogue's best asset, so they lead: six
  to a row on a wide screen, five, four or three on a tablet, and two on a
  phone. Under each are the collection in small capitals, the title, the
  author in italic and, where there is one, a link to the study guide.
- **List.** A bibliographic list, one entry to a book: a small cover, the
  title and author, the collection, the formats it is sold in (paperback,
  hardback, Kindle, study edition, read from `scripts/book-formats.json`)
  and the study guide. On a phone each entry stacks under its cover.

Search, the nine collection filters and the study-guide filter work on both
views. On a phone the filters scroll sideways, as before. The view switch is
hidden until the script runs, so without JavaScript the page is simply the
covers.

## Book pages

A book's page is now set as a printed publisher's catalogue sets one
edition, in the order a catalogue entry is read:

1. **The plate.** The cover stands on a field in its own colour (the ground
   of its cover, read from `assets/edition-colours.json`, a little deeper so
   the cover's edge shows). A pale cover, such as the Shakespeare ivories,
   stands on a wash of its own accent colour instead. On a large screen the
   cover stays in view while the entry is read. Every book has its own
   field, so no two pages look alike, and nothing is added that is not
   already on the book.
2. **The entry.** The author in italic, the title large (up to 92px), the
   deck, then *The Astor edition*: the formats with their pages, dates and
   ISBNs, and the links to buy in burgundy.
3. **The work.** Bibliographic particulars from the study records, set as a
   catalogue's small table: when it was written, first published (or first
   printed, before 1700), its form, its setting, its length, its collection
   and its subjects. For prose, the opening line follows under "How it
   begins", verified against the source text; verse and plays are left out
   because their records store the lines run on.
4. **The chronicle.** Its history (composition, publication, performance)
   as a dated chronicle, the years in burgundy in the margin, the period
   illustrations beside the entries they belong to with their captions.

Every purchase URL and ISBN is unchanged (checked against the checkpoint:
542 links and 233 ISBNs on 218 pages, none missing).

A Study Edition's page is set as the same kind of entry. Its cover is a
painting rather than a flat ground, so the page is not printed in the
cover's colour (measured, the covers' colours come out as browns and
olives); every Study Edition stands on one deep plate, as a picture is set
in a catalogue. The bulleted list of contents is a ruled list under "In this
edition", and beneath it the buying line is set as the formats are on a
standard edition's page, now with the edition's pages, date and ISBN. Those
come from the same record in `scripts/book-formats.json` that the standard
edition's page already shows; they were missing from the Study Edition's
own page. The ways on to the standard edition and the free guide follow,
and the breadcrumb now starts from All books.

## Collection pages

A collection's page is set as a section of the catalogue: its name large
opposite the account of what it holds, a rule, then its books in two
columns of entries, each with its cover, title, author, a short note and the
links to buy. On a phone the entries are one column.

The Shakespeare page holds forty-four editions. Its panel listed them by
genre, but the entries below ran in the order they had been added to the
catalogue: *Julius Caesar*, *Romeo and Juliet*, *Henry VI, Part 3*, *Much
Ado*. The entries now follow the panel. There are five sections, Histories,
Comedies, Tragedies, Late plays and Poems, each in the panel's alphabetical
order. Each section opens on an ink rule with its name set large and its
count in italic beneath it. The two poems' existing note stands beside the
Poems heading. Each genre name in the panel leads down to its section, and
the panel's five genres now run across the page instead of four with the
poems turned under the histories. Every entry had repeated "William
Shakespeare" under its title as a link back to the same page, so the name
is left out here. The cards are moved whole, so every link to buy is kept.
The source file is unchanged; the build does the grouping.

The Shakespeare page's two sister shelves, the scholarly editions and the
Apocrypha, were still in the previous design. Each opened on a navy or
burgundy banner of fanned covers with two buttons, then a strip of bold
figures, a section heading and boxed cards with two or three buttons each,
in small sans-serif type. They are now set as the main page is: the title
large opposite its account, the three Shakespeare shelves beneath, an ink
rule, then the editions as entries in two columns. "The Astor Shakespeare"
stands as an italic line over "Scholarly Editions"; the heading's words are
unchanged. An Apocrypha volume's number stands over its title in the rubric.
A scholarly edition shows its own cover, and its standard counterpart is a
link beside the link to buy. The figures strip and the section heading's
filler sentences are gone; the one useful note (that every standard edition
is still on sale) joins the deck. The site checks read the source pages,
which are unchanged; the build recomposes them.

A scholarly edition's page, and an Apocrypha volume's, had its breadcrumb,
its collection line and its closing link all pointing at the main
Shakespeare page, which does not list it. They now lead to the shelf that
does: "Shakespeare Apocrypha" or "Shakespeare: Scholarly Editions" (the
shelf's own title without the house name).

## The indexes

The study guides, close readings and writers were each a single narrow
column down the left of the page. Each is now set as the kind of page it is:

- **Study guides** is a reference index. The title and introduction on the
  left, the search for a guide on the right as a ruled line; the GCSE set
  texts on a tinted band with their key quotations and themes; then every
  collection's guides in three columns, the collection's name in small
  capitals in the margin.
- **Close readings** is an anthology's contents. A centred title page, the
  rooms as a line of contents in italic between a rule and a double rule,
  then each room with its name and description held in the margin while its
  quotations run beside it in two columns.
- **Writers** is a biographical dictionary: the section names in the margin,
  the biographies in two columns, the full list of writers in three. The
  **subjects index** is set beside it the same way.
- **A writer's page and a subject guide** are monographs with side heads.
  The name runs large with the chronology beside it. Below, each section's
  heading stands in the margin and stays in view while its prose, points,
  books and passages run across the rest of the page. The page's three
  columns are shared by every section (CSS subgrid), so the margin is one
  line from top to foot. A subject guide no longer repeats four of its books
  in a strip at the foot, because its own shelf already lists every one.
- **Hardbacks** is arranged by collection: each collection's name in small
  capitals in the margin, with a line on what it holds, and its hardbacks in
  two columns, shown in their own (illustrated) hardback covers.
- **The reading lists** open with a numbered contents. Each question follows
  with its account in the margin and its four books across the page.
- **The site index** had inline styles that drew every entry as a bold
  tile. Its sections are now named in a contents line in italic, and each
  section has its name in the margin and its entries in three ruled columns.
- **The site index** now has its title at the size of the other reference
  pages, and its account of what it holds no longer sets the figures in
  bold. Its two actions stay boxes, as the house sets actions.
- **Classic literature**, the guide to the catalogue, was one narrow column
  down the left of the page. The title now runs large opposite its account
  (the deck, then how to search the books, as one column), and each section
  has its heading in the margin: the nine collections in two ruled columns
  beside it, then the editions and the other ways to browse.

The side head is the house's way of setting a reference page. A book's page
(the plate), the homepage (the nine-column opening), the close readings
(centred contents) and the Seasonal Library (the almanac) each keep a form
of their own, so the variation runs between kinds of page, not within one.

Where the side head sits beside its entries, the section's own rule now heads
the first row by itself. Each entry carried a rule above it, so the first row
drew a second, lighter rule a line below the section's, which read as a
stutter; the entries' rules now begin with the second row. This holds on
Writers and the writers' pages, Subjects and the subject guides, the site
index, Hardbacks and the offline page. When the side head stacks above its
entries, on tablets and phones, the first rule stays, between the heading
and the list.

## Search

Before anything is typed, search shows three ways in, set large, and the
rest of the site as a list; that is unchanged. The results were a single
narrow column down the left of the page. They are now set as an index:
each kind of result (books, study guides, close readings, quotations,
characters and so on) has its name in the margin, with a line in italic on
what it takes to open it, and its rows run in two columns. The rows read
across, then down, so the order of relevance survives. Book rows carry a
larger cover, and the line under every title is in italic, as author names
are elsewhere; it stops at three lines so that an anthology's ten writers
do not stretch the row (the book's page lists them all). The title and
field do not move when results appear: the search runs as you type, and a
field that jumped at the first letter would move out from under the cursor.
On a phone the names sit above their results in one column.

Before a search, the page keeps its form: the three main ways in, the rest
of the site in two ruled columns, the reference tools on one line and
everything by name folded away. Its notes are now in italic at reading size
rather than 14px sans, and each folded list opens with a burgundy sign at
the right, as the map of settings opens its books, in place of the
browser's triangle; its count is in italic old-style figures.

The search box that opens over any page from Search at the top right had its
heading, "Search Astor Library", in bold italic, the browser's weight for
the element it is set in; it is now italic at the normal weight, as labels
are. The button that clears a search field was the browser's own, a bright
blue cross in Chromium, in the box and in every search field on the site; it
is now a cross in the muted ink that turns burgundy when pointed at.

## The reference tools

The tools under Explore shared one opening and one form: a single list
across the full width, in small type. Each is now set as the printed
reference work it is.

- **Literary terms** is a glossary. The alphabet runs across the page as a
  thumb index between a rule and a double rule. Each letter stands large in
  burgundy in the margin and stays in view while its terms run beside it at
  a reading measure. To make that possible the script now groups each
  letter's terms in a section labelled by its letter; the letters keep
  their ids, so the alphabet's links are unchanged.
- **The timeline** is a chronology. Each century takes the margin and
  stays in view. The year is in burgundy old-style figures, then the book,
  with its writer and form in italic on one line with the button that opens
  its own dates. The view of every date shares the layout. The book named
  in each date's line is now underlined as well as coloured, because in
  dark mode the colour alone was too close to the words beside it. A
  book's opened dates keep a date before Christ ("1184 BC") on one line,
  where its column used to break it in two, and on a phone they run back
  under the year across the whole column instead of three indents deep.
- **Every quotation** is set as a guide sets its key quotations: the line
  large with its source in italic beneath, and the note on it (where it
  comes, what it does, its themes and techniques, the link to the guide,
  Keep) in the margin beside it. The script wraps each card's line and note
  in their own groups. The note still follows the line in the reading
  order.
- **Themes across the library** takes the glossary's type. Each theme's
  books, a run of titles, are set in italic, as titles are.
- In all four the search is a ruled line with its label in italic.
- **Two books side by side** is set as the facing pages of a parallel
  text. The two choosers stand over their columns with the swap between
  them. The pair's title is centred between a rule and a double rule, with
  *and* in italic. Each section is named in italic between two short rules,
  and the themes both guides share are named in roman a step below. The two
  books run either side of one centre rule; each column is headed by its
  book's title (a link to its page) and author, and its facts are a ruled
  list of terms. The boxes and the bordered list items are gone, and the
  closing buttons are burgundy links. On a phone the columns stack with a
  rule between them. The sentence naming the shared themes used to
  lowercase them, which also lowercased the names in them ("pooter's
  self-portrait"); it now quotes each heading as the guide writes it and
  counts in words.
- **An opened theme or literary term** shows each book's note. The notes
  were cards with a burgundy bar along the top, four to a row on the themes
  page, with their accounts in small type and their quotations under a thick
  burgundy bar. They are now entries under a hairline, at most three to a
  row, with the account at reading size, the title in ink and the quotation
  under the thin rule a quotation has in the revision rounds. The source now
  reads "The Picture of Dorian Gray, Chapter X" with a comma, where the title
  used to run straight into the place.
- **The map of settings** and **the character maps** keep their forms.
  Their hints under the map ("Tap a marker…") are in italic at reading
  size rather than 13px. On the map of settings the place names are in roman
  rather than bold, and each book's count of places now sits at the right,
  beside the sign that opens it, so the counts read down one column instead
  of floating in the middle of each row. The names inside the character
  maps' drawings were bold at 13px; they are now in roman at 15px (13px on a
  phone), which holds them against the lines as well without the weight. The
  drawing measures each name as it is set, so the larger names still clear
  one another.
- **The quotation explorer, once filtered,** lists the filters in force
  as small buttons that remove them. They were 13px bold sans with a 13px
  bold "Clear all"; they are now in roman at the size of the other
  controls, in the rubric, with a book's name in italic. The button that
  clears the search showed the search ("“blood” ×") but was named only
  "Clear the search", so a reader using voice control could not ask for it
  by what they saw; its name now includes the term.

## Astor Pro

Astor Pro stays in the architecture and nowhere else. The "Astor Pro —
coming soon" panel is gone from every book page. One setting, `ASTOR_PRO` in
`scripts/book-page.js`, holds Pro's name, wording and address. While the
address is empty nothing is printed anywhere. Once it is set, three places
appear together: Pro in the masthead's contents line after Seasonal Library,
a line in the colophon's Study group, and a note on every book page with a
study guide, linking to that book's text. The contents line was checked with
Pro switched on at every width from 1024px to 1920px and in the phone menu;
it still fits on one line.

What Pro can attach to is already there and stable: the guides' key
quotations carry permanent ids (`#astor-quote-fair-is-foul`), the close
readings number their notes, book and guide addresses are unchanged, the
margin-note layout of the guides and the weekly close reading is the one a
digital text would use, and My Library's browser store is versioned
(`astor-library-v1`) so it can be carried into an account later. No price,
plan or sign-up is assumed.

## The painted collection banners

The nine painted collection banners (`assets/home/*.jpg` and the matching
images at the root) are no longer shown anywhere. They were the pictures
behind the collection names in the old browse menu and in search. Search
now shows each collection's representative cover, the same one the homepage
uses. The banners are left out of the published site. The files themselves
stay in the repository, so nothing is lost.

## Editorial presence

Quoted only from Haydn Wood's own words on the About page, with a link to
the full account. No new first-person statements.

## Slide guides

No traffic data exists in the repository: the site loads no analytics
script, and Cloudflare analytics are not reachable from this session. The
Gamma workspace keeps view counts, but they count views of the Gamma
documents, not readers of the exported slides on the site, so they are not
recorded here as a measure of popularity.

Two sentences outlived the guides. The classic-literature page listed, as
its last way to browse, "to Shakespeare, Victorian novels, poetry and drama
(a free account opens each one after its first three slides)": the link to
the guides had gone, but the sentence had stayed. The account confirmation
page still said "Your resource will reopen after confirmation. The first
three slides remain available as a public preview at any time." The first
is removed. The second now says what the confirmation does, as read from
`assets/account.js` and the Worker: the reader is signed in and taken back
to the page they signed up from, or to their account. Nothing in the
account scripts changed. `check-site.js` now fails on that wording as well
as on the guides' names and addresses.

## The Seasonal Library

**The index as an almanac.** The directory opens with a year chart: one row
per collection, a bar across the months it is in season and a mark on the
day for the dated festivals. The calendar data that already drives the
homepage draws it, so the chart cannot drift from the scheduling. Below it
the nine collections run in calendar order, except *Bonfire Night*, which
leads at full width with the house anthology, *A Victorian Bonfire Night*,
beside it.

**Each collection as a publication.** A collection page now reads like a
small illustrated supplement: a ground colour and accent of its own, a lead
plate beside the title, a "Begin with" note naming the first three books,
numbered sections (I, II, III) with further plates set between them, the
close readings and study editions, the existing reading note with its
sources, a list of the pictures with their rights, and the almanac again at
the foot. Four collections are printed on a night ground (Halloween, Bonfire
Night, Christmas, Fourth of July) and five on a paper ground. In dark mode
the paper grounds turn to a dark tint of the same hue.
In the almanac at the foot, the collection one is reading is marked in the
burgundy, as the navigation marks the current page, rather than in bold.

**Pictures, not ornament.** The pictures are the 27 public-domain engravings,
etchings and watercolours in `ARTWORK.md`, each captioned as a plate with
its artist, date and holding institution. Every one is used, and the build
fails if one is left out. Christmas uses Leech's plates for *A Christmas
Carol* and the Maclise, Stanfield and Doyle plates for *The Chimes*. The
drawn seasonal motifs (`scripts/seasonal-art.js`) are gone.

The short account under each numbered section printed its titles in roman
("The Turn of the Screw opens with ghost stories…") while the collection's
introduction above set them in italic. The site sets titles in italic at
build time but leaves anything inside a `<header>` alone, and the section
heads were headers. They are now plain blocks, so their titles are set like
the rest of the page's prose (23 titles on four collection pages). Halloween
keeps its own exclusion from that pass.

A search of every page for catalogue titles left in roman inside a header
found three more, in two kinds of line that are prose though they sit in a
page's header: a guide's "Written ..." line (*The Call of the Wild* on
*White Fang*'s guide, *The Willows* on *The Wendigo*'s) and a collection's
opening sentence (*Love's Labour's Lost* on Spring). The title pass now
reads those two lines and no other part of a header, so labels such as
"Twelfth Night" the festival in the Christmas kicker stay as they are. Two
phrases add *The Idler*, a magazine whose name is also a word, where
Carnacki's stories first appeared; the guide's line had set *The New
Magazine* in italic beside it in roman.

The homepage's seasonal heroes and weekly close readings are also published
as fragments, which the reader's browser swaps in when the day has moved on
since the build, and the title pass had never read them: only the one built
into the page that day had its titles in italic. The build now sets each
fragment as it sets the page, which puts 39 titles in italic (*Love's
Labour's Lost* in the Spring hero, *Pride and Prejudice* at Easter, and the
book named over each close reading, as the page built that day names it).

A comparison of every title the build sets in italic, page by page, against
`main` found one more loss, and it was this branch's own: when the close
readings and study editions at the foot of each collection were recomposed,
the line describing each became a `<span>` inside its link, which the title
pass does not read ("The opening of Ethan Frome", "The vision of Pan in The
Wind in the Willows"). It is a paragraph again, so those titles are in
italic as they were. Every other title `main` sets and this branch does not
was on the retired slide guides or in the lines that listed them.

**Picture credits.** A new page, `/picture-credits/`, lists every picture
with its medium, catalogue record, licence and the basis for the attribution,
and is linked from each collection and from the colophon.

**The homepage supplement.** The seasonal band on the homepage is set in the
same way: a running head ("The Seasonal Library" and the dates), the
collection's kicker, title and deck, its lead plate and the shelf of six.
The seven calendar features that are not collections (New Year, World Book
Day, World Poetry Day, Easter, Shakespeare's birthday, Remembrance and
Thanksgiving) carry no picture. When a kicker opens with the same date as the
running head, the band drops it, so the date is printed once.

The band used to set three of the six books large and then all six again in
the shelf beneath, so in fifteen of the sixteen bands the same three covers
appeared twice within one screen. Each book now appears once. In a season the
six stand under the copy, beside the plate, as a short list (a small cover,
the line on why, the title) that ends level with the plate's caption; between
1000px and 1200px they run under copy and plate together, three across. In
an occasion the six stand where a season prints its plate, in two rows of
three. On a phone the shelf still scrolls sideways under the copy and plate.
The three "hero" books stay in the data, where the collection pages use them.

**What did not change.** The nine URLs, the scheduling, priority and overlap
rules in `home-calendar.json`, the book lists, close readings, study
editions, reading notes and the structured data are as they were.

## The study guides

**A guide's opening page** (second pass) is set as the title page and
contents of a printed guide. The author in italic, the title at the size of a
book page's, "A study guide" under it, the summary and dates, and the cover
on a plate of the edition's own colour, the same plate the book's page uses,
taken from `scripts/edition-colours.json` (dark covers on a deepened ground,
pale ones on a tint of their accent). The six parts follow across the whole
width as a contents in three columns: a large burgundy old-style figure,
the part's name at heading size and, in italic, what it covers ("Five acts,
scene by scene"; "22 lines, each with its reference and analysis"). On a
phone the plate comes first and the contents runs in one column. The margin
contents on every chapter page uses the same burgundy figures, so the pages
of a guide read as one book.

**Margin notes.** On a wide screen (1180px and up) a guide is set like an
annotated page: the line itself in the measure and the analysis in a margin
column beside it, starting level with the line it explains. This applies to
the key quotations (reference and speaker to the left, the line, then the
analysis in the margin and the themes under it), the characters (their key
lines in the margin), What happens (the lines from each scene in the
margin), the themes (the note on each piece of evidence beside it), and Form
and language, where each term's definition stands in the margin level with
it, as a glossary sets its definitions, and the measure keeps how the book
uses the term and the example; it had been the one part of a guide set in a
single column with the margin empty. The Context page uses the margin too:
the chronology keeps to the measure, the map's key stands beside the map as
an atlas sets one, and each critic's account runs in the measure with the
work it comes from in the margin, level with the critic's name. Between 900
and 1180px there is not room for a third column, so the notes sit under the
lines as before.

**Finding one's way on a phone.** The index of acts or sections at the top of
each part now stays at the top of the screen while one reads, and marks the
section one is in. Two buttons beside it, Previous note and Next note, step
from one quotation, character, scene or piece of evidence to the next and move
the keyboard focus there, so the notes can be read in order with a thumb.
Without JavaScript the index is a row of plain links and the buttons are not
shown.

**The small type.** The furniture around the notes was still in 13–15px,
some of it bold: each quotation's line reference, speaker and Keep, the
note on where the line comes, its themes, the ways about the page and their
counts, the themes to filter by, the folded list of every line, Mark as
read, the line each theme cites, the edition and Revise under the contents,
and Previous and Next. It now takes the house's voices at reading size:
references in burgundy roman (lining figures, which read as numbers where
old-style figures made "1.1.12" look like capitals), speakers, notes and
labels in italic, controls in roman. The themes to filter by lose their
boxes and read as a line of links, the chosen one in burgundy; the folded
list opens with a burgundy sign rather than the browser's triangle.

**The Context page's chronology and places.** The last bold on the site was
here: each date and its event in semibold, run into the account of it, and
the place names under the map. A chronology is now set as a printed edition
sets one: the year in roman figures, the event in roman on its own line in
the ink, and its account beneath in the softer ink, the way the critics
further down the page are set. The place names take the same roman.

**What did not change.** Every guide URL, the content, the structured data,
Keep, Save and Mark as read, and the reading progress stored in the browser.
One small fix: a kept quotation now keeps its line breaks, as " / ", where
before the lines ran together. Quotations already kept are left as they are.

## Close readings

Each close reading is now set as a page of an edition, the same way as the
weekly close reading on the homepage. A running head sits over the passage,
which fills the text block. The numbered notes sit in the outer margin, and
the note being read carries a red rule. The marked phrases are ruled beneath
in red with a plain note number. This replaces a tinted sheet with a drop
shadow, highlighter marks, numbers in red discs, and every note boxed inside
a grey panel. The "paper" variants (a ruled journal page, a striped sheet for
*The Yellow Wallpaper*) are gone. What remains is a book convention: a drop
initial for openings, a fleuron for endings, a dateline for letters.

Verse is set line by line with a hanging indent. A line too long for a phone
turns over indented, as in a printed edition, rather than looking like a new
line. Line numbers sit in the left margin on wider screens. Below 900px the
notes follow the passage, and choosing a marked phrase takes the reader
straight to its note.

One old fault is fixed. A rule in the old stylesheet hid the line break after
a speaker's name, but in these passages the name is followed directly by the
first line, so the end of that line was hidden instead. In about sixty
speeches the first line ran into the second ("I will tell you.The barge she
sat in…"). Every break now shows.

The words of the passages and their notes are unchanged. "Passage Room" was
the section's old name; the breadcrumbs and links now say "Close readings",
matching the masthead, and the address stays `/passage-room/`.

The index of close readings ended in a burgundy panel, the last on the site,
holding a note on how the passages are chosen. Burgundy is kept for buying
and the main action on a page, so the note now closes the page on paper, in
the rooms' own columns: its heading beside, the note and three ways on in the
wider column. On each close reading the short shelf of the editions it comes
from had a heading of 60px, twice the size of the page's other closing
headings, and stood after the link to the next passage. It now has the same
32px heading and column as those sections, and comes before the links, so a
reading still ends with where to go next.

## Revision

Each book's revision pages used to be dressed in the colours and motifs of
that book's cover, with a switch for readers to turn the dress off. They are
now set in the house, like the rest of the site: paper, ink and the rubric,
with the questions, options and flashcards as plain ruled forms rather than
coloured tiles, monograms, stars and index cards. The dress is not deleted:
one switch, `DRESS_EDITIONS` in `assets/astor/revise-kit.mjs`, turns it back
on, and the edition colours in `scripts/editions.js` are untouched. While the
dress is off, the old "plain or dressed" preference a reader may have saved
is ignored but left in their browser.

The questions, scoring, streaks, flashcard scheduling and everything stored
in the browser work exactly as before.

The last labels in small bold sans (the flashcard's state, its source and the
names of the boxes under it, "Why?" after an answer, and Keep this line) now
follow the house's voices: labels in italic, controls in roman. The verdict
line after an answer ("It's *Dracula*.") is set at reading size. A quotation's
source reads "Dracula, Chapter XIV" with a comma, where the title used to run
straight into the place.

The question card and the back of a flashcard had a thick burgundy or green
bar along the top, and the bar naming the book being revised one down its
left side. The card is now ruled in ink above, as the reference pages are,
and the bar is a plain hairline box; the context sprint's event takes the
same thin rule as a quotation in the other rounds. The quiet controls under a
question ("50:50", "First letters", "Skip", "Show the next one") and the
story-order tally were the last bold sans on the site; they are in roman at
the size of the other controls.

On the Revise home and in a round, the breadcrumb and the closing links ran
the full width of the page while the book and its questions sat in a
narrower column. They now start where the column starts, as they do on
Today.

What a round says after an answer was still partly in bold, because it only
appears once a question is answered and the page sweeps had not reached it:
the answer named in "It's Ambition.", the theme or technique leading its
note at 14px, and Today's "Not quite." with its link onward in semibold. The
answer is now in the ink, a book's title in italic ("It's *The Odyssey*.");
the note is at the size of the analysis above it with its name run in in
italic; Today's verdict is in italic in its own colour, as the rounds' are.
The titles under the covers in Which book? and Opening lines are in italic,
as in the catalogue, and the author under a cover is no longer printed a
second time once the question is answered. Today's links onward ("*Hamlet*:
context", "*Coriolanus* study guide") now mark their titles as the
questions do, so they are set in italic too.

The closing screen of a round had been missed for the same reason. Its
verdict ("Three right, seven missed.") was in the masthead's small capitals,
which are for the house's own headings, not for a sentence; it is now in
roman at the size of a heading. The line under it is at reading size, and
"New round" and "See the 7 you missed" are quiet controls in roman in the
rubric, where they were 14px bold sans. The misses are ruled entries rather
than tinted boxes: the line in italic, then the answer in the ink with the
reader's choice after it, "Hamlet (you chose Laertes)", as Today gives it,
where the choice used to be struck through in red; a book's title is in
italic there too. Order the plot's question ("Put Act III back in order.")
is no longer printed in quotation marks as if it were a line from the play.
Each miss was also a list item inside another list item, which is not a
valid list; it is now one item. The flashcards' "Still learning" fold and
their second buttons follow, and Today's "Right" and "Missed" are in italic
at reading size.

The book picker behind "Change book" is set as a small catalogue: the
periods are controls in roman, where they were 13px semibold sans; each
title under its cover is in italic, as the catalogue sets it, with its author
and the count of books at caption size rather than 12px; the current book is
marked by a rule in the rubric rather than its edition's colour. The note
that appears under an option once a question is answered ("King of
Scotland", what a theme means) was 11.5–13px; it is at caption size. On a
phone that makes the answered tiles in Theme match taller, which is the
price of being able to read them.

## My Library

Restyled only. The five figures (saved books, sections read, quotations kept,
quizzes done, flashcards due) sit in one row on a wide screen, and each
section has a plain heading and a line saying where its contents come from.
The store (`astor-library-v1` in the browser) and its keys are unchanged, so
nothing a reader has saved is lost.

Before anything is saved, each section says so in one italic sentence under
its heading, where it used to print small grey type in a dashed box. The same
holds wherever a list is empty: a search in the glossary or the quotations
with no match, a tool whose data did not load, and the offline page.

**Once used.** The first pass styled the page as a visitor first sees it,
empty. With books kept and quotations saved it still showed the earlier
furniture: notes under the figures and the dates under each book in 12-13px,
the books kept and the pages opened as boxed cards, and each kept quotation
in a box with a thick burgundy bar, the line in roman and its reference in
small capitals. It is now a reader's commonplace book. The figures, books,
progress and scores share one ruled row of columns (five on a wide screen),
each with its label in italic and its account at reading size. A kept
quotation is set as a guide sets its key quotations: the line in italic,
ruled down its left side, and where it comes in burgundy roman. On a wide
screen the reader's note is written in the margin beside the line; on a
phone it follows the line. What is stored, and how notes are saved, are
unchanged.

The page is called My Library in the masthead and the footer, but the page's
own title, its breadcrumb, the Save button on every guide and the links at
the foot of the revision pages said "My library". It is now My Library
everywhere a reader sees it.

## The offline page

It listed what the device had kept by bare address ("/books/macbeth/",
"/play/") in the book page's boxed notes. Each page is now named by its own
title, read from the copy the device keeps, so the names are there without a
connection, and falls back to the address if that copy cannot be read. The
list is set under side heads, "Books and study pages" and "Tools", as ruled
entries in two columns, as the other reference pages are; before anything is
kept it says so in one italic sentence rather than a dashed box. The service
worker and what it keeps are unchanged.

## The account pages

Appearance only: the house type, ruled tabs, roman labels and a burgundy
button. The markup, the scripts, the security check, the sign-in and
registration requests and the session handling are untouched. On a phone the
form comes first and the note on what needs an account follows it. The
signed-in view in the screenshots is a preview made by unhiding it, because
no session exists outside the Worker. "Forgot your password?" and the
message the form shows after a request were still at 13px; they are now at
reading size, and the links in the account help and the privacy notice are
roman rather than bold.

The signed-in view is seen only once signed in, so the scans of the pages as
a visitor finds them had missed it. It kept the first pass's 11-13px type at
weights up to 900: the address signed in with (in bold), the email choice
and its note, the note on account access, Delete this account and the labels
of its form. The consent line on Create account was 13px. All are now at
reading size in roman, the address in the ink, and Change sign-in email no
longer sits flush against the field above it. The wording is unchanged. The
screenshots now answer the page's own session request locally as the live
service answers a reader who is signed out; before, the local server had no
answer and the sign-in shot showed the error message a failed request gives.

The privacy notice is set as the editorial standards are: a side head at 26px
with the text beside it at reading size in the soft ink, on the same measure.
Its headings had been nearly the size of the title over 15px grey type, and
the second paragraph of "Information collected" fell into the heading's
column. The wording is unchanged.

## The missing-page and retired-page pages

Both now print the explanation across the measure with the site search
under it, rather than squeezing the explanation into a narrow column. The
search button is burgundy with its word in roman, like the other principal
actions.

## Astor Pro

Pro was designed on its own, before the redesign, and kept its own look when
it joined the site. Haydn asked for it to match the site's style and vision.
Its pages were rebuilt from the site's sections instead of being recoloured:
the catalogue band for the library, the cover-coloured band for books and the
reader, the close reading's setting for the text and notes, and the homepage's
sections for the public page. Removed with the old look: spaced capitals,
labels over headings ("LINE 2 / 01 / 38"), counts beside things that show
their own number, and a sentence under each heading saying what it was. No
feature was removed. `docs/ASTOR-PRO.md` says where each part lives.

## Language

The interface and introductory copy was checked against the brief's list of
banned phrases and for American spellings. Every match is inside a quotation
from a book: Wordsworth's "Shakespeare unlocked his heart", Hotspur's "dive
into the bottom of the deep", Pope's "glowing gems unlocks", and the American
spellings of Twain, Chopin, Gilman, Paine and others. Those are left as
written. The headings phrased as questions are study questions (in the close
readings, the quizzes and the reading routes), not rhetorical ones, and are
kept. "Passage Room" was renamed "Close readings" wherever a reader sees it,
to match the masthead.

## Accessibility

- axe-core (WCAG 2.2 A and AA rules) finds no violations on 27 principal
  pages, each checked in light and dark at 1440px and on a 390px phone.
  Fixed on the way: the masthead name's accessible name now contains its
  visible words; two labels on the Seasonal Library index and the picture
  credits were too faint on the dark page; the guide's "Revise" button was
  white on salmon in dark mode; the security-check box on the account forms
  had a label but no role (it now has `role="group"`, the only change to
  account markup); a character's name set on two lines in the map lost the
  space between its words; and the marked phrases in the close readings are
  now named by their own words and described by their notes.
- Tap targets: standalone links and the small buttons in the guides are at
  least 24px tall on phones, and the catalogue's author links at every width.
- The choosers in the explore tools (book, theme, period and the rest on the
  quotations, the timeline, two books side by side, the character maps, the
  map and the themes) were at 14px or 15px. They are now 17px, the size of
  their labels; below 16px a phone's browser also zooms the whole page when
  one is tapped. Every other field on the site was already 16px or more. On a
  phone each chooser now takes the full width, so a short one ("Go to" on
  the map) no longer stops short of the one below it.
- The map's credit line (OpenFreeMap, OpenMapTiles, OpenStreetMap) was in
  11px sans and its links were 16px tall on phones. It is in the house face
  at 13.5px, and the links have a 24px target on phones.
- Second pass: axe-core finds no violations on 42 pages, each in light and
  dark at 1440px and at 390px, including every new layout. On the way it
  found, and I fixed, four dark-page states left over from the first pass,
  where light words sat on the light accent: the main button on the site
  index and three Shakespeare pages, the timeline's chosen view, the
  quotation chips on hover and the writers' alphabet on focus. Each now uses
  the burgundy action ground and its ink. The writers' book links, the
  timeline's century links, the quotation explorer's tags and search's Show
  all were raised to at least 24px on phones. The guides' opening pages,
  their chapter pages and search (results, no results and the empty page)
  were checked the same way after they were recomposed; that found the
  "Mark as read" buttons on What happens named "Mark Books 1–4 as read",
  which a voice-control user saying the words on the button would not reach.
  They are now named "Mark as read: Books 1–4".
  The same slip was found on a key quotation once kept: the button reading
  "Kept" was named "Remove from your commonplace book". It is now named
  "Kept in your commonplace book", its pressed state saying the rest, and
  the clear-search button in the quotation explorer is named by its term.
- The keyboard order runs skip link, name, contents, search, My Library,
  sign in, dark mode, then the page, and every stop shows a focus mark.
  Smooth scrolling and transitions are switched off for readers who ask for
  reduced motion.
- The dark-mode switch keeps the label "Dark mode" in both states and says
  whether it is on through `aria-pressed`, as a toggle button should. A label
  that changed to "Light mode" would change the button's name as it is
  pressed.
