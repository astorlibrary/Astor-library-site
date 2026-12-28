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
      { label: 'Eight stories', text: 'From Elizabeth Gaskell’s ‘The Old Nurse’s Story’ (1852) to Bram Stoker’s ‘The Judge’s House’ (1891).' },
      { label: 'Four poems', text: 'The poets are Thomas Hood, Dante Gabriel Rossetti and Christina Rossetti.' },
      { label: '1844–1901', text: 'The dates of the earliest and latest pieces in the book.' },
      { label: 'Documentary context', text: 'Contemporary accounts of séances and of psychical research are printed in a separate section.' }
    ],
    overview: [
      'In the second half of the nineteenth century nearly every magazine wanted a ghost story for its Christmas number, and many of the best-known novelists wrote them. This collection prints eight, with four poems and a selection of documents about spiritualism.',
      'The stories are ‘The Old Nurse’s Story’, ‘The Haunted and the Haunters’, ‘The Cold Embrace’, ‘The Phantom Coach’, ‘The Signal-Man’, ‘The Open Door’, ‘Man-Size in Marble’ and ‘The Judge’s House’.',
      'Three of them are about haunted houses. In others the ghost is met on a railway line, on a moorland road, in a ruin and near a country church, and in ‘The Cold Embrace’ it follows a man across Europe.',
      'The documents show that many people at the time thought ghosts could be investigated. Some of them held séances, and others tried to catch the mediums cheating.'
    ],
    editorial: [
      'The stories and poems are complete. Notes explain unfamiliar references and customs, and a chronology shows when each piece was first published.',
      'The documents are kept in a section of their own, so that nobody need take a story for a report or a report for a story.'
    ],
    topics: [
      { title: 'Haunted places', body: 'Most of the ghosts appear in places that a Victorian reader knew well, such as a rented house or a railway cutting.' },
      { title: 'Seeing and believing', body: 'In several of the stories the person who has seen the ghost is not believed. The documents show real investigators asking the same questions.' },
      { title: 'A changing tradition', body: 'The stories were published between 1852 and 1891, and the chronology places them among other ghost stories of the time.' }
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
      { title: 'Domestic authority', body: 'In both stories a woman is shut up by her own family, who believe that they know what is best for her.' },
      { title: 'Periodical publication', body: 'Both came out in *The New England Magazine* within seven months.' },
      { title: 'Text and repetition', body: 'The printed texts of *The Yellow Wall-Paper* differ from the manuscript and from one another, and some well-known statements about the story cannot be proved.' }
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
      { label: 'First-edition basis', text: 'Behn’s words are kept. Spelling, punctuation and capitals are modernised.' },
      { label: 'Fourteen parts', text: 'Behn wrote the story without chapters. The editor has divided it into fourteen parts.' },
      { label: 'Evidence tested', text: 'The essays examine the evidence that Behn had been to Surinam.' }
    ],
    overview: [
      'Published in 1688, Oroonoko tells the story of an African prince betrayed by an English slave-trading captain and transported to the colony of Surinam.',
      'Oroonoko is reunited with Imoinda, but repeated promises of freedom are not honoured. When Imoinda becomes pregnant, he leads a rising against the plantation regime.',
      'The rebellion begins a sequence of betrayal and violence that ends in one of Restoration fiction’s most disturbing conclusions.',
      'The edition follows the first edition in substantive wording while modernising spelling, punctuation and capitalisation. Fourteen editorial parts provide reference points in the otherwise continuous narrative.'
    ],
    editorial: [
      'The text is modernised and has footnotes and a summary of each part. There are also a chronology, a glossary and a list of sources.',
      'The essays deal with Behn’s visit to Surinam, the real colonists named in the book, Willoughbyland, the slave trade in the seventeenth century, Coramantien, and the later history of the story on the stage and in print.'
    ],
    topics: [
      { title: 'Promise and betrayal', body: 'Oroonoko is promised his freedom by the captain, by Trefry and by the governor’s deputy, and none of them gives it to him.' },
      { title: 'Narrative and evidence', body: 'What Behn says that she saw is compared with what is known about her life.' },
      { title: 'Surinam and Coramantien', body: 'The notes describe the English fort in West Africa and the English colony in South America.' }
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
      { label: 'Fifteen poems', text: 'Among them are ‘Easter, 1916’, ‘The Second Coming’ and ‘A Prayer for My Daughter’.' },
      { label: 'Cuala Press', text: 'It was printed in 1920 and published in 1921.' },
      { label: 'Four hundred copies', text: 'The original Cuala edition was limited to this number.' },
      { label: 'Original readings', text: 'The poems are printed as they stood in 1921, before Yeats revised some of them.' }
    ],
    overview: [
      'Yeats wrote most of these fifteen poems between 1916 and 1920, in the years of the Easter Rising, his marriage, the birth of his daughter and the war with Britain.',
      'The best known are ‘Easter, 1916’, ‘The Second Coming’ and ‘A Prayer for My Daughter’. Four shorter poems, ‘Sixteen Dead Men’, ‘The Rose Tree’, ‘On a Political Prisoner’ and ‘The Leaders of the Crowd’, also deal with Irish politics.',
      'The book was printed by hand at the Cuala Press in Dublin. The printing was finished on All Souls’ Day, 1920, and four hundred copies were published in the following year.',
      'This edition follows that text, in its original spelling and punctuation, and includes Yeats’s own Preface and two Notes. A table lists the more important changes that he made to the poems afterwards.'
    ],
    editorial: [
      '‘The Second Coming’ is printed as it was in 1921, with ‘a waste of desert sand’ where later editions have ‘somewhere in sands of the desert’. The lines are numbered, and each poem has a summary and explanatory notes.',
      'The historical material covers the Easter Rising and Irish politics, Yeats’s marriage and the automatic writing, the figure of Michael Robartes, A Vision, Ballylee and the making of the collection.'
    ],
    topics: [
      { title: 'Poems in their first book', body: 'Yeats revised his poems all his life. Here they can be read as his first readers read them, and the later changes are listed.' },
      { title: 'Ireland and revolution', body: 'Five poems deal with the Rising, the executions that followed it, and the politics of the next few years.' },
      { title: 'Private systems', body: 'Yeats’s wife, George, produced pages of automatic writing in a kind of trance, and he built a theory of history out of them. Some of the poems make use of it.' }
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
      'The notes explain unfamiliar words, people and places, and the essays describe how the two poets worked together, how the book was published and what readers thought of it.'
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
      { label: '1843–48', text: 'The years in which Dickens published his five Christmas books.' },
      { label: 'Four books', text: 'Four of the five are printed here, complete.' },
      { label: 'Begins with Scrooge', text: 'A Christmas Carol, the first and best known, opens the volume.' },
      { label: 'Ends with memory', text: 'The Haunted Man, in which a chemist asks to forget his sorrows, closes it.' }
    ],
    overview: [
      'In A Christmas Carol, a rich man who hates to part with his money is visited on Christmas Eve by the ghost of his partner and by three spirits. In The Chimes, a poor messenger has come to believe what the newspapers say about the poor, and the goblins of the church bells show him where that belief would lead.',
      'The Cricket on the Hearth is about a carrier who is persuaded that his young wife is deceiving him. He sits up all night deciding what to do, and the cricket on his hearth reminds him what she is like.',
      'In The Haunted Man, a chemist accepts a phantom’s offer to take away his painful memories. He loses his kindness with them, and so does everyone he meets.',
      'The fifth book, The Battle of Life, is not included.'
    ],
    editorial: [
      'An introduction, and a headnote before each book, say when and how it first appeared. Each book is then printed complete.',
      'There are chapter summaries, footnotes and notes on the history behind each story.'
    ],
    topics: [
      { title: 'Four Christmas forms', body: 'Three spirits, the goblins of the bells, a cricket and a phantom each make somebody change his mind.' },
      { title: 'Poverty and judgement', body: 'A Christmas Carol and The Chimes show respectable people blaming the poor for being poor.' },
      { title: 'Memory and sympathy', body: 'Scrooge is improved by being made to remember. Redlaw is allowed to forget, and becomes worse.' }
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
      { label: 'Seventeen documents', text: 'Letters, speeches, instructions, answers to Parliament and the death warrant.' },
      { label: '1620s–1649', text: 'The documents are in order of date and end with the king’s execution.' },
      { label: 'Naseby papers', text: 'Private papers that Parliament captured after the battle, and published.' },
      { label: 'Disputed authorship', text: 'A final section asks who wrote Eikon Basilike.' }
    ],
    overview: [
      'The seventeen documents begin with the disputes of the 1620s and end with the king’s execution in 1649.',
      'Among the earlier ones are private letters to his wife, Henrietta Maria, his two answers to the Petition of Right, and the Declaration of Sports, which told his subjects which games they might play on a Sunday.',
      'The later ones include the Answer to the Nineteen Propositions of 1642, instructions captured at Naseby, exchanges at his trial, the death warrant and the speech on the scaffold.',
      'The last section deals with Eikon Basilike, which was published as the king’s own book and may have been written for him.'
    ],
    editorial: [
      'Each document is labelled as the king’s own writing, a formal text drafted for him, a report of what he said, or a doubtful attribution, and its source is given.',
      'The wording of the sources is kept. Notes explain the people, the law, the religious disputes and the seventeenth-century vocabulary.'
    ],
    topics: [
      { title: 'Royal voice and drafting', body: 'The letters are the king’s own. The formal answers to Parliament were drafted by his advisers and issued in his name.' },
      { title: 'Crown and Parliament', body: 'Parliament and the king disagreed about taxation, imprisonment without trial and the government of the Church.' },
      { title: 'Trial and memory', body: 'Charles refused to plead at his trial, and defended himself again on the scaffold. Eikon Basilike did the same for him after his death.' }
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
      { label: 'Nineteenth century', text: 'Stories, essays, folklore and newspaper reports, from Victoria’s reign.' },
      { label: '1859', text: 'Parliament repealed the Act of 1606 that had made the day a public thanksgiving.' },
      { label: 'Mixed sources', text: 'Fiction, essays, collections of folklore and a newspaper’s survey of the customs in 1888.' },
      { label: 'Regional customs', text: 'There are chapters on Lewes and Guildford, on what people ate, on the police and on the carnivals.' }
    ],
    overview: [
      'At the beginning of the nineteenth century the Fifth of November was still, in law, a Protestant day of thanksgiving. By the end of it the day belonged to children with guys, bonfire societies, firework makers and crowds.',
      'The book reprints James Orchard Halliwell’s Fifth of November rhyme, Douglas Jerrold’s recollections, four chapters of William Harrison Ainsworth’s Guy Fawkes, Francis Edward Paget’s The Bonfire and Robert Chambers’s account of Guy Fawkes’s Day.',
      'It also has T. F. Thiselton-Dyer on the customs of different counties, the chapter of The Return of the Native in which Thomas Hardy describes the bonfires on Egdon Heath, and a survey made by a provincial newspaper in 1888.',
      'New chapters deal with the Plot, the Act and its repeal, the burning of the Pope in effigy, the Guy, the gathering of fuel, the making of fireworks, the ‘Papal Aggression’, riots and policing, parkin and bonfire toffee, and the carnivals.'
    ],
    editorial: [
      'Each piece is marked as reprinted Victorian writing or as a new chapter, and the sources are given.',
      'There is a chronology and a glossary. The notes say which part of the country each custom comes from, because the night was not kept in the same way everywhere.'
    ],
    topics: [
      { title: 'Observance and entertainment', body: 'In 1800 there was a church service for the day. By 1900 most people thought of it as a night for children and fireworks.' },
      { title: 'Regional Bonfire Night', body: 'Lewes had its societies and Guildford its riots. Many other towns had neither.' },
      { title: 'Fire, food and regulation', body: 'The new chapters describe who made the fireworks, how the police dealt with the crowds, and what was baked for the night.' }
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
      { label: 'October 1928', text: 'Woolf spoke to women students at Newnham and Girton Colleges, Cambridge.' },
      { label: 'Six parts', text: 'The essay has six chapters. It opens in ‘Oxbridge’ and ends in London.' },
      { label: 'Five hundred a year', text: 'The income that an aunt leaves to the narrator. She says that it mattered more to her than getting the vote.' },
      { label: 'Notes distinguished', text: 'Woolf’s own footnotes are printed separately from the editor’s.' }
    ],
    overview: [
      'Woolf had been asked to speak about women and fiction. She replied that a woman needs money and a room of her own if she is to write fiction, and gave up most of the essay to explaining how she had come to think so.',
      'Her narrator is an invented woman who says that it does not matter what she is called. She is turned off the grass and out of the library at Oxbridge, has a poor dinner at Fernham, a women’s college, and goes to the British Museum to find out why women are poor.',
      'There she finds hundreds of books about women, nearly all of them by men, and many of them angry. She thinks about the centuries in which women could not go to university or keep the money they earned, and about how little the history books say of them.',
      'Woolf then imagines a sister for Shakespeare, as gifted as he was, and follows her to London and her death. The later chapters discuss Aphra Behn, Jane Austen, the Brontës, George Eliot and the novelists of the 1920s, and end with an appeal to the students to write.'
    ],
    editorial: [
      'Woolf’s spelling, punctuation and italics are kept, and her own notes are marked off from the new ones. Each of the essay’s six chapters is followed by a summary and contextual notes.',
      'Notes and essays identify the people, books, laws, institutions and sums of money Woolf mentions, and say where she invents or combines figures and places. The supporting material follows her lectures at Newnham and Girton, the writing of the book and its publication by the Hogarth Press, women’s access to universities, marriage, property, work and the vote, and what five hundred a year meant.'
    ],
    topics: [
      { title: 'Material freedom', body: 'Woolf says that a woman who is to write needs five hundred pounds a year and a room with a lock on the door.' },
      { title: 'Fact mixed with fiction', body: 'Oxbridge, Fernham, the narrator, Judith Shakespeare and the novelist Mary Carmichael are all invented. Aphra Behn and Jane Austen are not.' },
      { title: 'Women in literary history', body: 'Woolf looks for an Elizabethan woman in Trevelyan’s History of England and finds that women are hardly mentioned, except when they are being beaten or married.' }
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
    image: "Shakespeare's Sonnets Hardcover9.png",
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
      'The essays deal with the serial publication, the many narrators, and the law and institutions on which the plot depends.'
    ],
    topics: [
      { title: 'Evidence and narration', body: 'Each witness knows only a part of what happened, and Walter puts their accounts together.' },
      { title: 'Marriage and property', body: 'Sir Percival marries Laura for her money, and her marriage settlement gives him a reason to want her dead.' },
      { title: 'Institutions and power', body: 'Laura is kept in the asylum because everybody there believes what is written on her papers.' }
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
      'Grahame’s spelling and punctuation are left as they were in 1908. The notes explain words, customs and machines that were familiar then and are not now.',
      'There are chapter summaries, and essays on river travel, roads, motor cars, railways, money and the law.'
    ],
    topics: [
      { title: 'Home and wandering', body: 'Rat, Mole and Badger all have homes that they are glad to come back to. Toad values his only when he has lost it.' },
      { title: 'Old roads and new machines', body: 'Boats, carts, trains and motor cars are all in use at once, and the motor car is the newest and the most dangerous.' },
      { title: 'Friendship and correction', body: 'Mole, Rat and Badger try reasoning with Toad, locking him up and scolding him.' }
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
      { title: 'Testimony and character', body: 'Several people give their own account of what happened. Each of them knows only part of it.' },
      { title: 'Empire and possession', body: 'The diamond was stolen from India by a British officer. Whose is it now?' },
      { title: 'Making detective fiction', body: 'How the mystery is solved, how the novel was published, and what readers thought of it.' }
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
      { label: 'Twenty-one days', text: 'Kafka wrote the story between 17 November and 7 December 1912.' },
      { label: '1915', text: 'It appeared in a magazine in October 1915, and as a book soon afterwards.' },
      { label: 'Ian Johnston', text: 'Johnston made his translation for students, and released it into the public domain in January 1999.' },
      { label: 'Sixteen corrections', text: 'Sixteen misprints in the translation have been corrected after comparison with Kafka’s German.' }
    ],
    overview: [
      'Gregor Samsa wakes one morning to find that he has become what Ian Johnston calls ‘a monstrous verminous bug’. He lies on his back, looks at his new legs, and thinks about his job. He is a commercial traveller, and has missed the five o’clock train.',
      'He dislikes the work, but his parents owe money to his employer, and he has been supporting them and his sister Grete. Before he can get out of bed the chief clerk has come from the firm to ask where he is. When Gregor manages to open the door, the clerk runs away and Gregor’s father drives him back into his room.',
      'From then on he lives in his room. Grete feeds him and cleans up after him. The family now has to earn a living: his father becomes a bank messenger, his mother sews at home, and Grete works in a shop. They dismiss the servant and let a room to three lodgers.',
      'They grow tired of Gregor, and at last Grete says that they must get rid of him. He dies the same night. Die Verwandlung is the longest story that Kafka finished and published.'
    ],
    editorial: [
      'Johnston made the translation for his students at Malaspina University-College. The notes explain Gregor’s position in the firm and that of the Prokurist, or chief clerk, Austro-Hungarian money, domestic servants, compulsory sickness insurance, trains and trams, and the German words behind some of Johnston’s English.',
      'The essays deal with German-speaking Prague, office work, the Samsa household, illness and disability, and the publication of the story. Kafka asked that the insect should not be drawn on the cover of the first edition. Another essay describes how translators have dealt with ungeheueres Ungeziefer, the two words that he used for Gregor’s new body.'
    ],
    topics: [
      { title: 'Work', body: 'Gregor wakes up as an insect and works out which train he can still catch.' },
      { title: 'A household economy', body: 'As long as he earned the money his family lived on it. When he cannot, all three of them find that they are able to work.' },
      { title: 'Translation', body: 'Ungeziefer means vermin, and not any particular insect. Translators have used ‘insect’, ‘vermin’, ‘bug’ and ‘cockroach’.' }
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
      { title: 'Place and division', body: 'Notes on the North Shore of Long Island, on Queens and on Manhattan as they were in 1922.' },
      { title: 'Money in 1922', body: 'Notes on prices, brand names, advertisements, motor cars and Prohibition.' },
      { title: 'First reception and revival', body: 'How the novel was received in 1925, and how it came to be read so widely after 1945.' }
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
      { label: '1923', text: 'Murry published the collection a few months after Mansfield’s death.' },
      { label: 'Final writing', text: 'The finished stories were written in the last eighteen months of Mansfield’s life, when she was seriously ill with tuberculosis.' },
      { label: 'A selection', text: 'The collection of 1923 had twenty-one pieces. This edition has ten of them.' }
    ],
    overview: [
      'Katherine Mansfield had been planning a new book of stories, and had chosen its title, when she died in January 1923. Her husband, John Middleton Murry, made up the volume from the stories that she had finished and from others that she had begun.',
      'All six of the finished stories are here: ‘The Doll’s House’, ‘Honeymoon’, ‘A Cup of Tea’, ‘Taking the Veil’, ‘The Fly’ and ‘The Canary’.',
      'There are also four of the unfinished ones: ‘A Married Man’s Story’, ‘The Doves’ Nest’, ‘Six Years After’ and ‘Weak Heart’. Each is marked as unfinished.',
      '‘The Doll’s House’ and ‘Weak Heart’ are set in New Zealand, where Mansfield grew up. ‘Honeymoon’ and ‘The Doves’ Nest’ take place in the south of France, and ‘The Fly’ in an office in the City of London.'
    ],
    editorial: [
      'The edition says what state each piece was in when Mansfield left it, and how Murry put the book together.',
      'The notes and the chronology deal with Wellington and Karori, domestic service, money, the First World War, the death of Mansfield’s brother Leslie Beauchamp, and the treatment of tuberculosis at the time.'
    ],
    topics: [
      { title: 'Completion and fragment', body: 'The four unfinished pieces stop where Mansfield stopped writing, sometimes in the middle of a scene.' },
      { title: 'Childhood and class', body: 'In ‘The Doll’s House’ a washerwoman’s daughters are the only girls at school who have not been asked to see the new toy.' },
      { title: 'A posthumous book', body: 'Mansfield’s will asked Murry to publish as little as possible. He published a great deal, and has been both thanked and blamed for it.' }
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
      'Story notes say where and when each story was first published. The introduction and the chronology explain how American Halloween customs developed in the nineteenth and early twentieth centuries.'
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
    image: 'American Christmas Stories Hardcover8d.png',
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

// Eleven new Shakespeare hardbacks, and three Dickens hardbacks relisted at the
// owner's request. Each line of description is taken from the edition's own.
const decemberHardbacks = [
  {
    href: '/books/a-midsummer-nights-dream/',
    slug: 'a-midsummer-nights-dream',
    title: 'A Midsummer Night’s Dream',
    author: 'William Shakespeare',
    collection: 'Shakespeare',
    collectionHref: '/shakespeare/',
    image: "Midsummer Night's Dream Hardcover.png",
    purchaseUrl: 'https://astorlibrary.com/go/a-midsummer-nights-dream-hardback',
    paperbackImage: '4A5A73B5-A856-4507-94DD-FC862EC2F9A7.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/a-midsummer-nights-dream',
    deck: 'Shakespeare’s most enchanting comedy in a clean, readable Astor Library Edition with scene summaries, notes and original introductory material.',
    editorial: '116 pages · Published 1 December 2026 · ISBN 9798147835586.'
  },
  {
    href: '/books/cricket-on-the-hearth/',
    slug: 'cricket-on-the-hearth',
    title: 'The Cricket on the Hearth',
    author: 'Charles Dickens',
    collection: 'Victorian',
    collectionHref: '/victorian/',
    image: 'The Cricket on the Hearth Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/cricket-on-the-hearth-hardback',
    paperbackImage: 'Cricket on the Hearth.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/cricket-on-the-hearth',
    deck: 'First published in 1845, The Cricket on the Hearth: A Fairy Tale of Home is the third of Charles Dickens’s five Christmas Books.',
    editorial: '147 pages · Published 4 September 2026 · ISBN 9798171880569.'
  },
  {
    href: '/books/hamlet/',
    slug: 'hamlet',
    title: 'Hamlet',
    author: 'William Shakespeare',
    collection: 'Shakespeare',
    collectionHref: '/shakespeare/',
    image: 'Hamlet Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/hamlet-hardback',
    paperbackImage: 'Hamlet.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/hamlet',
    deck: 'Shakespeare’s greatest tragedy in a clean, readable Astor Library Edition with scene summaries, notes and original introductory material.',
    editorial: '214 pages · Published 11 November 2026 · ISBN 9798141562211.'
  },
  {
    href: '/books/julius-caesar/',
    slug: 'julius-caesar',
    title: 'Julius Caesar',
    author: 'William Shakespeare',
    collection: 'Shakespeare',
    collectionHref: '/shakespeare/',
    image: 'Julius Caesar Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/julius-caesar-hardback',
    paperbackImage: 'Julius Caesar Main Cover.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/julius-caesar',
    deck: 'First printed in the 1623 First Folio, Julius Caesar is one of Shakespeare’s most famous Roman tragedies.',
    editorial: '153 pages · Published 8 December 2026 · ISBN 9798150116610.'
  },
  {
    href: '/books/king-lear/',
    slug: 'king-lear',
    title: 'King Lear',
    author: 'William Shakespeare',
    collection: 'Shakespeare',
    collectionHref: '/shakespeare/',
    image: 'King Lear Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/king-lear-hardback',
    paperbackImage: 'King Lear.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/king-lear',
    deck: 'First printed in quarto in 1608 and then in a substantially different Folio text in 1623, King Lear is one of Shakespeare’s major tragedies.',
    editorial: '196 pages · Published 1 December 2026 · ISBN 9798147837122.'
  },
  {
    href: '/books/macbeth/',
    slug: 'macbeth',
    title: 'Macbeth',
    author: 'William Shakespeare',
    collection: 'Shakespeare',
    collectionHref: '/shakespeare/',
    image: 'Macbeth Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/macbeth-hardback',
    paperbackImage: 'FB3AE04E-B2F3-4AB6-96D5-49BF6CF4C298.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/macbeth',
    deck: 'Shakespeare’s darkest tragedy in a clean, readable Astor Library Edition with scene summaries, notes and original introductory material.',
    editorial: '156 pages · Published 11 November 2026 · ISBN 9798141559662.'
  },
  {
    href: '/books/much-ado-about-nothing/',
    slug: 'much-ado-about-nothing',
    title: 'Much Ado About Nothing',
    author: 'William Shakespeare',
    collection: 'Shakespeare',
    collectionHref: '/shakespeare/',
    image: 'Much Ado About Nothing Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/much-ado-about-nothing-hardback',
    paperbackImage: 'Much Ado About Nothing.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/much-ado-about-nothing',
    deck: 'First printed in quarto in 1600, Much Ado About Nothing is one of Shakespeare’s most popular comedies.',
    editorial: '134 pages · Published 17 December 2026 · ISBN 9798153644974.'
  },
  {
    href: '/books/othello/',
    slug: 'othello',
    title: 'Othello',
    author: 'William Shakespeare',
    collection: 'Shakespeare',
    collectionHref: '/shakespeare/',
    image: 'Othello Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/othello-hardback',
    paperbackImage: 'Othello.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/othello',
    deck: 'Othello, first recorded in performance at Whitehall in 1604, is Shakespeare’s tragedy of a Venetian general whose marriage is destroyed by deception.',
    editorial: '190 pages · Published 17 November 2026 · ISBN 9798143513051.'
  },
  {
    href: '/books/richard-iii/',
    slug: 'richard-iii',
    title: 'Richard III',
    author: 'William Shakespeare',
    collection: 'Shakespeare',
    collectionHref: '/shakespeare/',
    image: 'Richard III Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/richard-iii-hardback',
    paperbackImage: 'Richard III.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/richard-iii',
    deck: 'First printed in quarto in 1597 and later included in the 1623 First Folio, Richard III is one of Shakespeare’s most famous history plays.',
    editorial: '196 pages · Published 22 December 2026 · ISBN 9798153647944.'
  },
  {
    href: '/books/romeo-and-juliet/',
    slug: 'romeo-and-juliet',
    title: 'Romeo and Juliet',
    author: 'William Shakespeare',
    collection: 'Shakespeare',
    collectionHref: '/shakespeare/',
    image: 'Romeo and Juliet Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/romeo-and-juliet-hardback',
    paperbackImage: 'Romeo and Juliet.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/romeo-and-juliet',
    deck: 'First printed in quarto in 1597, Romeo and Juliet is Shakespeare’s most famous tragedy of young love.',
    editorial: '175 pages · Published 17 November 2026 · ISBN 9798143513808.'
  },
  {
    href: '/books/the-chimes/',
    slug: 'the-chimes',
    title: 'The Chimes',
    author: 'Charles Dickens',
    collection: 'Victorian',
    collectionHref: '/victorian/',
    image: 'The Chimes Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-chimes-hardback',
    paperbackImage: 'The Chimes Main Cover.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/the-chimes',
    deck: 'Charles Dickens’s The Chimes is a supernatural Christmas story about poverty, social responsibility and the consequences of teaching people to despise themselves.',
    editorial: '140 pages · Published 4 September 2026 · ISBN 9798171884864.'
  },
  {
    href: '/books/the-haunted-man-and-the-ghosts-bargain/',
    slug: 'the-haunted-man-and-the-ghosts-bargain',
    title: 'The Haunted Man and the Ghost’s Bargain',
    author: 'Charles Dickens',
    collection: 'Victorian',
    collectionHref: '/victorian/',
    image: "Haunted Man and the Ghost's Bargain Hardcover.png",
    purchaseUrl: 'https://astorlibrary.com/go/the-haunted-man-and-the-ghosts-bargain-hardback',
    paperbackImage: "The Haunted Man and the Ghost's Bargain Main Cover.png",
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/the-haunted-man-and-the-ghosts-bargain',
    deck: 'Charles Dickens’s The Haunted Man and the Ghost’s Bargain is a Christmas ghost story about memory, suffering and the consequences of trying to erase the past.',
    editorial: '145 pages · Published 4 September 2026 · ISBN 9798171877156.'
  },
  {
    href: '/books/the-rape-of-lucrece-and-venus-and-adonis/',
    slug: 'the-rape-of-lucrece-and-venus-and-adonis',
    title: 'The Rape of Lucrece and Venus and Adonis',
    author: 'William Shakespeare',
    collection: 'Shakespeare',
    collectionHref: '/shakespeare/',
    image: 'Venus and Adonis and the Rape of Lucrece Hardcover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-rape-of-lucrece-and-venus-and-adonis-hardback',
    paperbackImage: 'The Rape of Lucrece and Venus and Adonis Main Cover.png',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/the-rape-of-lucrece-and-venus-and-adonis',
    deck: 'Before Shakespeare became the defining playwright of English literature, he established his reputation in print through two long narrative poems: Venus and Adonis, published in 1593, and The Rape of Lucrece, published the following year.',
    editorial: '260 pages · Published 4 September 2026 · ISBN 9798171873639.'
  },
  {
    href: '/books/twelfth-night/',
    slug: 'twelfth-night',
    title: 'Twelfth Night',
    author: 'William Shakespeare',
    collection: 'Shakespeare',
    collectionHref: '/shakespeare/',
    image: 'Twelfth Night Hardcover00.png',
    purchaseUrl: 'https://astorlibrary.com/go/twelfth-night-hardback',
    paperbackImage: 'Twelfth Night Main Cover.jpg',
    paperbackPurchaseUrl: 'https://astorlibrary.com/go/twelfth-night',
    deck: 'Probably written around 1601, Twelfth Night, or What You Will is Shakespeare’s comedy of shipwreck, disguise, mistaken identity and desires that refuse to follow the expected pattern.',
    editorial: '131 pages · Published 8 December 2026 · ISBN 9798150202832.'
  }
];

hardbacks.push(...require('./september-catalogue-data.json').filter(book => book.format === 'hardcover'), ...octoberHardbacks, ...decemberHardbacks);

module.exports = { books, hardbacks, octoberHardbacks, decemberHardbacks };
