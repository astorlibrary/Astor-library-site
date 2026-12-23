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
  shakespeare: {
    collection: 'Shakespeare',
    collectionHref: '/shakespeare/',
    collectionFile: 'shakespeare/index.html'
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

const editionUpdateBooks = [
  inCollection('victorian', {
    slug: 'a-victorian-christmas',
    title: 'A Victorian Christmas',
    author: 'Astor Library',
    image: 'A Victorian Christmas Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/a-victorian-christmas',
    label: 'Cultural history',
    deck: 'Henry Cole had the first Christmas card printed in 1843, the year of A Christmas Carol, and in 1848 the Illustrated London News showed the royal family round a decorated tree. This is a history of how the Victorians made the Christmas that is still kept, with three pieces by Dickens printed complete.',
    editionIncludes: [
      'The Christmas tree and its royal associations',
      'The first commercial Christmas card and the rise of cheaper post',
      'Tom Smith, the Christmas cracker and Victorian consumer culture',
      'Christmas literature, workhouses, servants, charity, food and music'
    ],
    facts: [
      { label: 'Before Victoria', text: 'Kissing boughs, Twelfth Night, wassailing and New Year gifts were already changing before 1837.' },
      { label: 'New networks', text: 'Cheaper postage, railways and mass publishing made Christmas more visible and more widely shared.' },
      { label: 'Domestic focus', text: 'The period increasingly presented Christmas as a family-centred celebration organised around the home.' },
      { label: 'Dickens in full', text: 'Three Christmas pieces by Charles Dickens are reproduced, including A Christmas Tree and A Child’s Dream of a Star.' }
    ],
    overview: [
      'People often talk about the British Christmas as a set of ancient traditions. This book traces where they came from, and shows that many began with nineteenth-century changes in transport, print, shopping and family life.',
      'The history begins before Victoria’s accession with customs already becoming less common: kissing boughs, Twelfth Night celebrations, New Year gift-giving, wassailing and seasonal charity. It then follows the rapid Victorian reshaping of the festival through cheaper postage, railway travel, mass publishing and a growing consumer culture.',
      'Individual chapters examine the Christmas tree, the first commercial card, Tom Smith and the cracker, goose clubs and dinner, familiar carols, urban and rural celebration, servants below stairs and Christmas inside the workhouse. Christmas charity is set beside the New Poor Law and the workhouse.',
      'Literature is part of this social history. The book reproduces three Dickens pieces and discusses A Christmas Carol, The Chimes, Trollope’s Christmas at Thompson Hall and Gabriel Grub in The Pickwick Papers, as well as the Victorian Christmas number and ghost-story tradition.'
    ],
    editorial: [
      'The book puts objects, laws, work and writing into one chronology. Familiar things have histories of their own, and their meanings changed as the royal household, the factories and ordinary homes took them up.',
      'A single custom can be followed through the century, or the whole period read through, as Christmas became more domestic, more commercial and more public.'
    ],
    topics: [
      { title: 'Tradition and invention', body: 'The book distinguishes older seasonal customs from nineteenth-century practices that quickly acquired the authority of tradition.' },
      { title: 'Home and labour', body: 'Family celebration is read beside the work performed by servants, traders, postal workers and people living under the Poor Law.' },
      { title: 'Print and imagination', body: 'Cards, periodicals, carols and ghost stories helped make Christmas a shared national image as well as a private celebration.' }
    ]
  }),
  inCollection('victorian', {
    slug: 'jane-eyre',
    title: 'Jane Eyre',
    author: 'Charlotte Brontë',
    image: 'Jane Eyre Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/jane-eyre',
    label: 'Novel · 1847',
    deck: 'Jane Eyre is an orphan at Gateshead, shut in the red room by her aunt, and then a pupil at Lowood, a charity school where the girls go hungry. At eighteen she becomes governess at Thornfield Hall, where Mr Rochester lives and where she hears laughter from the third storey. Charlotte Brontë published the novel in 1847 as Currer Bell.',
    editionIncludes: [
      'Original introduction and critical essays',
      'Chapter summaries and historical context boxes',
      'Character studies, themes and key-passage analysis',
      'Chronology, glossary, bibliography and reception history'
    ],
    facts: [
      { label: 'October 1847', text: 'The novel first appeared as Jane Eyre: An Autobiography.' },
      { label: 'Currer Bell', text: 'Brontë published the first edition under her masculine pseudonym.' },
      { label: 'Complete text', text: 'The Astor edition is unabridged and does not modernise Brontë’s spelling or characteristic punctuation.' },
      { label: 'Added documents', text: 'Brontë’s Preface to the second edition and Note to the third are included.' }
    ],
    overview: [
      'Jane is an orphan in the house of her aunt, Mrs Reed, who dislikes her and lets her cousins bully her. After she has hit back at John Reed and been locked in the room where her uncle died, she is sent to Lowood School. There the girls are cold and underfed, and many of them die in an outbreak of typhus. Jane makes two friends, Helen Burns and Miss Temple, and stays for eight years.',
      'At Thornfield Hall Jane teaches Adèle, the ward of Edward Fairfax Rochester. She falls in love with him and he asks her to marry him. The wedding is stopped in the church by the news that he already has a wife, Bertha Mason, who is kept on the third storey of the house. Rochester begs Jane to live with him abroad. She refuses, and leaves Thornfield alone with almost no money.',
      'She is taken in by St John Rivers and his sisters, who turn out to be her cousins, and she shares with them a fortune left to her by an uncle. St John asks her to marry him and work with him as a missionary in India, although he does not love her. She is on the point of agreeing when she hears Rochester’s voice calling her, and goes to find him.',
      'The supporting material covers the Gothic novel, class and the position of the governess, marriage and property law, madness and confinement, Jamaica and the empire, religion, gender, and Jane’s way of addressing the reader.'
    ],
    editorial: [
      'Brontë’s chapter divisions, paragraphing, spelling and punctuation are kept. The historical notes come in boxes after each chapter, and there are no footnotes on the pages of the novel.',
      'The edition also covers the Bell pseudonyms, the novel’s sources, the main critical readings, its reception, and the later lives of Jane, Rochester, Bertha Mason, St John Rivers and Helen Burns in other books.'
    ],
    topics: [
      { title: 'Independence and equality', body: 'Jane refuses to be Rochester’s mistress, and refuses to be St John’s wife without being loved. She marries when she has money of her own.' },
      { title: 'Gothic and domestic space', body: 'At Gateshead Jane is an unwanted relation, at Lowood a charity pupil, and at Thornfield a paid employee. Moor House is the first place where she has a family.' },
      { title: 'Voice and judgement', body: 'Jane tells the story ten years after her marriage. She often speaks to the reader directly, and comments on what she thought and did as a child.' }
    ]
  }),
  inCollection('victorian', {
    slug: 'the-haunted-man-and-the-ghosts-bargain',
    title: 'The Haunted Man and the Ghost’s Bargain',
    author: 'Charles Dickens',
    image: "The Haunted Man and the Ghost's Bargain Main Cover.png",
    purchaseUrl: 'https://astorlibrary.com/go/the-haunted-man-and-the-ghosts-bargain',
    label: 'Christmas book · 1848',
    deck: 'Redlaw, a chemist and lecturer, is visited by a phantom that looks exactly like him and offers to take away his painful memories. He accepts, and finds that he now passes the same forgetting to everyone he meets. It was the last of Dickens’s five Christmas books, published in December 1848.',
    editionIncludes: [
      'Original introduction and historical context',
      'Chapter summaries and contextual annotations',
      'Glossary, character guide and critical commentary',
      'An essay on stage history and Pepper’s Ghost'
    ],
    facts: [
      { label: '19 December 1848', text: 'Dickens published The Haunted Man as his fifth and final Christmas book.' },
      { label: 'Three parts', text: 'The Gift Bestowed, The Gift Diffused and The Gift Reversed retain the original structure.' },
      { label: 'A contagious bargain', text: 'Redlaw’s loss of painful memory passes to people around him.' },
      { label: 'Pepper’s Ghost', text: 'In 1862 John Henry Pepper used a scene from the story for the illusion that took his name.' }
    ],
    overview: [
      'Redlaw, who teaches chemistry in an old London college, is haunted by memories of a neglected childhood, a lost love and his sister’s death. On Christmas Eve a phantom in his own likeness offers to let him forget every sorrow, wrong and trouble he has known, and he agrees.',
      'The phantom then tells him that he will pass the gift to everyone he meets. As people lose their painful memories they also become ungrateful and unkind. A happy family begins to quarrel, and an old man turns away from his dying son.',
      'Milly Swidger, the keeper’s wife, is not affected. She has lost a child, and says that remembering it makes her kinder to others. A street child whom she has taken in is not affected either, because he has never been treated kindly and has nothing to forget.',
      'The concluding stage-history essay follows Dickens’s permission for Pepper to use a scene from the book in the optical illusion later called Pepper’s Ghost. Pepper recorded that the scene ran for fifteen months.'
    ],
    editorial: [
      'Dickens’s spelling, capitals and paragraphing are kept; quotation marks and dashes are made consistent and obvious misprints corrected. The notes come outside the story, and unfamiliar words are gathered in a glossary.',
      'The material after each chapter explains Victorian chemistry, poverty, ragged schools and Christmas customs, and the story’s structure, characters, criticism and reception.'
    ],
    topics: [
      { title: 'Memory and sympathy', body: 'Milly tells Redlaw that it is good to remember a wrong, because then we can forgive it. The story bears her out.' },
      { title: 'Knowledge and experiment', body: 'Redlaw is a chemist, and thinks of the gift first as an antidote and then as an infection. In the end he reasons his way out of it by means of what he knows about matter.' },
      { title: 'Stage afterlife', body: 'In 1862 John Henry Pepper showed a scene from the story at the Royal Polytechnic Institution, using a sheet of glass and a hidden actor to make a ghost appear on the stage.' }
    ]
  }),
  inCollection('modern', {
    slug: 'mrs-dalloway',
    title: 'Mrs Dalloway',
    author: 'Virginia Woolf',
    image: 'Mrs Dalloway Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/mrs-dalloway',
    label: 'Novel · 1925',
    deck: 'On a Wednesday in June 1923, Clarissa Dalloway walks through Westminster to buy flowers for the party she is giving that evening. In Regent’s Park, Septimus Warren Smith, who fought in the war and hears the dead talking, waits with his Italian wife for an appointment with a Harley Street doctor. The two never meet.',
    editionIncludes: [
      'Original introduction and contextual essays',
      'Explanatory footnotes throughout the novel',
      'Restored section breaks and guided reading parts',
      'Character, passage and critical commentary'
    ],
    facts: [
      { label: 'June 1923', text: 'The novel’s action unfolds over a single day in post-war London.' },
      { label: 'Two paths', text: 'Clarissa and Septimus never meet, but the city, clocks and the party connect their stories.' },
      { label: 'Twelve breaks', text: 'Woolf’s original white-space divisions are restored, including one lost in a 1942 resetting.' },
      { label: 'Sixteen parts', text: 'The Astor edition adds four clearly marked reading divisions within Woolf’s exceptionally long ninth section.' }
    ],
    overview: [
      'Clarissa walks through Westminster and St James’s to buy flowers. She remembers Bourton, the country house where she grew up, her friend Sally Seton, and Peter Walsh, whom she refused to marry. All of them come to her party in the evening.',
      'In Bloomsbury and Regent’s Park Septimus Warren Smith, who served in the First World War, has begun to see and hear things that are not there. He is tormented because he felt nothing when his officer and friend Evans was killed. One doctor tells him that he is not ill. Another says that he lacks a sense of proportion, and orders him to rest in the country, away from his wife, Rezia.',
      'The narrative passes from one person to another as they notice the same motor car, the same aeroplane or the same clock. The news of Septimus’s death reaches Clarissa’s party through his doctor’s wife.',
      'The edition explains historical and literary references, and keeps Woolf’s punctuation.'
    ],
    editorial: [
      'The reading text follows the first American setting of 1925 as preserved in a later Harcourt impression, with the erroneous Richard corrected to Peter near the close. Woolf’s twelve original section breaks are restored.',
      'The text is divided into sixteen numbered parts as places to stop. The contents page shows which breaks are Woolf’s and which four were added, each at a point where a clock strikes.'
    ],
    topics: [
      { title: 'Time and consciousness', body: 'The clocks of London strike through the day, while the characters are often thinking about something that happened thirty years before.' },
      { title: 'War and medicine', body: 'Septimus is still suffering from the effects of the war, and his doctors have the power to send him away from his wife.' },
      { title: 'Privacy and society', body: 'Clarissa values her privacy, and also likes to bring people together who would not otherwise meet.' }
    ]
  }),
  inCollection('romantic', {
    slug: 'the-rime-of-the-ancient-mariner',
    title: 'The Rime of the Ancient Mariner',
    author: 'Samuel Taylor Coleridge',
    image: 'Rime of the Ancient Mariner Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-rime-of-the-ancient-mariner',
    label: 'Poem · 1798 / 1834 text',
    deck: 'An old sailor stops one of three guests on the way to a wedding and makes him listen to the story of how he shot an albatross, and what happened to his ship afterwards. Coleridge published the poem in Lyrical Ballads in 1798 and added the prose gloss in the margin for the version of 1817.',
    editionIncludes: [
      'Complete 1834 text, Coleridge’s final lifetime version',
      'The full marginal gloss first added in 1817',
      'Continuous line numbers and same-page commentary',
      'Introductions to composition, sources, verse and revision'
    ],
    facts: [
      { label: '1798', text: 'The poem first appeared in Lyrical Ballads.' },
      { label: '1817', text: 'Coleridge added the antiquarian marginal gloss.' },
      { label: '1834', text: 'This edition follows the last version Coleridge saw through the press.' },
      { label: '625 lines', text: 'All seven parts are continuously numbered for reference.' }
    ],
    overview: [
      'An Ancient Mariner stops a wedding guest and describes a voyage southwards beyond the equator into mist, snow and ice. When an albatross appears through the fog, the crew welcomes and feeds it. Without explaining why, the Mariner shoots the bird.',
      'The ship escapes the ice but becomes trapped beneath a burning sun. The dead bird is hung around the Mariner’s neck, and a spectral vessel arrives carrying Death and Life-in-Death. He survives the loss of the crew and watches their bodies rise to work the ship.',
      'He comes home, and his punishment does not end. At uncertain times a pain comes over him, and he has to find another person and tell the story before he can be free of it.',
      'In 1817 Coleridge added notes in the margin, in the manner of an old commentator, which explain the crime and the powers that pursue the ship. They are more confident than the verse, and do not always agree with it.'
    ],
    editorial: [
      'Notes at the foot of the page explain unfamiliar words and nautical and historical references, and record the main changes between the printings made in Coleridge’s lifetime.',
      'The introduction covers Coleridge’s work with William and Dorothy Wordsworth, voyage narratives and ballad sources, the 1798 publication, the gloss, the unusual verse form and the long history of revision.'
    ],
    topics: [
      { title: 'Crime without motive', body: 'The Mariner never says why he shot the bird, and nobody asks him. The gloss says only that he did it ‘inhospitably’.' },
      { title: 'Verse and gloss', body: 'The verse and the gloss are printed side by side, and do not always tell quite the same story.' },
      { title: 'Compelled narration', body: 'The Mariner has to tell his story again and again. It relieves his pain for a time, and it leaves his listener ‘like one that hath been stunned’.' }
    ]
  }),
  inCollection('romantic', {
    slug: 'the-sorrows-of-young-werther',
    title: 'The Sorrows of Young Werther',
    author: 'Johann Wolfgang von Goethe',
    image: 'The Sorrows of Young Werther Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-sorrows-of-young-werther',
    label: 'Novel · 1774 / 1787',
    deck: 'Werther writes to his friend Wilhelm about Lotte, whom he meets at a country dance already knowing that she is engaged to Albert. Goethe was twenty-four when he wrote the novel in 1774, and it made him famous across Europe.',
    editionIncludes: [
      'Original explanatory notes throughout',
      'Chapter summaries and historical context',
      'Biography, chronology and literary background',
      'Glossary, sources and reception history'
    ],
    facts: [
      { label: '1774', text: 'The anonymous first edition became an immediate European sensation.' },
      { label: '1787', text: 'Goethe substantially revised the novel and expanded its closing narrative.' },
      { label: 'Eighty-eight', text: 'The dated letters and fragments remain in sequence but are grouped into thirty editorial chapters.' },
      { label: '1854', text: 'The English reading text is R. Dillon Boylan’s translation of the later version.' }
    ],
    overview: [
      'Werther retreats to the countryside and finds temporary peace in nature, drawing and Homer. He falls in love with Charlotte, the eldest daughter of a widowed official, who cares for her younger siblings and is already promised to Albert.',
      'Told mostly through letters to Wilhelm, the novel stays close to Werther’s intense and increasingly unreliable view of things. Love becomes fixation, admiration becomes despair, and a period in government service fails to loosen the attachment.',
      'Goethe drew on events from 1772: his own love for Charlotte Buff, who was engaged to Johann Christian Kestner, and the death of Karl Wilhelm Jerusalem with pistols borrowed from Kestner. Details from both experiences entered the fiction.',
      'Near the end, a fictional editor takes over to reconstruct events Werther can no longer narrate. That formal change makes the limits of his letters newly visible.'
    ],
    editorial: [
      'The edition keeps the dates and order of the eighty-eight letters and fragments, and groups them into thirty chapters for reference. Footnotes explain literature, vocabulary, history and eighteenth-century culture.',
      'Supporting material covers the two versions, epistolary form, Homer, Ossian, Klopstock, Sturm und Drang, class convention, censorship, imitation, the disputed Werther effect and the international afterlife of the book.'
    ],
    topics: [
      { title: 'Feeling and perspective', body: 'The letters make Werther’s intensity immediate while limiting what the reader can know beyond his interpretation.' },
      { title: 'Life and fiction', body: 'Goethe combined events from his own life with the suicide of a young man he had known.' },
      { title: 'A European phenomenon', body: 'Translation, imitation, fashion, criticism and censorship made Werther a cultural event as well as a novel.' }
    ]
  }),
  inCollection('restoration', {
    slug: 'robinson-crusoe',
    title: 'Robinson Crusoe',
    author: 'Daniel Defoe',
    image: 'Robinson Crusoe.png',
    purchaseUrl: 'https://astorlibrary.com/go/robinson-crusoe',
    label: 'Novel · 1719',
    deck: 'Robinson Crusoe goes to sea against his father’s advice, is taken by pirates, becomes a planter in Brazil and in 1659 is shipwrecked alone on an island near the mouth of the Orinoco. He stays twenty-eight years. Defoe published the book in 1719 as Crusoe’s own story, with no author’s name.',
    editionIncludes: [
      'Original introduction and critical commentary',
      'Explanatory footnotes and chapter-end notes',
      'Chapter summaries and historical context',
      'Glossary, chronology and critical perspectives'
    ],
    facts: [
      { label: '1719', text: 'The first edition appeared without the twenty-chapter division used by this reading text.' },
      { label: 'September 1659', text: 'Crusoe dates the shipwreck that leaves him alone on the island.' },
      { label: 'Twenty-eight years', text: 'He salvages stores from the wreck, builds a house, grows corn, makes pottery and keeps goats.' },
      { label: 'Complete novel', text: 'The Astor edition is unabridged and principally follows the first edition.' }
    ],
    overview: [
      'Born in York, Crusoe rejects his father’s advice to remain in the middle station. Voyages bring storms, enslavement at Salé, escape down the African coast and prosperity as a plantation owner in Brazil.',
      'The ship is on its way to buy enslaved Africans on the Guinea coast when it is wrecked. Crusoe is the only survivor. He saves weapons and tools from the wreck, builds a house with a strong fence round it, keeps a journal, grows barley and rice, and makes pots. After an illness he begins to read the Bible and to believe that Providence has been directing his life.',
      'In his fifteenth year on the island he finds a human footprint, and is terrified. Nine years later he rescues a man from cannibals, calls him Friday, teaches him English and Christianity, and makes him his servant. An English ship arrives in the hands of mutineers. Crusoe helps the captain to recover it, and allows the crew to believe that he is the governor of the island.',
      'The notes also deal with trade, slavery and colonial settlement in the Atlantic world, and with the place of the book in the history of the English novel.'
    ],
    editorial: [
      'Spelling and punctuation are modernised where the sense needs it, but Defoe’s long sentences and dated journal entries are kept. Defoe did not divide the book into chapters; the familiar twenty were added by later editors.',
      'Footnotes explain nautical and archaic words, and each chapter is followed by a recap and a note on its context. Longer sections cover Defoe, Alexander Selkirk, Providence, property, Friday, realism, criticism and adaptation.'
    ],
    topics: [
      { title: 'Labour and property', body: 'When Crusoe has worked on something he regards it as his own. In time he regards the whole island in the same way, and calls himself its king.' },
      { title: 'Providence and narrative', body: 'Crusoe often gives two explanations of an event, the one that he thought of at the time and the one that he has come to believe since. In most cases the second is religious.' },
      { title: 'Colonial authority', body: 'Crusoe teaches Friday to call him ‘Master’. He has been a slave himself, has sold a boy, and was on his way to buy slaves when he was wrecked.' }
    ]
  }),
  inCollection('renaissance', {
    slug: 'selected-poems-of-john-skelton',
    title: 'Selected Poems of John Skelton',
    author: 'John Skelton',
    image: 'Skelton Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/selected-poems-of-john-skelton',
    label: 'Early Tudor poetry',
    deck: 'John Skelton, priest and tutor to the young Henry VIII, wrote in short, tumbling rhymed lines that are still called Skeltonics. The fourteen poems here run from his elegy on the Earl of Northumberland to ‘Philip Sparrow’, a schoolgirl’s lament for her pet bird, and his attacks on Cardinal Wolsey. The text is Alexander Dyce’s of 1843, and every cut is marked.',
    editionIncludes: [
      'Original footnotes and poem-by-poem headnotes',
      'Historical and literary context throughout',
      'Original spelling with line numbers for reference',
      'Critical essays, glossary and reader’s companion'
    ],
    facts: [
      { label: 'Fourteen works', text: 'The selection spans elegy, lyric, devotion, satire, portraiture and Skeltonic verse.' },
      { label: '1843 text', text: 'The reading text follows Alexander Dyce’s Poetical Works of John Skelton.' },
      { label: 'Original spelling', text: 'Spelling is preserved, with u/v and i/j regularised and yogh and thorn transliterated.' },
      { label: 'Five extracts', text: 'Longer poems are cut only at declared section or stanza boundaries.' }
    ],
    overview: [
      'Skelton was a poet, priest, royal tutor and satirist at the early Tudor court. His short, heavily rhymed lines became so recognisable that they are now called Skeltonics, but the selection also shows his command of formal elegy, devotional writing and longer courtly structures.',
      'The volume includes On the Death of King Edward the Fourth, Upon the Dolorous Death of the Earl of Northumberland, Upon a Dead Man’s Head, Womanhood, Wanton, Ye Want, Mannerly Margery Milk and Ale, The Bowge of Court, Philip Sparrow, The Tunning of Elinour Rumming, Speak, Parrot, Colin Clout and Why Come Ye Not to Court?, with lyrics from The Garland of Laurel.',
      'Philip Sparrow, Speak, Parrot, Colin Clout, Why Come Ye Not to Court? and the Garland lyrics are presented as clearly identified extracts. The headnotes state every cut and keep selection from masquerading as completeness.'
    ],
    editorial: [
      'Dyce’s textual apparatus is removed and line numbers are added. The original spelling is kept, because so much of Skelton’s voice is in it, and a glossary and footnotes explain it.',
      'The critical material covers Skelton’s life, Henry VIII, Cardinal Wolsey, the Tudor court, religious and political satire, the short rhyming Skeltonic line, and the poems’ reception.'
    ],
    topics: [
      { title: 'The Skeltonic line', body: 'Short lines and accumulating rhyme create speed, insistence, interruption and comic or satirical pressure.' },
      { title: 'Court and danger', body: 'Praise, patronage and attack are written within a world where proximity to political power could both enable and endanger a poet.' },
      { title: 'Selection and text', body: 'Headnotes identify extracts and editorial choices so that readers can distinguish the historical text from this volume’s design.' }
    ]
  }),
  inCollection('ancient', {
    slug: 'the-iliad',
    title: 'The Iliad',
    author: 'Homer, translated by Samuel Butler',
    image: 'The Iliad.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-iliad',
    label: 'Epic · Butler translation, 1898',
    deck: 'In the tenth year of the Trojan War, Agamemnon takes the captive woman Briseis from Achilles, and Achilles stays out of the fighting until Hector kills his friend Patroclus. The poem ends with Priam coming to Achilles by night to ransom his son’s body. Astor uses Samuel Butler’s prose translation of 1898.',
    editionIncludes: [
      'Samuel Butler’s complete 1898 prose translation',
      'Footnotes on vocabulary, names and Homeric terms',
      'Summaries and context boxes for all twenty-four books',
      'Critical essays, character studies and thematic analysis',
      'Glossary, bibliography and teaching pathways'
    ],
    facts: [
      { label: 'Twenty-four books', text: 'The poem’s inherited division is retained throughout the edition.' },
      { label: 'A short span', text: 'The Iliad covers a few weeks in the last year of the Trojan War.' },
      { label: '1898', text: 'Samuel Butler published the complete prose translation used here.' },
      { label: 'Roman names', text: 'Notes explain Butler’s Victorian vocabulary and his use of Roman names for Greek gods and heroes.' }
    ],
    overview: [
      'Achilles and Agamemnon quarrel over a captive woman. Achilles withdraws from the battle, and the Greeks begin to lose. Because honour is something that other people give, and can take back, he feels that he has been left with nothing, and for a long time he will not listen to any offer.',
      'Hector drives the Greeks back to their ships. Patroclus goes out to save them in Achilles’ armour, and is killed. Achilles then returns to the fighting for the sake of revenge. The poem does not go on to the fall of the city. It ends with Priam’s visit to Achilles and the funeral of Hector.',
      'Butler wanted his prose to be easy to read, and it keeps the story moving. The notes explain unfamiliar words, the society and religion of the poem and the terms used for weapons and fighting. No knowledge of Greek is needed.'
    ],
    editorial: [
      'Each book of the poem has a summary and a note on its context. Longer essays introduce Homer, Samuel Butler’s translation, oral poetry, the Homeric question, the history that may lie behind Troy, and how the poem came down to us.',
      'Character studies and critical essays follow honour, glory, death, fate, the gods, the speeches, the similes and the fighting, and what later readers have made of Achilles, Hector, Priam and the war.'
    ],
    topics: [
      { title: 'Anger and honour', body: 'Achilles leaves the battle because he has been dishonoured in public, and many Greeks are killed as a result.' },
      { title: 'Mortality and glory', body: 'The heroes want lasting fame, and the poem never forgets that their bodies can be broken and that their families will grieve.' },
      { title: 'Priam and Achilles', body: 'Priam comes to Achilles in the enemy camp, and the poem ends with a funeral.' }
    ]
  }),
  inCollection('shakespeare', {
    slug: 'shakespeares-sonnets',
    title: 'Shakespeare’s Sonnets',
    author: 'William Shakespeare',
    image: "Shakespeare's Sonnets Main Cover.png",
    purchaseUrl: 'https://astorlibrary.com/go/shakespeares-sonnets',
    label: 'Poetry · 1609',
    deck: 'All 154 sonnets, in the order Thomas Thorpe printed them in 1609. Each page holds one complete poem, with a short headnote and notes underneath, so the argument can be followed without a second book open.',
    editionIncludes: [
      'All 154 sonnets in the 1609 order',
      'One complete sonnet on each page',
      'A clear headnote introducing every poem',
      'Same-page explanations and an index of first lines'
    ],
    facts: [
      { label: '154 poems', text: 'The complete sequence follows the order of the 1609 quarto.' },
      { label: 'Sonnets 1–17', text: 'The opening group urges a beautiful young man to marry and preserve beauty through children.' },
      { label: 'Sonnets 127–152', text: 'The later sequence turns towards a dark-haired woman and a relationship marked by desire and self-reproach.' },
      { label: 'Two final myths', text: 'Sonnets 153 and 154 retell a classical story about Cupid and a healing spring.' }
    ],
    overview: [
      'The first seventeen sonnets advise a young man to marry and have children. From Sonnet 18 the poet promises that his verse will keep the young man’s beauty alive. The poems that follow are about absence, jealousy, betrayal and forgiveness, and some are about a rival poet who is writing in the young man’s praise.',
      'Sonnets 127 to 152 are mostly about a dark-haired woman. The poet desires her, laughs with her, and is often angry with her and with himself. The last two sonnets are versions of an old Greek poem about Cupid.',
      'Each page has one complete sonnet. A short headnote says what it is about, and notes at the foot of the page explain difficult words and passages and point out places where the text is uncertain.'
    ],
    editorial: [
      'The introduction covers Shakespeare’s life, the quarto of 1609, Thomas Thorpe’s dedication to Mr W. H., the likely dates of the poems, and the history of the English sonnet.',
      'Each sonnet is printed whole on the page, with line numbers and its notes, and there is an index of first lines.'
    ],
    topics: [
      { title: 'Sonnets in groups', body: 'Many of the sonnets continue the thought of the one before. Sonnet 116, which is often read alone at weddings, comes just before a poem in which the poet apologises for having neglected his friend.' },
      { title: 'Time and verse', body: 'The poet says again and again that his verse will outlast Time. In other places, such as Sonnets 65 and 76, he is less confident about it.' },
      { title: 'Who are the people?', body: 'Nobody has proved who the young man, the woman and the rival poet were, or whether they were real people. The poems give very few facts about them.' }
    ]
  }),
  inCollection('shakespeare', {
    slug: 'the-rape-of-lucrece-and-venus-and-adonis',
    title: 'The Rape of Lucrece and Venus and Adonis',
    author: 'William Shakespeare',
    image: 'The Rape of Lucrece and Venus and Adonis Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-rape-of-lucrece-and-venus-and-adonis',
    label: 'Two narrative poems · 1593–94',
    deck: 'Shakespeare’s two long poems, written while plague had closed the London theatres in 1592–94 and both dedicated to the young Earl of Southampton. In Venus and Adonis the goddess tries to seduce a boy who only wants to go hunting; in Lucrece a Roman wife is raped by the king’s son. Both are here complete, with notes on the same page.',
    editionIncludes: [
      'Complete texts of both narrative poems',
      'Line-by-line notes printed on the same page',
      'Line numbers, introductions and a full glossary',
      'Themes, contexts, close readings and teaching pathways'
    ],
    facts: [
      { label: '1593', text: 'Venus and Adonis established Shakespeare’s named reputation in print.' },
      { label: '1594', text: 'The Rape of Lucrece was the graver labour promised in the earlier dedication.' },
      { label: 'Complete pair', text: 'Both poems appear without abridgement in one volume.' },
      { label: 'Modern spelling', text: 'Spelling and punctuation are modernised while wording, stanza forms and rhyme schemes remain.' }
    ],
    overview: [
      'In <em>Venus and Adonis</em> the goddess of love pulls a young hunter off his horse and spends most of a day trying to persuade him to kiss her. He would rather go hunting, and says so. The next morning he is killed by a boar, and Venus turns him into a flower.',
      '<em>The Rape of Lucrece</em> begins with Tarquin riding through the night to the house of a friend’s wife. The rape takes place before the middle of the poem. The rest is about Lucrece: what she says to herself, how she decides to tell her husband, and how her death leads to the banishment of the Roman kings.',
      'Both poems are dedicated to the Earl of Southampton. The dedication of <em>Venus and Adonis</em> (1593) promises him ‘some graver labour’, which is usually taken to mean <em>Lucrece</em> (1594). In each of them one person tries to force another, by argument or by violence. In the first the pursuer is a goddess and much of the poem is comic, while in the second there is very little comedy.'
    ],
    editorial: [
      'The text is based on the first quartos of 1593 and 1594. Spelling and punctuation are modernised. Shakespeare’s wording, stanzas and rhymes are not changed.',
      'Notes on the same page as the poem explain difficult words and references to classical stories. The introductions and essays discuss the sources, the language of the poems, and what critics have said about them, and there is a long glossary at the back.'
    ],
    topics: [
      { title: 'Desire and refusal', body: 'Venus and Tarquin both compare the person they want to something that can be taken or eaten. Compare what Adonis and Lucrece say in reply.' },
      { title: 'Violence and testimony', body: 'Lucrece believes that her husband’s honour has been damaged, although she has done nothing wrong. Look at how she decides what to tell him, and when.' },
      { title: 'Print and reputation', body: 'The dedications are the first places where Shakespeare’s name appeared in print. Both poems were reprinted many times during his life.' }
    ]
  }),
  inCollection('shakespeare', {
    slug: 'edward-iii',
    title: 'Edward III',
    author: 'William Shakespeare and a collaborator',
    image: 'Edward III Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/edward-iii',
    label: 'Shakespeare Apocrypha · Volume I',
    range: 'apocrypha',
    volume: 'I',
    deck: 'Edward III was printed without an author’s name in 1596 and left out of collected Shakespeare until the 1990s. The scenes in which the king tries to seduce the Countess of Salisbury are now generally given to Shakespeare. Who wrote the rest is still argued over.',
    editionIncludes: ['Complete play edited from the 1596 quarto', 'Scene summaries before every scene', 'Explanatory notes at the foot of each page', 'Introductions to authorship, sources and performance'],
    facts: [
      { label: '1596 quarto', text: 'The play was printed anonymously and did not enter the First Folio.' },
      { label: 'Two movements', text: 'The Countess of Salisbury episode gives way to campaigns at Crécy, Calais and Poitiers.' },
      { label: 'Shared authorship', text: 'Modern scholarship generally accepts a Shakespeare contribution without agreeing on the collaborator.' },
      { label: 'Volume I', text: 'The first volume in the Astor Shakespeare Apocrypha sequence.' }
    ],
    overview: [
      'Edward III is preparing to invade France, because he believes that he is the rightful king of that country as well. The Scots attack first, and he goes north to rescue the Countess of Salisbury, whose castle they are besieging. He falls in love with her at once, although both of them are married. He has a poem written in her praise, and orders her own father to persuade her to give in.',
      'The Countess refuses. When the king will not stop, she shows him two knives. One of them, she says, is for him to kill his wife with, who lives in her heart, and with the other she will kill her husband in her own. He understands that she would sooner die, and is ashamed of himself. The rest of the play is about his campaigns in France, where his son, the Black Prince, wins his reputation at Crécy and Poitiers.',
      'The Countess is not mentioned after the second act. Critics who defend the play’s construction point out that the king has to learn to keep his word and control his temper in both halves. Others think that the two parts were written by different people who did not take much trouble to join them.'
    ],
    editorial: [
      'The complete text of the first quarto, in modernised spelling and punctuation. Each scene opens with a short summary, and the notes are at the foot of the page.',
      'The introductions discuss who may have written the play, the chronicles and the prose tale from which the story was taken, the play’s verse, the early text, and modern productions.'
    ],
    topics: [
      { title: 'The king and the Countess', body: 'How does the Countess manage to refuse a king without being disloyal to him? Look at the way in which she uses the word ‘lend’.' },
      { title: 'Father and prince', body: 'At Crécy the king refuses three times to send help to his son, who is surrounded. He says that the prince must win his own reputation. Is he right?' },
      { title: 'A disputed canon', body: 'The line ‘Lilies that fester smell far worse than weeds’ appears both in the play and in Shakespeare’s Sonnet 94. Nobody knows which came first.' }
    ]
  }),
  inCollection('shakespeare', {
    slug: 'arden-of-faversham',
    title: 'Arden of Faversham',
    author: 'Anonymous; partly attributed to Shakespeare or Thomas Kyd',
    image: 'Arden of Faversham Main Coverr.png',
    purchaseUrl: 'https://astorlibrary.com/go/arden-of-faversham',
    label: 'Shakespeare Apocrypha · Volume II',
    range: 'apocrypha',
    volume: 'II',
    deck: 'In February 1551 Thomas Arden of Faversham was murdered in his own house by men his wife, Alice, had hired. Holinshed’s Chronicles told the story, and an anonymous play printed in 1592 put it on stage. Some scholars find Shakespeare in the scene where Alice quarrels with her lover, Mosbie; the introduction sets out the cases for him, for Thomas Kyd and for several hands.',
    editionIncludes: ['Modernised text of the 1592 first quarto', 'Scene summaries before each scene', 'Line numbers and same-page explanatory notes', 'Introductions to authorship, sources and performance'],
    facts: [
      { label: '1551 crime', text: 'The plot transforms the murder of Thomas Arden at Faversham into domestic tragedy.' },
      { label: '1592 quarto', text: 'The anonymous first printing was followed by quartos in 1599 and 1633.' },
      { label: 'Repeated failure', text: 'Poison, ambush and hired killers repeatedly fail before the murder succeeds at home.' },
      { label: 'Volume II', text: 'The second Astor Shakespeare Apocrypha volume.' }
    ],
    overview: [
      'Alice Arden is in love with Mosbie, a steward who used to mend clothes for a living, and wants her husband dead so that she can marry him. She and Mosbie draw other people into the plot. They promise Mosbie’s sister Susan both to Michael, the Ardens’ servant, and to Clarke, a painter who knows about poisons. Greene, who has lost land to Arden, hires two criminals called Black Will and Shakebag.',
      'Arden tastes the poison in his broth and stops eating. In London a shop shutter falls on Black Will’s head just as he is about to strike. Michael, who is supposed to leave a door unlocked, is too frightened to do it. A nobleman rides up on Rainham Down when the pistol is already aimed, and in the marshes the murderers lose their way in a fog. The audience is never sure whether to laugh.',
      'Alice is the most determined of them and also the first to have doubts. In the middle of the play she tells Mosbie that she wants to be an honest wife again, and they abuse each other bitterly before they make it up. This quarrel is the scene that has most often been claimed for Shakespeare. Arden is finally killed at home, while he is playing a game of backgammon with Mosbie.'
    ],
    editorial: [
      'The edition follows the first quarto in modernised spelling and punctuation, with scene summaries, line numbering and notes on the same page.',
      'The introduction describes the real murder and Holinshed’s account of it, the three early editions, other plays about crimes in ordinary families, the history of the play on the stage, and the arguments for Shakespeare, Kyd and other possible authors.'
    ],
    topics: [
      { title: 'Crime at home', body: 'Most tragedies of the time were about kings and nobles. This one is about a landowner in a small Kentish town. How much do we learn about the way in which people in the house live?' },
      { title: 'Luck or judgement?', body: 'Shakebag says that Arden has ‘wondrous holy luck’. Is God protecting him, or are the murderers simply bad at their job?' },
      { title: 'Attribution and evidence', body: 'Compare the quarrel between Alice and Mosbie with a scene between Macbeth and Lady Macbeth. What would count as evidence that the same person wrote both?' }
    ]
  }),
  inCollection('shakespeare', {
    slug: 'locrine',
    title: 'Locrine',
    author: 'Anonymous; attributed variously to Greene, Peele and others',
    image: 'Locrine Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/locrine',
    label: 'Shakespeare Apocrypha · Volume III',
    range: 'apocrypha',
    volume: 'III',
    deck: 'Locrine, eldest son of Brutus, the legendary founder of Britain, defeats the invading Huns and then falls for Estrild, the captive wife of their king, Humber. The play was printed in 1595 as ‘overseen and corrected’ by W. S., which was enough to get it into the Third Folio of Shakespeare in 1664. Nobody knows who wrote it.',
    editionIncludes: ['Complete modern-spelling text of the 1595 quarto', 'Scene summaries and line-numbered text', 'Same-page explanatory notes', 'Introductions to authorship, sources and performance'],
    facts: [
      { label: '1595 quarto', text: 'The title page said the play was overseen and corrected by W. S.' },
      { label: '1664', text: 'The initials helped bring Locrine into the enlarged Third Folio.' },
      { label: 'Five dumb shows', text: 'Ate introduces each act with emblematic classical action.' },
      { label: 'Volume III', text: 'The third Astor Shakespeare Apocrypha volume.' }
    ],
    overview: [
      'Brutus is dying, and divides Britain between his three sons, Locrine, Camber and Albanact. Humber, king of the Scythians (whom the play also calls Huns), lands in the north and defeats Albanact, who kills himself. The other two brothers defeat the invaders in turn. Among the prisoners is Humber’s wife, Estrild, and Locrine falls in love with her.',
      'Locrine is married to his cousin Gwendoline and is afraid of her father, the old soldier Corineus. He keeps Estrild hidden under the ground for seven years. When Corineus dies he sends his wife away and brings Estrild out as his queen. Gwendoline raises an army in Cornwall and defeats him. Locrine and Estrild kill themselves, and their daughter Sabren drowns herself in the river that is named after her, the Severn.',
      'The comic scenes are about Strumbo, a cobbler who writes absurd love letters and is made to join the army against his will. He lives through one battle by lying down and saying that he is dead. Before each act Ate, the goddess of revenge, comes in with thunder and lightning and explains a short scene in mime.'
    ],
    editorial: [
      'The complete play appears in modern spelling with line numbers, summaries and same-page commentary.',
      'The introduction explains why the play was once thought to be Shakespeare’s, and why it is not now. It discusses the initials W. S., the claims that have been made for Charles Tilney, Robert Greene and George Peele, the sources, the signs that the text has been revised, and the few productions.'
    ],
    topics: [
      { title: 'Legendary Britain', body: '<em>King Lear</em> also begins with a king who divides Britain between his three children. What goes wrong in each play?' },
      { title: 'The dumb shows', body: 'In the first dumb show a lion is killed by an archer, and in another a crocodile is stung by a snake. How does Ate explain what they mean?' },
      { title: 'Initials and attribution', body: 'Several writers of the time had the initials W. S. What else would you want to know before deciding what they mean here?' }
    ]
  }),
  inCollection('shakespeare', {
    slug: 'sir-thomas-more',
    title: 'Sir Thomas More',
    author: 'Anthony Munday and collaborators, including an attributed Shakespeare addition',
    image: 'Sir Thomas More Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/sir-thomas-more',
    label: 'Shakespeare Apocrypha · Volume IV',
    range: 'apocrypha',
    volume: 'IV',
    deck: 'The only literary manuscript that may be in Shakespeare’s handwriting is three pages of this play, the scene in which More talks down the London rioters of 1517, who want foreigners driven out. The rest was written by Anthony Munday and others, revised by several hands and marked for cuts by the Master of the Revels. Astor prints the whole surviving play with its additions.',
    editionIncludes: ['The complete play and surviving additions', 'The scene preserved in the hand attributed to Shakespeare', 'Scene summaries and line-numbered text', 'Explanatory notes on the relevant page'],
    facts: [
      { label: 'Working manuscript', text: 'The play survives through composition, revision, censorship and recopying by several hands.' },
      { label: 'Hand D', text: 'Three pages of the Ill May Day scene are widely attributed to Shakespeare’s handwriting.' },
      { label: 'Six hands', text: 'Munday, Chettle, Heywood, Dekker, Shakespeare and a theatrical scribe have been associated with the document.' },
      { label: 'Volume IV', text: 'The fourth Astor Shakespeare Apocrypha volume.' }
    ],
    overview: [
      'More begins the play as a sheriff of London, becomes Lord Chancellor, and is beheaded. The first part is about the riot known as Ill May Day, when Londoners attacked the foreign craftsmen who had settled in the city. The leaders complain that the strangers insult them and take their work.',
      'More persuades the rioters to give up. He asks them to picture the foreigners walking to the coast with their children and their luggage, and then asks which country would take them in if they were banished for rebellion themselves. This speech is in the handwriting known as Hand D, which most scholars believe to be Shakespeare’s. A pardon arrives too late to save John Lincoln, one of the leaders, who has already been hanged.',
      'The middle of the play shows More at home as a cheerful host. He dresses a servant in his own clothes to see whether Erasmus can tell the difference, and takes over a part in a play when one of the actors is late. When the king sends him some articles to sign he refuses, although the play never says what they are. He goes on making jokes on the scaffold.'
    ],
    editorial: [
      'The spelling is modernised. The later additions, the damaged passages and the unfinished parts are all included.',
      'The introductions discuss the six handwritings, the evidence about Hand D, the censor Edmund Tilney, the real Thomas More, the sources, the verse and prose, and modern productions.'
    ],
    topics: [
      { title: 'More and the rioters', body: 'More uses two arguments, one about pity and the other about obedience to the king. Which of them persuades the crowd?' },
      { title: 'More’s refusal', body: 'The play says very little about why More will not sign. Why might the authors have thought it safer to leave this out?' },
      { title: 'The manuscript', body: 'Several writers worked on the manuscript, and the Master of the Revels has written his orders on it. What can we learn from it about how plays were made?' }
    ]
  }),
  inCollection('shakespeare', {
    slug: 'thomas-lord-cromwell',
    title: 'Thomas Lord Cromwell',
    author: 'Anonymous',
    image: 'Thomas Lord Cromwell Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/thomas-lord-cromwell',
    label: 'Shakespeare Apocrypha · Volume V',
    range: 'apocrypha',
    volume: 'V',
    deck: 'Thomas Cromwell, a blacksmith’s son from Putney, travels through Europe, serves Cardinal Wolsey, rises to be Henry VIII’s chief minister and is executed in 1540. The play was printed in 1602 as by ‘W. S.’, which later got it into the Shakespeare apocrypha.',
    editionIncludes: ['The complete play in modernised spelling', 'Scene summaries and line-numbered text', 'Explanatory notes on the relevant page', 'Introductions to authorship, history and performance'],
    facts: [
      { label: '1602 quarto', text: 'The title page used the attribution W. S. and named the Lord Chamberlain’s Men.' },
      { label: '1613 quarto', text: 'A second printing named the company as the King’s Men.' },
      { label: 'Moral history', text: 'The drama reshapes biography around advancement, gratitude and unstable fortune.' },
      { label: 'Volume V', text: 'The fifth Astor Shakespeare Apocrypha volume.' }
    ],
    overview: [
      'Thomas Cromwell studies in his father’s smithy in Putney, and annoys the workmen by asking them to hammer more quietly. He goes to Antwerp as a clerk to some English merchants, and then travels in Italy with Hodge, one of his father’s men. At Bologna he helps the Earl of Bedford to escape from his enemies by making him change clothes with Hodge.',
      'In England he works for Cardinal Wolsey and then for the king, and is made Lord Chancellor. He does not forget the people who helped him when he was poor. He finds Friskiball, a merchant from Florence who once gave him money and is now a beggar himself, and pays him back many times over.',
      'Stephen Gardiner, the Bishop of Winchester, hates Cromwell for closing the monasteries. He pays two witnesses to swear that they have heard Cromwell threaten the king. The Earl of Bedford tries to warn him, but Cromwell puts the letter in his pocket and does not read it in time. He is beheaded, and a messenger arrives just afterwards with a reprieve.'
    ],
    editorial: [
      'The complete play is modernised and supplied with scene summaries, lineation and same-page commentary.',
      'The introduction compares the play with what is known about the real Cromwell. It also discusses the two early editions, the question of who wrote the play, its treatment of religion and trade, the sources, and its performance.'
    ],
    topics: [
      { title: 'Fortune and advancement', body: 'At the height of his success Cromwell meets several people from his past. Does the play suggest that he deserved his good fortune, or that he was lucky?' },
      { title: 'Debt and gratitude', body: 'Friskiball, a hostess and the Banisters are all helped by Cromwell, or by one another. What does the author want us to think of him?' },
      { title: 'History reshaped', body: 'There were no hired witnesses and no late reprieve in the life of the real Cromwell. Why might a dramatist have added them?' }
    ]
  }),
  inCollection('shakespeare', {
    slug: 'the-london-prodigal',
    title: 'The London Prodigal',
    author: 'Anonymous',
    image: 'The London Prodigal Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-london-prodigal',
    label: 'Shakespeare Apocrypha · Volume VI',
    range: 'apocrypha',
    volume: 'VI',
    deck: 'Young Flowerdale wastes his money and lies his way into a rich marriage, while his father, thought to be dead, watches him disguised as a servant. The play was printed in 1605 with William Shakespeare’s name on the title page. It is not now thought to be his.',
    editionIncludes: ['The complete text of the 1605 quarto', 'Scene summaries and line-numbered text', 'Explanatory notes on the relevant page', 'Introductions to authorship, context and performance'],
    facts: [
      { label: '1605 quarto', text: 'The title page named Shakespeare and claimed performance by the King’s Men.' },
      { label: 'City comedy', text: 'Bonds, sureties, wills, bills and arrest give the Prodigal Son story a London economy.' },
      { label: 'Disputed author', text: 'Dekker, Jonson, Marston, Wilkins, Heywood and others have been proposed without settlement.' },
      { label: 'Volume VI', text: 'The sixth Astor Shakespeare Apocrypha volume.' }
    ],
    overview: [
      'A merchant comes home from Venice disguised as a sailor called Kester. He arranges for his son Flowerdale to be told that he is dead, and goes to work for him as a servant, to see how he behaves. The son gambles, fights, swears and borrows money that he cannot repay. His father is shocked, and also seems to enjoy it.',
      'Flowerdale pretends to be rich by means of a false will, and is chosen by Sir Lancelot Spurcock as a husband for his daughter Luce. He is arrested for debt as he comes out of the church. Luce’s father turns against him, but she refuses to leave the man she has married. Flowerdale takes her money and tells her to earn her living as a prostitute. She disguises herself as a Dutch servant called Tanikin and watches what becomes of him.',
      'Flowerdale loses the money at dice, tries to rob his wife’s sister on the road, and is reduced to begging. When he is accused of murdering his wife, she takes off her disguise and says that she still loves him. He is ashamed at last. His father then reveals who he is, and forgives him.'
    ],
    editorial: [
      'The complete 1605 text is modernised, with summaries, line numbers and explanatory notes on the page.',
      'The introduction discusses who wrote the play, and whether Shakespeare’s company acted it. It also has sections on London in 1605, on other plays about prodigal sons and patient wives, and on the dialects that some of the characters speak.'
    ],
    topics: [
      { title: 'Credit and identity', body: 'People go on lending to Flowerdale because others have done so before them. Make a list of the lies that he tells about money, and note who believes each of them.' },
      { title: 'Marriage and patience', body: 'Luce hardly knows Flowerdale when she is made to marry him. Why does she stay with him? Would a modern audience admire her for it?' },
      { title: 'A name on the title page', body: 'Most scholars believe the title page when it says that the King’s Men acted the play, and do not believe it when it says that Shakespeare wrote it. Is it reasonable to accept one statement and not the other?' }
    ]
  }),
  inCollection('shakespeare', {
    slug: 'the-puritan',
    title: 'The Puritan',
    author: 'Thomas Middleton',
    image: 'The Puritan Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/the-puritan',
    label: 'Shakespeare Apocrypha · Volume VII',
    range: 'apocrypha',
    volume: 'VII',
    deck: 'A rich widow in Watling Street swears she will never marry again, and a crew of penniless London tricksters set out to change her mind and marry her daughters. The play was printed in 1607 as by ‘W. S.’ and ended up in the Shakespeare apocrypha; it is now generally given to Thomas Middleton. The spelling is modernised.',
    editionIncludes: ['Complete modern-spelling text of the 1607 quarto', 'Scene summaries and line-numbered text', 'Same-page notes on language, satire and London life', 'Introductions to authorship, context and performance'],
    facts: [
      { label: '1607 quarto', text: 'The Stationers’ Register and title page used the initials W. S.' },
      { label: 'Middleton', text: 'Modern scholarship generally attributes the play to Thomas Middleton.' },
      { label: 'Watling Street', text: 'Recognisable London streets, parishes and the Marshalsea prison ground the frauds.' },
      { label: 'Volume VII', text: 'The seventh Astor Shakespeare Apocrypha volume.' }
    ],
    overview: [
      'Lady Plus has just lost her husband, and swears that she will never marry again. Her elder daughter Frances makes the same promise. The younger one, Moll, thinks that they are being ridiculous. George Pyeboard, who has been expelled from his university for stealing a cheese and lives by his wits, overhears them with his friend Skirmish, an old soldier.',
      'Pyeboard tells the widow’s fortune. He says that her husband is in purgatory for his dishonest dealings, and that her family will be struck by disasters unless she and Frances marry. To prove it he stages a sword fight in front of her house, and pretends to bring a dead man back to life. The gold chain belonging to her brother-in-law, Sir Godfrey, has disappeared, and Captain Idle, who pretends to be a magician, finds it.',
      'The widow agrees to marry Idle and Frances agrees to marry Pyeboard. They are on their way to the church when a nobleman stops them, and Skirmish, who has been left out of the profits, tells him everything. The two women marry the rich men who had been courting them before.'
    ],
    editorial: [
      'The modern-spelling text includes summaries, line numbers and notes on satire, language and London life.',
      'The introduction explains why the play was once printed among Shakespeare’s works, and why it is now given to Thomas Middleton. It also discusses the boy actors who first performed it, comedies about London life, and the way in which Puritans were shown on the stage.'
    ],
    topics: [
      { title: 'Tricks', body: 'Pyeboard and his friends rehearse their parts and arrange an audience. In what ways do they behave like a company of actors?' },
      { title: 'London on stage', body: 'The play mentions Watling Street, the Marshalsea prison, the Bear tavern at the foot of London Bridge and St Antholin’s church. Find some of these places on a map of London in 1600.' },
      { title: 'W. S. and Middleton', body: 'The nobleman in the last scene brings the tricks to light and puts everything right. Compare the ending with that of a comedy by Shakespeare.' }
    ]
  }),
  inCollection('shakespeare', {
    slug: 'a-yorkshire-tragedy',
    title: 'A Yorkshire Tragedy',
    author: 'Thomas Middleton',
    image: 'A Yorkshire Tragedy Main Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/a-yorkshire-tragedy',
    label: 'Shakespeare Apocrypha · Volume VIII',
    range: 'apocrypha',
    volume: 'VIII',
    deck: 'In April 1605 Walter Calverley, a Yorkshire gentleman deep in debt, killed two of his young sons and stabbed his wife. A ten-scene play about the murders was acted by the King’s Men and printed in 1608 with Shakespeare’s name on the title page. Most scholars now give it to Thomas Middleton.',
    editionIncludes: ['The complete text of the 1608 quarto', 'Summaries of all ten scenes', 'Line numbers and same-page explanatory notes', 'Introductions to authorship, context and performance'],
    facts: [
      { label: '1605 case', text: 'Walter Calverley killed two sons, wounded his wife and was stopped before reaching a third child.' },
      { label: '1608 quarto', text: 'The title page named Shakespeare and performance by the King’s Men at the Globe.' },
      { label: 'Four plays in one', text: 'The surviving tragedy may have formed one part of a programme of four short plays.' },
      { label: 'Volume VIII', text: 'The final current volume in the Astor Shakespeare Apocrypha sequence.' }
    ],
    overview: [
      'A gentleman has gambled away nearly all his land. His wife goes to London to ask her uncle for help, and does not tell him how badly her husband treats her. The uncle offers to find the husband a place at court. He is furious, because he wanted her to sell the land that she brought with her when they married.',
      'The master of a college comes to tell him that his brother, a student, has been put in prison because of his debts. He seems to be sorry. Then he picks up his eldest son, who is playing with a top, and stabs him. He throws a maid downstairs, stabs a second boy while his wife is holding him, wounds her as well, and rides off to find the youngest, who is with a wet-nurse. His horse falls, and he is caught.',
      'The play is only fewer than eight hundred lines long. Nobody in the family has a name. They are called Husband, Wife and Son. On his way to prison the Husband is taken past his own house, and his wife is carried out to him. She forgives him, and he asks to see the bodies of his children.'
    ],
    editorial: [
      'The edition follows the 1608 quarto in its original spelling, correcting obvious errors and saying where the reading is uncertain. Verse and prose are kept distinct, with notes on the page.',
      'The introduction describes the real murders, the reasons for thinking that Middleton wrote the play, its performance at the Globe, the law about debt and inherited land, other plays about murders in ordinary families, and what is known about the three short plays that were acted with it.'
    ],
    topics: [
      { title: 'Debt and family', body: 'The Husband says that he is killing his sons to save them from being beggars. Does he believe this?' },
      { title: 'A short play', body: 'How would the effect be different if the play were as long as <em>Macbeth</em>? What have we not been told?' },
      { title: 'True crime and drama', body: 'The first audiences would have read about the case in a pamphlet. Would they have watched the play in the same way as we watch a drama about a recent murder?' }
    ]
  }),
  inCollection('shakespeare', {
    slug: 'hamlet-expanded-scholarly-edition',
    title: 'Hamlet — Expanded Scholarly Edition',
    shortTitle: 'Hamlet',
    author: 'William Shakespeare',
    image: 'Hamlet Scholarly Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/hamlet-expanded-scholarly-edition',
    label: 'Expanded Scholarly Edition',
    range: 'expanded',
    counterpart: '/books/hamlet/',
    deck: 'Hamlet survives in three early texts, the quartos of 1603 and 1604–5 and the 1623 Folio, and they differ by hundreds of lines. This larger Astor edition prints a conflated text with commentary on the same page, followed by long sections on the three texts, the criticism and four centuries of performance.',
    editionIncludes: ['Complete conflated modern-spelling text', 'Scene summaries and line-numbered text', 'Same-page notes and full commentary', 'Critical essays, glossary and performance history'],
    facts: [
      { label: 'Three early texts', text: 'The First Quarto, Second Quarto and First Folio preserve significantly different versions of the play.' },
      { label: 'Conflated text', text: 'The edition principally follows Q2 while incorporating important Folio readings and passages.' },
      { label: 'Seven soliloquies', text: 'Extended analysis follows the sequence, dramatic situation and changing purpose of Hamlet’s major soliloquies.' },
      { label: 'Paired choice', text: 'This expanded edition sits beside the standard Astor Hamlet.' }
    ],
    overview: [
      'Hamlet’s father is dead, and his uncle Claudius has become king and married Gertrude, Hamlet’s mother. A Ghost that looks like the dead king tells Hamlet that Claudius poisoned him, and orders him to take revenge.',
      'Hamlet pretends to be mad, and is not sure that he can trust the Ghost. When some actors come to Elsinore he has them perform a play about a similar murder, and Claudius stops it. Hamlet then has a chance to kill the king and does not take it. A few minutes later he kills Polonius by mistake.',
      'Claudius sends Hamlet to England with secret orders that he is to be executed there. He escapes and comes home to find that Ophelia has drowned. Her brother, Laertes, wants revenge for his father, and agrees to kill Hamlet with a poisoned sword in a fencing match. Gertrude, Laertes, Claudius and Hamlet all die, and Fortinbras of Norway takes the crown.'
    ],
    editorial: [
      'The main textual disputes are pointed out where they occur. Line numbers restart in each scene, and summaries and footnotes deal with difficult language and staging on the page where they come up.',
      'Extended essays cover Shakespeare, sources, Denmark, Elizabethan politics, ghosts and Purgatory, the Reformation, delay, Hamlet’s age, Claudius, Gertrude, Ophelia, language, criticism, theatre and cinema.'
    ],
    topics: [
      { title: 'Evidence and action', body: 'How Hamlet tries to find out whether the Ghost is telling the truth, and when the audience finds out.' },
      { title: 'Text and version', body: 'What each of the three early texts contains, and what is lost or gained by combining them.' },
      { title: 'Four centuries on stage', body: 'How actors and directors have cut the play, and how they have interpreted Hamlet, Ophelia and the king and queen.' }
    ]
  }),
  inCollection('shakespeare', {
    slug: 'king-lear-expanded-scholarly-edition',
    title: 'King Lear — Expanded Scholarly Edition',
    shortTitle: 'King Lear',
    author: 'William Shakespeare',
    image: 'King Lear Scholarly Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/king-lear-expanded-scholarly-edition',
    label: 'Expanded Scholarly Edition',
    range: 'expanded',
    counterpart: '/books/king-lear/',
    deck: 'King Lear exists in two versions, the 1608 Quarto and the 1623 Folio, and many scholars think Shakespeare revised the play between them. This larger edition prints a conflated text with full commentary and explains the differences, with chapters on the double plot, the politics of the time and the play on stage.',
    editionIncludes: ['Complete modern-spelling conflated text', 'Scene summaries and line-numbered text', 'Same-page notes and full commentary', 'Critical essays, glossary and performance history'],
    facts: [
      { label: '1608 Quarto', text: 'The first printed text contains hundreds of lines absent from the Folio.' },
      { label: '1623 Folio', text: 'The Folio contains important material absent from the Quarto and may preserve revision.' },
      { label: 'Double plot', text: 'The Gloucester family story meets and intensifies the tragedy of Lear and his daughters.' },
      { label: 'Paired choice', text: 'The expanded edition remains an additional choice beside the standard Astor Lear.' }
    ],
    overview: [
      'Lear divides his kingdom among his daughters, and asks each of them to say how much she loves him. Goneril and Regan flatter him. Cordelia will not, and he disinherits her and banishes the Earl of Kent for defending her. He expects to go on being treated as a king, with a hundred knights to attend him, and his two elder daughters soon refuse to have them in their houses.',
      'The Earl of Gloucester believes his illegitimate son Edmund, who tells him that his other son, Edgar, is plotting to murder him. When Gloucester helps Lear in the storm, Edmund betrays him and Regan’s husband puts out his eyes. Edgar, disguised as a mad beggar, looks after him. Cordelia comes back with a French army to rescue her father. They are defeated, and she is hanged in prison.',
      'The Quarto and the Folio differ in many places, including the last lines of the play. This edition prints a conflated text, as most editions have done since the eighteenth century, and marks the passages that are found in only one of the two.'
    ],
    editorial: [
      'The complete text in modern spelling, with line numbers by scene, summaries and notes on the page. Passages found only in the Quarto or only in the Folio are marked.',
      'Forty key passages sit within essays on a divided Britain, revision, Lear, Edmund, Edgar, the Fool, the three daughters, madness, blindness, social justice, dramatic form, criticism and performance.'
    ],
    topics: [
      { title: 'Authority', body: 'What Lear thinks he is giving away in the first scene, and what he thinks he is keeping.' },
      { title: 'Two texts', body: 'The evidence that Shakespeare revised the play, and what the Folio adds and leaves out.' },
      { title: 'Sight and justice', body: 'Gloucester says, ‘I stumbled when I saw.’ The essays discuss his blinding, and what characters say about the justice of the gods.' }
    ]
  }),
  inCollection('shakespeare', {
    slug: 'a-midsummer-nights-dream-expanded-scholarly-edition',
    title: 'A Midsummer Night’s Dream — Expanded Scholarly Edition',
    shortTitle: 'A Midsummer Night’s Dream',
    author: 'William Shakespeare',
    image: "Midsummer Night's Dream Scholarly Cover.png",
    purchaseUrl: 'https://astorlibrary.com/go/a-midsummer-nights-dream-expanded-scholarly-edition',
    label: 'Expanded Scholarly Edition',
    range: 'expanded',
    counterpart: '/books/a-midsummer-nights-dream/',
    deck: 'The larger of Astor’s two editions of the Dream. The commentary runs on the same page as the play, and the introduction covers the 1600 Quarto and the 1623 Folio, Elizabethan fairy lore, marriage law, the mechanicals, and the play on stage and screen.',
    editionIncludes: ['Complete modern-spelling text of the play', 'Scene summaries and line-numbered text', 'Same-page explanatory notes and commentary', 'Critical essays, key passages and performance history'],
    facts: [
      { label: '1600 first quarto', text: 'The edition principally follows the authoritative first quarto and records second-quarto evidence.' },
      { label: '1623 Folio', text: 'Important Folio readings and later editorial choices are explained.' },
      { label: 'Philostrate retained', text: 'In the final act Philostrate keeps his lines; the Folio gives them to Egeus.' },
      { label: 'Paired choice', text: 'The expanded volume appears beside the standard Astor edition.' }
    ],
    overview: [
      'Hermia’s father wants her to marry Demetrius. If she refuses, she must be put to death or become a nun. She loves Lysander, and runs away with him to a wood outside Athens. Demetrius follows her, and Helena, who is in love with Demetrius, follows him. In the wood Oberon and Titania, the king and queen of the fairies, have quarrelled over a little Indian boy.',
      'Oberon has a flower whose juice makes people fall in love with the first creature that they see. Puck puts it on the wrong man’s eyes, and both Lysander and Demetrius begin to chase Helena. Titania wakes and falls in love with Bottom the weaver, to whom Puck has given the head of an ass. By morning the lovers have been sorted into couples. Demetrius is still under the spell.',
      'At the end Bottom and his friends act the story of Pyramus and Thisbe at Theseus’s wedding. They do it very badly, and the rich people in the audience talk all the way through.'
    ],
    editorial: [
      'The complete text in modern spelling, with scene summaries, line numbers by scene and footnotes. Differences between the Quarto and the Folio are recorded in the notes, not in the text.',
      'Essays cover Athens, the English wood, seasonal custom, fairies, folklore, marriage law, paternal authority, lovers, rulers, mechanicals, the changeling, verse, music, criticism, theatre, film and ballet.'
    ],
    topics: [
      { title: 'Desire and control', body: 'Who decides whom Hermia, Helena and Titania will love, and how.' },
      { title: 'Fairy disturbance', body: 'Why Oberon and Titania are quarrelling, and what Titania says that it has done to the weather and the crops.' },
      { title: 'Watching a play', body: 'The performance of Pyramus and Thisbe, and how the court behaves as an audience.' }
    ]
  }),
  inCollection('shakespeare', {
    slug: 'othello-expanded-scholarly-edition',
    title: 'Othello — Expanded Scholarly Edition',
    shortTitle: 'Othello',
    author: 'William Shakespeare',
    image: 'Othello Scholarly Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/othello-expanded-scholarly-edition',
    label: 'Expanded Scholarly Edition',
    range: 'expanded',
    counterpart: '/books/othello/',
    deck: 'The larger Astor Othello. The commentary sits on the same page as the text, and the introduction covers the Quarto and Folio, Venice and Cyprus, race in Shakespeare’s London, the play’s double time scheme and its stage history.',
    editionIncludes: ['Extended critical introduction', 'Scene summaries and line-numbered text', 'Same-page notes and full commentary', 'Glossary, criticism and performance history'],
    facts: [
      { label: '1622 Quarto', text: 'The first printed text differs significantly from the Folio published the following year.' },
      { label: '1623 Folio', text: 'The expanded introduction explains variant language, cuts and additions.' },
      { label: 'Double time', text: 'The play creates both a rapid dramatic sequence and suggestions of a longer marriage and campaign.' },
      { label: 'Paired choice', text: 'The standard and expanded Astor Othello editions remain distinct.' }
    ],
    overview: [
      'Othello, a black general in the service of Venice, has secretly married Desdemona. Her father accuses him of having won her by witchcraft, and Othello tells the Senate how they fell in love. He is sent to defend Cyprus from the Turks, and she goes with him. The Turkish fleet is wrecked in a storm before they arrive.',
      'Iago hates Othello and is jealous of Cassio, who has been promoted above him. He makes Cassio drunk and has him dismissed, and then advises him to ask Desdemona for help. When she speaks for Cassio, Iago hints that she is in love with him. He uses her lost handkerchief as evidence.',
      'Othello asks for proof and is shown the handkerchief in another woman’s hand. He kills Desdemona, and Emilia then reveals how Iago obtained it.'
    ],
    editorial: [
      'Each scene begins with a summary, and line numbers restart in each scene. The notes on the page give the plain meaning first, then any textual or critical question.',
      'The extended introduction covers source, Quarto and Folio, Venice, Cyprus, Ottoman conflict, race and blackness, Iago’s motives, Desdemona, Emilia, Bianca, imagery, double time, key passages, criticism and stage and screen history.'
    ],
    topics: [
      { title: 'Manufactured proof', body: 'How Iago persuades Othello without ever showing him any real evidence.' },
      { title: 'Race and service', body: 'How the Venetians speak about Othello when they need him, and when they do not.' },
      { title: 'Text and performance', body: 'What is different in the two early texts, including the willow song, which is only in the Folio.' }
    ]
  }),
  inCollection('shakespeare', {
    slug: 'macbeth-expanded-scholarly-edition',
    title: 'Macbeth — Expanded Scholarly Edition',
    shortTitle: 'Macbeth',
    author: 'William Shakespeare',
    image: 'Macbeth Scholarly Cover.png',
    purchaseUrl: 'https://astorlibrary.com/go/macbeth-expanded-scholarly-edition',
    label: 'Expanded Scholarly Edition',
    range: 'expanded',
    counterpart: '/books/macbeth/',
    deck: 'Macbeth survives only in the 1623 Folio, probably in a version adapted by Thomas Middleton, whose songs for the witches are called for in the stage directions. The larger Astor edition has commentary on the same page as the text and essays on the Folio, Middleton, James I, witchcraft, equivocation and the play on stage.',
    editionIncludes: ['Complete modern-spelling text of the play', 'Scene summaries and line-numbered text', 'Same-page explanatory notes and commentary', 'Critical essays, key passages and performance history'],
    facts: [
      { label: '1623 Folio', text: 'The First Folio supplies the only authoritative early printed text.' },
      { label: 'Middleton question', text: 'Possible later contributions, especially around Hecate and song, are examined.' },
      { label: 'Compressed action', text: 'At a little over 2,000 lines it is Shakespeare’s shortest tragedy.' },
      { label: 'Paired choice', text: 'The expanded edition sits beside the standard Astor Macbeth.' }
    ],
    overview: [
      'Three witches greet Macbeth as future king. When the first prediction comes true, Lady Macbeth and Macbeth plan to murder Duncan while he is a guest in their castle.',
      'As king, Macbeth has Banquo murdered and orders the killing of Macduff’s wife and children. He goes back to the witches and takes their apparitions’ words as guarantees. Lady Macbeth, who told him on the night of the murder that a little water would clear them of it, walks in her sleep and tries to wash her hands.',
      'The prophecies come true in ways Macbeth did not consider. Malcolm’s soldiers carry branches from Birnam wood, and Macduff was not born in the usual way. Macbeth accuses the ‘juggling fiends’ of keeping their promise to the ear and breaking it to the hope.'
    ],
    editorial: [
      'The Folio text in modern spelling, with scene summaries, line numbers by scene and commentary. Textual problems and the passages that may be Middleton’s are marked.',
      'Forty key passages join essays on Holinshed, James I, the historical Macbeth, witchcraft, prophecy, moral responsibility, marriage, masculinity, children, succession, language, chronology, criticism, theatre and film.'
    ],
    topics: [
      { title: 'Prophecy and choice', body: 'What the witches say, and what Macbeth decides to do about it.' },
      { title: 'Marriage and murder', body: 'They plan Duncan’s murder together. He conceals Banquo’s from her until it is done.' },
      { title: 'Equivocal text', body: 'The evidence of the Folio, and the case for and against revision by Thomas Middleton.' }
    ]
  })
];

const formatReleaseBooks = require('./format-release-data').books;
const knownTitles = new Set(editionUpdateBooks.map(book => book.title));
const knownSlugs = new Set(editionUpdateBooks.map(book => book.slug));

module.exports = editionUpdateBooks.concat(formatReleaseBooks.filter(book => {
  return !knownTitles.has(book.title) && !knownSlugs.has(book.slug);
}));
