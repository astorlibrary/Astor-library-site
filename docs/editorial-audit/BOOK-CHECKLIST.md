# Checklist: the website against the printed books

What the site says about each Astor edition, title by title, for comparing with the printed books. It was drawn from the site as it stands on the branch `claude/wonderful-maxwell-umishm`. **No title on this list has been compared with its book yet.**

Every statement is in the site’s own words. Nothing here is taken from the books.

| On this list | Number |
| --- | ---: |
| Readings to settle first (Step 1) | 13 |
| Book pages | 161 |
| Statements to check for those pages | 1,309 |
| Study editions | 41 |
| Statements to check for the study editions | 373 |
| Statements elsewhere on the site | 6 |
| Quotations to compare, in `book-quotations.csv` | 871 |

Nearly all of the quotations give the Astor edition’s line numbers, and 36 are also said to follow its wording where the source text differs. The other quotations on the site, about 1,700, are taken from the public-domain texts named under each title. They are worth searching for in the book as well, since that is how differences such as ‘honour’ and ‘honor’ will show.

## How to use it

- The books are only to be read. Nothing in the iCloud folder is to be changed, moved, renamed or deleted, and no book, and no long extract from one, is to be copied into this repository, which is public. If text has to be extracted from a file for searching, keep it outside both the repository and the iCloud folder, and delete it afterwards.
- Each title gives its page counts and ISBNs, so that the right file can be identified. They are for identification only: a difference is to be reported, not corrected on the site.
- Tick a line only when it has been compared. If the book differs, write what the book has, and the page, beneath the line. If the point cannot be confirmed, leave the box empty and say why.
- ‘Kept in’ names the files where the wording is stored. Change those, and then run `node scripts/rebuild-library.js` and `node scripts/build-static.js`. A line marked *(page)* has no source file: the wording is written in the page itself.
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
- [ ] 2. This Astor Library edition presents the complete 1885 American text with chapter summaries and historical context throughout. *(page)*

Contents, notes and illustrations

- [ ] 3. Astor Library edition / Complete text with summaries, notes, context and material for further study. *(page)*
- [ ] 4. It also includes material on Twain’s life, composition and publication, American realism, dialect, narrative structure, slavery, the Mississippi River, a detailed glossary and teaching pathways. *(page)*

Study guide

Quotes from: Standard Ebooks text of Adventures of Huckleberry Finn.

### The Adventures of Sherlock Holmes

Page: `books/adventures-of-sherlock-holmes/`. Published as: paperback, 414 pages, ISBN 9798251796889.

Text and translation

- [ ] 1. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 3. 12 stories: The collection begins with ‘A Scandal in Bohemia’ and ends with ‘The Copper Beeches’. *(page)*
- [ ] 4. The Astor edition prints all twelve stories, with summaries and notes on the background. *(page)*

Contents, notes and illustrations

- [ ] 5. Astor Library edition / Complete text with summaries, notes, context and material for further study. *(page)*
- [ ] 6. Further material follows Doyle’s life, publication history, Victorian London, deduction, language, themes, characters, key passages, criticism and possible routes for teaching. *(page)*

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
- [ ] 7. The edition explains these events as part of the work’s publishing history and its disappointing initial commercial performance.
- [ ] 8. The Astor volume preserves the complete novel while adding chapter summaries, historical context and material on textual and publication history.
- [ ] 9. The story is printed in full, from the early scenes at home through the murder and the cave to the arrangements made for Tom and Huck at the end.
- [ ] 10. Those pictures and their role in marketing the book are discussed in the editorial material, but they are not reproduced in this edition.
- [ ] 11. The edition gives factual information about those settings while distinguishing them from the novel’s rearrangement of people and events.
- [ ] 12. Twain’s language is printed as he wrote it.
- [ ] 13. The reception material examines contemporary responses and the book’s subsequent standing, together with the circumstances of its first sales.
- [ ] 14. The volume brings these histories together with the complete novel: the real Hannibal, the fictional St Petersburg, the British first edition, Canadian piracy and the American illustrated book.

Study guide

Quotes from: Standard Ebooks text of The Adventures of Tom Sawyer.

- [ ] 15. His pictures shaped how the book was sold by subscription; they are discussed in the Astor edition but not reproduced. *(guide)*

### The Aeneid

Page: `books/the-aeneid/`. Published as: paperback, 487 pages, ISBN 9798250198097; hardback, 487 pages, ISBN 9798194433131.
Kept in: `scripts/book-formats.json`.

Text and translation

- [ ] 1. This edition has John Dryden’s translation of 1697. *(page)*
- [ ] 2. This edition contains John Dryden’s complete 1697 verse translation with summaries and explanatory notes. *(page)*
- [ ] 3. Dryden’s translation with the paperback’s notes.

Counts and what is included

- [ ] 4. John Dryden’s 1697 translation, with notes on Roman history, epic form, language, character and interpretation. *(page)*

### Alice’s Adventures in Wonderland

Page: `books/alices-adventures-in-wonderland/`. Published as: paperback, 177 pages, ISBN 9798194226283.
Kept in: `scripts/format-release-data.js`, `scripts/edition-section-overrides.json`.

Text and translation

- [ ] 1. This edition prints his final revised text, with notes on the Victorian poems he parodies and the Oxford people behind the characters.
- [ ] 2. Final revised text: The edition follows Carroll’s last revised wording.
- [ ] 3. The text is Carroll’s last revised version.
- [ ] 4. The text is the last that Carroll revised, and the recaps and notes are printed separately from it.

Contents, notes and illustrations

- [ ] 5. Tenniel and Oxford: The introduction covers Tenniel’s illustrations and the Oxford of Carroll and the Liddells.
- [ ] 6. Explanatory footnotes throughout
- [ ] 7. Chapter recaps and Victorian context
- [ ] 8. Original essays on Carroll and the book’s history
- [ ] 9. Comparisons with Alice’s Adventures Under Ground
- [ ] 10. Essays in the edition deal with its publication, with Oxford in the 1860s, with Tenniel’s illustrations and with the earlier manuscript, Alice’s Adventures Under Ground.
- [ ] 11. The edition gives the history of the book’s publication, and compares it with the manuscript, Alice’s Adventures Under Ground, so that readers can see what Carroll added.
- [ ] 12. The notes identify the poems that Carroll is parodying, and explain phrases and customs that have been forgotten.

Study guide

Quotes from: Standard Ebooks text of Alice’s Adventures in Wonderland.

### All’s Well That Ends Well

Page: `books/alls-well-that-ends-well/`. Published as: paperback, 163 pages, ISBN 9798247362067.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete play, with scene introductions and notes. *(page)*
- [ ] 3. The edition has an introduction to each scene and notes on difficult words and passages. *(page)*

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 4. The Astor edition counts prose by its printed lines, so other editions vary by a few lines, most of all in the prose scenes. *(guide)*
- [ ] 5. 18 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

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
- [ ] 4. Each of the ten stories is reproduced in full.
- [ ] 5. A chronology records publication and historical events, while the glossary defines words that occur in the ten stories and identifies the relevant story.

Contents, notes and illustrations

- [ ] 6. Nearly all first appeared in magazines, and the essays go back to the magazines, editors and publishers who printed them.
- [ ] 7. Context boxes, chronology, glossary and documented sources
- [ ] 8. Each story is headed by information identifying its source edition.
- [ ] 9. Where the historical evidence disagrees about a date or a detail of someone’s life, the notes say so.
- [ ] 10. The essays place the stories in the commercial circumstances of their publication.
- [ ] 11. The volume also examines the relation between an annual’s cover date and the time it actually went on sale, using the publication of Crawford’s ‘The Upper Berth’ in The Broken Shaft, a Christmas annual dated 1886.
- [ ] 12. The volume examines how stories were selected, grouped and made available to new readers.
- [ ] 13. Where a chapter discusses a work not reproduced in this volume, a Story So Far section supplies its plot.
- [ ] 14. For works reproduced in full, that summary section is omitted.

Study guide

Quotes from: Project Gutenberg text of Famous Modern Ghost Stories, ed. Dorothy Scarborough (eBook 15143).

- [ ] 15. Scarborough’s 1921 anthology, the copy-text the Astor edition uses for Bierce and Dunbar, and which also prints Freeman’s story. *(guide)*

### Animal Farm

Page: `books/animal-farm/`. Published as: paperback, 150 pages, ISBN 9798290029771.

Text and translation

- [ ] 1. The complete text, with notes, and essays on Orwell’s life, the Russian Revolution and Stalin’s rule. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

### Anne of Green Gables

Page: `books/anne-of-green-gables/`. Published as: paperback, 420 pages, ISBN 9798192839638.
Kept in: `scripts/format-release-data.js`, `scripts/book-enrichment-data.js`, `scripts/edition-section-overrides.json`.

Text and translation

- [ ] 1. First-edition text: The text keeps Montgomery’s spelling, contractions, dialect and punctuation as they were printed in 1908.
- [ ] 2. The edition keeps Montgomery’s spelling, contractions, dialect and punctuation as they were printed in 1908.
- [ ] 3. This edition follows that first edition, keeping its spelling and punctuation, which later British printings sometimes changed.
- [ ] 4. Montgomery’s spelling, punctuation and dialogue follow the first edition and are not converted to later or British usage.

Contents, notes and illustrations

- [ ] 5. Every chapter: Each chapter is followed by a summary, The Story So Far, and by notes on its historical background.
- [ ] 6. Explanatory footnotes throughout
- [ ] 7. Chapter summaries and historical context
- [ ] 8. Original essays on Prince Edward Island and the 1890s
- [ ] 9. Chronology and publication history
- [ ] 10. Notes identify her references.
- [ ] 11. Each chapter is followed by a short recap and, separately, notes on its setting in the 1890s.
- [ ] 12. The notes explain what is said about farming, school, church and housekeeping on Prince Edward Island in the 1890s.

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
- [ ] 4. This Astor Library edition presents the complete play with scene summaries, line numbering and explanatory notes.
- [ ] 5. It also includes sections on Plutarch, the history of Rome and Egypt, the Folio text, the language, criticism and the play in performance. *(page)*

Study guide

Quotes from: Globe/Moby text of Antony and Cleopatra.

- [ ] 6. 24 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### Arden of Faversham

Page: `books/arden-of-faversham/`. Published as: paperback, 117 pages, ISBN 9798190171341.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. Modernised text of the 1592 first quarto
- [ ] 2. The edition follows the first quarto in modernised spelling and punctuation, with scene summaries, line numbering and notes on the same page.

Counts and what is included

- [ ] 3. Volume II: The second Astor Shakespeare Apocrypha volume.
- [ ] 4. The introduction describes the real murder and Holinshed’s account of it, the three early editions, other plays about crimes in ordinary families, the history of the play on the stage, and the arguments for Shakespeare, Kyd and other possible authors.

Contents, notes and illustrations

- [ ] 5. Some scholars find Shakespeare in the scene where Alice quarrels with her lover, Mosbie; the introduction sets out the cases for him, for Thomas Kyd and for several hands.
- [ ] 6. Scene summaries before each scene
- [ ] 7. Line numbers and same-page explanatory notes
- [ ] 8. Introductions to authorship, sources and performance

### As You Like It

Page: `books/as-you-like-it/`. Published as: paperback, 138 pages, ISBN 9798246125472.
Kept in: `scripts/shakespeare-additions-late-comedies.js`.

Text and translation

- [ ] 1. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. Astor Library edition / Complete text with summaries, notes, context and material for further study. *(page)*
- [ ] 4. This Astor Library edition presents the complete play with scene summaries, line numbering and explanatory notes.

Study guide

Quotes from: Globe/Moby text of As You Like It.

- [ ] 5. 22 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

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
- [ ] 8. Notes on its publication place the novel beside Chopin’s earlier writing and the circumstances in which it first appeared.
- [ ] 9. The reception history separates the hostile reviews that were actually printed from the stories repeated later.
- [ ] 10. Chapter summaries and contextual material are placed at chapter ends, with no new footnotes introduced into Chopin’s narrative.
- [ ] 11. The summaries give the sequence of events; the other material covers Louisiana life, music, race, language and literary influences.
- [ ] 12. The edition describes the historical evidence behind its claims and keeps that evidence distinct from the characters’ words and the narrator’s account.

Study guide

Quotes from: Standard Ebooks text of The Awakening.

### Bartleby, the Scrivener

Page: `books/bartleby-the-scrivener/`. Published as: paperback, 128 pages, ISBN 9798178046609.
Kept in: `scripts/october-catalogue-data.json`.

Counts and what is included

- [ ] 1. The complete story of 1853, divided by the editor into ten sections

Contents, notes and illustrations

- [ ] 2. A summary of each section and notes on its historical background
- [ ] 3. Explanatory footnotes
- [ ] 4. Material on legal copying, Wall Street, the Court of Chancery, the Tombs prison and the Dead Letter Office
- [ ] 5. An account of what critics have made of the story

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

### The Brothers Karamazov

Page: `books/the-brothers-karamazov/`. Published as: paperback, 802 pages, ISBN 9798174827714.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. The complete Constance Garnett translation
- [ ] 2. This Astor edition prints the complete Constance Garnett translation, with chapter summaries and explanatory footnotes, historical context, themes and character studies, critical perspectives, a glossary and original context essays.

Counts and what is included

- [ ] 3. Garnett’s translation leaves out Dostoevsky’s short preface, From the Author, but gives the four parts, twelve books and epilogue in full.

Contents, notes and illustrations

- [ ] 4. Chapter summaries and explanatory footnotes
- [ ] 5. Historical context, themes and character studies
- [ ] 6. Critical perspectives, glossary and original context essays

Study guide

Quotes from: The Brothers Karamazov, translated by Constance Garnett, Project Gutenberg eBook 28054.

### The Call of the Wild

Page: `books/call-of-the-wild/`. Published as: paperback, 147 pages, ISBN 9798249952655.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete novel, with notes on each chapter and an account of Jack London, the Klondike gold rush and the ideas about nature on which he drew. *(page)*
- [ ] 3. The edition has notes on each chapter, which explain the history of the Klondike and London’s ideas about evolution. *(page)*

Study guide

Quotes from: Standard Ebooks text of The Call of the Wild.

### Carmilla

Page: `books/carmilla/`. Published as: paperback, 164 pages, ISBN 9798173441751.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. Sheridan Le Fanu’s vampire novella ran in The Dark Blue in 1871 and 1872; this edition prints the 1872 book text with its Prologue.
- [ ] 2. The complete 1872 text with the Hesselius Prologue
- [ ] 3. Astor prints the complete 1872 text, Hesselius Prologue included, alongside chapter summaries and explanatory notes.

Contents, notes and illustrations

- [ ] 4. Chapter summaries and explanatory notes
- [ ] 5. Historical context on vampires, Styria and the Habsburg world
- [ ] 6. Critical perspectives, glossary and publication history
- [ ] 7. The supporting material gives historical context on vampires, Styria and the Habsburg world, with critical perspectives, a glossary and a publication history, and adds original material on Le Fanu, eighteenth-century vampire reports, the story’s literary sources, its original magazine publication and its long afterlife.

Study guide

Quotes from: Project Gutenberg text of In a Glass Darkly, volume 3 (London: Richard Bentley and Son, 1872) (eBook 37174).

### Carnacki, the Ghost-Finder

Page: `books/carnacki-the-ghost-finder/`. Published as: paperback, 211 pages, ISBN 9798172771903.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Documented textual emendations and restoration of British spelling
- [ ] 2. The copy-text is the Project Gutenberg transcription of the magazine versions.
- [ ] 3. British spellings are restored from a list printed in the edition; other American forms are left alone.
- [ ] 4. Other doubtful readings are left as printed and discussed in the notes.
- [ ] 5. Paragraphing, scene breaks and italics follow the copy-text.

Counts and what is included

- [ ] 6. William Hope Hodgson published six of these stories in magazines in 1910 and 1912, and this edition prints them in that order, from the magazine texts.
- [ ] 7. Six original stories, in magazine publication order
- [ ] 8. The Astor edition prints the original six and discusses the three later stories in its editorial matter.

Contents, notes and illustrations

- [ ] 9. Magazine text distinguished from the reordered 1913 collection
- [ ] 10. Story summaries, explanatory footnotes and contextual panels
- [ ] 11. Essays on psychical research, apparatus, invented vocabulary and later stories
- [ ] 12. This edition instead begins with ‘The Gateway of the Monster’ and ends with ‘The Thing Invisible’, restoring the sequence of first publication.
- [ ] 13. The stories have no authorial footnotes: the footnotes in this volume are editorial, and each story’s original magazine number is given with its title.
- [ ] 14. The supporting essays place the stories beside the activities of the Society for Psychical Research, founded in 1882, and earlier fictional investigators such as Le Fanu’s Hesselius, Flaxman Low and Blackwood’s John Silence.
- [ ] 15. The notes explain historical references, unusual vocabulary and practical details of the investigations.
- [ ] 16. The introductory material covers Hodgson’s life, a chronology, the making and reception of the stories and their later history.
- [ ] 17. A glossary and bibliography support further reading.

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

- [ ] 1. Complete text: Spelling, punctuation, capitalisation and dialect forms are preserved.
- [ ] 2. The story keeps Dickens’s spelling, punctuation, capitals and dialect.
- [ ] 3. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 4. Original explanatory notes throughout
- [ ] 5. Chapter summaries and historical context
- [ ] 6. Character, theme and critical commentary
- [ ] 7. Glossary, chronology and bibliography
- [ ] 8. Footnotes and the material after each quarter explain the Poor Law, political economy, poverty, needlework, the law on suicide and the arguments for reform.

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
- [ ] 4. This Astor edition prints the complete enlarged text of Common Sense dated 14 February 1776, with its Appendix and the Address to the People called Quakers, and all sixteen pieces of The American Crisis: the thirteen numbered papers, the Crisis Extraordinary and the two Supernumerary papers, following the war from the retreat of 1776 through independence and peace.

Contents, notes and illustrations

- [ ] 5. Section summaries and explanatory footnotes
- [ ] 6. Historical context, critical perspectives and glossary
- [ ] 7. Section summaries and explanatory footnotes accompany the texts, and new material covers Paine’s life, printing and piracy, the political and military context, contemporary rebuttals and later reception, with historical context, critical perspectives and a glossary.

Study guide

Quotes from: Common Sense, Project Gutenberg eBook 147, a transcription of the enlarged Bradford edition (Philadelphia, 14 February 1776); The American Crisis, from The Writings of Thomas Paine, vol. 1, ed. Moncure Daniel Conway (1894), Project Gutenberg eBook 3741.

### A Connecticut Yankee in King Arthur’s Court

Page: `books/a-connecticut-yankee-in-king-arthurs-court/`. Published as: paperback, 501 pages, ISBN 9798172148361.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Twain’s novel appeared in 1889, and this edition follows the first-edition text.
- [ ] 2. Complete 1889 first-edition text, including the framing narrative and final postscript
- [ ] 3. Original American spelling, dialect and newspaper misspellings retained
- [ ] 4. The novel follows the complete 1889 first-edition text.
- [ ] 5. The text is not rewritten into modern English.

Counts and what is included

- [ ] 6. Twain’s two authorial footnotes distinguished from the editorial note
- [ ] 7. This edition includes the Preface, ‘A Word of Explanation’, ‘The Stranger’s History’, ‘The Tale of the Lost Land’, all forty-four numbered chapters, and the concluding manuscript material and final postscript.
- [ ] 8. A single editorial footnote in Chapter XVI uses a dagger.

Contents, notes and illustrations

- [ ] 9. Chapter summaries and researched context
- [ ] 10. Publication history, character studies, critical perspectives and glossary
- [ ] 11. The Astor editorial material discusses those illustrations and their place in the book’s publication history.
- [ ] 12. This edition does not reproduce Beard’s original illustrations.
- [ ] 13. Changes concern presentation: the scene break in Chapter XV becomes a printed ornament, and the borrowed Malory chapter, newspaper passages and proclamations are displayed separately.
- [ ] 14. Twain’s own footnotes in Chapters XIX and XXII appear with asterisks.
- [ ] 15. The textual note sets out what is Twain’s and what the edition adds.
- [ ] 16. The supporting material identifies the Arthurian literature on which Twain drew, including Thomas Malory, and distinguishes borrowed passages from Hank’s narration.
- [ ] 17. Chapter summaries come with notes on the history behind particular references.
- [ ] 18. The introductory material includes a chronology, an account of the narrative framework, language and style, character studies, and a separate discussion of the book’s argument.
- [ ] 19. Later sections cover how the novel has been read since 1889, and there is a glossary and a bibliography.

Study guide

Quotes from: Project Gutenberg text of A Connecticut Yankee in King Arthur’s Court (eBook 86).

### Coriolanus

Page: `books/coriolanus/`. Published as: paperback, 187 pages, ISBN 9798246668016.

Text and translation

- [ ] 1. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. Astor Library edition / Complete text with summaries, notes, context and material for further study. *(page)*
- [ ] 4. This Astor edition contains the complete play with scene summaries, line numbers and notes, and sections on Plutarch, the patricians and plebeians, the language, the characters and the play in performance. *(page)*

Study guide

Quotes from: Globe/Moby text of Coriolanus.

- [ ] 5. 28 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### The Cricket on the Hearth

Page: `books/cricket-on-the-hearth/`. Published as: paperback, 147 pages, ISBN 9798275484595.

Text and translation

- [ ] 1. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*
- [ ] 2. The Astor Library edition presents the complete text with summaries, contextual notes and material on Dickens, publication, the Christmas-book tradition, Victorian work and marriage, language, themes, characters, key passages, criticism and teaching pathways. *(page)*
- [ ] 3. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 4. Astor Library edition / Complete text with summaries, notes, context and material for further study. *(page)*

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

- [ ] 1. Tolstoy’s short novel of 1886 goes back over Ivan Ilych’s correct, comfortable life and follows him through the illness that exposes it, in the translation by Louise and Aylmer Maude.
- [ ] 2. The complete Louise and Aylmer Maude translation
- [ ] 3. Here the Maudes’ translation appears complete, with chapter summaries and explanatory footnotes.

Contents, notes and illustrations

- [ ] 4. Chapter summaries and explanatory footnotes
- [ ] 5. Historical context on Russian law, medicine and social rank
- [ ] 6. Character studies, reception history and glossary
- [ ] 7. The supporting material covers Tolstoy, the judicial reforms of 1864, nineteenth-century medicine, the chronology of Ivan Ilych’s career, the story’s language, publication and critical reception, with character studies and a glossary.

Study guide

Quotes from: the Louise and Aylmer Maude translation, from an Internet Archive transcription checked against the Oxford printing of 1935.

- [ ] 8. The Maudes spell the name Ilych; the Astor edition’s title uses Ilyich. *(guide)*

### The Diary of a Nobody

Page: `books/the-diary-of-a-nobody/`. Published as: paperback, 192 pages, ISBN 9798173003317.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Original spelling, punctuation and emphatic italics retained
- [ ] 2. The Astor editorial material follows the differences between serial and book publication and the novel’s later reception.
- [ ] 3. This edition follows a public-domain transcription of an Arrowsmith book edition.
- [ ] 4. The text has not been modernised.
- [ ] 5. Historical spellings, punctuation and unusually frequent italics remain, as do Pooter’s misquotations, mistakes and mishearings.
- [ ] 6. They are part of the book as printed and have not been corrected.

Contents, notes and illustrations

- [ ] 7. Complete book text, including Pooter’s introduction and original chapter arguments
- [ ] 8. Editorial summaries and context after every chapter
- [ ] 9. Explanatory footnotes and glossary
- [ ] 10. Publication history and context on Holloway, the Victorian clerk, money and suburban life
- [ ] 11. It includes Mr Pooter’s introduction and the original chapter arguments, the short summaries printed beneath the chapter headings.
- [ ] 12. The textual note distinguishes the original book’s contents from the summaries and explanatory material added for this edition.
- [ ] 13. Weedon Grossmith’s twenty-six drawings for the 1892 volume are discussed in the introduction but not reproduced; the ornaments in this edition are modern.
- [ ] 14. The notes explain period references and vocabulary so that an expense, invitation or household decision can be understood in its immediate circumstances.
- [ ] 15. The commentary also attends to the difference between the position Pooter believes he holds and the responses he records from employers, tradespeople, friends and family.
- [ ] 16. Explanatory footnotes appear at the foot of the page.
- [ ] 17. The front matter includes biography, publication details, a textual note, chronology and material on the narrative framework, language and reception.
- [ ] 18. A glossary provides reference support for unfamiliar expressions.

Study guide

Quotes from: Project Gutenberg text of The Diary of a Nobody (eBook 1026).

### Dickens at Christmas

Page: `books/dickens-at-christmas/`. Published as: paperback, 460 pages, ISBN 9798276973210; hardback, 460 pages, ISBN 9798277060636.
Kept in: `scripts/format-release-data.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. Dickens wrote five Christmas books between 1843 and 1848, and four of them are here: A Christmas Carol, The Chimes, The Cricket on the Hearth and The Haunted Man.
- [ ] 3. Four books: Four of the five are printed here, complete.
- [ ] 4. Four complete and unabridged Dickens Christmas books

Contents, notes and illustrations

- [ ] 5. The fifth, The Battle of Life (1846), is the only one without a supernatural visitor, and it is not included.
- [ ] 6. Begins with Scrooge: A Christmas Carol, the first and best known, opens the volume.
- [ ] 7. An original introduction and individual book headnotes
- [ ] 8. Chapter summaries and historical context
- [ ] 9. Notes, glossary, chronology and further reading
- [ ] 10. The fifth book, The Battle of Life, is not included.
- [ ] 11. An introduction, and a headnote before each book, say when and how it first appeared.
- [ ] 12. Each book is then printed complete.
- [ ] 13. There are chapter summaries, footnotes and notes on the history behind each story.
- [ ] 14. The paperback’s headnotes, summaries and notes.

### Doctor Faustus

Page: `books/doctor-faustus/`. Published as: paperback, 92 pages, ISBN 9798292499053.
Kept in: `scripts/main-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, notes, textual history and material for further study.
- [ ] 3. The edition contains the complete play, summaries, explanatory notes, and material on its form, publication history and interpretation. *(page)*
- [ ] 4. This Astor Library edition presents the complete play with summaries and explanatory notes.
- [ ] 5. Whether Faustus can still be saved is a question on which critics and productions differ, and the notes set out the arguments on both sides.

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
- [ ] 6. Explanatory notes appear on the page, with attention to places where Sharp anglicises Ibsen’s Norwegian monetary figures or wording.

Counts and what is included

- [ ] 7. Line numbering throughout all three acts
- [ ] 8. The prose is numbered by printed line throughout all three acts.

Contents, notes and illustrations

- [ ] 9. Act-end summaries and contextual material
- [ ] 10. Norwegian law, Laura Kieler, publication, performance and critical history
- [ ] 11. The edition treats the printed play and its production history together, giving readers the chronology of its first appearance before following later performances.
- [ ] 12. The numbers belong to this edition and make it easy to refer to a passage.
- [ ] 13. The notes supply the original information alongside the translated text.
- [ ] 14. The edition also explains the alternative ending Ibsen supplied for German performance.
- [ ] 15. The notes on Doctor Rank explain the play’s medical language and what it suggested at the time, but they do not name a disease that Ibsen leaves unnamed.

Study guide

Quotes from: Standard Ebooks text of A Doll’s House, in R. Farquharson Sharp’s English translation.

### The Doves’ Nest and Other Stories

Page: `books/the-doves-nest-and-other-stories/`. Published as: paperback, 133 pages, ISBN 9798192491508.
Kept in: `scripts/format-release-data.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. Astor prints ten of its twenty-one pieces, the six finished stories and four that she left unfinished, and the notes say what state each one was in.
- [ ] 3. This edition has ten of them.
- [ ] 4. Ten selected stories and fragments from the 1923 collection
- [ ] 5. All six of the finished stories are here: ‘The Doll’s House’, ‘Honeymoon’, ‘A Cup of Tea’, ‘Taking the Veil’, ‘The Fly’ and ‘The Canary’.

Contents, notes and illustrations

- [ ] 6. Original explanatory notes and historical context
- [ ] 7. Biography, chronology and publication history
- [ ] 8. A glossary and documented sources
- [ ] 9. The edition says what state each piece was in when Mansfield left it, and how Murry put the book together.
- [ ] 10. The notes and the chronology deal with Wellington and Karori, domestic service, money, the First World War, the death of Mansfield’s brother Leslie Beauchamp, and the treatment of tuberculosis at the time.

### Dracula

Page: `books/dracula/`. Published as: paperback, 608 pages, ISBN 9798278771876; paperback, 343 pages, ISBN 9798180642783; hardback, 538 pages, ISBN 9798170018826.
Kept in: `scripts/book-formats.json`.

Text and translation

- [ ] 1. The introduced edition has the full 1897 text with a long opening essay. *(page)*
- [ ] 2. The black and red introduced edition pairs the full text with an original introduction. *(page)*
- [ ] 3. It includes an account of Stoker’s life and of earlier stories about vampires, introductions to the chief characters, close readings, a discussion of the novel’s form and its Victorian background, and a selected bibliography. *(page)*
- [ ] 4. The complete 1897 text of Bram Stoker’s Dracula, presented with original introductory material from Astor Library. *(page)*
- [ ] 5. The complete text with chapter summaries and commentary.

Contents, notes and illustrations

- [ ] 6. There are two Astor editions. *(page)*
- [ ] 7. The reader’s edition has study notes beside the complete novel. *(page)*
- [ ] 8. The dark green reader’s edition includes study notes. *(page)*
- [ ] 9. The reader’s edition has notes on every chapter. *(page)*
- [ ] 10. An original introduction to Bram Stoker’s life and literary world. *(page)*

Study guide

Quotes from: Standard Ebooks text of Dracula.

### Dubliners

Page: `books/dubliners/`. Published as: paperback, 329 pages, ISBN 9798161171820.
Kept in: `scripts/october-catalogue-data.json`.

Counts and what is included

- [ ] 1. All fifteen stories, from ‘The Sisters’ to ‘The Dead’, in the text of the first edition

Contents, notes and illustrations

- [ ] 2. A summary and a note on the historical background after each story
- [ ] 3. Explanatory footnotes
- [ ] 4. Notes on Dublin’s streets and institutions, the Church, politics, work, emigration and music
- [ ] 5. The history of the book’s publication, its reception and its adaptations

### The Duchess of Malfi

Page: `books/the-duchess-of-malfi/`. Published as: paperback, 177 pages, ISBN 9798292684725.
Kept in: `scripts/main-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, summaries, explanatory notes, and material on its form, publication history and interpretation. *(page)*
- [ ] 4. The complete play comes first in this edition, with scene summaries and explanatory notes.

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
- [ ] 8. Story summaries and explanatory footnotes accompany the texts, and new material covers the historical context and the psychical-research background, with a glossary, the publication history of the stories and their reception.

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

- [ ] 16. The first printings and the texts followed are stated from the edition’s own textual note, which is not in the repository.

### Edward III

Page: `books/edward-iii/`. Published as: paperback, 116 pages, ISBN 9798190098969.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. Complete play edited from the 1596 quarto
- [ ] 2. The complete text of the first quarto, in modernised spelling and punctuation.

Counts and what is included

- [ ] 3. Volume I: The first volume in the Astor Shakespeare Apocrypha sequence.

Contents, notes and illustrations

- [ ] 4. Scene summaries before every scene
- [ ] 5. Explanatory notes at the foot of each page
- [ ] 6. Introductions to authorship, sources and performance
- [ ] 7. Each scene opens with a short summary, and the notes are at the foot of the page.
- [ ] 8. The introductions discuss who may have written the play, the chronicles and the prose tale from which the story was taken, the play’s verse, the early text, and modern productions.

### Ethan Frome

Page: `books/ethan-frome/`. Published as: paperback, 156 pages, ISBN 9798278069935.
Kept in: `scripts/format-release-data.js`.

Text and translation

- [ ] 1. 1911: The edition follows the first Scribner book text.
- [ ] 2. The text is Scribner’s of 1911.
- [ ] 3. Its spelling and punctuation, and the phonetic spelling of Starkfield speech, are kept; only obvious misprints are corrected.

Contents, notes and illustrations

- [ ] 4. Original explanatory footnotes throughout
- [ ] 5. Chapter summaries and researched historical context
- [ ] 6. Essays on New England life, work, marriage and medicine
- [ ] 7. Glossary, chronology, sources and reception history
- [ ] 8. The notes and essays explain rural work and debt, the geography of the Berkshires, winter travel, patent medicines, medical care, marriage and divorce, and the novel’s adaptations and reception.

Study guide

Quotes from: Standard Ebooks text of Ethan Frome.

### Frankenstein; or, The Modern Prometheus

Page: `books/frankenstein/`. Published as: paperback, 379 pages, ISBN 9798271641909; paperback, 360 pages, ISBN 9798198589384; hardback, 379 pages, ISBN 9798170241118.

Text and translation

- [ ] 1. Astor publishes two editions: a commentary edition comparing the 1818 and 1831 texts, and the 1831 text with a new introduction. *(page)*
- [ ] 2. The introduced edition prints the 1831 text with a new essay. *(page)*
- [ ] 3. This edition prints Shelley’s 1831 text with a new introduction to the novel and its background. *(page)*
- [ ] 4. The introduced Astor edition presents Shelley’s 1831 text with introduction. *(page)*
- [ ] 5. *To find out:* Which text does the commentary edition print, 1818 or 1831? The page says only that it compares the two, and the author page (`authors/mary-shelley/`) says that Astor prints the text of 1831.

Contents, notes and illustrations

- [ ] 6. The commentary edition compares the 1818 and 1831 texts. *(page)*
- [ ] 7. The commentary edition has notes, essays and a glossary. *(page)*
- [ ] 8. The introduced edition has the text and an introduction. *(page)*
- [ ] 9. The commentary edition compares the text of 1818 with the revision of 1831. *(page)*
- [ ] 10. There is a commentary on each chapter, and there are essays on Shelley’s revisions, Romantic science, galvanism and the book’s reception. *(page)*
- [ ] 11. It also has a chronology, a glossary and a bibliography. *(page)*
- [ ] 12. The full Astor commentary edition compares the 1818 and 1831 texts. *(page)*

Study guide

Quotes from: Standard Ebooks text of Frankenstein, in Mary Shelley’s revised edition of 1831.

### Great Expectations

Page: `books/great-expectations/`. Published as: paperback, 747 pages, ISBN 9798252103594; paperback, 721 pages, ISBN 9798180955487.

Text and translation

- [ ] 1. A chronology, notes on Victorian life and close readings of key scenes give context when it is useful, with a glossary and bibliography for further work. *(page)*
- [ ] 2. The complete 1861 text of Charles Dickens’s Great Expectations, with new and original introductory material from Astor Library. *(page)*

Contents, notes and illustrations

- [ ] 3. The Study Edition adds chapter guides, contextual notes, selected quotations, critical viewpoints and model paragraphs for close reading and essay preparation. *(page)*

Study guide

Quotes from: Standard Ebooks text of Great Expectations.

### The Great Gatsby

Page: `books/the-great-gatsby/`. Published as: paperback, 229 pages, ISBN 9798192791202; hardback, 229 pages, ISBN 9798193678113.
Kept in: `scripts/format-release-data.js`, `scripts/edition-section-overrides.json`.

Text and translation

- [ ] 1. Fitzgerald published the novel in April 1925; this edition follows the first-edition text.
- [ ] 2. First-edition text: Spelling and punctuation are preserved, with only evident typographical errors corrected.
- [ ] 3. This edition follows the first printing, with notes and essays on what Fitzgerald’s first readers would have recognised.
- [ ] 4. Fitzgerald’s wording, spelling and punctuation follow the first edition.

Contents, notes and illustrations

- [ ] 5. Explanatory footnotes throughout
- [ ] 6. Chapter-by-chapter summaries and historical context
- [ ] 7. Original essays on New York and the 1920s
- [ ] 8. A Fitzgerald chronology and publication history
- [ ] 9. The notes explain period details; they do not replace them with modern equivalents.
- [ ] 10. Each chapter is followed by a recap and, separately, notes on its history.
- [ ] 11. The introduction covers the writing of the novel, its first reception and its revival.
- [ ] 12. Notes on the North Shore of Long Island, on Queens and on Manhattan as they were in 1922.
- [ ] 13. Notes on prices, brand names, advertisements, motor cars and Prohibition.

Study guide

Quotes from: Standard Ebooks text of The Great Gatsby.

### Gulliver’s Travels

Page: `books/gullivers-travels/`. Published as: paperback, 420 pages, ISBN 9798250891509.

Text and translation

- [ ] 1. The complete text comes with notes that respect the deadpan surface of Gulliver’s account. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 3. The edition sets the four voyages beside the travel books, politics and printing trade of Swift’s time. *(page)*

Study guide

Quotes from: Standard Ebooks text of Gulliver’s Travels.

### Hamlet

Page: `books/hamlet/`. Published as: paperback, 214 pages, ISBN 9798245718286.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete play, with scene introductions, notes, and essays on the early texts, revenge drama, imagery and performance. *(page)*

Study guide

Quotes from: Globe/Moby text of Hamlet.

- [ ] 3. 24 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### Hamlet (expanded scholarly edition)

Page: `books/hamlet-expanded-scholarly-edition/`. Published as: paperback, 276 pages, ISBN 9798190537956.
Kept in: `scripts/edition-update-data.js`, `scripts/book-depth-seasonal.json`, `scripts/edition-section-overrides.json`, `scripts/rebuild-edition-update.js`.

Text and translation

- [ ] 1. This larger Astor edition prints a conflated text with commentary on the same page, followed by long sections on the three texts, the criticism and four centuries of performance.
- [ ] 2. Conflated text: The edition principally follows Q2 while incorporating important Folio readings and passages.
- [ ] 3. Complete conflated modern-spelling text
- [ ] 4. The text follows the Second Quarto, with important passages added from the Folio.
- [ ] 5. The Astor text is based on the Second Quarto, and adds important passages from the Folio.

Contents, notes and illustrations

- [ ] 6. Expanded Scholarly Edition / Premium Astor scholarly edition
- [ ] 7. Scene summaries and line-numbered text
- [ ] 8. Same-page notes and full commentary
- [ ] 9. Critical essays, glossary and performance history
- [ ] 10. Line numbers restart in each scene, and summaries and footnotes deal with difficult language and staging on the page where they come up.
- [ ] 11. Extended essays cover Shakespeare, sources, Denmark, Elizabethan politics, ghosts and Purgatory, the Reformation, delay, Hamlet’s age, Claudius, Gertrude, Ophelia, language, criticism, theatre and cinema.

### The Haunted Man and the Ghost’s Bargain

Page: `books/the-haunted-man-and-the-ghosts-bargain/`. Published as: paperback, 145 pages, ISBN 9798275599626.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. The concluding stage-history essay follows Dickens’s permission for Pepper to use a scene from the book in the optical illusion later called Pepper’s Ghost.
- [ ] 2. Dickens’s spelling, capitals and paragraphing are kept; quotation marks and dashes are made consistent and obvious misprints corrected.
- [ ] 3. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 4. Original introduction and historical context
- [ ] 5. Chapter summaries and contextual annotations
- [ ] 6. Glossary, character guide and critical commentary
- [ ] 7. An essay on stage history and Pepper’s Ghost
- [ ] 8. The notes come outside the story, and unfamiliar words are gathered in a glossary.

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

Study guide

Quotes from: Youth: A Narrative, and Two Other Stories (Edinburgh and London: William Blackwood and Sons, 1902), Internet Archive scan; with Project Gutenberg eBook 526.

### Henry IV, Part 1

Page: `books/henry-iv-part-1/`. Published as: paperback, 140 pages, ISBN 9798241206978.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete play, with an introduction to each scene and notes on the chronicles, the early quartos and the actors who have played Hal, Hotspur and Falstaff. *(page)*
- [ ] 3. The edition contains the complete play with scene summaries and explanatory notes. *(page)*

Study guide

Quotes from: Globe/Moby text of Henry IV, Part 1.

- [ ] 4. The Astor edition counts prose lines as printed; other modern editions vary. *(guide)*
- [ ] 5. 23 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### Henry IV, Part 2

Page: `books/henry-iv-part-2/`. Published as: paperback, 151 pages, ISBN 9798241209634.

Text and translation

- [ ] 1. The complete play, with notes, a summary of each scene, and material on the 1600 quarto and the play’s history. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 3. The Astor edition divides Act 4 into three scenes where older editions have five: Gaultree is 4.1, Falstaff’s capture of Colevile 4.2, and the King’s last scene with the crown 4.3. *(guide)*
- [ ] 4. 23 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### Henry IV, Parts 1 and 2

Page: `books/henry-iv-parts-1-and-2/`. Published as: paperback, 284 pages, ISBN 9798247767282.
Kept in: `scripts/build-static.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. Both parts of Henry IV in one volume.
- [ ] 3. The edition contains both plays complete, with notes and a summary of each scene. *(page)*

### Henry V

Page: `books/henry-v/`. Published as: paperback, 149 pages, ISBN 9798246132883.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-history.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*
- [ ] 4. This Astor Library edition contains the complete play with scene summaries, line numbers and explanatory notes.
- [ ] 5. When the play was written and printed, what Shakespeare drew on, and how it has been staged.

Study guide

Quotes from: Globe/Moby text of Henry V.

- [ ] 6. 24 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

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
- [ ] 3. The introduction compares that version with the text in the Folio, and looks at what Shakespeare took from the chronicles of Edward Hall, Raphael Holinshed, Robert Fabyan and Richard Grafton. *(page)*
- [ ] 4. The notes to each scene explain who is on which side. *(page)*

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
- [ ] 3. This Astor Library edition contains all three plays complete, with scene summaries, line numbering and explanatory notes.

Contents, notes and illustrations

- [ ] 4. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 5. The introduction explains who claimed the throne and why, the order in which the plays were written, the early editions, and the evidence that other writers had a share in them.
- [ ] 6. When the play was written and printed, what Shakespeare drew on, and how it has been staged.

### Henry VIII

Page: `books/henry-viii/`. Published as: paperback, 170 pages, ISBN 9798248003419.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-history.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*
- [ ] 4. This Astor Library edition contains the complete play with scene summaries, line numbering and explanatory notes.
- [ ] 5. The introduction discusses how Shakespeare and John Fletcher divided the work, what they took from the chronicles, Katherine’s trial, the title All Is True, and the fire that destroyed the Globe.
- [ ] 6. When the play was written and printed, what Shakespeare drew on, and how it has been staged.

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
- [ ] 6. The complete 1902 novel is printed here, with chapter summaries and contextual notes and explanatory footnotes throughout, together with a history of the novel’s publication, reception and adaptations.

Study guide

Quotes from: The Hound of the Baskervilles (London: George Newnes, 1902), two Internet Archive scans of the first edition.

### The House on the Borderland

Page: `books/the-house-on-the-borderland/`. Published as: paperback, 239 pages, ISBN 9798172153532.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Complete novel based on the 1908 Chapman & Hall text
- [ ] 2. Hodgson’s punctuation, spelling and fictional editorial apparatus retained
- [ ] 3. The text follows the Project Gutenberg transcription of the 1908 edition.
- [ ] 4. One source note has no surviving marker in the transcription used for this edition.
- [ ] 5. Its wording is preserved in the textual note, and the numbering of the remaining notes is left unchanged.

Counts and what is included

- [ ] 6. The volume includes the Author’s Introduction, all twenty-seven numbered chapters, the intervening ‘Fragments’ and the closing poem ‘Grief’.
- [ ] 7. The seventeen numbered notes in the source belong to the fictional editor who claims to prepare the manuscript for publication.
- [ ] 8. Two dedicated context essays examine the landscape around Ardrahan and the astronomy of the later chapters.

Contents, notes and illustrations

- [ ] 9. Chapter summaries and contextual material
- [ ] 10. Context essays on Ardrahan’s landscape and the astronomy of the later chapters
- [ ] 11. Chronology, character studies, critical perspectives, reception history and glossary
- [ ] 12. The edition examines surviving correspondence about the composition of Hodgson’s novels.
- [ ] 13. Typographical repairs address broken spacing, quotation marks and the dateline of the introduction.
- [ ] 14. They are part of Hodgson’s fiction, not explanatory footnotes newly written by Astor.
- [ ] 15. Historical context, character studies, key passages and an account of the narrative framework accompany the text.
- [ ] 16. A glossary explains unfamiliar words and usages.
- [ ] 17. The reception history follows the novel beyond its original publication, including its reappearance in Arkham House’s 1946 collection of Hodgson’s four novels.
- [ ] 18. A chronology, a section on sources and influences, and a bibliography place it within Hodgson’s career.

Study guide

Quotes from: Project Gutenberg text of The House on the Borderland (eBook 10002).

### The Iliad

Page: `books/the-iliad/`. Published as: paperback, 468 pages, ISBN 9798251370485; hardback, 468 pages, ISBN 9798194474769.
Kept in: `scripts/edition-update-data.js`, `scripts/book-depth-a.json`, `scripts/book-formats.json`, `scripts/edition-section-overrides.json`.

Text and translation

- [ ] 1. Astor uses Samuel Butler’s prose translation of 1898.
- [ ] 2. 1898: Samuel Butler published the complete prose translation used here.
- [ ] 3. Samuel Butler’s complete 1898 prose translation
- [ ] 4. The poem from the quarrel with Agamemnon to the funeral of Hector, in the prose translation that Samuel Butler published in 1898.
- [ ] 5. Butler uses the Roman names for the gods, and readers who know another translation may not recognise them at first.

Counts and what is included

- [ ] 6. Twenty-four books: The poem’s inherited division is retained throughout the edition.
- [ ] 7. Summaries and context boxes for all twenty-four books

Contents, notes and illustrations

- [ ] 8. Footnotes on vocabulary, names and Homeric terms
- [ ] 9. Critical essays, character studies and thematic analysis
- [ ] 10. Glossary, bibliography and teaching pathways
- [ ] 11. The notes explain unfamiliar words, the society and religion of the poem and the terms used for weapons and fighting.
- [ ] 12. Each book of the poem has a summary and a note on its context.
- [ ] 13. Longer essays introduce Homer, Samuel Butler’s translation, oral poetry, the Homeric question, the history that may lie behind Troy, and how the poem came down to us.
- [ ] 14. Character studies and critical essays follow honour, glory, death, fate, the gods, the speeches, the similes and the fighting, and what later readers have made of Achilles, Hector, Priam and the war.
- [ ] 15. The same text and notes as the paperback.

Study guide

Quotes from: Samuel Butler’s prose translation of the Iliad (1898), Project Gutenberg eBook 2199.

- [ ] 16. Unlike the Astor Odyssey, the Astor Iliad keeps Butler’s Roman names and explains them in its notes. *(guide)*

### The Importance of Being Earnest

Page: `books/the-importance-of-being-earnest/`. Published as: paperback, 120 pages, ISBN 9798170375905.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Wilde’s play opened at the St James’s Theatre on 14 February 1895, and this edition follows the first book edition of 1899.
- [ ] 2. The edition follows the first book text published in 1899, the three-act version corrected by Wilde for publication.

Counts and what is included

- [ ] 3. Character studies in the Astor material follow these roles through the three acts.

Contents, notes and illustrations

- [ ] 4. Complete three-act 1899 first book text, corrected by Wilde
- [ ] 5. Explanatory footnotes
- [ ] 6. Act summaries and historical context
- [ ] 7. Composition, publication and performance history
- [ ] 8. Character studies and critical perspectives
- [ ] 9. The notes explain how the versions differ.
- [ ] 10. The printed play retains Wilde’s subtitle, A Trivial Comedy for Serious People.
- [ ] 11. Footnotes explain language and references, and act summaries keep track of the misunderstandings.
- [ ] 12. The notes explain the places, institutions, customs and terms that a first audience could have recognised more readily than a reader today.
- [ ] 13. The Astor introduction places Earnest within that career and documents its composition, revision, first production and later reception.
- [ ] 14. The critical essays offer more than one account of its humour and its social argument.

Study guide

Quotes from: Standard Ebooks text of The Importance of Being Earnest.

### Jane Eyre

Page: `books/jane-eyre/`. Published as: paperback, 654 pages, ISBN 9798252581101.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. Complete text: The Astor edition is unabridged and does not modernise Brontë’s spelling or characteristic punctuation.
- [ ] 2. Brontë’s chapter divisions, paragraphing, spelling and punctuation are kept.
- [ ] 3. The edition also covers the Bell pseudonyms, the novel’s sources, the main critical readings, its reception, and the later lives of Jane, Rochester, Bertha Mason, St John Rivers and Helen Burns in other books.
- [ ] 4. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 5. Added documents: Brontë’s Preface to the second edition and Note to the third are included.
- [ ] 6. Original introduction and critical essays
- [ ] 7. Chapter summaries and historical context boxes
- [ ] 8. Character studies, themes and key-passage analysis
- [ ] 9. Chronology, glossary, bibliography and reception history
- [ ] 10. The historical notes come in boxes after each chapter, and there are no footnotes on the pages of the novel.

Study guide

Quotes from: Standard Ebooks text of Jane Eyre.

### Julius Caesar

Page: `books/julius-caesar/`. Published as: paperback, 153 pages, ISBN 9798271640186.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Complete play
- [ ] 3. Scene recaps and contextual notes
- [ ] 4. Key quotations and themes
- [ ] 5. Critical commentary for reading and study
- [ ] 6. The edition’s commentary discusses the quarrel and what it shows about their friendship.
- [ ] 7. Each scene has a short summary, and the notes explain Roman names, offices and customs.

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
- [ ] 4. This Astor Library edition contains the complete play with scene summaries, line numbers and explanatory notes.
- [ ] 5. When the play was written and printed, what Shakespeare drew on, and how it has been staged.

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 6. Other modern editions vary from the Astor numbering by a line or two. *(guide)*
- [ ] 7. 24 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### King Lear

Page: `books/king-lear/`. Published as: paperback, 196 pages, ISBN 9798290311531.

Text and translation

- [ ] 1. The complete play is accompanied by scene introductions and notes that mark the main differences between the quarto and the Folio. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. Further essays discuss the storm, the two families and the play’s performance history, including the version with a happy ending. *(page)*
- [ ] 4. The edition contains the complete play with notes. *(page)*

Study guide

Quotes from: Globe/Moby text of King Lear.

- [ ] 5. The Astor edition prints a conflated text. *(guide)*
- [ ] 6. 22 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### King Lear (expanded scholarly edition)

Page: `books/king-lear-expanded-scholarly-edition/`. Published as: paperback, 265 pages, ISBN 9798190531473.
Kept in: `scripts/edition-update-data.js`, `scripts/book-depth-seasonal.json`, `scripts/rebuild-edition-update.js`.

Text and translation

- [ ] 1. This larger edition prints a conflated text with full commentary and explains the differences, with chapters on the double plot, the politics of the time and the play on stage.
- [ ] 2. Complete modern-spelling conflated text
- [ ] 3. The complete text in modern spelling, with line numbers by scene, summaries and notes on the page.

Counts and what is included

- [ ] 4. This edition prints a conflated text, as most editions have done since the eighteenth century, and marks the passages that are found in only one of the two.
- [ ] 5. Forty key passages sit within essays on a divided Britain, revision, Lear, Edmund, Edgar, the Fool, the three daughters, madness, blindness, social justice, dramatic form, criticism and performance.

Contents, notes and illustrations

- [ ] 6. Expanded Scholarly Edition / Premium Astor scholarly edition
- [ ] 7. Scene summaries and line-numbered text
- [ ] 8. Same-page notes and full commentary
- [ ] 9. Critical essays, glossary and performance history
- [ ] 10. The essays discuss his blinding, and what characters say about the justice of the gods.
- [ ] 11. The scene is discussed in the edition’s sections on blindness, language and performance.

### Locrine

Page: `books/locrine/`. Published as: paperback, 130 pages, ISBN 9798190332360.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. Complete modern-spelling text of the 1595 quarto
- [ ] 2. The complete play appears in modern spelling with line numbers, summaries and same-page commentary.

Counts and what is included

- [ ] 3. Volume III: The third Astor Shakespeare Apocrypha volume.

Contents, notes and illustrations

- [ ] 4. Scene summaries and line-numbered text
- [ ] 5. Same-page explanatory notes
- [ ] 6. Introductions to authorship, sources and performance
- [ ] 7. The introduction explains why the play was once thought to be Shakespeare’s, and why it is not now.

### The London Prodigal

Page: `books/the-london-prodigal/`. Published as: paperback, 112 pages, ISBN 9798190176391.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. The complete text of the 1605 quarto
- [ ] 2. The complete 1605 text is modernised, with summaries, line numbers and explanatory notes on the page.

Counts and what is included

- [ ] 3. Volume VI: The sixth Astor Shakespeare Apocrypha volume.

Contents, notes and illustrations

- [ ] 4. Scene summaries and line-numbered text
- [ ] 5. Explanatory notes on the relevant page
- [ ] 6. Introductions to authorship, context and performance
- [ ] 7. The introduction discusses who wrote the play, and whether Shakespeare’s company acted it.

### Love’s Labour’s Lost

Page: `books/loves-labours-lost/`. Published as: paperback, 138 pages, ISBN 9798247190998.
Kept in: `scripts/shakespeare-additions-history.js`, `scripts/rebuild-shakespeare-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*
- [ ] 4. This Astor Library edition contains the complete play with scene summaries, line numbers and explanatory notes.
- [ ] 5. The notes explain the puns and the Latin.
- [ ] 6. There is also material on the edition of 1598, the French names in the play, the unusual ending and the two songs.
- [ ] 7. When the play was written and printed, what Shakespeare drew on, and how it has been staged.

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 8. 24 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### Lyrical Ballads

Page: `books/lyrical-ballads/`. Published as: paperback, 212 pages, ISBN 9798192535134.
Kept in: `scripts/format-release-data.js`, `scripts/book-depth-a.json`.

Text and translation

- [ ] 1. Original Rime: Coleridge’s 1798 spelling of the Ancyent Marinere is preserved.
- [ ] 2. The Astor selection prints the 1798 and 1800 texts, and is not a collected edition of either poet.

Counts and what is included

- [ ] 3. This edition prints thirty-six poems from the 1798 and 1800 editions as they first appeared, including Coleridge’s original spelling of the Mariner.
- [ ] 4. Thirty-six poems: The Astor edition draws from the 1798 and 1800 contents.
- [ ] 5. Thirty-six poems selected from the 1798 and 1800 editions
- [ ] 6. This is a selection of thirty-six poems, and the introduction says so.

Contents, notes and illustrations

- [ ] 7. Selected edition: The volume does not claim to reproduce the complete contents of both early editions.
- [ ] 8. Original explanatory notes and poem summaries
- [ ] 9. Historical, biographical and publication context
- [ ] 10. Chronology, glossary and documented sources
- [ ] 11. Original notes and summaries trace unfamiliar words, people, books, landscapes and events, while supporting essays explain the collaboration, publication, reception and later history of the poems.
- [ ] 12. Poems by Coleridge and Wordsworth are printed together, as they were in the original volumes.

Study guide

Quotes from: Project Gutenberg text of Lyrical Ballads, With a Few Other Poems (eBook 9622).

- [ ] 13. The Astor edition also prints poems added in 1800; the quotations here are all from the 1798 texts. *(guide)*
- [ ] 14. In ‘Tintern Abbey’ the Astor edition counts each divided half-line as a line of its own, so from line 24 its numbers run one to three ahead of the usual count. *(guide)*
- [ ] 15. Twenty-three poems in 1798, opening with ‘The Rime of the Ancyent Marinere’ and closing with ‘Tintern Abbey’; the Astor edition adds poems from the 1800 volume *(guide)*
- [ ] 16. 19 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### M. R. James: Collected Ghost Stories

Page: `books/m-r-james-collected-ghost-stories/`. Published as: paperback, 590 pages, ISBN 9798170644032.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. The edition preserves James’s spelling, punctuation and foreign-language forms.
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 3. All thirty-three that he finished are here, from the four original volumes, the 1931 collection and three later stories, with seven pieces James wrote about the ghost story itself.
- [ ] 4. 33 completed ghost stories
- [ ] 5. Seven writings by James on ghost-story composition
- [ ] 6. The volume gathers thirty-three completed ghost stories.
- [ ] 7. Twenty-six come from James’s four original collections: Ghost Stories of an Antiquary, More Ghost Stories, A Thin Ghost and Others, and A Warning to the Curious and Other Ghost Stories.
- [ ] 8. Four further completed stories were added to the collected edition of 1931.
- [ ] 9. The remaining three are ‘The Experiment’, ‘The Malice of Inanimate Objects’ and ‘A Vignette’, published after the 1931 collection.

Contents, notes and illustrations

- [ ] 10. Story summaries and researched context
- [ ] 11. Publication histories and first-appearance details
- [ ] 12. Biography, chronology, glossary and essays on sources and afterlives
- [ ] 13. The Astor contents therefore extend beyond a simple reprint of that collected volume.
- [ ] 14. The publication histories give the date each story first appeared, which is often years before the collection.
- [ ] 15. The Astor biographical and historical material explains James’s working knowledge of such things, while distinguishing documentary sources from claims that a particular event directly caused a fictional episode.
- [ ] 16. Story summaries record what happens, and context notes explain details that are otherwise hard to place.
- [ ] 17. There is also a glossary and a chronology.
- [ ] 18. The supporting essays discuss antiquarian sources, actual locations, illustrations, Christmas readings and the history of reception.
- [ ] 19. The edition gives readers the fiction and the author’s commentary together so those differences can be examined directly.
- [ ] 20. The Astor material records publication and adaptation history while keeping the original stories central.

Study guide

Quotes from: Project Gutenberg text of Ghost Stories of an Antiquary (eBook 8486).

- [ ] 21. Quotations are taken from it, so they come from the eight earliest stories; the Astor edition prints thirty-three. *(guide)*

### Macbeth

Page: `books/macbeth/`. Published as: paperback, 156 pages, ISBN 9798249139070.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete play with short scene introductions, explanatory notes and essays on Holinshed’s Chronicles, Jacobean politics, performance and succession. *(page)*
- [ ] 3. The edition contains the complete play with scene summaries, line numbers and explanatory notes on language and imagery. *(page)*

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

### The Man Who Was Thursday

Page: `books/the-man-who-was-thursday/`. Published as: paperback, 257 pages, ISBN 9798250734790.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete novel, with notes on Edwardian politics, narrative structure, language, character and interpretation. *(page)*
- [ ] 3. The notes explain the Edwardian politics and the references, and do not try to settle what Sunday means. *(page)*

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
- [ ] 4. This Astor Library edition contains the complete play with scene summaries, line numbers and explanatory notes.
- [ ] 5. When the play was written and printed, what Shakespeare drew on, and how it has been staged.

Study guide

Quotes from: Globe/Moby text of Measure for Measure.

- [ ] 6. 27 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### The Merchant of Venice

Page: `books/the-merchant-of-venice/`. Published as: paperback, 147 pages, ISBN 9798246002957.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-late-comedies.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*
- [ ] 4. This Astor Library Edition presents the complete play with scene summaries, line numbering and explanatory notes.
- [ ] 5. When the play was written and printed, what Shakespeare drew on, and how it has been staged.

Study guide

Quotes from: Globe/Moby text of The Merchant of Venice.

- [ ] 6. The Astor edition counts the prose by its printed lines; other modern editions vary. *(guide)*
- [ ] 7. 22 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### The Merry Wives of Windsor

Page: `books/merry-wives-of-windsor/`. Published as: paperback, 126 pages, ISBN 9798246420294.

Text and translation

- [ ] 1. The complete play with scene introductions, explanatory notes, and accounts of the quarto and Folio texts and of the play in performance. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. The edition contains the complete play with scene introductions and explanatory notes. *(page)*

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 4. 18 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### The Metamorphosis

Page: `books/the-metamorphosis/`. Published as: paperback, 100 pages, ISBN 9798278613619.
Kept in: `scripts/format-release-data.js`.

Text and translation

- [ ] 1. Astor uses Ian Johnston’s translation, which calls the creature a ‘monstrous verminous bug’.
- [ ] 2. Ian Johnston: Johnston made his translation for students, and released it into the public domain in January 1999.
- [ ] 3. Another essay describes how translators have dealt with ungeheueres Ungeziefer, the two words that he used for Gregor’s new body.

Counts and what is included

- [ ] 4. Sixteen corrections: Sixteen misprints in the translation have been corrected after comparison with Kafka’s German.

Contents, notes and illustrations

- [ ] 5. Original explanatory footnotes throughout
- [ ] 6. Historical and biographical context
- [ ] 7. Essays on work, family, Prague and social insurance
- [ ] 8. Glossary, chronology and translation history
- [ ] 9. The notes explain Gregor’s position in the firm and that of the Prokurist, or chief clerk, Austro-Hungarian money, domestic servants, compulsory sickness insurance, trains and trams, and the German words behind some of Johnston’s English.
- [ ] 10. The essays deal with German-speaking Prague, office work, the Samsa household, illness and disability, and the publication of the story.

### Michael Robartes and the Dancer

Page: `books/michael-robartes-and-the-dancer/`. Published as: paperback, 85 pages, ISBN 9798192786833.
Kept in: `scripts/format-release-data.js`, `scripts/book-depth-a.json`.

Text and translation

- [ ] 1. This edition follows the Cuala text and puts the changes Yeats made later in the notes.
- [ ] 2. Original readings: The poems are printed as they stood in 1921, before Yeats revised some of them.
- [ ] 3. A table of first-edition and later readings
- [ ] 4. The lines are numbered, and each poem has a summary and explanatory notes.

Counts and what is included

- [ ] 5. Fifteen poems by Yeats, printed by the Cuala Press, which his sisters ran, in a small edition dated 1920.
- [ ] 6. Fifteen poems: Among them are ‘Easter, 1916’, ‘The Second Coming’ and ‘A Prayer for My Daughter’.
- [ ] 7. This edition follows that text, in its original spelling and punctuation, and includes Yeats’s own Preface and two Notes.

Contents, notes and illustrations

- [ ] 8. Original explanatory notes throughout
- [ ] 9. Poem summaries and historical context
- [ ] 10. Chronology, recurring terms and further reading
- [ ] 11. ‘The Second Coming’ is printed as it was in 1921, with ‘a waste of desert sand’ where later editions have ‘somewhere in sands of the desert’.
- [ ] 12. The historical material covers the Easter Rising and Irish politics, Yeats’s marriage and the automatic writing, the figure of Michael Robartes, A Vision, Ballylee and the making of the collection.
- [ ] 13. The Preface and notes are his own, and are kept apart from those written for the Astor edition.

### A Midsummer Night’s Dream

Page: `books/a-midsummer-nights-dream/`. Published as: paperback, 116 pages, ISBN 9798247511922.

Text and translation

- [ ] 1. The text of the play comes first, with scene introductions and notes. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. The complete play, with scene introductions and notes, and essays on its sources, its fairies and its history on stage. *(page)*

Study guide

Quotes from: Globe/Moby text of A Midsummer Night’s Dream.

- [ ] 4. 25 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### A Midsummer Night’s Dream (expanded scholarly edition)

Page: `books/a-midsummer-nights-dream-expanded-scholarly-edition/`. Published as: paperback, 190 pages, ISBN 9798190527599.
Kept in: `scripts/edition-update-data.js`, `scripts/book-depth-seasonal.json`, `scripts/rebuild-edition-update.js`.

Text and translation

- [ ] 1. 1600 first quarto: The edition principally follows the authoritative first quarto and records second-quarto evidence.
- [ ] 2. Complete modern-spelling text of the play
- [ ] 3. The complete text in modern spelling, with scene summaries, line numbers by scene and footnotes.
- [ ] 4. The Astor text is based on it.
- [ ] 5. The Astor edition follows the quarto, and keeps Philostrate.

Contents, notes and illustrations

- [ ] 6. The larger of Astor’s two editions of the play.
- [ ] 7. The commentary runs on the same page as the play, and the introduction covers the 1600 Quarto and the 1623 Folio, Elizabethan fairy lore, marriage law, the mechanicals, and the play on stage and screen.
- [ ] 8. Expanded Scholarly Edition / Premium Astor scholarly edition
- [ ] 9. Philostrate retained: In the final act Philostrate keeps his lines; the Folio gives them to Egeus.
- [ ] 10. Scene summaries and line-numbered text
- [ ] 11. Same-page explanatory notes and commentary
- [ ] 12. Critical essays, key passages and performance history
- [ ] 13. Differences between the Quarto and the Folio are recorded in the notes, not in the text.

### Moby-Dick

Page: `books/moby-dick/`. Published as: paperback, 744 pages, ISBN 9798251832303; paperback, 494 pages, ISBN 9798199609388; hardback, 536 pages, ISBN 9798172125966.
Kept in: `scripts/book-formats.json`.

Text and translation

- [ ] 1. The complete text with commentary.
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. The commentary edition follows the complete text chapter by chapter. *(page)*
- [ ] 4. The introduced edition opens with a longer introduction on Melville, the Essex, whaling culture and the two 1851 editions. *(page)*
- [ ] 5. The patterned cover is the commentary edition. *(page)*
- [ ] 6. The blue whale-tail cover belongs to the introduced edition. *(page)*
- [ ] 7. The commentary edition prints the complete novel with commentary chapter by chapter. *(page)*
- [ ] 8. Notes explain the biblical, Shakespearean and classical allusions. *(page)*
- [ ] 9. A glossary and a bibliography are included. *(page)*
- [ ] 10. The complete novel without commentary on the page. *(page)*
- [ ] 11. The introduction covers Herman Melville, the Essex disaster, nineteenth-century whaling, the editions of 1851 and Ahab’s later reputation. *(page)*

Study guide

Quotes from: Standard Ebooks text of Moby-Dick.

### The Moonstone

Page: `books/the-moonstone/`. Published as: paperback, 688 pages, ISBN 9798194276516; hardback, 500 pages, ISBN 9798170392896.
Kept in: `scripts/format-release-data.js`, `scripts/book-formats.json`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Text preserved: Collins’s text is retained while unfamiliar references are annotated.
- [ ] 3. A real history: The edition examines the history behind the diamond at the centre of the novel.
- [ ] 4. Explanatory footnotes throughout
- [ ] 5. Historical context and original essays
- [ ] 6. Publication history and reception
- [ ] 7. A glossary of Victorian terms and references
- [ ] 8. Footnotes and a glossary explain terms and references.
- [ ] 9. The complete novel with chapter summaries and notes.

Study guide

Quotes from: Standard Ebooks text of The Moonstone.

### Mrs Dalloway

Page: `books/mrs-dalloway/`. Published as: paperback, 273 pages, ISBN 9798252594835.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. The edition explains historical and literary references, and keeps Woolf’s punctuation.
- [ ] 2. The reading text follows the first American setting of 1925 as preserved in a later Harcourt impression, with the erroneous Richard corrected to Peter near the close.

Counts and what is included

- [ ] 3. Sixteen parts: The Astor edition adds four clearly marked reading divisions within Woolf’s exceptionally long ninth section.
- [ ] 4. The text is divided into sixteen numbered parts as places to stop.

Contents, notes and illustrations

- [ ] 5. Original introduction and contextual essays
- [ ] 6. Explanatory footnotes throughout the novel
- [ ] 7. Restored section breaks and guided reading parts
- [ ] 8. Character, passage and critical commentary

Study guide

Quotes from: Standard Ebooks text of Mrs Dalloway.

### Much Ado About Nothing

Page: `books/much-ado-about-nothing/`. Published as: paperback, 134 pages, ISBN 9798245753027.

Text and translation

- [ ] 1. This edition contains the complete text with an introduction to each scene, and sections on the sources, the early texts and the play in performance. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. The complete play, with scene introductions and notes on the early texts, the sources and the performance history. *(page)*

Study guide

Quotes from: Globe/Moby text of Much Ado About Nothing.

- [ ] 4. The Astor edition counts the prose by its printed lines; other modern editions vary. *(guide)*
- [ ] 5. 21 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### Narrative of the Life of Frederick Douglass

Page: `books/narrative-of-the-life-of-frederick-douglass/`. Published as: paperback, 167 pages, ISBN 9798250072465.

Text and translation

- [ ] 1. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*
- [ ] 2. This Astor Library edition gives the complete text of 1845, with William Lloyd Garrison’s preface, Wendell Phillips’s letter and Douglass’s appendix. *(page)*

Contents, notes and illustrations

- [ ] 3. Astor Library edition / Complete text with summaries, notes, context and material for further study. *(page)*
- [ ] 4. It includes chapter summaries, notes, and sections on the publication of the book, on slave narratives, and on literacy, resistance and religion. *(page)*
- [ ] 5. There are also key passages and suggestions for teaching. *(page)*

Study guide

Quotes from: Standard Ebooks text of Narrative of the Life of Frederick Douglass, an American Slave.

### Notes from Underground

Page: `books/notes-from-underground/`. Published as: paperback, 208 pages, ISBN 9798173830197.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. Dostoevsky’s short novel of 1864, in Constance Garnett’s translation.
- [ ] 2. The complete Constance Garnett translation
- [ ] 3. Garnett’s translation keeps the book’s frame: Dostoevsky’s footnote, the lines from Nekrasov at the head of the second part, and the editor’s note at the end, which says that the paradoxalist could not stop writing but that we may stop here.
- [ ] 4. Garnett’s complete translation comes with chapter summaries and explanatory footnotes.

Contents, notes and illustrations

- [ ] 5. Chapter summaries and explanatory footnotes
- [ ] 6. Historical and philosophical context
- [ ] 7. Critical perspectives, glossary and publication history
- [ ] 8. The supporting material covers Chernyshevsky and rational egoism, the Crystal Palace, Russian society in the 1860s, the passage the censor removed, the book’s language, reception and later influence, with critical perspectives, a glossary and a publication history.

Study guide

Quotes from: Project Gutenberg text of White Nights and Other Stories, translated by Constance Garnett (eBook 36034).

### The Odyssey

Page: `books/the-odyssey/`. Published as: paperback, 456 pages, ISBN 9798251287639; hardback, 456 pages, ISBN 9798194429707.
Kept in: `scripts/book-formats.json`.

Text and translation

- [ ] 1. Astor prints Samuel Butler’s prose translation of 1900, with the Greek names restored where Butler used Latin ones. *(page)*
- [ ] 2. Astor Library edition / Complete Samuel Butler translation with summaries, explanatory notes, historical context and study material. *(page)*
- [ ] 3. Samuel Butler: This edition uses Butler’s complete prose translation with familiar Greek names throughout. *(page)*
- [ ] 4. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*
- [ ] 5. The Astor edition prints the whole of Samuel Butler’s prose translation, with the familiar Greek names. *(page)*
- [ ] 6. The paperback’s translation, summaries and notes.

Contents, notes and illustrations

- [ ] 7. There is a summary of each book, with explanatory notes, and further material on Homeric society, oral poetry, mythology, hospitality, the principal characters, key passages, critics and teaching. *(page)*

Study guide

Quotes from: Samuel Butler’s prose translation of the Odyssey (1900), Project Gutenberg eBook 1727.

- [ ] 8. The Astor edition prints the same translation with the familiar Greek names restored, so a quotation here that says Ulysses will say Odysseus there. *(guide)*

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

- [ ] 1. Spelling, punctuation and capitals are modernised.
- [ ] 2. The text is modernised and has footnotes and a summary of each part.

Contents, notes and illustrations

- [ ] 3. First-edition basis: Behn’s words are kept.
- [ ] 4. Evidence tested: The essays examine the evidence that Behn had been to Surinam.
- [ ] 5. Original explanatory notes throughout
- [ ] 6. Story summaries and historical context
- [ ] 7. Essays on Surinam, slavery and Coramantien
- [ ] 8. Chronology, glossary and documented sources
- [ ] 9. There are also a chronology, a glossary and a list of sources.
- [ ] 10. The essays deal with Behn’s visit to Surinam, the real colonists named in the book, Willoughbyland, the slave trade in the seventeenth century, Coramantien, and the later history of the story on the stage and in print.
- [ ] 11. The notes describe the English fort in West Africa and the English colony in South America.

### Othello (expanded scholarly edition)

Page: `books/othello-expanded-scholarly-edition/`. Published as: paperback, 250 pages, ISBN 9798190389111.
Kept in: `scripts/edition-update-data.js`, `scripts/rebuild-edition-update.js`.

Text and translation

- [ ] 1. 1623 Folio: The expanded introduction explains variant language, cuts and additions.
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. The larger Astor Othello.
- [ ] 4. The commentary sits on the same page as the text, and the introduction covers the Quarto and Folio, Venice and Cyprus, race in Shakespeare’s London, the play’s double time scheme and its stage history.
- [ ] 5. Expanded Scholarly Edition / Premium Astor scholarly edition
- [ ] 6. Extended critical introduction
- [ ] 7. Scene summaries and line-numbered text
- [ ] 8. Same-page notes and full commentary
- [ ] 9. Glossary, criticism and performance history
- [ ] 10. Each scene begins with a summary, and line numbers restart in each scene.
- [ ] 11. The notes on the page give the plain meaning first, then any textual or critical question.
- [ ] 12. The extended introduction covers source, Quarto and Folio, Venice, Cyprus, Ottoman conflict, race and blackness, Iago’s motives, Desdemona, Emilia, Bianca, imagery, double time, key passages, criticism and stage and screen history.

### Othello

Page: `books/othello/`. Published as: paperback, 190 pages, ISBN 9798184421674.

Counts and what is included

- [ ] 1. The complete play, based on the 1622 Quarto and 1623 First Folio, with explanatory notes and information about significant textual variants. *(page)*
- [ ] 2. The edition contains the complete play, based on the 1622 Quarto and 1623 First Folio, with notes on significant textual differences. *(page)*

Contents, notes and illustrations

- [ ] 3. It also includes scene introductions, explanatory notes and material on Cinthio, early publication, performance and adaptation. *(page)*
- [ ] 4. The notes in the Astor edition point out the most important differences. *(page)*

Study guide

Quotes from: Globe/Moby text of Othello.

- [ ] 5. The Astor edition prints a conflated text. *(guide)*
- [ ] 6. 23 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### The Overcoat

Page: `books/the-overcoat/`. Published as: paperback, 88 pages, ISBN 9798175022408.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. Gogol’s story of 1842 is given here in Claud Field’s translation.
- [ ] 2. The complete Claud Field translation
- [ ] 3. The translation is Claud Field’s, from The Mantle and Other Stories, published in London by T. Werner Laurie in 1916 with Prosper Mérimée’s essay on Gogol as a preface.

Counts and what is included

- [ ] 4. 49 explanatory footnotes
- [ ] 5. Five Story So Far and Context sections
- [ ] 6. This Astor edition prints Field’s translation complete, with 49 explanatory footnotes and five Story So Far and Context sections.
- [ ] 7. The volume also includes critical perspectives, a glossary and teaching pathways.

Contents, notes and illustrations

- [ ] 8. Historical context, critical perspectives, glossary and teaching pathways
- [ ] 9. Further material covers St Petersburg, the Table of Ranks, money and clothing, Gogol’s narrative style, the story’s sources, and its reception, translations and adaptations.

Study guide

Quotes from: Project Gutenberg text of The Mantle and Other Stories, translated by Claud Field (eBook 36238).

- [ ] 10. Field’s translation of 1916, which the Astor edition prints under the title The Overcoat. *(guide)*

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

- [ ] 1. This Astor Library edition prints the complete poem, with a summary of each book and explanatory notes.
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. Astor Library edition / Complete poem with book summaries, notes, historical context and material for further study.
- [ ] 4. The edition contains the complete poem, summaries, explanatory notes, and material on its form, publication history and interpretation. *(page)*
- [ ] 5. The notes explain Milton’s long sentences and his references, and discuss how Satan’s speeches work.
- [ ] 6. The complete poem with commentary.

Study guide

Quotes from: Standard Ebooks text of Paradise Lost.

### Pericles, Prince of Tyre

Page: `books/pericles-prince-of-tyre/`. Published as: paperback, 141 pages, ISBN 9798247493792.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-problem-plays.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*
- [ ] 4. This Astor Library edition contains the complete play with scene summaries, line numbering and explanatory notes.
- [ ] 5. The introduction explains the poor condition of the early text, the evidence that George Wilkins wrote part of the play, and the older versions of the story by John Gower and Laurence Twine.
- [ ] 6. When the play was written and printed, what Shakespeare drew on, and how it has been staged.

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

- [ ] 1. The complete text, with historical commentary, chapter guidance, key passages, a glossary and a bibliography. *(page)*
- [ ] 2. *To find out:* The page does not name the translator. The guide quotes W. K. Marriott’s translation. Note which translation the book prints.

Contents, notes and illustrations

- [ ] 3. The edition has a note on the text, a chronology, an account of Florence and the Medici, and a guide to each chapter. *(page)*

Study guide

Quotes from: Project Gutenberg text of The Prince, translated by W. K. Marriott.

### The Puritan

Page: `books/the-puritan/`. Published as: paperback, 123 pages, ISBN 9798190321289.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. The spelling is modernised.
- [ ] 2. Complete modern-spelling text of the 1607 quarto
- [ ] 3. The modern-spelling text includes summaries, line numbers and notes on satire, language and London life.

Counts and what is included

- [ ] 4. Volume VII: The seventh Astor Shakespeare Apocrypha volume.

Contents, notes and illustrations

- [ ] 5. Scene summaries and line-numbered text
- [ ] 6. Same-page notes on language, satire and London life
- [ ] 7. Introductions to authorship, context and performance
- [ ] 8. The introduction explains why the play was once printed among Shakespeare’s works, and why it is now given to Thomas Middleton.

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
- [ ] 2. This Astor edition discusses them but does not reproduce them; its additional material consists of historical and literary commentary around the complete text.

Contents, notes and illustrations

- [ ] 3. Chapter summaries and researched historical context
- [ ] 4. Character studies, key passages, chronology and glossary
- [ ] 5. Original material on railways, criminal justice, Russian exile and Edwardian society
- [ ] 6. Publication and adaptation history, including discussion of the original illustrations
- [ ] 7. The edition gives both first publications, the serial and the book.
- [ ] 8. The edition provides background on criminal justice, accusations of espionage and Russian exile, while preserving the order in which the children learn about these events.
- [ ] 9. The novel has no footnotes added to it.
- [ ] 10. Chapter summaries and contextual material accompany the story at chapter ends, while character studies and key-passage discussions appear in the supporting sections.
- [ ] 11. A chronology, glossary and publication and textual histories provide reference material for readers who need to check names, dates and unfamiliar terms.

Study guide

Quotes from: Project Gutenberg text of The Railway Children (eBook 1874).

### The Rape of Lucrece

Page: `books/the-rape-of-lucrece/`. Published as: paperback, 165 pages, ISBN 9798248489282.
Kept in: `scripts/main-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete poem with summaries, notes, Roman sources and material for further study.
- [ ] 3. The edition contains the complete poem, summaries, explanatory notes, and material on its form, publication history and interpretation. *(page)*
- [ ] 4. This Astor Library edition contains the complete poem with summaries of each part and explanatory notes.

### The Rape of Lucrece and Venus and Adonis

Page: `books/the-rape-of-lucrece-and-venus-and-adonis/`. Published as: paperback, 260 pages, ISBN 9798190093605.
Kept in: `scripts/edition-update-data.js`, `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Modern spelling: Spelling and punctuation are modernised while wording, stanza forms and rhyme schemes remain.
- [ ] 2. Themes, contexts, close readings and teaching pathways
- [ ] 3. The text is based on the first quartos of 1593 and 1594.
- [ ] 4. Spelling and punctuation are modernised.

Counts and what is included

- [ ] 5. Both are here complete, with notes on the same page.
- [ ] 6. Complete pair: Both poems appear without abridgement in one volume.
- [ ] 7. Complete texts of both narrative poems
- [ ] 8. The lines of both poems are numbered.

Contents, notes and illustrations

- [ ] 9. Line-by-line notes printed on the same page
- [ ] 10. Line numbers, introductions and a full glossary
- [ ] 11. Notes on the same page as the poem explain difficult words and references to classical stories.
- [ ] 12. The introductions and essays discuss the sources, the language of the poems, and what critics have said about them, and there is a long glossary at the back.
- [ ] 13. The notes explain the references to Ovid and to other classical stories.

### The Rape of the Lock and An Essay on Criticism

Page: `books/the-rape-of-the-lock-and-an-essay-on-criticism/`. Published as: paperback, 135 pages, ISBN 9798176036398.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. This edition pairs The Rape of the Lock with An Essay on Criticism, the verse argument about judging poetry that made Pope’s name in 1711, and prints the two poems in their later forms.
- [ ] 3. Both poems complete and unabridged
- [ ] 4. Pope’s two poems appear complete and unabridged in their later forms, with line numbering throughout and explanatory footnotes keyed to the text.

Contents, notes and illustrations

- [ ] 5. Line numbering throughout
- [ ] 6. Explanatory footnotes keyed to the text
- [ ] 7. Historical context, critical perspectives and glossary
- [ ] 8. It adds new material on Pope’s life, his sources and influences, eighteenth-century society, the game of ombre, the reading public, the poems’ reception and the critical debates surrounding them, with historical context, character studies, critical perspectives, a glossary and teaching pathways.

Study guide

Quotes from: The Rape of the Lock and Other Poems, ed. Thomas Marc Parrott (Boston: Ginn, 1906), Project Gutenberg eBook 9800.

- [ ] 9. Quotations follow his text, with its elisions (ev’ry, th’) and capitals; his line numbers agree with the Astor Library Edition’s. *(guide)*
- [ ] 10. At Essay 204 the quotation reads ‘vice’, as the Astor Library Edition does, where this text prints ‘voice’. *(guide)*
- [ ] 11. 37 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### The Red Badge of Courage

Page: `books/red-badge-of-courage/`. Published as: paperback, 239 pages, ISBN 9798249958329; hardback, 239 pages, ISBN 9798171869724.
Kept in: `scripts/book-formats.json`.

Text and translation

- [ ] 1. The complete text with the paperback’s commentary.
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. The complete novel, with notes on Crane, the American Civil War, psychological realism, language and interpretation. *(page)*
- [ ] 4. The notes explain Crane’s language and the background of the Civil War. *(page)*
- [ ] 5. The commentary follows Henry’s changing opinion of himself, and looks closely at the colour imagery, the column of wounded men, the corpse in the woods and the scenes with the flag. *(page)*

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

Contents, notes and illustrations

- [ ] 3. The complete play, with scene summaries and concise notes on sources, textual history, performance, language and interpretation. *(page)*

Study guide

Quotes from: Globe/Moby text of Richard III.

- [ ] 4. 25 quotations give the line numbers of the Astor edition, and 5 of them follow its wording. They are listed in `book-quotations.csv`.

### The Rime of the Ancient Mariner

Page: `books/the-rime-of-the-ancient-mariner/`. Published as: paperback, 61 pages, ISBN 9798190357332; hardback, 80 pages, ISBN 9798170951734.
Kept in: `scripts/edition-update-data.js`, `scripts/september-catalogue-data.json`, `scripts/edition-section-overrides.json`.

Text and translation

- [ ] 1. 1834: This edition follows the last version Coleridge saw through the press.
- [ ] 2. Complete 1834 text, Coleridge’s final lifetime version
- [ ] 3. The poem is printed in the version of 1834, with Coleridge’s marginal gloss.
- [ ] 4. The 1834 text printed by Astor belongs to the end of this process of revision.
- [ ] 5. The 1834 text with the 1817 marginal gloss and continuous line numbers.

Counts and what is included

- [ ] 6. 625 lines: All seven parts are continuously numbered for reference.
- [ ] 7. Its 625 numbered verse lines remain separate from the accompanying 1817 gloss and the edition’s new commentary.

Contents, notes and illustrations

- [ ] 8. The full marginal gloss first added in 1817
- [ ] 9. Continuous line numbers and same-page commentary
- [ ] 10. Introductions to composition, sources, verse and revision
- [ ] 11. Notes at the foot of the page explain unfamiliar words and nautical and historical references, and record the main changes between the printings made in Coleridge’s lifetime.
- [ ] 12. The introduction covers Coleridge’s work with William and Dorothy Wordsworth, voyage narratives and ballad sources, the 1798 publication, the gloss, the unusual verse form and the long history of revision.
- [ ] 13. The verse and the gloss are printed side by side, and do not always tell quite the same story.

Study guide

Quotes from: Project Gutenberg text of The Rime of the Ancient Mariner (eBook #151).

- [ ] 14. Quotations follow this transcription of the late text in seven parts, the version Coleridge settled in his collected editions and the one the Astor edition prints as the 1834 text. *(guide)*

### Robinson Crusoe

Page: `books/robinson-crusoe/`. Published as: paperback, 424 pages, ISBN 9798251390513.
Kept in: `scripts/edition-update-data.js`, `scripts/book-depth-a.json`.

Text and translation

- [ ] 1. Complete novel: The Astor edition is unabridged and principally follows the first edition.
- [ ] 2. Spelling and punctuation are modernised where the sense needs it, but Defoe’s long sentences and dated journal entries are kept.

Contents, notes and illustrations

- [ ] 3. 1719: The first edition appeared without the twenty-chapter division used by this reading text.
- [ ] 4. Original introduction and critical commentary
- [ ] 5. Explanatory footnotes and chapter-end notes
- [ ] 6. Chapter summaries and historical context
- [ ] 7. Glossary, chronology and critical perspectives
- [ ] 8. The notes also deal with trade, slavery and colonial settlement in the Atlantic world, and with the place of the book in the history of the English novel.
- [ ] 9. Footnotes explain nautical and archaic words, and each chapter is followed by a recap and a note on its context.
- [ ] 10. The complete narrative also continues after the island rescue, including the return through Europe and an overland encounter with wolves; the familiar castaway story is one large part of a longer life account.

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

- [ ] 3. Six parts: The essay has six chapters.
- [ ] 4. Each of the essay’s six chapters is followed by a summary and contextual notes.

Contents, notes and illustrations

- [ ] 5. Notes distinguished: Woolf’s own footnotes are printed separately from the editor’s.
- [ ] 6. Original explanatory notes throughout
- [ ] 7. Chapter summaries and historical context
- [ ] 8. Essays on education, money, law and publishing
- [ ] 9. Glossary, chronology and documented sources
- [ ] 10. Notes and essays identify the people, books, laws, institutions and sums of money Woolf mentions, and say where she invents or combines figures and places.
- [ ] 11. The supporting material follows her lectures at Newnham and Girton, the writing of the book and its publication by the Hogarth Press, women’s access to universities, marriage, property, work and the vote, and what five hundred a year meant.
- [ ] 12. The edition’s notes explain what the sum was worth.

### The Scarlet Letter

Page: `books/the-scarlet-letter/`. Published as: paperback, 328 pages, ISBN 9798267834759.
Kept in: `scripts/september-catalogue-data.json`, `scripts/main-additions.js`.

Text and translation

- [ ] 1. This Astor edition has the complete text, with chapter summaries, explanatory notes, and sections on publication, form, history and reception.
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 3. There are longer sections on the Custom House, Puritan Boston, what Hawthorne meant by a romance, the three scaffold scenes, the letter, the narrator, the characters and the book’s reception.
- [ ] 4. The edition discusses the three scenes together, and separates what the narrator says happened from the explanations that people afterwards gave of it.

Contents, notes and illustrations

- [ ] 5. Astor Library edition / Complete novel with chapter summaries, notes, historical context and material for further study.
- [ ] 6. The edition contains the complete novel, summaries, explanatory notes, and material on its form, publication history and interpretation. *(page)*
- [ ] 7. This Astor Library edition has the complete novel with chapter summaries and notes.
- [ ] 8. The Astor edition keeps it in its place at the beginning.
- [ ] 9. The notes explain the parts played there by ministers and magistrates, public punishment, and the supervision of family life by the church.
- [ ] 10. ‘The Custom-House’, the story and the conclusion are printed in their original order.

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
- [ ] 2. 1843 text: The reading text follows Alexander Dyce’s Poetical Works of John Skelton.
- [ ] 3. Original spelling: Spelling is preserved, with u/v and i/j regularised and yogh and thorn transliterated.
- [ ] 4. Original spelling with line numbers for reference
- [ ] 5. The old spelling is kept, because modern spelling would spoil many of the rhymes, and a glossary and footnotes explain it.

Counts and what is included

- [ ] 6. The fourteen poems here run from elegies on Edward IV and the Earl of Northumberland to ‘Philip Sparrow’, a schoolgirl’s lament for her pet bird, and his attacks on Cardinal Wolsey.
- [ ] 7. Five extracts: Extracts begin and end at a section or a stanza, and the headnotes say what has been left out.
- [ ] 8. The volume contains ‘On the Death of King Edward the Fourth’, ‘Upon the Dolorous Death of the Earl of Northumberland’, ‘Upon a Dead Man’s Head’, ‘Womanhood, Wanton, Ye Want’, ‘Mannerly Margery Milk and Ale’, ‘The Bowge of Court’, ‘Philip Sparrow’, ‘The Tunning of Elinour Rumming’, ‘Speak, Parrot’, ‘Colin Clout’ and ‘Why Come Ye Not to Court?’, with lyrics from ‘The Garland of Laurel’.

Contents, notes and illustrations

- [ ] 9. Original footnotes and poem-by-poem headnotes
- [ ] 10. Historical and literary context throughout
- [ ] 11. Critical essays, glossary and reader’s companion
- [ ] 12. Dyce’s own notes on the text have been left out and line numbers added.
- [ ] 13. The essays deal with Skelton’s life, Henry VIII, Wolsey and the Tudor court, satire on the Church and the government, the Skeltonic line, and what later readers have thought of him.
- [ ] 14. A headnote to each poem says whether it is complete and how the text has been treated.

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

- [ ] 16. The number of poems first printed in newspapers is the edition’s own count.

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

- [ ] 2. The complete novel, with notes on Austen, its publication, Regency society, inheritance, marriage and language. *(page)*
- [ ] 3. The edition contains the complete novel, with notes on Austen’s irony and on money, inheritance and marriage in the Regency. *(page)*
- [ ] 4. Money Words such as ‘fortune’, ‘settlement’, ‘living’ and ‘competence’ have exact meanings, and are explained in the notes. *(page)*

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

### Shakespeare’s Sonnets

Page: `books/shakespeares-sonnets/`. Published as: paperback, 188 pages, ISBN 9798190349610; hardback, 188 pages, ISBN 9798194440054.
Kept in: `scripts/edition-update-data.js`, `scripts/book-depth-a.json`, `scripts/book-formats.json`.

Text and translation

- [ ] 1. A short headnote says what it is about, and notes at the foot of the page explain difficult words and passages and point out places where the text is uncertain.

Counts and what is included

- [ ] 2. All 154 sonnets, in the order Thomas Thorpe printed them in 1609.
- [ ] 3. Each page holds one complete poem, with a short headnote and notes underneath, so the argument can be followed without a second book open.
- [ ] 4. 154 poems: The complete sequence follows the order of the 1609 quarto.
- [ ] 5. All 154 sonnets in the 1609 order
- [ ] 6. Each page has one complete sonnet.

Contents, notes and illustrations

- [ ] 7. One complete sonnet on each page
- [ ] 8. A clear headnote introducing every poem
- [ ] 9. Same-page explanations and an index of first lines
- [ ] 10. The introduction covers Shakespeare’s life, the quarto of 1609, Thomas Thorpe’s dedication to Mr W. H., the likely dates of the poems, and the history of the English sonnet.
- [ ] 11. Each sonnet is printed whole on the page, with line numbers and its notes, and there is an index of first lines.
- [ ] 12. All three are printed here as they appeared in 1609.
- [ ] 13. The same notes as the paperback.

Study guide

Quotes from: Project Gutenberg text of Shakespeare’s Sonnets (eBook 1041).

- [ ] 14. 33 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### The Sign of Four

Page: `books/sign-of-four/`. Published as: paperback, 198 pages, ISBN 9798249945541.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete novel, with notes on its publication, Holmes’s methods, the Indian background and later adaptations. *(page)*
- [ ] 3. The complete novel is accompanied by historical, textual and critical notes. *(page)*
- [ ] 4. The notes compare the magazine text with the early book editions, and explain the Indian history behind the plot. *(page)*

Study guide

Quotes from: Project Gutenberg text of The Sign of the Four (eBook 2097).

### Sir Thomas More

Page: `books/sir-thomas-more/`. Published as: paperback, 123 pages, ISBN 9798190167108.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. Astor prints the whole surviving play with its additions.
- [ ] 2. The spelling is modernised.

Counts and what is included

- [ ] 3. Volume IV: The fourth Astor Shakespeare Apocrypha volume.

Contents, notes and illustrations

- [ ] 4. The complete play and surviving additions
- [ ] 5. The scene preserved in the hand attributed to Shakespeare
- [ ] 6. Scene summaries and line-numbered text
- [ ] 7. Explanatory notes on the relevant page
- [ ] 8. The later additions, the damaged passages and the unfinished parts are all included.
- [ ] 9. The introductions discuss the six handwritings, the evidence about Hand D, the censor Edmund Tilney, the real Thomas More, the sources, the verse and prose, and modern productions.

### Sleepy Hollow and Other American Halloween Stories

Page: `books/sleepy-hollow-and-other-stories/`. Published as: paperback, 209 pages, ISBN 9798192513002; hardback, 209 pages, ISBN 9798192858394.
Kept in: `scripts/format-release-data.js`.

Text and translation

- [ ] 1. A developing holiday: The introduction follows jack-o’-lanterns, commercial decoration and the emergence of trick-or-treating.
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 3. Twelve stories: The collection runs from Washington Irving to H. P. Lovecraft.
- [ ] 4. Twelve complete classic American stories
- [ ] 5. The collection also includes Poe’s ‘The Fall of the House of Usher’, ‘The Black Cat’ and ‘The Tell-Tale Heart’; Bierce’s ‘The Boarded Window’ and ‘The Damned Thing’; Gilman’s The Yellow Wall-Paper; Freeman’s ‘The Shadows on the Wall’; and Lovecraft’s ‘The Outsider’.

Contents, notes and illustrations

- [ ] 6. Irving’s headless horseman, Hawthorne’s Goodman Brown, Poe’s black cat and Gilman’s yellow wallpaper were reprinted in so many October anthologies that they now belong to the season, and the introduction traces how that happened.
- [ ] 7. Original story notes and historical context
- [ ] 8. A Halloween chronology and glossary
- [ ] 9. Publication history and anachronism guides
- [ ] 10. Story notes return each work to its original publication setting, while the introduction and chronology explain how American Halloween customs developed during the nineteenth and early twentieth centuries.
- [ ] 11. The history of publication shows where each story first appeared, and when it began to be printed for Halloween.
- [ ] 12. A glossary, a chronology and historical notes go with the complete texts, and describe the holiday customs through which the stories came to be read at Halloween.
- [ ] 13. The paperback’s stories, notes and history.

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
- [ ] 4. Blake’s complete collection is printed here with line numbering and 55 reproductions of his illuminated plates, together with explanatory footnotes and textual notes.

Contents, notes and illustrations

- [ ] 5. The complete collection with line numbering
- [ ] 6. Explanatory footnotes and textual notes
- [ ] 7. Historical context, critical perspectives and glossary
- [ ] 8. The supporting material covers illuminated printing, the movement of poems between the two collections, Blake’s sources, historical context, the paired poems, critical perspectives and reception, with a glossary, a bibliography and teaching pathways.

Study guide

Quotes from: The Poetical Works of William Blake, ed. John Sampson (Oxford: Clarendon Press, 1905), a verbatim text of the engraved originals, Internet Archive scan; with Project Gutenberg eBook 574.

### The Sorrows of Young Werther

Page: `books/the-sorrows-of-young-werther/`. Published as: paperback, 200 pages, ISBN 9798278465638.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. 1854: R. Dillon Boylan’s English translation, made from the later version, is printed here.

Contents, notes and illustrations

- [ ] 2. Original explanatory notes throughout
- [ ] 3. Chapter summaries and historical context
- [ ] 4. Biography, chronology and literary background
- [ ] 5. Glossary, sources and reception history
- [ ] 6. The letters are printed in their original order, with their dates.
- [ ] 7. Footnotes explain the books that Werther mentions, difficult words and eighteenth-century customs.
- [ ] 8. The essays compare the versions of 1774 and 1787, and deal with Homer, Ossian and Klopstock, Sturm und Drang, class, the banning and imitation of the book, and the disputed ‘Werther effect’, by which it is supposed to have caused suicides.

### Strange Case of Dr Jekyll and Mr Hyde

Page: `books/jekyll-and-hyde/`. Published as: paperback, 136 pages, ISBN 9798283224770.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Read the complete novella with chapter notes that preserve its delayed revelations. *(page)*
- [ ] 3. It also has a chronology, close readings and essays on Victorian London, science and identity. *(page)*
- [ ] 4. The notes follow the novella’s order and do not give the secret away early. *(page)*
- [ ] 5. Once Jekyll’s confession has changed the earlier chapters, readers can return through close studies of Hyde’s first appearance and the Carew murder, supported by the 1886 publication history and a chronology of Stevenson’s life. *(page)*
- [ ] 6. There is also a glossary, a bibliography and a set of teaching suggestions. *(page)*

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

Study guide

Quotes from: Globe/Moby text of The Tempest.

- [ ] 2. 21 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

### Tess of the d’Urbervilles

Page: `books/tess-of-the-durbervilles/`. Published as: paperback, 608 pages, ISBN 9798290559797.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete novel, with notes on Hardy, its publication, Wessex, farm work, gender and language. *(page)*
- [ ] 3. The notes follow the text from the shortened version in The Graphic to the editions of 1891 and 1892 and Hardy’s later revisions, which altered the scene in The Chase more than once. *(page)*

Study guide

Quotes from: Standard Ebooks text of Tess of the d’Urbervilles.

### Thomas Lord Cromwell

Page: `books/thomas-lord-cromwell/`. Published as: paperback, 104 pages, ISBN 9798190344233.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. The complete play in modernised spelling
- [ ] 2. The complete play is modernised and supplied with scene summaries, lineation and same-page commentary.
- [ ] 3. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 4. Volume V: The fifth Astor Shakespeare Apocrypha volume.

Contents, notes and illustrations

- [ ] 5. Scene summaries and line-numbered text
- [ ] 6. Explanatory notes on the relevant page
- [ ] 7. Introductions to authorship, history and performance
- [ ] 8. The introduction compares the play with what is known about the real Cromwell.

### Three Men in a Boat

Page: `books/three-men-in-a-boat/`. Published as: paperback, 310 pages, ISBN 9798170395446.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Complete 1889 text, preserving original spelling and punctuation
- [ ] 2. This Astor edition preserves the complete 1889 text, including its spelling and punctuation, and reproduces the original illustrations by A. Frederics.

Contents, notes and illustrations

- [ ] 3. This edition reproduces A. Frederics’s illustrations of 1889.
- [ ] 4. Original illustrations by A. Frederics, reproduced from the 1889 first edition
- [ ] 5. Chapter summaries and researched historical context
- [ ] 6. Original material on the Victorian Thames, boats, camping, prices and customs
- [ ] 7. Publication, illustration and reception histories and the real people behind the travellers
- [ ] 8. The edition supplies factual material on prices, laws and customs associated with the journey.
- [ ] 9. Their reproduction here preserves a feature of the 1889 book that is easily lost in editions presenting only the prose.
- [ ] 10. No new editorial footnotes have been inserted into the narrative.
- [ ] 11. Notes track the progress of the journey and the history behind each episode, alongside Jerome’s text and Frederics’s drawings.
- [ ] 12. The supporting material also covers Jerome’s career, publication, illustration and reception, and the circumstances behind the familiar characters.

Study guide

Quotes from: Project Gutenberg text of Three Men in a Boat (eBook 308).

### Timon of Athens

Page: `books/timon-of-athens/`. Published as: paperback, 134 pages, ISBN 9798248041725.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-problem-plays.js`.

Text and translation

- [ ] 1. This Astor Library edition contains the complete text of the First Folio with scene summaries, line numbering and explanatory notes.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*
- [ ] 4. When the play was written and printed, what Shakespeare drew on, and how it has been staged.

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 5. Other modern editions vary from the Astor numbering by a line or two. *(guide)*
- [ ] 6. 24 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### Titus Andronicus

Page: `books/titus-andronicus/`. Published as: paperback, 130 pages, ISBN 9798247639787.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete play, with scene summaries and concise notes on the text, the sources, the language and the play’s stage history. *(page)*
- [ ] 3. The edition explains the differences between the quarto of 1594 and the Folio, where the scene with the fly was printed for the first time. *(page)*
- [ ] 4. The notes pay particular attention to the many references to Ovid and to Roman history. *(page)*
- [ ] 5. The introduction discusses how the violence has been staged and what share George Peele may have had in writing the play. *(page)*

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 6. 24 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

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
- [ ] 3. The copy-text follows the first American edition of 1894 through its Project Gutenberg transcription.
- [ ] 4. A small number of readings are corrected against the Harper & Brothers edition of 1899.
- [ ] 5. These interventions are documented, while Twain’s spelling, punctuation and dialect otherwise remain as printed.
- [ ] 6. It does not generally modernise the prose.

Counts and what is included

- [ ] 7. This edition follows the 1894 American text and lists its corrections.

Contents, notes and illustrations

- [ ] 8. Chapter summaries and explanatory notes
- [ ] 9. Context on Missouri slavery, race, inheritance law and fingerprinting
- [ ] 10. Chronology, publication history, critical record and glossary
- [ ] 11. The edition supplies chapter summaries to clarify the sequence of discoveries.
- [ ] 12. That companion work belongs to the publication history discussed here; this Astor volume presents the complete Pudd’nhead Wilson novel.
- [ ] 13. The edition closes the spaces the original compositors inserted into contractions and resolves hyphens created solely by line breaks.
- [ ] 14. Notes on the text and a separate textual introduction explain the relationship between the original setting and this edition.
- [ ] 15. The front matter includes a short life of Twain, publication details, chronology, composition and sources, an introduction and an account of the narrative framework.
- [ ] 16. Sections on language and dialect and on Pudd’nhead Wilson’s Calendar give separate attention to the characters’ speech and the aphorisms printed with the chapters.
- [ ] 17. A glossary, explanatory notes and a bibliography complete the apparatus.

Study guide

Quotes from: Project Gutenberg text of The Tragedy of Pudd’nhead Wilson (eBook 102).

### Troilus and Cressida

Page: `books/troilus-and-cressida/`. Published as: paperback, 130 pages, ISBN 9798247330240.
Kept in: `scripts/shakespeare-additions-late-comedies.js`, `scripts/rebuild-shakespeare-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. The introduction describes the two stories that Shakespeare combined: the war at Troy, and the medieval love story of Troilus and Cressida, which is not in Homer.

Contents, notes and illustrations

- [ ] 3. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 4. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*
- [ ] 5. This Astor Library edition contains the complete play with scene summaries, line numbering and explanatory notes.
- [ ] 6. The notes identify the people and places from the legend of Troy that Shakespeare expected his audience to know, and help with a plot that moves quickly between the city and the Greek camp.
- [ ] 7. When the play was written and printed, what Shakespeare drew on, and how it has been staged.

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 8. Other modern editions vary from the Astor numbering by a line or two. *(guide)*
- [ ] 9. 24 quotations give the line numbers of the Astor edition, and 2 of them follow its wording. They are listed in `book-quotations.csv`.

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
- [ ] 6. James returned to the story for his collected New York Edition of 1908, revising it and adding a preface.
- [ ] 7. Chapter summaries record the order of the appearances, conversations and discoveries.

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
- [ ] 4. This Astor Library Edition presents the complete play with scene summaries, line numbering and explanatory notes.
- [ ] 5. When the play was written and printed, what Shakespeare drew on, and how it has been staged.

Study guide

Quotes from: Globe/Moby text of Twelfth Night.

- [ ] 6. The Astor edition counts the prose by its printed lines; other modern editions vary. *(guide)*
- [ ] 7. 22 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### The Two Gentlemen of Verona

Page: `books/the-two-gentlemen-of-verona/`. Published as: paperback, 123 pages, ISBN 9798247210399.
Kept in: `scripts/shakespeare-additions-late-comedies.js`, `scripts/rebuild-shakespeare-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*
- [ ] 4. This Astor Library edition contains the complete play with scene summaries, line numbers and explanatory notes.
- [ ] 5. The notes explain the puns and the old words, and help the reader to keep track of the letters and rings that pass between the characters.
- [ ] 6. The introduction describes the story of Felismena in Jorge de Montemayor’s Diana, which is the main source.
- [ ] 7. When the play was written and printed, what Shakespeare drew on, and how it has been staged.

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 8. Every quotation here is taken word for word from this text; other modern editions vary from the Astor numbering by a line or two. *(guide)*
- [ ] 9. 32 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### The Two Noble Kinsmen

Page: `books/the-two-noble-kinsmen/`. Published as: paperback, 171 pages, ISBN 9798248408665.
Kept in: `scripts/shakespeare-additions-late-comedies.js`, `scripts/rebuild-shakespeare-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 3. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*
- [ ] 4. This Astor Library edition contains the complete play with scene summaries, line numbering and explanatory notes.
- [ ] 5. The play combines solemn processions and prayers with a comic village dance and a story of madness, and the notes explain how the different plots fit together.
- [ ] 6. The introduction describes how Shakespeare and John Fletcher worked together at the end of Shakespeare’s career.
- [ ] 7. When the play was written and printed, what Shakespeare drew on, and how it has been staged.

### Uncle Tom’s Cabin

Page: `books/uncle-toms-cabin/`. Published as: paperback, 776 pages, ISBN 9798252980713.

Text and translation

- [ ] 1. The edition contains the complete text, summaries, explanatory notes, context and material for further study. *(page)*
- [ ] 2. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 3. Astor Library edition / Complete text with summaries, notes, context and material for further study. *(page)*
- [ ] 4. This complete Astor Library edition has chapter summaries and factual context beside the novel, with sections on Stowe’s life, the publication of the book, the Fugitive Slave Act, the domestic slave trade and abolitionism. *(page)*
- [ ] 5. There is further material on character, theme, key passages, criticism and reception. *(page)*

Study guide

Quotes from: Standard Ebooks text of Uncle Tom’s Cabin.

### Utopia

Page: `books/utopia/`. Published as: paperback, 236 pages, ISBN 9798250978347.

Text and translation

- [ ] 1. The complete text, with historical commentary, section guides, critical perspectives, a glossary and a bibliography. *(page)*
- [ ] 2. *To find out:* The page does not name the translator. The guide quotes Gilbert Burnet’s translation of 1684. Note which translation the book prints.

Contents, notes and illustrations

- [ ] 3. The edition includes section guides, explanatory notes, a glossary and a bibliography. *(page)*

Study guide

Quotes from: Project Gutenberg text of Utopia, in Gilbert Burnet’s translation of 1684, edited by Henry Morley.

### Venus and Adonis

Page: `books/venus-and-adonis/`. Published as: paperback, 110 pages, ISBN 9798252844930.
Kept in: `scripts/main-additions.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. There is material on Ovid, on the six-line stanza, on other love poems of the 1590s based on classical myths, and on what readers have thought of the poem since it was published.

Contents, notes and illustrations

- [ ] 3. Astor Library edition / Complete poem with summaries, notes, Ovidian context and material for further study.
- [ ] 4. The edition contains the complete poem, summaries, explanatory notes, and material on its form, publication history and interpretation. *(page)*
- [ ] 5. This Astor Library edition contains the complete poem with summaries and notes.

Study guide

Quotes from: Project Gutenberg text of the Complete Works of William Shakespeare (eBook 100).

- [ ] 6. The Astor numbering agrees with this text’s own count of the poem’s 1,194 lines. *(guide)*
- [ ] 7. At lines 3–4 the quotation follows the Astor Library Edition, which reads ‘hied’ with the 1593 quarto, where this text prints ‘tried’. *(guide)*
- [ ] 8. 33 quotations give the line numbers of the Astor edition, and 1 of them follows its wording. They are listed in `book-quotations.csv`.

### A Victorian Bonfire Night

Page: `books/a-victorian-bonfire-night/`. Published as: paperback, 238 pages, ISBN 9798192715536; hardback, 238 pages, ISBN 9798193673392.
Kept in: `scripts/format-release-data.js`, `scripts/book-depth-seasonal.json`.

Counts and what is included

- [ ] 1. This collection gathers Victorian stories, essays, folklore and newspaper reports from the years when it became something else: children with guys, bonfire societies, fireworks and bonfire toffee.
- [ ] 2. The book reprints James Orchard Halliwell’s Fifth of November rhyme, Douglas Jerrold’s recollections, four chapters of William Harrison Ainsworth’s Guy Fawkes, Francis Edward Paget’s The Bonfire and Robert Chambers’s account of Guy Fawkes’s Day.
- [ ] 3. The four chapters printed here show how early Victorian readers liked to imagine the conspiracy.

Contents, notes and illustrations

- [ ] 4. Nineteenth century: Stories, essays, folklore and newspaper reports, from Victoria’s reign.
- [ ] 5. Mixed sources: Fiction, essays, collections of folklore and a newspaper’s survey of the customs in 1888.
- [ ] 6. Original historical notes and context throughout
- [ ] 7. A Bonfire Night chronology and glossary
- [ ] 8. Victorian fiction, essays, folklore and newspaper reporting
- [ ] 9. Source notes on fireworks, riots, food and popular custom
- [ ] 10. There is a chronology and a glossary.
- [ ] 11. The notes say which part of the country each custom comes from, because the night was not kept in the same way everywhere.
- [ ] 12. A piece in the collection written before that date is about a day that was still kept by law, and the chronology shows which pieces those are.
- [ ] 13. Jerrold is writing from memory, Thiselton-Dyer is collecting customs from printed sources, and the newspaper of 1888 is reporting to its own readers.

### A Victorian Christmas

Page: `books/a-victorian-christmas/`. Published as: paperback, 138 pages, ISBN 9798276827148; hardback, 138 pages, ISBN 9798276833101.
Kept in: `scripts/edition-update-data.js`.

Counts and what is included

- [ ] 1. This is a history of how the Victorians made the Christmas that is still kept, with three pieces by Dickens printed complete.
- [ ] 2. Dickens in full: Three pieces by Dickens are printed complete, among them A Christmas Tree and A Child’s Dream of a Star.

Contents, notes and illustrations

- [ ] 3. The Christmas tree and its royal associations
- [ ] 4. The first commercial Christmas card and the rise of cheaper post
- [ ] 5. Tom Smith, the Christmas cracker and Victorian consumer culture
- [ ] 6. Christmas literature, workhouses, servants, charity, food and music
- [ ] 7. The book also discusses A Christmas Carol, The Chimes, the story of Gabriel Grub in The Pickwick Papers, Trollope’s Christmas at Thompson Hall, and the ghost stories that magazines published every December.

### Victorian Ghost Stories

Page: `books/victorian-ghost-stories/`. Published as: paperback, 257 pages, ISBN 9798194267835; hardback, 257 pages, ISBN 9798170546039.
Kept in: `scripts/format-release-data.js`, `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. It opens this collection of eight Victorian ghost stories and four poems, which ends with Bram Stoker’s ‘The Judge’s House’, alongside documents from the séances and the Society for Psychical Research.
- [ ] 3. Eight stories: From Elizabeth Gaskell’s ‘The Old Nurse’s Story’ (1852) to Bram Stoker’s ‘The Judge’s House’ (1891).
- [ ] 4. Four poems: The poets are Thomas Hood, Dante Gabriel Rossetti and Christina Rossetti.
- [ ] 5. Eight complete stories and four complete poems
- [ ] 6. This collection prints eight, with four poems and a selection of documents about spiritualism.
- [ ] 7. The four poems are by Thomas Hood, Dante Gabriel Rossetti and Christina Rossetti, and are printed separately from the stories.
- [ ] 8. Six of the eight stories in this book had been published before the Society was founded.
- [ ] 9. Stories, poems and documents, 1844–1901, with notes.

Contents, notes and illustrations

- [ ] 10. Documentary context: Contemporary accounts of séances and of psychical research are printed in a separate section.
- [ ] 11. Explanatory notes and historical context
- [ ] 12. A Victorian ghost-story chronology
- [ ] 13. Documents on spiritualism and psychical research
- [ ] 14. Notes explain unfamiliar references and customs, and a chronology shows when each piece was first published.
- [ ] 15. The stories were published between 1852 and 1891, and the chronology places them among other ghost stories of the time.

### The War of the Worlds

Page: `books/war-of-the-worlds/`. Published as: paperback, 271 pages, ISBN 9798253129012.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Contents, notes and illustrations

- [ ] 2. The complete novel, with notes on Wells, publication, scientific romance, imperialism, Victorian science and interpretation. *(page)*

Study guide

Quotes from: Standard Ebooks text of The War of the Worlds.

### The Wendigo

Page: `books/the-wendigo/`. Published as: paperback, 116 pages, ISBN 9798170638994.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Complete story, set from Project Gutenberg ebook 10897 presenting the 1910 text

Counts and what is included

- [ ] 2. The Astor reading text is set from Project Gutenberg ebook 10897, first released in 2004 and presenting the 1910 story.

Contents, notes and illustrations

- [ ] 3. Story summaries and researched contextual material
- [ ] 4. Canadian geography, hunting travel and Blackwood’s background
- [ ] 5. Documented discussion of windigo traditions and the Fiddler case
- [ ] 6. Publication, reception and adaptation history with the limits of the evidence stated
- [ ] 7. The edition also traces the story’s later reprinting and reputation as an individual work.
- [ ] 8. A copy of the first edition has not been independently collated for this printing.

Study guide

Quotes from: Project Gutenberg text of The Wendigo (eBook 10897).

- [ ] 9. The text the Astor edition’s reading pages are set from, in nine sections. *(guide)*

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
- [ ] 12. The edition also discusses the ‘nature-faker’ controversy of 1907, in which Theodore Roosevelt accused several popular writers of telling lies about animals.
- [ ] 13. There are sections on the reception of the book and on the films that have been made from it.
- [ ] 14. There are also notes on the characters, critical perspectives, and essays on the Klondike and on animal fiction.

Study guide

Quotes from: Project Gutenberg text of White Fang.

### White Nights

Page: `books/white-nights/`. Published as: paperback, 112 pages, ISBN 9798173823809.
Kept in: `scripts/concise-catalogue-data.json`.

Text and translation

- [ ] 1. Dostoevsky published this short sentimental novel in 1848, four months before his arrest, and revised it in 1860; Constance Garnett’s translation follows the revised text.
- [ ] 2. The complete Constance Garnett translation
- [ ] 3. Constance Garnett translated the revised text.
- [ ] 4. In this Astor edition Garnett’s translation is complete, with chapter summaries and explanatory footnotes.

Contents, notes and illustrations

- [ ] 5. Chapter summaries and explanatory footnotes
- [ ] 6. Historical context on Petersburg in 1848
- [ ] 7. Character studies, critical material and glossary
- [ ] 8. The supporting material covers Petersburg in 1848, the phenomenon of the white nights, Dostoevsky’s literary sources, the story’s language, characters, publication and afterlife, with character studies, critical material and a glossary.

Study guide

Quotes from: Project Gutenberg text of White Nights and Other Stories, translated by Constance Garnett (eBook 36034).

### The Willows

Page: `books/the-willows/`. Published as: paperback, 108 pages, ISBN 9798170577217.
Kept in: `scripts/september-catalogue-data.json`.

Text and translation

- [ ] 1. Its later publication as a separate story can obscure the fact that it originally formed part of a collection; the Astor publication history restores that setting and follows its subsequent reputation.

Counts and what is included

- [ ] 2. This is the original British text of 1907, printed without footnotes.
- [ ] 3. Complete 1907 story in its original British text

Contents, notes and illustrations

- [ ] 4. Section summaries and factual contextual notes
- [ ] 5. Documentary material on Blackwood’s Danube voyage and the disputed date of the journey
- [ ] 6. Historical geography and the changing river landscape
- [ ] 7. Publication, textual and reception histories, with unfamiliar vocabulary explained
- [ ] 8. This edition presents the complete story in its original British text.
- [ ] 9. The textual history and note on the apparatus distinguish Blackwood’s narrative from modern explanations added around it.
- [ ] 10. There are no footnotes in the story itself; the notes at the end of each section give facts and do not interpret the supernatural events.
- [ ] 11. The factual notes explain geography, canoe travel, unfamiliar language and documented background.

Study guide

Quotes from: Project Gutenberg text of The Willows (eBook 11438).

### The Wind in the Willows

Page: `books/the-wind-in-the-willows/`. Published as: paperback, 202 pages, ISBN 9798194229208.
Kept in: `scripts/format-release-data.js`.

Text and translation

- [ ] 1. Text preserved: Grahame’s spelling and punctuation are retained.
- [ ] 2. Grahame’s spelling and punctuation are left as they were in 1908.

Contents, notes and illustrations

- [ ] 3. Explanatory footnotes throughout
- [ ] 4. Chapter summaries and historical context
- [ ] 5. Original essays on Grahame and the book’s history
- [ ] 6. Edwardian background to river, road and railway life
- [ ] 7. The notes explain words, customs and machines that were familiar then and are not now.
- [ ] 8. There are chapter summaries, and essays on river travel, roads, motor cars, railways, money and the law.

Study guide

Quotes from: Standard Ebooks text of The Wind in the Willows.

### The Winter’s Tale

Page: `books/the-winters-tale/`. Published as: paperback, 177 pages, ISBN 9798246270745.
Kept in: `scripts/rebuild-shakespeare-additions.js`, `scripts/shakespeare-additions-problem-plays.js`.

Text and translation

- [ ] 1. *To find out:* No statement was found on the page of which text the edition follows. Note what the book says.

Counts and what is included

- [ ] 2. The notes give particular help with Leontes’s speeches in the first two acts, which are difficult to follow.

Contents, notes and illustrations

- [ ] 3. Astor Library edition / Complete play with summaries, line numbers, notes, context and material for further study.
- [ ] 4. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual information and study material. *(page)*
- [ ] 5. This Astor Library edition contains the complete play with scene summaries, line numbering and explanatory notes.
- [ ] 6. When the play was written and printed, what Shakespeare drew on, and how it has been staged.

Study guide

Quotes from: Globe/Moby text of The Winter’s Tale.

- [ ] 7. 22 quotations give the line numbers of the Astor edition. They are listed in `book-quotations.csv`.

### The Woman in White

Page: `books/the-woman-in-white/`. Published as: paperback, 797 pages, ISBN 9798194281145.
Kept in: `scripts/format-release-data.js`, `scripts/book-enrichment-data.js`.

Text and translation

- [ ] 1. 1861 text: This edition follows Collins’s revised text.
- [ ] 2. Collins revised it for a one-volume edition in 1861, with a new preface, and this edition follows the revised text.
- [ ] 3. The text is Collins’s revised version of 1861.

Contents, notes and illustrations

- [ ] 4. Explanatory footnotes throughout
- [ ] 5. Historical context and original essays
- [ ] 6. Publication history and textual notes
- [ ] 7. Victorian law, property and asylum background
- [ ] 8. Short footnotes supply what a nineteenth-century reader would have known without being told.
- [ ] 9. The essays deal with the serial publication, the many narrators, and the law and institutions on which the plot depends.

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
- [ ] 3. Textual evidence: The edition records important differences between surviving versions.
- [ ] 4. Explanatory footnotes
- [ ] 5. Historical and biographical context
- [ ] 6. Publication and reception history
- [ ] 7. Textual variants and evidence-based notes
- [ ] 8. The essays describe the medical, legal and domestic background.
- [ ] 9. Gilman’s manuscript also survives and differs from the printed text in places, and the edition notes where.
- [ ] 10. Footnotes explain period language and references.
- [ ] 11. Where the texts differ, or a story told about the stories cannot be proved, the notes say so.

Study guide

Quotes from: Project Gutenberg text of The Yellow Wallpaper (eBook 1952).

- [ ] 12. The Astor edition follows the New England Magazine printing of January 1892 and records where later texts differ. *(guide)*

### A Yorkshire Tragedy

Page: `books/a-yorkshire-tragedy/`. Published as: paperback, 58 pages, ISBN 9798190195392.
Kept in: `scripts/edition-update-data.js`.

Text and translation

- [ ] 1. The complete text of the 1608 quarto
- [ ] 2. The edition follows the 1608 quarto in its original spelling, correcting obvious errors and saying where the reading is uncertain.

Counts and what is included

- [ ] 3. Volume VIII: The final current volume in the Astor Shakespeare Apocrypha sequence.
- [ ] 4. Summaries of all ten scenes
- [ ] 5. The introduction describes the real murders, the reasons for thinking that Middleton wrote the play, its performance at the Globe, the law about debt and inherited land, other plays about murders in ordinary families, and what is known about the three short plays that were acted with it.

Contents, notes and illustrations

- [ ] 6. Line numbers and same-page explanatory notes
- [ ] 7. Introductions to authorship, context and performance
- [ ] 8. Verse and prose are kept distinct, with notes on the page.

## Study editions

The contents lists are kept in `scripts/study-editions.json`. Sentences marked *(page)* are from the edition’s own page.

### Macbeth: study edition

Page: `study/macbeth/`. Published as: 202 pages, ISBN 9798288993282.

- [ ] 1. The Astor Study Edition of Macbeth is written for students at school and university.
- [ ] 2. It contains the full text of the play, with line numbers, a summary of every scene, explanatory notes, context, key quotations and analysis written for GCSE and A-level.
- [ ] 3. It gives particular attention to ambition, responsibility, equivocation, gender, imagery, character and performance.
- [ ] 4. The full text of the play, with line numbers
- [ ] 5. A summary of every scene
- [ ] 6. Explanatory notes
- [ ] 7. Context
- [ ] 8. Key quotations
- [ ] 9. Analysis written for GCSE and A-level
- [ ] 10. Astor Study Edition / Complete play with scene summaries, line numbering, explanatory notes and focused work on ambition, responsibility, equivocation, gender, imagery, character and performance. *(page)*
- [ ] 11. The edition contains the complete play, scene summaries, line numbers, explanatory notes, historical and theatrical context, critical analysis and essay material. *(page)*
- [ ] 12. This Astor Study Edition presents the complete play with a summary of each scene. *(page)*

### Hamlet: study edition

Page: `study/hamlet/`. Published as: 274 pages, ISBN 9798290038261.

- [ ] 1. The Astor Study Edition of Hamlet is written for students at school and university.
- [ ] 2. It contains the full text of the play, line-by-line notes, a guide to the context, character analysis, key quotations, what critics have argued and guidance for exams.
- [ ] 3. It gives particular attention to revenge, delay, proof, theatre, corruption, mortality, Ophelia and the soliloquies.
- [ ] 4. The full text of the play
- [ ] 5. Line-by-line notes
- [ ] 6. A guide to the context
- [ ] 7. Character analysis
- [ ] 8. Key quotations
- [ ] 9. What critics have argued
- [ ] 10. Guidance for exams
- [ ] 11. Astor Study Edition / Complete play with scene summaries, line numbering, explanatory notes and study sections on revenge, delay, proof, theatre, corruption, mortality, Ophelia and the soliloquies. *(page)*
- [ ] 12. The edition contains the complete play, scene summaries, line numbers, explanatory notes, textual and historical context, character analysis, critical material and essay questions. *(page)*
- [ ] 13. This Astor Study Edition presents the complete play with scene summaries for every scene. *(page)*

### Othello: study edition

Page: `study/othello/`. Published as: 236 pages, ISBN 9798271683992.

- [ ] 1. The Astor Study Edition of Othello is written for students at school and university.
- [ ] 2. It contains the full text of the play, commentary on each scene, context, themes, character profiles and what critics have argued.
- [ ] 3. It gives particular attention to jealousy, race, military honour, evidence, language, character and performance.
- [ ] 4. The commentary sets notes on Shakespeare’s methods and key quotations beside the account of each scene, with example sentences for essays.
- [ ] 5. The full text of the play
- [ ] 6. Commentary on each scene
- [ ] 7. Context
- [ ] 8. Themes
- [ ] 9. Character profiles
- [ ] 10. What critics have argued
- [ ] 11. Astor Study Edition / Complete play with scene summaries, line numbering, explanatory notes and study sections on jealousy, race, military honour, evidence, language, character and performance. *(page)*
- [ ] 12. The edition contains the complete play, scene summaries, line numbers, explanatory notes, textual and historical context, character analysis, critical material and essay questions. *(page)*
- [ ] 13. This Astor Study Edition presents the complete play with scene summaries that keep track of what Iago has arranged and what each character knows. *(page)*

### Romeo and Juliet: study edition

Page: `study/romeo-and-juliet/`. Published as: 200 pages, ISBN 9798289023315.

- [ ] 1. The Astor Study Edition of Romeo and Juliet is written for students at school and university.
- [ ] 2. It contains the full text of the play, a summary of every scene, context, key quotations and analysis written for GCSE and A-level.
- [ ] 3. It gives particular attention to love, fate, conflict, youth, haste, Mercutio and Tybalt.
- [ ] 4. The full text of the play
- [ ] 5. A summary of every scene
- [ ] 6. Context
- [ ] 7. Key quotations
- [ ] 8. Analysis written for GCSE and A-level
- [ ] 9. Astor Study Edition / Complete play with scene summaries, line numbering, explanatory notes and study sections on love, fate, conflict, youth and haste, and on Mercutio and Tybalt. *(page)*
- [ ] 10. The edition contains the complete play, scene summaries, line numbers, explanatory notes, textual and historical context, character analysis, critical material and essay questions. *(page)*
- [ ] 11. This Astor Study Edition presents the complete play with scene summaries that keep track of the day and the hour. *(page)*

### King Lear: study edition

Page: `study/king-lear/`. Published as: 214 pages, ISBN 9798196538209.

- [ ] 1. The Astor Study Edition of King Lear is written for students at school and university.
- [ ] 2. It contains the full text of the play, character profiles, a summary of every scene, context, key quotations, themes and critical perspectives.
- [ ] 3. The full text of the play
- [ ] 4. Character profiles
- [ ] 5. A summary of every scene
- [ ] 6. Context
- [ ] 7. Key quotations
- [ ] 8. Themes
- [ ] 9. Critical perspectives
- [ ] 10. Astor Study Edition / The full play with a summary of every scene, character profiles, key quotations, themes and critical perspectives. *(page)*

### Julius Caesar: study edition

Page: `study/julius-caesar/`. Published as: 157 pages, ISBN 9798196530487.

- [ ] 1. The Astor Study Edition of Julius Caesar is written for students at school and university.
- [ ] 2. It contains the full text of the play, character profiles, a summary of every scene, context, key quotations and themes.
- [ ] 3. The full text of the play
- [ ] 4. Character profiles
- [ ] 5. A summary of every scene
- [ ] 6. Context
- [ ] 7. Key quotations
- [ ] 8. Themes
- [ ] 9. Astor Study Edition / The full play with a summary of every scene, character profiles, context, key quotations and themes. *(page)*

### The Tempest: study edition

Page: `study/the-tempest/`. Published as: 122 pages, ISBN 9798290291963.

- [ ] 1. The Astor Study Edition of The Tempest is written for students at school and university.
- [ ] 2. It contains the complete play, ‘What’s Just Happened?’ summaries, context and analysis of key quotations.
- [ ] 3. The complete play
- [ ] 4. ‘What’s Just Happened?’ summaries
- [ ] 5. Context
- [ ] 6. Analysis of key quotations
- [ ] 7. Astor Study Edition / The complete play with ‘What’s Just Happened?’ summaries, context and analysis of key quotations. *(page)*

### Much Ado About Nothing: study edition

Page: `study/much-ado-about-nothing/`. Published as: 133 pages, ISBN 9798296594914.

- [ ] 1. The Astor Study Edition of Much Ado About Nothing is written for students at school and university.
- [ ] 2. It contains the complete text, ‘What’s Just Happened?’ summaries, context boxes and analysis of key quotations.
- [ ] 3. The complete text
- [ ] 4. ‘What’s Just Happened?’ summaries
- [ ] 5. Context boxes
- [ ] 6. Analysis of key quotations
- [ ] 7. Astor Study Edition / The complete text with ‘What’s Just Happened?’ summaries, context boxes and analysis of key quotations. *(page)*

### A Midsummer Night’s Dream: study edition

Page: `study/a-midsummer-nights-dream/`. Published as: 159 pages, ISBN 9798292952978.

- [ ] 1. The Astor Study Edition of A Midsummer Night’s Dream is written for students at school and university.
- [ ] 2. It contains the full text of the play, line-by-line notes, themes and commentary written with exams in mind.
- [ ] 3. The full text of the play
- [ ] 4. Line-by-line notes
- [ ] 5. Themes
- [ ] 6. Commentary written with exams in mind
- [ ] 7. Astor Study Edition / The full play with line-by-line notes, themes and commentary written with exams in mind. *(page)*

### The Merry Wives of Windsor: study edition

Page: `study/merry-wives-of-windsor/`. Published as: 137 pages, ISBN 9798291263853.

- [ ] 1. The Astor Study Edition of The Merry Wives of Windsor is written for students at school and university.
- [ ] 2. It contains line-by-line explanations, character analysis, historical context, what critics have argued, themes and commentary written with exams in mind.
- [ ] 3. Line-by-line explanations
- [ ] 4. Character analysis
- [ ] 5. Historical context
- [ ] 6. What critics have argued
- [ ] 7. Themes
- [ ] 8. Commentary written with exams in mind
- [ ] 9. Astor Study Edition / Line-by-line explanations, character analysis, historical context, critics’ views and commentary written with exams in mind. *(page)*

### Richard III: study edition

Page: `study/richard-iii/`. Published as: 226 pages, ISBN 9798290706283.

- [ ] 1. The Astor Study Edition of Richard III is written for students at school and university.
- [ ] 2. It contains the full text of the play, context, character analysis and critical perspectives.
- [ ] 3. The full text of the play
- [ ] 4. Context
- [ ] 5. Character analysis
- [ ] 6. Critical perspectives
- [ ] 7. Astor Study Edition / The full play with context, character analysis and critical perspectives. *(page)*

### Richard II: study edition

Page: `study/richard-ii/`. Published as: 145 pages, ISBN 9798291464175.

- [ ] 1. The Astor Study Edition of Richard II is written for students at school and university.
- [ ] 2. It contains a summary of every scene, context, character analysis, themes, critical perspectives and preparation for exams.
- [ ] 3. A summary of every scene
- [ ] 4. Context
- [ ] 5. Character analysis
- [ ] 6. Themes
- [ ] 7. Critical perspectives
- [ ] 8. Preparation for exams
- [ ] 9. Astor Study Edition / A summary of every scene, with context, character analysis, themes, critical perspectives and preparation for exams. *(page)*

### Henry V: study edition

Page: `study/henry-v/`. Published as: 154 pages, ISBN 9798291722664.

- [ ] 1. The Astor Study Edition of Henry V is written for students at school and university.
- [ ] 2. It contains the complete play, ‘What’s Just Happened?’ summaries, context boxes, key quotations, themes, character analysis and critical perspectives.
- [ ] 3. It gives particular attention to kingship, persuasion, national identity, performance and the ethics of war.
- [ ] 4. The complete play
- [ ] 5. ‘What’s Just Happened?’ summaries
- [ ] 6. Context boxes
- [ ] 7. Key quotations
- [ ] 8. Themes
- [ ] 9. Character analysis
- [ ] 10. Critical perspectives
- [ ] 11. Astor Study Edition / The complete play with scene summaries, line numbers and explanatory notes, and sections on kingship, persuasion, national identity and war. *(page)*
- [ ] 12. The edition contains the complete play, scene summaries, line numbers, explanatory notes, textual and historical context, character analysis, critical material and essay questions. *(page)*

### Henry IV, Part 2: study edition

Page: `study/henry-iv-part-2/`. Published as: 153 pages, ISBN 9798196501685.

- [ ] 1. The Astor Study Edition of Henry IV, Part 2 is written for students at school and university.
- [ ] 2. It contains the full text of the play, character profiles, a summary of every scene, context, key quotations, themes and critical perspectives.
- [ ] 3. The full text of the play
- [ ] 4. Character profiles
- [ ] 5. A summary of every scene
- [ ] 6. Context
- [ ] 7. Key quotations
- [ ] 8. Themes
- [ ] 9. Critical perspectives
- [ ] 10. Astor Study Edition / The full play with a summary of every scene, character profiles, key quotations, themes and critical perspectives. *(page)*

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
- [ ] 2. It contains the full text of the play, character profiles, a summary of every scene, context, key quotations, themes and critical perspectives.
- [ ] 3. The full text of the play
- [ ] 4. Character profiles
- [ ] 5. A summary of every scene
- [ ] 6. Context
- [ ] 7. Key quotations
- [ ] 8. Themes
- [ ] 9. Critical perspectives
- [ ] 10. Astor Study Edition / The full play with a summary of every scene, character profiles, context, key quotations, themes and critical perspectives. *(page)*

### The Comedy of Errors: study edition

Page: `study/comedy-of-errors/`. Published as: 105 pages, ISBN 9798196541650.

- [ ] 1. The Astor Study Edition of The Comedy of Errors is written for students at school and university.
- [ ] 2. It contains the full text of the play, character profiles, a summary of every scene, context, key quotations, themes and critical perspectives.
- [ ] 3. The full text of the play
- [ ] 4. Character profiles
- [ ] 5. A summary of every scene
- [ ] 6. Context
- [ ] 7. Key quotations
- [ ] 8. Themes
- [ ] 9. Critical perspectives
- [ ] 10. Astor Study Edition / The full play with a summary of every scene, character profiles, context, key quotations, themes and critical perspectives. *(page)*

### Measure for Measure: study edition

Page: `study/measure-for-measure/`. Published as: 156 pages, ISBN 9798196551185.

- [ ] 1. The Astor Study Edition of Measure for Measure is written for students at school and university.
- [ ] 2. It contains the full text of the play, character profiles, a summary of every scene, context, key quotations, themes and critical perspectives.
- [ ] 3. The full text of the play
- [ ] 4. Character profiles
- [ ] 5. A summary of every scene
- [ ] 6. Context
- [ ] 7. Key quotations
- [ ] 8. Themes
- [ ] 9. Critical perspectives
- [ ] 10. Astor Study Edition / The full play with a summary of every scene, character profiles, context, key quotations, themes and critical perspectives. *(page)*

### The Taming of the Shrew: study edition

Page: `study/the-taming-of-the-shrew/`. Published as: 131 pages, ISBN 9798196533532.

- [ ] 1. The Astor Study Edition of The Taming of the Shrew is written for students at school and university.
- [ ] 2. It contains the full text of the play, character profiles, a summary of every scene, context, key quotations, themes and critical perspectives.
- [ ] 3. It gives particular attention to the Induction, courtship, household power, performance, gender and the ending.
- [ ] 4. The full text of the play
- [ ] 5. Character profiles
- [ ] 6. A summary of every scene
- [ ] 7. Context
- [ ] 8. Key quotations
- [ ] 9. Themes
- [ ] 10. Critical perspectives
- [ ] 11. Astor Study Edition / The complete play with scene summaries, line numbers, notes and help with essays. *(page)*
- [ ] 12. The edition contains the complete play with scene summaries, line numbers and explanatory notes. *(page)*
- [ ] 13. The edition gives a summary of every scene, including the two at the beginning about Christopher Sly. *(page)*

### All’s Well That Ends Well: study edition

Page: `study/alls-well-that-ends-well/`. Published as: 173 pages, ISBN 9798291193815.

- [ ] 1. The Astor Study Edition of All’s Well That Ends Well is written for students at school and university.
- [ ] 2. It contains the complete play, annotations, summaries, context and analysis written with exams in mind.
- [ ] 3. The complete play
- [ ] 4. Annotations
- [ ] 5. Summaries
- [ ] 6. Context
- [ ] 7. Analysis written with exams in mind
- [ ] 8. Astor Study Edition / The complete play with annotations, summaries, context and analysis written with exams in mind. *(page)*

### As You Like It: study edition

Page: `study/as-you-like-it/`. Published as: 139 pages, ISBN 9798290811666.

- [ ] 1. The Astor Study Edition of As You Like It is written for students at school and university.
- [ ] 2. It contains line-by-line notes, character analysis, key quotations and context.
- [ ] 3. Line-by-line notes
- [ ] 4. Character analysis
- [ ] 5. Key quotations
- [ ] 6. Context
- [ ] 7. Astor Study Edition / Line-by-line notes, character analysis, key quotations and context. *(page)*

### Coriolanus: study edition

Page: `study/coriolanus/`. Published as: 188 pages, ISBN 9798291817322.

- [ ] 1. The Astor Study Edition of Coriolanus is written for students at school and university.
- [ ] 2. It contains annotations, context boxes, themes, key quotations, critical perspectives and an analysis of every character.
- [ ] 3. Annotations
- [ ] 4. Context boxes
- [ ] 5. Themes
- [ ] 6. Key quotations
- [ ] 7. Critical perspectives
- [ ] 8. An analysis of every character
- [ ] 9. Astor Study Edition / Annotations, context boxes, themes, key quotations, critical perspectives and an analysis of every character. *(page)*

### Cymbeline: study edition

Page: `study/cymbeline/`. Published as: 203 pages, ISBN 9798291994108.

- [ ] 1. The Astor Study Edition of Cymbeline is written for students at school and university.
- [ ] 2. It contains annotations, context, character studies, analysis of key quotations and theme maps.
- [ ] 3. Annotations
- [ ] 4. Context
- [ ] 5. Character studies
- [ ] 6. Analysis of key quotations
- [ ] 7. Theme maps
- [ ] 8. Astor Study Edition / Annotations, context, character studies, theme maps and analysis of key quotations. *(page)*

### Love’s Labour’s Lost: study edition

Page: `study/loves-labours-lost/`. Published as: 125 pages, ISBN 9798276546919.

- [ ] 1. The Astor Study Edition of Love’s Labour’s Lost is written for students at school and university.
- [ ] 2. It contains the play, annotated for students.
- [ ] 3. The play, annotated for students
- [ ] 4. Astor Study Edition / The play, annotated for students. *(page)*

### The Merchant of Venice: study edition

Page: `study/the-merchant-of-venice/`. Published as: 153 pages, ISBN 9798290799667.

- [ ] 1. The Astor Study Edition of The Merchant of Venice is written for students at school and university.
- [ ] 2. It contains full notes, summaries, key quotations, themes and context.
- [ ] 3. It gives particular attention to the bond, the caskets, mercy, prejudice, law, performance and the ending.
- [ ] 4. Full notes
- [ ] 5. Summaries
- [ ] 6. Key quotations
- [ ] 7. Themes
- [ ] 8. Context
- [ ] 9. Astor Study Edition / Scene summaries, line numbering and notes, with sections on the bond, the caskets, the trial, antisemitism and performance. *(page)*
- [ ] 10. The edition contains the complete play, scene summaries, line numbers, explanatory notes, contextual material on antisemitism and conversion, critical analysis and essay support. *(page)*
- [ ] 11. This Astor Study Edition follows the complete play scene by scene. *(page)*

### Titus Andronicus: study edition

Page: `study/titus-andronicus/`. Published as: 127 pages, ISBN 9798290419060.

- [ ] 1. The Astor Study Edition of Titus Andronicus is written for students at school and university.
- [ ] 2. It contains character analysis, context and commentary on each scene.
- [ ] 3. Character analysis
- [ ] 4. Context
- [ ] 5. Commentary on each scene
- [ ] 6. Astor Study Edition / Commentary on each scene, with character analysis and context. *(page)*

### Twelfth Night: study edition

Page: `study/twelfth-night/`. Published as: 152 pages, ISBN 9798271557774.

- [ ] 1. The Astor Study Edition of Twelfth Night is written for students at school and university.
- [ ] 2. It contains the complete text, scene recaps, context boxes, key quotations, themes and critical analysis.
- [ ] 3. The complete text
- [ ] 4. Scene recaps
- [ ] 5. Context boxes
- [ ] 6. Key quotations
- [ ] 7. Themes
- [ ] 8. Critical analysis
- [ ] 9. Astor Study Edition / The complete text with scene recaps, context boxes, key quotations, themes and critical analysis. *(page)*

### A Christmas Carol: study edition

Page: `study/a-christmas-carol/`. Published as: 133 pages, ISBN 9798289025968.

- [ ] 1. The Astor Study Edition of A Christmas Carol is written for students at school and university.
- [ ] 2. It contains the complete text, a summary of every stave, context, key quotations and analysis written for GCSE and A-level.
- [ ] 3. It gives particular attention to memory, poverty, responsibility, time, redemption and Christmas.
- [ ] 4. The complete text
- [ ] 5. A summary of every stave
- [ ] 6. Context
- [ ] 7. Key quotations
- [ ] 8. Analysis written for GCSE and A-level
- [ ] 9. Astor Study Edition / Complete novella with stave summaries, reading notes, explanatory notes and focused work on memory, poverty, responsibility, time, redemption and Christmas. *(page)*
- [ ] 10. The edition contains the complete novella, stave summaries, reading notes, explanatory notes, historical context, character analysis, critical material and essay questions. *(page)*
- [ ] 11. This Astor Study Edition presents the complete novella with stave summaries that keep the ghost story and the social argument connected. *(page)*

### Strange Case of Dr Jekyll and Mr Hyde: study edition

Page: `study/jekyll-and-hyde/`. Published as: 141 pages, ISBN 9798184267531.

- [ ] 1. The Astor Study Edition of Strange Case of Dr Jekyll and Mr Hyde is written for students at school and university.
- [ ] 2. It contains the complete text, chapter summaries, explanatory notes, context, key quotations and help with essays.
- [ ] 3. It gives particular attention to duality, secrecy, science, setting and the way the story is told.
- [ ] 4. The complete text
- [ ] 5. Chapter summaries
- [ ] 6. Explanatory notes
- [ ] 7. Context
- [ ] 8. Key quotations
- [ ] 9. Help with essays
- [ ] 10. Astor Study Edition / Complete novella with chapter summaries, explanatory notes and focused work on duality, secrecy, science, setting, narrative method and key passages. *(page)*
- [ ] 11. The edition contains the complete novella, chapter summaries, explanatory notes, historical and scientific context, character analysis, critical material and essay questions. *(page)*
- [ ] 12. This Astor Study Edition presents the complete novella with chapter summaries that respect its order of disclosure. *(page)*
- [ ] 13. The edition asks other questions: why a respectable doctor should want a second self, what happens to the people around him, and how far his own account of it can be trusted. *(page)*

### Frankenstein: study edition

Page: `study/frankenstein/`. Published as: 406 pages, ISBN 9798289815156.

- [ ] 1. The Astor Study Edition of Frankenstein is written for students at school and university.
- [ ] 2. It contains the full, unabridged text, chapter summaries, key quotations, context and literary analysis.
- [ ] 3. It gives particular attention to creation, responsibility, isolation, the frame narrative, science and sympathy.
- [ ] 4. The full, unabridged text
- [ ] 5. Chapter summaries
- [ ] 6. Key quotations
- [ ] 7. Context
- [ ] 8. Literary analysis
- [ ] 9. Astor Study Edition / Complete novel with chapter summaries, reading notes, explanatory notes and study sections on creation, responsibility, isolation, the frame narrative, science and sympathy. *(page)*
- [ ] 10. The edition contains the complete novel, chapter summaries, reading notes, explanatory notes, historical and scientific context, character analysis, critical material and essay questions. *(page)*
- [ ] 11. This Astor Study Edition presents the complete novel with chapter summaries that make clear who is speaking and to whom. *(page)*

### Dracula: study edition

Page: `study/dracula/`. Published as: 534 pages, ISBN 9798180514288.

- [ ] 1. The Astor Study Edition of Dracula is written for students at school and university.
- [ ] 2. It contains the 1897 text, a companion to each chapter, key quotations, characters, context and critical perspectives.
- [ ] 3. The 1897 text
- [ ] 4. A companion to each chapter
- [ ] 5. Key quotations
- [ ] 6. Characters
- [ ] 7. Context
- [ ] 8. Critical perspectives
- [ ] 9. Astor Study Edition / The 1897 text with a companion to each chapter, key quotations, characters, context and critical perspectives. *(page)*

### Great Expectations: study edition

Page: `study/great-expectations/`. Published as: 784 pages, ISBN 9798289245823.

- [ ] 1. The Astor Study Edition of Great Expectations is written for students at school and university.
- [ ] 2. It contains the full text, chapter summaries, context and key quotations for exams.
- [ ] 3. The full text
- [ ] 4. Chapter summaries
- [ ] 5. Context
- [ ] 6. Key quotations for exams
- [ ] 7. Astor Study Edition / The full text with chapter summaries, context and key quotations for exams. *(page)*

### The Picture of Dorian Gray: study edition

Page: `study/dorian-gray/`. Published as: 331 pages, ISBN 9798296037268.

- [ ] 1. The Astor Study Edition of The Picture of Dorian Gray is written for students at school and university.
- [ ] 2. It contains the complete novel, commentary and analysis, what critics have argued, analysis of key quotations and context.
- [ ] 3. The complete novel
- [ ] 4. Commentary and analysis
- [ ] 5. What critics have argued
- [ ] 6. Analysis of key quotations
- [ ] 7. Context
- [ ] 8. Astor Study Edition / The complete novel with commentary, critics’ views, context and analysis of key quotations. *(page)*

### Tess of the d’Urbervilles: study edition

Page: `study/tess-of-the-durbervilles/`. Published as: 620 pages, ISBN 9798185862322.

- [ ] 1. The Astor Study Edition of Tess of the d’Urbervilles is written for students at school and university.
- [ ] 2. It contains the complete novel, support for each chapter, analysis of key quotations, criticism and model paragraphs.
- [ ] 3. The complete novel
- [ ] 4. Support for each chapter
- [ ] 5. Analysis of key quotations
- [ ] 6. Criticism
- [ ] 7. Model paragraphs
- [ ] 8. Astor Study Edition / The complete novel with support for each chapter, analysis of key quotations, criticism and model paragraphs. *(page)*

### Moby-Dick: study edition

Page: `study/moby-dick/`. Published as: 629 pages, ISBN 9798296389817.

- [ ] 1. The Astor Study Edition of Moby-Dick is written for students at school and university.
- [ ] 2. It contains analysis of each chapter, context, themes and what critics have argued.
- [ ] 3. Analysis of each chapter
- [ ] 4. Context
- [ ] 5. Themes
- [ ] 6. What critics have argued
- [ ] 7. Astor Study Edition / Analysis of each chapter, with context, themes and critics’ views. *(page)*

### Mrs Dalloway: study edition

Page: `study/mrs-dalloway/`. Published as: 266 pages, ISBN 9798298547123.

- [ ] 1. The Astor Study Edition of Mrs Dalloway is written for students at school and university.
- [ ] 2. It contains annotations, analysis, themes, context, characters and critical perspectives.
- [ ] 3. Annotations
- [ ] 4. Analysis
- [ ] 5. Themes
- [ ] 6. Context
- [ ] 7. Characters
- [ ] 8. Critical perspectives
- [ ] 9. Astor Study Edition / Annotations and analysis, with themes, context, characters and critical perspectives. *(page)*

### The Rime of the Ancient Mariner: study edition

Page: `study/rime-of-the-ancient-mariner/`. Published as: 64 pages, ISBN 9798278483090.

- [ ] 1. The Astor Study Edition of The Rime of the Ancient Mariner is written for students at school and university.
- [ ] 2. It contains the complete poem, commentary, context, key quotations, themes and what critics have argued.
- [ ] 3. It gives particular attention to the seven parts, language, imagery and essay writing.
- [ ] 4. The complete poem
- [ ] 5. Commentary
- [ ] 6. Context
- [ ] 7. Key quotations
- [ ] 8. Themes
- [ ] 9. What critics have argued
- [ ] 10. Astor Study Edition / Close work on the poem, its seven parts, language, context, imagery, criticism and essay writing. *(page)*
- [ ] 11. The edition contains the complete poem, part summaries, line numbers, the marginal gloss, explanatory notes, contextual material, critical analysis and essay support. *(page)*
- [ ] 12. This Astor Study Edition goes through the poem part by part. *(page)*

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
