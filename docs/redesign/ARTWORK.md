# Artwork inventory

Every picture used in the Seasonal Library, the homepage seasonal supplement and the pages of individual works. Each one is a genuine historical print, drawing or printed page, held by a named institution and checked individually for commercial use. Nothing is generated, redrawn or retouched.

The machine-readable record is [`assets/art/inventory.json`](../../assets/art/inventory.json). The site reads captions and credits from it, so this page and the published credits cannot drift apart. The crops and the encoding settings are in [`artwork/catalogue.py`](artwork/catalogue.py) and [`artwork/process.py`](artwork/process.py), and for the four pictures added in December 2026 in [`artwork/add.py`](artwork/add.py), and for the homepage's occasions in [`artwork/add_occasions.py`](artwork/add_occasions.py); this page is written by [`artwork/write_md.py`](artwork/write_md.py). [`artwork-contact-sheet.jpg`](artwork-contact-sheet.jpg) shows the pictures of the first redesign at a glance.

## How rights were checked

- **The Metropolitan Museum of Art (Open Access).** Each object record was read through the Met's collection API and used only where `isPublicDomain` is true. The Met releases these images under CC0, so they may be used commercially without permission or fee.
- **The Cleveland Museum of Art (Open Access).** Each record was read through the museum's Open Access API and used only where its share licence is CC0, which permits commercial use without permission or fee.
- **New York Public Library, via the Internet Archive.** The 1894 *Pride and Prejudice* is recorded by the Archive as `NOT_IN_COPYRIGHT`. Hugh Thomson died in 1920.
- **Wellcome Collection.** Each image's licence was read from the Wellcome catalogue API. All of them carry the Public Domain Mark, which means no known copyright restrictions and permits commercial use.
- **Smithsonian (National Portrait Gallery and Smithsonian American Art Museum).** Each record was read through the Smithsonian Open Access API and used only where the record and its image are both marked CC0, which permits commercial use without permission or fee.
- **British Library.** The scans on Wikimedia Commons are the Library's own releases, of 1843 plates. *Mr Fezziwig's Ball* is marked CC0. *Marley's Ghost* is marked public domain.
- **University of California Libraries, via the Internet Archive.** The 1845 *Chimes* is recorded by the Archive as `NOT_IN_COPYRIGHT`. Every artist in the book died by 1883.
- **Other Wikimedia Commons scans** (one Leech plate). The artist died in 1864 and the plate was published in 1843, so copyright has expired. Under UK law a faithful photograph or scan of a two-dimensional public-domain work creates no new copyright (*THJ Systems v Sheridan* [2023] EWCA Civ 1354, and the UK IPO's guidance on digitisation). The reproduction is therefore free to use commercially.
- **Deliberately avoided.** V&A images (non-commercial terms); Google- and HathiTrust-digitised books, whose usage notes ask for non-commercial use; and the Art Institute of Chicago's image server, which refused automated access, so its images were not fetched by any other route.
- **Attribution.** Where a plate is signed, the signature was read on the scan and is quoted in the record. Unsigned plates are marked *attributed*, with the reason given.
- **Alterations.** Images are cropped to the printed area (crops that leave out part of the picture are marked *detail*), resized to widths of 800 and 1600 pixels and converted to sRGB. Colour and tone are left as the institution photographed them.

## The pictures

### A Victorian Bonfire Night

**Execution of Two Celebrated Enemies of Old England** (detail)  
Thomas Rowlandson (1757–1827), 27 November 1813. Hand-coloured etching.  
Held by: The Metropolitan Museum of Art, New York, 59.533.1530. [Record](https://www.metmuseum.org/art/collection/search/788141) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP883932.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Thomas Rowlandson, Execution of Two Celebrated Enemies of Old England, 27 November 1813. The Metropolitan Museum of Art, New York, The Elisha Whittelsey Collection, The Elisha Whittelsey Fund, 1959 (59.533.1530).  
Note: Lettered beneath: ‘Bonfire at Thorpe Hall near Louth Lincolnshire on 5th Novr 1813 given by ye Revd. W.C. to the boys belonging to the Seminary at Louth in consequence of the arrival of news of the Decisive Defeat of Napoleon Buonaparte by the Allies’. Effigies of Guy Fawkes and Napoleon hang above the fire. Shown here: the picture, without the lettering and the two mock dying speeches below it.  
Files: `/assets/art/bonfire-night/rowlandson-bonfire-1813-800.jpg` (114 KB), `/assets/art/bonfire-night/rowlandson-bonfire-1813-1600.jpg` (1600×1493, 359 KB). Cropped to the printed area (detail); resized; converted to sRGB. Colour and tone unaltered.

**Execution of Two Celebrated Enemies of Old England**  
Thomas Rowlandson (1757–1827), 27 November 1813. Hand-coloured etching.  
Held by: The Metropolitan Museum of Art, New York, 59.533.1530. [Record](https://www.metmuseum.org/art/collection/search/788141) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP883932.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Thomas Rowlandson, Execution of Two Celebrated Enemies of Old England, 27 November 1813. The Metropolitan Museum of Art, New York, The Elisha Whittelsey Collection, The Elisha Whittelsey Fund, 1959 (59.533.1530).  
Note: The whole sheet, with the lettered dying speeches of Guy Faux and Napoleon.  
Files: `/assets/art/bonfire-night/rowlandson-bonfire-1813-sheet-800.jpg` (155 KB), `/assets/art/bonfire-night/rowlandson-bonfire-1813-sheet-1600.jpg` (1600×2325, 491 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**Doctor Dee resuscitating Guy Fawkes**  
George Cruikshank (1792–1878), 1841. Etching, for W. Harrison Ainsworth's Guy Fawkes; or, The Gunpowder Treason.  
Held by: Wellcome Collection, London, 21811i. [Record](https://wellcomecollection.org/works/jjp3kb5m) · [Source image](https://iiif.wellcomecollection.org/image/V0016076/full/1800,/0/default.jpg)  
Licence: Public Domain Mark 1.0 (https://creativecommons.org/publicdomain/mark/1.0/). Commercial use: Yes. Wellcome Collection marks this work as free of known copyright restrictions (Public Domain Mark): free for any use, including commercial.  
Attribution basis: As catalogued by the holding institution.  
Credit line: George Cruikshank, Doctor Dee resuscitating Guy Fawkes, 1841. Wellcome Collection, London (21811i).  
Note: Catalogued by Wellcome as ‘John Dee and Edward Kelley attend to the wounded Guy Fawkes’. Etched lettering: ‘Doctor Dee recuscitating Guy Fawkes’, so spelt on the plate.  
Files: `/assets/art/bonfire-night/cruikshank-dee-guy-fawkes-1841-800.jpg` (262 KB), `/assets/art/bonfire-night/cruikshank-dee-guy-fawkes-1841-1600.jpg` (1600×2179, 918 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**The execution of the eight surviving conspirators of the Gunpowder Plot**  
Claes Jansz. Visscher (1587–1652), 1606. Etching with engraving.  
Held by: Wellcome Collection, London, 43489i. [Record](https://wellcomecollection.org/works/wfbr6hqe) · [Source image](https://iiif.wellcomecollection.org/image/V0041786/full/1800,/0/default.jpg)  
Licence: Public Domain Mark 1.0 (https://creativecommons.org/publicdomain/mark/1.0/). Commercial use: Yes. Wellcome Collection marks this work as free of known copyright restrictions (Public Domain Mark): free for any use, including commercial.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Claes Jansz. Visscher, The execution of the eight surviving conspirators of the Gunpowder Plot, 1606. Wellcome Collection, London (43489i).  
Note: A Dutch news print of the executions of 30 and 31 January 1606. The lettering is in Latin.  
Files: `/assets/art/bonfire-night/visscher-execution-1606-800.jpg` (156 KB), `/assets/art/bonfire-night/visscher-execution-1606-1600.jpg` (1600×1126, 574 KB). Resized; converted to sRGB. Colour and tone unaltered.

### Christmas

**Mr Fezziwig's Ball**  
John Leech (1817–1864), 1843. Hand-coloured etching; frontispiece to Charles Dickens, A Christmas Carol (Chapman & Hall).  
Held by: British Library, London (via Wikimedia Commons), BL digitised collections. [Record](https://commons.wikimedia.org/wiki/File:Mr_Fezziwig%27s_Ball_-_A_Christmas_Carol_(1843),_frontispiece_-_BL.jpg) · [Source image](https://commons.wikimedia.org/wiki/File:Mr_Fezziwig%27s_Ball_-_A_Christmas_Carol_(1843),_frontispiece_-_BL.jpg)  
Licence: CC0 1.0 (British Library release) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The British Library released this scan under CC0: free for any use, including commercial.  
Attribution basis: As catalogued by the holding institution.  
Credit line: John Leech, Mr Fezziwig's Ball, 1843. British Library, London (BL digitised collections).  
Note: First edition plate. The scan is released by the British Library under CC0.  
Files: `/assets/art/christmas/leech-fezziwig-1843-800.jpg` (165 KB), `/assets/art/christmas/leech-fezziwig-1843-1600.jpg` (1092×1385, 268 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**Marley's Ghost**  
John Leech (1817–1864), 1843. Hand-coloured etching, from Charles Dickens, A Christmas Carol.  
Held by: British Library, London (via Wikimedia Commons), BL digitised collections. [Record](https://commons.wikimedia.org/wiki/File:Marley%27s_Ghost_-_A_Christmas_Carol_(1843),_opposite_25_-_BL.jpg) · [Source image](https://commons.wikimedia.org/wiki/File:Marley%27s_Ghost_-_A_Christmas_Carol_(1843),_opposite_25_-_BL.jpg)  
Licence: Public domain (expired copyright; faithful reproduction of a two-dimensional work). Commercial use: Yes. The artist died more than 70 years ago and the work was published in the 1840s, so copyright has expired. Under UK law (THJ Systems v Sheridan [2023] EWCA Civ 1354; UK IPO guidance on digitisation) a faithful photograph or scan of a two-dimensional public-domain work attracts no new copyright, so the reproduction is free to use commercially.  
Attribution basis: As catalogued by the holding institution.  
Credit line: John Leech, Marley's Ghost, 1843. British Library, London (BL digitised collections).  
Note: British Library scan; marked public domain on Commons.  
Files: `/assets/art/christmas/leech-marleys-ghost-1843-800.jpg` (176 KB), `/assets/art/christmas/leech-marleys-ghost-1843-1600.jpg` (1232×1695, 368 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**Scrooge's Third Visitor**  
John Leech (1817–1864), 1843. Hand-coloured etching, from Charles Dickens, A Christmas Carol.  
Held by: Wikimedia Commons (scan of a first-edition copy sold by Heritage Auctions). [Record](https://commons.wikimedia.org/wiki/File:Scrooges_third_visitor-John_Leech,1843.jpg) · [Source image](https://commons.wikimedia.org/wiki/File:Scrooges_third_visitor-John_Leech,1843.jpg)  
Licence: Public domain (expired copyright; faithful reproduction of a two-dimensional work). Commercial use: Yes. The artist died more than 70 years ago and the work was published in the 1840s, so copyright has expired. Under UK law (THJ Systems v Sheridan [2023] EWCA Civ 1354; UK IPO guidance on digitisation) a faithful photograph or scan of a two-dimensional public-domain work attracts no new copyright, so the reproduction is free to use commercially.  
Attribution basis: As catalogued by the holding institution.  
Credit line: John Leech, Scrooge's Third Visitor, 1843. Wikimedia Commons.  
Note: The plate shows the Ghost of Christmas Present (Dickens's third visitor, counting Marley).  
Files: `/assets/art/christmas/leech-third-visitor-1843-800.jpg` (247 KB), `/assets/art/christmas/leech-third-visitor-1843-1600.jpg` (1426×2073, 580 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**Frontispiece to The Chimes: goblins and spirits of the bells**  
Daniel Maclise (1806–1870), 1845. Wood engraving, from Charles Dickens, The Chimes (London: Chapman and Hall, fourth edition, 1845).  
Held by: University of California Libraries (scan on the Internet Archive), goblinstorchimes00dickrich, leaf n9. [Record](https://archive.org/details/goblinstorchimes00dickrich/page/n9/mode/1up) · [Source image](https://archive.org/download/goblinstorchimes00dickrich/page/n9_w1800.jpg)  
Licence: Public domain (Internet Archive: ‘NOT_IN_COPYRIGHT’). Commercial use: Yes. The book was published in 1845 and all its artists died by 1883, so copyright has long expired; the Internet Archive records the scan as not in copyright, and under UK law (THJ Systems v Sheridan [2023] EWCA Civ 1354) a faithful scan of a two-dimensional public-domain work attracts no new copyright.  
Attribution basis: Companion engraved title signed by Maclise.  
Credit line: Daniel Maclise, Frontispiece to The Chimes: goblins and spirits of the bells, 1845. University of California Libraries (goblinstorchimes00dickrich, leaf n9).  
Note: Unsigned. Maclise drew the frontispiece and the engraved title; the title in this copy is signed ‘D. Maclise, R.A. del.’ and ‘F. P. Becker, sc.’  
Files: `/assets/art/christmas/maclise-chimes-frontispiece-1845-800.jpg` (237 KB), `/assets/art/christmas/maclise-chimes-frontispiece-1845-1600.jpg` (1600×2627, 693 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**Trotty Veck at the church door (The Chimes, Third Quarter)**  
Clarkson Stanfield (1793–1867), 1845. Wood engraving by C. Gray, printed with the text; from Charles Dickens, The Chimes (fourth edition, 1845).  
Held by: University of California Libraries (scan on the Internet Archive), goblinstorchimes00dickrich, leaf n103. [Record](https://archive.org/details/goblinstorchimes00dickrich/page/n103/mode/1up) · [Source image](https://archive.org/download/goblinstorchimes00dickrich/page/n103_w1800.jpg)  
Licence: Public domain (Internet Archive: ‘NOT_IN_COPYRIGHT’). Commercial use: Yes. The book was published in 1845 and all its artists died by 1883, so copyright has long expired; the Internet Archive records the scan as not in copyright, and under UK law (THJ Systems v Sheridan [2023] EWCA Civ 1354) a faithful scan of a two-dimensional public-domain work attracts no new copyright.  
Attribution basis: Signed.  
Credit line: Clarkson Stanfield, Trotty Veck at the church door (The Chimes, Third Quarter), 1845. University of California Libraries (goblinstorchimes00dickrich, leaf n103).  
Note: Signed in the block ‘C. Stanfield R.A.’; engraver ‘C. Gray’. Shown as the whole printed page.  
Files: `/assets/art/christmas/stanfield-chimes-old-church-1845-800.jpg` (241 KB), `/assets/art/christmas/stanfield-chimes-old-church-1845-1600.jpg` (1600×2636, 724 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**Headpiece to the First Quarter of The Chimes**  
Richard Doyle (1824–1883), 1845. Wood engraving, printed with the text; from Charles Dickens, The Chimes (fourth edition, 1845).  
Held by: University of California Libraries (scan on the Internet Archive), goblinstorchimes00dickrich, leaf n16. [Record](https://archive.org/details/goblinstorchimes00dickrich/page/n16/mode/1up) · [Source image](https://archive.org/download/goblinstorchimes00dickrich/page/n16_w1800.jpg)  
Licence: Public domain (Internet Archive: ‘NOT_IN_COPYRIGHT’). Commercial use: Yes. The book was published in 1845 and all its artists died by 1883, so copyright has long expired; the Internet Archive records the scan as not in copyright, and under UK law (THJ Systems v Sheridan [2023] EWCA Civ 1354) a faithful scan of a two-dimensional public-domain work attracts no new copyright.  
Attribution basis: Attributed (unsigned).  
Credit line: Richard Doyle, Headpiece to the First Quarter of The Chimes, 1845. University of California Libraries (goblinstorchimes00dickrich, leaf n16).  
Note: Unsigned. Doyle is one of the four illustrators named for the book, and the four ‘Quarter’ headpieces are conventionally given to him. Shown as the whole printed page.  
Files: `/assets/art/christmas/doyle-chimes-first-quarter-1845-800.jpg` (194 KB), `/assets/art/christmas/doyle-chimes-first-quarter-1845-1600.jpg` (1600×2616, 528 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**Headpiece to the Third Quarter of The Chimes**  
Richard Doyle (1824–1883), 1845. Wood engraving by W. J. Linton, printed with the text; from Charles Dickens, The Chimes (fourth edition, 1845).  
Held by: University of California Libraries (scan on the Internet Archive), goblinstorchimes00dickrich, leaf n107. [Record](https://archive.org/details/goblinstorchimes00dickrich/page/n107/mode/1up) · [Source image](https://archive.org/download/goblinstorchimes00dickrich/page/n107_w1800.jpg)  
Licence: Public domain (Internet Archive: ‘NOT_IN_COPYRIGHT’). Commercial use: Yes. The book was published in 1845 and all its artists died by 1883, so copyright has long expired; the Internet Archive records the scan as not in copyright, and under UK law (THJ Systems v Sheridan [2023] EWCA Civ 1354) a faithful scan of a two-dimensional public-domain work attracts no new copyright.  
Attribution basis: Attributed (unsigned).  
Credit line: Richard Doyle, Headpiece to the Third Quarter of The Chimes, 1845. University of California Libraries (goblinstorchimes00dickrich, leaf n107).  
Note: Engraver's signature ‘W. J. Linton sc.’; the designer is unsigned. Doyle is one of the four illustrators named for the book, and the ‘Quarter’ headpieces are conventionally given to him. Shown as the whole printed page.  
Files: `/assets/art/christmas/doyle-chimes-third-quarter-1845-800.jpg` (248 KB), `/assets/art/christmas/doyle-chimes-third-quarter-1845-1600.jpg` (1600×2669, 694 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

### Halloween

**Halloween**  
Samuel Smith after Thomas Stothard (Stothard 1755–1834), November 1835. Engraving (London: Whittaker & Co.).  
Held by: Wellcome Collection, London, 32648i. [Record](https://wellcomecollection.org/works/mc9scz7d) · [Source image](https://iiif.wellcomecollection.org/image/V0040158/full/1800,/0/default.jpg)  
Licence: Public Domain Mark 1.0 (https://creativecommons.org/publicdomain/mark/1.0/). Commercial use: Yes. Wellcome Collection marks this work as free of known copyright restrictions (Public Domain Mark): free for any use, including commercial.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Samuel Smith after Thomas Stothard, Halloween, November 1835. Wellcome Collection, London (32648i).  
Note: Lettered ‘T. Stothard R.A. pinxt’, ‘S. Smith sculpt’ and ‘HALLOWEEN’; published by Whittaker & Co., Ave Maria Lane, November 1835.  
Files: `/assets/art/halloween/stothard-halloween-1835-800.jpg` (292 KB), `/assets/art/halloween/stothard-halloween-1835-1600.jpg` (1600×2438, 923 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**The Lonely Tower**  
Samuel Palmer (1805–1881), 1879. Etching; fourth state of seven.  
Held by: The Metropolitan Museum of Art, New York, 1986.1232.2. [Record](https://www.metmuseum.org/art/collection/search/362646) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP108221.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Samuel Palmer, The Lonely Tower, 1879. The Metropolitan Museum of Art, New York, Gift of Margaret Scolari Barr, 1986 (1986.1232.2).  
Note: Illustration to Milton's ‘Il Penseroso’: ‘Or let my lamp at midnight hour / Be seen in some high lonely tower’.  
Files: `/assets/art/halloween/palmer-lonely-tower-1879-800.jpg` (100 KB), `/assets/art/halloween/palmer-lonely-tower-1879-1600.jpg` (1600×1222, 372 KB). Resized; converted to sRGB. Colour and tone unaltered.

**Frankenstein** (detail)  
William Chevalier after Theodor von Holst (Chevalier active 1831–1851; Holst 1810–1844), 1831. Engraving with etching, the frontispiece to Mary Shelley, Frankenstein (London: H. Colburn and R. Bentley, 1831).  
Held by: Wellcome Collection, London, 40186i. [Record](https://wellcomecollection.org/works/p67zzz4d) · [Source image](https://iiif.wellcomecollection.org/image/b11980072_L0027125-LH-CS.jp2/full/1042,/0/default.jpg)  
Licence: Public Domain Mark 1.0 (https://creativecommons.org/publicdomain/mark/1.0/). Commercial use: Yes. Wellcome Collection marks this work as free of known copyright restrictions (Public Domain Mark): free for any use, including commercial.  
Attribution basis: Signed.  
Credit line: William Chevalier after Theodor von Holst, Frankenstein, the frontispiece to Mary Shelley’s novel, 1831. Wellcome Collection, London (40186i).  
Note: Catalogued by Wellcome as ‘Victor Frankenstein observing the first stirrings of his creature’. Lettered beneath: ‘T. Holst del. W. Chevalier sculp.’; ‘Frankenstein’; ‘“By the glimmer of the half-extinguished light, I saw the dull, yellow eye of the creature open; it breathed hard, and a convulsive motion agitated its limbs. … I rushed out of the room.” Page 43’. Shown here: the picture, without the lettering. The source image is 1,042 pixels wide.  
Files: `/assets/art/halloween/holst-frankenstein-1831-800.jpg` (322 KB), `/assets/art/halloween/holst-frankenstein-1831-1600.jpg` (938×1227, 397 KB). Cropped to the printed area, without the lettering (detail); resized; converted to sRGB. Colour and tone unaltered.

### Autumn

**The Weary Ploughman, or The Herdsman, or Tardus Bubulcus**  
Samuel Palmer (1805–1881), begun 1858. Etching; eighth state of eight.  
Held by: The Metropolitan Museum of Art, New York, 17.3.2404. [Record](https://www.metmuseum.org/art/collection/search/362470) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP114122.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Samuel Palmer, The Weary Ploughman, or The Herdsman, or Tardus Bubulcus, begun 1858. The Metropolitan Museum of Art, New York, Harris Brisbane Dick Fund, 1917 (17.3.2404).  
Files: `/assets/art/autumn/palmer-weary-ploughman-800.jpg` (107 KB), `/assets/art/autumn/palmer-weary-ploughman-1600.jpg` (1600×1092, 400 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**The Rising Moon**  
Samuel Palmer (1805–1881), c. 1855. Etching; sixth or between sixth and seventh state of nine.  
Held by: The Metropolitan Museum of Art, New York, 2018.898.1. [Record](https://www.metmuseum.org/art/collection/search/818471) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP884358.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Samuel Palmer, The Rising Moon, c. 1855. The Metropolitan Museum of Art, New York, Gift of Margaret Murray and Michael Blodget, 2018 (2018.898.1).  
Files: `/assets/art/autumn/palmer-rising-moon-800.jpg` (88 KB), `/assets/art/autumn/palmer-rising-moon-1600.jpg` (1600×977, 348 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**The Headless Horseman Pursuing Ichabod Crane**  
John Quidor (1801–1881), 1858. Oil on canvas.  
Held by: Smithsonian American Art Museum, Washington, DC, 1994.120. [Record](https://americanart.si.edu/artwork/headless-horseman-pursuing-ichabod-crane-34285) · [Source image](https://ids.si.edu/ids/deliveryService?id=SAAM-1994.120_1)  
Licence: CC0 1.0 (Smithsonian Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Smithsonian releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: John Quidor, The Headless Horseman Pursuing Ichabod Crane, 1858. Smithsonian American Art Museum, Washington, DC, Museum purchase made possible in part by the Catherine Walden Myer Endowment, the Julia D. Strong Endowment, and the Director's Discretionary Fund (1994.120).  
Note: From Washington Irving’s ‘The Legend of Sleepy Hollow’.  
Files: `/assets/art/autumn/quidor-headless-horseman-1858-800.jpg` (85 KB), `/assets/art/autumn/quidor-headless-horseman-1858-1600.jpg` (1600×1263, 265 KB). Resized; converted to sRGB. Colour and tone unaltered.

### Winter

**Christmas, or Folding the Last Sheep**  
Samuel Palmer (1805–1881), 1850. Etching; second state of five.  
Held by: The Metropolitan Museum of Art, New York, 17.55.2. [Record](https://www.metmuseum.org/art/collection/search/362467) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP843404.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Samuel Palmer, Christmas, or Folding the Last Sheep, 1850. The Metropolitan Museum of Art, New York, Gift of G. L. Winthrop, 1917 (17.55.2).  
Files: `/assets/art/winter/palmer-folding-last-sheep-1850-800.jpg` (239 KB), `/assets/art/winter/palmer-folding-last-sheep-1850-1600.jpg` (1600×1964, 805 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**The Pike is a voracious fish and bites readily in the Winter months**  
John Leech (1817–1864), 1830–64. Watercolour, pen and brown ink.  
Held by: The Metropolitan Museum of Art, New York, 51.593.12. [Record](https://www.metmuseum.org/art/collection/search/363846) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP850230.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: John Leech, The Pike is a voracious fish and bites readily in the Winter months, 1830–64. The Metropolitan Museum of Art, New York, Gift of Mrs. Samuel Scoville Jr., 1951 (51.593.12).  
Note: Lettered beneath: ‘Old Gentleman is VERY fond of fishing’.  
Files: `/assets/art/winter/leech-winter-pike-800.jpg` (60 KB), `/assets/art/winter/leech-winter-pike-1600.jpg` (1600×1273, 199 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**The New Year’s Dance (The Chimes, Fourth Quarter)**  
John Leech (1817–1864), 1845. Wood engraving by W. J. Linton, printed with the text; from Charles Dickens, The Chimes (fourth edition, 1845).  
Held by: University of California Libraries (scan on the Internet Archive), goblinstorchimes00dickrich, leaf n189. [Record](https://archive.org/details/goblinstorchimes00dickrich/page/n189/mode/1up) · [Source image](https://archive.org/download/goblinstorchimes00dickrich/page/n189_w1800.jpg)  
Licence: Public domain (Internet Archive: ‘NOT_IN_COPYRIGHT’). Commercial use: Yes. The book was published in 1845 and all its artists died by 1883, so copyright has long expired; the Internet Archive records the scan as not in copyright, and under UK law (THJ Systems v Sheridan [2023] EWCA Civ 1354) a faithful scan of a two-dimensional public-domain work attracts no new copyright.  
Attribution basis: Attributed (no signature seen on this scan).  
Credit line: John Leech, The New Year’s Dance (The Chimes, Fourth Quarter), 1845. University of California Libraries (goblinstorchimes00dickrich, leaf n189).  
Note: Page 174, the book’s last illustration. Leech is one of the four illustrators named for the book; the Victorian Web gives this picture, its title and its engraver to him and W. J. Linton. Shown as the whole printed page.  
Files: `/assets/art/winter/leech-chimes-new-years-dance-1845-800.jpg` (261 KB), `/assets/art/winter/leech-chimes-new-years-dance-1845-1600.jpg` (1600×2584, 721 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

### Spring

**The Early Ploughman**  
Samuel Palmer (1805–1881), 1861. Etching; fifth state of nine (probably).  
Held by: The Metropolitan Museum of Art, New York, 2012.136.597. [Record](https://www.metmuseum.org/art/collection/search/398737) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP829225.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Samuel Palmer, The Early Ploughman, 1861. The Metropolitan Museum of Art, New York, Bequest of Phyllis Massar, 2011 (2012.136.597).  
Files: `/assets/art/spring/palmer-early-ploughman-1861-800.jpg` (93 KB), `/assets/art/spring/palmer-early-ploughman-1861-1600.jpg` (1600×1072, 409 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**The Skylark**  
Samuel Palmer (1805–1881), 1850. Etching on chine collé; seventh or eighth state of eight.  
Held by: The Metropolitan Museum of Art, New York, 2003.327. [Record](https://www.metmuseum.org/art/collection/search/362684) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP843403.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Samuel Palmer, The Skylark, 1850. The Metropolitan Museum of Art, New York, A. Hyatt Mayor Purchase Fund, Marjorie Phelps Starr Bequest, 2003 (2003.327).  
Files: `/assets/art/spring/palmer-skylark-1850-800.jpg` (250 KB), `/assets/art/spring/palmer-skylark-1850-1600.jpg` (1600×2163, 822 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**Study for ‘Under the Window’**  
Kate Greenaway (1846–1901), 1878. Graphite and black chalk.  
Held by: The Metropolitan Museum of Art, New York, 2025.707. [Record](https://www.metmuseum.org/art/collection/search/929142) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP-42647-001.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Kate Greenaway, Study for ‘Under the Window’, 1878. The Metropolitan Museum of Art, New York, Karen B. Cohen Fund, 2025 (2025.707).  
Files: `/assets/art/spring/greenaway-under-the-window-1878-800.jpg` (98 KB), `/assets/art/spring/greenaway-under-the-window-1878-1600.jpg` (1600×2215, 334 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

### Summer

**The Riverside: Favourable Wind and the Trout Rising as Fast as Possible**  
John Leech (1817–1864), 1830–64. Watercolour, pen and brown ink, over graphite.  
Held by: The Metropolitan Museum of Art, New York, 51.593.10. [Record](https://www.metmuseum.org/art/collection/search/363844) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP804699.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: John Leech, The Riverside: Favourable Wind and the Trout Rising as Fast as Possible, 1830–64. The Metropolitan Museum of Art, New York, Gift of Mrs. Samuel Scoville Jr., 1951 (51.593.10).  
Files: `/assets/art/summer/leech-riverside-800.jpg` (98 KB), `/assets/art/summer/leech-riverside-1600.jpg` (1600×1271, 312 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**‘O don't I pity them poor Nobs in Carriages this hot weather’**  
John Leech (1817–1864), 1830–64. Watercolour, pen and brown ink.  
Held by: The Metropolitan Museum of Art, New York, 51.593.14. [Record](https://www.metmuseum.org/art/collection/search/363848) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP850223.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: John Leech, ‘O don't I pity them poor Nobs in Carriages this hot weather’, 1830–64. The Metropolitan Museum of Art, New York, Gift of Mrs. Samuel Scoville Jr., 1951 (51.593.14).  
Note: A boy cools off in the spray of a street water-cart.  
Files: `/assets/art/summer/leech-hot-weather-800.jpg` (79 KB), `/assets/art/summer/leech-hot-weather-1600.jpg` (1600×1243, 257 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

### Valentine's Day

**Valentine**  
Kate Greenaway (1846–1901), 1876. White card stock with gilding; chromolithography in colours and gold, openwork lace paper.  
Held by: The Metropolitan Museum of Art, New York, 1981.1136.795. [Record](https://www.metmuseum.org/art/collection/search/765075) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP885968.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Kate Greenaway, Valentine, 1876. The Metropolitan Museum of Art, New York, Gift of Mrs. Richard Riddell, 1981 (1981.1136.795).  
Files: `/assets/art/valentines-day/greenaway-valentine-couple-1876-800.jpg` (190 KB), `/assets/art/valentines-day/greenaway-valentine-couple-1876-1600.jpg` (1600×2040, 616 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**Valentine**  
Kate Greenaway (1846–1901), 1876. White card stock with gilding; white card with embossed border; chromolithography, gold lithography.  
Held by: The Metropolitan Museum of Art, New York, 1981.1136.808. [Record](https://www.metmuseum.org/art/collection/search/765777) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP885975.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Kate Greenaway, Valentine, 1876. The Metropolitan Museum of Art, New York, Gift of Mrs. Richard Riddell, 1981 (1981.1136.808).  
Files: `/assets/art/valentines-day/greenaway-valentine-doves-1876-800.jpg` (192 KB), `/assets/art/valentines-day/greenaway-valentine-doves-1876-1600.jpg` (1600×2094, 606 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**Valentine**  
Anonymous, c. 1880. Cameo-embossed paper, chromolithography.  
Held by: The Metropolitan Museum of Art, New York, 1981.1136.666. [Record](https://www.metmuseum.org/art/collection/search/736203) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP886181.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Anonymous, Valentine, c. 1880. The Metropolitan Museum of Art, New York, Gift of Mrs. Richard Riddell, 1981 (1981.1136.666).  
Files: `/assets/art/valentines-day/lace-valentine-1880-800.jpg` (158 KB), `/assets/art/valentines-day/lace-valentine-1880-1600.jpg` (1600×2333, 477 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

### Fourth of July

**Fire-Works on the Night of the Fourth of July**  
Winslow Homer (1836–1910), 11 July 1868. Wood engraving. From Harper's Weekly.  
Held by: The Metropolitan Museum of Art, New York, 38.43. [Record](https://www.metmuseum.org/art/collection/search/341750) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP875293.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Winslow Homer, Fire-Works on the Night of the Fourth of July, 11 July 1868. The Metropolitan Museum of Art, New York, Harris Brisbane Dick Fund, 1938 (38.43).  
Files: `/assets/art/fourth-of-july/homer-fireworks-1868-800.jpg` (110 KB), `/assets/art/fourth-of-july/homer-fireworks-1868-1600.jpg` (1600×1094, 440 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**The Fourth of July in Tompkins Square, New York – ‘The Sogers Are Coming’**  
Winslow Homer (1836–1910), 1868. Wood engraving. From Harper's Bazar, 11 July 1868.  
Held by: The Metropolitan Museum of Art, New York, 33.21.6(2). [Record](https://www.metmuseum.org/art/collection/search/392230) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP875285.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Winslow Homer, The Fourth of July in Tompkins Square, New York – ‘The Sogers Are Coming’, 1868. The Metropolitan Museum of Art, New York, Harris Brisbane Dick Fund, 1933 (33.21.6(2)).  
Files: `/assets/art/fourth-of-july/homer-tompkins-square-1868-800.jpg` (89 KB), `/assets/art/fourth-of-july/homer-tompkins-square-1868-1600.jpg` (1600×1102, 368 KB). Resized; converted to sRGB. Colour and tone unaltered.

**The Fugitive’s Song**  
E. W. Bouvé Lithography Co., 1845. Lithograph on paper, the cover of a piece of sheet music by Jesse Hutchinson (Boston: Henry Prentiss, 1845).  
Held by: National Portrait Gallery, Smithsonian Institution, Washington, DC, NPG.2014.29.1. [Record](https://npg.si.edu/object/npg_NPG.2014.29.1) · [Source image](https://ids.si.edu/ids/deliveryService?id=NPG-NPG_2014_29Douglasspg1-000003)  
Licence: CC0 1.0 (Smithsonian Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Smithsonian releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: E. W. Bouvé Lithography Co., The Fugitive’s Song, sheet-music cover dedicated to Frederick Douglass, 1845. National Portrait Gallery, Smithsonian Institution, Washington, DC (NPG.2014.29.1).  
Note: Catalogued by the National Portrait Gallery as ‘Frederick Douglass’. Published in Boston in the year of Douglass’s Narrative. Lettered: ‘The Fugitive’s Song, words composed and respectfully dedicated, in token of confident esteem to Frederick Douglass, a Graduate from the “Peculiar Institution”, for his fearless advocacy, signal ability and wonderful success in behalf of his brothers in bonds’.  
Files: `/assets/art/fourth-of-july/bouve-fugitives-song-1845-800.jpg` (157 KB), `/assets/art/fourth-of-july/bouve-fugitives-song-1845-1600.jpg` (1600×2178, 617 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

### Occasions on the homepage

**Title page to Songs of Innocence**  
William Blake (1757–1827), 1789, this copy printed about 1825. Relief etching printed in orange-brown ink, coloured by hand in watercolour and shell gold.  
Held by: The Metropolitan Museum of Art, New York, 17.10.3. [Record](https://www.metmuseum.org/art/collection/search/347889) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP816576.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: William Blake, Title page to Songs of Innocence, 1789, printed about 1825. The Metropolitan Museum of Art, New York, Rogers Fund, 1917 (17.10.3).  
Note: A woman sits under an apple tree with two children at her knee, reading from a book in her lap.  
Files: `/assets/art/occasions/blake-innocence-title-1789-800.jpg` (195 KB), `/assets/art/occasions/blake-innocence-title-1789-1600.jpg` (1600×2431, 554 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**Introduction to Songs of Innocence**  
William Blake (1757–1827), 1789, this copy printed about 1825. Relief etching printed in orange-brown ink, coloured by hand in watercolour and shell gold.  
Held by: The Metropolitan Museum of Art, New York, 17.10.4. [Record](https://www.metmuseum.org/art/collection/search/347901) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP816577.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: William Blake, Introduction to Songs of Innocence, 1789, printed about 1825. The Metropolitan Museum of Art, New York, Rogers Fund, 1917 (17.10.4).  
Note: The poem beginning ‘Piping down the valleys wild’. Blake wrote, etched, printed and coloured the page himself.  
Files: `/assets/art/occasions/blake-innocence-introduction-1789-800.jpg` (206 KB), `/assets/art/occasions/blake-innocence-introduction-1789-1600.jpg` (1600×2223, 579 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**Heading to Chapter XXXIV of Pride and Prejudice** (detail)  
Hugh Thomson (1860–1920), 1894. Pen drawing reproduced by line block, from Jane Austen, Pride and Prejudice (London: George Allen, 1894), page 235.  
Held by: New York Public Library (scan on the Internet Archive), prideprejudice00aust, leaf n264. [Record](https://archive.org/details/prideprejudice00aust/page/n264/mode/1up) · [Source image](https://archive.org/download/prideprejudice00aust/page/n264_w1800.jpg)  
Licence: Public domain (Internet Archive: ‘NOT_IN_COPYRIGHT’). Commercial use: Yes. The book was published in 1894 and the artist died in 1920, so copyright has expired; the Internet Archive records the scan as not in copyright, and under UK law (THJ Systems v Sheridan [2023] EWCA Civ 1354) a faithful scan of a two-dimensional public-domain work attracts no new copyright.  
Attribution basis: Named on the book’s title page as its illustrator.  
Credit line: Hugh Thomson, Heading to Chapter XXXIV of Pride and Prejudice, 1894. New York Public Library (prideprejudice00aust, leaf n264).  
Note: Darcy calls on Elizabeth at the Hunsford parsonage, a few moments before his first proposal. Shown here: the drawing, without the opening lines of the chapter printed under it.  
Files: `/assets/art/occasions/thomson-pride-prejudice-ch34-1894-800.jpg` (93 KB), `/assets/art/occasions/thomson-pride-prejudice-ch34-1894-1600.jpg` (1600×1387, 249 KB). Cropped to the printed area (detail); resized; converted to sRGB. Colour and tone unaltered.

**And Now They Never Meet in Grove or Green**  
Arthur Rackham (1867–1939), 1908. Pen and ink and watercolour on illustration board.  
Held by: The Cleveland Museum of Art, 1954.651. [Record](https://clevelandart.org/art/1954.651) · [Source image](https://openaccess-cdn.clevelandart.org/1954.651/1954.651_print.jpg)  
Licence: CC0 1.0 (Cleveland Museum of Art Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Cleveland Museum of Art releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Arthur Rackham, And Now They Never Meet in Grove or Green, 1908. The Cleveland Museum of Art, Gift of Mrs Don Hunter (1954.651).  
Note: A drawing for the edition of A Midsummer Night’s Dream published by William Heinemann in 1908. Puck speaks the line in Act II, Scene i, of the quarrel between Oberon and Titania.  
Files: `/assets/art/occasions/rackham-grove-or-green-1908-800.jpg` (182 KB), `/assets/art/occasions/rackham-grove-or-green-1908-1600.jpg` (1600×2276, 623 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**Returning to the Trenches**  
C. R. W. Nevinson (1889–1946), 1916. Drypoint.  
Held by: The Cleveland Museum of Art, 1991.63. [Record](https://clevelandart.org/art/1991.63) · [Source image](https://openaccess-cdn.clevelandart.org/1991.63/1991.63_print.jpg)  
Licence: CC0 1.0 (Cleveland Museum of Art Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Cleveland Museum of Art releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: C. R. W. Nevinson, Returning to the Trenches, 1916. The Cleveland Museum of Art, Edwin R. and Harriet Pelton Perkins Memorial Fund (1991.63).  
Note: Soldiers on the march to the front. Nevinson was turned down by the army on grounds of health and served from the autumn of 1914 with an ambulance unit in northern France and Belgium.  
Files: `/assets/art/occasions/nevinson-returning-to-the-trenches-1916-800.jpg` (84 KB), `/assets/art/occasions/nevinson-returning-to-the-trenches-1916-1600.jpg` (1600×1055, 266 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

**Thanksgiving Day: The Dinner**  
Winslow Homer (1836–1910), 27 November 1858. Wood engraving, from Harper’s Weekly.  
Held by: The Cleveland Museum of Art, 1942.1215.a. [Record](https://clevelandart.org/art/1942.1215.a) · [Source image](https://openaccess-cdn.clevelandart.org/1942.1215.a/1942.1215.a_print.jpg)  
Licence: CC0 1.0 (Cleveland Museum of Art Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Cleveland Museum of Art releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Winslow Homer, Thanksgiving Day: The Dinner, 27 November 1858. The Cleveland Museum of Art, Purchase from the J. H. Wade Fund (1942.1215.a).  
Note: Printed five years before Lincoln’s proclamation, when the date of Thanksgiving was still set by each state.  
Files: `/assets/art/occasions/homer-thanksgiving-dinner-1858-800.jpg` (138 KB), `/assets/art/occasions/homer-thanksgiving-dinner-1858-1600.jpg` (1600×1167, 552 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.

### Individual works: Macbeth

**The Weird Sisters** (detail)  
John Raphael Smith after Henry Fuseli (Smith 1751–1812; Fuseli 1741–1825), 10 March 1785. Mezzotint.  
Held by: The Metropolitan Museum of Art, New York, 59.570.361. [Record](https://www.metmuseum.org/art/collection/search/395662) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP860122.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: John Raphael Smith after Henry Fuseli, The Weird Sisters (Shakespeare, Macbeth, Act 1, Scene 3), 10 March 1785. The Metropolitan Museum of Art, New York, The Elisha Whittelsey Collection, The Elisha Whittelsey Fund, 1959 (59.570.361).  
Note: Lettered beneath: ‘Painted by H. Fuseli’; ‘Shakespear Macbeth Act 1st’; ‘each at once her choppy finger THE WEIRD SISTERS laying upon her skinny lips’; ‘London Publish’d March 10th 1785 by J. R. Smith No 83 Oxford Street’; ‘Engraved by J. R. Smith Mezzotinto Engraver to his Royal Highness the Prince of Wales’. Shown here: the picture, without the lettering.  
Files: `/assets/art/works/macbeth/fuseli-smith-weird-sisters-1785-800.jpg` (49 KB), `/assets/art/works/macbeth/fuseli-smith-weird-sisters-1785-1600.jpg` (1600×1268, 223 KB). Cropped to the printed area, without the lettering (detail); resized; converted to sRGB. Colour and tone unaltered.

**Pity**  
William Blake (1757–1827), c. 1795. Relief etching, printed in colour and finished with pen and ink and watercolour.  
Held by: The Metropolitan Museum of Art, New York, 58.603. [Record](https://www.metmuseum.org/art/collection/search/347416) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP108219.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: William Blake, Pity, c. 1795. The Metropolitan Museum of Art, New York, Gift of Mrs. Robert W. Goelet, 1958 (58.603).  
Note: Blake’s picture of Macbeth’s lines in Act 1, Scene 7: ‘And pity, like a naked new-born babe, / Striding the blast, or heaven’s cherubin, hors’d / Upon the sightless couriers of the air’. The Met catalogues Shakespeare as its subject.  
Files: `/assets/art/works/macbeth/blake-pity-1795-800.jpg` (115 KB), `/assets/art/works/macbeth/blake-pity-1795-1600.jpg` (1600×1276, 418 KB). Trimmed of the dark edge of the photograph; resized; converted to sRGB. Colour and tone unaltered.

**Macbeth**  
Thomas Goff Lupton after John Martin (Lupton 1791–1873; Martin 1789–1854), 1828. Mezzotint; proof before letters.  
Held by: The Metropolitan Museum of Art, New York, 67.797.42. [Record](https://www.metmuseum.org/art/collection/search/373639) · [Source image](https://images.metmuseum.org/CRDImages/dp/original/DP860039.jpg)  
Licence: CC0 1.0 (Met Open Access) (https://creativecommons.org/publicdomain/zero/1.0/). Commercial use: Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.  
Attribution basis: As catalogued by the holding institution.  
Credit line: Thomas Goff Lupton after John Martin, Macbeth, 1828. Mezzotint; proof before letters. The Metropolitan Museum of Art, New York, The Elisha Whittelsey Collection, The Elisha Whittelsey Fund, 1969 (67.797.42).  
Note: A proof before letters: printed before the title and credits were engraved beneath. The Museum records John Martin as the designer and Walter Benjamin Tiffin as the publisher.  
Files: `/assets/art/works/macbeth/martin-lupton-macbeth-1828-800.jpg` (67 KB), `/assets/art/works/macbeth/martin-lupton-macbeth-1828-1600.jpg` (1600×1135, 264 KB). Cropped to the printed area; resized; converted to sRGB. Colour and tone unaltered.
