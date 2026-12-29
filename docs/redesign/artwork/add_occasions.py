# python3 -I docs/redesign/artwork/add_occasions.py <dir of downloaded source images> <repo root>
# Adds the pictures that open the homepage on its occasions (World Book Day,
# Easter, Shakespeare's birthday and the rest) to assets/art/occasions and to
# assets/art/inventory.json, replacing a record of the same id and leaving the
# others as they are. Then run write_md.py.
import sys, os, io, json
from PIL import Image, ImageCms
src, repo = sys.argv[1], sys.argv[2]
MET = ("CC0 1.0 (Met Open Access)", "https://creativecommons.org/publicdomain/zero/1.0/",
       "Yes. The Met releases Open Access images under CC0: free for any use, including commercial, without permission.")
CMA = ("CC0 1.0 (Cleveland Museum of Art Open Access)", "https://creativecommons.org/publicdomain/zero/1.0/",
       "Yes. The Cleveland Museum of Art releases Open Access images under CC0: free for any use, including commercial, without permission.")
BLAKE = dict(artist="William Blake", artist_dates="1757–1827", date="1789, this copy printed about 1825",
             medium="Relief etching printed in orange-brown ink, coloured by hand in watercolour and shell gold", publication="",
             institution="The Metropolitan Museum of Art, New York")
def met(n, ref, image): return dict(reference=ref, object_url=f"https://www.metmuseum.org/art/collection/search/{n}",
    source_image_url=f"https://images.metmuseum.org/CRDImages/dp/original/{image}.jpg", licence=MET[0], licence_url=MET[1], commercial_use=MET[2])
def cma(ref): return dict(reference=ref, institution="The Cleveland Museum of Art", object_url=f"https://clevelandart.org/art/{ref}",
    source_image_url=f"https://openaccess-cdn.clevelandart.org/{ref}/{ref}_print.jpg", licence=CMA[0], licence_url=CMA[1], commercial_use=CMA[2])
HELD = "As catalogued by the holding institution"
ADD = [
  dict(file="blake-title.jpg", crop=(0.268, 0.075, 0.866, 0.905), detail=False, record=dict(BLAKE,
    id="blake-innocence-title-1789", title="Title page to Songs of Innocence", **met(347889, "17.10.3", "DP816576"),
    attribution="William Blake, Title page to Songs of Innocence, 1789, printed about 1825. The Metropolitan Museum of Art, New York, Rogers Fund, 1917 (17.10.3).",
    attribution_basis=HELD, note="A woman sits under an apple tree with two children at her knee, reading from a book in her lap.")),
  dict(file="blake-intro.jpg", crop=(0.232, 0.078, 0.888, 0.905), detail=False, record=dict(BLAKE,
    id="blake-innocence-introduction-1789", title="Introduction to Songs of Innocence", **met(347901, "17.10.4", "DP816577"),
    attribution="William Blake, Introduction to Songs of Innocence, 1789, printed about 1825. The Metropolitan Museum of Art, New York, Rogers Fund, 1917 (17.10.4).",
    attribution_basis=HELD, note="The poem beginning ‘Piping down the valleys wild’. Blake wrote, etched, printed and coloured the page himself.")),
  dict(file="thomson.jpg", crop=(0.02, 0.135, 0.93, 0.62), detail=True, record=dict(
    id="thomson-pride-prejudice-ch34-1894", artist="Hugh Thomson", artist_dates="1860–1920", title="Heading to Chapter XXXIV of Pride and Prejudice",
    date="1894", medium="Pen drawing reproduced by line block, from Jane Austen, Pride and Prejudice (London: George Allen, 1894), page 235", publication="",
    institution="New York Public Library (scan on the Internet Archive)", reference="prideprejudice00aust, leaf n264",
    object_url="https://archive.org/details/prideprejudice00aust/page/n264/mode/1up",
    source_image_url="https://archive.org/download/prideprejudice00aust/page/n264_w1800.jpg",
    licence="Public domain (Internet Archive: ‘NOT_IN_COPYRIGHT’)", licence_url=None,
    commercial_use="Yes. The book was published in 1894 and the artist died in 1920, so copyright has expired; the Internet Archive records the scan as not in copyright, and under UK law (THJ Systems v Sheridan [2023] EWCA Civ 1354) a faithful scan of a two-dimensional public-domain work attracts no new copyright.",
    attribution="Hugh Thomson, Heading to Chapter XXXIV of Pride and Prejudice, 1894. New York Public Library (prideprejudice00aust, leaf n264).",
    attribution_basis="Named on the book’s title page as its illustrator", note="Darcy calls on Elizabeth at the Hunsford parsonage, a few moments before his first proposal. Shown here: the drawing, without the opening lines of the chapter printed under it.")),
  dict(file="rackham.jpg", crop=(0.018, 0.014, 0.982, 0.982), detail=False, record=dict(
    id="rackham-grove-or-green-1908", artist="Arthur Rackham", artist_dates="1867–1939", title="And Now They Never Meet in Grove or Green", date="1908",
    medium="Pen and ink and watercolour on illustration board", publication="", **cma("1954.651"),
    attribution="Arthur Rackham, And Now They Never Meet in Grove or Green, 1908. The Cleveland Museum of Art, Gift of Mrs Don Hunter (1954.651).",
    attribution_basis=HELD, note="A drawing for the edition of A Midsummer Night’s Dream published by William Heinemann in 1908. Puck speaks the line in Act II, Scene i, of the quarrel between Oberon and Titania.")),
  dict(file="nevinson.jpg", crop=(0.012, 0.015, 0.984, 0.962), detail=False, record=dict(
    id="nevinson-returning-to-the-trenches-1916", artist="C. R. W. Nevinson", artist_dates="1889–1946", title="Returning to the Trenches", date="1916",
    medium="Drypoint", publication="", **cma("1991.63"),
    attribution="C. R. W. Nevinson, Returning to the Trenches, 1916. The Cleveland Museum of Art, Edwin R. and Harriet Pelton Perkins Memorial Fund (1991.63).",
    attribution_basis=HELD, note="Soldiers on the march to the front. Nevinson was turned down by the army on grounds of health and served from the autumn of 1914 with an ambulance unit in northern France and Belgium.")),
  dict(file="homer.jpg", crop=(0.018, 0.018, 0.982, 0.945), detail=False, record=dict(
    id="homer-thanksgiving-dinner-1858", artist="Winslow Homer", artist_dates="1836–1910", title="Thanksgiving Day: The Dinner", date="27 November 1858",
    medium="Wood engraving, from Harper’s Weekly", publication="", **cma("1942.1215.a"),
    attribution="Winslow Homer, Thanksgiving Day: The Dinner, 27 November 1858. The Cleveland Museum of Art, Purchase from the J. H. Wade Fund (1942.1215.a).",
    attribution_basis=HELD, note="Printed five years before Lincoln’s proclamation, when the date of Thanksgiving was still set by each state.")),
]
srgb = ImageCms.createProfile('sRGB')
path = os.path.join(repo, 'assets', 'art', 'inventory.json')
inv = json.load(open(path, encoding='utf-8'))
folder = os.path.join(repo, 'assets', 'art', 'occasions'); os.makedirs(folder, exist_ok=True)
for a in ADD:
    r = a['record']; r['collection'] = 'occasions'; im = Image.open(os.path.join(src, a['file'])); size = list(im.size)
    icc = im.info.get('icc_profile')
    if icc: im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), srgb, outputMode='RGB')
    im = im.convert('RGB'); l, t, right, b = a['crop']; W, H = im.size
    im = im.crop((round(l * W), round(t * H), round(right * W), round(b * H))); files = {}
    for w in (800, 1600):
        ww = min(w, im.width); out = im if ww == im.width else im.resize((ww, round(im.height * ww / im.width)), Image.LANCZOS)
        name = f"{r['id']}-{w}.jpg"
        out.save(os.path.join(folder, name), 'JPEG', quality=70 if w == 1600 else 76, optimize=True, progressive=True)
        files[str(w)] = {'path': f"/assets/art/occasions/{name}", 'width': out.width, 'height': out.height, 'bytes': os.path.getsize(os.path.join(folder, name))}
    note = r.pop('note')
    first = ('id', 'collection', 'artist', 'artist_dates', 'title', 'date', 'medium', 'publication', 'institution', 'reference', 'object_url', 'source_image_url', 'licence', 'licence_url', 'commercial_use', 'attribution', 'attribution_basis')
    r = {k: r[k] for k in first}
    r.update(detail=a['detail'], crop=list(a['crop']), source_size=size, files=files, note=note,
             alterations='Cropped to the printed area' + (' (detail)' if a['detail'] else '') + '; resized; converted to sRGB. Colour and tone unaltered.')
    at = next((i for i, x in enumerate(inv) if x['id'] == r['id']), None)
    if at is None: inv.append(r)
    else: inv[at] = r
    print(r['id'], {k: (v['width'], v['height'], v['bytes'] // 1024) for k, v in files.items()})
json.dump(inv, open(path, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print(len(inv), 'records')
