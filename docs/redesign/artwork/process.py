# python3 -I process.py <hi_dir> <repo_root>
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageCms
Image.MAX_IMAGE_PIXELS = None
from catalogue import ART
hi, repo = sys.argv[1], sys.argv[2]
commons = {}
for line in open(os.path.join(hi, '..', 'commons-info.jsonl')):
    if line.startswith('{'):
        d = json.loads(line); commons[d['title']] = d
def source_image_url(a):
    src = a['src']
    if src.startswith('met-'):
        return json.load(open(os.path.join(hi, src.replace('.jpg', '.json'))))['primaryImage']
    if src.startswith('wc-'):
        d = json.load(open(os.path.join(hi, src.replace('.jpg', '.json'))))
        return d['iiif'].replace('/info.json', '/full/1800,/0/default.jpg')
    if src.startswith('ia-chimes-n'):
        n = src.split('-n')[1].split('.')[0]
        return f'https://archive.org/download/goblinstorchimes00dickrich/page/n{n}_w1800.jpg'
    return a['object_url']
def met_record(a):
    if not a['src'].startswith('met-'): return {}
    return json.load(open(os.path.join(hi, a['src'].replace('.jpg', '.json'))))
srgb = ImageCms.createProfile('sRGB')
def british(t):
    for a, b in (('colored', 'coloured'), ('Colored', 'Coloured'), ('colors', 'colours'), ('Watercolor', 'Watercolour'), ('watercolor', 'watercolour'), ('  ', ' ')):
        t = t.replace(a, b)
    return t
inv = []
for a in ART:
    im = Image.open(os.path.join(hi, a['src']))
    icc = im.info.get('icc_profile')
    if icc:
        try:
            import io
            im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), srgb, outputMode='RGB')
        except Exception: im = im.convert('RGB')
    im = im.convert('RGB')
    if a['crop']:
        l, t, r, b = a['crop']; W, H = im.size
        im = im.crop((round(l * W), round(t * H), round(r * W), round(b * H)))
    outdir = os.path.join(repo, 'assets', 'art', a['collection']); os.makedirs(outdir, exist_ok=True)
    files = {}
    for w in (800, 1600):
        ww = min(w, im.width)
        out = im if ww == im.width else im.resize((ww, round(im.height * ww / im.width)), Image.LANCZOS)
        name = f"{a['id']}-{w}.jpg"
        out.save(os.path.join(outdir, name), 'JPEG', quality=70 if w == 1600 else 76, optimize=True, progressive=True)
        files[str(w)] = {'path': f"/assets/art/{a['collection']}/{name}", 'width': out.width, 'height': out.height,
                         'bytes': os.path.getsize(os.path.join(outdir, name))}
    m = met_record(a)
    lic, lic_url = a['licence']
    credit = a['institution'].split(' (')[0]
    attribution = f"{a['artist']}, {a['title']}, {a['date']}. {credit}" + (f", {m['creditLine']}" if m.get('creditLine') else '') + (f" ({a['ref'] if not m else m['accessionNumber']})" if (m or (a['ref'] and a['ref'] != 'see object page')) else '') + '.'
    inv.append({
        'id': a['id'], 'collection': a['collection'], 'artist': a['artist'], 'artist_dates': a['life'],
        'title': a['title'], 'date': a['date'], 'medium': british(m['medium']) if m.get('medium') else a['medium'],
        'publication': (a['medium'].split(', from ', 1)[1] if ', from ' in a['medium'] else '') if m else '',
        'institution': a['institution'], 'reference': m.get('accessionNumber') or a['ref'],
        'object_url': a['object_url'], 'source_image_url': source_image_url(a),
        'licence': lic, 'licence_url': lic_url,
        'commercial_use': 'Yes. ' + {
            'CC0 1.0 (Met Open Access)': 'The Met releases Open Access images under CC0: free for any use, including commercial, without permission.',
            'Public Domain Mark 1.0': 'Wellcome Collection marks this work as free of known copyright restrictions (Public Domain Mark): free for any use, including commercial.',
            'CC0 1.0 (British Library release)': 'The British Library released this scan under CC0: free for any use, including commercial.',
            'Public domain (Internet Archive: ‘NOT_IN_COPYRIGHT’)': 'The book was published in 1845 and all its artists died by 1883, so copyright has long expired; the Internet Archive records the scan as not in copyright, and under UK law (THJ Systems v Sheridan [2023] EWCA Civ 1354) a faithful scan of a two-dimensional public-domain work attracts no new copyright.',
        }.get(lic, 'The artist died more than 70 years ago and the work was published in the 1840s, so copyright has expired. Under UK law (THJ Systems v Sheridan [2023] EWCA Civ 1354; UK IPO guidance on digitisation) a faithful photograph or scan of a two-dimensional public-domain work attracts no new copyright, so the reproduction is free to use commercially.'),
        'attribution': attribution, 'attribution_basis': a.get('attribution_basis', 'As catalogued by the holding institution'), 'detail': bool(a.get('detail')), 'crop': a['crop'],
        'source_size': list(Image.open(os.path.join(hi, a['src'])).size),
        'files': files, 'note': a['note'], 'alterations': 'Cropped to the printed area' + (' (detail)' if a.get('detail') else '') + '; resized; converted to sRGB. Colour and tone unaltered.' if a['crop'] else 'Resized; converted to sRGB. Colour and tone unaltered.',
    })
    print(a['id'], files['1600']['width'], 'x', files['1600']['height'], files['1600']['bytes'] // 1024, 'KB', files['800']['bytes'] // 1024, 'KB')
json.dump(inv, open(os.path.join(repo, 'assets', 'art', 'inventory.json'), 'w'), indent=1, ensure_ascii=False)
print(len(inv), 'records')
