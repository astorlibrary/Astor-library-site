# Checklist: the website against the printed books

What the site says about each Astor edition, title by title, for comparing with the printed books. It was drawn from the site as it stands on the branch `claude/wonderful-maxwell-umishm`. **No title on this list has been compared with its book yet.**

Every statement is in the site’s own words. Nothing here is taken from the books.

| On this list | Number |
| --- | ---: |
| Readings to settle first (Step 1) | 13 |
| Book pages | 161 |
| Statements to check for those pages | 1,059 |
| Study editions | 41 |
| Statements to check for the study editions | 195 |
| Statements elsewhere on the site | 6 |
| Quotations to compare, in `book-quotations.csv` | 871 |

Nearly all of the quotations give the Astor edition’s line numbers, and 36 are also said to follow its wording where the source text differs. The other quotations on the site, about 1,700, are taken from the public-domain texts named under each title. They are worth searching for in the book as well, since that is how differences such as ‘honour’ and ‘honor’ will show.

## How to use it

- The books are only to be read. Nothing in the iCloud folder is to be changed, moved, renamed or deleted, and no book, and no long extract from one, is to be copied into this repository, which is public. If text has to be extracted from a file for searching, keep it outside both the repository and the iCloud folder, and delete it afterwards.
- Each title gives its page counts and ISBNs, so that the right file can be identified. They are for identification only: a difference is to be reported, not corrected on the site.
- Tick a line only when it has been compared. If the book differs, write what the book has, and the page, beneath the line. If the point cannot be confirmed, leave the box empty and say why.
- ‘Kept in’ names the files where the wording is stored. Change those, and then run `node scripts/rebuild-library.js` and `node scripts/build-static.js`. A line marked *(page)* has no source file: the wording is written in the page itself.
- Many book pages were rewritten after the list was first made. Statements that are no longer on a published page have been taken out. The new wording is listed under ‘Said on the page now’. Those lines were gathered by a search and have not been read through, so a few of them are about something other than the edition.
- The list was made by searching for statements about the editions and then reading them through. It should catch nearly all of them, but read each book page beside its book all the same.
- Record each title in `audit.json` as it is finished.

## Step 1: readings to settle

For each, note the exact words in the book and the page.

**The Comedy of Errors**

- [ ] Act 1, Scene 2, Antipholus of Syracuse, ‘I to the world am like a drop of water’: ‘falling there’ or ‘failing there’?
  - On the site: The site prints both. The close reading (`passage-room/comedy-of-errors-drop-of-water/index.html`) has ‘falling’. The guide (`data/books/comedy-of-errors.json`, `drop-of-water`) has ‘failing’, and cites the Astor edition, 1.2.35–38, for it.
  - The book prints:  (page  )

**The Great Gatsby**

- [ ] Last page of Chapter 9, ‘the … future that year by year recedes before us’: ‘orgastic’ or ‘orgiastic’?
  - On the site: The site prints ‘orgiastic’ in the guide (`data/books/the-great-gatsby.json`, `orgiastic-future`), on the book page (`scripts/book-enrichment-data.js`) and in the close reading, and says that the first edition has ‘orgastic’.
  - The book prints:  (page  )
- [ ] American or British spelling? One test is Chapter 9, ‘I’m five years too old to lie to myself and call it honor’ or ‘honour’.
  - On the site: The guide prints ‘honour’ (`im-thirty`). The book page says that the spelling of the first edition is preserved.
  - The book prints:  (page  )

**The Importance of Being Earnest**

- [ ] Act I, Lady Bracknell, and Act III, Miss Prism: ‘hand-bag’ or ‘handbag’?
  - On the site: The site prints both. The guide has ‘A handbag?’ as the quotation (`a-handbag`) and ‘hand-bag’ everywhere else, and the book page has ‘hand-bag’.
  - The book prints:  (page  )

**Anne of Green Gables**

- [ ] American spelling of 1908, or British spelling? One test is Chapter 23, where Anne walks the ridge-pole: ‘honor’ or ‘honour’.
  - On the site: The guide prints ‘honour’ (`walk-the-ridgepole`), from Standard Ebooks. The book page says that the spelling of 1908 is kept.
  - The book prints:  (page  )

**The Scarlet Letter**

- [ ] The title of the introductory sketch: ‘The Custom-House’, ‘The Custom House’ or ‘The Customhouse’?
  - On the site: The guide (`data/books/the-scarlet-letter.json`) has ‘The Customhouse’. The book page and the close reading have ‘The Custom-House’.
  - The book prints:  (page  )

**The Woman in White**

- [ ] First sentence: ‘a Woman’s patience’ or ‘a woman’s patience’? Note ‘a Man’s resolution’ as well.
  - On the site: The site prints both. The guide’s quotation and opening line have ‘woman’s’ with ‘Man’s’ (`womans-patience` and `openingLine`). The book page, and the guide’s note on the capitals, have ‘Woman’s’.
  - The book prints:  (page  )

**The Two Gentlemen of Verona**

- [ ] Act 2, Scene 5, Speed’s first words: ‘Welcome to Padua’ or ‘Milan’?
  - On the site: The book page says that Speed welcomes Launce to Padua. The guide’s note says that its source text reads Milan.
  - The book prints:  (page  )
- [ ] The servant’s name: Launce or Lance? Note Panthino or Pantino as well.
  - On the site: The book page and the close reading have ‘Launce’. The guide has ‘Lance’.
  - The book prints:  (page  )

**M. R. James: Collected Ghost Stories**

- [ ] ‘Rats’: a guest at an inn on the Suffolk coast finds a locked bedroom, opens it, and sees something move under the blankets.
  - On the site: `data/books/m-r-james-collected-ghost-stories.json`, `late-stories`. Written from general knowledge.
  - The book prints:  (page  )
- [ ] ‘Wailing Well’: a troublesome scout goes to fetch water from a field that has been ringed in red on the map. James wrote the story for a camp of Eton scouts.
  - On the site: The same entry. Written from general knowledge.
  - The book prints:  (page  )
- [ ] ‘A Vignette’: a man remembers the garden of his childhood, a gate with a hole in it, and a face looking through. It came out in the year of James’s death, and appears to be based on a memory of his childhood home.
  - On the site: The same entry. Written from general knowledge.
  - The book prints:  (page  )
- [ ] The late stories as a group: four added in 1931, and then ‘The Experiment’, ‘The Malice of Inanimate Objects’ and ‘A Vignette’. Check the titles of all seven, their dates, and the total of thirty-three stories.
  - On the site: `scripts/september-catalogue-data.json` and the same entry in the guide.
  - The book prints:  (page  )

## Step 2: every title

### Adventures of Huckleberry Finn

Page: `books/adventures-of-huckleberry-finn/`. Published as: paperback, 462 pages, ISBN 9798252728056.

Text and translation

- [ ] 1. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*

Study guide

Quotes from: Standard Ebooks text of Adventures of Huckleberry Finn.

### The Adventures of Sherlock Holmes

Page: `books/adventures-of-sherlock-holmes/`. Published as: paperback, 414 pages, ISBN 9798251796889.

Text and translation

- [ ] 1. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Study guide

Quotes from: Standard Ebooks text of The Adventures of Sherlock Holmes.

### The Adventures of Tom Sawyer

Page: `books/the-adventures-of-tom-sawyer/`. Published as: paperback, 295 pages, ISBN 9798170954582.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Complete novel, preserving Twain’s text
- [ ] 3. Chapter summaries and historical context
- [ ] 4. Publication and textual history, including the British, Canadian and American editions
- [ ] 5. Original essays on Hannibal, slavery, childhood, schooling and superstition
- [ ] 6. Contemporary reception and discussion of the original illustration programme

Said on the page now

- [ ] 7. The Astor edition contains the complete novel, with chapter summaries, notes on the history and an account of how the book was published.
- [ ] 8. This edition discusses them and does not print them.
- [ ] 9. The edition explains what Twain changed.
- [ ] 10. The notes explain school punishments, the prizes for learning Bible verses, engagements between children, and the pirate stories that the boys have read.
- [ ] 11. The notes explain old words and the opinions of the time.
- [ ] 12. There are chapter summaries and critical essays, and an account of the London, Toronto and American editions.

Study guide

Quotes from: Standard Ebooks text of The Adventures of Tom Sawyer.

- [ ] 13. His pictures shaped how the book was sold by subscription; they are discussed in the Astor edition but not reproduced. *(guide)*

### The Aeneid

Page: `books/the-aeneid/`. Published as: paperback, 487 pages, ISBN 9798250198097; hardback, 487 pages, ISBN 9798194433131.
Kept in: `scripts/book-formats.json`.

Text and translation

- [ ] 1. This edition has John Dryden’s translation of 1697. *(page)*
- [ ] 2. This edition contains John Dryden’s complete 1697 verse translation with summaries and explanatory notes. *(page)*
- [ ] 3. Dryden’s translation with the paperback’s notes.

### Alice’s Adventures in Wonderland

Page: `books/alices-adventures-in-wonderland/`. Published as: paperback, 177 pages, ISBN 9798194226283.
Kept in: `scripts/format-release-data.js`, `scripts/edition-section-overrides.json`.

Text and translation

- [ ] 1. This edition prints his final revised text, with notes on the Victorian poems he parodies and the Oxford people behind the characters.
- [ ] 2. Final revised text: The edition follows Carroll’s last revised wording.
- [ ] 3. The text is the last that Carroll revised, and the recaps and notes are printed separately from it.

Contents, notes and illustrations

- [ ] 4. Explanatory footnotes throughout
- [ ] 5. Chapter recaps and Victorian context
- [ ] 6. Original essays on Carroll and the book’s history
- [ ] 7. Comparisons with Alice’s Adventures Under Ground
- [ ] 8. The edition gives the history of the book’s publication, and compares it with the manuscript, Alice’s Adventures Under Ground, so that readers can see what Carroll added.

Study guide

Quotes from: Standard Ebooks text of Alice’s Adventures in Wonderland.

### All’s Well That Ends Well

Page: `books/alls-well-that-ends-well/`. Published as: paperback, 163 pages, ISBN 9798247362067.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition has an introduction to each scene and notes on difficult words and passages. *(page)*

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 3. 18 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### American Christmas Stories

Page: `books/american-christmas-stories/`. Published as: paperback, 190 pages, ISBN 9798172140945; hardback, 190 pages, ISBN 9798162714644; kindle, 193 pages.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Historical spelling, punctuation and dialect retained
- [ ] 2. Each story is printed from an identified copy-text, with its spelling, punctuation and dialect retained.
- [ ] 3. The text here was checked against the original.
- [ ] 4. The old spelling and dialect are left as they were, and explained where necessary in the headnotes.

Counts and what is included

- [ ] 5. It is collected here with eight complete American Christmas stories written between 1872 and 1905, from Bret Harte to O. Henry, and six chapters of history.
- [ ] 6. Eight complete stories plus ‘A Visit from St. Nicholas’
- [ ] 7. Six original chapters on American Christmas history
- [ ] 8. The eight stories are Bret Harte’s ‘How Santa Claus Came to Simpson’s Bar’; Kate Douglas Wiggin’s The Birds’ Christmas Carol; William Dean Howells’s ‘Christmas Every Day’; Willa Cather’s ‘The Burglar’s Christmas’; Paul Laurence Dunbar’s ‘One Christmas at Shiloh’; L. Frank Baum’s ‘A Kidnapped Santa Claus’; Owen Wister’s A Journey in Search of Christmas; and O. Henry’s ‘The Gift of the Magi’.
- [ ] 9. Part II has the eight stories.

Contents, notes and illustrations

- [ ] 10. Individual publication histories and identified copy-texts
- [ ] 11. Researched context boxes, chronology and glossary
- [ ] 12. All nine texts are complete.
- [ ] 13. A headnote to each says where it was first published, which text is printed here and what became of it later.
- [ ] 14. The headnotes explain why the date on a title page is not always the date of first publication.
- [ ] 15. The introductory note records two source checks that changed the text printed here.
- [ ] 16. There are no plot-summary boxes; the historical material takes their place.
- [ ] 17. There are also a glossary, a chronology, a list of sources and suggestions for further reading.

### American Ghost Stories

Page: `books/american-ghost-stories/`. Published as: paperback, 244 pages, ISBN 9798171353681; hardback, 244 pages, ISBN 9798162876113; kindle, 268 pages.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Named copy-texts with original spelling and punctuation

Counts and what is included

- [ ] 2. Ten complete stories, 1878–1925
- [ ] 3. Six parts of original historical and literary essays

Contents, notes and illustrations

- [ ] 4. Nearly all first appeared in magazines, and the essays go back to the magazines, editors and publishers who printed them.
- [ ] 5. Context boxes, chronology, glossary and documented sources

Said on the page now

- [ ] 6. Seven of the ten writers are women, and the edition’s essays follow how the stories were bought, edited and kept in print.
- [ ] 7. All ten are printed in full.
- [ ] 8. The spelling and punctuation are those of the editions used.
- [ ] 9. Where sources disagree about a date or about somebody’s life, the notes say so.
- [ ] 10. The texts printed here do not all come from the magazines in which they first appeared.
- [ ] 11. There is no evidence that one of them had read the other, and the edition says so.
- [ ] 12. There are a chronology, a glossary that gives the story in which each word comes, and a list of sources and further reading.

Study guide

Quotes from: Project Gutenberg text of Famous Modern Ghost Stories, ed. Dorothy Scarborough (eBook 15143).

### Animal Farm

Page: `books/animal-farm/`. Published as: paperback, 150 pages, ISBN 9798290029771.

Text and translation

- [ ] 1. The complete text, with notes, and essays on Orwell’s life, the Russian Revolution and Stalin’s rule. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Said on the page now

- [ ] 3. Not sold on Amazon UK or Amazon US: Animal Farm is still in copyright in the United States, and Amazon does not sell this edition in the UK.

### Anne of Green Gables

Page: `books/anne-of-green-gables/`. Published as: paperback, 420 pages, ISBN 9798192839638.
Kept in: `scripts/format-release-data.js`, `scripts/book-enrichment-data.js`, `scripts/edition-section-overrides.json`.

Text and translation

- [ ] 1. This edition follows that first edition, keeping its spelling and punctuation, which later British printings sometimes changed.
- [ ] 2. Montgomery’s spelling, punctuation and dialogue follow the first edition and are not converted to later or British usage.

Contents, notes and illustrations

- [ ] 3. Explanatory footnotes throughout
- [ ] 4. Chapter summaries and historical context
- [ ] 5. Original essays on Prince Edward Island and the 1890s
- [ ] 6. Chronology and publication history
- [ ] 7. Notes identify her references.
- [ ] 8. Each chapter is followed by a short recap and, separately, notes on its setting in the 1890s.

Said on the page now

- [ ] 9. On the drive from the station Anne renames the neighbourhood, and her first act at Green Gables is to negotiate the spelling of her own name.

Study guide

Quotes from: Standard Ebooks text of Anne of Green Gables.

### Antony and Cleopatra

Page: `books/antony-and-cleopatra/`. Published as: paperback, 190 pages, ISBN 9798290410418.
Kept in: `scripts/shakespeare-additions-late-comedies.js`.

Text and translation

- [ ] 1. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. Astor Library edition / Complete text with summaries, notes, context and material for further study. *(page)*

Study guide

Quotes from: Globe/Moby text of Antony and Cleopatra.

- [ ] 4. 24 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### Arden of Faversham

Page: `books/arden-of-faversham/`. Published as: paperback, 117 pages, ISBN 9798190171341.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. Modernised text of the 1592 first quarto
- [ ] 2. The edition follows the first quarto in modernised spelling and punctuation, with scene summaries, line numbering and notes on the same page.

Counts and what is included

- [ ] 3. The introduction describes the real murder and Holinshed’s account of it, the three early editions, other plays about crimes in ordinary families, the history of the play on the stage, and the arguments for Shakespeare, Kyd and other possible authors.

Contents, notes and illustrations

- [ ] 4. Some scholars find Shakespeare in the scene where Alice quarrels with her lover, Mosbie; the introduction sets out the cases for him, for Thomas Kyd and for several hands.
- [ ] 5. Scene summaries before each scene
- [ ] 6. Line numbers and same-page explanatory notes
- [ ] 7. Introductions to authorship, sources and performance

### As You Like It

Page: `books/as-you-like-it/`. Published as: paperback, 138 pages, ISBN 9798246125472.
Kept in: `scripts/shakespeare-additions-late-comedies.js`.

Text and translation

- [ ] 1. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. Astor Library edition / Complete text with summaries, notes, context and material for further study. *(page)*

Study guide

Quotes from: Globe/Moby text of As You Like It.

- [ ] 4. 22 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### The Awakening

Page: `books/the-awakening/`. Published as: paperback, 273 pages, ISBN 9798170371662.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. It is printed here in the first-edition text, without footnotes.
- [ ] 2. Complete 1899 first-edition text
- [ ] 3. The Astor text follows the first edition of 1899.

Contents, notes and illustrations

- [ ] 4. Chapter summaries and contextual notes kept separate from Chopin’s narrative
- [ ] 5. Original material on Grand Isle, New Orleans, Creole society, marriage and property
- [ ] 6. Biographical, publication and reception histories
- [ ] 7. Critical perspectives and researched context on race, music and literary influences

Said on the page now

- [ ] 8. The Astor text follows the first edition of 1899, and is complete.
- [ ] 9. The notes describe Chopin’s earlier stories and how the novel came to be published.
- [ ] 10. The edition has notes on the hotels and cottages where families from New Orleans spent the summer, and on the hurricane of 1893, which destroyed Chênière Caminada before Chopin wrote the novel.
- [ ] 11. The edition has an account of her life and of the writers she read.
- [ ] 12. The summaries and notes come at the ends of the chapters.

Study guide

Quotes from: Standard Ebooks text of The Awakening.

### Bartleby, the Scrivener

Page: `books/bartleby-the-scrivener/`. Published as: paperback, 128 pages, ISBN 9798178046609.
Kept in: `scripts/october-catalogue-data.json`.

Counts and what is included

- [ ] 1. The complete story of 1853, divided by the editor into ten sections

Contents, notes and illustrations

- [ ] 2. A summary of each section and notes on its historical background
- [ ] 3. Material on legal copying, Wall Street, the Court of Chancery, the Tombs prison and the Dead Letter Office
- [ ] 4. An account of what critics have made of the story

### The Blue Castle

Page: `books/the-blue-castle/`. Published as: paperback, 320 pages, ISBN 9798170222759.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Complete novel retaining Canadian spelling and punctuation
- [ ] 2. The edition keeps Montgomery’s Canadian spelling and punctuation.
- [ ] 3. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 4. Explanatory footnotes and chapter summaries
- [ ] 5. Historical context on Muskoka, medicine, marriage, prohibition and motoring
- [ ] 6. Montgomery biography, manuscript history and publication research
- [ ] 7. The notes describe the district as it was at the time.
- [ ] 8. Each chapter is followed by a summary, and footnotes explain the vocabulary and the references.
- [ ] 9. The introduction describes some of the changes.
- [ ] 10. The notes give information about the medicine of the 1920s, so that the consultation can be judged by the standards of its own day.
- [ ] 11. The notes explain the customs and attitudes that lie behind what they say.
- [ ] 12. The edition has chapters on Montgomery’s life, on the writing and publication of the novel, on the people, places and laws mentioned in it, and on what readers have thought of it.

Said on the page now

- [ ] 13. The notes deal with all of these.

### The Brothers Karamazov

Page: `books/the-brothers-karamazov/`. Published as: paperback, 802 pages, ISBN 9798174827714.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. The complete Constance Garnett translation

Contents, notes and illustrations

- [ ] 2. Chapter summaries and explanatory footnotes
- [ ] 3. Historical context, themes and character studies
- [ ] 4. Critical perspectives, glossary and original context essays

Said on the page now

- [ ] 5. The captain, overjoyed, dreams aloud of what the money will do for his family, then crumples the notes and stamps them into the sand.
- [ ] 6. This Astor edition prints Garnett’s complete translation, with chapter summaries and footnotes.

Study guide

Quotes from: The Brothers Karamazov, translated by Constance Garnett, Project Gutenberg eBook 28054.

### The Call of the Wild

Page: `books/call-of-the-wild/`. Published as: paperback, 147 pages, ISBN 9798249952655.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition has notes on each chapter, which explain the history of the Klondike and London’s ideas about evolution. *(page)*

Study guide

Quotes from: Standard Ebooks text of The Call of the Wild.

### Carmilla

Page: `books/carmilla/`. Published as: paperback, 164 pages, ISBN 9798173441751.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. Sheridan Le Fanu’s vampire novella ran in The Dark Blue in 1871 and 1872; this edition prints the 1872 book text with its Prologue.
- [ ] 2. The complete 1872 text with the Hesselius Prologue

Contents, notes and illustrations

- [ ] 3. Chapter summaries and explanatory notes
- [ ] 4. Historical context on vampires, Styria and the Habsburg world
- [ ] 5. Critical perspectives, glossary and publication history

Said on the page now

- [ ] 6. The 1872 text and this edition
- [ ] 7. The text of 1872 has a few mistakes, and this edition keeps them.
- [ ] 8. This edition prints the complete text of 1872, including the Prologue, with chapter summaries and notes.
- [ ] 9. There are also a glossary and a publication history.

Study guide

Quotes from: Project Gutenberg text of In a Glass Darkly, volume 3 (London: Richard Bentley and Son, 1872) (eBook 37174).

### Carnacki, the Ghost-Finder

Page: `books/carnacki-the-ghost-finder/`. Published as: paperback, 211 pages, ISBN 9798172771903.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Documented textual emendations and restoration of British spelling

Counts and what is included

- [ ] 2. William Hope Hodgson published six of these stories in magazines in 1910 and 1912, and this edition prints them in that order, from the magazine texts.
- [ ] 3. Six original stories, in magazine publication order

Contents, notes and illustrations

- [ ] 4. Magazine text distinguished from the reordered 1913 collection
- [ ] 5. Story summaries, explanatory footnotes and contextual panels
- [ ] 6. Essays on psychical research, apparatus, invented vocabulary and later stories

Said on the page now

- [ ] 7. Hodgson made this up, and invented the spelling too.
- [ ] 8. This edition prints the first six, and discusses the other three.
- [ ] 9. This edition prints them in the order in which they came out in the magazines, so it begins with ‘The Gateway of the Monster’ and ends with ‘The Thing Invisible’.
- [ ] 10. British spellings have been restored in the words on a list printed in the edition.
- [ ] 11. Doubtful words are printed as they were, and discussed in the notes.
- [ ] 12. All the footnotes are by the editor.
- [ ] 13. The notes explain old words and references.
- [ ] 14. The introduction covers Hodgson’s life, how the stories were written, and what readers have thought of them.
- [ ] 15. There are also a glossary and a bibliography.
- [ ] 16. The edition says which of Carnacki’s machines could have existed at the time and which Hodgson made up.

Study guide

Quotes from: Project Gutenberg text of Carnacki, the Ghost Finder (eBook 10832).

### Charles I: Selected Writings

Page: `books/charles-i-selected-writings/`. Published as: paperback, 81 pages, ISBN 9798192664049.
Kept in: `scripts/format-release-data.js`, `scripts/book-depth-b.json`.

Contents, notes and illustrations

- [ ] 1. Seventeen primary documents from the reign
- [ ] 2. Original notes and historical context
- [ ] 3. Chronology, people guide and source notes
- [ ] 4. Clear authorship and provenance for every document
- [ ] 5. Each document is labelled as the king’s own writing, a formal text drafted for him, a report of what he said, or a doubtful attribution, and its source is given.
- [ ] 6. Notes explain the people, the law, the religious disputes and the seventeenth-century vocabulary.
- [ ] 7. Both answers are printed here.
- [ ] 8. It is printed separately here, because it cannot be counted among the documents that Charles certainly wrote.

### The Chimes

Page: `books/the-chimes/`. Published as: paperback, 140 pages, ISBN 9798273528116.
Kept in: `scripts/format-release-data.js`.

Text and translation

- [ ] 1. The story keeps Dickens’s spelling, punctuation, capitals and dialect.
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. Original explanatory notes throughout
- [ ] 4. Chapter summaries and historical context
- [ ] 5. Character, theme and critical commentary
- [ ] 6. Glossary, chronology and bibliography
- [ ] 7. Footnotes and the material after each quarter explain the Poor Law, political economy, poverty, needlework, the law on suicide and the arguments for reform.

Study guide

Quotes from: Project Gutenberg text of The Chimes (eBook 653).

### A Christmas Carol

Page: `books/a-christmas-carol/`. Published as: paperback, 137 pages, ISBN 9798271572807.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Read the complete novella with notes beside the moments that need them, then go further into its Victorian setting, characters, most important passages and changing critical life. *(page)*

Study guide

Quotes from: Standard Ebooks text of A Christmas Carol.

### The Comedy of Errors

Page: `books/comedy-of-errors/`. Published as: paperback, 92 pages, ISBN 9798291199299.

Text and translation

- [ ] 1. The complete play with scene introductions, explanatory notes, information about the Roman sources and an account of the First Folio text. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 3. 24 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### Common Sense and The American Crisis

Page: `books/common-sense-and-the-american-crisis/`. Published as: paperback, 386 pages, ISBN 9798175092883.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. The complete enlarged 1776 text of Common Sense

Counts and what is included

- [ ] 2. This edition prints the enlarged text of February 1776 with all sixteen papers of The American Crisis, which followed the war from the retreat of 1776 to the peace.
- [ ] 3. All 16 pieces of The American Crisis

Contents, notes and illustrations

- [ ] 4. Section summaries and explanatory footnotes
- [ ] 5. Historical context, critical perspectives and glossary

Said on the page now

- [ ] 6. This Astor edition prints the complete text of Common Sense of 14 February 1776, with its Appendix and the address to the Quakers.

Study guide

Quotes from: Common Sense, Project Gutenberg eBook 147, a transcription of the enlarged Bradford edition (Philadelphia, 14 February 1776); The American Crisis, from The Writings of Thomas Paine, vol. 1, ed. Moncure Daniel Conway (1894), Project Gutenberg eBook 3741.

### A Connecticut Yankee in King Arthur’s Court

Page: `books/a-connecticut-yankee-in-king-arthurs-court/`. Published as: paperback, 501 pages, ISBN 9798172148361.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Twain’s novel appeared in 1889, and this edition follows the first-edition text.
- [ ] 2. Complete 1889 first-edition text, including the framing narrative and final postscript
- [ ] 3. Original American spelling, dialect and newspaper misspellings retained

Counts and what is included

- [ ] 4. Twain’s two authorial footnotes distinguished from the editorial note

Contents, notes and illustrations

- [ ] 5. Chapter summaries and researched context
- [ ] 6. Publication history, character studies, critical perspectives and glossary

Said on the page now

- [ ] 7. This edition includes the Preface, ‘A Word of Explanation’, ‘The Stranger’s History’, ‘The Tale of the Lost Land’, all forty-four numbered chapters, and the end of the manuscript with the final postscript.
- [ ] 8. The Astor edition discusses them and does not print them.
- [ ] 9. The text is that of the first edition of 1889, and is complete.
- [ ] 10. Twain’s American spelling, his hyphens and his deliberate mistakes have been kept, including the misprints in the Camelot Weekly Hosannah.
- [ ] 11. Twain’s own footnotes in Chapters XIX and XXII have asterisks.
- [ ] 12. There is one footnote by the editor, in Chapter XVI, and it has a dagger.
- [ ] 13. The edition shows which parts are Malory’s.
- [ ] 14. The edition has chapter summaries with notes on the history.
- [ ] 15. There are also a chronology, studies of the characters, a section on the language and an account of what the book is arguing.
- [ ] 16. There are a glossary and a bibliography.

Study guide

Quotes from: Project Gutenberg text of A Connecticut Yankee in King Arthur’s Court (eBook 86).

### Coriolanus

Page: `books/coriolanus/`. Published as: paperback, 187 pages, ISBN 9798246668016.

Text and translation

- [ ] 1. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. Astor Library edition / Complete text with summaries, notes, context and material for further study. *(page)*

Study guide

Quotes from: Globe/Moby text of Coriolanus.

- [ ] 4. 28 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### The Cricket on the Hearth

Page: `books/cricket-on-the-hearth/`. Published as: paperback, 147 pages, ISBN 9798275484595.

Text and translation

- [ ] 1. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Study guide

Quotes from: Project Gutenberg text of The Cricket on the Hearth (eBook 20795).

### Cymbeline

Page: `books/cymbeline/`. Published as: paperback, 186 pages, ISBN 9798188728021.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete play, with material on the British legend and the Italian story behind it, the text in the First Folio, and the play’s stage history. *(page)*

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 3. 24 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### The Death of Ivan Ilyich

Page: `books/the-death-of-ivan-ilyich/`. Published as: paperback, 132 pages, ISBN 9798175031110.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. The complete Louise and Aylmer Maude translation

Contents, notes and illustrations

- [ ] 2. Chapter summaries and explanatory footnotes
- [ ] 3. Historical context on Russian law, medicine and social rank
- [ ] 4. Character studies, reception history and glossary

Said on the page now

- [ ] 5. The translation is by Louise and Aylmer Maude.
- [ ] 6. Martin Heidegger mentions it in a footnote to Being and Time (1927), where he discusses how people think of death as something that happens to others.
- [ ] 7. The Maudes’ translation and this edition
- [ ] 8. This edition prints the Maudes’ complete translation with chapter summaries and footnotes.

Study guide

Quotes from: the Louise and Aylmer Maude translation, from an Internet Archive transcription checked against the Oxford printing of 1935.

### The Diary of a Nobody

Page: `books/the-diary-of-a-nobody/`. Published as: paperback, 192 pages, ISBN 9798173003317.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Original spelling, punctuation and emphatic italics retained
- [ ] 2. This edition follows a public-domain transcription of an Arrowsmith book edition.
- [ ] 3. The text has not been modernised.

Contents, notes and illustrations

- [ ] 4. Complete book text, including Pooter’s introduction and original chapter arguments
- [ ] 5. Editorial summaries and context after every chapter
- [ ] 6. Explanatory footnotes and glossary
- [ ] 7. Publication history and context on Holloway, the Victorian clerk, money and suburban life

Said on the page now

- [ ] 8. The edition explains how the book differs from the version in Punch.
- [ ] 9. It includes Mr Pooter’s introduction and the original short summaries printed under the chapter headings.
- [ ] 10. The old spelling and punctuation and the many italics have been kept, and so have Pooter’s misquotations and mistakes.
- [ ] 11. The textual note says which parts of the book are original and which have been added for this edition.
- [ ] 12. The introduction has a short account of their lives.
- [ ] 13. It describes Weedon’s twenty-six drawings for the 1892 book, which are not printed here.
- [ ] 14. The ornaments in this edition are modern.
- [ ] 15. The notes explain the references and the old words.
- [ ] 16. There are explanatory notes at the foot of the page.
- [ ] 17. The front matter has a biography, publication details, a textual note, a chronology and sections on the diary form, the language and what readers have thought of the book.

Study guide

Quotes from: Project Gutenberg text of The Diary of a Nobody (eBook 1026).

### Dickens at Christmas

Page: `books/dickens-at-christmas/`. Published as: paperback, 460 pages, ISBN 9798276973210; hardback, 460 pages, ISBN 9798277060636.
Kept in: `scripts/format-release-data.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. Dickens wrote five Christmas books between 1843 and 1848, and four of them are here: A Christmas Carol, The Chimes, The Cricket on the Hearth and The Haunted Man.
- [ ] 3. Four complete and unabridged Dickens Christmas books

Contents, notes and illustrations

- [ ] 4. The fifth, The Battle of Life (1846), is the only one without a supernatural visitor, and it is not included.
- [ ] 5. An original introduction and individual book headnotes
- [ ] 6. Chapter summaries and historical context
- [ ] 7. Notes, glossary, chronology and further reading
- [ ] 8. The fifth book, The Battle of Life, is not included.
- [ ] 9. An introduction, and a headnote before each book, say when and how it first appeared.
- [ ] 10. Each book is then printed complete.
- [ ] 11. There are chapter summaries, footnotes and notes on the history behind each story.
- [ ] 12. The paperback’s headnotes, summaries and notes.

### Doctor Faustus

Page: `books/doctor-faustus/`. Published as: paperback, 92 pages, ISBN 9798292499053.
Kept in: `scripts/main-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition contains the complete play, summaries, explanatory notes, and material on its form, publication history and interpretation. *(page)*

Study guide

Quotes from: Project Gutenberg text of the 1604 quarto (the A-text), edited by Alexander Dyce.

### A Doll’s House

Page: `books/a-dolls-house/`. Published as: paperback, 168 pages, ISBN 9798171046972.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Ibsen’s play was first performed in Copenhagen in 1879; Astor uses R. Farquharson Sharp’s translation of 1910.
- [ ] 2. Complete play in R. Farquharson Sharp’s 1910 translation
- [ ] 3. On-page explanatory footnotes and notes on Ibsen’s original wording and figures
- [ ] 4. This edition uses R. Farquharson Sharp’s English translation, published by J. M. Dent in Everyman’s Library in 1910.
- [ ] 5. Sharp is credited as translator and Haydn Wood as editor.

Counts and what is included

- [ ] 6. Line numbering throughout all three acts

Contents, notes and illustrations

- [ ] 7. Act-end summaries and contextual material
- [ ] 8. Norwegian law, Laura Kieler, publication, performance and critical history

Said on the page now

- [ ] 9. This Astor edition uses a later one, by Sharp.
- [ ] 10. The numbers belong to this edition.
- [ ] 11. The edition explains what is known about this.
- [ ] 12. The notes on Doctor Rank explain his illness in the medical language of the time.
- [ ] 13. Ibsen does not name the disease, and the notes do not either.
- [ ] 14. There are summaries of all three acts.

Study guide

Quotes from: Standard Ebooks text of A Doll’s House, in R. Farquharson Sharp’s English translation.

### The Doves’ Nest and Other Stories

Page: `books/the-doves-nest-and-other-stories/`. Published as: paperback, 133 pages, ISBN 9798192491508.
Kept in: `scripts/format-release-data.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. Astor prints ten of its twenty-one pieces, the six finished stories and four that she left unfinished, and the notes say what state each one was in.
- [ ] 3. Ten selected stories and fragments from the 1923 collection
- [ ] 4. All six of the finished stories are here: ‘The Doll’s House’, ‘Honeymoon’, ‘A Cup of Tea’, ‘Taking the Veil’, ‘The Fly’ and ‘The Canary’.

Contents, notes and illustrations

- [ ] 5. Original explanatory notes and historical context
- [ ] 6. Biography, chronology and publication history
- [ ] 7. A glossary and documented sources
- [ ] 8. The edition says what state each piece was in when Mansfield left it, and how Murry put the book together.
- [ ] 9. The notes and the chronology deal with Wellington and Karori, domestic service, money, the First World War, the death of Mansfield’s brother Leslie Beauchamp, and the treatment of tuberculosis at the time.

### Dracula

Page: `books/dracula/`. Published as: paperback, 608 pages, ISBN 9798278771876; paperback, 343 pages, ISBN 9798180642783; hardback, 538 pages, ISBN 9798170018826.
Kept in: `scripts/book-formats.json`.

Text and translation

- [ ] 1. It includes an account of Stoker’s life and of earlier stories about vampires, introductions to the chief characters, close readings, a discussion of the novel’s form and its Victorian background, and a selected bibliography. *(page)*
- [ ] 2. The complete text with chapter summaries and commentary.

Contents, notes and illustrations

- [ ] 3. The reader’s edition has notes on every chapter. *(page)*

Study guide

Quotes from: Standard Ebooks text of Dracula.

### Dubliners

Page: `books/dubliners/`. Published as: paperback, 329 pages, ISBN 9798161171820.
Kept in: `scripts/october-catalogue-data.json`.

Counts and what is included

- [ ] 1. All fifteen stories, from ‘The Sisters’ to ‘The Dead’, in the text of the first edition

Contents, notes and illustrations

- [ ] 2. A summary and a note on the historical background after each story
- [ ] 3. Notes on Dublin’s streets and institutions, the Church, politics, work, emigration and music
- [ ] 4. The history of the book’s publication, its reception and its adaptations

### The Duchess of Malfi

Page: `books/the-duchess-of-malfi/`. Published as: paperback, 177 pages, ISBN 9798292684725.
Kept in: `scripts/main-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition contains the complete play, summaries, explanatory notes, and material on its form, publication history and interpretation. *(page)*

Study guide

Quotes from: Project Gutenberg text of The Duchess of Malfi, in an early twentieth-century modernised edition.

### E. F. Benson Ghost Stories

Page: `books/e-f-benson-ghost-stories/`. Published as: paperback, 567 pages, ISBN 9798173814746.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. This volume brings together two of E. F. Benson’s major supernatural collections in full, The Room in the Tower and Other Stories (1912) and Visible and Invisible (1923): twenty-nine stories in all, seventeen from the first book and twelve from the second.
- [ ] 3. 29 complete supernatural stories
- [ ] 4. The two collections are brought together here in full: 29 complete supernatural stories, seventeen from The Room in the Tower and twelve from Visible and Invisible.

Contents, notes and illustrations

- [ ] 5. Story summaries and explanatory footnotes
- [ ] 6. Historical context and psychical-research background
- [ ] 7. Glossary, publication history and reception

Said on the page now

- [ ] 8. This edition contains two books of ghost stories by E.

Study guide

Quotes from: The Room in the Tower and Other Stories (London: Mills & Boon, 1912), Project Gutenberg eBook 72421; Visible and Invisible (London: Hutchinson, 1923), Project Gutenberg eBook 60339.

### Edgar Allan Poe: Selected Tales

Page: `books/edgar-allan-poe-selected-tales/`. Published as: paperback, 195 pages, ISBN 9798170412334; hardback, 195 pages, ISBN 9798164783761.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. A textual note identifying revised versions and significant textual choices
- [ ] 2. A familiar story can read differently from its first magazine appearance, and the edition says which version it prints.

Counts and what is included

- [ ] 3. This one prints ten tales, among them ‘The Fall of the House of Usher’, ‘The Tell-Tale Heart’, ‘The Black Cat’ and two of the Dupin detective stories, and says for each which printing it follows.
- [ ] 4. Ten complete tales, first published between 1839 and 1849

Contents, notes and illustrations

- [ ] 5. Story summaries and researched historical context
- [ ] 6. Publication histories for every tale
- [ ] 7. Original material on Poe, magazine publishing, Gothic fiction and early detective stories
- [ ] 8. Each story is printed complete.
- [ ] 9. The selection is Astor’s; Poe never published a collection under this title.
- [ ] 10. The edition records the original publication setting of each story.
- [ ] 11. The edition records that ‘The Tell-Tale Heart’ appeared in January 1843 in the first number of James Russell Lowell’s The Pioneer, for which Poe received ten dollars.
- [ ] 12. The textual note says where each story was first printed and which version is used here.
- [ ] 13. The notes explain Poe’s historical references, and say where he was not writing history.
- [ ] 14. Each story is followed by a summary and by notes on its background and publication.
- [ ] 15. ‘Ligeia’ and ‘The Gold-Bug’, for example, are not included.

Still open in the audit

### Edward III

Page: `books/edward-iii/`. Published as: paperback, 116 pages, ISBN 9798190098969.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. Complete play edited from the 1596 quarto
- [ ] 2. The complete text of the first quarto, in modernised spelling and punctuation.

Contents, notes and illustrations

- [ ] 3. Scene summaries before every scene
- [ ] 4. Explanatory notes at the foot of each page
- [ ] 5. Introductions to authorship, sources and performance
- [ ] 6. Each scene opens with a short summary, and the notes are at the foot of the page.
- [ ] 7. The introductions discuss who may have written the play, the chronicles and the prose tale from which the story was taken, the play’s verse, the early text, and modern productions.

### Ethan Frome

Page: `books/ethan-frome/`. Published as: paperback, 156 pages, ISBN 9798278069935.
Kept in: `scripts/format-release-data.js`.

Text and translation

- [ ] 1. The text is Scribner’s of 1911.
- [ ] 2. Its spelling and punctuation, and the phonetic spelling of Starkfield speech, are kept; only obvious misprints are corrected.

Contents, notes and illustrations

- [ ] 3. Original explanatory footnotes throughout
- [ ] 4. Chapter summaries and researched historical context
- [ ] 5. Essays on New England life, work, marriage and medicine
- [ ] 6. Glossary, chronology, sources and reception history
- [ ] 7. The notes and essays explain rural work and debt, the geography of the Berkshires, winter travel, patent medicines, medical care, marriage and divorce, and the novel’s adaptations and reception.

Study guide

Quotes from: Standard Ebooks text of Ethan Frome.

### Frankenstein; or, The Modern Prometheus

Page: `books/frankenstein/`. Published as: paperback, 379 pages, ISBN 9798271641909; paperback, 360 pages, ISBN 9798198589384; hardback, 379 pages, ISBN 9798170241118.

Text and translation

- [ ] 1. Astor publishes two editions: a commentary edition comparing the 1818 and 1831 texts, and the 1831 text with a new introduction. *(page)*
- [ ] 2. The introduced Astor edition presents Shelley’s 1831 text with introduction. *(page)*
- [ ] 3. *To find out:* Which text does the commentary edition print, 1818 or 1831? The page says only that it compares the two, and the author page (`authors/mary-shelley/`) says that Astor prints the text of 1831.

Contents, notes and illustrations

- [ ] 4. The full Astor commentary edition compares the 1818 and 1831 texts. *(page)*

Study guide

Quotes from: Standard Ebooks text of Frankenstein, in Mary Shelley’s revised edition of 1831.

### Great Expectations

Page: `books/great-expectations/`. Published as: paperback, 747 pages, ISBN 9798252103594; paperback, 721 pages, ISBN 9798180955487.

Study guide

Quotes from: Standard Ebooks text of Great Expectations.

### The Great Gatsby

Page: `books/the-great-gatsby/`. Published as: paperback, 229 pages, ISBN 9798192791202; hardback, 229 pages, ISBN 9798193678113.
Kept in: `scripts/format-release-data.js`, `scripts/edition-section-overrides.json`.

Text and translation

- [ ] 1. Fitzgerald published the novel in April 1925; this edition follows the first-edition text.
- [ ] 2. First-edition text: Spelling and punctuation are preserved, with only evident typographical errors corrected.
- [ ] 3. Fitzgerald’s wording, spelling and punctuation follow the first edition.

Contents, notes and illustrations

- [ ] 4. Explanatory footnotes throughout
- [ ] 5. Chapter-by-chapter summaries and historical context
- [ ] 6. Original essays on New York and the 1920s
- [ ] 7. A Fitzgerald chronology and publication history
- [ ] 8. The notes explain period details; they do not replace them with modern equivalents.
- [ ] 9. Each chapter is followed by a recap and, separately, notes on its history.
- [ ] 10. The introduction covers the writing of the novel, its first reception and its revival.

Study guide

Quotes from: Standard Ebooks text of The Great Gatsby.

### Gulliver’s Travels

Page: `books/gullivers-travels/`. Published as: paperback, 420 pages, ISBN 9798250891509.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. The edition sets the four voyages beside the travel books, politics and printing trade of Swift’s time. *(page)*

Said on the page now

- [ ] 3. The edition used corrected material, and many modern editions are based on it.

Study guide

Quotes from: Standard Ebooks text of Gulliver’s Travels.

### Hamlet

Page: `books/hamlet/`. Published as: paperback, 214 pages, ISBN 9798245718286.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete play, with scene introductions, notes, and essays on the early texts, revenge drama, imagery and performance. *(page)*

Said on the page now

- [ ] 3. The text is often called a ‘bad quarto’.

Study guide

Quotes from: Globe/Moby text of Hamlet.

- [ ] 4. 24 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### Hamlet (expanded scholarly edition)

Page: `books/hamlet-expanded-scholarly-edition/`. Published as: paperback, 276 pages, ISBN 9798190537956.
Kept in: `scripts/edition-update-data.js`, `scripts/book-depth-seasonal.json`, `scripts/edition-section-overrides.json`, `scripts/rebuild-edition-update.js`.

Text and translation

- [ ] 1. This larger Astor edition prints a conflated text with commentary on the same page, followed by long sections on the three texts, the criticism and four centuries of performance.
- [ ] 2. Complete conflated modern-spelling text
- [ ] 3. The Astor text is based on the Second Quarto, and adds important passages from the Folio.

Contents, notes and illustrations

- [ ] 4. Expanded Scholarly Edition / Premium Astor scholarly edition
- [ ] 5. Scene summaries and line-numbered text
- [ ] 6. Same-page notes and full commentary
- [ ] 7. Critical essays, glossary and performance history
- [ ] 8. Line numbers restart in each scene, and summaries and footnotes deal with difficult language and staging on the page where they come up.
- [ ] 9. Extended essays cover Shakespeare, sources, Denmark, Elizabethan politics, ghosts and Purgatory, the Reformation, delay, Hamlet’s age, Claudius, Gertrude, Ophelia, language, criticism, theatre and cinema.

### The Haunted Man and the Ghost’s Bargain

Page: `books/the-haunted-man-and-the-ghosts-bargain/`. Published as: paperback, 145 pages, ISBN 9798275599626.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. Dickens’s spelling, capitals and paragraphing are kept; quotation marks and dashes are made consistent and obvious misprints corrected.
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. Original introduction and historical context
- [ ] 4. Chapter summaries and contextual annotations
- [ ] 5. Glossary, character guide and critical commentary
- [ ] 6. An essay on stage history and Pepper’s Ghost
- [ ] 7. The notes come outside the story, and unfamiliar words are gathered in a glossary.

Study guide

Quotes from: Project Gutenberg text of The Haunted Man and the Ghost’s Bargain (eBook 644).

### Heart of Darkness

Page: `books/heart-of-darkness/`. Published as: paperback, 191 pages, ISBN 9798176528787; kindle, 203 pages.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. Joseph Conrad drew the story from his own voyage up the Congo in 1890; this edition prints the 1902 book text.

Counts and what is included

- [ ] 2. This Astor edition prints the complete 1902 book text with explanatory footnotes throughout, historical context on the Congo Free State, critical perspectives and a documentary record.

Contents, notes and illustrations

- [ ] 3. The complete 1902 book text
- [ ] 4. Explanatory footnotes throughout
- [ ] 5. Historical context on the Congo Free State
- [ ] 6. Critical perspectives and a documentary record

Said on the page now

- [ ] 7. The 1902 text and this edition

Study guide

Quotes from: Youth: A Narrative, and Two Other Stories (Edinburgh and London: William Blackwood and Sons, 1902), Internet Archive scan; with Project Gutenberg eBook 526.

### Henry IV, Part 1

Page: `books/henry-iv-part-1/`. Published as: paperback, 140 pages, ISBN 9798241206978.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition contains the complete play with scene summaries and explanatory notes. *(page)*

Said on the page now

- [ ] 3. Both parts of the play, complete, with ‘What’s Just Happened?’ summaries, key quotations, themes, character analysis and critical perspectives.

Study guide

Quotes from: Globe/Moby text of Henry IV, Part 1.

- [ ] 4. 23 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### Henry IV, Part 2

Page: `books/henry-iv-part-2/`. Published as: paperback, 151 pages, ISBN 9798241209634.

Text and translation

- [ ] 1. The complete play, with notes, a summary of each scene, and material on the 1600 quarto and the play’s history. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 3. 23 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### Henry IV, Parts 1 and 2

Page: `books/henry-iv-parts-1-and-2/`. Published as: paperback, 284 pages, ISBN 9798247767282.
Kept in: `scripts/build-static.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. Both parts of Henry IV in one volume.
- [ ] 3. The edition contains both plays complete, with notes and a summary of each scene. *(page)*

Said on the page now

- [ ] 4. Both parts of the play, complete, with ‘What’s Just Happened?’ summaries, key quotations, themes, character analysis and critical perspectives.

### Henry V

Page: `books/henry-v/`. Published as: paperback, 149 pages, ISBN 9798246132883.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-history.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*

Said on the page now

- [ ] 4. The complete play, with ‘What’s Just Happened?’ summaries, key quotations, themes, character analysis and critical perspectives.

Study guide

Quotes from: Globe/Moby text of Henry V.

- [ ] 5. 24 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### Henry VI, Part 1

Page: `books/henry-vi-part-1/`. Published as: paperback, 135 pages, ISBN 9798241351715.

Text and translation

- [ ] 1. Its supporting material covers the Hundred Years’ War, Joan and Talbot, the Temple Garden, the First Folio text and the modern evidence for collaborative authorship. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. The edition contains the complete play with notes and a summary of each scene. *(page)*

### Henry VI, Part 2

Page: `books/henry-vi-part-2/`. Published as: paperback, 149 pages, ISBN 9798257528347.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete play with an introduction to each scene and notes on the text. *(page)*

### Henry VI, Part 3

Page: `books/henry-vi-part-3/`. Published as: paperback, 145 pages, ISBN 9798241355515.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete play with an introduction to each scene and notes on the text. *(page)*

### Henry VI, Parts 1, 2 and 3

Page: `books/henry-vi-parts-1-2-and-3/`. Published as: paperback, 425 pages, ISBN 9798291644492.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-history.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. The edition contains the three complete plays, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*

### Henry VIII

Page: `books/henry-viii/`. Published as: paperback, 170 pages, ISBN 9798248003419.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-history.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*

### Home to Harlem

Page: `books/home-to-harlem/`. Published as: paperback, 266 pages, ISBN 9798164582210; kindle, 283 pages.
Kept in: `scripts/october-catalogue-data.json`.

Counts and what is included

- [ ] 1. The complete novel of 1928, in its three parts and twenty-one chapters

Contents, notes and illustrations

- [ ] 2. A summary of each chapter and notes on its historical background
- [ ] 3. Explanatory footnotes and a glossary, with a bibliography
- [ ] 4. Material on McKay, the Harlem Renaissance, the Great Migration, Haiti and the racial violence of 1919
- [ ] 5. The history of the novel’s publication and reception

### The Hound of the Baskervilles

Page: `books/the-hound-of-the-baskervilles/`. Published as: paperback, 272 pages, ISBN 9798176521214.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. The third Sherlock Holmes novel sends Watson to Dartmoor to guard the heir; this edition prints the first London edition of 1902.

Contents, notes and illustrations

- [ ] 2. The complete 1902 novel
- [ ] 3. Chapter summaries and contextual notes
- [ ] 4. Explanatory footnotes throughout
- [ ] 5. Publication, reception and adaptation history

Said on the page now

- [ ] 6. A footnote to the first part said that Doyle’s friend Mr.
- [ ] 7. The 1902 text and this edition
- [ ] 8. This edition prints the complete novel of 1902, with chapter summaries, notes on the background and footnotes.

Study guide

Quotes from: The Hound of the Baskervilles (London: George Newnes, 1902), two Internet Archive scans of the first edition.

### The House on the Borderland

Page: `books/the-house-on-the-borderland/`. Published as: paperback, 239 pages, ISBN 9798172153532.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Complete novel based on the 1908 Chapman & Hall text
- [ ] 2. Hodgson’s punctuation, spelling and fictional editorial apparatus retained
- [ ] 3. The text follows the Project Gutenberg transcription of the 1908 edition.

Contents, notes and illustrations

- [ ] 4. Chapter summaries and contextual material
- [ ] 5. Context essays on Ardrahan’s landscape and the astronomy of the later chapters
- [ ] 6. Chronology, character studies, critical perspectives, reception history and glossary

Said on the page now

- [ ] 7. The voice of the frame and the sixteen footnotes
- [ ] 8. The editor was given the manuscript, and signs the introduction with Hodgson’s own name.
- [ ] 9. An introduction, twenty-seven short chapters and a closing poem, about 50,000 words, with an editor’s footnotes and a manuscript that stops in the middle of a word
- [ ] 10. Some broken spacing and quotation marks have been repaired, and so has the date of the introduction.
- [ ] 11. The edition has chapter summaries, notes on the history and the characters, and key passages.
- [ ] 12. There are also a chronology, a section on sources and influences, and a bibliography.

Study guide

Quotes from: Project Gutenberg text of The House on the Borderland (eBook 10002).

### The Iliad

Page: `books/the-iliad/`. Published as: paperback, 468 pages, ISBN 9798251370485; hardback, 468 pages, ISBN 9798194474769.
Kept in: `scripts/edition-update-data.js`, `scripts/book-depth-a.json`, `scripts/book-formats.json`, `scripts/edition-section-overrides.json`.

Text and translation

- [ ] 1. Astor uses Samuel Butler’s prose translation of 1898.
- [ ] 2. Samuel Butler’s complete 1898 prose translation
- [ ] 3. Butler uses the Roman names for the gods, and readers who know another translation may not recognise them at first.

Counts and what is included

- [ ] 4. Twenty-four books: The poem’s inherited division is retained throughout the edition.
- [ ] 5. Summaries and context boxes for all twenty-four books

Contents, notes and illustrations

- [ ] 6. Footnotes on vocabulary, names and Homeric terms
- [ ] 7. Critical essays, character studies and thematic analysis
- [ ] 8. Glossary, bibliography and teaching pathways
- [ ] 9. Each book of the poem has a summary and a note on its context.
- [ ] 10. Longer essays introduce Homer, Samuel Butler’s translation, oral poetry, the Homeric question, the history that may lie behind Troy, and how the poem came down to us.
- [ ] 11. Character studies and critical essays follow honour, glory, death, fate, the gods, the speeches, the similes and the fighting, and what later readers have made of Achilles, Hector, Priam and the war.
- [ ] 12. The same text and notes as the paperback.

Study guide

Quotes from: Samuel Butler’s prose translation of the Iliad (1898), Project Gutenberg eBook 2199.

### The Importance of Being Earnest

Page: `books/the-importance-of-being-earnest/`. Published as: paperback, 120 pages, ISBN 9798170375905.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Wilde’s play opened at the St James’s Theatre on 14 February 1895, and this edition follows the first book edition of 1899.

Contents, notes and illustrations

- [ ] 2. Complete three-act 1899 first book text, corrected by Wilde
- [ ] 3. Act summaries and historical context
- [ ] 4. Composition, publication and performance history
- [ ] 5. Character studies and critical perspectives
- [ ] 6. The notes explain how the versions differ.

Said on the page now

- [ ] 7. This edition follows the first book edition of 1899, which has three acts and was corrected by Wilde.
- [ ] 8. The notes explain how the versions differ, and what unfamiliar words mean.
- [ ] 9. There is a summary of each act.
- [ ] 10. The introduction explains how the play was written and changed, how it was first performed, and what people have thought of it since.

Study guide

Quotes from: Standard Ebooks text of The Importance of Being Earnest.

### Jane Eyre

Page: `books/jane-eyre/`. Published as: paperback, 654 pages, ISBN 9798252581101.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. Brontë’s chapter divisions, paragraphing, spelling and punctuation are kept.
- [ ] 2. The edition also covers the Bell pseudonyms, the novel’s sources, the main critical readings, its reception, and the later lives of Jane, Rochester, Bertha Mason, St John Rivers and Helen Burns in other books.
- [ ] 3. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 4. Original introduction and critical essays
- [ ] 5. Chapter summaries and historical context boxes
- [ ] 6. Character studies, themes and key-passage analysis
- [ ] 7. Chronology, glossary, bibliography and reception history
- [ ] 8. The historical notes come in boxes after each chapter, and there are no footnotes on the pages of the novel.

Study guide

Quotes from: Standard Ebooks text of Jane Eyre.

### Julius Caesar

Page: `books/julius-caesar/`. Published as: paperback, 153 pages, ISBN 9798271640186.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Scene recaps and contextual notes
- [ ] 3. Key quotations and themes
- [ ] 4. Critical commentary for reading and study
- [ ] 5. Each scene has a short summary, and the notes explain Roman names, offices and customs.

Said on the page now

- [ ] 6. All later editions are based on that text, though editors change some of the punctuation, spelling and stage directions.
- [ ] 7. The edition’s commentary compares what the characters say about one another at different times.

Study guide

Quotes from: Globe/Moby text of Julius Caesar.

- [ ] 8. 22 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### King John

Page: `books/king-john/`. Published as: paperback, 144 pages, ISBN 9798247779803.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-history.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 4. 24 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### King Lear

Page: `books/king-lear/`. Published as: paperback, 196 pages, ISBN 9798290311531.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition contains the complete play with notes. *(page)*

Study guide

Quotes from: Globe/Moby text of King Lear.

- [ ] 3. 22 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### King Lear (expanded scholarly edition)

Page: `books/king-lear-expanded-scholarly-edition/`. Published as: paperback, 265 pages, ISBN 9798190531473.
Kept in: `scripts/edition-update-data.js`, `scripts/book-depth-seasonal.json`, `scripts/rebuild-edition-update.js`.

Text and translation

- [ ] 1. This larger edition prints a conflated text with full commentary and explains the differences, with chapters on the double plot, the politics of the time and the play on stage.
- [ ] 2. Complete modern-spelling conflated text
- [ ] 3. The complete text in modern spelling, with line numbers by scene, summaries and notes on the page.

Counts and what is included

- [ ] 4. Forty key passages sit within essays on a divided Britain, revision, Lear, Edmund, Edgar, the Fool, the three daughters, madness, blindness, social justice, dramatic form, criticism and performance.

Contents, notes and illustrations

- [ ] 5. Expanded Scholarly Edition / Premium Astor scholarly edition
- [ ] 6. Scene summaries and line-numbered text
- [ ] 7. Same-page notes and full commentary
- [ ] 8. Critical essays, glossary and performance history
- [ ] 9. The scene is discussed in the edition’s sections on blindness, language and performance.

### Locrine

Page: `books/locrine/`. Published as: paperback, 130 pages, ISBN 9798190332360.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. Complete modern-spelling text of the 1595 quarto
- [ ] 2. The complete play appears in modern spelling with line numbers, summaries and same-page commentary.

Contents, notes and illustrations

- [ ] 3. Scene summaries and line-numbered text
- [ ] 4. Same-page explanatory notes
- [ ] 5. Introductions to authorship, sources and performance
- [ ] 6. The introduction explains why the play was once thought to be Shakespeare’s, and why it is not now.

### The London Prodigal

Page: `books/the-london-prodigal/`. Published as: paperback, 112 pages, ISBN 9798190176391.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. The complete text of the 1605 quarto
- [ ] 2. The complete 1605 text is modernised, with summaries, line numbers and explanatory notes on the page.

Contents, notes and illustrations

- [ ] 3. Scene summaries and line-numbered text
- [ ] 4. Explanatory notes on the relevant page
- [ ] 5. Introductions to authorship, context and performance
- [ ] 6. The introduction discusses who wrote the play, and whether Shakespeare’s company acted it.

### Love’s Labour’s Lost

Page: `books/loves-labours-lost/`. Published as: paperback, 138 pages, ISBN 9798247190998.
Kept in: `scripts/shakespeare-additions-history.js`, `scripts/rebuild-shakespeare-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 4. 24 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### Lyrical Ballads

Page: `books/lyrical-ballads/`. Published as: paperback, 212 pages, ISBN 9798192535134.
Kept in: `scripts/format-release-data.js`, `scripts/book-depth-a.json`.

Text and translation

- [ ] 1. The Astor selection prints the 1798 and 1800 texts, and is not a collected edition of either poet.

Counts and what is included

- [ ] 2. This edition prints thirty-six poems from the 1798 and 1800 editions as they first appeared, including Coleridge’s original spelling of the Mariner.
- [ ] 3. Thirty-six poems: The Astor edition draws from the 1798 and 1800 contents.
- [ ] 4. Thirty-six poems selected from the 1798 and 1800 editions
- [ ] 5. This is a selection of thirty-six poems, and the introduction says so.

Contents, notes and illustrations

- [ ] 6. Original explanatory notes and poem summaries
- [ ] 7. Historical, biographical and publication context
- [ ] 8. Chronology, glossary and documented sources

Said on the page now

- [ ] 9. Coleridge’s ‘Marinere’ comes next, in ballad stanzas and an imitation of old spelling.
- [ ] 10. Spelling, punctuation and capitals follow the 1798 or 1800 text; the poets’ later revisions are not used.
- [ ] 11. Its archaic spelling and supernatural voyage differ markedly from the ordinary conversations elsewhere in the book.

Study guide

Quotes from: Project Gutenberg text of Lyrical Ballads, With a Few Other Poems (eBook 9622).

- [ ] 12. Twenty-three poems in 1798, opening with ‘The Rime of the Ancyent Marinere’ and closing with ‘Tintern Abbey’; the Astor edition adds poems from the 1800 volume *(guide)*
- [ ] 13. 19 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### M. R. James: Collected Ghost Stories

Page: `books/m-r-james-collected-ghost-stories/`. Published as: paperback, 590 pages, ISBN 9798170644032.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. All thirty-three that he finished are here, from the four original volumes, the 1931 collection and three later stories, with seven pieces James wrote about the ghost story itself.
- [ ] 3. 33 completed ghost stories
- [ ] 4. Seven writings by James on ghost-story composition
- [ ] 5. The volume gathers thirty-three completed ghost stories.
- [ ] 6. Twenty-six come from James’s four original collections: Ghost Stories of an Antiquary, More Ghost Stories, A Thin Ghost and Others, and A Warning to the Curious and Other Ghost Stories.
- [ ] 7. Four further completed stories were added to the collected edition of 1931.

Contents, notes and illustrations

- [ ] 8. Story summaries and researched context
- [ ] 9. Publication histories and first-appearance details
- [ ] 10. Biography, chronology, glossary and essays on sources and afterlives

Said on the page now

- [ ] 11. James knew a great deal about such things from his work, and the edition explains some of it.
- [ ] 12. James’s spelling and punctuation and his Latin and other foreign words have been kept.
- [ ] 13. There is a summary of every story, with notes on things that are hard to understand.
- [ ] 14. There are also a glossary and a chronology.
- [ ] 15. Where it is not certain that a place or a source is the right one, the edition says so.
- [ ] 16. The edition describes the main adaptations, and says which book each story first appeared in.
- [ ] 17. The shop link is for this edition of thirty-three stories.

Study guide

Quotes from: Project Gutenberg text of Ghost Stories of an Antiquary (eBook 8486).

### Macbeth

Page: `books/macbeth/`. Published as: paperback, 156 pages, ISBN 9798249139070.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition contains the complete play with scene summaries, line numbers and explanatory notes on language and imagery. *(page)*

Said on the page now

- [ ] 3. Macready performed at the Astor Opera House; Forrest performed nearby at the Broadway Theatre.

Study guide

Quotes from: Globe/Moby text of Macbeth.

- [ ] 4. 22 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### Macbeth (expanded scholarly edition)

Page: `books/macbeth-expanded-scholarly-edition/`. Published as: paperback, 226 pages, ISBN 9798190399516.
Kept in: `scripts/edition-update-data.js`, `scripts/rebuild-edition-update.js`.

Text and translation

- [ ] 1. Complete modern-spelling text of the play
- [ ] 2. The Folio text in modern spelling, with scene summaries, line numbers by scene and commentary.

Counts and what is included

- [ ] 3. Forty key passages join essays on Holinshed, James I, the historical Macbeth, witchcraft, prophecy, moral responsibility, marriage, masculinity, children, succession, language, chronology, criticism, theatre and film.

Contents, notes and illustrations

- [ ] 4. The larger Astor edition has commentary on the same page as the text and essays on the Folio, Middleton, James I, witchcraft, equivocation and the play on stage.
- [ ] 5. Expanded Scholarly Edition / Premium Astor scholarly edition
- [ ] 6. Scene summaries and line-numbered text
- [ ] 7. Same-page explanatory notes and commentary
- [ ] 8. Critical essays, key passages and performance history
- [ ] 9. Textual problems and the passages that may be Middleton’s are marked.

Said on the page now

- [ ] 10. The text is unusually short, and some scholars think that it was cut for performance.

### The Man Who Was Thursday

Page: `books/the-man-who-was-thursday/`. Published as: paperback, 257 pages, ISBN 9798250734790.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete novel, with notes on Edwardian politics, narrative structure, language, character and interpretation. *(page)*

Study guide

Quotes from: Project Gutenberg text of The Man Who Was Thursday: A Nightmare (eBook 1695).

### Measure for Measure

Page: `books/measure-for-measure/`. Published as: paperback, 156 pages, ISBN 9798291268926.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-history.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*

Study guide

Quotes from: Globe/Moby text of Measure for Measure.

- [ ] 4. 27 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### The Merchant of Venice

Page: `books/the-merchant-of-venice/`. Published as: paperback, 147 pages, ISBN 9798246002957.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-late-comedies.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*

Study guide

Quotes from: Globe/Moby text of The Merchant of Venice.

- [ ] 4. 22 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### The Merry Wives of Windsor

Page: `books/merry-wives-of-windsor/`. Published as: paperback, 126 pages, ISBN 9798246420294.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition contains the complete play with scene introductions and explanatory notes. *(page)*

Said on the page now

- [ ] 3. The text is much shorter than the Folio, and was for a long time called a ‘bad quarto’.

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 4. 18 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### The Metamorphosis

Page: `books/the-metamorphosis/`. Published as: paperback, 100 pages, ISBN 9798278613619.
Kept in: `scripts/format-release-data.js`.

Text and translation

- [ ] 1. Astor uses Ian Johnston’s translation, which calls the creature a ‘monstrous verminous bug’.
- [ ] 2. Another essay describes how translators have dealt with ungeheueres Ungeziefer, the two words that he used for Gregor’s new body.

Contents, notes and illustrations

- [ ] 3. Original explanatory footnotes throughout
- [ ] 4. Historical and biographical context
- [ ] 5. Essays on work, family, Prague and social insurance
- [ ] 6. Glossary, chronology and translation history
- [ ] 7. The notes explain Gregor’s position in the firm and that of the Prokurist, or chief clerk, Austro-Hungarian money, domestic servants, compulsory sickness insurance, trains and trams, and the German words behind some of Johnston’s English.
- [ ] 8. The essays deal with German-speaking Prague, office work, the Samsa household, illness and disability, and the publication of the story.

### Michael Robartes and the Dancer

Page: `books/michael-robartes-and-the-dancer/`. Published as: paperback, 85 pages, ISBN 9798192786833.
Kept in: `scripts/format-release-data.js`, `scripts/book-depth-a.json`.

Text and translation

- [ ] 1. This edition follows the Cuala text and puts the changes Yeats made later in the notes.
- [ ] 2. A table of first-edition and later readings
- [ ] 3. The lines are numbered, and each poem has a summary and explanatory notes.

Counts and what is included

- [ ] 4. Fifteen poems by Yeats, printed by the Cuala Press, which his sisters ran, in a small edition dated 1920.
- [ ] 5. This edition follows that text, in its original spelling and punctuation, and includes Yeats’s own Preface and two Notes.

Contents, notes and illustrations

- [ ] 6. Original explanatory notes throughout
- [ ] 7. Poem summaries and historical context
- [ ] 8. Chronology, recurring terms and further reading
- [ ] 9. ‘The Second Coming’ is printed as it was in 1921, with ‘a waste of desert sand’ where later editions have ‘somewhere in sands of the desert’.
- [ ] 10. The historical material covers the Easter Rising and Irish politics, Yeats’s marriage and the automatic writing, the figure of Michael Robartes, A Vision, Ballylee and the making of the collection.
- [ ] 11. The Preface and notes are his own, and are kept apart from those written for the Astor edition.

### A Midsummer Night’s Dream

Page: `books/a-midsummer-nights-dream/`. Published as: paperback, 116 pages, ISBN 9798247511922.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete play, with scene introductions and notes, and essays on its sources, its fairies and its history on stage. *(page)*

Study guide

Quotes from: Globe/Moby text of A Midsummer Night’s Dream.

- [ ] 3. 25 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### A Midsummer Night’s Dream (expanded scholarly edition)

Page: `books/a-midsummer-nights-dream-expanded-scholarly-edition/`. Published as: paperback, 190 pages, ISBN 9798190527599.
Kept in: `scripts/edition-update-data.js`, `scripts/book-depth-seasonal.json`, `scripts/rebuild-edition-update.js`.

Text and translation

- [ ] 1. Complete modern-spelling text of the play
- [ ] 2. The complete text in modern spelling, with scene summaries, line numbers by scene and footnotes.
- [ ] 3. The Astor text is based on it.
- [ ] 4. The Astor edition follows the quarto, and keeps Philostrate.

Contents, notes and illustrations

- [ ] 5. The larger of Astor’s two editions of the play.
- [ ] 6. The commentary runs on the same page as the play, and the introduction covers the 1600 Quarto and the 1623 Folio, Elizabethan fairy lore, marriage law, the mechanicals, and the play on stage and screen.
- [ ] 7. Expanded Scholarly Edition / Premium Astor scholarly edition
- [ ] 8. Scene summaries and line-numbered text
- [ ] 9. Same-page explanatory notes and commentary
- [ ] 10. Critical essays, key passages and performance history
- [ ] 11. Differences between the Quarto and the Folio are recorded in the notes, not in the text.

### Moby-Dick

Page: `books/moby-dick/`. Published as: paperback, 744 pages, ISBN 9798251832303; paperback, 494 pages, ISBN 9798199609388; hardback, 536 pages, ISBN 9798172125966.
Kept in: `scripts/book-formats.json`.

Text and translation

- [ ] 1. The complete text with commentary.
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. The commentary edition prints the complete novel with commentary chapter by chapter. *(page)*

Said on the page now

- [ ] 4. Many readers of the time first met the book in this edition.

Study guide

Quotes from: Standard Ebooks text of Moby-Dick.

### The Moonstone

Page: `books/the-moonstone/`. Published as: paperback, 688 pages, ISBN 9798194276516; hardback, 500 pages, ISBN 9798170392896.
Kept in: `scripts/format-release-data.js`, `scripts/book-formats.json`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Explanatory footnotes throughout
- [ ] 3. Historical context and original essays
- [ ] 4. Publication history and reception
- [ ] 5. A glossary of Victorian terms and references
- [ ] 6. Footnotes and a glossary explain terms and references.
- [ ] 7. The complete novel with chapter summaries and notes.

Study guide

Quotes from: Standard Ebooks text of The Moonstone.

### Mrs Dalloway

Page: `books/mrs-dalloway/`. Published as: paperback, 273 pages, ISBN 9798252594835.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. The reading text follows the first American setting of 1925 as preserved in a later Harcourt impression, with the erroneous Richard corrected to Peter near the close.

Counts and what is included

- [ ] 2. The text is divided into sixteen numbered parts as places to stop.

Contents, notes and illustrations

- [ ] 3. Original introduction and contextual essays
- [ ] 4. Explanatory footnotes throughout the novel
- [ ] 5. Restored section breaks and guided reading parts
- [ ] 6. Character, passage and critical commentary

Study guide

Quotes from: Standard Ebooks text of Mrs Dalloway.

### Much Ado About Nothing

Page: `books/much-ado-about-nothing/`. Published as: paperback, 134 pages, ISBN 9798245753027.

Text and translation

- [ ] 1. This edition contains the complete text with an introduction to each scene, and sections on the sources, the early texts and the play in performance. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Said on the page now

- [ ] 3. The complete text, with ‘What’s Just Happened?’ summaries and analysis of key quotations.

Study guide

Quotes from: Globe/Moby text of Much Ado About Nothing.

- [ ] 4. 21 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### Narrative of the Life of Frederick Douglass

Page: `books/narrative-of-the-life-of-frederick-douglass/`. Published as: paperback, 167 pages, ISBN 9798250072465.

Text and translation

- [ ] 1. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*

Study guide

Quotes from: Standard Ebooks text of Narrative of the Life of Frederick Douglass, an American Slave.

### Notes from Underground

Page: `books/notes-from-underground/`. Published as: paperback, 208 pages, ISBN 9798173830197.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. Dostoevsky’s short novel of 1864, in Constance Garnett’s translation.
- [ ] 2. The complete Constance Garnett translation

Contents, notes and illustrations

- [ ] 3. Chapter summaries and explanatory footnotes
- [ ] 4. Historical and philosophical context
- [ ] 5. Critical perspectives, glossary and publication history

Said on the page now

- [ ] 6. In a footnote to the title Dostoevsky said that the writer of the notes was imaginary, but that such people must exist in Russia.
- [ ] 7. Garnett’s translation includes Dostoevsky’s footnote, the lines from Nekrasov at the head of the second part and the editor’s note at the end.
- [ ] 8. We hear only the narrator’s opinion of himself, except in the footnote at the beginning and the editor’s note at the end.
- [ ] 9. Constance Garnett’s translation and this edition
- [ ] 10. This edition prints Garnett’s complete translation with chapter summaries and footnotes.
- [ ] 11. There are also a glossary and a publication history.

Study guide

Quotes from: Project Gutenberg text of White Nights and Other Stories, translated by Constance Garnett (eBook 36034).

### The Odyssey

Page: `books/the-odyssey/`. Published as: paperback, 456 pages, ISBN 9798251287639; hardback, 456 pages, ISBN 9798194429707.
Kept in: `scripts/book-formats.json`.

Text and translation

- [ ] 1. Astor prints Samuel Butler’s prose translation of 1900, with the Greek names restored where Butler used Latin ones. *(page)*
- [ ] 2. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*
- [ ] 3. The paperback’s translation, summaries and notes.

Study guide

Quotes from: Samuel Butler’s prose translation of the Odyssey (1900), Project Gutenberg eBook 1727.

### The Open Boat and Other Stories

Page: `books/the-open-boat-and-other-stories/`. Published as: paperback, 274 pages, ISBN 9798173220356.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. London copy-text with its spelling and section divisions retained
- [ ] 2. This edition follows the London contents and order.
- [ ] 3. The text is that of the London edition, with its mixture of British and American spellings.

Counts and what is included

- [ ] 4. The London edition of 1898 collected it with sixteen other stories in two parts, and Astor follows that order.
- [ ] 5. All 17 stories from William Heinemann’s 1898 London collection
- [ ] 6. Part I, ‘Minor Conflicts’, has eight stories, among them the title story, several set in the West and in Mexico, and ‘Death and the Child’.
- [ ] 7. Six of the stories are divided into numbered sections and the other eleven are not.

Contents, notes and illustrations

- [ ] 8. Original two-part arrangement: Minor Conflicts and Midnight Sketches
- [ ] 9. Story summaries, historical context and explanatory notes
- [ ] 10. Biography, chronology, magazine history, critical perspectives and glossary
- [ ] 11. The book is dedicated to those three men, William Higgins, Edward Murphy and C. B. Montgomery, and the dedication is reprinted here.
- [ ] 12. The textual note records the differences between the magazine and book versions.
- [ ] 13. The notes show which of the stories came out of which journey.
- [ ] 14. The introduction has a biography, a chronology and an account of how the stories were written and sold to magazines.
- [ ] 15. Each story has a summary, a note on its background and explanatory notes.
- [ ] 16. Critical opinion, a glossary and a bibliography follow the text.

### Oroonoko

Page: `books/oroonoko/`. Published as: paperback, 133 pages, ISBN 9798192621462.
Kept in: `scripts/format-release-data.js`.

Text and translation

- [ ] 1. The text is modernised and has footnotes and a summary of each part.

Contents, notes and illustrations

- [ ] 2. Original explanatory notes throughout
- [ ] 3. Story summaries and historical context
- [ ] 4. Essays on Surinam, slavery and Coramantien
- [ ] 5. Chronology, glossary and documented sources
- [ ] 6. There are also a chronology, a glossary and a list of sources.
- [ ] 7. The essays deal with Behn’s visit to Surinam, the real colonists named in the book, Willoughbyland, the slave trade in the seventeenth century, Coramantien, and the later history of the story on the stage and in print.

### Othello (expanded scholarly edition)

Page: `books/othello-expanded-scholarly-edition/`. Published as: paperback, 250 pages, ISBN 9798190389111.
Kept in: `scripts/edition-update-data.js`, `scripts/rebuild-edition-update.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The larger Astor Othello.
- [ ] 3. The commentary sits on the same page as the text, and the introduction covers the Quarto and Folio, Venice and Cyprus, race in Shakespeare’s London, the play’s double time scheme and its stage history.
- [ ] 4. Expanded Scholarly Edition / Premium Astor scholarly edition
- [ ] 5. Extended critical introduction
- [ ] 6. Scene summaries and line-numbered text
- [ ] 7. Same-page notes and full commentary
- [ ] 8. Glossary, criticism and performance history
- [ ] 9. Each scene begins with a summary, and line numbers restart in each scene.
- [ ] 10. The notes on the page give the plain meaning first, then any textual or critical question.
- [ ] 11. The extended introduction covers source, Quarto and Folio, Venice, Cyprus, Ottoman conflict, race and blackness, Iago’s motives, Desdemona, Emilia, Bianca, imagery, double time, key passages, criticism and stage and screen history.

### Othello

Page: `books/othello/`. Published as: paperback, 190 pages, ISBN 9798184421674.

Counts and what is included

- [ ] 1. The edition contains the complete play, based on the 1622 Quarto and 1623 First Folio, with notes on significant textual differences. *(page)*

Contents, notes and illustrations

- [ ] 2. It also includes scene introductions, explanatory notes and material on Cinthio, early publication, performance and adaptation. *(page)*
- [ ] 3. The notes in the Astor edition point out the most important differences. *(page)*

Study guide

Quotes from: Globe/Moby text of Othello.

- [ ] 4. 23 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### The Overcoat

Page: `books/the-overcoat/`. Published as: paperback, 88 pages, ISBN 9798175022408.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. Gogol’s story of 1842 is given here in Claud Field’s translation.
- [ ] 2. The complete Claud Field translation

Counts and what is included

- [ ] 3. 49 explanatory footnotes
- [ ] 4. Five Story So Far and Context sections

Contents, notes and illustrations

- [ ] 5. Historical context, critical perspectives, glossary and teaching pathways

Said on the page now

- [ ] 6. Claud Field’s translation and this edition
- [ ] 7. The translation is by Claud Field (1863–1941).
- [ ] 8. This Astor edition prints Field’s complete translation, with 49 footnotes and five Story So Far and Context sections.
- [ ] 9. There are also a glossary and suggestions for teachers.

Study guide

Quotes from: Project Gutenberg text of The Mantle and Other Stories, translated by Claud Field (eBook 36238).

### Pamela; or, Virtue Rewarded

Page: `books/pamela/`. Published as: paperback, 739 pages, ISBN 9798244354980.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete novel, with notes on Richardson, the language, the characters, the historical background and the use of letters to tell a story. *(page)*

### Paradise Lost

Page: `books/paradise-lost/`. Published as: paperback, 436 pages, ISBN 9798251686746; hardback, 436 pages, ISBN 9798171903220.
Kept in: `scripts/main-additions.js`, `scripts/book-formats.json`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition contains the complete poem, summaries, explanatory notes, and material on its form, publication history and interpretation. *(page)*
- [ ] 3. The complete poem with commentary.

Study guide

Quotes from: Standard Ebooks text of Paradise Lost.

### Pericles, Prince of Tyre

Page: `books/pericles-prince-of-tyre/`. Published as: paperback, 141 pages, ISBN 9798247493792.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-problem-plays.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*

### The Picture of Dorian Gray

Page: `books/dorian-gray/`. Published as: paperback, 360 pages, ISBN 9798250090063; hardback, 360 pages, ISBN 9798194639793.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. The complete novel, with a comparison of its 1890 and 1891 forms, notes on aestheticism, on the way the story is told and on the reviews it received, a glossary and suggestions for further reading. *(page)*

Study guide

Quotes from: Standard Ebooks text of The Picture of Dorian Gray, in Wilde’s revised edition of 1891.

### Pride and Prejudice

Page: `books/pride-and-prejudice/`. Published as: paperback, 550 pages, ISBN 9798249706876.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete novel, with chapter summaries and notes on its publication, language, characters and narrative method. *(page)*

Study guide

Quotes from: Standard Ebooks text of Pride and Prejudice.

### The Prince

Page: `books/the-prince/`. Published as: paperback, 211 pages, ISBN 9798242181700.

Text and translation

- [ ] 1. *To find out:* The page does not name the translator. The guide quotes W. K. Marriott’s translation. Note which translation the book prints.

Contents, notes and illustrations

- [ ] 2. The edition has a note on the text, a chronology, an account of Florence and the Medici, and a guide to each chapter. *(page)*

Study guide

Quotes from: Project Gutenberg text of The Prince, translated by W. K. Marriott.

### The Puritan

Page: `books/the-puritan/`. Published as: paperback, 123 pages, ISBN 9798190321289.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. The spelling is modernised.
- [ ] 2. Complete modern-spelling text of the 1607 quarto
- [ ] 3. The modern-spelling text includes summaries, line numbers and notes on satire, language and London life.

Contents, notes and illustrations

- [ ] 4. Scene summaries and line-numbered text
- [ ] 5. Same-page notes on language, satire and London life
- [ ] 6. Introductions to authorship, context and performance
- [ ] 7. The introduction explains why the play was once printed among Shakespeare’s works, and why it is now given to Thomas Middleton.

### Pygmalion

Page: `books/pygmalion/`. Published as: paperback, 174 pages, ISBN 9798161186206.
Kept in: `scripts/october-catalogue-data.json`.

Text and translation

- [ ] 1. The complete text published by Constable in 1916
- [ ] 2. This edition follows the text of 1916, and does not have them.

Contents, notes and illustrations

- [ ] 3. Shaw’s Preface, and ‘What Happened Afterwards’, his account of Eliza’s later life
- [ ] 4. A summary of each act and explanatory footnotes
- [ ] 5. Notes on London in 1912, phonetics and class, and the flower sellers of Covent Garden
- [ ] 6. Essays on Shaw’s life, the censorship of plays, the disputed ending and My Fair Lady

### The Railway Children

Page: `books/the-railway-children/`. Published as: paperback, 252 pages, ISBN 9798170775439.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Complete 1906 text

Contents, notes and illustrations

- [ ] 2. Chapter summaries and researched historical context
- [ ] 3. Character studies, key passages, chronology and glossary
- [ ] 4. Original material on railways, criminal justice, Russian exile and Edwardian society
- [ ] 5. Publication and adaptation history, including discussion of the original illustrations

Said on the page now

- [ ] 6. The Astor edition describes them and does not print them.
- [ ] 7. The edition explains how Edwardian railways worked, and the difference between first and third class.
- [ ] 8. The edition has notes on prisons and trials, on spies, and on Russians who had been exiled for their political opinions.
- [ ] 9. The edition says where they are different from the book.
- [ ] 10. There are also studies of the characters, key passages, a chronology, a glossary and a history of the text.
- [ ] 11. The notes on the characters cover Bobbie, Peter, Phyllis, their parents and the people whom they meet.

Study guide

Quotes from: Project Gutenberg text of The Railway Children (eBook 1874).

### The Rape of Lucrece

Page: `books/the-rape-of-lucrece/`. Published as: paperback, 165 pages, ISBN 9798248489282.
Kept in: `scripts/main-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition contains the complete poem, summaries, explanatory notes, and material on its form, publication history and interpretation. *(page)*

### The Rape of Lucrece and Venus and Adonis

Page: `books/the-rape-of-lucrece-and-venus-and-adonis/`. Published as: paperback, 260 pages, ISBN 9798190093605.
Kept in: `scripts/edition-update-data.js`, `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Themes, contexts, close readings and teaching pathways
- [ ] 2. The text is based on the first quartos of 1593 and 1594.
- [ ] 3. Spelling and punctuation are modernised.

Counts and what is included

- [ ] 4. Both are here complete, with notes on the same page.
- [ ] 5. Complete texts of both narrative poems

Contents, notes and illustrations

- [ ] 6. Line-by-line notes printed on the same page
- [ ] 7. Line numbers, introductions and a full glossary
- [ ] 8. Notes on the same page as the poem explain difficult words and references to classical stories.
- [ ] 9. The introductions and essays discuss the sources, the language of the poems, and what critics have said about them, and there is a long glossary at the back.

### The Rape of the Lock and An Essay on Criticism

Page: `books/the-rape-of-the-lock-and-an-essay-on-criticism/`. Published as: paperback, 135 pages, ISBN 9798176036398.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. This edition pairs The Rape of the Lock with An Essay on Criticism, the verse argument about judging poetry that made Pope’s name in 1711, and prints the two poems in their later forms.
- [ ] 3. Both poems complete and unabridged

Contents, notes and illustrations

- [ ] 4. Line numbering throughout
- [ ] 5. Explanatory footnotes keyed to the text
- [ ] 6. Historical context, critical perspectives and glossary

Said on the page now

- [ ] 7. This edition prints both poems complete in their later forms, with numbered lines and footnotes.
- [ ] 8. There are also studies of the characters, a glossary and suggestions for teachers.

Study guide

Quotes from: The Rape of the Lock and Other Poems, ed. Thomas Marc Parrott (Boston: Ginn, 1906), Project Gutenberg eBook 9800.

- [ ] 9. 37 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### The Red Badge of Courage

Page: `books/red-badge-of-courage/`. Published as: paperback, 239 pages, ISBN 9798249958329; hardback, 239 pages, ISBN 9798171869724.
Kept in: `scripts/book-formats.json`.

Text and translation

- [ ] 1. The complete text with the paperback’s commentary.
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. The complete novel, with notes on Crane, the American Civil War, psychological realism, language and interpretation. *(page)*

Study guide

Quotes from: Standard Ebooks text of The Red Badge of Courage.

### Richard II

Page: `books/richard-ii/`. Published as: paperback, 151 pages, ISBN 9798246558348.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition contains the complete play with scene summaries and explanatory notes. *(page)*

Study guide

Quotes from: Globe/Moby text of Richard II.

- [ ] 3. 25 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### Richard III

Page: `books/richard-iii/`. Published as: paperback, 196 pages, ISBN 9798249539917.

Text and translation

- [ ] 1. The edition contains the complete play with a summary of every scene, and notes on the quarto and Folio texts, the Tudor histories that Shakespeare used, and the play in performance. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Study guide

Quotes from: Globe/Moby text of Richard III.

- [ ] 3. 25 quotations give the line numbers of the Astor edition, and 5 of them follow its wording. They are listed in `book-quotations.csv`.

### The Rime of the Ancient Mariner

Page: `books/the-rime-of-the-ancient-mariner/`. Published as: paperback, 61 pages, ISBN 9798190357332; hardback, 80 pages, ISBN 9798170951734.
Kept in: `scripts/edition-update-data.js`, `scripts/september-catalogue-data.json`, `scripts/edition-section-overrides.json`.

Text and translation

- [ ] 1. Complete 1834 text, Coleridge’s final lifetime version
- [ ] 2. The 1834 text with the 1817 marginal gloss and continuous line numbers.

Contents, notes and illustrations

- [ ] 3. The full marginal gloss first added in 1817
- [ ] 4. Continuous line numbers and same-page commentary
- [ ] 5. Introductions to composition, sources, verse and revision
- [ ] 6. Notes at the foot of the page explain unfamiliar words and nautical and historical references, and record the main changes between the printings made in Coleridge’s lifetime.
- [ ] 7. The introduction covers Coleridge’s work with William and Dorothy Wordsworth, voyage narratives and ballad sources, the 1798 publication, the gloss, the unusual verse form and the long history of revision.

Study guide

Quotes from: Project Gutenberg text of The Rime of the Ancient Mariner (eBook #151).

### Robinson Crusoe

Page: `books/robinson-crusoe/`. Published as: paperback, 424 pages, ISBN 9798251390513.
Kept in: `scripts/edition-update-data.js`, `scripts/book-depth-a.json`.

Text and translation

- [ ] 1. Spelling and punctuation are modernised where the sense needs it, but Defoe’s long sentences and dated journal entries are kept.

Contents, notes and illustrations

- [ ] 2. Original introduction and critical commentary
- [ ] 3. Explanatory footnotes and chapter-end notes
- [ ] 4. Chapter summaries and historical context
- [ ] 5. Glossary, chronology and critical perspectives
- [ ] 6. Footnotes explain nautical and archaic words, and each chapter is followed by a recap and a note on its context.

Study guide

Quotes from: Standard Ebooks text of Robinson Crusoe.

### Romeo and Juliet

Page: `books/romeo-and-juliet/`. Published as: paperback, 175 pages, ISBN 9798271637452.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete play, with scene summaries and concise notes on sources, textual history, performance, language and interpretation. *(page)*

Study guide

Quotes from: Globe/Moby text of Romeo and Juliet.

- [ ] 3. 24 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### A Room of One’s Own

Page: `books/a-room-of-ones-own/`. Published as: paperback, 168 pages, ISBN 9798277081709.
Kept in: `scripts/format-release-data.js`, `scripts/book-depth-a.json`.

Text and translation

- [ ] 1. Woolf’s spelling, punctuation and italics are kept, and her own notes are marked off from the new ones.
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 3. Each of the essay’s six chapters is followed by a summary and contextual notes.

Contents, notes and illustrations

- [ ] 4. Original explanatory notes throughout
- [ ] 5. Chapter summaries and historical context
- [ ] 6. Essays on education, money, law and publishing
- [ ] 7. Glossary, chronology and documented sources
- [ ] 8. Notes and essays identify the people, books, laws, institutions and sums of money Woolf mentions, and say where she invents or combines figures and places.
- [ ] 9. The supporting material follows her lectures at Newnham and Girton, the writing of the book and its publication by the Hogarth Press, women’s access to universities, marriage, property, work and the vote, and what five hundred a year meant.
- [ ] 10. The edition’s notes explain what the sum was worth.

### The Scarlet Letter

Page: `books/the-scarlet-letter/`. Published as: paperback, 328 pages, ISBN 9798267834759.
Kept in: `scripts/september-catalogue-data.json`, `scripts/main-additions.js`.

Text and translation

- [ ] 1. This Astor edition has the complete text, with chapter summaries, explanatory notes, and sections on publication, form, history and reception.
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 3. The edition discusses the three scenes together, and separates what the narrator says happened from the explanations that people afterwards gave of it.

Contents, notes and illustrations

- [ ] 4. The edition contains the complete novel, summaries, explanatory notes, and material on its form, publication history and interpretation. *(page)*
- [ ] 5. The Astor edition keeps it in its place at the beginning.
- [ ] 6. The notes explain the parts played there by ministers and magistrates, public punishment, and the supervision of family life by the church.
- [ ] 7. ‘The Custom-House’, the story and the conclusion are printed in their original order.

Said on the page now

- [ ] 8. The Surveyor is the narrator of the introduction.

Study guide

Quotes from: Standard Ebooks text of The Scarlet Letter.

### Selected Poems of John Keats

Page: `books/selected-poems-of-john-keats/`. Published as: paperback, 195 pages, ISBN 9798164165987.
Kept in: `scripts/october-catalogue-data.json`.

Counts and what is included

- [ ] 1. All thirteen poems of Lamia, Isabella, The Eve of St. Agnes, and Other Poems, in the original order

Contents, notes and illustrations

- [ ] 2. Line numbers, explanatory footnotes and a glossary
- [ ] 3. Notes on the manuscripts and on the differences between early versions
- [ ] 4. The publishers’ Advertisement, and reviews of the book from 1820
- [ ] 5. Essays on the historical background, critical opinion and Keats’s influence

### Selected Poems of John Skelton

Page: `books/selected-poems-of-john-skelton/`. Published as: paperback, 175 pages, ISBN 9798242075016.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. The text is Alexander Dyce’s of 1843, and every cut is marked.
- [ ] 2. Original spelling with line numbers for reference
- [ ] 3. The old spelling is kept, because modern spelling would spoil many of the rhymes, and a glossary and footnotes explain it.

Counts and what is included

- [ ] 4. The fourteen poems here run from elegies on Edward IV and the Earl of Northumberland to ‘Philip Sparrow’, a schoolgirl’s lament for her pet bird, and his attacks on Cardinal Wolsey.
- [ ] 5. The volume contains ‘On the Death of King Edward the Fourth’, ‘Upon the Dolorous Death of the Earl of Northumberland’, ‘Upon a Dead Man’s Head’, ‘Womanhood, Wanton, Ye Want’, ‘Mannerly Margery Milk and Ale’, ‘The Bowge of Court’, ‘Philip Sparrow’, ‘The Tunning of Elinour Rumming’, ‘Speak, Parrot’, ‘Colin Clout’ and ‘Why Come Ye Not to Court?’, with lyrics from ‘The Garland of Laurel’.

Contents, notes and illustrations

- [ ] 6. Original footnotes and poem-by-poem headnotes
- [ ] 7. Historical and literary context throughout
- [ ] 8. Critical essays, glossary and reader’s companion
- [ ] 9. Dyce’s own notes on the text have been left out and line numbers added.
- [ ] 10. The essays deal with Skelton’s life, Henry VIII, Wolsey and the Tudor court, satire on the Church and the government, the Skeltonic line, and what later readers have thought of him.

Said on the page now

- [ ] 11. John Skelton: manuscript and edition bibliography, Folger CELM

### Selected Poems of Samuel Taylor Coleridge

Page: `books/selected-poems-of-samuel-taylor-coleridge/`. Published as: paperback, 248 pages, ISBN 9798173233011.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Text based on Campbell’s 1893 edition through Arthur Symons’s 1905 selection
- [ ] 2. Spelling, punctuation and capitals are left as they were printed.

Counts and what is included

- [ ] 3. 43 poems, including the major narratives, conversation poems, lyrics and satires
- [ ] 4. Line numbers at intervals of five and explanatory footnotes
- [ ] 5. The volume includes ‘The Rime of the Ancient Mariner’, both parts of ‘Christabel’, ‘Kubla Khan’, ‘Dejection: An Ode’, ‘Frost at Midnight’, ‘The Eolian Harp’ and ‘This Lime-Tree Bower My Prison’.
- [ ] 6. In Part IV there is a footnote in which Coleridge thanks Wordsworth for two lines.
- [ ] 7. The footnotes begin again at 1 for each poem.
- [ ] 8. One poem, ‘The Devil’s Thoughts’, was written by Coleridge and Robert Southey together, and the notes say so.

Contents, notes and illustrations

- [ ] 9. The Ancient Mariner’s 1817 gloss printed alongside the relevant stanzas
- [ ] 10. Publication history, chronology, contextual essays, critical perspectives and glossary
- [ ] 11. The Astor edition keeps Symons’s choice of poems and their order.
- [ ] 12. The notes and essays are new.
- [ ] 13. Here it is printed in the margin again, beside the stanzas that it describes.
- [ ] 14. It is printed at the foot of the page, where he put it, and is marked as his, so that it is not mistaken for one of the editor’s notes.
- [ ] 15. Every fifth line is numbered, and the numbers run on through poems that are in several parts.

Still open in the audit

Said on the page now

- [ ] 16. Arthur Symons published his selection, Poems of Coleridge, with Methuen in 1905, and took his text from the edition that James Dykes Campbell had made in 1893.

### Selected War Poems of Wilfred Owen

Page: `books/selected-war-poems-of-wilfred-owen/`. Published as: paperback, 138 pages, ISBN 9798178071625.
Kept in: `scripts/october-catalogue-data.json`.

Counts and what is included

- [ ] 1. Twenty-four poems, in the text of the enlarged reprint of 1921

Contents, notes and illustrations

- [ ] 2. Line numbers, explanatory footnotes and a glossary
- [ ] 3. Notes on trench warfare, gas and shell shock
- [ ] 4. An account of Owen’s life and of his friendship with Siegfried Sassoon
- [ ] 5. Essays on pararhyme and on what critics have said about the poems
- [ ] 6. Suggestions for teaching

### Sense and Sensibility

Page: `books/sense-and-sensibility/`. Published as: paperback, 509 pages, ISBN 9798250997898.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition contains the complete novel, with notes on Austen’s irony and on money, inheritance and marriage in the Regency. *(page)*

Study guide

Quotes from: Standard Ebooks text of Sense and Sensibility.

### Seven Pillars of Wisdom

Page: `books/seven-pillars-of-wisdom/`. Published as: paperback, 752 pages, ISBN 9798172786167.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Astor prints the 1926 text he had privately printed for about two hundred subscribers, and separates his own account of the Arab Revolt from what the documents record.
- [ ] 2. The text is not altered, and the notes point the differences out.
- [ ] 3. The copy-text is the Standard Ebooks transcription, which was made from Colin Choat’s text for Project Gutenberg of Australia and checked against scans of the printed book.
- [ ] 4. When his proofreader asked him to choose one spelling he refused, and his inconsistencies are kept here.

Counts and what is included

- [ ] 5. Summaries and context after each of the twelve major divisions
- [ ] 6. The complete subscribers’ text includes Lawrence’s preface, the dedicatory poem, eleven book headnotes, the epilogue and his own back matter.
- [ ] 7. Four authorial footnotes are marked with symbols, while the numbered notes elsewhere are editorial.

Contents, notes and illustrations

- [ ] 8. Complete 1926 Subscribers’ text as issued for general circulation in 1935
- [ ] 9. Lawrence’s preface, dedicatory poem, headnotes, epilogue and back matter
- [ ] 10. Explanatory notes, chronology, glossary and publication history
- [ ] 11. Historical discussion of the Arab Revolt, military strategy and Lawrence’s account
- [ ] 12. It is not printed here, but the introduction explains its history.
- [ ] 13. The plates and folding maps are not reproduced.
- [ ] 14. Lawrence’s list of the illustrations, and his account of how they were commissioned, are.
- [ ] 15. The introduction describes each of these versions.
- [ ] 16. The introduction and the reference sections deal with the revolt, the politics of the war in the Middle East, irregular warfare, the railway, the people and places, and what historians have made of Lawrence’s account.
- [ ] 17. There are a chronology and a glossary.

Said on the page now

- [ ] 18. He then cut it for the edition of 1926, which was sold to about two hundred subscribers.

### Shakespeare’s Sonnets

Page: `books/shakespeares-sonnets/`. Published as: paperback, 188 pages, ISBN 9798190349610; hardback, 188 pages, ISBN 9798194440054.
Kept in: `scripts/edition-update-data.js`, `scripts/book-depth-a.json`, `scripts/book-formats.json`.

Counts and what is included

- [ ] 1. All 154 sonnets, in the order Thomas Thorpe printed them in 1609.
- [ ] 2. Each page holds one complete poem, with a short headnote and notes underneath, so the argument can be followed without a second book open.
- [ ] 3. All 154 sonnets in the 1609 order

Contents, notes and illustrations

- [ ] 4. One complete sonnet on each page
- [ ] 5. A clear headnote introducing every poem
- [ ] 6. Same-page explanations and an index of first lines
- [ ] 7. The introduction covers Shakespeare’s life, the quarto of 1609, Thomas Thorpe’s dedication to Mr W. H., the likely dates of the poems, and the history of the English sonnet.
- [ ] 8. Each sonnet is printed whole on the page, with line numbers and its notes, and there is an index of first lines.
- [ ] 9. All three are printed here as they appeared in 1609.
- [ ] 10. The same notes as the paperback.

Study guide

Quotes from: Project Gutenberg text of Shakespeare’s Sonnets (eBook 1041).

- [ ] 11. 33 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### The Sign of Four

Page: `books/sign-of-four/`. Published as: paperback, 198 pages, ISBN 9798249945541.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete novel is accompanied by historical, textual and critical notes. *(page)*

Said on the page now

- [ ] 3. The edition included a frontispiece by Charles H.

Study guide

Quotes from: Project Gutenberg text of The Sign of the Four (eBook 2097).

### Sir Thomas More

Page: `books/sir-thomas-more/`. Published as: paperback, 123 pages, ISBN 9798190167108.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. Astor prints the whole surviving play with its additions.
- [ ] 2. The spelling is modernised.

Contents, notes and illustrations

- [ ] 3. The complete play and surviving additions
- [ ] 4. The scene preserved in the hand attributed to Shakespeare
- [ ] 5. Scene summaries and line-numbered text
- [ ] 6. Explanatory notes on the relevant page
- [ ] 7. The later additions, the damaged passages and the unfinished parts are all included.
- [ ] 8. The introductions discuss the six handwritings, the evidence about Hand D, the censor Edmund Tilney, the real Thomas More, the sources, the verse and prose, and modern productions.

### Sleepy Hollow and Other American Halloween Stories

Page: `books/sleepy-hollow-and-other-stories/`. Published as: paperback, 209 pages, ISBN 9798192513002; hardback, 209 pages, ISBN 9798192858394.
Kept in: `scripts/format-release-data.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. Twelve complete classic American stories

Contents, notes and illustrations

- [ ] 3. Irving’s headless horseman, Hawthorne’s Goodman Brown, Poe’s black cat and Gilman’s yellow wallpaper were reprinted in so many October anthologies that they now belong to the season, and the introduction traces how that happened.
- [ ] 4. Original story notes and historical context
- [ ] 5. A Halloween chronology and glossary
- [ ] 6. Publication history and anachronism guides
- [ ] 7. The history of publication shows where each story first appeared, and when it began to be printed for Halloween.
- [ ] 8. A glossary, a chronology and historical notes go with the complete texts, and describe the holiday customs through which the stories came to be read at Halloween.
- [ ] 9. The paperback’s stories, notes and history.

Said on the page now

- [ ] 10. The introduction explains how Halloween came to be kept in America as it is, and how these stories were attached to it.
- [ ] 11. The introduction to the volume deals with the history of Halloween in America, including lanterns, postcards, shop decorations and trick-or-treating, and explains how unconnected stories came to be collected for it.
- [ ] 12. The edition says when and where each story first came out, and when it began to be printed in books for Halloween.

Study guide

Quotes from: Project Gutenberg text of The Legend of Sleepy Hollow (eBook 41).

### Songs of Innocence and of Experience

Page: `books/songs-of-innocence-and-of-experience/`. Published as: paperback, 229 pages, ISBN 9798176105438; kindle, 275 pages.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. This edition prints the complete collection with reproductions of his plates.
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 3. 55 reproductions of Blake’s illuminated plates

Contents, notes and illustrations

- [ ] 4. The complete collection with line numbering
- [ ] 5. Explanatory footnotes and textual notes
- [ ] 6. Historical context, critical perspectives and glossary

Said on the page now

- [ ] 7. The Piper speaks in the Introduction to Songs of Innocence.
- [ ] 8. The child appears on a cloud in the Introduction to Songs of Innocence.
- [ ] 9. The Bard speaks in the Introduction to Songs of Experience.
- [ ] 10. Every editor has to choose which order to follow, and whether to keep his spelling and punctuation.
- [ ] 11. This edition prints the complete collection with numbered lines and 55 reproductions of Blake’s plates.
- [ ] 12. There are footnotes and notes on the text.
- [ ] 13. There are also a glossary, a bibliography and suggestions for teachers.

Study guide

Quotes from: The Poetical Works of William Blake, ed. John Sampson (Oxford: Clarendon Press, 1905), a verbatim text of the engraved originals, Internet Archive scan; with Project Gutenberg eBook 574.

### The Sorrows of Young Werther

Page: `books/the-sorrows-of-young-werther/`. Published as: paperback, 200 pages, ISBN 9798278465638.
Kept in: `scripts/edition-update-data.js`.

Contents, notes and illustrations

- [ ] 1. Original explanatory notes throughout
- [ ] 2. Chapter summaries and historical context
- [ ] 3. Biography, chronology and literary background
- [ ] 4. Glossary, sources and reception history
- [ ] 5. The letters are printed in their original order, with their dates.
- [ ] 6. Footnotes explain the books that Werther mentions, difficult words and eighteenth-century customs.
- [ ] 7. The essays compare the versions of 1774 and 1787, and deal with Homer, Ossian and Klopstock, Sturm und Drang, class, the banning and imitation of the book, and the disputed ‘Werther effect’, by which it is supposed to have caused suicides.

### Strange Case of Dr Jekyll and Mr Hyde

Page: `books/jekyll-and-hyde/`. Published as: paperback, 136 pages, ISBN 9798283224770.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. It also has a chronology, close readings and essays on Victorian London, science and identity. *(page)*

Study guide

Quotes from: Standard Ebooks text of Strange Case of Dr Jekyll and Mr Hyde.

### The Taming of the Shrew

Page: `books/taming-of-the-shrew/`. Published as: paperback, 132 pages, ISBN 9798290819334.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete play, with scene summaries and concise notes on sources, textual history, performance, language and interpretation. *(page)*

Study guide

Quotes from: Globe/Moby text of The Taming of the Shrew.

- [ ] 3. 22 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### The Tempest

Page: `books/the-tempest/`. Published as: paperback, 130 pages, ISBN 9798245843971.

Text and translation

- [ ] 1. The edition follows the Folio text, with scene summaries and notes. *(page)*

Said on the page now

- [ ] 2. The complete play, with ‘What’s Just Happened?’ summaries and analysis of key quotations.

Study guide

Quotes from: Globe/Moby text of The Tempest.

- [ ] 3. 21 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### Tess of the d’Urbervilles

Page: `books/tess-of-the-durbervilles/`. Published as: paperback, 608 pages, ISBN 9798290559797.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete novel, with notes on Hardy, its publication, Wessex, farm work, gender and language. *(page)*

Study guide

Quotes from: Standard Ebooks text of Tess of the d’Urbervilles.

### Thomas Lord Cromwell

Page: `books/thomas-lord-cromwell/`. Published as: paperback, 104 pages, ISBN 9798190344233.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. The complete play in modernised spelling
- [ ] 2. The complete play is modernised and supplied with scene summaries, lineation and same-page commentary.
- [ ] 3. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 4. Scene summaries and line-numbered text
- [ ] 5. Explanatory notes on the relevant page
- [ ] 6. Introductions to authorship, history and performance
- [ ] 7. The introduction compares the play with what is known about the real Cromwell.

### Three Men in a Boat

Page: `books/three-men-in-a-boat/`. Published as: paperback, 310 pages, ISBN 9798170395446.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Complete 1889 text, preserving original spelling and punctuation

Contents, notes and illustrations

- [ ] 2. This edition reproduces A. Frederics’s illustrations of 1889.
- [ ] 3. Original illustrations by A. Frederics, reproduced from the 1889 first edition
- [ ] 4. Chapter summaries and researched historical context
- [ ] 5. Original material on the Victorian Thames, boats, camping, prices and customs
- [ ] 6. Publication, illustration and reception histories and the real people behind the travellers

Said on the page now

- [ ] 7. This Astor edition prints the complete text of 1889, with its spelling and punctuation, and the original illustrations by A.
- [ ] 8. The notes explain how locks and tow-lines worked, what people ate and how they camped, and what it cost to hire a boat.

Study guide

Quotes from: Project Gutenberg text of Three Men in a Boat (eBook 308).

### Timon of Athens

Page: `books/timon-of-athens/`. Published as: paperback, 134 pages, ISBN 9798248041725.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-problem-plays.js`.

Contents, notes and illustrations

- [ ] 1. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 2. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*

Said on the page now

- [ ] 3. Studies of its vocabulary, spelling and style have persuaded many editors that Thomas Middleton wrote about a third of it, including the first banquet and most of Act III.

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 4. 24 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### Titus Andronicus

Page: `books/titus-andronicus/`. Published as: paperback, 130 pages, ISBN 9798247639787.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition explains the differences between the quarto of 1594 and the Folio, where the scene with the fly was printed for the first time. *(page)*
- [ ] 3. The notes pay particular attention to the many references to Ovid and to Roman history. *(page)*
- [ ] 4. The introduction discusses how the violence has been staged and what share George Peele may have had in writing the play. *(page)*

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 5. 24 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### To the Lighthouse

Page: `books/to-the-lighthouse/`. Published as: paperback, 279 pages, ISBN 9798162914181.
Kept in: `scripts/october-catalogue-data.json`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete novel, with explanatory footnotes
- [ ] 3. A summary of each section and notes on its background
- [ ] 4. Essays on Woolf’s life, the origins of the novel, its characters, language and structure
- [ ] 5. A history of the text, including the differences between the first British and American editions and the later revisions
- [ ] 6. An account of the novel’s reception

### The Tower

Page: `books/the-tower/`. Published as: paperback, 124 pages, ISBN 9798164170806; kindle, 152 pages.
Kept in: `scripts/october-catalogue-data.json`.

Counts and what is included

- [ ] 1. All twenty-one poems, in the order of 1928

Contents, notes and illustrations

- [ ] 2. Yeats’s own notes from the first edition
- [ ] 3. Line numbers, explanatory footnotes and a glossary
- [ ] 4. A summary of each poem and a note on its background
- [ ] 5. Material on Thoor Ballylee, the War of Independence and the Civil War, Yeats’s years in the Senate, Irish folklore and A Vision
- [ ] 6. Critical opinion and further reading

### The Tragedy of Pudd’nhead Wilson

Page: `books/puddnhead-wilson/`. Published as: paperback, 236 pages, ISBN 9798172144257.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Complete novel based on the 1894 American edition
- [ ] 2. Twain’s language, punctuation and dialect retained

Counts and what is included

- [ ] 3. This edition follows the 1894 American text and lists its corrections.

Contents, notes and illustrations

- [ ] 4. Chapter summaries and explanatory notes
- [ ] 5. Context on Missouri slavery, race, inheritance law and fingerprinting
- [ ] 6. Chronology, publication history, critical record and glossary

Said on the page now

- [ ] 7. The edition has a summary of every chapter.
- [ ] 8. It is discussed in this edition and is not printed.
- [ ] 9. The edition contains the whole of Pudd’nhead Wilson, which is ‘A Whisper to the Reader’, twenty-one chapters and the conclusion.
- [ ] 10. A few words are corrected from the Harper & Brothers edition of 1899, and the edition lists them.
- [ ] 11. Twain’s spelling, punctuation and dialect are printed as they were.
- [ ] 12. The edition explains how it became this novel.
- [ ] 13. The front matter has a short life of Twain, publication details, a chronology, an account of how the book was written and an introduction.
- [ ] 14. There are also a glossary, notes and a bibliography.

Study guide

Quotes from: Project Gutenberg text of The Tragedy of Pudd’nhead Wilson (eBook 102).

### Troilus and Cressida

Page: `books/troilus-and-cressida/`. Published as: paperback, 130 pages, ISBN 9798247330240.
Kept in: `scripts/shakespeare-additions-late-comedies.js`, `scripts/rebuild-shakespeare-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 4. 24 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### The Turn of the Screw

Page: `books/the-turn-of-the-screw/`. Published as: paperback, 202 pages, ISBN 9798241920621.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Complete original text
- [ ] 3. Chapter summaries and historical context
- [ ] 4. Key quotations and discussion of themes
- [ ] 5. Critical perspectives on the governess’s account

Said on the page now

- [ ] 6. The edition has a summary of every chapter, notes on the background and key quotations.

Study guide

Quotes from: Standard Ebooks text of The Turn of the Screw.

### Twelfth Night

Page: `books/twelfth-night/`. Published as: paperback, 131 pages, ISBN 9798245841748.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-late-comedies.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*

Study guide

Quotes from: Globe/Moby text of Twelfth Night.

- [ ] 4. 22 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### The Two Gentlemen of Verona

Page: `books/the-two-gentlemen-of-verona/`. Published as: paperback, 123 pages, ISBN 9798247210399.
Kept in: `scripts/shakespeare-additions-late-comedies.js`, `scripts/rebuild-shakespeare-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*

Said on the page now

- [ ] 4. The English translation by Bartholomew Yong was not printed until 1598.

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 5. 32 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### The Two Noble Kinsmen

Page: `books/the-two-noble-kinsmen/`. Published as: paperback, 171 pages, ISBN 9798248408665.
Kept in: `scripts/shakespeare-additions-late-comedies.js`, `scripts/rebuild-shakespeare-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*

### Uncle Tom’s Cabin

Page: `books/uncle-toms-cabin/`. Published as: paperback, 776 pages, ISBN 9798252980713.

Text and translation

- [ ] 1. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Study guide

Quotes from: Standard Ebooks text of Uncle Tom’s Cabin.

### Utopia

Page: `books/utopia/`. Published as: paperback, 236 pages, ISBN 9798250978347.

Text and translation

- [ ] 1. *To find out:* The page does not name the translator. The guide quotes Gilbert Burnet’s translation of 1684. Note which translation the book prints.

Contents, notes and illustrations

- [ ] 2. The edition includes section guides, explanatory notes, a glossary and a bibliography. *(page)*

Study guide

Quotes from: Project Gutenberg text of Utopia, in Gilbert Burnet’s translation of 1684, edited by Henry Morley.

### Venus and Adonis

Page: `books/venus-and-adonis/`. Published as: paperback, 110 pages, ISBN 9798252844930.
Kept in: `scripts/main-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete poem with summaries, notes, Ovidian context and material for further study.
- [ ] 3. The edition contains the complete poem, summaries, explanatory notes, and material on its form, publication history and interpretation. *(page)*

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 4. 33 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### A Victorian Bonfire Night

Page: `books/a-victorian-bonfire-night/`. Published as: paperback, 238 pages, ISBN 9798192715536; hardback, 238 pages, ISBN 9798193673392.
Kept in: `scripts/format-release-data.js`, `scripts/book-depth-seasonal.json`.

Counts and what is included

- [ ] 1. This collection gathers Victorian stories, essays, folklore and newspaper reports from the years when it became something else: children with guys, bonfire societies, fireworks and bonfire toffee.
- [ ] 2. The book reprints James Orchard Halliwell’s Fifth of November rhyme, Douglas Jerrold’s recollections, four chapters of William Harrison Ainsworth’s Guy Fawkes, Francis Edward Paget’s The Bonfire and Robert Chambers’s account of Guy Fawkes’s Day.
- [ ] 3. The four chapters printed here show how early Victorian readers liked to imagine the conspiracy.

Contents, notes and illustrations

- [ ] 4. Original historical notes and context throughout
- [ ] 5. A Bonfire Night chronology and glossary
- [ ] 6. Victorian fiction, essays, folklore and newspaper reporting
- [ ] 7. Source notes on fireworks, riots, food and popular custom
- [ ] 8. There is a chronology and a glossary.
- [ ] 9. The notes say which part of the country each custom comes from, because the night was not kept in the same way everywhere.
- [ ] 10. A piece in the collection written before that date is about a day that was still kept by law, and the chronology shows which pieces those are.
- [ ] 11. Jerrold is writing from memory, Thiselton-Dyer is collecting customs from printed sources, and the newspaper of 1888 is reporting to its own readers.

### A Victorian Christmas

Page: `books/a-victorian-christmas/`. Published as: paperback, 138 pages, ISBN 9798276827148; hardback, 138 pages, ISBN 9798276833101.
Kept in: `scripts/edition-update-data.js`.

Counts and what is included

- [ ] 1. This is a history of how the Victorians made the Christmas that is still kept, with three pieces by Dickens printed complete.

Contents, notes and illustrations

- [ ] 2. The Christmas tree and its royal associations
- [ ] 3. The first commercial Christmas card and the rise of cheaper post
- [ ] 4. Tom Smith, the Christmas cracker and Victorian consumer culture
- [ ] 5. Christmas literature, workhouses, servants, charity, food and music
- [ ] 6. The book also discusses A Christmas Carol, The Chimes, the story of Gabriel Grub in The Pickwick Papers, Trollope’s Christmas at Thompson Hall, and the ghost stories that magazines published every December.

### Victorian Ghost Stories

Page: `books/victorian-ghost-stories/`. Published as: paperback, 257 pages, ISBN 9798194267835; hardback, 257 pages, ISBN 9798170546039.
Kept in: `scripts/format-release-data.js`, `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. It opens this collection of eight Victorian ghost stories and four poems, which ends with Bram Stoker’s ‘The Judge’s House’, alongside documents from the séances and the Society for Psychical Research.
- [ ] 3. Eight complete stories and four complete poems
- [ ] 4. This collection prints eight, with four poems and a selection of documents about spiritualism.
- [ ] 5. Stories, poems and documents, 1844–1901, with notes.

Contents, notes and illustrations

- [ ] 6. Explanatory notes and historical context
- [ ] 7. A Victorian ghost-story chronology
- [ ] 8. Documents on spiritualism and psychical research
- [ ] 9. Notes explain unfamiliar references and customs, and a chronology shows when each piece was first published.

### The War of the Worlds

Page: `books/war-of-the-worlds/`. Published as: paperback, 271 pages, ISBN 9798253129012.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete novel, with notes on Wells, publication, scientific romance, imperialism, Victorian science and interpretation. *(page)*

Said on the page now

- [ ] 3. Not sold on Amazon UK, where Amazon does not list this edition.

Study guide

Quotes from: Standard Ebooks text of The War of the Worlds.

### The Wendigo

Page: `books/the-wendigo/`. Published as: paperback, 116 pages, ISBN 9798170638994.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Complete story, set from Project Gutenberg ebook 10897 presenting the 1910 text

Contents, notes and illustrations

- [ ] 2. Story summaries and researched contextual material
- [ ] 3. Canadian geography, hunting travel and Blackwood’s background
- [ ] 4. Documented discussion of windigo traditions and the Fiddler case
- [ ] 5. Publication, reception and adaptation history with the limits of the evidence stated

Said on the page now

- [ ] 6. It has often been reprinted, and the edition describes how it became well known.
- [ ] 7. The edition has notes on the country, on moose hunting and on how people camped and travelled in the forest.
- [ ] 8. The edition explains the difference, and how white writers reported the stories.
- [ ] 9. There is a summary of every section.
- [ ] 10. Other parts of the edition are about Blackwood, the Canadian forest, the windigo and the later history of the story.

Study guide

Quotes from: Project Gutenberg text of The Wendigo (eBook 10897).

### White Fang

Page: `books/white-fang/`. Published as: paperback, 306 pages, ISBN 9798170948628.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Complete 1906 text with notes on the Macmillan edition

Counts and what is included

- [ ] 2. This edition prints London’s text of 1906, with textual notes on the Macmillan version.

Contents, notes and illustrations

- [ ] 3. Chapter summaries and historical context at chapter ends
- [ ] 4. Original essays on the Klondike, sled-dog culture and animal fiction
- [ ] 5. Critical perspectives, characters and reception history
- [ ] 6. Publication history and discussion of the nature-faker controversy
- [ ] 7. The Astor publication history describes both.
- [ ] 8. The edition explains the dispute and does not claim to settle it.
- [ ] 9. The novel has no footnotes.
- [ ] 10. The notes are at the ends of the chapters, where each has a summary and some historical context.
- [ ] 11. Longer essays, in separate sections, deal with the places, the work of sled dogs, the influences on London, and the book’s publication and reception.
- [ ] 12. There are also notes on the characters, critical perspectives, and essays on the Klondike and on animal fiction.

Study guide

Quotes from: Project Gutenberg text of White Fang.

### White Nights

Page: `books/white-nights/`. Published as: paperback, 112 pages, ISBN 9798173823809.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. Dostoevsky published this short sentimental novel in 1848, four months before his arrest, and revised it in 1860; Constance Garnett’s translation follows the revised text.
- [ ] 2. The complete Constance Garnett translation
- [ ] 3. Constance Garnett translated the revised text.

Contents, notes and illustrations

- [ ] 4. Chapter summaries and explanatory footnotes
- [ ] 5. Historical context on Petersburg in 1848
- [ ] 6. Character studies, critical material and glossary

Said on the page now

- [ ] 7. Constance Garnett’s translation and this edition
- [ ] 8. This Astor edition prints Garnett’s complete translation with chapter summaries and footnotes.

Study guide

Quotes from: Project Gutenberg text of White Nights and Other Stories, translated by Constance Garnett (eBook 36034).

### The Willows

Page: `books/the-willows/`. Published as: paperback, 108 pages, ISBN 9798170577217.
Kept in: `scripts/september-catalogue-data.json`.

Counts and what is included

- [ ] 1. This is the original British text of 1907, printed without footnotes.
- [ ] 2. Complete 1907 story in its original British text

Contents, notes and illustrations

- [ ] 3. Section summaries and factual contextual notes
- [ ] 4. Documentary material on Blackwood’s Danube voyage and the disputed date of the journey
- [ ] 5. Historical geography and the changing river landscape
- [ ] 6. Publication, textual and reception histories, with unfamiliar vocabulary explained

Said on the page now

- [ ] 7. This edition prints the complete story in its original British text.
- [ ] 8. The edition compares these accounts with the story.
- [ ] 9. The notes also explain why floods and loose sandbanks were dangerous to canoes.
- [ ] 10. Those are not his words, though he did think very highly of it, and the edition explains what he wrote.
- [ ] 11. There is a summary of each section.
- [ ] 12. The notes explain the geography, canoeing and unfamiliar words.

Study guide

Quotes from: Project Gutenberg text of The Willows (eBook 11438).

### The Wind in the Willows

Page: `books/the-wind-in-the-willows/`. Published as: paperback, 202 pages, ISBN 9798194229208.
Kept in: `scripts/format-release-data.js`.

Text and translation

- [ ] 1. Grahame’s spelling and punctuation are left as they were in 1908.

Contents, notes and illustrations

- [ ] 2. Explanatory footnotes throughout
- [ ] 3. Chapter summaries and historical context
- [ ] 4. Original essays on Grahame and the book’s history
- [ ] 5. Edwardian background to river, road and railway life
- [ ] 6. The notes explain words, customs and machines that were familiar then and are not now.
- [ ] 7. There are chapter summaries, and essays on river travel, roads, motor cars, railways, money and the law.

Study guide

Quotes from: Standard Ebooks text of The Wind in the Willows.

### The Winter’s Tale

Page: `books/the-winters-tale/`. Published as: paperback, 177 pages, ISBN 9798246270745.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-problem-plays.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*

Study guide

Quotes from: Globe/Moby text of The Winter’s Tale.

- [ ] 4. 22 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### The Woman in White

Page: `books/the-woman-in-white/`. Published as: paperback, 797 pages, ISBN 9798194281145.
Kept in: `scripts/format-release-data.js`, `scripts/book-enrichment-data.js`.

Text and translation

- [ ] 1. Collins revised it for a one-volume edition in 1861, with a new preface, and this edition follows the revised text.
- [ ] 2. The text is Collins’s revised version of 1861.

Contents, notes and illustrations

- [ ] 3. Explanatory footnotes throughout
- [ ] 4. Historical context and original essays
- [ ] 5. Publication history and textual notes
- [ ] 6. Victorian law, property and asylum background
- [ ] 7. Short footnotes supply what a nineteenth-century reader would have known without being told.
- [ ] 8. The essays deal with the serial publication, the many narrators, and the law and institutions on which the plot depends.

Said on the page now

- [ ] 9. Collins and the edition of 1861
- [ ] 10. Collins was writing only weeks ahead of the printers, and had to keep the whole chronology straight as he went.
- [ ] 11. The dates around Laura’s journey to London do not work in the first book edition, and he corrected them for the edition of 1861.

Study guide

Quotes from: Standard Ebooks text of The Woman in White.

### Wuthering Heights

Page: `books/wuthering-heights/`. Published as: paperback, 456 pages, ISBN 9798250465250.

Text and translation

- [ ] 1. The edition contains the complete novel with notes on the 1847 text, Charlotte Brontë’s 1850 edition, Haworth, the moors and Joseph’s dialect. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Study guide

Quotes from: Standard Ebooks text of Wuthering Heights.

### The Yellow Wall-Paper and The Giant Wistaria

Page: `books/the-yellow-wallpaper-and-the-giant-wistaria/`. Published as: paperback, 80 pages, ISBN 9798194240142.
Kept in: `scripts/format-release-data.js`, `scripts/book-enrichment-data.js`, `scripts/edition-section-overrides.json`.

Counts and what is included

- [ ] 1. Longer sections give the biographical, legal, medical and domestic background to the two stories.

Contents, notes and illustrations

- [ ] 2. The notes record where the surviving texts differ.
- [ ] 3. Historical and biographical context
- [ ] 4. Publication and reception history
- [ ] 5. Textual variants and evidence-based notes
- [ ] 6. Gilman’s manuscript also survives and differs from the printed text in places, and the edition notes where.
- [ ] 7. Footnotes explain period language and references.
- [ ] 8. Where the texts differ, or a story told about the stories cannot be proved, the notes say so.

Said on the page now

- [ ] 9. The magazine pages are the first printed texts of both stories, and they settle the dates, bylines and spelling.

Study guide

Quotes from: Project Gutenberg text of The Yellow Wallpaper (eBook 1952).

### A Yorkshire Tragedy

Page: `books/a-yorkshire-tragedy/`. Published as: paperback, 58 pages, ISBN 9798190195392.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. The complete text of the 1608 quarto
- [ ] 2. The edition follows the 1608 quarto in its original spelling, correcting obvious errors and saying where the reading is uncertain.

Counts and what is included

- [ ] 3. Summaries of all ten scenes
- [ ] 4. The introduction describes the real murders, the reasons for thinking that Middleton wrote the play, its performance at the Globe, the law about debt and inherited land, other plays about murders in ordinary families, and what is known about the three short plays that were acted with it.

Contents, notes and illustrations

- [ ] 5. Line numbers and same-page explanatory notes
- [ ] 6. Introductions to authorship, context and performance
- [ ] 7. Verse and prose are kept distinct, with notes on the page.

## Study editions

The contents lists are kept in `scripts/study-editions.json`. Sentences marked *(page)* are from the edition’s own page.

### Macbeth: study edition

Page: `study/macbeth/`. Published as: 202 pages, ISBN 9798288993282.

- [ ] 1. The Astor Study Edition of Macbeth is written for students at school and university.
- [ ] 2. It gives particular attention to ambition, responsibility, equivocation, gender, imagery, character and performance.
- [ ] 3. The full text of the play, with line numbers
- [ ] 4. A summary of every scene
- [ ] 5. Analysis written for GCSE and A-level
- [ ] 6. Astor Study Edition / Complete play with scene summaries, line numbering, explanatory notes and focused work on ambition, responsibility, equivocation, gender, imagery, character and performance. *(page)*

### Hamlet: study edition

Page: `study/hamlet/`. Published as: 274 pages, ISBN 9798290038261.

- [ ] 1. The Astor Study Edition of Hamlet is written for students at school and university.
- [ ] 2. It gives particular attention to revenge, delay, proof, theatre, corruption, mortality, Ophelia and the soliloquies.
- [ ] 3. The full text of the play
- [ ] 4. Line-by-line notes
- [ ] 5. A guide to the context
- [ ] 6. What critics have argued
- [ ] 7. Guidance for exams
- [ ] 8. Astor Study Edition / Complete play with scene summaries, line numbering, explanatory notes and study sections on revenge, delay, proof, theatre, corruption, mortality, Ophelia and the soliloquies. *(page)*

### Othello: study edition

Page: `study/othello/`. Published as: 236 pages, ISBN 9798271683992.

- [ ] 1. The Astor Study Edition of Othello is written for students at school and university.
- [ ] 2. It gives particular attention to jealousy, race, military honour, evidence, language, character and performance.
- [ ] 3. The commentary sets notes on Shakespeare’s methods and key quotations beside the account of each scene, with example sentences for essays.
- [ ] 4. The full text of the play
- [ ] 5. Commentary on each scene
- [ ] 6. What critics have argued
- [ ] 7. Astor Study Edition / Complete play with scene summaries, line numbering, explanatory notes and study sections on jealousy, race, military honour, evidence, language, character and performance. *(page)*

### Romeo and Juliet: study edition

Page: `study/romeo-and-juliet/`. Published as: 200 pages, ISBN 9798289023315.

- [ ] 1. The Astor Study Edition of Romeo and Juliet is written for students at school and university.
- [ ] 2. It gives particular attention to love, fate, conflict, youth, haste, Mercutio and Tybalt.
- [ ] 3. The full text of the play
- [ ] 4. A summary of every scene
- [ ] 5. Analysis written for GCSE and A-level
- [ ] 6. Astor Study Edition / Complete play with scene summaries, line numbering, explanatory notes and study sections on love, fate, conflict, youth and haste, and on Mercutio and Tybalt. *(page)*

### King Lear: study edition

Page: `study/king-lear/`. Published as: 214 pages, ISBN 9798196538209.

- [ ] 1. The Astor Study Edition of King Lear is written for students at school and university.
- [ ] 2. The full text of the play
- [ ] 3. A summary of every scene
- [ ] 4. Astor Study Edition / The full play with a summary of every scene, character profiles, key quotations, themes and critical perspectives. *(page)*

### Julius Caesar: study edition

Page: `study/julius-caesar/`. Published as: 157 pages, ISBN 9798196530487.

- [ ] 1. The Astor Study Edition of Julius Caesar is written for students at school and university.
- [ ] 2. The full text of the play
- [ ] 3. A summary of every scene
- [ ] 4. Astor Study Edition / The full play with a summary of every scene, character profiles, context, key quotations and themes. *(page)*

### The Tempest: study edition

Page: `study/the-tempest/`. Published as: 122 pages, ISBN 9798290291963.

- [ ] 1. The Astor Study Edition of The Tempest is written for students at school and university.
- [ ] 2. The complete play
- [ ] 3. ‘What’s Just Happened?’ summaries
- [ ] 4. Analysis of key quotations
- [ ] 5. Astor Study Edition / The complete play with ‘What’s Just Happened?’ summaries, context and analysis of key quotations. *(page)*

### Much Ado About Nothing: study edition

Page: `study/much-ado-about-nothing/`. Published as: 133 pages, ISBN 9798296594914.

- [ ] 1. The Astor Study Edition of Much Ado About Nothing is written for students at school and university.
- [ ] 2. The complete text
- [ ] 3. ‘What’s Just Happened?’ summaries
- [ ] 4. Analysis of key quotations
- [ ] 5. Astor Study Edition / The complete text with ‘What’s Just Happened?’ summaries, context boxes and analysis of key quotations. *(page)*

### A Midsummer Night’s Dream: study edition

Page: `study/a-midsummer-nights-dream/`. Published as: 159 pages, ISBN 9798292952978.

- [ ] 1. The Astor Study Edition of A Midsummer Night’s Dream is written for students at school and university.
- [ ] 2. The full text of the play
- [ ] 3. Line-by-line notes
- [ ] 4. Commentary written with exams in mind
- [ ] 5. Astor Study Edition / The full play with line-by-line notes, themes and commentary written with exams in mind. *(page)*

### The Merry Wives of Windsor: study edition

Page: `study/merry-wives-of-windsor/`. Published as: 137 pages, ISBN 9798291263853.

- [ ] 1. The Astor Study Edition of The Merry Wives of Windsor is written for students at school and university.
- [ ] 2. Line-by-line explanations
- [ ] 3. What critics have argued
- [ ] 4. Commentary written with exams in mind
- [ ] 5. Astor Study Edition / Line-by-line explanations, character analysis, historical context, critics’ views and commentary written with exams in mind. *(page)*

### Richard III: study edition

Page: `study/richard-iii/`. Published as: 226 pages, ISBN 9798290706283.

- [ ] 1. The Astor Study Edition of Richard III is written for students at school and university.
- [ ] 2. The full text of the play
- [ ] 3. Astor Study Edition / The full play with context, character analysis and critical perspectives. *(page)*

### Richard II: study edition

Page: `study/richard-ii/`. Published as: 145 pages, ISBN 9798291464175.

- [ ] 1. The Astor Study Edition of Richard II is written for students at school and university.
- [ ] 2. A summary of every scene
- [ ] 3. Preparation for exams
- [ ] 4. Astor Study Edition / A summary of every scene, with context, character analysis, themes, critical perspectives and preparation for exams. *(page)*

### Henry V: study edition

Page: `study/henry-v/`. Published as: 154 pages, ISBN 9798291722664.

- [ ] 1. The Astor Study Edition of Henry V is written for students at school and university.
- [ ] 2. It gives particular attention to kingship, persuasion, national identity, performance and the ethics of war.
- [ ] 3. The complete play
- [ ] 4. ‘What’s Just Happened?’ summaries
- [ ] 5. Astor Study Edition / The complete play with scene summaries, line numbers and explanatory notes, and sections on kingship, persuasion, national identity and war. *(page)*

### Henry IV, Part 2: study edition

Page: `study/henry-iv-part-2/`. Published as: 153 pages, ISBN 9798196501685.

- [ ] 1. The Astor Study Edition of Henry IV, Part 2 is written for students at school and university.
- [ ] 2. The full text of the play
- [ ] 3. A summary of every scene
- [ ] 4. Astor Study Edition / The full play with a summary of every scene, character profiles, key quotations, themes and critical perspectives. *(page)*

### Henry IV, Parts 1 and 2: study edition

No page of its own. Published as: 293 pages, ISBN 9798291721308.

- [ ] 1. The Astor Study Edition of Henry IV, Parts 1 and 2 is written for students at school and university.
- [ ] 2. It contains both parts of the play, complete, ‘What’s Just Happened?’ summaries, context boxes, key quotations, themes, character analysis and critical perspectives.
- [ ] 3. Both parts of the play, complete
- [ ] 4. ‘What’s Just Happened?’ summaries
- [ ] 5. Context boxes
- [ ] 6. Key quotations
- [ ] 7. Themes
- [ ] 8. Character analysis
- [ ] 9. Critical perspectives

### Antony and Cleopatra: study edition

Page: `study/antony-and-cleopatra/`. Published as: 191 pages, ISBN 9798196553493.

- [ ] 1. The Astor Study Edition of Antony and Cleopatra is written for students at school and university.
- [ ] 2. The full text of the play
- [ ] 3. A summary of every scene
- [ ] 4. Astor Study Edition / The full play with a summary of every scene, character profiles, context, key quotations, themes and critical perspectives. *(page)*

### The Comedy of Errors: study edition

Page: `study/comedy-of-errors/`. Published as: 105 pages, ISBN 9798196541650.

- [ ] 1. The Astor Study Edition of The Comedy of Errors is written for students at school and university.
- [ ] 2. The full text of the play
- [ ] 3. A summary of every scene
- [ ] 4. Astor Study Edition / The full play with a summary of every scene, character profiles, context, key quotations, themes and critical perspectives. *(page)*

### Measure for Measure: study edition

Page: `study/measure-for-measure/`. Published as: 156 pages, ISBN 9798196551185.

- [ ] 1. The Astor Study Edition of Measure for Measure is written for students at school and university.
- [ ] 2. The full text of the play
- [ ] 3. A summary of every scene
- [ ] 4. Astor Study Edition / The full play with a summary of every scene, character profiles, context, key quotations, themes and critical perspectives. *(page)*

### The Taming of the Shrew: study edition

Page: `study/the-taming-of-the-shrew/`. Published as: 131 pages, ISBN 9798196533532.

- [ ] 1. The Astor Study Edition of The Taming of the Shrew is written for students at school and university.
- [ ] 2. It gives particular attention to the Induction, courtship, household power, performance, gender and the ending.
- [ ] 3. The full text of the play
- [ ] 4. A summary of every scene
- [ ] 5. Astor Study Edition / The complete play with scene summaries, line numbers, notes and help with essays. *(page)*

### All’s Well That Ends Well: study edition

Page: `study/alls-well-that-ends-well/`. Published as: 173 pages, ISBN 9798291193815.

- [ ] 1. The Astor Study Edition of All’s Well That Ends Well is written for students at school and university.
- [ ] 2. The complete play
- [ ] 3. Analysis written with exams in mind
- [ ] 4. Astor Study Edition / The complete play with annotations, summaries, context and analysis written with exams in mind. *(page)*

### As You Like It: study edition

Page: `study/as-you-like-it/`. Published as: 139 pages, ISBN 9798290811666.

- [ ] 1. The Astor Study Edition of As You Like It is written for students at school and university.
- [ ] 2. Line-by-line notes
- [ ] 3. Astor Study Edition / Line-by-line notes, character analysis, key quotations and context. *(page)*

### Coriolanus: study edition

Page: `study/coriolanus/`. Published as: 188 pages, ISBN 9798291817322.

- [ ] 1. The Astor Study Edition of Coriolanus is written for students at school and university.
- [ ] 2. An analysis of every character
- [ ] 3. Astor Study Edition / Annotations, context boxes, themes, key quotations, critical perspectives and an analysis of every character. *(page)*

### Cymbeline: study edition

Page: `study/cymbeline/`. Published as: 203 pages, ISBN 9798291994108.

- [ ] 1. The Astor Study Edition of Cymbeline is written for students at school and university.
- [ ] 2. Analysis of key quotations
- [ ] 3. Astor Study Edition / Annotations, context, character studies, theme maps and analysis of key quotations. *(page)*

### Love’s Labour’s Lost: study edition

Page: `study/loves-labours-lost/`. Published as: 125 pages, ISBN 9798276546919.

- [ ] 1. The Astor Study Edition of Love’s Labour’s Lost is written for students at school and university.
- [ ] 2. The play, annotated for students
- [ ] 3. Astor Study Edition / The play, annotated for students. *(page)*

### The Merchant of Venice: study edition

Page: `study/the-merchant-of-venice/`. Published as: 153 pages, ISBN 9798290799667.

- [ ] 1. The Astor Study Edition of The Merchant of Venice is written for students at school and university.
- [ ] 2. It gives particular attention to the bond, the caskets, mercy, prejudice, law, performance and the ending.
- [ ] 3. Astor Study Edition / Scene summaries, line numbering and notes, with sections on the bond, the caskets, the trial, antisemitism and performance. *(page)*

### Titus Andronicus: study edition

Page: `study/titus-andronicus/`. Published as: 127 pages, ISBN 9798290419060.

- [ ] 1. The Astor Study Edition of Titus Andronicus is written for students at school and university.
- [ ] 2. Commentary on each scene
- [ ] 3. Astor Study Edition / Commentary on each scene, with character analysis and context. *(page)*

### Twelfth Night: study edition

Page: `study/twelfth-night/`. Published as: 152 pages, ISBN 9798271557774.

- [ ] 1. The Astor Study Edition of Twelfth Night is written for students at school and university.
- [ ] 2. The complete text
- [ ] 3. Astor Study Edition / The complete text with scene recaps, context boxes, key quotations, themes and critical analysis. *(page)*

### A Christmas Carol: study edition

Page: `study/a-christmas-carol/`. Published as: 133 pages, ISBN 9798289025968.

- [ ] 1. The Astor Study Edition of A Christmas Carol is written for students at school and university.
- [ ] 2. It gives particular attention to memory, poverty, responsibility, time, redemption and Christmas.
- [ ] 3. The complete text
- [ ] 4. A summary of every stave
- [ ] 5. Analysis written for GCSE and A-level
- [ ] 6. Astor Study Edition / Complete novella with stave summaries, reading notes, explanatory notes and focused work on memory, poverty, responsibility, time, redemption and Christmas. *(page)*

### Strange Case of Dr Jekyll and Mr Hyde: study edition

Page: `study/jekyll-and-hyde/`. Published as: 141 pages, ISBN 9798184267531.

- [ ] 1. The Astor Study Edition of Strange Case of Dr Jekyll and Mr Hyde is written for students at school and university.
- [ ] 2. It gives particular attention to duality, secrecy, science, setting and the way the story is told.
- [ ] 3. The complete text
- [ ] 4. Help with essays
- [ ] 5. Astor Study Edition / Complete novella with chapter summaries, explanatory notes and focused work on duality, secrecy, science, setting, narrative method and key passages. *(page)*

### Frankenstein: study edition

Page: `study/frankenstein/`. Published as: 406 pages, ISBN 9798289815156.

- [ ] 1. The Astor Study Edition of Frankenstein is written for students at school and university.
- [ ] 2. It gives particular attention to creation, responsibility, isolation, the frame narrative, science and sympathy.
- [ ] 3. The full, unabridged text
- [ ] 4. Astor Study Edition / Complete novel with chapter summaries, reading notes, explanatory notes and study sections on creation, responsibility, isolation, the frame narrative, science and sympathy. *(page)*

### Dracula: study edition

Page: `study/dracula/`. Published as: 534 pages, ISBN 9798180514288.

- [ ] 1. The Astor Study Edition of Dracula is written for students at school and university.
- [ ] 2. The 1897 text
- [ ] 3. A companion to each chapter
- [ ] 4. Astor Study Edition / The 1897 text with a companion to each chapter, key quotations, characters, context and critical perspectives. *(page)*

### Great Expectations: study edition

Page: `study/great-expectations/`. Published as: 784 pages, ISBN 9798289245823.

- [ ] 1. The Astor Study Edition of Great Expectations is written for students at school and university.
- [ ] 2. The full text
- [ ] 3. Key quotations for exams
- [ ] 4. Astor Study Edition / The full text with chapter summaries, context and key quotations for exams. *(page)*

### The Picture of Dorian Gray: study edition

Page: `study/dorian-gray/`. Published as: 331 pages, ISBN 9798296037268.

- [ ] 1. The Astor Study Edition of The Picture of Dorian Gray is written for students at school and university.
- [ ] 2. The complete novel
- [ ] 3. Commentary and analysis
- [ ] 4. What critics have argued
- [ ] 5. Analysis of key quotations
- [ ] 6. Astor Study Edition / The complete novel with commentary, critics’ views, context and analysis of key quotations. *(page)*

### Tess of the d’Urbervilles: study edition

Page: `study/tess-of-the-durbervilles/`. Published as: 620 pages, ISBN 9798185862322.

- [ ] 1. The Astor Study Edition of Tess of the d’Urbervilles is written for students at school and university.
- [ ] 2. The complete novel
- [ ] 3. Support for each chapter
- [ ] 4. Analysis of key quotations
- [ ] 5. Astor Study Edition / The complete novel with support for each chapter, analysis of key quotations, criticism and model paragraphs. *(page)*

### Moby-Dick: study edition

Page: `study/moby-dick/`. Published as: 629 pages, ISBN 9798296389817.

- [ ] 1. The Astor Study Edition of Moby-Dick is written for students at school and university.
- [ ] 2. Analysis of each chapter
- [ ] 3. What critics have argued
- [ ] 4. Astor Study Edition / Analysis of each chapter, with context, themes and critics’ views. *(page)*

### Mrs Dalloway: study edition

Page: `study/mrs-dalloway/`. Published as: 266 pages, ISBN 9798298547123.

- [ ] 1. The Astor Study Edition of Mrs Dalloway is written for students at school and university.
- [ ] 2. Astor Study Edition / Annotations and analysis, with themes, context, characters and critical perspectives. *(page)*

### The Rime of the Ancient Mariner: study edition

Page: `study/rime-of-the-ancient-mariner/`. Published as: 64 pages, ISBN 9798278483090.

- [ ] 1. The Astor Study Edition of The Rime of the Ancient Mariner is written for students at school and university.
- [ ] 2. It gives particular attention to the seven parts, language, imagery and essay writing.
- [ ] 3. The complete poem
- [ ] 4. What critics have argued
- [ ] 5. Astor Study Edition / Close work on the poem, its seven parts, language, context, imagery, criticism and essay writing. *(page)*

### Macbeth and Jekyll and Hyde: study edition

No page of its own. Published as: 304 pages, ISBN 9798266498280.

- [ ] 1. This Study Edition prints two texts often studied together, with study material for each.
- [ ] 2. Both texts
- [ ] 3. Scene and chapter recaps
- [ ] 4. Context boxes
- [ ] 5. Key quotations
- [ ] 6. Themes
- [ ] 7. Critical analysis

### Macbeth and A Christmas Carol: study edition

No page of its own. Published as: 298 pages, ISBN 9798266812994.

- [ ] 1. This Study Edition prints two texts often studied together, with study material for each.
- [ ] 2. Both texts
- [ ] 3. Scene and chapter recaps
- [ ] 4. Context boxes
- [ ] 5. Key quotations
- [ ] 6. Themes
- [ ] 7. Critical analysis

### Romeo and Juliet and Jekyll and Hyde: study edition

No page of its own. Published as: 345 pages, ISBN 9798266953789.

- [ ] 1. This Study Edition prints two texts often studied together, with study material for each.
- [ ] 2. Both texts
- [ ] 3. Scene and chapter recaps
- [ ] 4. Context boxes
- [ ] 5. Key quotations
- [ ] 6. Themes
- [ ] 7. Critical analysis

### Romeo and Juliet and A Christmas Carol: study edition

No page of its own. Published as: 335 pages, ISBN 9798266960671.

- [ ] 1. This Study Edition prints two texts often studied together, with study material for each.
- [ ] 2. Both texts
- [ ] 3. Scene and chapter recaps
- [ ] 4. Context boxes
- [ ] 5. Key quotations
- [ ] 6. Themes
- [ ] 7. Critical analysis

## Statements elsewhere on the site

- [ ] Astor editions print complete texts, apart from a few volumes of selected poems, stories or documents. (`about/`)
- [ ] Astor uses Samuel Butler’s prose translation of 1900. (`ancient-epic/`)
- [ ] Astor publishes three of his works in Constance Garnett’s translations. (`authors/fyodor-dostoevsky/`)
- [ ] Shelley revised the novel in 1831, and that is the text that Astor prints. (`authors/mary-shelley/`)
- [ ] The speech is not in the Astor volume, which prints Douglass’s Narrative of 1845. (`seasons/fourth-of-july/`)
- [ ] Each hardback is said to have the same contents as its paperback. Those statements are under the titles above; the shelf is at `hardbacks/`.

The close readings in `passage-room/` name public-domain texts as their sources, not the Astor editions, so they are not listed here, apart from the ones under Step 1.
