# Folger research notes

Private working notes for the Folger-led redesign (December 2026). Captured in a
headless browser at 1440px and on an iPhone 13 profile: the homepage, Explore,
Shakespeare's works, the Macbeth page, the Macbeth reader (1.1) and Teach.
Screenshots stay outside the repository. Nothing of Folger's branding, artwork
or code is reused; these are principles.

## Header and navigation

- A tall header (about 130px on desktop) that compacts once the page scrolls.
  Logo large at left. A utility row at top right (search, shop, account, a
  single coloured button). Main navigation under it.
- Main navigation items are grouped. Each group has a one-line regular-weight
  kicker above bold 17px items with chevrons. No capitals, no letterspacing.
- Each item opens a mega-menu: an image on the left, the section title with a
  "View all" link, one sentence of description, then a 3×2 grid of links. Each
  link is a bold coloured underlined sans title with a serif line beneath it.
- Phone: a 45px bar with logo, search and a "Menu" button. The menu is a full
  panel of accordions, one per top-level item, using the same groupings.

## Type

- One bold contemporary sans for headings, navigation, buttons, labels.
  Weight 700, normal tracking, sentence case.
  Desktop h1 52px/1.1, h2 36px, h3 24px. Phone h1 29px, h2 24.5px, h3 18.4px.
- A text serif for body copy at 21px/31px desktop, 17px/25.5px phone.
- The serif is also used for one-line descriptions under sans link titles.
  That pairing (sans title, serif description) is the house pattern everywhere.

## Colour

- Text #222 on a very slightly warm off-white page (#FDFBFA).
- One strong accent (a red-orange) used for links, buttons, quotation marks,
  local-nav items and the logo. It is not used for large fills.
- Warm tints (peach, warm grey, neutral grey) for alternating bands. A dark
  near-black band for the reader's sub-header and the footer area.
- Photographs and artwork supply most of the colour on the page.

## Page composition

- Pages open with a full-bleed image (homepage about 770px tall, work pages
  3:1). Title in white bold sans at bottom left over a dark scrim. A slanted or
  shaped bottom edge.
- Below the hero, sections change shape constantly: a heading with four image
  cards; three overlay cards with dark caption boxes; a wide seasonal banner
  with illustration; a split image band with a text box; carousels on tinted
  bands; a 3×2 grid of play images with dark label tabs; alternating
  image-and-text rows. No two adjacent sections share a layout.
- Image cards are 16:10, titles in bold sans, short serif excerpts, no borders,
  no shadows, small radius.
- Buttons are solid accent with white bold sans, small radius. Secondary links
  are bold accent with an arrow.

## A work page (Macbeth)

1. Full-bleed dark production photograph, back-link breadcrumb, white h1.
2. A sticky white local-navigation bar under the header: Full text, Our
   collection, Essays and resources, Blog posts and podcasts, For teachers,
   Early printed texts. Each is a dropdown. Bold accent, 15px.
3. "Introduction to the play": three serif paragraphs and a "Read full
   synopsis" button beside a large edition cover (about 280×510).
4. A grey band for the edition itself: three action cards (Read, Download,
   Buy) each with an accent title and a serif line, plus a search field.
5. Two quotation cards: large accent quotation marks, the line, speaker in
   italic, an act/scene/line link.
6. "In our collection": four columns of historical artwork with captions.
7. "Essays and resources": two white cards on grey, each a list of accent
   links with serif descriptions.
8. Related posts, a teaching carousel, early printed texts.

The page is a hub: it gathers reading, buying, studying and collection
material for one work, and links out to deeper pages rather than duplicating
them.

## The reader

- A dark sub-header (edition name, "Search this text").
- A centred title block on a pale tint: back link, h1, Download and Cite.
- A toolbar: current location ("Macbeth – Act 1, scene 1"), then Jump to
  act/scene and line, Go.
- Left column: "Contents", a list of scene cards (accent "Act 1, scene 2 ›"
  and a truncated synopsis). Collapses to a toggle on phone.
- Text column: centred scene heading, a short synopsis, italic stage
  directions, speaker names in roman capitals, indented verse, line numbers
  every five at the right margin. Previous/next buttons at the foot.

## Teach, Explore, Works

- Same hero pattern, a large h1, an intro paragraph beside an image card,
  accent buttons, image-card grids with titles and serif excerpts, carousels
  by category on tints, alternating image-and-text rows.
- Teaching material is browsed by play, by grade and by resource type, with
  the same visual care as everything else.

## What to take for Astor

- A substantial header with grouped navigation and mega-menus with real
  descriptions. A full panel menu on phone.
- One bold sans for structure, one serif for reading, at large sizes with
  strong contrast between levels. No capitals or tracking.
- One house accent, warm tints for bands, dark bands for contrast. Let
  artwork and covers carry colour.
- Big image-led openings, and constant variation of section shape.
- The work page as a hub with sticky local navigation, the edition shown
  large, quotation cards, artwork and resource lists.
- A reader shape (contents, jump-to, line numbers, prev/next) as the model for
  a future Astor Pro reading view, without building one now.

## What not to take

- Folger's red, its logo, the "F" watermark motif, the slanted hero edge as a
  signature, its typefaces (Mallory and Practice are proprietary), its
  photography and artwork, any copy.
- Carousels where a grid will do: they hide content and need controls.
- Donation and membership patterns, which Astor has no use for.
