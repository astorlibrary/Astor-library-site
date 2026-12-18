# Editorial report: second pass

This goes with the second editorial and design pass on the branch `claude/gifted-brown-tff3p2`. It has two parts.

**Part 1** lists the interface copy removed directly, as the brief allowed: introductions to what is on the page, counts, labels, instructions for clicking, and wording that repeated a heading or a link. Wherever the removed text was more than a label, the original is given here or in the appendices, so any of it can be put back.

**Part 2** covers the literary writing: the introductions, numbered notes, essays and questions of the 90 close readings, and the weekly close reading on the homepage. Each item gives the original wording, the concern and a proposed edit. The proposals cut, qualify or ask for a check against the text. None of them supplies new analysis. Haydn reviewed the report and asked for every proposal to be applied. They were applied on 17 December 2026, and *What was applied*, at the end of Part 2, gives the final wording wherever it differs from the proposal.

The homepage's weekly close reading is built from the close-reading page itself (`scripts/rebuild-home-feature.js` reads `passage-room/<slug>/index.html`). An edit to a reading therefore reaches the homepage at the next rebuild, and nothing needs editing twice.

---

## Part 1. Interface copy removed

### Homepage

- The headline "Classic novels, plays and poems, annotated" is gone. The page's `h1` is now "Astor Library", hidden from sight and kept for screen readers and search engines. Page titles, descriptions and structured data are unchanged.
- One sentence stays: "Complete texts in paperback and hardback, with notes and a summary of every chapter or scene." The search box sits beside it, and the search hint "Or try a line of Macbeth, the Gothic or Austen" is gone.
- The seasonal band lost the following, leaving the collection's title, dates and one line of description:
  - the tagline ("Christmas books · Winter customs · Twelfth Night");
  - "Explore Christmas reading →";
  - "All nine collections".
- The weekly close reading lost its label, "A close reading for the week". It now opens with the quotation itself.
- On the seasonal shelves, six captions that only repeated the book's title were removed:

  | Book | Caption removed |
  |---|---|
  | *American Christmas Stories* | "American Christmas" |
  | *American Ghost Stories* (twice) | "American ghosts" |
  | *Victorian Ghost Stories* | "Victorian ghosts" |
  | *E. F. Benson: Ghost Stories* | "English ghosts" |
  | *M. R. James: Ghost Stories* | "Modern ghost stories" |

  Captions that say why a book belongs to the season were kept, such as "Carol-singers at Mole End", "Snow in the Wild Wood" and "The Porter's equivocator".
- "Open all year" appears once now, beside the season's dates on the homepage. You asked to keep it.

### The Seasonal Library

- The almanac chart is gone. The collections are listed in the order the homepage's calendar uses.
- **Index page.** Removed:
  - the introduction "Nine collections for the seasons and festivals of the year, each printed with pictures from the period.";
  - the counts under each collection ("19 books, 15 close readings" and the others);
  - the word "Picture:" before each credit. The credits themselves are kept.
- **Collection pages.** Removed:
  - the taglines ("Snowbound stories · Northern journeys · Homecoming" and the others);
  - the "Then … and …" lines that followed the opening picks;
  - "The collection stays open all year." on each page;
  - the date and theme lines, such as "5 November · Fireworks, folklore and history";
  - the shelf labels giving collection and format ("American Classics · Paperback and hardback"), which the book pages already carry.
- **Introductions and section notes.** Thirty-five paragraphs that described the books listed beneath them were removed; all are in Appendix A. The facts they held stay on the pages. For example, "Until 1859 the Fifth of November was a day of thanksgiving fixed by Act of Parliament, with its own service in the Prayer Book" is still on the Bonfire Night page, and the sentence on *The Chimes* and *The Haunted Man* is still on the Christmas page.
- **Bonfire Night.** The full sheet of Rowlandson's *Execution of Two Celebrated Enemies of Old England* is no longer shown, because the homepage uses a detail of the same print. Its record, licence and files are kept in `assets/art/inventory.json`, marked `"shown": false` with the reason.

### The nine collection pages

Each lost its introduction, which listed the books shown directly beneath it. The nine originals are in Appendix B. The same introductions also appeared on the page of all nine collections, and are gone there too.

### Library, Shakespeare, hardbacks, writers and search

| Page | Removed |
|---|---|
| All books | "161 Astor editions in nine collections, from Homer to the twentieth century."<br>The count beside "With a study guide". |
| Shakespeare | The introduction (Appendix B).<br>The counts on the genre headings ("Twelve editions").<br>The "↓" arrows. |
| Hardbacks | "21 Astor books in hardback."<br>The side note on each collection, listing its books, such as "Moby-Dick, The Great Gatsby, The Red Badge of Courage…". |
| Writers | "Every writer in the catalogue, with links to their books, guides and study editions."<br>"107 writers, each listed with their books."<br>The count on featured writers. |
| A writer's page | The count line ("Seven books in the Astor catalogue." and the others).<br>The collection name under each book, unless the writer's books span more than one collection. |
| Search | The visible label (kept for screen readers).<br>The descriptions of each kind of result.<br>The counts in the browse list. |

### Close readings

- **The "tap or click" sentence.** Every reading's instructions ended with a sentence on tapping or clicking. In 78 it was "Then tap or click a numbered phrase to read its note."; twelve had longer versions, such as "…to see what his framing adds" (all in Appendix C). The sentence is removed from all 90; the numbered phrases show how they work.
- **Five readings had nothing else in their instructions,** so the instructions are gone on those five:

  | Reading | Instruction removed |
  |---|---|
  | *Hamlet*, "To be, or not to be" | "Read the whole speech once without stopping." |
  | *Huckleberry Finn* | "Read the short passage first." |
  | *Macbeth*, the dagger | "Read the speech once without stopping." |
  | *Macbeth*, "Tomorrow, and tomorrow" | "Read the speech once without stopping." |
  | *Macbeth*, "unsex me here" | "Read the speech once without stopping." |

  The full originals are in Appendix C.
- **Index page.** The rooms are renamed in plain English:
  - "The playhouse" is now "Plays";
  - "The verse room" is now "Poems";
  - "The manuscript room" is now "In the first person";
  - "The prose room" is now "Prose".

  The room descriptions are no longer shown. They remain in the source data, unused.
- **Index page, other removals:**
  - the introduction;
  - the counts beside each room;
  - the visible label on the filter ("Search the close readings" is kept for screen readers).

### Study guides

| Where | Removed |
|---|---|
| Guides index | "Guides to 109 books in the Astor catalogue."<br>The visible "Find a guide" label. |
| Contents page | The roman numerals. |
| Contents notes | "Five acts, scene by scene" (What happens).<br>"22 lines, each with its reference and analysis" (Key quotations).<br>The notes on Characters and Themes, which name what is inside, are kept. |
| Key quotations | The label "Analysis" above each note.<br>The counts in the act-by-act jump links. |
| Quoted lines | No longer set in italic. They are set in roman, as they are in the text, with the rule beside them to mark them as quotation. |

The meta descriptions of the guide pages are unchanged.

### Book pages

The "Study guide", "Revise" and "Study Edition" links lost their one-line descriptions:
- "What happens, the characters, the themes and the key quotations."
- "Ten questions on the book, then quizzes and flashcards on its key lines."
- "Printed for students: the complete text with closer analysis, key quotations and context."
- the stock notes on the Astor edition: "The complete text with notes and context, in every format, with where to buy it." and, for plays, "The complete play with scene summaries, line numbers and notes on the same page, in every format, with where to buy it."

Where a book has its own note on the edition, that note stays. All formats, ISBNs, prices, purchase links and sources are unchanged.

### Explore, My Library and other pages

| Page | Removed |
|---|---|
| Quotations | "Search by word or speaker, or narrow by book, character, theme or technique." |
| Characters | "Pick a book to see how its characters are linked, then choose an act or section to see who is connected at that point." |
| Themes | "Search for a theme or a book. Each theme lists the books that deal with it, with a quotation from each." |
| Timeline | "Every book with a study guide, in order of first publication. Open a book to see its own dates, or switch to every date to see what else was happening at the time."<br>"Jump to a century, or untick a kind of date, to narrow the list."<br>The counts on the century links. |
| Compare | "Choose two books to set their dates, settings and themes next to each other." The sentence on paired lines is kept. |
| Map | "The places where the books are set, on one map. Choose a book or a region to narrow it down." |
| Literary terms | "What each term means, with a line from a book using it." |
| My Library | "Your saved books, reading progress, scores and kept quotations, all stored in this browser."<br>"Saved with the button on any study guide."<br>"The acts and sections you have marked as read."<br>"The last pages you opened on this device." |
| Page not found | "The books, study guides and Revise are all still here." |
| Withdrawn pages | "The page at this address is no longer published. The books, study guides and close readings are all still here." The heading, "This page is no longer published", already says the first sentence. |
| Sign in | "Sign in with the email address used for your account." Text only; nothing in how accounts work was touched. |
| Footer | "Annotated editions of classic novels, plays and poems."<br>"Set in EB Garamond."<br>The line "Corrections and questions to support@astorlibrary.com" stays. |

### Left in place, for you to decide

- **The descriptions of the nine seasonal collections.** These also serve as each page's meta description and structured-data description, so changing them changes search metadata, which the brief asked me to preserve. Five of them end in a phrase that adds nothing. If you agree, the trims below take out only those phrases (shown in brackets):
  - Winter: "New England snow, the Klondike, the Wild Wood and Shakespeare's winter storytelling[, with reading for the long evenings]."
  - Valentine's Day: "Sonnets, Shakespearean comedy and novels of courtship[, with room for difficult choices as well as happy endings]."
  - Summer: "Boats on the Thames, the riverbank, summer resorts and outdoor Shakespeare[: a shelf for long days and holiday reading]."
  - Fourth of July: "American novels, testimony and guides on liberty, slavery, community and national ambition[, for reading around Independence Day]."
  - Autumn: "Sleepy Hollow, ghost-story collections and the history of Bonfire Night[: reading for the weeks when the evenings draw in]."
  - Halloween: "Headless horsemen, haunted houses, vampires and uncanny landscapes[, with the books and guides that explain their literary history]."
- **"Free study guides"** beside the collections on the homepage. You asked to leave it.
- **The wording in Revise and My Library** was touched only lightly, because that area overlaps Astor Pro development. Examples are "One thing at a time" and the score labels.
- **The single sentence of instruction left on 85 close readings,** such as "Notice who is watching whom in every sentence." That is guidance on reading the passage, which the brief asked to keep (see Part 2, D3).

---

## Part 2. The literary writing: flagged, then applied

**Method.** I read the introductions, notes, essays and questions of all 90 close readings and searched them for constructions that tend to mark generated prose. Then I read every match in context. The searches found:

| Pattern | Matches |
|---|---|
| Superlatives that cannot be checked ("the most … in English") | 20 |
| "The reader is made to…" and similar | 13 |
| "Arrives" used figuratively | about 10 |
| "Completes" used to announce a point | 5 |
| "The logic of" | 3 |
| "Never once" | 2 |
| "Does two jobs" | 1 |

Many matches are sound and are not listed. Most of the writing is specific: it quotes the text, dates it and names its sources (Jonson's "mighty line", Greene's parody of *Henry VI*, Marx on *Timon*). The items below are the exceptions.

A pattern on its own is not a fault. The trouble is accumulation: a reader who meets "the most … in English" in one reading in five soon stops believing any of them.

Items are grouped by kind. Within each group, the ones most worth doing come first. Where an item appears on the homepage, that is noted.

### A. Superlatives a reader cannot check

**A1. *The Cricket on the Hearth*, "The kettle began it!": introduction.** This is the current homepage feature.
> Dickens opens a Christmas book by picking a fight with one of his own characters about which household object started singing first. It is a joke, a piece of narrative theory, and the warmest first sentence he ever wrote.

*Concern.* The second sentence is a list of three that ends in a claim nobody can test ("the warmest first sentence he ever wrote"). "Narrative theory" is a large name for the joke about where a story begins, and note 5 uses the same term again: "The paragraph ends with narrative theory disguised as a domestic joke…". The first sentence already does the work.

*Proposal.*
- Cut the second sentence of the introduction.
- In note 5, cut "narrative theory disguised as", leaving "The paragraph ends with a domestic joke: a story must begin at the beginning, and the beginning is the kettle."

**A2. *Doctor Faustus*, "Was this the face": introduction and note 1.** This is also a homepage feature.
> What he says to her is the most famous praise of beauty in English drama, and every image in it is on fire.

Note 1:
> The most famous compliment in English drama measures beauty in warships.

*Concern.* The same superlative appears twice, a few lines apart. "Every image in it is on fire" is not quite true; see B1.

*Proposal.* Keep "most famous" in one place at most, preferably neither. Cut "and every image in it is on fire" from the introduction, because the essay makes the point with its evidence.

**A3. *Henry V*, "We few, we happy few": introduction.** This is a homepage feature.
> …and answers with the most effective piece of persuasion in English drama.

*Concern.* "Most effective" cannot be measured, and is an odd claim for a speech whose effect is written into the play.

*Proposal.* End the clause at "and answers him". The next sentence ("It even tells the men, quite openly, how the story of this day will be improved in the telling") is the real hook.

**A4. *Richard II*, "This sceptred isle": introduction.** This is a homepage feature.
> The most quoted praise of England in the language is the first half of an accusation: twenty lines of glory suspended in mid-sentence, waiting for a verb that arrives like a verdict.

*Concern.* The observation about structure is good and checkable: the speech holds back its main verb, "Is now leased out", for twenty lines. The superlative and "arrives like a verdict" are decoration around it. Note 5 uses "verdict" again.

*Proposal.* Change "The most quoted praise of England in the language" to "Gaunt's praise of England". Cut "like a verdict".

**A5. *The Wind in the Willows*, "The Piper at the Gates of Dawn": introduction.** This is a homepage feature.
> It may be the strangest, most rapturous chapter in English children's literature, and it ends by taking the memory away.

*Concern.* The superlative is hedged and still unprovable. The essay calls the "gift of forgetfulness" "the chapter's deepest and strangest idea", so "strangest" appears twice.

*Proposal.* Cut "It may be the strangest, most rapturous chapter in English children's literature, and", leaving "It ends by taking the memory away."

**A6. *Cymbeline*, "Fear no more the heat o' the sun": introduction.**
> Out of that tangle Shakespeare made the most beautiful dirge in English.

*Concern.* This is taste stated as fact.

*Proposal.* "Out of that tangle Shakespeare made a dirge." Or cut the sentence; the first sentence of the introduction stands on its own.

**A7. *Timon of Athens*, gold: introduction.**
> …and instead of rejoicing delivers one of the most savage accounts of money ever put on a stage. Karl Marx later quoted it at length.

*Concern.* The superlative is weaker than the fact that follows it.

*Proposal.* Change it to "…and instead of rejoicing curses it." Keep "Karl Marx later quoted it at length."

**A8. *Troilus and Cressida*, "degree": the question.**
> The speech is perhaps the greatest defence of hierarchy in English, spoken by a schemer to justify a trick. Can an argument be true when the man making it is not?

*Concern.* A classroom question that hands down a ranking before it asks anything.

*Proposal.* Change "perhaps the greatest defence" to "a famous defence".

**A9. *Twelfth Night*, "If music be the food of love": essay.**
> Illyria may be the most musical of Shakespeare's comedy worlds (Feste sings for every household), and the play ends with a song.

*Proposal.* Change it to "Illyria is full of music (Feste sings for every household), and the play ends with a song."

**A10. Yeats, "The Second Coming": essay.**
> "The Second Coming" may be the most quoted poem in English of the twentieth century, and it is quoted almost entirely in fragments…

*Concern.* The useful observation is the second half.

*Proposal.* Change it to "'The Second Coming' is quoted almost entirely in fragments…"

**A11. *The Picture of Dorian Gray*, the Preface: essay.**
> Read alone, the Preface is the most quotable statement of aestheticism in English.

*Proposal.* Cut the sentence, or change "the most quotable" to "a much-quoted".

**A12. *Gulliver's Travels*, "odious vermin": note 5.**
> It is one of the most contemptuous sentences in English, and Swift assigns it to the most admirable ruler in the book.

*Proposal.* Change it to "Swift gives the sentence to the most admirable ruler in the book." The point is who says it.

Not flagged: *The Prince*, "One of the most notorious sentences in political thought is hedged on every side." The sentence's notoriety is a fact about its reception, and the introduction goes straight on to qualify it.

### B. Claims to check against the printed text

**B1. *Doctor Faustus*: introduction, essay and note 6.**
- Introduction: "every image in it is on fire".
- Essay: "Every term of the praise is catastrophic."
- Note 6 heading: "Every comparison ends in ruin".

*Concern.* Most of the images are of burning and ruin (the ships, the towers, Semele). But the speech also has "fairer than the evening air / Clad in the beauty of a thousand stars", which is neither. A student who notices that will distrust the rest.

*Proposal.* Check all three against the speech as printed. Where "every" fails, change it to "most", or name the images it covers.

**B2. *Hamlet*, "To be, or not to be": introduction.** This is a homepage feature.
> …and they never once say "I".

*Checked.* This is accurate. Note 1 limits the claim to the thirty-three lines of the soliloquy ("never uses 'I' or 'me'"), and note 8 deals with "Be all my sins remember'd" in the greeting to Ophelia.

*Proposal.* None needed. Dropping "once" would take the emphasis out, if you want it out.

**B3. *The War of the Worlds*, the opening: essay.**
> The alien-invasion novel, invented here in its modern form, arrives with its moral already installed…

*Concern.* "Invented here" is an origin claim. Invasion fiction was a popular genre from Chesney's *The Battle of Dorking* (1871), and Wells is usually credited with the alien version of it. "In its modern form" hedges without saying what the form is. "Already installed" is a machine metaphor that does not fit the sentence.

*Proposal.* Change it to "Wells's novel has its moral from the first page:…", or attribute the origin claim. Cut "arrives with its moral already installed".

### C. Abstract phrasing in the notes

**C1. *Macbeth*, the dagger: note 2.** This is a homepage feature.
> The attempt to touch is a test, but its grammar also begins a relation with the weapon.

*Concern.* "Begins a relation with the weapon" is abstract. The concrete fact, that Macbeth addresses the dagger as "thou", is in note 3.

*Proposal.* Cut the sentence. The note ends cleanly on "'Let me' can sound like permission as well as intention."

**C2. *Macbeth*, the dagger: note 3.**
> "Creation" gives the brain productive power.

*Concern.* This paraphrases the heading ("The mind makes what it calls false") in critical jargon, and the next sentence makes the point plainly.

*Proposal.* Cut the sentence.

**C3. *Henry V*: note 2.**
> The mock confession does two jobs: it makes ambition sound like piety, and it reminds the army…

*Proposal.* Cut "does two jobs:", leaving "The mock confession makes ambition sound like piety, and reminds the army…".

**C4. Sentences that announce a point the next sentence makes.**
- *Doctor Faustus*, essay: "Nothing in the play argues against this speech; the speech argues against itself. Its placement completes the judgement."
- *The War of the Worlds*, essay: "The ending completes the logic of the opening."

*Proposal.* Cut the announcing sentences ("Its placement completes the judgement." and "The ending completes the logic of the opening."). Both paragraphs go straight on to make the point. The *Faustus* antithesis can stay if you like it.

**C5. *The Metamorphosis*: essay.**
> …follows the logic of a household adjusting to an inconvenience.

*Proposal.* Cut "the logic of".

**C6. *The Rime of the Ancient Mariner*: essay.**
> The poem never says what the punishment is for, exactly, since it was only a bird, and that openness drives it.

*Proposal.* Cut "and that openness drives it". The sentence ends well on "only a bird".

### D. Habits that recur across readings

**D1. "The reader is made to…".** There are thirteen of these. The construction suits a reading where the reader's work is the point, such as *The Moonstone*'s competing witnesses. It is too frequent elsewhere, and two readings use it twice:
- *The Fly*, introduction: "the story ends in a forgetting so complete that the reader has to carry the grief the character has lost".
- *The Fly*, essay: "What the reader is left holding is the memory the character cannot find…". This repeats the introduction; keep one of the two.
- *The Scarlet Letter*, essay: "The reader learns the book's method before meeting its people."
- *The Scarlet Letter*, note 5: "…and the reader is made the final court, starting here, at the door."
- Also used in:
  - *The Cricket on the Hearth*, note 2;
  - *Gulliver's Travels*, essay;
  - *The Metamorphosis*, essay;
  - *The Moonstone*, essay;
  - *Pamela*, note 4;
  - *Sleepy Hollow*, essay;
  - *Uncle Tom's Cabin*, note 5;
  - *Utopia*, note 2.

*Proposal.* Use it at most once per reading. Where it repeats, keep the more specific instance.

**D2. "Arrives".** About ten figurative uses, for example:
- "self-knowledge arrives grammatically" (*Great Expectations*);
- "self-knowledge arrives with the loss of everything" (*Henry VIII*);
- "the audit arrives at its finding" (*The Merchant of Venice*);
- "the answer arrives in the same breath" (*Much Ado*);
- "the famous conclusion arrives wrapped in conditions" (*The Prince*);
- "dread and comfort arrive together" (*The Wind in the Willows*);
- "grace that arrives after the damage" (*The Winter's Tale*);
- "the participles and dashes arrive faster" (*Uncle Tom's Cabin*);
- plus *Richard II* and *The War of the Worlds* above.

Each is fine alone; together they are a tic.

*Proposal.* Keep the literal uses and two or three of the figurative ones. Use "comes" or recast the rest.

**D3. The instruction sentence.** Each of the 85 readings that keep instructions opens with an imperative. By first word: Read 30, Notice 15, Watch 11, Keep 8, Hear 4, Follow 4, others 13. Most say something particular to the passage, such as:
- "Read the first sentence to its full stop: it is ten lines long and contains the whole poem."
- "Keep a running total; the scene is arithmetic."

Those are guidance worth keeping. The weakness is the uniform form, not the content.

*Proposal.* Leave them, or vary the form where a statement would do ("Every judgement here comes through Watson" rather than "Keep in mind that every judgement comes through Watson").

**D4. Questions that answer themselves.** The question at the foot of each reading works best when it is open. Apart from *Troilus* (A8), they are generally sound. Worth a read-through with this in mind when the readings are next revised.

---

## What was applied

On Haydn's instruction, every proposal in A, B1, B3, C, D1 and D2 was applied to the close-reading pages. The homepage features, the close-readings index and the card copy were rebuilt from them. B2, D3 and D4 proposed no change.

Where a proposal offered a choice, or the sentence needed a word changed to read properly, the final wording is:

- **A2, *Doctor Faustus*.** Neither superlative is kept. The introduction now ends at "…to bring him Helen of Troy." Note 1 begins "The compliment measures beauty in warships."
- **A4, *Richard II*.** "…waiting for a verb." The whole of "that arrives like a verdict" is cut, which also removes one of the D2 uses.
- **A5, *The Wind in the Willows*.** "The chapter ends by taking the memory away." On its own, "It" would have referred to nothing.
- **A6, *Cymbeline*.** The sentence is cut. The first sentence already calls the song a funeral song.
- **A8, *Troilus and Cressida*.** "The speech is a famous defence of hierarchy, spoken by a schemer to justify a trick." "In English" went with the superlative.
- **A11, *The Picture of Dorian Gray*.** "Read alone, the Preface is a much-quoted statement of aestheticism." Cutting the sentence would have broken its pair, "Read against its novel…".
- **B1, *Doctor Faustus*.** Checked against the speech as printed:
  - "Fairer than the evening air / Clad in the beauty of a thousand stars" is neither fire nor ruin.
  - The essay now reads "Most terms of the praise are catastrophic."
  - Note 6 is headed "The myths end in ruin", since the note covers Semele and Arethusa.
- **B3, *The War of the Worlds*.** "Wells's novel has its moral from the first page: the Martians are…"
- **C5, *The Metamorphosis*.** "…relief at his death is that of a household adjusting to an inconvenience." Cutting only "the logic of" left "follows a household", which reads as if the family comes after one.
- **D1, *The Fly* and *The Scarlet Letter*.**
  - *The Fly*: the introduction now ends "…and the story ends in a forgetting." The essay keeps its sentence about the last line.
  - *The Scarlet Letter*: the essay loses "The reader learns the book's method before meeting its people." Note 5 keeps "the reader is made the final court".
- **D2, "arrives".**
  - Changed to "comes" in six places: *Henry VIII* (note 6), *Much Ado* (note 2), *The Prince* (note 2), *The Winter's Tale* (essay), *Uncle Tom's Cabin* (note 4) and *King John* (essay).
  - Kept as figurative uses: *Great Expectations* ("Self-knowledge arrives grammatically"), *The Wind in the Willows* ("dread and comfort arrive together") and *Macbeth* ("Blood arrives last").
  - Also kept: the literal uses, and "arrives at its finding".

Two cards on the close-readings index repeated the same claims and were changed to match:

| Card | Was | Now |
|---|---|---|
| *Cymbeline* | "Perhaps the most beautiful dirge in English, sung over someone who is not dead." | "A dirge sung over someone who is not dead." |
| *Doctor Faustus* | "The most famous praise of beauty in English drama is made entirely of burning things." | "Praise of beauty made largely of burning things." |

None of the meta descriptions carried the flagged wording, so they are unchanged.

The study guides were outside this report. At Haydn's request, the one line there that repeated a claim edited here was changed to match. The *Doctor Faustus* guide's key quotations now begin "The compliment is a question, and its measure of beauty is a fleet of warships." The rest of the guides are unchanged.

Anything in Part 1 can be restored from the appendices.

---

## Appendix A. Seasonal introductions and section notes removed

Grouped by collection. "Introduction" marks the opening paragraphs; otherwise the heading the note sat under is given.

### Autumn

- **Introduction.** Autumn’s shelf begins with stories that suit an evening’s reading: Irving’s Headless Horseman, American and Victorian ghost fiction, and the investigations of Carnacki. Longer supernatural tales take the reader from the Danube to a remote Irish house.
- **Introduction.** The books come from the American, Victorian and Modern Classics collections. The Halloween collection explains how older stories came to be linked with October, and A Victorian Bonfire Night follows the changing customs of the Fifth of November. Both draw on historical sources.
- **Ghost stories for an autumn evening.** Pick a single story from a collection, or read one writer through a whole volume. There are American stories, Victorian ghosts, M. R. James’s antiquarian tales and Carnacki’s investigations.
- **Strange places and uncertain witnesses.** Rivers, forests, country houses and isolated rooms give these stories their settings.
- **October into November.** Read about the Fifth of November through Victorian fiction, folklore and contemporary reporting, then continue with longer Gothic fiction for the dark evenings.

### Halloween

- **Introduction.** Start with Sleepy Hollow and Other American Halloween Stories: twelve complete stories whose later seasonal associations are explained alongside their original publication histories. Add Victorian and American anthologies, the ghost stories of M. R. James and E. F. Benson, Poe’s tales and Hodgson’s Carnacki investigations.
- **Introduction.** The longer-reading shelves include Dracula, Carmilla, Frankenstein and works in which the evidence of a haunting remains contested. Close readings offer shorter starting points for a class, reading group or evening at home.
- **The Halloween story shelf.** Anthologies and author collections make it possible to choose one complete story for a reading session. The dedicated Halloween anthology also traces how familiar October imagery became attached to earlier literature.
- **Haunted rooms, rivers and forests.** Novellas and short fiction with close attention to place, testimony and the limits of explanation. The Blackwood and Hodgson editions include publication history and researched context.
- **Gothic novels and transformations.** Two vampire stories, a scientific creation, a divided identity and a supernatural portrait give five ways into Gothic fiction. Wuthering Heights adds a ghost bound up with family history and with competing narrators.
- **Supernatural drama and verse.** For a change of form, read Marlowe’s drama of a pact with the devil or Coleridge’s narrative poem of an extraordinary voyage. These are selections for supernatural reading, each with its own literary and religious context.

### Bonfire Night

- **Introduction.** This short collection is built round A Victorian Bonfire Night, which prints nineteenth-century fiction, essays, folklore and reporting with new historical chapters on the Plot, its commemoration, bonfire societies, food, fireworks and policing.
- **The history of the Fifth.** The dedicated anthology follows the festival through Victorian writing and documented local customs.
- **Shakespeare and the early Stuart context.** Macbeth has a royal murder, a disputed succession and a porter who jokes about an equivocator. Choose the annotated play or the expanded scholarly edition; the guides below cover its text and history.

### Christmas

- **Introduction.** The Christmas collection brings together the dedicated seasonal books in the Astor catalogue: four individual Dickens Christmas books, their collected edition, American Christmas Stories and the cultural history A Victorian Christmas.
- **Introduction.** Two older Christmas entertainments, the ghost story told by the fire and the festive comedy, have shelves of their own. There are also close readings and the study edition of A Christmas Carol.
- **Christmas collections and customs.** Dickens at Christmas has four of his Christmas books in one volume. American Christmas Stories has eight stories and a poem, and A Victorian Christmas is a history of trees, cards, crackers, food, work, charity and Christmas publishing.
- **Dickens’s Christmas books.** Each is published in its own volume, with its own notes.

### Winter

- **Introduction.** These books make winter weather, northern travel or the winter household part of their subject. Wharton’s Ethan Frome places its central story in snowbound New England; Jack London’s novels follow working animals through the northern gold-rush world; Shelley’s Frankenstein begins and ends within an Arctic expedition.
- **Introduction.** A second shelf has shorter readings about rooms, firesides and remembered homes, among them Grahame’s Wild Wood and Mole’s return, Coleridge’s ‘Frost at Midnight’ and the winter’s tale Mamillius begins to tell in Shakespeare’s late play.

### Spring

- **The season in the novels.** Grahame opens with the Mole’s spring-cleaning, Montgomery gives a chapter to the Canadian spring, Hardy sends Tess to the dairy in May and Austen brings Darcy to Rosings for Easter. Werther’s first letter is dated 4 May.

### Summer

- **Introduction.** These books are set in summer places: a Thames boating holiday, the riverbank in The Wind in the Willows, children out of doors, lakes and gardens. Several novels follow the social life of a summer visit or a resort.
- **Introduction.** The Shakespeare shelf has a wood near Athens, the Forest of Arden and Prospero’s island, for theatre companies and reading groups.
- **Rivers, railways and childhood adventures.** Start with Jerome’s comic Thames journey, Grahame’s riverbank, the children beside Nesbit’s railway or Twain’s Mississippi town.
- **Summer places and social lives.** The shelf runs from Montgomery’s Canadian landscapes to the summer resort of The Awakening, the Long Island summer of The Great Gatsby and the June day of Woolf’s Mrs Dalloway. In all of them, leisure also involves work, money, family and social rules.
- **Shakespeare outdoors.** The expanded Midsummer edition adds scholarly material on the same play.

### Valentine's Day

- **Introduction.** These are poems, plays and novels about courtship and love. Each of Shakespeare’s sonnets can be read on its own; the comedies have mistaken identities, overheard conversations and quarrels about what lovers expect; the novels show how money and family shape a marriage.
- **Introduction.** Not every book here ends happily. The comedies and courtship novels come first; the last group is for love that ends in loss, coercion or disappointment.
- **Poems and comic courtship.** Read a single sonnet, a comedy of overhearing and self-correction, or a play where disguise confuses who is pursuing whom.
- **Courtship, families and social rules.** Austen’s marriages involve family income, inheritance and judgement. Montgomery and Brontë give their heroines different circumstances in which to make a choice; Wilde makes a comedy of eligibility and engagements.

### The Fourth of July

- **Introduction.** This list is for the Fourth of July and for the American writers who asked what freedom meant and who was left out of it. It starts with Frederick Douglass’s Narrative, then nineteenth-century abolitionist fiction and Twain’s novels about slavery, identity and moral judgement.
- **Introduction.** The wider shelf takes in American communities, the Civil War, work at sea and the later pursuit of wealth.
- **Liberty, slavery and testimony.** Read Douglass’s first autobiography with Stowe’s abolitionist novel and Twain’s later fiction about slavery, racial classification and individual judgement. They were written decades apart, in different forms and for different purposes.
- **Communities, reform and independence.** These novels are about a Puritan colony, a Mississippi childhood, a Yankee who takes nineteenth-century technology to King Arthur’s court, and a woman’s claims within marriage and social convention.
- **War, work and national ambition.** Crane’s Civil War novel, Melville’s whaling voyage and Fitzgerald’s Long Island society are about war, work, wealth and the promises made about America’s future.

## Appendix B. Collection introductions removed

**Ancient & Epic.** Homer’s Iliad and Odyssey in Samuel Butler’s prose, and Virgil’s Aeneid in John Dryden’s verse. The Iliad covers a few weeks of the Trojan War and the anger of Achilles; the Odyssey is the long way home; the Aeneid follows Aeneas from burning Troy to Italy.

**Renaissance & Early Modern.** Tudor verse, political thought, tragedy and epic: Skelton’s poems, More’s Utopia, Machiavelli’s The Prince, Marlowe’s Doctor Faustus, Webster’s The Duchess of Malfi, Milton’s Paradise Lost and the writings of Charles I. Most of them are about who holds power, and how.

**Shakespeare.** All thirty-seven plays and the poems in the standard Astor editions. The longer scholarly editions, and the plays once printed under Shakespeare’s name (the Apocrypha), have shelves of their own.

**Restoration & Enlightenment.** Behn’s Oroonoko, Defoe’s Robinson Crusoe, Swift’s Gulliver’s Travels and Richardson’s Pamela: an enslaved prince, a castaway, a satire dressed as a travel book, and a servant’s letters. Between them they show the English novel taking shape.

**Romantic & Regency.** Goethe’s Werther, Wordsworth and Coleridge’s Lyrical Ballads, Coleridge’s poems and Ancient Mariner, the last book of poems Keats published, two of Austen’s novels and Mary Shelley’s Frankenstein. Austen’s courtships answer to money and inheritance; Shelley’s creature learns to speak, and accuses the man who made him.

**Victorian.** Dickens’s Christmas books and Great Expectations, Charlotte Brontë’s Jane Eyre and Emily Brontë’s Wuthering Heights, Hardy’s Tess of the d’Urbervilles, Wilkie Collins’s The Woman in White and The Moonstone, Stevenson’s Jekyll and Hyde, Stoker’s Dracula, Wilde’s Dorian Gray and The Importance of Being Earnest, Conan Doyle’s Sherlock Holmes, Wells’s The War of the Worlds, Henry James’s The Turn of the Screw and Ibsen’s A Doll’s House, with Victorian ghost stories and the comedy of Three Men in a Boat and The Diary of a Nobody.

**American.** American books from Hawthorne and Poe to Fitzgerald and Claude McKay: slavery and freedom in Douglass, Stowe and Twain, the sea in Moby-Dick and a Wall Street office in Bartleby, the Civil War in The Red Badge of Courage, the Klondike in Jack London, Harlem after the First World War in Home to Harlem, and ghost stories and Christmas stories from American magazines.

**Modern.** Books from the turn of the twentieth century onwards: Kafka’s The Metamorphosis, Joyce’s Dubliners, Shaw’s Pygmalion, Woolf’s Mrs Dalloway, To the Lighthouse and A Room of One’s Own, Yeats’s The Tower, Wilfred Owen’s war poems, Chesterton, Mansfield and Orwell’s Animal Farm, with ghost stories by M. R. James and Algernon Blackwood and children’s classics from The Railway Children to The Wind in the Willows.

**Russian.** Dostoevsky’s White Nights, Notes from Underground and The Brothers Karamazov, Tolstoy’s The Death of Ivan Ilyich and Gogol’s The Overcoat, in complete texts with explanatory notes and historical context.

## Appendix C. Close-reading instructions removed

In 78 of the 90 readings the removed sentence was the same: "Then tap or click a numbered phrase to read its note." The others are listed below, with the five readings whose instructions are now gone altogether. All 90 originals are in `removed-copy.json` beside this report.

- `christmas-carol-prisons`: "Notice who speaks in statements and who answers in questions. Then tap or click a numbered phrase to follow the distance Scrooge places between himself and the poor."
- `doctor-faustus-thousand-ships`: "Read the speech once for its music, which is real. Then tap or click a numbered phrase and watch what the images actually do."
- `douglass-pathway-freedom`: "Notice how Auld’s attempt to close off knowledge becomes knowledge itself. Then tap or click the numbered phrases to follow Douglass’s reasoning."
- `frankenstein-adam`: "Begin with the relationship each pronoun establishes: “I”, “thy”, “thou”. Then tap or click a numbered phrase to follow the creature’s argument."
- `huckleberry-finn-apology`: "Read the short passage first. Then tap or click the numbered phrases to follow the delay, the apology and the limits of Huck’s change."
- `jekyll-duality`: "Read Jekyll’s claim once as an argument. Then tap or click a numbered phrase and watch how the argument shifts."
- `moby-dick-call-me-ishmael`: "Listen for how casually Ishmael addresses you while describing a serious need. Then tap or click a numbered phrase to see what the voice tells and withholds."
- `odyssey-olive-bed`: "Look for acts of making as well as signs of love. Then tap or click a numbered phrase to see why the bed proves identity."
- `othello-trifles-proof`: "Follow the movement from a small object to certainty. Then tap or click a numbered phrase to see how Iago describes jealousy as a change in the reader of evidence."
- `pride-prejudice-self-knowledge`: "Follow what Elizabeth physically does with the letter. Then tap or click a numbered phrase to see how rereading becomes self-correction."
- `sherlock-holmes-scandal`: "Keep in mind that every judgement comes through Watson. Then tap or click a numbered phrase to see what his framing adds."
- `uncle-toms-cabin-ice`: "Follow the verbs. Then tap or click a numbered phrase to see how the passage moves between the pursuer’s view, the narrator’s religious language and Eliza’s injured body."
- `hamlet-to-be` (instructions removed): "Read the whole speech once without stopping. Then tap or click a numbered phrase to read its note."
- `macbeth-is-this-a-dagger` (instructions removed): "Read the speech once without stopping. Then tap or click a numbered phrase to read its note."
- `macbeth-tomorrow-and-tomorrow` (instructions removed): "Read the speech once without stopping. Then tap or click a numbered phrase to read its note."
- `macbeth-unsex-me-here` (instructions removed): "Read the speech once without stopping. Then tap or click a numbered phrase to read its note."
