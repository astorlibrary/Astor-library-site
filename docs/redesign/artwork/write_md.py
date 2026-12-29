# python3 docs/redesign/artwork/write_md.py  -> regenerates docs/redesign/ARTWORK.md from assets/art/inventory.json
import json, os
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
inv = json.load(open(os.path.join(root, 'assets/art/inventory.json')))
order = ['bonfire-night', 'christmas', 'halloween', 'autumn', 'winter', 'spring', 'summer', 'valentines-day', 'fourth-of-july', 'occasions', 'works']
names = {'bonfire-night': 'A Victorian Bonfire Night', 'christmas': 'Christmas', 'halloween': 'Halloween', 'autumn': 'Autumn', 'winter': 'Winter',
         'spring': 'Spring', 'summer': 'Summer', 'valentines-day': "Valentine's Day", 'fourth-of-july': 'Fourth of July', 'occasions': 'Occasions on the homepage', 'works': 'Individual works: Macbeth'}
L = ["# Artwork inventory\n",
"Every picture used in the Seasonal Library, the homepage seasonal supplement and the pages of individual works. Each one is a genuine historical print, drawing or printed page, held by a named institution and checked individually for commercial use. Nothing is generated, redrawn or retouched.\n",
"The machine-readable record is [`assets/art/inventory.json`](../../assets/art/inventory.json). The site reads captions and credits from it, so this page and the published credits cannot drift apart. The crops and the encoding settings are in [`artwork/catalogue.py`](artwork/catalogue.py) and [`artwork/process.py`](artwork/process.py), and for the four pictures added in December 2026 in [`artwork/add.py`](artwork/add.py), and for the homepage's occasions in [`artwork/add_occasions.py`](artwork/add_occasions.py); this page is written by [`artwork/write_md.py`](artwork/write_md.py). [`artwork-contact-sheet.jpg`](artwork-contact-sheet.jpg) shows the pictures of the first redesign at a glance.\n",
"## How rights were checked\n",
"- **The Metropolitan Museum of Art (Open Access).** Each object record was read through the Met's collection API and used only where `isPublicDomain` is true. The Met releases these images under CC0, so they may be used commercially without permission or fee.",
"- **The Cleveland Museum of Art (Open Access).** Each record was read through the museum's Open Access API and used only where its share licence is CC0, which permits commercial use without permission or fee.",
"- **New York Public Library, via the Internet Archive.** The 1894 *Pride and Prejudice* is recorded by the Archive as `NOT_IN_COPYRIGHT`. Hugh Thomson died in 1920.",
"- **Wellcome Collection.** Each image's licence was read from the Wellcome catalogue API. All of them carry the Public Domain Mark, which means no known copyright restrictions and permits commercial use.",
"- **Smithsonian (National Portrait Gallery and Smithsonian American Art Museum).** Each record was read through the Smithsonian Open Access API and used only where the record and its image are both marked CC0, which permits commercial use without permission or fee.",
"- **British Library.** The scans on Wikimedia Commons are the Library's own releases, of 1843 plates. *Mr Fezziwig's Ball* is marked CC0. *Marley's Ghost* is marked public domain.",
"- **University of California Libraries, via the Internet Archive.** The 1845 *Chimes* is recorded by the Archive as `NOT_IN_COPYRIGHT`. Every artist in the book died by 1883.",
"- **Other Wikimedia Commons scans** (one Leech plate). The artist died in 1864 and the plate was published in 1843, so copyright has expired. Under UK law a faithful photograph or scan of a two-dimensional public-domain work creates no new copyright (*THJ Systems v Sheridan* [2023] EWCA Civ 1354, and the UK IPO's guidance on digitisation). The reproduction is therefore free to use commercially.",
"- **Deliberately avoided.** V&A images (non-commercial terms); Google- and HathiTrust-digitised books, whose usage notes ask for non-commercial use; and the Art Institute of Chicago's image server, which refused automated access, so its images were not fetched by any other route.",
"- **Attribution.** Where a plate is signed, the signature was read on the scan and is quoted in the record. Unsigned plates are marked *attributed*, with the reason given.",
"- **Alterations.** Images are cropped to the printed area (crops that leave out part of the picture are marked *detail*), resized to widths of 800 and 1600 pixels and converted to sRGB. Colour and tone are left as the institution photographed them.\n",
"## The pictures\n"]
for c in order:
    items = [a for a in inv if a['collection'] == c]
    if not items: continue
    L.append(f"### {names[c]}\n")
    for a in items:
        f = a['files']['1600']
        L.append(f"**{a['title']}**{' (detail)' if a['detail'] else ''}  ")
        pub = f" From {a['publication']}." if a['publication'] else ''
        L.append(f"{a['artist']}{' (' + a['artist_dates'] + ')' if a['artist_dates'] else ''}, {a['date']}. {a['medium']}.{pub}  ")
        L.append(f"Held by: {a['institution']}{(', ' + a['reference']) if a['reference'] else ''}. [Record]({a['object_url']}) · [Source image]({a['source_image_url']})  ")
        L.append(f"Licence: {a['licence']}{' (' + a['licence_url'] + ')' if a['licence_url'] else ''}. Commercial use: {a['commercial_use']}  ")
        L.append(f"Attribution basis: {a['attribution_basis']}.  ")
        L.append(f"Credit line: {a['attribution']}  ")
        if a['note']: L.append(f"Note: {a['note']}  ")
        L.append(f"Files: `{a['files']['800']['path']}` ({a['files']['800']['bytes']//1024} KB), `{f['path']}` ({f['width']}×{f['height']}, {f['bytes']//1024} KB). {a['alterations']}\n")
open(os.path.join(root, 'docs/redesign/ARTWORK.md'), 'w').write('\n'.join(L))
print(len(inv), 'pictures')
