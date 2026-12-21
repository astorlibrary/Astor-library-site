# Refinement pass (December 2026)

Private working notes, excluded from the public build like the rest of
`docs/`. This pass refines the Folger-led redesign (PR #111). It is not a
redesign. It starts from `main` at `636708a`, and `git checkout 636708a`
returns to that state. The work is on the branch
`claude/fervent-meitner-adow5q`, and nothing on it has been deployed.

## What changed, in order of priority

1. **Phones.**
   - The masthead is 56px tall instead of 65px, and search and the menu
     button each have a 44px target.
   - Headings follow one phone scale: feature titles 34–40px, page titles
     32–42px depending on length, section headings 26–30px and entries
     21–24px. Body text stays at 16–18px.
   - Long book titles get a smaller size (`is-long` for more than 16
     characters, `is-longer` for more than 30), so *A Connecticut Yankee in
     King Arthur's Court* takes 2 lines at 390px instead of 6, and its
     section bar starts at 592px instead of 1,064px.
   - Section padding is 52px on phones instead of the desktop figure.
2. **Desktop spacing.**
   - The Macbeth edition keeps Fuseli's *Weird Sisters* and its opening, set
     beside the title. The section bar now starts at 772px at 1440×900
     instead of 1130px, and at 542px instead of 759px on a 390px phone.
   - The Macbeth study guide pages after the first have a short band with no
     picture, so the guide's own navigation starts at 209px on a phone
     instead of 538px, and at 370px instead of 583px at 1440px. Students go straight to the content.
3. **Buying.**
   - On each book page, the formats of the Astor edition are grouped as
     ruled rows in one panel. The first row is filled in a deeper ink blue
     (`--al-buy`), and the others are outlined.
   - The other editions (Study Edition, paired study editions) sit under
     their own heading, with their covers.
   - Each button says which format it buys, for screen readers ("Buy on
     Amazon: paperback").
   - Every link, ISBN and ASIN is unchanged. 222 pages, 548 buy links and
     269 ISBNs were compared before and after, and there were no
     differences.
4. **Seasonal Library.**
   - A shelf of four books or fewer sets each cover beside its text, so
     small shelves no longer sit in a grid built for six.
   - Portrait plates stand beside a shelf, and a landscape plate spans only
     a shelf of five books or more. A collection can name the shelf a plate
     belongs to (`shelves` in `scripts/seasonal-design.js`).
   - Christmas now carries the four *Chimes* plates after Dickens's
     Christmas books and *Marley's Ghost* beside the ghost stories. Bonfire
     Night has Cruikshank beside "The history of the Fifth".
   - Christmas is 8,426px long at 1440px instead of 11,963px, and 12,795px
     at 390px instead of 16,984px.
   - On phones every shelf is a list and the shelf contents stay visible.
5. **Homepage freshness.**
   - The weekly close reading prints the opening sentences of each note
     (150–250 characters, cut only at sentence ends) with a link to the full
     reading, so the notes no longer run four times the length of the
     passage.
   - The schedule is reviewed below. No dates were added or changed.
6. **Artwork.** The Macbeth study guide used the same Fuseli as the
   edition. It now opens with John Martin's *Macbeth* (mezzotint by Thomas
   Lupton, 1828; Met 67.797.42, CC0). The audit is below.
7. **Astor Pro.** A compatibility review only. Nothing was built.
8. **Study guide navigation.**
   - On a phone, the "On this page" strip went back to its first entry only
     when the reader scrolled up gradually. After a jump to the top it stayed
     scrolled and hid Act I. It now resets (`assets/astor/guide.mjs`).
9. **The working pages on phones.** About, My Library, Today, Revision,
   Search, Privacy, Picture credits, Account, the missing-page notice,
   Timeline and Map had a fixed 44px title on every phone.
   - Their titles now follow the same 34–42px scale as the rest of the site,
     and the Timeline's century headings are 26–30px instead of 34px.
   - Their running text and introductions are 18px on phones.
   - The change is a phone-only block in `assets/library-app.css`. Their
     layouts and desktop sizes are unchanged.

Left alone on purpose:

- the wordmark, type, colours and covers;
- the navigation and the homepage composition;
- the work-page section order;
- every URL;
- the layout of the working pages. They keep the older stylesheets their
  quizzes, map, timeline, search and forms are laid out with, and only their
  phone type was brought into line.

## The homepage schedule, for one editor

Everything that changes by date is in `scripts/homepage.json`, and its
`about` block explains each part. The site moves on by itself. The seasonal
band and the weekly close reading are chosen in the reader's browser on the
day, so nothing needs redeploying when a date passes.

To see the homepage as it will look on any day, add `?date=YYYY-MM-DD` to the
address, for example `/?date=2027-02-08`.

A short routine, about once a quarter:

1. Open the homepage with `?date=` set to each Monday of the next three
   months, and read the band and the close reading.
2. Add any dated recommendations (`recommendations`, with `from` and `to`).
   Leave the list empty when there is nothing to recommend. It is empty now,
   which is correct.
3. When an edition is published, add its date to `scripts/book-formats.json`.
   "Recently published" lists the six newest editions that are dated on or
   before the build. It never invents a date.

**What the review found.** The calendar for 21 December 2026 to
27 December 2027 was run through the same functions the site uses.

- Every day has a band and a close reading. 50 of the 59 prepared readings
  appear in the year. The rest come round in later years, because each
  window rotates by the week number.
- Readings change on Mondays. They also change on the first and last day of
  a close-reading window, which usually matches a change of band. Some of
  those windows do not start on a Monday, so a few readings show for only a
  day or two:
  - *The Great Gatsby*, Sunday 27 December 2026 (as New Year begins);
  - *Hamlet*, Sunday 18 April 2027 (Shakespeare week);
  - *Paradise Lost*, Monday 31 May;
  - *The Great Gatsby*, 30–31 August;
  - *The Red Badge of Courage*, Sunday 7 November (Remembrance).

  This is how the rules are designed, so it was left alone. To avoid it,
  start those windows on Mondays.
- *The Great Gatsby* comes round four times (twice in the New Year window,
  twice in summer), and *King Lear*'s "Blow, winds" three times
  (15 February, 20 September, 22 November) because it is in both the winter
  and autumn windows. Taking each out of one window would spread the
  readings more evenly.
- "Recently published" shows editions up to 25 October 2026. That is the
  newest published date in `scripts/book-formats.json`, so the list is
  accurate. It will look current again as soon as new editions are dated.

## Catalogue information needed

Five hardbacks have Amazon links in `worker/book-links.json` and covers in
the repository, but no entry in `scripts/book-formats.json`. As a result they
have no publication date, page count or ISBN and are not shown on their
books' pages. They were added in commit `8d01008`.

| Hardback | ASIN |
|---|---|
| The Call of the Wild | B0HHWQCNCF |
| The Cricket on the Hearth | B0HHSBG4Q4 |
| The Chimes | B0HHSV1LFY |
| The Haunted Man and the Ghost's Bargain | B0HHSN48F1 |
| The War of the Worlds (not sold in the UK) | B0HH8XFQKB |

Their dates, page counts and ISBNs are needed before they can be listed.
They have not been guessed.

## Artwork audit

- **Repetition.** Every built page was checked, and no picture appears twice
  on one page.
  - The pictures repeated across pages are the nine seasonal heroes, used
    as the "rest of the year" cards on each collection page, and the
    current season's picture in the menu. That repetition is navigation and
    is intended.
  - The homepage Christmas band (Leech, *Mr Fezziwig's Ball*) and the
    Christmas page (Leech, *Scrooge's Third Visitor*) use different plates.
  - The Macbeth edition and the guide no longer share a picture.
- **Rights.**
  - All 30 pictures are in `assets/art/inventory.json`, each with its
    institution, object record, licence and a commercial-use statement.
  - `ARTWORK.md` now also lists the three Macbeth pictures. Earlier it
    covered only the seasonal ones.
  - The new Martin mezzotint is Met Open Access (`isPublicDomain` true),
    CC0.
- **Alt text.** Every picture that carries meaning has a description. Empty
  alt text appears only where a picture sits inside a link or beside text
  that already says what it is: the seasonal cards, the menu picture and
  the thumbnails on the picture credits page.
- **Possible future pictures, not used.** All are at the Met and are open
  access: Delacroix's *Macbeth Consulting the Witches* (336603) and
  Woollett, Harlow, Rolls, Parker, Baldrey and Jones prints of Macbeth
  subjects (707862, 742432, 739715, 707811, 634335, 707805). Each record
  would need the same individual check before use. No other work page was
  given a picture. The brief says not to force artwork, and the covers carry
  those pages.

## Astor Pro: design compatibility

Reference: the Folger reader (`/explore/shakespeares-works/macbeth/read/1/1/`).
On a phone it is a plain page: a title, a scene picker ("Jump to Act 1,
scene 1, line"), the text with line numbers every five lines, and buttons
for the previous and next scene.

A reading view could be built on parts the site already has, without
changing the current design:

- **Passage typography.** The close readings (`/passage-room/…`) already set
  verse with act and scene references and numbered notes beside the text.
  That is the closest existing pattern to a reader.
- **Section navigation.** The guide's "On this page" strip is sticky, has
  previous and next buttons, and keeps the current entry in view on phones.
  It could become the act and scene picker.
- **Deep links.**
  - Each scene in "What happens" has an address (`#act-1-1-3`) and links to
    its key line in the quotations page.
  - A reader would add one more link from each scene to its text, and
    quotation pages could link to the line.
- **Work pages.** The section bar could take one more entry ("Read")
  without reordering anything.
- **Accounts.**
  - My Library already saves books and the reading progress through a
    guide.
  - Any entitlement check belongs in the account layer, not in the page
    markup, so the free pages stay as they are.

Not done, as the brief asks:

- no subscription code, prices or banners;
- no locked placeholders or "coming soon" messages;
- no change to what is free.

## Study guides: flagged for editorial review

These are flagged only. Nothing in the literary or academic text was
changed.

1. **Quotation source and line references.** Eleven Shakespeare guides state
   both that "Quotations are from the Project Gutenberg text of the Complete
   Works" and that "References give the act, scene and line of the Astor
   Library Edition":
   - All's Well, The Comedy of Errors, Cymbeline, Henry IV Part 2,
     King John, Love's Labour's Lost, The Merry Wives of Windsor;
   - The Two Gentlemen of Verona, Timon of Athens, Titus Andronicus,
     Troilus and Cressida;
   - *Venus and Adonis* states the first only.

   Where the two texts differ in wording or lineation, a quotation could
   carry a line number that does not match the words. Worth checking one
   play.
2. **One technique, several definitions.** The technique glossaries define
   the same device in different words in different guides. Choosing one
   wording per device would read more consistently:
   - frame narrative: "A story told inside another story…" (4 guides) and
     "A story enclosed within another story, often several layers deep"
     (3 guides);
   - direct address: "A narrator or speaker turning to address the reader
     or the audience directly" (5) and "A speaker turning to address the
     reader, or someone within the story, directly" (3);
   - irony: two wordings.
3. Identical definitions repeated across guides (for example "An account
   given after the event by a narrator who already knows how it ends", in
   6 guides) are consistent and were not flagged.

## What was tested

- **Browser.** Chromium (Playwright), on a local build of this branch. The
  live site and folger.edu were captured for comparison before work began.
- **Widths.**
  - 320, 375, 390, 412, 430, 768, 1024, 1280 and 1440, for the homepage,
    Macbeth (edition and guide) and the Seasonal Library;
  - 320, 390, 768, 1024 and 1440, for all nine collections;
  - 390 and 1440, for the other pages listed below.
- **Pages:**
  - the homepage;
  - book pages: Macbeth, *A Christmas Carol*, *A Connecticut Yankee in
    King Arthur's Court* (long title), Dracula and The Odyssey (several
    formats and editions);
  - the Dracula Study Edition;
  - the guide index, the Macbeth guide and its What happens and Quotations
    pages;
  - Revision (`/play/`), Today, the Passage Room and a close reading;
  - the Seasonal Library index and all nine collections;
  - About, My Library, the Library catalogue, Explore, Picture credits and
    the missing-page notice.
- **Accessibility.**
  - axe-core 4 (WCAG 2.0, 2.1 and 2.2 A and AA rules), in light and dark
    mode. That was 18 pages at 390 and 1440 and 14 more at 390, then the
    11 working pages again at 390 after their phone change (Privacy,
    Account, Timeline and Map for the first time): 36 pages, no violations.
  - The checker was confirmed to report faults on a deliberately broken
    page.
  - Touch targets were measured on the changed pages. What remains under
    24px is inline text links ("Catalogue record", breadcrumbs), which are
    spaced well apart.
- **Horizontal overflow.** None on any measured page or width.
- **Site checks.** `node scripts/check-site.js` passes (1,157 pages, 161
  collection records), and `node --test tests/*.test.mjs` passes 213 of 213.
- **Not tested:**
  - real phones and tablets, Safari and Firefox;
  - a screen reader by ear, beyond the automated checks;
  - signing in and saved books against the live account service;
  - search against the live index;
  - the Cloudflare Worker routes (`/go/*`, `/api/*`), which this pass did
    not touch.
