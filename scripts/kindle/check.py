#!/usr/bin/env python3
"""Checks a Kindle edition against the Astor Pro book it was made from.

  python3 scripts/kindle/check.py <content/key.json> <edition.epub> [--front <front/key.json>] [--json <report>]

Written apart from build.mjs, in another language and sharing none of its code, so that a mistake there
is not repeated here. It reads the finished EPUB as a reader would and compares it with the source:
every line, speaker, direction, scene heading and note, where each marker stands, and every link.
Needs only Python 3.9. Exits with 1 if anything is wrong."""
import json, posixpath, re, sys, zipfile
import xml.etree.ElementTree as ET
from urllib.parse import unquote

X, EP, OPF, NCX = ('{http://www.w3.org/1999/xhtml}', '{http://www.idpf.org/2007/ops}',
                   '{http://www.idpf.org/2007/opf}', '{http://www.daisy.org/z3986/2005/ncx/}')
CLOSING = ',.;:?!’”)]…'
squash = lambda s: re.sub(r'\s+', ' ', s).strip()
# Straight quotation marks in the notes are published curly; the comparison treats them alike.
plain = lambda s: squash(s).translate(str.maketrans('‘’“”', "''\"\""))
caseless = lambda s: plain(s).lower()


class Report:
    def __init__(self): self.errors, self.warnings, self.counts = {}, {}, {}
    def error(self, kind, detail): self.errors.setdefault(kind, []).append(detail)
    def warn(self, kind, detail): self.warnings.setdefault(kind, []).append(detail)


def reading(node, out, marks, skip_numbers=True):
    """The words of an element as read, with note markers and line numbers taken out and their places kept."""
    if node.tag == X + 'sup':
        link = node.find(X + 'a')
        if link is not None and link.get(EP + 'type') == 'noteref':
            marks.append((sum(map(len, out)), link.get('id'), link.get('href'), ''.join(link.itertext())))
            return
        if ''.join(node.itertext()) == ', ': return
    if skip_numbers and node.tag == X + 'span' and node.get('class') == 'ln': return
    if node.text: out.append(node.text)
    for child in node:
        reading(child, out, marks, skip_numbers)
        if child.tail: out.append(child.tail)


def words(node):
    out, marks = [], []
    reading(node, out, marks)
    return ''.join(out), marks


def source_events(section):
    """The section as a list of (what, text, ids), straight from the source file."""
    events = []
    def speaker(name): events.append(('speaker', re.sub(r'\.$', '', squash(name)), None))
    for block in section['blocks']:
        kind = block['type']
        if kind == 'stageDirection': events.append(('direction', block['text'], block['id']))
        elif kind == 'sharedLine':
            for index, part in enumerate(block['parts']):
                if part.get('speaker') and not part.get('continued'): speaker(part['speaker'])
                events.append(('line', part['text'], part['id']))
                for item in block.get('directions', []):
                    if item['afterPart'] == index: events.append(('direction', item['text'], item['id']))
        elif 'lines' in block:
            if kind == 'speech' and not block.get('continued'): speaker(block['speaker'])
            for line in block['lines']:
                if line['text']: events.append(('line', line['text'], line['id']))
        elif kind in ('paragraph', 'heading'): events.append((kind, block['text'], block['id']))
        else: raise SystemExit('unknown block ' + kind)
    return events


def units_of(section):
    units = {}
    for block in section['blocks']:
        for unit in (block.get('parts', []) + block.get('directions', []) if block['type'] == 'sharedLine' else block.get('lines') or [block]):
            units[unit['id']] = unit
    return units


def check(source_path, epub_path, front_path=None):
    report = Report(); err, warn, counts = report.error, report.warn, report.counts
    book = json.load(open(source_path, encoding='utf-8'))
    z = zipfile.ZipFile(epub_path); infos = z.infolist(); names = [i.filename for i in infos]

    # ---- the container -------------------------------------------------------------------------
    if names[0] != 'mimetype' or infos[0].compress_type != zipfile.ZIP_STORED or z.read('mimetype') != b'application/epub+zip': err('container', 'mimetype must come first, uncompressed')
    if len(set(names)) != len(names): err('container', 'a file is in the EPUB twice')
    if z.testzip(): err('container', 'damaged file ' + z.testzip())
    opf_path = ET.fromstring(z.read('META-INF/container.xml')).find('.//{*}rootfile').get('full-path')
    opf = ET.fromstring(z.read(opf_path)); base = posixpath.dirname(opf_path)
    items = {i.get('id'): i for i in opf.iter(OPF + 'item')}
    files = {posixpath.join(base, i.get('href')): i for i in items.values()}
    for name in files:
        if name not in names: err('manifest', 'missing file ' + name)
    for name in names:
        if name not in files and name not in ('mimetype', 'META-INF/container.xml', opf_path): err('manifest', 'not listed: ' + name)
    spine = [posixpath.join(base, items[r.get('idref')].get('href')) for r in opf.iter(OPF + 'itemref')]
    if any('cover' in name for name in spine): err('cover', 'an HTML cover page is in the reading order')
    get = lambda tag: [e.text for e in opf.iter('{http://purl.org/dc/elements/1.1/}' + tag)]
    counts['cover'] = sum('cover-image' in (i.get('properties') or '') for i in items.values())
    if not counts['cover']: warn('cover', 'no cover image inside the file')
    if plain(get('title')[0]) != plain(book['title']): err('metadata', 'title %r' % get('title'))
    if get('creator') != ['William Shakespeare'] and get('creator') != [re.sub(r' · (?:Notes|Edited) by .*$', '', book['author'])]: err('metadata', 'author %r' % get('creator'))
    if get('language') != ['en-GB'] or not get('publisher'): err('metadata', 'language or publisher')

    # ---- every document ------------------------------------------------------------------------
    docs, ids, parents = {}, {}, {}
    for name in spine:
        raw = z.read(name).decode('utf-8')
        for bad, what in ((r'\ufffd|â€|Ã.|Â[ \u00a0-\u00bf]', 'broken encoding'), (r'[\x00-\x08\x0b\x0c\x0e-\x1f]', 'control character'), (r'&amp;(?:amp|lt|gt|quot|#\d+);', 'double-escaped character'), (r'undefined|\[object|NaN\b', 'program text')):
            for found in re.finditer(bad, raw): err('encoding', '%s in %s near %r' % (what, name, raw[max(0, found.start() - 30):found.end() + 20]))
        root = docs[name] = ET.fromstring(raw)
        seen = set()
        for e in root.iter():
            if e.get('id'):
                if e.get('id') in seen: err('ids', 'repeated id %s in %s' % (e.get('id'), name))
                seen.add(e.get('id')); ids[(name, e.get('id'))] = e
            if e.tag in (X + 'p', X + 'h1', X + 'h2', X + 'h3') and not squash(''.join(e.itertext())): err('empty element', name)

    # ---- every link ----------------------------------------------------------------------------
    def target(name, href):
        path, _, mark = href.partition('#')
        return (posixpath.normpath(posixpath.join(posixpath.dirname(name), unquote(path))) if path else name), mark
    links = outside = 0; refs = {}; backs = {}
    for name, root in docs.items():
        for a in root.iter(X + 'a'):
            href = a.get('href')
            if not href: err('links', 'a link with no address in ' + name); continue
            if re.match(r'https?://', href):
                outside += 1
                if not re.match(r'https?://[^\s/]+\.[a-z]{2,}(?:[/?#]\S*)?$', href, re.I): err('links', 'malformed web address ' + href)
                continue
            links += 1; to = target(name, href)
            if to[0] not in docs: err('links', '%s points to a page that is not there: %s' % (name, href))
            elif to[1] and to not in ids: err('links', '%s points to a place that is not there: %s' % (name, href))
            if a.get(EP + 'type') == 'noteref':
                if a.get('id'): refs[(name, a.get('id'))] = to
                else: backs[name, to] = a
    counts.update(internalLinks=links, webLinks=outside, markers=len(refs))
    notes = {(name, e.get('id')): e for name, root in docs.items() for e in root.iter(X + 'aside') if e.get(EP + 'type') == 'footnote'}
    counts['notes'] = sum(not re.search(r'essay-\d+\.xhtml$', name) for name, _ in notes)
    targets = list(refs.values())
    for place, note in refs.items():
        if note not in notes: err('note links', 'marker %s does not open a note' % place[1]); continue
        back = [target(note[0], a.get('href')) for a in notes[note].iter(X + 'a') if a.get(EP + 'type') == 'noteref']
        if back != [place]: err('note links', 'note %s returns to %r, not to its marker' % (note[1], back))
        if ''.join(ids[place].itertext()) + '.' != ''.join(next(a for a in notes[note].iter(X + 'a') if a.get(EP + 'type') == 'noteref').itertext()): err('note links', 'marker and note %s have different numbers' % note[1])
    for note in notes:
        if targets.count(note) != 1: err('note links', 'note %s has %d markers' % (note[1], targets.count(note)))

    # ---- contents, in both forms ---------------------------------------------------------------
    nav_name = next(posixpath.join(base, i.get('href')) for i in items.values() if 'nav' in (i.get('properties') or '').split())
    nav = next(n for n in docs[nav_name].iter(X + 'nav') if n.get(EP + 'type') == 'toc')
    nav_list = [(target(nav_name, a.get('href')), squash(''.join(a.itertext()))) for a in nav.iter(X + 'a')]
    ncx_name = next(posixpath.join(base, i.get('href')) for i in items.values() if i.get('media-type') == 'application/x-dtbncx+xml')
    ncx = ET.fromstring(z.read(ncx_name))
    ncx_list = [(target(ncx_name, p.find(NCX + 'content').get('src')), squash(p.find(NCX + 'navLabel/' + NCX + 'text').text)) for p in ncx.iter(NCX + 'navPoint')]
    if nav_list != ncx_list: err('contents', 'the two tables of contents differ')
    order = {}
    for n, name in enumerate(spine):
        for m, e in enumerate(docs[name].iter()):
            if e.get('id'): order[(name, e.get('id'))] = (n, m)
        order[(name, '')] = (n, -1)
    positions = [order.get(t) for t, _ in nav_list]
    if None in positions: err('contents', 'an entry leads nowhere')
    elif positions != sorted(positions): err('contents', 'entries are not in reading order')
    listed = {t[0] for t, _ in nav_list}
    for name in spine:
        if name not in listed and name != nav_name and not name.endswith('title.xhtml'): err('contents', name + ' is not in the contents')
    counts['contentsEntries'] = len(nav_list)

    # ---- the text, line by line ----------------------------------------------------------------
    source_notes = [(s, n) for s in book['sections'] for n in s['notes']]
    counts.update(sourceNotes=len(source_notes), sections=len(book['sections']))
    place_of = {e.get('id'): (name, e) for (name, _), e in ids.items() if name.rsplit('/', 1)[-1].startswith('text-')}
    flat = []     # every paragraph of the text, in reading order, under the section it stands in
    section_ids = {s['id'] for s in book['sections']}; current = None; starts = []
    for name in spine:
        if not name.rsplit('/', 1)[-1].startswith('text-'): continue
        for e in docs[name].iter():
            if e.get('id') in section_ids: current = e.get('id'); starts.append(current)
            if e.tag in (X + 'p', X + 'h3', X + 'h2') and current: flat.append((current, name, e))
    if starts != [s['id'] for s in book['sections']]: err('sections', 'scenes missing, repeated or out of order')
    total_lines = total_chars = verse = prose = 0; seen_notes = []
    for section in book['sections']:
        label = section['label']; here = [(name, e) for s, name, e in flat if s == section['id']]
        text_ps, heads = [], []
        for name, e in here:
            classes = (e.get('class') or '').split()
            if e.tag == X + 'h2': heads.append(squash(''.join(e.itertext())))
            elif 'place' in classes: 
                if plain(''.join(e.itertext())) != plain(section.get('location', '')): err('scene heading', label + ': setting')
            elif not classes and e.find(X + 'b') is not None: 
                if plain(re.sub(r'^(Scene introduction|Introduction)\. ', '', ''.join(e.itertext()))) != plain(section.get('summary', '')): err('scene heading', label + ': introduction')
                else: counts['introductions'] = counts.get('introductions', 0) + 1
            else: text_ps.append((name, e, classes))
        if heads and caseless(heads[0]) != caseless(section['title']): err('scene heading', '%s is headed %r' % (label, heads))
        if section.get('location') and not any('place' in (e.get('class') or '') for _, e in here): err('scene heading', label + ': no setting')
        want = source_events(section); got = []; marks_here = []
        for name, e, classes in text_ps:
            text, marks = words(e)
            what = 'speaker' if 'sp' in classes else 'direction' if 'sd' in classes else 'heading' if e.tag == X + 'h3' else 'words'
            got.append((what, text, e.get('id'), classes))
            for m in marks: marks_here.append((e, text, len(text) and m[0], m[1], m[2], m[3]))
        # the same words in the same order, nothing lost, added or repeated
        a = squash(' '.join(squash(t) for _, t, _ in want)); b = squash(' '.join(squash(t) for _, t, _, _ in got))
        if a != b:
            at = next((i for i, (p, q) in enumerate(zip(a, b)) if p != q), min(len(a), len(b)))
            err('text', '%s differs: source %r, Kindle %r' % (label, a[max(0, at - 40):at + 50], b[max(0, at - 40):at + 50]))
        total_chars += len(a)
        # the same shape: speakers, directions and verse lines each on their own
        for kind in ('speaker', 'direction', 'heading'):
            p, q = [squash(t) for k, t, _ in want if k == kind], [squash(t) for k, t, _, _ in got if k == kind]
            if p != q: err('shape', '%s: %ss differ (%d in the source, %d here)' % (label, kind, len(p), len(q)))
        lines = {i: t for k, t, i in want if k == 'line'}; total_lines += len(lines)
        for what, text, ident, classes in got:
            if what != 'words' or ident not in lines: 
                if what == 'words' and ident not in {i for _, _, i in want}: err('shape', '%s: a paragraph with no source line' % label)
                continue
            if 'pr' in classes:
                prose += 1
                if any(c in classes for c in 'v s2 s3 s4'.split()): err('shape', label + ': prose set as verse')
            else:
                verse += 1
                if squash(text) != squash(lines[ident]): err('shape', '%s: verse line %s is not as in the source' % (label, ident))
        # line numbers
        numbers = {u['id']: u.get('number') for bl in section['blocks'] for u in bl.get('lines', [])}
        shared = {p['id']: (bl['number'], bl['parts'][-1].get('sourceNumber', bl['number'])) for bl in section['blocks'] if bl['type'] == 'sharedLine' for p in bl['parts']}
        for name, e, classes in text_ps:
            for span in e.iter(X + 'span'):
                if span.get('class') != 'ln': continue
                counts['lineNumbers'] = counts.get('lineNumbers', 0) + 1
                text = squash(span.text); ident = e.get('id')
                fine = text == str(numbers.get(ident)) and int(text) % 5 == 0 if ident in numbers else ident in shared and text == ('%d–%d' % shared[ident] if shared[ident][0] != shared[ident][1] else str(shared[ident][0]))
                if not fine: err('line numbers', '%s: %s at %s' % (label, text, ident))
        # notes, in order, each where its words are
        units = units_of(section); by_id = {n['id']: n for n in section['notes']}
        if [m[5] for m in marks_here] != [str(i + 1) for i in range(len(marks_here))]: err('note numbers', label + ': markers do not run 1, 2, 3 in reading order')
        if sorted(m[3][2:] for m in marks_here) != sorted(by_id): err('notes', '%s: %d notes in the source, %d markers' % (label, len(by_id), len(marks_here)))
        for e, text, at, ident, href, number in marks_here:
            note = by_id.get(ident[2:])
            if not note: continue
            seen_notes.append(note['id'])
            best = []
            for anchor in note['anchors']:
                unit = units[anchor['unitId']]; start = anchor.get('start', unit['text'].find(anchor['quote'])); end = anchor.get('end', start + len(anchor['quote']))
                best.append((list(units).index(anchor['unitId']), end, unit, anchor))
            _, end, unit, anchor = max(best, key=lambda item: item[:2])
            through = squash(text[:at]); before = squash(unit['text'][:end])
            # after the words the note is about there may be only the rest of a word and closing punctuation
            place = through.rfind(before); rest = through[place + len(before):] if place >= 0 else None
            if rest is None or not re.fullmatch(r"(?:[’'\-]?\w+)*[%s]*" % re.escape(CLOSING), rest): err('note places', '%s: marker %s (%s) stands after %r' % (label, number, note['lemma'], through[-40:]))
            own = e.get('id') == unit['id'] or squash(unit['text']) in squash(text)
            if not own: err('note places', '%s: marker %s is in the wrong line' % (label, number))
    counts.update(lines=total_lines, characters=total_chars, verseLines=verse, proseParagraphs=prose)

    # ---- the notes, word for word --------------------------------------------------------------
    found = {ident: e for (name, ident), e in notes.items() if not re.search(r'essay-\d+\.xhtml$', name)}
    if len(found) != len(source_notes): err('notes', '%d in the source, %d in the edition' % (len(source_notes), len(found)))
    if len(set(seen_notes)) != len(source_notes): err('notes', '%d of %d notes can be reached from the text' % (len(set(seen_notes)), len(source_notes)))
    references = 0
    for section, note in source_notes:
        e = found.get(note['id'])
        if e is None: err('notes', 'missing: %s %s' % (section['label'], note['lemma'])); continue
        main = [p for p in e.iter(X + 'p') if p.get('class') == 'note']
        if len(main) != 1: err('notes', note['id'] + ' is not one paragraph'); continue
        text = squash(''.join(main[0].itertext()))
        line = note.get('line') or units_of(section)[note['anchors'][0]['unitId']].get('number')
        want = (('Line %s. ' % line) if line else '') + squash(note['lemma']) + ' ' + squash(note['body'])
        if plain(re.sub(r'^\d+\. ', '', text)) != plain(want): err('note text', '%s: %r' % (note['id'], text[:120]))
        if re.search(r'''["']''', text): err('note text', 'straight quotation mark in ' + note['id'])
        for m in note.get('bodyMarks', []):
            piece = plain(note['body'][m['start']:m['end']])
            if piece not in {plain(''.join(x.itertext())) for x in main[0].iter() if x.tag in (X + 'em', X + 'strong')}: err('note text', 'lost emphasis in ' + note['id'])
        web = {s['url'] for s in note.get('sources', []) if s.get('url')}
        have = {a.get('href') for a in e.iter(X + 'a') if a.get(EP + 'type') != 'noteref'}
        if web != have: err('references', '%s: %d web references in the source, %d here' % (note['id'], len(web), len(have)))
        references += len(have)
    counts['references'] = references
    bodies = {}
    for section, note in source_notes: bodies.setdefault((section['id'], note['lemma'], note['body']), []).append(note['id'])
    for (_, lemma, _), same in bodies.items():
        if len(same) > 1: warn('same note twice in the source', '%s: %s' % (lemma, ', '.join(same)))

    # ---- italics in the text -------------------------------------------------------------------
    lost = 0
    for section in book['sections']:
        for ident, unit in units_of(section).items():
            for m in unit.get('marks', []):
                piece = squash(unit['text'][m['start']:m['end']])
                e = place_of.get(ident, (None, None))[1]
                if e is not None and piece and piece not in {squash(words(x)[0]) for x in e.iter() if x.tag in (X + 'em', X + 'strong', X + 'sup')} and piece not in squash(' '.join(words(x)[0] for x in e.iter() if x.tag in (X + 'em', X + 'strong'))): lost += 1; err('italics', '%s: %r' % (ident, piece[:60]))

    # ---- the introduction ----------------------------------------------------------------------
    if front_path:
        front = json.load(open(front_path, encoding='utf-8')); rows = []
        for name in spine:
            if not re.search(r'(essay-\d+|about|persons)\.xhtml$', name): continue
            for p in docs[name].iter():
                if p.tag not in (X + 'p', X + 'h1', X + 'h2', X + 'h3'): continue
                # the words without the note numbers, and where each number stands
                text, marks = words(p); rows.append((name, plain(text), [m for m in marks], p))
        row_words = [t for _, t, _, _ in rows]; place = -1
        for essay in front.get('essays', []):
            for b in [{'text': essay['title']}] + essay['blocks']:
                want = plain(b.get('text') or b.get('heading'))
                found = next((i for i in range(place + 1, len(rows)) if row_words[i] == want), None)
                if found is None: err('introduction', 'missing or out of order: %r' % want[:80]); continue
                place = found
                sups = [''.join(x.itertext()) for x in rows[found][3].iter(X + 'sup')]
                if sups != [str(n['number']) for n in b.get('notes', [])]: err('introduction', 'note numbers %s in %r' % (sups, want[:60]))
            for n in essay.get('notes', []):
                want = plain('%d. %s' % (n['number'], n['text'])); found = next((i for i in range(place + 1, len(rows)) if row_words[i] == want), None)
                if found is None: err('introduction', 'note missing: %r' % want[:80])
                else: place = found
                counts['introductionNotes'] = counts.get('introductionNotes', 0) + 1
        for b in [b for k in ('cast', 'text', 'imprint') for b in front.get(k, [])]:
            if plain(b['text']) not in row_words: err('introduction', 'missing: %r' % b['text'][:80])
        pieces = [b.get('text') or b.get('heading') for essay in front.get('essays', []) for b in essay['blocks'] + essay.get('notes', [])] + [b['text'] for k in ('cast', 'text', 'imprint') for b in front.get(k, [])]
        counts['introductionWords'] = sum(len(p.split()) for p in pieces)
    return report


def main(args):
    def option(name):
        if name not in args: return None
        at = args.index(name); value = args[at + 1]; del args[at:at + 2]; return value
    front, out = option('--front'), option('--json')
    if len(args) != 2: raise SystemExit(__doc__)
    report = check(args[0], args[1], front)
    result = {'source': posixpath.basename(args[0]), 'epub': posixpath.basename(args[1]), 'passed': not report.errors, 'counts': report.counts, 'errors': report.errors, 'warnings': report.warnings}
    if out: open(out, 'w', encoding='utf-8').write(json.dumps(result, ensure_ascii=False, indent=1))
    print(('PASS ' if result['passed'] else 'FAIL ') + result['epub'], json.dumps(report.counts))
    for name, kinds in (('error', report.errors), ('warning', report.warnings)):
        for kind, details in kinds.items():
            print('  %s, %s: %d' % (name, kind, len(details)))
            for detail in details[:6]: print('     ', detail)
    return 0 if result['passed'] else 1


if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
