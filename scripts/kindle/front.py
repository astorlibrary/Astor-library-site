#!/usr/bin/env python3
"""Reads the cast list and the introduction out of a print PDF, for the Kindle edition of the same title.

    python3 front.py <print.pdf> <content/key.json> <front/key.json> [--report <report.json>]

Astor Pro holds the text and the notes but not the introduction, which exists only in the print book.
This needs pdfplumber. It reads the PDF and writes one JSON file, which build.mjs takes with --front.
Every word on the pages it reads must be in the result or in the report's list of what was left out.
"""
import collections, json, os, re, sys
import pdfplumber

letters = lambda text: re.sub(r'[^a-z0-9]+', '', text.lower().replace('æ', 'ae').replace('ﬁ', 'fi').replace('ﬂ', 'fl'))
ROMAN = re.compile(r'^[ivxlcdm]+$', re.I)
SMALL = {'a', 'an', 'the', 'of', 'in', 'on', 'and', 'to', 'at', 'for', 'by', 'from', 'with', 'as', 'or', 'its', 'now'}


PRINT_ONLY = re.compile(r'line number|numbering|keyed by line|printed line|numbered by|foot of (the|each) page|same page', re.I)
# Words that begin with an apostrophe, and so do not open a quotation.
CLIPPED = re.compile(r"(tis|twas|twere|twill|twould|tisn|em|gainst|scape|ware|pothecary|ld|th|s|ll|d|\d0s)\b", re.I)


def curl(text):
    """Quotation marks and apostrophes as Astor Pro sets them."""
    out = ''
    for i, c in enumerate(text):
        opens = (i == 0 or text[i - 1] in ' ([—–/‘“\'"') and i + 1 < len(text) and not text[i + 1].isspace()
        if c == "'": out += '‘' if opens and not CLIPPED.match(text[i + 1:]) else '’'
        elif c == '"': out += '“' if opens else '”'
        else: out += c
    return out


def rows_of(page):
    """The printed rows, each a list of pieces {text, x0, x1, size, italic, bold, space}."""
    chars = [c for c in page.chars if c['text'].strip() and c['text'] != '\xad']
    lines = []
    for c in sorted(chars, key=lambda c: (c['bottom'], c['x0'])):
        # a raised number stands a little above its row and is joined to it below
        if lines and abs(lines[-1]['bottom'] - c['bottom']) < 2.2: lines[-1]['chars'].append(c)
        else: lines.append({'bottom': c['bottom'], 'chars': [c]})
    for line in lines: line['size'] = collections.Counter(round(c['size'], 1) for c in line['chars']).most_common(1)[0][0]
    out = []
    for line in lines:
        raised = line['size'] < 7.5 and all(c['text'].isdigit() for c in line['chars'])
        line['raised'] = raised; out.append(line)
    for line in [x for x in out if x['raised']]:
        near = [x for x in out if not x['raised'] and 0 < x['bottom'] - line['bottom'] < 9]
        if near: near[0]['chars'] += line['chars']; out.remove(line)
    rows = []
    for line in out:
        cs = sorted(line['chars'], key=lambda c: c['x0']); pieces = []; last = None
        for c in cs:
            style = (round(c['size'], 1), 'Italic' in c['fontname'] or 'Oblique' in c['fontname'], 'Bold' in c['fontname'])
            gap = c['x0'] - last['x1'] if last else 0; space = last is not None and gap > .14 * max(c['size'], last['size'])
            # a quotation mark drawn in two halves, or a letter drawn twice, is one character
            if last and c['text'] == last['text'] and abs(c['x0'] - last['x0']) < .5: continue
            if pieces and pieces[-1]['style'] == style: pieces[-1]['text'] += (' ' if space else '') + c['text']
            else: pieces.append({'text': c['text'], 'style': style, 'space': space})
            last = c
        spaces = [b['x0'] - a['x1'] for a, b in zip(cs, cs[1:]) if .14 * b['size'] < b['x0'] - a['x1']]
        rows.append({'word': sorted(spaces)[len(spaces) // 2] if spaces else 0, 'top': min(c['top'] for c in cs), 'bottom': line['bottom'], 'x0': cs[0]['x0'], 'x1': max(c['x1'] for c in cs), 'size': line['size'], 'pieces': pieces,
                     'gaps': [b['x0'] - a['x1'] for a, b in zip(cs, cs[1:])], 'chars': cs,
                     'text': ''.join((' ' if p['space'] else '') + p['text'] for p in pieces)})
    return rows


def heading_text(row):
    """A heading set with letters apart: the spaces between its words are the wide ones."""
    cs = row['chars']; gaps = sorted(row['gaps'])
    if len(gaps) < 3: return row['text']
    middle = gaps[len(gaps) // 2]
    if middle < .12 * row['size']: return row['text']
    out = cs[0]['text']
    for gap, c in zip(row['gaps'], cs[1:]): out += (' ' if gap > middle + .2 * row['size'] else '') + c['text']
    return out


def title_case(text):
    words = text.split()
    out = []
    for i, word in enumerate(words):
        bare = re.sub(r"[^\w]", '', word).lower()
        if ROMAN.match(bare) and bare in {'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii'} and i: out.append(word.upper())
        elif i and bare in SMALL and not out[-1].endswith(':'): out.append(word.lower())
        else: out.append('-'.join(w[:1].upper() + w[1:].lower() if w[:1].isalpha() else w[:1] + w[1:2].upper() + w[2:].lower() for w in word.split('-')))
    return ' '.join(out)


def join(rows):
    """One paragraph from its rows, with its italics and the places of its raised numbers."""
    text, marks, notes = '', [], []
    for row in rows:
        for index, piece in enumerate(row['pieces']):
            size, italic, bold = piece['style']; words = piece['text']
            if size < .78 * row['size'] and re.fullmatch(r'[\d ]+', words): notes.append({'at': len(text), 'number': int(words.replace(' ', ''))}); continue
            lead = ' ' if text and (piece['space'] if index else not text.endswith(('-', '/', '—')) or text.endswith((' —', ' /'))) else ''
            start = len(text) + len(lead); text += lead + words
            for style, on in (('italic', italic), ('bold', bold)):
                if not on: continue
                if marks and marks[-1]['style'] == style and marks[-1]['end'] >= start - 1: marks[-1]['end'] = len(text)
                else: marks.append({'start': start, 'end': len(text), 'style': style})
    block = {'text': text}
    if marks: block['marks'] = marks
    if notes: block['notes'] = notes
    return block


def read(pdf_path, content_path):
    book = json.load(open(content_path, encoding='utf-8')); left_out = []; problems = []
    first = next(line['text'] for s in book['sections'] for b in s['blocks'] for line in (b.get('lines') or b.get('parts') or ([b] if b['type'] == 'paragraph' else [])) if len(letters(line['text'])) > 18)
    with pdfplumber.open(pdf_path) as pdf:
        pages = []
        for number, page in enumerate(pdf.pages[:60], 1):
            rows = rows_of(page); flat = letters(' '.join(r['text'] for r in rows))
            if number > 4 and letters(first)[:24] in flat: break
            pages.append((number, rows))
        else: raise SystemExit('the first line of the text was not found: %r' % first)
    sizes = collections.Counter()
    for number, rows in pages[4:]:
        for row in rows: sizes[row['size']] += len(row['text'])
    body = sizes.most_common(1)[0][0]
    # The contents pages give the headings in their proper capitals.
    at = next(i for i, (n, rows) in enumerate(pages) if any(letters(heading_text(r)).startswith('contents') for r in rows[:3]))
    entries = {}; start = at
    for i in range(at, len(pages)):
        rows = pages[i][1]; dotted = [r for r in rows if re.search(r'(\. ?){4,}|[a-zæ]\s*[ivxl\d]+$', r['text'], re.I)]
        if i > at and len(dotted) < len(rows) * .6: break
        start = i + 1
        for r in rows:
            name = re.sub(r'(\s*\.){2,}.*$|\s+([IVXL]+|\d+)$', '', r['text']).strip()
            if name: entries[letters(name)] = name
    sections, current, paragraph, last, seen = [], None, [], None, collections.Counter()
    def close():
        nonlocal paragraph
        if paragraph and current is not None: current['blocks'].append(join(paragraph))
        paragraph = []
    for number, rows in pages[start:]:
        rows = [r for r in rows if r['text'].strip()]
        foot = [r for r in rows if ROMAN.match(r['text'].replace(' ', '')) and (r is rows[-1] or r is rows[0])]
        for r in foot: left_out.append({'page': number, 'why': 'page number', 'text': r['text']}); rows.remove(r)
        if not rows: continue
        main = [r for r in rows if r['size'] > .9 * body and not (r['size'] < body and r['size'] < .87 * body)]
        small = [r for r in rows if r not in main]
        left = min((r['x0'] for r in main), default=0); right = max((r['x1'] for r in main), default=0)
        steps = collections.Counter(round(b['bottom'] - a['bottom']) for a, b in zip(main, main[1:]) if a['size'] == b['size']); lead = steps.most_common(1)[0][0] if steps else 15
        previous = None
        for row in main:
            caps = row['text'].upper() == row['text'] and len(letters(row['text'])) > 3
            bold = all(p['style'][2] for p in row['pieces'])
            centred = abs((row['x0'] + row['x1']) / 2 - (left + right) / 2) < 12 and row['x0'] > left + 8
            if row['size'] >= 1.15 * body or (row['size'] >= 1.04 * body and caps):
                words = heading_text(row)
                if last and last[0] == 'heading' and last[1] == row['size'] and last[2] == number and row['top'] - last[3] < 1.6 * row['size']:
                    target = last[4]; target['raw'] += ' ' + words
                else:
                    close(); target = {'raw': words}
                    if row['size'] >= 1.25 * body or letters(words) in entries or row['size'] >= 1.04 * body and not bold: current = target; current['blocks'] = []; current['page'] = number; sections.append(current)
                    else:
                        if current is None: raise SystemExit('p%d: a subheading before any heading' % number)
                        target['sub'] = True; current['blocks'].append(target)
                last = ('heading', row['size'], number, row['bottom'], target); previous = None; continue
            if current is None: left_out.append({'page': number, 'why': 'before the first heading', 'text': row['text']}); continue
            cast = 'personae' in letters(current['raw'])
            if bold and not cast and len(row['text']) < 90:
                # a question or topic printed in bold on a line of its own
                close(); current['blocks'].append({'raw': row['text'], 'sub': True, 'keep': True}); last = ('sub',); previous = None; continue
            if previous is None and paragraph:
                # a paragraph running over the page
                done = paragraph[-1]; full = done['x1'] >= paragraph_right - 6; stop = re.search(r"[.!?:][’'”\")\]]*$", done['text'])
                natural = collections.Counter(round(r['word'], 1) for n, rs in pages[start:] for r in rs if r['size'] == body and r['word'] and r['x1'] < paragraph_right - 30).most_common(1)
                set_loose = natural and abs(done['word'] - natural[0][0]) > .15
                if cast or stop and (not full or not set_loose): close()
                elif full and stop: problems.append('p%d: taken as one paragraph over the page: %r | %r' % (number, done['text'][-40:], row['text'][:40]))
            elif previous is not None:
                gap = row['bottom'] - previous['bottom']
                if cast: fresh = row['x0'] < left + 6 or re.match(r'(the )?scene:', row['text'], re.I)
                else: fresh = gap > 1.25 * lead or row['x0'] > left + 8 and previous['x0'] < left + 6 and not centred
                if fresh: close()
            paragraph.append(row); paragraph_right = right; previous = row; last = ('text',)
        # notes at the foot of the page
        note = None
        for row in small:
            words = row['text'].strip(); opens = re.match(r'^(\d{1,2})[.\s ]*(?=\D)', words)
            lone = re.fullmatch(r'\d{1,2}', words)
            if current is None: left_out.append({'page': number, 'why': 'before the first heading', 'text': words}); continue
            if lone or opens and row['pieces'] and (row['pieces'][0]['style'][2] or row['pieces'][0]['style'][0] < row['size'] or row['x0'] <= min(r['x0'] for r in small) + 1):
                note = {'number': int((lone or opens).group(0 if lone else 1)), 'rows': [], 'cut': bool(opens)}
                # the section in which the number was met
                home = next((s for s in reversed(sections) for b in s['blocks'] + ([join(paragraph)] if paragraph and s is current else []) for m in b.get('notes', []) if m['number'] == note['number']), None)
                if home is None: problems.append('p%d: note %d has no number in the text' % (number, note['number'])); home = current
                home.setdefault('notes', []).append(note)
                if lone: continue
            if note is None: problems.append('p%d: small type that is not a note: %r' % (number, words[:60])); paragraph.append(row); continue
            note['rows'].append(row)
    close()
    # Dress the result. A Kindle book has notes, not footnotes, and its own account of how lines are numbered.
    changed = []
    def dress(block):
        for word, new in (('footnotes', 'notes'), ('footnote', 'note'), ('Footnotes', 'Notes')):
            while re.search(r'\b%s\b' % word, block['text']):
                at = re.search(r'\b%s\b' % word, block['text']).start(); off = len(new) - len(word)
                changed.append(block['text'][max(0, at - 40):at + len(word) + 20])
                block['text'] = block['text'][:at] + new + block['text'][at + len(word):]
                for m in block.get('marks', []): m['start'] += off * (m['start'] > at); m['end'] += off * (m['end'] > at)
                for m in block.get('notes', []): m['at'] += off * (m['at'] > at)
        block['text'] = curl(block['text']); return block
    front = {'castTitle': 'Persons of the Play', 'cast': [], 'text': [], 'imprint': [], 'essays': []}
    for section in sections:
        name = entries.get(letters(section['raw'])) or title_case(section['raw']); blocks = []
        for block in section['blocks']:
            if block.get('sub'): blocks.append({'heading': block['raw'] if block.get('keep') else title_case(block['raw'])})
            else: blocks.append(dress(block))
        notes = []
        for note in section.get('notes', []):
            made = join(note['rows'])
            if note['cut']:
                cut = re.match(r'^\d{1,2}[.\s ]*', made['text']).end() if re.match(r'^\d', made['text']) else 0
                made = {'text': made['text'][cut:], 'marks': [{**m, 'start': max(0, m['start'] - cut), 'end': m['end'] - cut} for m in made.get('marks', []) if m['end'] > cut and m['style'] == 'italic']}
                if not made['marks']: del made['marks']
            notes.append({'number': note['number'], **dress(made)})
        marked = [m['number'] for b in blocks for m in b.get('notes', [])]
        if sorted(marked) != sorted(n['number'] for n in notes): problems.append('%s: numbers in the text %s, notes %s' % (name, marked, [n['number'] for n in notes]))
        if 'personae' in letters(section['raw']): front['cast'] = [b for b in blocks if 'text' in b]; continue
        about = re.match(r'(about)?thisedition', letters(name))
        for block in blocks[:]:
            if 'text' not in block: continue
            if '©' in block['text']: front['imprint'].append(block); blocks.remove(block)
            elif about:
                blocks.remove(block)
                if PRINT_ONLY.search(block['text']): left_out.append({'page': section['page'], 'why': 'describes the printed page', 'text': block['text']})
                else: front['text'].append(block)
        if about and not blocks: continue
        for block in blocks:
            if block.get('heading'): block['heading'] = curl(block['heading'])
        essay = {'title': curl(name), 'page': section['page'], 'blocks': blocks}
        if notes: essay['notes'] = notes
        front['essays'].append(essay)
    # Every word on the pages read must be somewhere.
    have = collections.Counter(letters(''.join([b['text'] for k in ('text', 'imprint') for b in front[k]] + [e['title'] + ''.join(b.get('text') or b.get('heading') for b in e['blocks']) + ''.join(n['text'] for n in e.get('notes', [])) for e in front['essays']] + [b['text'] for b in front['cast']])))
    want = collections.Counter()
    for number, rows in pages[start:]:
        for row in rows: want.update(c for c in letters(''.join(c['text'] for c in row['chars'])) if not c.isdigit())
    for gone in changed: want.subtract('foot')
    if any(re.match(r'(about)?thisedition', letters(s['raw'])) for s in sections) and not any(re.match(r'(about)?thisedition', letters(e['title'])) for e in front['essays']): want.subtract(letters(next(s['raw'] for s in sections if re.match(r'(about)?thisedition', letters(s['raw'])))))
    for item in left_out: want.subtract(c for c in letters(item['text']) if not c.isdigit())
    if front['cast']: want.subtract('dramatispersonae')
    differ = {c: want[c] - have[c] for c in set(want) | set(have) if not c.isdigit() and want[c] != have[c]}
    if differ: problems.append('letters lost (+) or gained (-): %s' % differ)
    return front, {'pdf': os.path.basename(pdf_path), 'pagesRead': [pages[start][0], pages[-1][0]], 'bodySize': body, 'leftOut': left_out, 'footnoteMadeNote': changed, 'problems': problems}


def main(args):
    report = None
    if '--report' in args: at = args.index('--report'); report = args[at + 1]; del args[at:at + 2]
    if len(args) != 3: raise SystemExit(__doc__)
    front, told = read(args[0], args[1])
    json.dump(front, open(args[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if report: json.dump(told, open(report, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(os.path.basename(args[2]), 'pages', told['pagesRead'], 'cast', len(front['cast']), 'essays', len(front['essays']), 'words', sum(len(b.get('text', '').split()) for e in front['essays'] for b in e['blocks']), 'notes', sum(len(e.get('notes', [])) for e in front['essays']))
    for problem in told['problems']: print('   ', problem)


if __name__ == '__main__': main(sys.argv[1:])
