# Editorial audit of the Astor Library website

This is the summary of an audit of the site's reader-facing writing. Three files go with it:

- `BY-TITLE.md`: for each title and each part of the site, what was wrong, what the correction rests on, and what is still uncertain.
- `inventory.csv`: every published page, its audit entry, and how many words changed.
- `audit.json`: the same record as `BY-TITLE.md`, as data.

Two more are for the comparison with the printed books, which has not been done yet:

- `BOOK-CHECKLIST.md`: what the site says about each Astor edition, title by title, to be checked against the book.
- `book-quotations.csv`: the quotations that give the Astor edition's line numbers, with room for what the book prints and the page.

The publisher approved the work and it was published on 27 December 2026. Later corrections are made on the branch `claude/wonderful-maxwell-umishm`, and they go live only when the publisher approves them.

## What was counted

1,156 published pages. The comparison is with the site as it stood before the audit, and it ignores changes that affect only the style of quotation marks.

| Type of page | Pages | Wording changed |
| --- | ---: | ---: |
| Homepage | 1 | 1 |
| Other pages | 16 | 3 |
| Collection pages | 12 | 12 |
| Index and search pages | 11 | 5 |
| Author pages | 45 | 32 |
| Book pages | 161 | 161 |
| Study guides (overview) | 109 | 104 |
| Study guide sections | 654 | 638 |
| Close readings | 90 | 90 |
| Quiz and revision pages | 12 | 2 |
| Seasonal collections | 9 | 9 |
| Study edition pages | 36 | 36 |
| **Total** | **1,156** | **1,093** |

1,082 of these changed by more than ten words. The site had 1,323,179 words before and has 1,193,739 now. The cut is mostly in the close readings and the notes on quotations, where interpretation was taken out.

The guide pages are generated from 109 records, which hold 7,805 separate pieces of writing:

| In the 109 records | Number | Wording changed |
| --- | ---: | ---: |
| Quotations with their notes | 2,595 | 2,595 |
| Characters | 1,048 | 1,038 |
| Themes | 715 | 714 |
| Techniques | 746 | 745 |
| Timeline entries | 1,270 | 573 |
| Places | 626 | 235 |
| Critics | 174 | 48 |
| Sections of summary | 631 | 614 |
| **Total** | **7,805** | **6,562** |

Counting each of these once, with the 175 daily questions and every page that is written separately (all but the study guides), the site has about 8,370 separate pieces of writing. About 6,740 of them were changed.

## What “reviewed” means here

- Every page belongs to one of 256 audit entries, and the writing behind every entry was read.
- Quotations in the guides are checked against the public-domain texts by `scripts/verify-quotations.js`. Claims about plot, speaker, order and place were checked against the texts named in each entry.
- Claims about publication, performance, film and biography were checked against reference sources where a source could be reached. Many were not, and those are listed as uncertain.
- Every author page has now been compared with at least one reference work, usually an encyclopaedia. The *Oxford Dictionary of National Biography* needs a subscription and was not used.
- “Reviewed” does not mean that every sentence was checked against a source. It means that every sentence was read, and that the ones which looked wrong, vague or too sure of themselves were followed up.
- The printed books are not in the repository. Descriptions of what an edition contains were read for sense and consistency, and could not be checked against the books.

## What was found

594 problems are recorded in `BY-TITLE.md`. About twenty-five concern style, layout or quotation marks. The rest are errors of fact, words given to the wrong speaker, events put in the wrong place, miscounts, and claims with nothing to support them. Some of the more serious ones:

- *The Moonstone*: three passages said that the diamond was stolen from Somnauth in the eleventh century. In the novel the moon-god escapes that attack, and the diamond is seized some seven hundred years later.
- *Much Ado About Nothing*: a line of Claudio’s was printed as an example of Beatrice’s anger.
- *Dracula*: a sentence spoken by the dying Quincey Morris was given to Van Helsing.
- M. R. James: the summary of ‘The Stalls of Barchester Cathedral’ described a different plot.
- *Titus Andronicus*: the 1955 production was credited to the Royal Shakespeare Company, which was not founded until 1961.
- *The Rape of the Lock*: Johnson was credited with a judgement in words that are not his. The page now quotes what he wrote.
- *Great Expectations*: Bulwer-Lytton was said to have read the first ending in manuscript. He read it in proof.
- *The House on the Borderland*: the summary stopped at the vision of the end of the world and left out the last five chapters.

The largest single fault was over-interpretation. The close readings and the quotation notes told the reader what a line ‘reveals’ and what the author ‘lets’ it do, and often did not say plainly what happens. All 90 close readings and the quotation notes in all 109 guides were rewritten to say who is speaking, what happens and what the hard words mean.

Other habits of style that were removed wherever they occurred: closing sentences that restate a paragraph as a maxim, contrasts set up only to be knocked down, lists of three abstractions, metaphors that explain nothing, rhetorical questions, and analysis that did not say who was speaking or what was happening.

In eleven guides the lists of evidence quoted the author without quotation marks. About 590 phrases across the site are now marked, each one checked against the text.

The technique named beside a quotation is also the right answer in the technique quiz. All 2,271 labelled quotations were read against their labels, and 642 were changed, because the technique could not be seen in the line or because a right answer was being marked wrong. Another 36 that had no label were given one. 2,020 quotations carry a label now. Seventy-six terms keep their definition and note but have no quotation as an example.

Every guide also prints its own definition of the literary terms it uses. All 746 were read, and 494 were rewritten in plain words because they were abstract, tried to be clever or did not agree with the site’s glossary.

The notes on single chapters and scenes were often lists of images without a verb, which meant nothing to a reader who did not know the book. 485 were rewritten as sentences that say who does what, and several mistakes were corrected on the way. In *A Connecticut Yankee*, for example, two chapters had been given events that belong to the opening section.

The notes on characters, themes and techniques were read again after the close readings had been rewritten, because many still explained what a character ‘represents’ or closed with a clever phrase. Entries in 54 guides and 60 paragraphs on 23 author pages were replaced with short statements of fact.

In the character map each link between two characters is printed beside a name, and many of the old labels did not make sense there: ‘knights him, and comes to lean on him Philip Faulconbridge’. 363 were reworded, and each link now shows both names.

## Before and after

***A Christmas Carol*, the close reading of Scrooge and the collectors**

> Before: Two visitors ask Scrooge to help people in immediate need. He answers with the names of institutions. Dickens lets the short questions reveal a whole habit of thought: distance, bookkeeping and a refusal to see poverty as a claim made by one person upon another.
>
> After: Two men collecting for the poor call at Scrooge’s counting-house on Christmas Eve. He gives them nothing.

***Macbeth*, on ‘Stars, hide your fires’**

> Before: The first thing he does after the obstacle appears is ask the universe to look away. Light and dark run through the whole play as a moral lighting rig, and here Macbeth is operating it himself…
>
> After: Macbeth is speaking aside. Duncan has just said that his son Malcolm will be the next king.

***The Great Gatsby*, on ‘Her voice is full of money’ (a factual error)**

> Before: In Gatsby’s house on the hottest afternoon of the summer, while Daisy is speaking in the next room.
>
> After: Outside the Buchanans’ house, on the hottest afternoon of the summer, while Daisy is indoors getting ready to go to town.

## For the publisher to decide

1. *The Comedy of Errors*: the close reading prints ‘falling there’, as in the Folio; the Project Gutenberg text has ‘failing there’. Which does the Astor edition print?
2. AQA set texts: settled for now. The site’s list was compared with AQA’s specification on 27 December 2026. The six plays and seven novels are the same, and none has a last examination date. The site has no guide to *An Inspector Calls*, and *Animal Farm* has a book page but no guide.
3. *Anne of Green Gables*: the guide quotes a text with British spelling, while the edition keeps the American spelling of 1908.
4. Readings that differ between editions, to be compared with the Astor text: ‘orgiastic’ or ‘orgastic’ (*The Great Gatsby*), ‘handbag’ or ‘hand-bag’ (*The Importance of Being Earnest*), ‘The Customhouse’ or ‘The Custom-House’ (*The Scarlet Letter*), and ‘a woman’s patience’ or ‘a Woman’s patience’ (*The Woman in White*).
5. The Fourth of July collection page does not list *Common Sense and The American Crisis*, although the homepage feature for the season advertises it.
6. `Great Expectations Intro.jpg` is only 100 by 154 pixels. A better original is needed.
7. Eighteen production photographs on seven Shakespeare pages are loaded from the servers of the Royal Shakespeare Company and the Almeida Theatre. Settled: on 27 December 2026 the publisher confirmed that permission has been given.

## Not covered

- Text that is in the repository but on no published page: the long essays in `study/*/index.html` and the copy in `scripts/subject-data.js`. It was not edited, and it should be audited before it is ever published.
- 90 particular uncertainties are listed by title in `BY-TITLE.md`. Most concern stage and film history, the story of a book's publication, or critics who are paraphrased and could not be consulted.
- The seven stories that M. R. James published after his 1925 volume could not be checked against a text.
- Picture credits were checked against the records of the Metropolitan Museum of Art (19 pictures), the Wellcome Collection (4) and Wikimedia Commons (116). The licence and the maker were read for each. About forty of the Wikimedia pictures were also looked at beside their captions; the rest could not be downloaded, because Wikimedia limits automatic requests. Performers in the theatre photographs were checked only against the file names and pages of the Royal Shakespeare Company, and not for every photograph.

## Technical changes

- Thirty-one pictures on twelve book pages that were loaded from other organisations’ servers are now kept on the site, so they cannot disappear when an address changes. `docs/picture-sources.csv` gives the source, maker and licence of each. Another 97 can be copied by running `node scripts/copy-book-pictures.mjs` from an ordinary internet connection; Wikimedia refused the server on which this work was done.
- The 901 links from the site to other sites were tested on 27 December 2026. Thirteen that had moved or stopped working were changed, and one that now leads to a shop was removed. Some sites refuse automatic visitors, so their links could not be tested: the Library of Congress, the National Portrait Gallery, London, and *Britannica* among them.
- Twelve covers were remade at a higher resolution from the original files in the repository, and phones and high-density screens are now given the right size. No cover was redrawn or recoloured.
- Every published page was measured at 320 and 390 pixels wide. On 30 pages a long link or word ran past the edge of the screen and was cut off; all now wrap. No page scrolls sideways.
- Scene labels no longer run into their text on phones, and the collection tiles fit a 320-pixel screen.
- The character map now prints both names on every link; before, some lines stopped short, as in ‘Fred nephew of’.
- In some guides quotations stood out of order within an act. They now follow the order of the play.
- Screens were checked in Chromium at phone sizes, not on physical phones.
- No address, purchasing link, ISBN, price, account function or Astor Pro page was changed.
