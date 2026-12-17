# Slide-guide archive

This folder holds the retired slide guides: the 88 decks that used to sit
under `/resources/`. They were made in Gamma and exported as slide images.
They are kept here so nothing is lost, but they are **outside the site
build**. `scripts/build-static.js` excludes the whole `archive/` folder, so
none of these files reaches `dist/` or the live site.

One caveat: the GitHub repository is public. The site no longer serves
anything in this folder, but anyone browsing the repository on GitHub can
still see it. If the decks need to be fully private, move this folder into
a private repository or storage bucket. Do not delete it.

## What is here

| Folder | Was | Contents |
| --- | --- | --- |
| `pages/` | `resources/` | Generated landing and detail pages for each deck |
| `viewer-page/` | `presentations/` | The slide viewer page |
| `slides/` | `assets/presentations/` | Exported slide images, one folder per deck (`1.png`, `2.png` …) |
| `backdrops/` | `assets/presentation-backdrops/` | Blurred backdrop images used by the viewer |
| `card-images/` | site root | The 86 cover images used on resource cards |
| `thumbnails/` | `assets/book-thumbs/` | 83 card thumbnails, plus `manifest-entries.json` (the lines removed from `assets/book-thumbnails.json`) |
| `code/` | `assets/` | `presentation-data.js`, the viewer CSS and JS, `resources.js`, `resource-library.js`, `resource-library-data.json` |
| `scripts/` | `scripts/` | The generators: `rebuild-resources.js`, `resource-data.js`, `resource-additions.js`, `rebuild-resource-additions.js`, `resource-page-overrides.json` |
| `tests/` | `tests/` | The two resource-library test files |
| `retirement-map.json` | — | What each old address now does |

## How to recover

Everything was moved with `git mv`, so history follows each file. To restore
the old system in full, check out the starting point recorded in
`docs/redesign/README.md` (commit `3911d38`). To restore a single deck,
copy its folders back to their old paths, as listed in the table above.

## Accounts and saved data

Readers' accounts are untouched. Saved and recently opened slide guides
live in the Supabase table `resource_library_items`. That table and its rows
are kept as they are. The redesign drops no tables and runs no migrations.
The Worker no longer reads or writes that table: `/api/account/library` and
`/api/account/resource` now return 410 Gone. Account deletion still goes
through the same `delete_my_account` function, which already removes a
reader's rows in that table.

## What happens to the old addresses

The Worker reads `worker/retired-guides.mjs` and handles every old
`/resources/…` and `/presentations/?deck=…` address:

- **301** to a written equivalent wherever one genuinely exists: the book's
  study guide, the book's own page, or a subject page covering the same
  ground (48 addresses, plus `/resources/` itself, which goes to `/guides/`).
- **410 Gone** where nothing written covers the subject yet (40 addresses).
  The page names the retired deck, links to the nearest related pages and
  gives the site's normal navigation. It never sends readers to the
  homepage.
- Slide images (`/assets/presentations/…` and `/api/presentations/…`) return
  410.

## Every deck

| Id | Title | Old address | Slides | Now |
| --- | --- | --- | --- | --- |
| `antony-and-cleopatra` | Antony and Cleopatra: Key Themes & Critical Contexts | `/resources/antony-and-cleopatra/themes-critical-contexts/` | 13 | 301 → `/guides/antony-and-cleopatra/` |
| `gender-power-omkara-maqbool` | Gender, Power & Shakespeare: A Guide to Bhardwaj’s Omkara and Maqbool | `/resources/shakespeare/gender-power-omkara-maqbool/` | 12 | 410 (links: `/guides/othello/`, `/guides/macbeth/`) |
| `macbeth-quick-guide` | Macbeth: A Quick Study Guide | `/resources/macbeth/quick-guide/` | 10 | 301 → `/guides/macbeth/` |
| `richard-ii` | Richard II: A Student Study Guide | `/resources/richard-ii/study-guide/` | 20 | 301 → `/guides/richard-ii/` |
| `winters-tale` | The Winter’s Tale: A Complete Study Guide | `/resources/winters-tale/complete-study-guide/` | 42 | 301 → `/guides/the-winters-tale/` |
| `macbeth-summary-analysis` | Macbeth: Summary and Analysis | `/resources/macbeth/summary-analysis/` | 20 | 301 → `/guides/macbeth/` |
| `romeo-and-juliet` | Romeo and Juliet: Summary Guide | `/resources/romeo-and-juliet/summary-guide/` | 20 | 301 → `/guides/romeo-and-juliet/` |
| `king-lear-summary-analysis` | King Lear: Summary Guide | `/resources/king-lear/summary-guide/` | 18 | 301 → `/guides/king-lear/` |
| `shakespeares-tragedies` | Shakespeare’s Tragedies: An Overview | `/resources/shakespeare/tragedies-overview/` | 21 | 301 → `/subjects/tragedy/` |
| `midsummer-nights-dream` | A Midsummer Night’s Dream: A Study Guide | `/resources/midsummer-nights-dream/study-guide/` | 21 | 301 → `/guides/a-midsummer-nights-dream/` |
| `policing-and-community` | Policing and Community in Linton Kwesi Johnson’s Poetry | `/resources/poetry/linton-kwesi-johnson-policing-community/` | 16 | 410 (general navigation) |
| `pamelas-psyche` | Pamela’s Psyche | `/resources/pamela/psychological-analysis/` | 20 | 410 (links: `/books/pamela/`) |
| `pride-prejudice-key-quotes` | Pride & Prejudice: Key Quotes Revision | `/resources/regency/pride-prejudice-key-quotes-revision/` | 10 | 301 → `/guides/pride-and-prejudice/` |
| `dorian-gray` | The Picture of Dorian Gray: An Introduction | `/resources/dorian-gray/introduction/` | 18 | 301 → `/guides/dorian-gray/` |
| `frankenstein` | Frankenstein: Study Guide | `/resources/frankenstein/study-guide/` | 22 | 301 → `/guides/frankenstein/` |
| `great-expectations` | A Guide to Great Expectations by Charles Dickens | `/resources/great-expectations/study-guide/` | 21 | 301 → `/guides/great-expectations/` |
| `dracula-overview` | Dracula by Bram Stoker: A Complete Overview | `/resources/dracula/complete-overview/` | 18 | 301 → `/guides/dracula/` |
| `dracula-gender-roles` | Dracula: Gender Roles | `/resources/dracula/gender-roles/` | 16 | 410 (links: `/guides/dracula/`) |
| `charles-dickens-christmas` | A Charles Dickens Christmas | `/resources/victorian/a-charles-dickens-christmas/` | 18 | 410 (links: `/guides/a-christmas-carol/`, `/guides/the-chimes/`, `/guides/cricket-on-the-hearth/`, `/guides/the-haunted-man-and-the-ghosts-bargain/`, `/books/dickens-at-christmas/`, `/seasons/christmas/`) |
| `ghost-stories` | Ghost Stories and Belief | `/resources/victorian/ghost-stories-in-literature-a-window-into-human-belief/` | 15 | 410 (links: `/books/victorian-ghost-stories/`, `/guides/the-yellow-wallpaper-and-the-giant-wistaria/`, `/guides/sleepy-hollow-and-other-stories/`, `/guides/the-haunted-man-and-the-ghosts-bargain/`, `/guides/dracula/`, `/guides/frankenstein/`) |
| `victorian-christmas-traditions` | Christmas Traditions | `/resources/victorian/christmas-traditions/` | 13 | 410 (links: `/books/a-victorian-christmas/`, `/guides/a-christmas-carol/`, `/guides/cricket-on-the-hearth/`, `/books/dickens-at-christmas/`, `/seasons/christmas/`) |
| `literature-shaped-halloween` | How Literature Shaped Halloween | `/resources/victorian/how-literature-shaped-halloween/` | 10 | 410 (links: `/guides/sleepy-hollow-and-other-stories/`, `/books/victorian-ghost-stories/`, `/guides/frankenstein/`, `/guides/dracula/`, `/guides/jekyll-and-hyde/`, `/guides/dorian-gray/`) |
| `kite-runner` | The Kite Runner: Walkthrough | `/resources/modern/kite-runner-walkthrough/` | 58 | 410 (general navigation) |
| `handmaids-tale` | The Handmaid’s Tale: Complete Guide | `/resources/modern/handmaids-tale-guide/` | 18 | 410 (general navigation) |
| `half-of-a-yellow-sun` | Half of a Yellow Sun: Diaspora, Nation and Exile | `/resources/modern/half-of-a-yellow-sun-diaspora/` | 14 | 410 (general navigation) |
| `wide-sargasso-sea-study-guide` | Wide Sargasso Sea: A Study Guide | `/resources/modern/wide-sargasso-sea-a-study-guide/` | 21 | 410 (general navigation) |
| `wide-sargasso-sea-post-colonialism` | Wide Sargasso Sea & Post-Colonialism | `/resources/modern/wide-sargasso-sea-post-colonialism/` | 8 | 410 (general navigation) |
| `wide-sargasso-sea-part-2` | Wide Sargasso Sea — Part 2: Rochester, Antoinette, and the Unravelling of a Marriage | `/resources/modern/wide-sargasso-sea-part-2-rochester-antoinette-and-the-unravelling-of-a-marriage/` | 13 | 410 (general navigation) |
| `wide-sargasso-sea-part-3` | Wide Sargasso Sea — Part 3 Summary & Analysis | `/resources/modern/wide-sargasso-sea-part-3-summary-analysis/` | 14 | 410 (general navigation) |
| `lost-voice-recovered` | A Lost Voice Recovered: Langston Hughes and the Chain Gang | `/resources/american/langston-hughes-chain-gang-essay/` | 9 | 410 (general navigation) |
| `dont-turn-back` | “Don’t Turn Back”: Langston Hughes, MLK, and Barack Obama | `/resources/american/langston-hughes-dont-turn-back/` | 16 | 410 (general navigation) |
| `moby-dick` | Moby-Dick: Study Guide | `/resources/moby-dick/study-guide/` | 16 | 301 → `/guides/moby-dick/` |
| `biography-harper-lee` | Biography of Harper Lee (1926–2016) | `/resources/american/biography-of-harper-lee-1926-2016/` | 10 | 410 (general navigation) |
| `to-kill-a-mockingbird-characters` | To Kill a Mockingbird: Character List & Major Themes | `/resources/american/to-kill-a-mockingbird-character-list-major-themes/` | 21 | 410 (general navigation) |
| `turning-point-great-gatsby` | Turning Point in The Great Gatsby | `/resources/american/turning-point-in-the-great-gatsby/` | 9 | 301 → `/guides/the-great-gatsby/` |
| `biography-f-scott-fitzgerald` | Biography of F. Scott Fitzgerald | `/resources/american/biography-of-f-scott-fitzgerald/` | 16 | 410 (links: `/guides/the-great-gatsby/`) |
| `gatsby-corruption-symbolism-illusion` | Corruption, the American Dream, Symbolism, and Illusion in The Great Gatsby | `/resources/american/corruption-the-american-dream-symbolism-and-illusion-in-the-great-gatsby/` | 8 | 301 → `/guides/the-great-gatsby/` |
| `gatsby-death-relationships` | Death of a Character & Important Relationships in The Great Gatsby | `/resources/american/death-of-a-character-important-relationships-in-the-great-gatsby/` | 9 | 301 → `/guides/the-great-gatsby/` |
| `gatsby-essay-plan` | Great Gatsby Essay Plan: Setting, Symbolism & the American Dream | `/resources/american/great-gatsby-essay-plan-setting-symbolism-the-american-dream/` | 8 | 301 → `/guides/the-great-gatsby/` |
| `admiration-for-gatsby` | Admiration for Gatsby in The Great Gatsby | `/resources/american/admiration-for-gatsby-in-the-great-gatsby/` | 9 | 301 → `/guides/the-great-gatsby/` |
| `things-we-admire-gatsby` | Things We Admire About Gatsby | `/resources/american/things-we-admire-about-gatsby/` | 11 | 301 → `/guides/the-great-gatsby/` |
| `great-gatsby-character-study` | The Great Gatsby: Character Study Guide | `/resources/american/the-great-gatsby-character-study-guide/` | 14 | 301 → `/guides/the-great-gatsby/` |
| `great-gatsby-corruption-illusion-v2` | The Great Gatsby: Corruption, Illusion & the American Dream | `/resources/american/the-great-gatsby-corruption-illusion-the-american-dream/` | 9 | 301 → `/guides/the-great-gatsby/` |
| `great-gatsby-notes-critical-reading` | The Great Gatsby: Notes & Critical Reading | `/resources/american/the-great-gatsby-notes-critical-reading/` | 16 | 301 → `/guides/the-great-gatsby/` |
| `pope-lock-and-criticism` | Alexander Pope: The Rape of the Lock and An Essay on Criticism | `/resources/poetry/pope-lock-and-criticism/` | 17 | 301 → `/guides/the-rape-of-the-lock-and-an-essay-on-criticism/` |
| `blackwood-the-willows` | Algernon Blackwood: The Willows (1907) | `/resources/modern/blackwood-the-willows/` | 11 | 301 → `/guides/the-willows/` |
| `arden-of-faversham-1592` | Arden of Faversham (1592) | `/resources/renaissance-early-modern/arden-of-faversham-1592/` | 15 | 301 → `/books/arden-of-faversham/` |
| `dracula-1897-origins` | Bram Stoker: Dracula (1897), Notes and Origins | `/resources/victorian/dracula-1897-origins/` | 13 | 301 → `/books/dracula/` |
| `ancient-mariner-versions-and-gloss` | The Rime of the Ancient Mariner: Versions and Gloss | `/resources/poetry/ancient-mariner-versions-and-gloss/` | 14 | 301 → `/books/the-rime-of-the-ancient-mariner/` |
| `gogol-overcoat-the-mantle` | Gogol: The Overcoat and The Mantle | `/resources/victorian/gogol-overcoat-the-mantle/` | 15 | 301 → `/guides/the-overcoat/` |
| `hamlet-three-texts` | Hamlet: Three Texts | `/resources/shakespeare/hamlet-three-texts/` | 11 | 301 → `/books/hamlet/` |
| `moby-dick-1851-publication` | Moby-Dick (1851): Publication and Revival | `/resources/american/moby-dick-1851-publication/` | 13 | 301 → `/books/moby-dick/` |
| `iliad-samuel-butler` | The Iliad in Samuel Butler’s Prose | `/resources/ancient-epic/iliad-samuel-butler/` | 13 | 301 → `/books/the-iliad/` |
| `white-fang-1906` | Jack London: White Fang (1906) | `/resources/american/white-fang-1906/` | 10 | 301 → `/guides/white-fang/` |
| `paradise-lost-publication-and-form` | Paradise Lost: Publication and Form | `/resources/poetry/paradise-lost-publication-and-form/` | 13 | 301 → `/books/paradise-lost/` |
| `duchess-of-malfi-1623` | The Duchess of Malfi (1623): Print and Performance | `/resources/renaissance-early-modern/duchess-of-malfi-1623/` | 14 | 301 → `/books/the-duchess-of-malfi/` |
| `king-lear-two-texts` | King Lear: Two Plays, One Title | `/resources/shakespeare/king-lear-two-texts/` | 13 | 301 → `/books/king-lear/` |
| `macbeth-folio-and-middleton` | Macbeth: The Folio Text and Middleton’s Hand | `/resources/shakespeare/macbeth-folio-and-middleton/` | 10 | 301 → `/books/macbeth/` |
| `puddnhead-wilson-1894` | Mark Twain: Pudd’nhead Wilson (1894) | `/resources/american/puddnhead-wilson-1894/` | 13 | 301 → `/guides/puddnhead-wilson/` |
| `othello-two-texts` | Othello: Two Texts and the Words the Law Removed | `/resources/shakespeare/othello-two-texts/` | 9 | 301 → `/books/othello/` |
| `sir-thomas-more-manuscript` | Sir Thomas More: The Censored Manuscript | `/resources/renaissance-early-modern/sir-thomas-more-manuscript/` | 13 | 301 → `/books/sir-thomas-more/` |
| `moonstone-1868` | Wilkie Collins: The Moonstone (1868) | `/resources/victorian/moonstone-1868/` | 14 | 301 → `/guides/the-moonstone/` |
| `seringapatam-1799-diamond` | Seringapatam, 1799, and the Diamond | `/resources/victorian/seringapatam-1799-diamond/` | 9 | 301 → `/books/the-moonstone/` |
| `troy-homeric-world` | Troy and the Homeric World | `/resources/ancient-epic/troy-homeric-world/` | 9 | 410 (links: `/guides/the-iliad/`, `/guides/the-odyssey/`, `/subjects/epic-poetry/`) |
| `domestic-tragedy-1592-1608` | Domestic Tragedy, 1592–1608 | `/resources/renaissance-early-modern/domestic-tragedy-1592-1608/` | 9 | 410 (links: `/books/arden-of-faversham/`, `/books/a-yorkshire-tragedy/`, `/subjects/tragedy/`) |
| `revenge-tragedy-1587-1633` | Revenge Tragedy, 1587–1633 | `/resources/renaissance-early-modern/revenge-tragedy-1587-1633/` | 9 | 410 (links: `/guides/titus-andronicus/`, `/guides/hamlet/`, `/guides/the-duchess-of-malfi/`, `/subjects/tragedy/`) |
| `augustan-age-1688-1745` | The Augustan Age, 1688–1745 | `/resources/poetry/augustan-age-1688-1745/` | 10 | 410 (links: `/guides/the-rape-of-the-lock-and-an-essay-on-criticism/`, `/guides/gullivers-travels/`) |
| `first-world-war-poets` | Poets of the First World War, 1914–1918 | `/resources/poetry/first-world-war-poets/` | 9 | 410 (links: `/books/selected-war-poems-of-wilfred-owen/`) |
| `first-folio-1623` | The First Folio, 1623 | `/resources/shakespeare/first-folio-1623/` | 10 | 410 (links: `/guides/the-tempest/`, `/guides/twelfth-night/`, `/guides/macbeth/`, `/books/pericles-prince-of-tyre/`, `/books/the-two-noble-kinsmen/`) |
| `london-playhouses-1576-1642` | The London Playhouses, 1576–1642 | `/resources/renaissance-early-modern/london-playhouses-1576-1642/` | 9 | 410 (links: `/guides/hamlet/`, `/guides/the-tempest/`, `/guides/the-duchess-of-malfi/`) |
| `fingerprints-and-the-law` | Fingerprints and the Law, 1823–1902 | `/resources/american/fingerprints-and-the-law/` | 8 | 410 (links: `/guides/puddnhead-wilson/`) |
| `weird-fiction-blackwood` | Weird Fiction and Algernon Blackwood | `/resources/modern/weird-fiction-blackwood/` | 10 | 410 (links: `/guides/the-willows/`, `/guides/the-wendigo/`) |
| `epic-tradition-homer-milton` | The Epic Tradition: Homer to Milton | `/resources/ancient-epic/epic-tradition-homer-milton/` | 11 | 301 → `/subjects/epic-poetry/` |
| `vampire-before-dracula` | The Vampire Before Dracula, 1725–1897 | `/resources/victorian/vampire-before-dracula/` | 10 | 410 (links: `/guides/dracula/`, `/guides/carmilla/`, `/subjects/gothic-literature/`) |
| `gogol-st-petersburg` | Gogol’s St Petersburg | `/resources/victorian/gogol-st-petersburg/` | 9 | 410 (links: `/guides/the-overcoat/`) |
| `american-ghost-stories-women` | Two American Ghost Stories by Women | `/resources/american/american-ghost-stories-women/` | 9 | 410 (links: `/guides/american-ghost-stories/`) |
| `american-whaling-1820-1860` | American Whaling, 1820–1860 | `/resources/american/american-whaling-1820-1860/` | 12 | 410 (links: `/guides/moby-dick/`) |
| `sensation-novel-1860-1880` | The Sensation Novel, 1860–1880 | `/resources/victorian/sensation-novel-1860-1880/` | 11 | 410 (links: `/guides/the-woman-in-white/`, `/guides/the-moonstone/`, `/subjects/detective-fiction/`) |
| `romantic-poets-1789-1834` | The Romantic Poets, 1789–1834 | `/resources/regency/romantic-poets-1789-1834/` | 11 | 410 (links: `/guides/lyrical-ballads/`, `/guides/the-rime-of-the-ancient-mariner/`, `/books/selected-poems-of-samuel-taylor-coleridge/`, `/books/selected-poems-of-john-keats/`, `/guides/songs-of-innocence-and-of-experience/`) |
| `klondike-gold-rush-1896-1899` | The Klondike Gold Rush, 1896–1899 | `/resources/american/klondike-gold-rush-1896-1899/` | 13 | 410 (links: `/guides/call-of-the-wild/`, `/guides/white-fang/`, `/subjects/travel-and-landscape/`) |
| `locrine-and-the-puritan` | “By W.S.”: Locrine and The Puritan | `/resources/shakespeare/locrine-and-the-puritan/` | 16 | 410 (links: `/books/locrine/`, `/books/the-puritan/`) |
| `old-new-york-1840-1880` | Old New York, 1840–1880 | `/resources/american/old-new-york-1840-1880/` | 13 | 410 (links: `/books/bartleby-the-scrivener/`) |
| `age-of-innocence` | Edith Wharton: The Age of Innocence | `/resources/american/age-of-innocence/` | 12 | 410 (general navigation) |
| `bartleby-the-scrivener` | Herman Melville: Bartleby, the Scrivener | `/resources/american/bartleby-the-scrivener/` | 14 | 301 → `/books/bartleby-the-scrivener/` |
| `keats-1820-volume` | John Keats: The 1820 Volume | `/resources/poetry/keats-1820-volume/` | 13 | 301 → `/books/selected-poems-of-john-keats/` |
| `wilfred-owen-war-poems` | Wilfred Owen: The War Poems | `/resources/poetry/wilfred-owen-war-poems/` | 14 | 301 → `/books/selected-war-poems-of-wilfred-owen/` |
| `great-gatsby-corruption-illusion` | The Great Gatsby: Corruption, Illusion & the American Dream | — | 9 | 301 → `/guides/the-great-gatsby/` |
| `odyssey-homer-vs-nolan` | The Odyssey 2026: Homer vs. Nolan | — | 10 | 410 (links: `/books/the-odyssey/`) |

## Subjects worth a written essay

These decks covered ground the written side of the site does not yet cover.
Each could become an essay, close reading or subject page. None has been
converted automatically. Anything written should be researched and sourced
afresh rather than lifted from the slides.

**Textual history and the playhouse**
- The *Sir Thomas More* manuscript and Shakespeare's hand
- *Locrine* and *The Puritan*: plays once sold as Shakespeare's
- *Othello*: the Quarto and Folio texts, and the 1606 Act to Restrain Abuses of Players
- *Macbeth*: the Folio text and Middleton's additions
- *King Lear*: the two texts
- *Hamlet*: the three texts
- The First Folio, 1623
- The London playhouses, 1576–1642
- Domestic tragedy, 1592–1608 (*Arden of Faversham* and its successors)
- Revenge tragedy, 1587–1633
- *The Duchess of Malfi* in print, 1623

**Publication and form**
- *Paradise Lost*: publication and form
- *Moby-Dick*: the 1851 London and New York editions
- *The Rime of the Ancient Mariner*: the versions and the marginal gloss
- The *Iliad* in Samuel Butler's prose
- Keats's 1820 volume

**History behind the books**
- Seringapatam, 1799, and the diamond behind *The Moonstone*
- Fingerprints and the law, 1823–1902 (*Pudd'nhead Wilson*)
- The vampire before *Dracula*, 1725–1897
- American whaling, 1820–1860
- The Klondike gold rush, 1896–1899 (*White Fang*, *The Call of the Wild*)
- Old New York, 1840–1880 (*The Age of Innocence*, *Bartleby*)
- Gogol's St Petersburg
- Troy and the Homeric world

**Writers and movements**
- Langston Hughes and the chain gang
- "Don't Turn Back": Langston Hughes, Martin Luther King and Barack Obama
- Linton Kwesi Johnson and the policing of Black Britain
- The Romantic poets, 1789–1834
- The Augustan age, 1688–1745 (Pope and Locke)
- The sensation novel, 1860–1880
- Weird fiction and Algernon Blackwood
- American ghost stories by women
- The poets of the First World War and Wilfred Owen

**Seasonal**
- Dickens and Christmas
- Victorian Christmas customs
- Ghost stories and belief
- How literature shaped Halloween

**Adaptation**
- Bhardwaj's *Omkara* and *Maqbool*
- The *Odyssey*: Homer and Nolan
