const collections = {
  ancient: {
    collection: 'Ancient & Epic',
    collectionHref: '/ancient-epic/',
    collectionFile: 'ancient-epic/index.html'
  },
  renaissance: {
    collection: 'Renaissance & Early Modern',
    collectionHref: '/renaissance-early-modern/',
    collectionFile: 'renaissance-early-modern/index.html'
  },
  restoration: {
    collection: 'Restoration & Enlightenment',
    collectionHref: '/restoration-enlightenment/',
    collectionFile: 'restoration-enlightenment/index.html'
  },
  romantic: {
    collection: 'Romantic & Regency',
    collectionHref: '/romantic-regency/',
    collectionFile: 'romantic-regency/index.html'
  },
  victorian: {
    collection: 'Victorian',
    collectionHref: '/victorian/',
    collectionFile: 'victorian/index.html'
  },
  american: {
    collection: 'American Classics',
    collectionHref: '/american/',
    collectionFile: 'american/index.html'
  },
  modern: {
    collection: 'Modern Classics',
    collectionHref: '/modern/',
    collectionFile: 'modern/index.html'
  }
};

function inCollection(key, book) {
  return Object.assign({}, collections[key], book);
}

const books = [
  inCollection('victorian', {
    slug: 'victorian-ghost-stories',
    title: 'Victorian Ghost Stories',
    author: 'Elizabeth Gaskell, Charles Dickens and others',
    image: 'Victorian Ghost Stories Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/victorian-ghost-stories',
    label: 'Annotated collection · 1844–1901',
    deck: 'Elizabeth Gaskell was paid £10 for ‘The Old Nurse’s Story’, written for the Christmas number of Household Words in 1852. It opens this collection of eight Victorian ghost stories and four poems, which ends with Bram Stoker’s ‘The Judge’s House’, alongside documents from the séances and the Society for Psychical Research.',
    editionIncludes: [
      'Eight complete stories and four complete poems',
      'Explanatory notes and historical context',
      'A Victorian ghost-story chronology',
      'Documents on spiritualism and psychical research'
    ],
    facts: [
      { label: 'Eight stories', text: 'The collection runs from The Old Nurse’s Story to The Judge’s House.' },
      { label: 'Four poems', text: 'Complete poems sit beside the prose.' },
      { label: '1844–1901', text: 'The collection brings together stories, poems and documents across these years.' },
      { label: 'Documentary context', text: 'Spiritualism and psychical research are represented through historical documents.' }
    ],
    overview: [
      'Victorian Ghost Stories follows the supernatural across the second half of the nineteenth century. Haunted rooms, uncanny journeys and disturbed domestic spaces are placed beside the historical conditions in which Victorian readers encountered them.',
      'The eight complete stories are ‘The Old Nurse’s Story’, ‘The Haunted and the Haunters’, ‘The Cold Embrace’, ‘The Phantom Coach’, ‘The Signal-Man’, ‘The Open Door’, ‘Man-Size in Marble’ and ‘The Judge’s House’.',
      'Four complete poems extend the collection beyond short fiction. Together, the poetry and prose show how apparitions, warnings, haunted houses, railway danger and the return of the dead moved between literary forms.',
      'A chronology and documentary material on spiritualism and psychical research place the stories beside changing efforts to investigate, report and explain supernatural experience.'
    ],
    editorial: [
      'The stories and poems are printed complete. Notes explain unfamiliar references and give the historical background without breaking into the texts.',
      'The fiction, the poetry and the documents are kept apart, so the literary ghosts can be read beside what people were writing about séances and psychical research at the same time.'
    ],
    topics: [
      { title: 'Haunted places', body: 'Houses, roads and railway lines, the most familiar Victorian places, are where the danger comes from.' },
      { title: 'Seeing and believing', body: 'The stories test testimony and perception while the documents show how supernatural claims were discussed outside fiction.' },
      { title: 'A changing tradition', body: 'The chronology makes it possible to follow the ghost story across more than half a century of Victorian publishing.' }
    ]
  }),
  inCollection('american', {
    slug: 'the-yellow-wallpaper-and-the-giant-wistaria',
    title: 'The Yellow Wall-Paper and The Giant Wistaria',
    author: 'Charlotte Perkins Gilman',
    image: 'The Yellow Paper and The Giant Wistaria Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-yellow-wallpaper-and-the-giant-wistaria',
    label: 'Two stories · 1891–92',
    deck: 'Charlotte Perkins Gilman’s two stories appeared in the New England Magazine seven months apart, ‘The Giant Wistaria’ in June 1891 and ‘The Yellow Wall-Paper’ in January 1892. One is a ghost story about an old colonial house; the other is about a woman shut in a nursery on her doctor-husband’s orders. The notes record where the surviving texts differ.',
    editionIncludes: [
      'Explanatory footnotes',
      'Historical and biographical context',
      'Publication and reception history',
      'Textual variants and evidence-based notes'
    ],
    facts: [
      { label: 'Seven months apart', text: 'The two stories appeared close together in 1891–92.' },
      { label: 'Shared periodical', text: 'Both were published in The New England Magazine.' },
      { label: 'Textual evidence', text: 'The edition records important differences between surviving versions.' },
      { label: 'Claims checked', text: 'Frequently repeated statements about The Yellow Wall-Paper are examined against evidence.' }
    ],
    overview: [
      'The Yellow Wall-Paper and The Giant Wistaria were published only seven months apart in The New England Magazine in 1891–92. Reading them together restores a connection created by their original periodical setting.',
      'The edition places both stories in Gilman’s historical and biographical world. Concise material explains the rest cure, marriage law and the practical organisation of domestic life.',
      'Victorian wallpaper is treated as a material object and a historical reference, not merely as a modern critical symbol detached from the story’s setting.',
      'Publication history and textual notes record significant differences among surviving versions and separate documented evidence from claims that have acquired authority through repetition.'
    ],
    editorial: [
      'Footnotes explain period language and references. Longer sections give the biographical, legal, medical and domestic background to the two stories.',
      'Where the texts differ, or a story told about the stories cannot be proved, the notes say so.'
    ],
    topics: [
      { title: 'Domestic authority', body: 'Marriage, medical advice and the organisation of the home shape how each story’s events can be read.' },
      { title: 'Periodical publication', body: 'Their appearance in the same magazine within seven months gives the paired edition a precise historical basis.' },
      { title: 'Text and repetition', body: 'Variant texts and frequently repeated claims show how a story’s public history can change after publication.' }
    ]
  }),
  inCollection('restoration', {
    slug: 'oroonoko',
    title: 'Oroonoko',
    author: 'Aphra Behn',
    image: 'Oroonoko Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/oroonoko',
    label: 'Novel · 1688',
    deck: 'Oroonoko, an African prince, is tricked aboard an English ship, sold into slavery in Surinam and reunited there with Imoinda, the wife he thought was dead. Aphra Behn published the story in 1688 and claimed to have seen much of it herself, in the colony, as a young woman.',
    editionIncludes: [
      'Original explanatory notes throughout',
      'Story summaries and historical context',
      'Essays on Surinam, slavery and Coramantien',
      'Chronology, glossary and documented sources'
    ],
    facts: [
      { label: '1688', text: 'Oroonoko was first published in this year.' },
      { label: 'First-edition basis', text: 'Substantive wording is retained while spelling, punctuation and capitalisation are modernised.' },
      { label: 'Fourteen parts', text: 'Editorial divisions make Behn’s continuous narrative easier to navigate.' },
      { label: 'Evidence tested', text: 'The supporting material examines the disputed evidence for Behn’s visit to Surinam.' }
    ],
    overview: [
      'Published in 1688, Oroonoko tells the story of an African prince betrayed by an English slave-trading captain and transported to the colony of Surinam.',
      'Oroonoko is reunited with Imoinda, but repeated promises of freedom are not honoured. When Imoinda becomes pregnant, he leads a rising against the plantation regime.',
      'The rebellion begins a sequence of betrayal and violence that ends in one of Restoration fiction’s most disturbing conclusions.',
      'The edition follows the first edition in substantive wording while modernising spelling, punctuation and capitalisation. Fourteen editorial parts provide reference points in the otherwise continuous narrative.'
    ],
    editorial: [
      'The text is modernised, with notes and summaries, a chronology, a glossary and sources for the history.',
      'The essays cover Behn’s disputed visit to Surinam, the real colonists named in the book, Willoughbyland, the seventeenth-century slave trade, Coramantien, and the later life of the story on the stage and in print.'
    ],
    topics: [
      { title: 'Promise and betrayal', body: 'Commercial and colonial authority repeatedly makes promises of freedom that it has the power to break.' },
      { title: 'Narrative and evidence', body: 'The edition distinguishes the story’s claim to witnessed history from the disputed record of Behn’s life.' },
      { title: 'Surinam and Coramantien', body: 'The geographical contexts connect the narrative to English colonisation and Atlantic slave trading.' }
    ]
  }),
  inCollection('modern', {
    slug: 'michael-robartes-and-the-dancer',
    title: 'Michael Robartes and the Dancer',
    author: 'W. B. Yeats',
    image: 'Michael Robartes Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/michael-robartes-and-the-dancer',
    label: 'Poetry collection · 1921',
    deck: 'Fifteen poems by Yeats, printed by the Cuala Press, which his sisters ran, in a small edition dated 1920. ‘Easter, 1916’ and ‘The Second Coming’ are among them. This edition follows the Cuala text and puts the changes Yeats made later in the notes.',
    editionIncludes: [
      'Original explanatory notes throughout',
      'Poem summaries and historical context',
      'Chronology, recurring terms and further reading',
      'A table of first-edition and later readings'
    ],
    facts: [
      { label: 'Fifteen poems', text: 'The collection includes Easter, 1916, The Second Coming and A Prayer for My Daughter.' },
      { label: 'Cuala Press', text: 'It was printed in 1920 and published in 1921.' },
      { label: 'Four hundred copies', text: 'The original Cuala edition was limited to this number.' },
      { label: 'Original readings', text: 'The Cuala wording is retained where Yeats later revised the poems.' }
    ],
    overview: [
      'Printed by the Cuala Press in 1920 and published in 1921, Michael Robartes and the Dancer contains fifteen poems from a decisive period in Yeats’s work.',
      'The collection includes Easter, 1916, The Second Coming, The Rose Tree, On a Political Prisoner and A Prayer for My Daughter.',
      'The original Cuala edition was limited to four hundred copies. The National Library of Ireland confirms both the size of the printing and the All Souls’ Day 1920 colophon.',
      'This edition follows the Cuala text without modernising spelling or punctuation. Yeats’s Preface and two Notes are preserved, while a table records significant readings that he later changed.'
    ],
    editorial: [
      'The poems keep the wording of the Cuala Press edition, including the early readings in “The Second Coming”, with line numbers, summaries and explanatory notes.',
      'The historical material covers the Easter Rising and Irish politics, Yeats’s marriage and the automatic writing, the figure of Michael Robartes, A Vision, Ballylee and the making of the collection.'
    ],
    topics: [
      { title: 'Poems in their first book', body: 'The edition restores readings later altered by Yeats and records their subsequent history openly.' },
      { title: 'Ireland and revolution', body: 'The Easter Rising and its political aftermath provide necessary contexts for several poems.' },
      { title: 'Private systems', body: 'Marriage, automatic writing, Michael Robartes and A Vision connect personal history to Yeats’s developing symbolic thought.' }
    ]
  }),
  inCollection('romantic', {
    slug: 'lyrical-ballads',
    title: 'Lyrical Ballads',
    author: 'William Wordsworth and Samuel Taylor Coleridge',
    image: 'Lyrical Ballads Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/lyrical-ballads',
    label: 'Selected poetry · 1798 / 1800',
    deck: 'In 1798 Wordsworth and Coleridge published a small book of poems in Bristol without their names on it. It opened with ‘The Rime of the Ancyent Marinere’ and closed with ‘Tintern Abbey’. This edition prints thirty-six poems from the 1798 and 1800 editions as they first appeared, including Coleridge’s original spelling of the Mariner.',
    editionIncludes: [
      'Thirty-six poems selected from the 1798 and 1800 editions',
      'Original explanatory notes and poem summaries',
      'Historical, biographical and publication context',
      'Chronology, glossary and documented sources'
    ],
    facts: [
      { label: '1798', text: 'Lyrical Ballads was first published anonymously.' },
      { label: 'Thirty-six poems', text: 'The Astor edition draws from the 1798 and 1800 contents.' },
      { label: 'Original Rime', text: 'Coleridge’s 1798 spelling of the Ancyent Marinere is preserved.' },
      { label: 'Selected edition', text: 'The volume does not claim to reproduce the complete contents of both early editions.' }
    ],
    overview: [
      '<em>Lyrical Ballads</em> was first published anonymously in 1798. Most of the poems are by Wordsworth, and Coleridge contributed four, including the longest.',
      'The selection includes Coleridge’s original 1798 Rime of the Ancyent Marinere alongside Wordsworth’s ‘We Are Seven’, ‘The Thorn’, ‘The Idiot Boy’ and ‘Tintern Abbey’.',
      'The Lucy poems, ‘Nutting’, ‘The Old Cumberland Beggar’ and ‘Michael’ represent the enlarged 1800 edition. Each work appears in the form in which it first entered Lyrical Ballads.',
      'Original notes and summaries trace unfamiliar words, people, books, landscapes and events, while supporting essays explain the collaboration, publication, reception and later history of the poems.'
    ],
    editorial: [
      'Spelling, punctuation and capitals follow the 1798 or 1800 text; the poets’ later revisions are not used.',
      'This is a selection of thirty-six poems, and the introduction says so. It gives the sources and the history of the two early editions.'
    ],
    topics: [
      { title: 'First forms', body: 'Wordsworth and Coleridge both revised their poems for later editions. The first versions show what readers in 1798 and 1800 actually saw.' },
      { title: 'Two poets', body: 'Poems by Coleridge and Wordsworth are printed together, as they were in the original volumes.' },
      { title: 'Place and encounter', body: 'Many of the poems describe a meeting on a road or in a field, and are set in places that Wordsworth knew.' }
    ]
  }),
  inCollection('american', {
    slug: 'ethan-frome',
    title: 'Ethan Frome',
    author: 'Edith Wharton',
    image: 'Ethan Frome Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/ethan-frome',
    label: 'Novel · 1911',
    deck: 'A young engineer spending a winter in the Massachusetts village of Starkfield notices Ethan Frome, lame and bent at fifty-two, and wants to know what happened to him. The story he pieces together goes back twenty-four years, to Ethan’s sickly wife, Zeena, and her young cousin, Mattie Silver. Edith Wharton published it in 1911.',
    editionIncludes: [
      'Original explanatory footnotes throughout',
      'Chapter summaries and researched historical context',
      'Essays on New England life, work, marriage and medicine',
      'Glossary, chronology, sources and reception history'
    ],
    facts: [
      { label: '1911', text: 'The edition follows the first Scribner book text.' },
      { label: 'Twenty-four years', text: 'The engineer’s reconstruction returns to Ethan’s life at twenty-eight.' },
      { label: 'Earlier Hiver', text: 'The novel grew from a French exercise Wharton had written before it.' },
      { label: 'Lenox, 1904', text: 'A serious coasting accident is documented, but Wharton did not claim it as her source.' }
    ],
    overview: [
      'An unnamed engineer spends a winter in Starkfield and becomes interested in Ethan Frome, a scarred and lame man whose history the villagers seem unwilling to explain in full.',
      'The main story takes place twenty-four years earlier. Ethan is twenty-eight and lives on a failing farm with his wife, Zeena, who is seven years older than he is and always ill. They are short of money and have little to say to each other.',
      'Zeena’s young cousin Mattie Silver lives with them and helps in the house, and Ethan falls in love with her. The farm is mortgaged, neither he nor Mattie has any savings, and she has no other home to go to.',
      'The novel was published in 1911. It grew from a French exercise, Hiver, that Wharton had written some years before, and drew on her knowledge of the Berkshires. A sledding accident at Lenox in 1904 has often been connected with its ending, though Wharton did not say that it was her source.'
    ],
    editorial: [
      'The text is Scribner’s of 1911. Its spelling and punctuation, and the phonetic spelling of Starkfield speech, are kept; only obvious misprints are corrected.',
      'The notes and essays explain rural work and debt, the geography of the Berkshires, winter travel, patent medicines, medical care, marriage and divorce, and the novel’s adaptations and reception.'
    ],
    topics: [
      { title: 'Confinement', body: 'Ethan is tied to Starkfield by debt, by the work of the farm and the mill, and by a wife who depends on him.' },
      { title: 'The narrator’s reconstruction', body: 'The engineer pieces Ethan’s history together from what different people tell him.' },
      { title: 'Starkfield winter', body: 'Snow stops work, blocks the roads and keeps the three people at the farm indoors together.' }
    ]
  }),
  inCollection('victorian', {
    slug: 'dickens-at-christmas',
    title: 'Dickens at Christmas',
    author: 'Charles Dickens',
    image: 'Dickens at Christmas Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/dickens-at-christmas',
    label: 'Four Christmas books · 1843–48',
    deck: 'Dickens wrote five Christmas books between 1843 and 1848, and four of them are here: A Christmas Carol, The Chimes, The Cricket on the Hearth and The Haunted Man. The fifth, The Battle of Life (1846), is the only one without a supernatural visitor, and it is not included.',
    editionIncludes: [
      'Four complete and unabridged Dickens Christmas books',
      'An original introduction and individual book headnotes',
      'Chapter summaries and historical context',
      'Notes, glossary, chronology and further reading'
    ],
    facts: [
      { label: '1843–48', text: 'Dickens published five short Christmas books during these years.' },
      { label: 'Four books', text: 'This collection reprints four of the five complete and unabridged.' },
      { label: 'Begins with Scrooge', text: 'A Christmas Carol opens the volume.' },
      { label: 'Ends with memory', text: 'The Haunted Man closes it with Redlaw’s bargain to forget sorrow.' }
    ],
    overview: [
      'Between 1843 and 1848, Dickens published five short books for the Christmas market. This collection brings together four of them as complete, unabridged texts.',
      'A Christmas Carol follows Scrooge through memory, present responsibility and a possible future; The Chimes shows Trotty Veck the consequences of treating poverty as moral failure.',
      'The Cricket on the Hearth turns on marriage, trust, misunderstanding and reconciliation around the Peerybingle household.',
      'The Haunted Man and the Ghost’s Bargain gives Redlaw the power to forget sorrow, only for the loss of painful memory to destroy sympathy for other people.'
    ],
    editorial: [
      'An introduction, and a headnote before each book, say when and how it first appeared. Each book is then printed complete.',
      'Chapter summaries, notes and historical context make it easy to compare how four supernatural and domestic plots keep returning to poverty, family, memory and what people owe one another.'
    ],
    topics: [
      { title: 'Four Christmas forms', body: 'The volume makes it possible to compare structures and supernatural devices across Dickens’s short seasonal books.' },
      { title: 'Poverty and judgement', body: 'A Christmas Carol and The Chimes show respectable people blaming the poor for being poor.' },
      { title: 'Memory and sympathy', body: 'Recollection supports change in Scrooge’s story and becomes the explicit subject of Redlaw’s bargain.' }
    ]
  }),
  inCollection('renaissance', {
    slug: 'charles-i-selected-writings',
    title: 'Charles I: Selected Writings',
    author: 'Charles I and contemporaries',
    image: 'Charles I selected Writings Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/charles-i-selected-writings',
    label: 'Primary documents · 1620s–1649',
    deck: 'Seventeen documents from the reign of Charles I: letters to Henrietta Maria, his answers to the Petition of Right, papers captured at Naseby, the death warrant and the speech he made on the scaffold in January 1649. A last section looks at whether he really wrote Eikon Basilike, the book published in his name after his death.',
    editionIncludes: [
      'Seventeen primary documents from the reign',
      'Original notes and historical context',
      'Chronology, people guide and source notes',
      'Clear authorship and provenance for every document'
    ],
    facts: [
      { label: 'Seventeen documents', text: 'The selection reaches from private letters to the scaffold speech.' },
      { label: '1620s–1649', text: 'The sequence follows conflict through the king’s execution.' },
      { label: 'Naseby papers', text: 'Confidential instructions captured after the battle are included.' },
      { label: 'Disputed authorship', text: 'A final section examines the attribution of Eikon Basilike.' }
    ],
    overview: [
      'Charles I: Selected Writings presents a documentary history of a contested reign from the disputes of the 1620s to the king’s execution in 1649.',
      'The seventeen selections include private letters to Henrietta Maria, two royal answers to the Petition of Right and the Declaration of Sports.',
      'Later documents include the Answer to the Nineteen Propositions, instructions captured at Naseby, exchanges from the High Court of Justice, the death warrant and the scaffold speech.',
      'A final section looks at the disputed authorship of Eikon Basilike.'
    ],
    editorial: [
      'Each document is labelled as the king’s own writing, a formal text drafted for him, a report of what he said, or a doubtful attribution, and its source is given.',
      'Notes explain people, places, law, Parliament, religion and seventeenth-century terms. The wording of the sources is kept.'
    ],
    topics: [
      { title: 'Royal voice and drafting', body: 'The edition distinguishes what Charles wrote personally from official texts composed in his name.' },
      { title: 'Crown and Parliament', body: 'The sequence records constitutional and religious conflict through the documents produced by it.' },
      { title: 'Trial and memory', body: 'Court exchanges, execution papers and Eikon Basilike show the struggle to define Charles at the end of the reign.' }
    ]
  }),
  inCollection('modern', {
    slug: 'anne-of-green-gables',
    title: 'Anne of Green Gables',
    author: 'L. M. Montgomery',
    image: 'Anne of Green Gables Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/anne-of-green-gables',
    label: 'Novel · 1908',
    deck: 'Matthew and Marilla Cuthbert, a brother and sister who have never married, send for a boy from an orphanage to help on their Prince Edward Island farm. They get Anne Shirley, eleven, red-haired and unable to stop talking. It was L. M. Montgomery’s first novel, published in 1908.',
    editionIncludes: [
      'Explanatory footnotes throughout',
      'Chapter summaries and historical context',
      'Original essays on Prince Edward Island and the 1890s',
      'Chronology and publication history'
    ],
    facts: [
      { label: '1908', text: 'Anne of Green Gables was first published in this year.' },
      { label: 'Eleven years old', text: 'Anne is eleven when she is sent to the Cuthberts by mistake.' },
      { label: 'First-edition text', text: 'The text keeps Montgomery’s spelling, contractions, dialect and punctuation as they were printed in 1908.' },
      { label: 'Every chapter', text: 'Each chapter is followed by a summary, The Story So Far, and by notes on its historical background.' }
    ],
    overview: [
      'Anne of Green Gables follows eleven-year-old Anne Shirley after she is mistakenly sent to Matthew and Marilla Cuthbert at their Prince Edward Island farm.',
      'The edition follows the first-edition text. Montgomery’s American spelling, contractions, dialect and punctuation remain, with only evident typographical errors corrected.',
      'Footnotes identify quotations, unfamiliar words, people and historical references. Each chapter ends with a concise Story So Far and a Context section.',
      'Original essays examine Montgomery’s life, the writing and publication of the novel, Prince Edward Island, farming, schooling, religion, women’s opportunities, orphan children and domestic labour.'
    ],
    editorial: [
      'Montgomery’s spelling, punctuation and dialogue follow the first edition and are not converted to later or British usage. Notes identify her references.',
      'Each chapter is followed by a short recap and, separately, notes on its setting in the 1890s.'
    ],
    topics: [
      { title: 'Anne and the Cuthberts', body: 'How do Matthew and Marilla each come to feel differently about the girl who was sent to them by mistake?' },
      { title: 'Prince Edward Island', body: 'The notes explain what is said about farming, school, church and housekeeping on Prince Edward Island in the 1890s.' },
      { title: 'Language retained', body: 'Each of the characters has a way of speaking. Matthew’s ‘Well now’ and Mrs Lynde’s ‘that’s what’ are the easiest to recognise.' }
    ]
  }),
  inCollection('victorian', {
    slug: 'alices-adventures-in-wonderland',
    title: 'Alice’s Adventures in Wonderland',
    author: 'Lewis Carroll',
    image: "Alice's Adventures in Wonderland Main Cover.png",
    purchaseUrl: 'https://astorlibrary.com/go/alices-adventures-in-wonderland',
    label: 'Novel · 1865',
    deck: 'Charles Dodgson first told the story to the three Liddell sisters on a boat trip up the Thames on 4 July 1862, and later wrote it out for Alice as Alice’s Adventures Under Ground. This edition prints his final revised text, with notes on the Victorian poems he parodies and the Oxford people behind the characters.',
    editionIncludes: [
      'Explanatory footnotes throughout',
      'Chapter recaps and Victorian context',
      'Original essays on Carroll and the book’s history',
      'Comparisons with Alice’s Adventures Under Ground'
    ],
    facts: [
      { label: '1865', text: 'Alice’s Adventures in Wonderland was first published in this year.' },
      { label: 'Final revised text', text: 'The edition follows Carroll’s last revised wording.' },
      { label: 'Earlier manuscript', text: 'Notes compare the published book with <em>Alice’s Adventures Under Ground</em>.' },
      { label: 'Tenniel and Oxford', text: 'The introduction covers Tenniel’s illustrations and the Oxford of Carroll and the Liddells.' }
    ],
    overview: [
      'First published in 1865, Alice’s Adventures in Wonderland became one of the defining works of children’s fantasy.',
      'This edition follows Carroll’s final revised text.',
      'Explanatory notes identify Victorian language, customs, poems and references whose original familiarity can no longer be assumed.',
      'Original essays follow the unusual publication history, Oxford setting, John Tenniel’s illustrations and Alice’s Adventures Under Ground, the earlier manuscript from which the published novel developed.'
    ],
    editorial: [
      'The text is the last that Carroll revised, and the recaps and notes are printed separately from it.',
      'The edition gives the history of the book’s publication, and compares it with the manuscript, <em>Alice’s Adventures Under Ground</em>, so that readers can see what Carroll added.'
    ],
    topics: [
      { title: 'Poems and customs', body: 'The notes identify the poems that Carroll is parodying, and explain phrases and customs that have been forgotten.' },
      { title: 'The manuscript', body: 'Comparisons with <em>Under Ground</em> show which episodes were added for publication.' },
      { title: 'Words and pictures', body: 'Tenniel worked closely with Carroll, who had drawn his own pictures for the manuscript.' }
    ]
  }),
  inCollection('victorian', {
    slug: 'a-victorian-bonfire-night',
    title: 'A Victorian Bonfire Night',
    author: 'James Orchard Halliwell, Douglas Jerrold and others',
    image: 'A Victorian Bonfire Night Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/a-victorian-bonfire-night',
    label: 'Annotated cultural history',
    deck: 'Until 1859 the Fifth of November was a day of thanksgiving fixed by Act of Parliament, with its own service in the Prayer Book. This collection gathers Victorian stories, essays, folklore and newspaper reports from the years when it became something else: children with guys, bonfire societies, fireworks and bonfire toffee.',
    editionIncludes: [
      'Original historical notes and context throughout',
      'A Bonfire Night chronology and glossary',
      'Victorian fiction, essays, folklore and newspaper reporting',
      'Source notes on fireworks, riots, food and popular custom'
    ],
    facts: [
      { label: 'Nineteenth century', text: 'The collection follows the changing Fifth of November across the Victorian period.' },
      { label: '1859', text: 'The edition explains the repeal of the 1606 statutory observance.' },
      { label: 'Mixed sources', text: 'Fiction, essays, folklore and an 1888 newspaper survey are included.' },
      { label: 'Regional customs', text: 'Lewes, Guildford, food, policing and carnival traditions receive documented treatment.' }
    ],
    overview: [
      'A Victorian Bonfire Night traces the Fifth of November through the nineteenth century, as statutory Protestant observance increasingly gave way to children’s customs, organised bonfire societies, commercial fireworks and public entertainment.',
      'The primary texts include James Orchard Halliwell’s Fifth of November rhyme, Douglas Jerrold’s recollections, four chapters from William Harrison Ainsworth’s Guy Fawkes, Francis Edward Paget’s The Bonfire and Robert Chambers’s account of Guy Fawkes’s Day.',
      'T. F. Thiselton-Dyer’s regional customs, Thomas Hardy’s Egdon Heath bonfire chapter from The Return of the Native and an 1888 provincial newspaper survey extend the record across genre and place.',
      'Original chapters examine the Plot, legislation and repeal, pope-burning, the Guy, fuel gathering, firework manufacture, the Papal Aggression, disturbances, parkin, bonfire toffee, policing and regional carnival.'
    ],
    editorial: [
      'Notes and source statements make clear which pieces are reprinted Victorian writing and which are new chapters on the law, manufacture, food and public order.',
      'The chronology and glossary show what stayed the same and what changed. The nineteenth-century festival was not kept the same way everywhere, and the book does not pretend it was.'
    ],
    topics: [
      { title: 'Observance and entertainment', body: 'Religious commemoration changes as children’s customs, fireworks and organised public celebration become more prominent.' },
      { title: 'Regional Bonfire Night', body: 'Local customs and disturbances show that the Fifth of November did not develop identically across Britain.' },
      { title: 'Fire, food and regulation', body: 'Manufacture, policing, parkin and bonfire toffee connect spectacle to work, law and local economy.' }
    ]
  }),
  inCollection('modern', {
    slug: 'a-room-of-ones-own',
    title: 'A Room of One’s Own',
    author: 'Virginia Woolf',
    image: "A Room of One's Own Main COver.png",
    purchaseUrl: 'https://astorlibrary.com/go/a-room-of-ones-own',
    label: 'Essay · 1929',
    deck: '‘A woman must have money and a room of her own if she is to write fiction.’ Woolf first made the argument in two lectures at Newnham and Girton in October 1928 and published it the following year. On the way she gives Shakespeare a gifted sister, Judith, and asks what would have become of her.',
    editionIncludes: [
      'Original explanatory notes throughout',
      'Chapter summaries and historical context',
      'Essays on education, money, law and publishing',
      'Glossary, chronology and documented sources'
    ],
    facts: [
      { label: 'October 1928', text: 'The book grew from papers delivered to women students at Newnham and Girton Colleges, Cambridge.' },
      { label: 'Six parts', text: 'Woolf develops the argument through a deliberately mixed form.' },
      { label: 'Five hundred a year', text: 'Independent income and private space become practical conditions of intellectual freedom.' },
      { label: 'Notes distinguished', text: 'Woolf’s own notes remain separate from the additional editorial annotations.' }
    ],
    overview: [
      'A Room of One’s Own is about the conditions a woman needs in order to write. It grew from papers Woolf delivered to women students at Cambridge in October 1928.',
      'An unnamed narrator moves through the invented Oxbridge, the women’s college of Fernham, the British Museum and English literary history. Fact, fiction, biography and speculation are deliberately combined.',
      'The argument joins intellectual freedom to material circumstances: independent income and private space. It considers women’s exclusion from universities, libraries, property, earnings and much of the historical record.',
      'Woolf invents Judith Shakespeare and turns to Aphra Behn, Austen, the Brontës, George Eliot and contemporary women novelists before ending with the androgynous mind and an appeal to her student audience to write.'
    ],
    editorial: [
      'Woolf’s spelling, punctuation and italics are kept, and her own notes are marked off from the new ones. Each of the essay’s six chapters is followed by a summary and contextual notes.',
      'Notes and essays identify the people, books, laws, institutions and sums of money Woolf mentions, and say where she invents or combines figures and places. The supporting material follows her lectures at Newnham and Girton, the writing of the book and its publication by the Hogarth Press, women’s access to universities, marriage, property, work and the vote, and what five hundred a year meant.'
    ],
    topics: [
      { title: 'Material freedom', body: 'Money, rooms, education and legal rights determine who has time, privacy and authority to write.' },
      { title: 'Fact mixed with fiction', body: 'The unnamed narrator and invented figures let Woolf go beyond the limits of an ordinary academic argument.' },
      { title: 'Women in literary history', body: 'Libraries, historical records and publishing structures shape which lives and works can be recovered.' }
    ]
  })
];

const hardbacks = [
  {
    href: '/books/a-victorian-bonfire-night/',
    slug: 'a-victorian-bonfire-night',
    title: 'A Victorian Bonfire Night',
    author: 'James Orchard Halliwell, Douglas Jerrold and others',
    collection: 'Victorian',
    collectionHref: '/victorian/',
    image: 'Victorian Bonfire Night Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/a-victorian-bonfire-night-hardback',
    paperbackImage: 'A Victorian Bonfire Night Main Cover.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/a-victorian-bonfire-night',
    deck: 'Guy Fawkes Night in Victorian stories, folklore and newspaper reports, with chapters on the Plot, the Guy, fireworks and bonfire toffee.',
    editorial: 'The same contents as the paperback, bound in hardback.'
  },
  {
    href: '/books/the-odyssey/',
    slug: 'the-odyssey',
    title: 'The Odyssey',
    author: 'Homer, translated by Samuel Butler',
    collection: 'Ancient & Epic',
    collectionHref: '/ancient-epic/',
    image: 'The Odyssey Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-odyssey-hardback',
    paperbackImage: 'The Odyssey.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/the-odyssey',
    deck: 'Odysseus’s ten years trying to get home to Ithaca, in Samuel Butler’s prose translation.',
    editorial: 'The paperback’s translation, summaries and notes.'
  },
  {
    href: '/books/the-iliad/',
    slug: 'the-iliad',
    title: 'The Iliad',
    author: 'Homer, translated by Samuel Butler',
    collection: 'Ancient & Epic',
    collectionHref: '/ancient-epic/',
    image: 'The Iliad Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-iliad-hardback',
    paperbackImage: 'The Iliad.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/the-iliad',
    deck: 'The anger of Achilles in the tenth year of the Trojan War, in Samuel Butler’s prose translation.',
    editorial: 'The same text and notes as the paperback.'
  },
  {
    href: '/books/the-aeneid/',
    slug: 'the-aeneid',
    title: 'The Aeneid',
    author: 'Virgil, translated by John Dryden',
    collection: 'Ancient & Epic',
    collectionHref: '/ancient-epic/',
    image: 'The Aeneid Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-aeneid-hardback',
    paperbackImage: 'The Aeneid.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/the-aeneid',
    deck: 'Aeneas’s journey from Troy to Italy, in John Dryden’s verse translation of 1697.',
    editorial: 'Dryden’s translation with the paperback’s notes.'
  },
  {
    href: '/books/sleepy-hollow-and-other-stories/',
    slug: 'sleepy-hollow-and-other-stories',
    title: 'Sleepy Hollow and Other American Halloween Stories',
    author: 'Washington Irving, Edgar Allan Poe and others',
    collection: 'American Classics',
    collectionHref: '/american/',
    image: 'Sleepy Hollow and other American Halloween Stories Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/sleepy-hollow-and-other-stories-hardback',
    paperbackImage: 'Sleepy Hollow Main Cover.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/sleepy-hollow-and-other-stories',
    deck: 'Twelve American stories that Halloween later adopted, from Irving’s headless horseman to Lovecraft’s ‘The Outsider’.',
    editorial: 'The paperback’s stories, notes and history.'
  },
  {
    href: '/books/shakespeares-sonnets/',
    slug: 'shakespeares-sonnets',
    title: 'Shakespeare’s Sonnets',
    author: 'William Shakespeare',
    collection: 'Shakespeare',
    collectionHref: '/shakespeare/',
    image: "Shakespeare's Sonnets Hardback.png",
    purchaseUrl: 'https://astorlibrary.com/go/shakespeares-sonnets-hardback',
    paperbackImage: "Shakespeare's Sonnets Main Cover.png",
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/shakespeares-sonnets',
    deck: 'All 154 sonnets in the 1609 order, one to a page, with notes underneath.',
    editorial: 'The same notes as the paperback.'
  },
  {
    href: '/books/dorian-gray/',
    slug: 'dorian-gray',
    title: 'The Picture of Dorian Gray',
    author: 'Oscar Wilde',
    collection: 'Victorian',
    collectionHref: '/victorian/',
    image: 'Picture of Dorian Gray Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/dorian-gray-hardback',
    paperbackImage: 'Picture of Dorian Gray.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/dorian-gray',
    deck: 'Wilde’s only novel, with the differences between the 1890 magazine text and the 1891 book.',
    editorial: 'Identical inside to the paperback.'
  },
  {
    href: '/books/the-great-gatsby/',
    slug: 'the-great-gatsby',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    collection: 'American Classics',
    collectionHref: '/american/',
    image: 'The Great gatsby Hardcover (Replacement).png',
    purchaseUrl: 'https://astorlibrary.com/go/the-great-gatsby-hardback',
    paperbackImage: 'The Great Gatsby Main Cover.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/the-great-gatsby',
    deck: 'Fitzgerald’s first-edition text, with footnotes and chapter recaps.',
    editorial: 'The same annotated text as the paperback.'
  },
  {
    href: '/books/dickens-at-christmas/',
    slug: 'dickens-at-christmas',
    title: 'Dickens at Christmas',
    author: 'Charles Dickens',
    collection: 'Victorian',
    collectionHref: '/victorian/',
    image: 'Dickens at Christmas Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/dickens-at-christmas-hardback',
    paperbackImage: 'Dickens at Christmas Main Cover.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/dickens-at-christmas',
    deck: 'A Christmas Carol, The Chimes, The Cricket on the Hearth and The Haunted Man in one volume.',
    editorial: 'The paperback’s headnotes, summaries and notes.'
  },
  {
    href: '/books/a-victorian-christmas/',
    slug: 'a-victorian-christmas',
    title: 'A Victorian Christmas',
    author: 'Astor Library',
    collection: 'Victorian',
    collectionHref: '/victorian/',
    image: 'A Victorian Christmas Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/a-victorian-christmas-hardback',
    paperbackImage: 'A Victorian Christmas Main Cover.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/a-victorian-christmas',
    deck: 'How the Victorians made Christmas, from the first card in 1843 to the Christmas numbers of the magazines.',
    editorial: 'Identical inside to the paperback.'
  }
];

const remainingBooks = [
  inCollection('victorian', {
    slug: 'the-woman-in-white',
    title: 'The Woman in White',
    author: 'Wilkie Collins',
    image: 'The Woman in White Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-woman-in-white',
    label: 'Novel · 1859–60 / 1861 text',
    deck: 'Walking back to London late at night, the drawing master Walter Hartright meets a young woman dressed entirely in white who has escaped from an asylum. She looks very like his new pupil, Laura Fairlie, who is engaged to Sir Percival Glyde. Wilkie Collins’s novel ran in All the Year Round in 1859–60.',
    editionIncludes: [
      'Explanatory footnotes throughout',
      'Historical context and original essays',
      'Publication history and textual notes',
      'Victorian law, property and asylum background'
    ],
    facts: [
      { label: '1859–60', text: 'The Woman in White was first published in serial form.' },
      { label: '1861 text', text: 'This edition follows Collins’s revised text.' },
      { label: 'Many witnesses', text: 'The investigation is assembled through a famous multiple-narrator structure.' },
      { label: 'Law and confinement', text: 'Marriage, property, identity and asylum history are central to the contextual material.' }
    ],
    overview: [
      'Walter Hartright’s encounter with a mysterious woman begins an investigation into concealed identity and a conspiracy organised through marriage, inheritance and unequal power.',
      'The story moves through the testimonies of people connected to the case. Each of its narrators has a memory and an interest of their own, and the novel uses that.',
      'First published in 1859–60, the novel was subsequently revised by Collins. This edition follows the revised 1861 text and records relevant publication and textual history.',
      'Notes and essays explain Victorian society, law, language and institutions, including the property rules and asylum practices behind the novel’s central conflicts.'
    ],
    editorial: [
      'The text is Collins’s revised version of 1861. Short footnotes supply what a nineteenth-century reader would have known without being told.',
      'The essays connect the serial publication and the many narrators to the legal, social and institutional pressures the conspiracy depends on.'
    ],
    topics: [
      { title: 'Evidence and narration', body: 'Each witness controls part of the record, and the investigation consists of putting their accounts together.' },
      { title: 'Marriage and property', body: 'Legal identity and financial control give the conspiracy its practical means.' },
      { title: 'Institutions and power', body: 'The asylum and the law can preserve a false identity when authority accepts the wrong account.' }
    ]
  }),
  inCollection('modern', {
    slug: 'the-wind-in-the-willows',
    title: 'The Wind in the Willows',
    author: 'Kenneth Grahame',
    image: 'The Wind in the Willows - Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-wind-in-the-willows',
    label: 'Novel · 1908',
    deck: 'Mole gives up his spring-cleaning, meets the Water Rat on the riverbank and goes for a row. Before long they are trying to save Toad from his passion for motor cars. Kenneth Grahame, Secretary of the Bank of England, began the stories as bedtime tales for his son, and the book came out in 1908.',
    editionIncludes: [
      'Explanatory footnotes throughout',
      'Chapter summaries and historical context',
      'Original essays on Grahame and the book’s history',
      'Edwardian background to river, road and railway life'
    ],
    facts: [
      { label: '1908', text: 'The Wind in the Willows was first published in the Edwardian period.' },
      { label: 'Four friends', text: 'Mole, Rat, Badger and Toad lead the book’s connected adventures.' },
      { label: 'Text preserved', text: 'Grahame’s spelling and punctuation are retained.' },
      { label: 'Changing transport', text: 'Road, rail and river life receive specific historical explanation.' }
    ],
    overview: [
      'The Wind in the Willows follows Mole, Rat, Badger and Toad through riverbank picnics, the Wild Wood, motor-car disasters and the eventual battle for Toad Hall.',
      'The book’s movement between home, river, road and railway belongs to the changing transport world of 1908. Toad’s enthusiasms are therefore placed in an Edwardian material setting as well as a comic one.',
      'This edition preserves Grahame’s spelling and punctuation. Footnotes explain unfamiliar language, money, transport, law and institutions without modernising the literary text.',
      'Chapter recaps support the sequence of events, while original essays introduce Grahame, the book’s publication history and the Edwardian background to its landscapes and machines.'
    ],
    editorial: [
      'Grahame’s spelling and punctuation are left as they were in 1908. The notes concentrate on details that have become less familiar since then.',
      'Chapter summaries and essays connect the animals’ adventures to the history of river travel, roads, motor cars, railways, money and the law.'
    ],
    topics: [
      { title: 'Home and wandering', body: 'The riverbank and Toad Hall provide centres of belonging against repeated departures and returns.' },
      { title: 'Old roads and new machines', body: 'Boats, carts, trains and motor cars place the story inside a changing transport culture.' },
      { title: 'Friendship and correction', body: 'Mole, Rat and Badger repeatedly try to contain the consequences of Toad’s enthusiasms.' }
    ]
  }),
  inCollection('victorian', {
    slug: 'the-moonstone',
    title: 'The Moonstone',
    author: 'Wilkie Collins',
    image: 'The Moonstone Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-moonstone',
    label: 'Novel · 1868',
    deck: 'On her eighteenth birthday Rachel Verinder is given a great yellow diamond, taken from India when Seringapatam was stormed in 1799. By the next morning it has gone from her room. The story is told by a series of witnesses; the first long account is by the family’s old steward, Gabriel Betteredge, who consults Robinson Crusoe in every crisis.',
    editionIncludes: [
      'Explanatory footnotes throughout',
      'Historical context and original essays',
      'Publication history and reception',
      'A glossary of Victorian terms and references'
    ],
    facts: [
      { label: '1868', text: 'The Moonstone was first published in this year.' },
      { label: 'Many accounts', text: 'The disappearance is reconstructed through connected testimonies.' },
      { label: 'Text preserved', text: 'Collins’s text is retained while unfamiliar references are annotated.' },
      { label: 'A real history', text: 'The edition examines the history behind the diamond at the centre of the novel.' }
    ],
    overview: [
      'The Moonstone begins with the disappearance of a priceless diamond and follows the investigation through the accounts of people connected to the household and the case.',
      'The testimonies make interpretation part of the plot. Each narrator contributes information through a distinct voice, position and understanding of events.',
      'This edition preserves Collins’s text while explaining unfamiliar language, historical references, British India and the practices of Victorian policing.',
      'Original essays examine the novel’s serial publication, sources, reception and place in the development of detective fiction, together with the real history behind its famous diamond.'
    ],
    editorial: [
      'Footnotes and a glossary explain terms and references. The narrators’ different voices are left as Collins wrote them.',
      'The historical sections connect the investigation at the Verinders’ house to British India, policing, reading in weekly parts and the early conventions of detective fiction.'
    ],
    topics: [
      { title: 'Testimony and character', body: 'The solution develops through accounts whose voices reveal the witnesses as well as the evidence.' },
      { title: 'Empire and possession', body: 'The diamond’s history links an English household to British India and contested ownership.' },
      { title: 'Making detective fiction', body: 'Investigation, clues and competing explanations are read beside the novel’s publication history and reception.' }
    ]
  }),
  inCollection('modern', {
    slug: 'the-metamorphosis',
    title: 'The Metamorphosis',
    author: 'Franz Kafka, translated by Ian Johnston',
    image: 'The Metamorphosis Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-metamorphosis',
    label: 'Novella · 1915',
    deck: 'Gregor Samsa, a travelling salesman, wakes one morning changed into a huge insect, and his first worry is that he has missed his train. Kafka’s story was published in 1915. Astor uses Ian Johnston’s translation, which calls the creature a ‘monstrous verminous bug’.',
    editionIncludes: [
      'Original explanatory footnotes throughout',
      'Historical and biographical context',
      'Essays on work, family, Prague and social insurance',
      'Glossary, chronology and translation history'
    ],
    facts: [
      { label: 'Twenty-one days', text: 'Kafka wrote Die Verwandlung in 1912.' },
      { label: '1915', text: 'The work was first published three years after it was written.' },
      { label: 'Ian Johnston', text: 'The edition uses his student translation, released into the public domain in January 1999.' },
      { label: 'Sixteen corrections', text: 'Evident typographical errors were checked against Kafka’s German and corrected.' }
    ],
    overview: [
      'Gregor Samsa wakes from uneasy dreams and finds that he has been transformed into what Ian Johnston translates as a “monstrous verminous bug”. His immediate concern is missing work as a commercial traveller.',
      'Gregor supports his parents and younger sister through a job he despises because the family is indebted to his employer. When he misses his train, a senior representative of the firm comes to the flat to investigate.',
      'As Gregor is confined to his room, the household’s economic structure changes. His father returns to work, his mother takes in sewing, Grete becomes a shop assistant, servants leave and three paying lodgers arrive.',
      'Written in twenty-one days in 1912 and first published in 1915, Die Verwandlung is the longest work of fiction Kafka completed and published during his lifetime.'
    ],
    editorial: [
      'The text is Ian Johnston’s translation, made for students at Malaspina University-College and released into the public domain in January 1999, with sixteen obvious misprints corrected against Kafka’s German. The notes explain Gregor’s place in the commercial world, the authority of the Prokurist (the chief clerk), Austro-Hungarian money, servants, compulsory sickness insurance, trains and trams, and the German words behind Johnston’s English.',
      'The essays cover German-speaking Prague, work and bureaucracy, the Samsa household, illness and disability, the story’s publication, Kafka’s instruction that the insect itself must not be drawn on the first cover, and the history of translating ungeheueres Ungeziefer.'
    ],
    topics: [
      { title: 'Work', body: 'Gregor responds to transformation through timetables, debt and the disciplinary reach of his employer.' },
      { title: 'A household economy', body: 'The family’s roles and judgements change as Gregor moves from sole provider to financial burden.' },
      { title: 'Translation', body: 'The German phrase behind Gregor’s new body has produced a difficult and revealing English translation history.' }
    ]
  }),
  inCollection('american', {
    slug: 'the-great-gatsby',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    image: 'The Great Gatsby Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-great-gatsby',
    label: 'Novel · 1925',
    deck: 'Nick Carraway rents a small house in West Egg, Long Island, in the summer of 1922, next door to the mansion where Jay Gatsby gives parties for hundreds of people he does not know. Across the bay lives Nick’s cousin Daisy, whom Gatsby has loved for five years. Fitzgerald published the novel in April 1925; this edition follows the first-edition text.',
    editionIncludes: [
      'Explanatory footnotes throughout',
      'Chapter-by-chapter summaries and historical context',
      'Original essays on New York and the 1920s',
      'A Fitzgerald chronology and publication history'
    ],
    facts: [
      { label: '10 April 1925', text: 'The Great Gatsby was first published on this date.' },
      { label: 'Summer 1922', text: 'The action moves between Long Island and New York during Prohibition.' },
      { label: 'First-edition text', text: 'Spelling and punctuation are preserved, with only evident typographical errors corrected.' },
      { label: 'After every chapter', text: 'The Story So Far is followed by historical Context directly connected to the chapter.' }
    ],
    overview: [
      'First published on 10 April 1925, The Great Gatsby is set during the summer of 1922 between Long Island’s Gold Coast and Prohibition-era New York.',
      'The edition follows the public-domain text of the first edition. Fitzgerald’s spelling and punctuation remain in place, with intervention limited to evident typographical errors.',
      'Footnotes identify words, places, prices, brands, songs, laws and people that Fitzgerald’s first readers would have recognised. Chapter-end Story So Far and Context sections support sequence and setting.',
      'Original essays examine Fitzgerald’s life and the novel’s reception alongside New York, the Gold Coast, the valley of ashes, Prohibition, organised crime, money, motoring, advertising, immigration, race and women’s lives in 1922.'
    ],
    editorial: [
      'Fitzgerald’s wording, spelling and punctuation follow the first edition. The notes explain period details; they do not replace them with modern equivalents.',
      'Each chapter is followed by a recap and, separately, notes on its history. The introduction covers the writing of the novel, its first reception and its revival.'
    ],
    topics: [
      { title: 'Place and division', body: 'The Gold Coast, New York and the valley of ashes organise social distance as well as geography.' },
      { title: 'Money in 1922', body: 'Prices, brands, advertising, motoring and Prohibition give material form to the novel’s social world.' },
      { title: 'First reception and revival', body: 'The publication history follows the distance between the novel’s initial response and its later reputation.' }
    ]
  }),
  inCollection('modern', {
    slug: 'the-doves-nest-and-other-stories',
    title: 'The Doves’ Nest and Other Stories',
    author: 'Katherine Mansfield',
    image: "The Doves' Nest and Other Stories Main COver.png",
    purchaseUrl: 'https://astorlibrary.com/go/the-doves-nest-and-other-stories',
    label: 'Stories and fragments · 1923',
    deck: 'Katherine Mansfield died in January 1923, and John Middleton Murry published this collection later that year. Astor prints ten of its twenty-one pieces, the six finished stories and four that she left unfinished, and the notes say what state each one was in.',
    editionIncludes: [
      'Ten selected stories and fragments from the 1923 collection',
      'Original explanatory notes and historical context',
      'Biography, chronology and publication history',
      'A glossary and documented sources'
    ],
    facts: [
      { label: 'Ten works', text: 'The selection contains six complete stories and four unfinished pieces.' },
      { label: '1923', text: 'The original collection appeared shortly after Mansfield’s death.' },
      { label: 'Final writing', text: 'Several works were written during the last eighteen months of Mansfield’s life, while she was seriously ill with tuberculosis.' },
      { label: 'A selection', text: 'This edition contains ten of the original collection’s twenty-one items.' }
    ],
    overview: [
      'The Doves’ Nest and Other Stories appeared shortly after Katherine Mansfield’s death in 1923, bringing completed stories together with work she left unfinished.',
      'This edition contains all six completed stories from the original collection: ‘The Doll’s House’, ‘Honeymoon’, ‘A Cup of Tea’, ‘Taking the Veil’, ‘The Fly’ and ‘The Canary’.',
      'It also includes four significant unfinished pieces: ‘A Married Man’s Story’, ‘The Doves’ Nest’, ‘Six Years After’ and ‘Weak Heart’. The edition says which pieces are unfinished.',
      'The selection moves between New Zealand childhood, European domestic life, marriage, class, bereavement and illness, with context on Mansfield’s final years and John Middleton Murry’s assembly of the posthumous book.'
    ],
    editorial: [
      'The editorial material says which pieces Mansfield finished and which survive only as fragments. This is a selection of ten, not a reprint of the whole 1923 book.',
      'Notes, a chronology and the publication history connect the stories to Wellington and Karori, domestic service, money, the First World War, her brother Leslie Beauchamp and the treatment of tuberculosis in her lifetime.'
    ],
    topics: [
      { title: 'Completion and fragment', body: 'The volume preserves the formal difference between stories Mansfield finished and writing left incomplete at her death.' },
      { title: 'Childhood and class', body: 'New Zealand settings and domestic service bring social division into closely observed rooms and encounters.' },
      { title: 'A posthumous book', body: 'Murry’s role as husband and literary executor is part of the history through which these works reached readers.' }
    ]
  }),
  inCollection('victorian', {
    slug: 'the-chimes',
    title: 'The Chimes',
    author: 'Charles Dickens',
    image: 'The Chimes Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-chimes',
    label: 'Christmas book · 1844',
    deck: 'Trotty Veck, a London ticket-porter, has heard so much about the faults of the poor that he wonders whether they have any right to a New Year. On New Year’s Eve the goblins of the church bells show him what may happen to his daughter and her friends. Dickens wrote the story in Genoa in 1844, the year after A Christmas Carol.',
    editionIncludes: [
      'Original explanatory notes throughout',
      'Chapter summaries and historical context',
      'Character, theme and critical commentary',
      'Glossary, chronology and bibliography'
    ],
    facts: [
      { label: '16 December 1844', text: 'The Chimes was first published on this date.' },
      { label: 'Second Christmas book', text: 'It followed A Christmas Carol.' },
      { label: 'Four quarters', text: 'Dickens’s own divisions take their names from a clock’s quarter chimes.' },
      { label: 'Complete text', text: 'Spelling, punctuation, capitalisation and dialect forms are preserved.' }
    ],
    overview: [
      'Toby ‘Trotty’ Veck is an elderly ticket-porter who waits for work outside a London church. He is poor and good-natured, and reads the newspapers when he can get them. He has begun to believe what they say about people like him, that they are born bad.',
      'On the last day of the year he meets Mr Filer, who proves with figures that he has no right to his dinner; Alderman Cute, who means to put down poverty by sending people to prison; and Sir Joseph Bowley, who calls himself the poor man’s friend and expects to be obeyed. By nightfall Trotty agrees with them.',
      'The bells call him into the tower, and there he sees the years to come. His daughter Meg wears herself out with sewing, her sweetheart Richard drinks, Will Fern goes in and out of prison, and the child Lilian is ruined. When Meg goes to the river with her baby Trotty understands that she has not been born bad.',
      'First published on 16 December 1844, The Chimes was Dickens’s second Christmas book. Its four divisions (First Quarter through Fourth Quarter) are Dickens’s own.'
    ],
    editorial: [
      'The story keeps Dickens’s spelling, punctuation, capitals and dialect. Footnotes and the material after each quarter explain the Poor Law, political economy, poverty, needlework, the law on suicide and the arguments for reform.',
      'Longer sections follow the writing of the story in Genoa, its four-part structure, its characters and language, its reception and stage adaptations, and the political arguments of the 1840s.'
    ],
    topics: [
      { title: 'Talking about the poor', body: 'Filer has his figures, Cute his prisons and Sir Joseph his charity. None of them asks Trotty, Meg or Will Fern anything. Fern gets his chance to answer them in the Third Quarter.' },
      { title: 'The vision', body: 'What Trotty sees in the tower has not happened yet. In it Meg and Richard have taken the gentlemen’s advice and put off their marriage.' },
      { title: 'The quarters', body: 'A church clock chimes at each quarter of the hour, and Dickens calls his four chapters Quarters. The story ends as the bells ring in the New Year.' }
    ]
  }),
  inCollection('american', {
    slug: 'sleepy-hollow-and-other-stories',
    title: 'Sleepy Hollow and Other American Halloween Stories',
    author: 'Washington Irving, Edgar Allan Poe and others',
    image: 'Sleepy Hollow Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/sleepy-hollow-and-other-stories',
    label: 'Annotated collection · twelve stories',
    deck: 'None of these twelve stories was written for Halloween. Irving’s headless horseman, Hawthorne’s Goodman Brown, Poe’s black cat and Gilman’s yellow wallpaper were reprinted in so many October anthologies that they now belong to the season, and the introduction traces how that happened.',
    editionIncludes: [
      'Twelve complete classic American stories',
      'Original story notes and historical context',
      'A Halloween chronology and glossary',
      'Publication history and anachronism guides'
    ],
    facts: [
      { label: 'Twelve stories', text: 'The collection runs from Washington Irving to H. P. Lovecraft.' },
      { label: 'Not written for Halloween', text: 'They came to be connected with the holiday after they were published.' },
      { label: 'Seven writers', text: 'Irving, Hawthorne, Poe, Bierce, Gilman, Freeman and Lovecraft are represented.' },
      { label: 'A developing holiday', text: 'The introduction follows jack-o’-lanterns, commercial decoration and the emergence of trick-or-treating.' }
    ],
    overview: [
      'None of the twelve stories was originally written for Halloween. Their place in the holiday developed later as ghosts, witches, haunted houses, black cats and supernatural storytelling became part of American October.',
      'Washington Irving is represented by ‘The Legend of Sleepy Hollow’ and ‘The Devil and Tom Walker’; Nathaniel Hawthorne by ‘Young Goodman Brown’ and ‘The Minister’s Black Veil’.',
      'The collection also includes Poe’s ‘The Fall of the House of Usher’, ‘The Black Cat’ and ‘The Tell-Tale Heart’; Bierce’s ‘The Boarded Window’ and ‘The Damned Thing’; Gilman’s The Yellow Wall-Paper; Freeman’s ‘The Shadows on the Wall’; and Lovecraft’s ‘The Outsider’.',
      'Story notes return each work to its original publication setting, while the introduction and chronology explain how American Halloween customs developed during the nineteenth and early twentieth centuries.'
    ],
    editorial: [
      'The history of publication shows where each story first appeared, and when it began to be printed for Halloween.',
      'A glossary, a chronology and historical notes go with the complete texts, and describe the holiday customs through which the stories came to be read at Halloween.'
    ],
    topics: [
      { title: 'Stories before Halloween', body: 'What each story was written for, where it was first printed, and what sort of reader it was meant for.' },
      { title: 'An American supernatural line', body: 'Stories by seven American writers, from Washington Irving in 1820 to H. P. Lovecraft in 1926.' },
      { title: 'Making a holiday canon', body: 'How lanterns, parties, shops and October anthologies came to be connected with these stories.' }
    ]
  }),
];

books.push(...remainingBooks);

const octoberHardbacks = [
  {
    href: '/books/edgar-allan-poe-selected-tales/',
    slug: 'edgar-allan-poe-selected-tales',
    title: 'Edgar Allan Poe: Selected Tales',
    author: 'Edgar Allan Poe',
    collection: 'American Classics',
    collectionHref: '/american/',
    image: 'Selected Tales of Edgar Allan Poe Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/edgar-allan-poe-selected-tales-hardback',
    paperbackImage: 'Selected Tales- Edgar Allan Poe Main Cover.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/edgar-allan-poe-selected-tales',
    deck: 'Ten complete tales, including ‘The Fall of the House of Usher’, ‘The Tell-Tale Heart’, ‘The Black Cat’ and two Dupin detective stories.',
    editorial: '195 pages · Published 24 October 2026 · ISBN 9798164783761.'
  },
  {
    href: '/books/american-christmas-stories/',
    slug: 'american-christmas-stories',
    title: 'American Christmas Stories',
    author: 'Various authors',
    collection: 'American Classics',
    collectionHref: '/american/',
    image: 'American Christmas Stories Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/american-christmas-stories-hardback',
    paperbackImage: 'American Christmas Stories Main Cover.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/american-christmas-stories',
    deck: 'Eight complete American Christmas stories, from Bret Harte to O. Henry, with ‘A Visit from St. Nicholas’ and six chapters of history.',
    editorial: '190 pages · Published 16 October 2026 · ISBN 9798162714644.'
  },
  {
    href: '/books/american-ghost-stories/',
    slug: 'american-ghost-stories',
    title: 'American Ghost Stories',
    author: 'F. Marion Crawford, Ambrose Bierce, Ellen Glasgow and others',
    collection: 'American Classics',
    collectionHref: '/american/',
    image: 'American Ghost Stories Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/american-ghost-stories-hardback',
    paperbackImage: 'American Ghost Stories Main Cover.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/american-ghost-stories',
    deck: 'Ten complete American ghost stories from 1878 to 1925, with historical and literary essays, a chronology and a glossary.',
    editorial: '244 pages · Published 16 October 2026 · ISBN 9798162876113.'
  }
];

hardbacks.push(...require('./september-catalogue-data.json').filter(book => book.format === 'hardcover'), ...octoberHardbacks);

module.exports = { books, hardbacks, octoberHardbacks };
