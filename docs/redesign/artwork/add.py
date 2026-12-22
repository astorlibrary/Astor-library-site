# python3 -I docs/redesign/artwork/add.py <dir of downloaded source images> <repo root>
# Adds the pictures below to assets/art and to assets/art/inventory.json,
# replacing a record of the same id and leaving the others as they are. Then
# run write_md.py. (process.py rebuilds the first set from catalogue.py.)
import sys, os, io, json
from PIL import Image, ImageCms
src, repo = sys.argv[1], sys.argv[2]
SI = ("CC0 1.0 (Smithsonian Open Access)", "https://creativecommons.org/publicdomain/zero/1.0/")
SI_USE = "Yes. The Smithsonian releases Open Access images under CC0: free for any use, including commercial, without permission."
ADD = [
  dict(file="quidor.jpg", crop=None, record=dict(
    id="quidor-headless-horseman-1858", collection="autumn", artist="John Quidor", artist_dates="1801–1881",
    title="The Headless Horseman Pursuing Ichabod Crane", date="1858", medium="Oil on canvas", publication="",
    institution="Smithsonian American Art Museum, Washington, DC", reference="1994.120",
    object_url="https://americanart.si.edu/collections/search/artwork/?id=34285",
    source_image_url="https://ids.si.edu/ids/deliveryService?id=SAAM-1994.120_1",
    licence=SI[0], licence_url=SI[1], commercial_use=SI_USE,
    attribution="John Quidor, The Headless Horseman Pursuing Ichabod Crane, 1858. Smithsonian American Art Museum, Washington, DC, Museum purchase made possible in part by the Catherine Walden Myer Endowment, the Julia D. Strong Endowment, and the Director's Discretionary Fund (1994.120).",
    attribution_basis="As catalogued by the holding institution", detail=False,
    note="From Washington Irving’s ‘The Legend of Sleepy Hollow’.")),
  dict(file="frankenstein.jpg", crop=(0.045, 0.026, 0.945, 0.725), record=dict(
    id="holst-frankenstein-1831", collection="halloween", artist="William Chevalier after Theodor von Holst", artist_dates="Chevalier active 1831–1851; Holst 1810–1844",
    title="Frankenstein", date="1831", medium="Engraving with etching, the frontispiece to Mary Shelley, Frankenstein (London: H. Colburn and R. Bentley, 1831)", publication="",
    institution="Wellcome Collection, London", reference="40186i",
    object_url="https://wellcomecollection.org/works/p67zzz4d",
    source_image_url="https://iiif.wellcomecollection.org/image/b11980072_L0027125-LH-CS.jp2/full/1042,/0/default.jpg",
    licence="Public Domain Mark 1.0", licence_url="https://creativecommons.org/publicdomain/mark/1.0/",
    commercial_use="Yes. Wellcome Collection marks this work as free of known copyright restrictions (Public Domain Mark): free for any use, including commercial.",
    attribution="William Chevalier after Theodor von Holst, Frankenstein, the frontispiece to Mary Shelley’s novel, 1831. Wellcome Collection, London (40186i).",
    attribution_basis="Signed", detail=True,
    note="Catalogued by Wellcome as ‘Victor Frankenstein observing the first stirrings of his creature’. Lettered beneath: ‘T. Holst del. W. Chevalier sculp.’; ‘Frankenstein’; ‘“By the glimmer of the half-extinguished light, I saw the dull, yellow eye of the creature open; it breathed hard, and a convulsive motion agitated its limbs. … I rushed out of the room.” Page 43’. Shown here: the picture, without the lettering. The source image is 1,042 pixels wide.")),
  dict(file="fugitive.jpg", crop=(0.03, 0.035, 0.985, 1.0), record=dict(
    id="bouve-fugitives-song-1845", collection="fourth-of-july", artist="E. W. Bouvé Lithography Co.", artist_dates="",
    title="The Fugitive’s Song", date="1845", medium="Lithograph on paper, the cover of a piece of sheet music by Jesse Hutchinson (Boston: Henry Prentiss, 1845)", publication="",
    institution="National Portrait Gallery, Smithsonian Institution, Washington, DC", reference="NPG.2014.29.1",
    object_url="https://npg.si.edu/object/npg_NPG.2014.29.1",
    source_image_url="https://ids.si.edu/ids/deliveryService?id=NPG-NPG_2014_29Douglasspg1-000003",
    licence=SI[0], licence_url=SI[1], commercial_use=SI_USE,
    attribution="E. W. Bouvé Lithography Co., The Fugitive’s Song, sheet-music cover dedicated to Frederick Douglass, 1845. National Portrait Gallery, Smithsonian Institution, Washington, DC (NPG.2014.29.1).",
    attribution_basis="As catalogued by the holding institution", detail=False,
    note="Catalogued by the National Portrait Gallery as ‘Frederick Douglass’. Published in Boston in the year of Douglass’s Narrative. Lettered: ‘The Fugitive’s Song, words composed and respectfully dedicated, in token of confident esteem to Frederick Douglass, a Graduate from the “Peculiar Institution”, for his fearless advocacy, signal ability and wonderful success in behalf of his brothers in bonds’.")),
  dict(file="leech-dance.jpg", crop=(0.07, 0.045, 0.965, 0.865), record=dict(
    id="leech-chimes-new-years-dance-1845", collection="winter", artist="John Leech", artist_dates="1817–1864",
    title="The New Year’s Dance (The Chimes, Fourth Quarter)", date="1845", medium="Wood engraving by W. J. Linton, printed with the text; from Charles Dickens, The Chimes (fourth edition, 1845)", publication="",
    institution="University of California Libraries (scan on the Internet Archive)", reference="goblinstorchimes00dickrich, leaf n189",
    object_url="https://archive.org/details/goblinstorchimes00dickrich/page/n189/mode/1up",
    source_image_url="https://archive.org/download/goblinstorchimes00dickrich/page/n189_w1800.jpg",
    licence="Public domain (Internet Archive: ‘NOT_IN_COPYRIGHT’)", licence_url=None,
    commercial_use="Yes. The book was published in 1845 and all its artists died by 1883, so copyright has long expired; the Internet Archive records the scan as not in copyright, and under UK law (THJ Systems v Sheridan [2023] EWCA Civ 1354) a faithful scan of a two-dimensional public-domain work attracts no new copyright.",
    attribution="John Leech, The New Year’s Dance (The Chimes, Fourth Quarter), 1845. University of California Libraries (goblinstorchimes00dickrich, leaf n189).",
    attribution_basis="Attributed (no signature seen on this scan)", detail=False,
    note="Page 174, the book’s last illustration. Leech is one of the four illustrators named for the book; the Victorian Web gives this picture, its title and its engraver to him and W. J. Linton. Shown as the whole printed page.")),
]
srgb = ImageCms.createProfile('sRGB')
path = os.path.join(repo, 'assets', 'art', 'inventory.json')
inv = json.load(open(path, encoding='utf-8'))
for a in ADD:
    r = a['record']; im = Image.open(os.path.join(src, a['file'])); size = list(im.size)
    icc = im.info.get('icc_profile')
    if icc: im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), srgb, outputMode='RGB')
    im = im.convert('RGB')
    if a['crop']:
        l, t, right, b = a['crop']; W, H = im.size
        im = im.crop((round(l * W), round(t * H), round(right * W), round(b * H)))
    folder = os.path.join(repo, 'assets', 'art', r['collection'])
    files = {}
    for w in (800, 1600):
        ww = min(w, im.width)
        out = im if ww == im.width else im.resize((ww, round(im.height * ww / im.width)), Image.LANCZOS)
        name = f"{r['id']}-{w}.jpg"
        out.save(os.path.join(folder, name), 'JPEG', quality=70 if w == 1600 else 76, optimize=True, progressive=True)
        files[str(w)] = {'path': f"/assets/art/{r['collection']}/{name}", 'width': out.width, 'height': out.height, 'bytes': os.path.getsize(os.path.join(folder, name))}
    note = r.pop('note'); detail = r.pop('detail')
    r.update(detail=detail, crop=list(a['crop']) if a['crop'] else None, source_size=size, files=files, note=note,
             alterations=('Cropped to the printed area' + (', without the lettering (detail)' if detail else '') + '; resized' if a['crop'] else 'Resized') + '; converted to sRGB. Colour and tone unaltered.')
    at = next((i for i, x in enumerate(inv) if x['id'] == r['id']), None)
    if at is None:
        last = max(i for i, x in enumerate(inv) if x['collection'] == r['collection'])
        inv.insert(last + 1, r)
    else: inv[at] = r
    print(r['id'], {k: (v['width'], v['height'], v['bytes'] // 1024) for k, v in files.items()})
json.dump(inv, open(path, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print(len(inv), 'records')
