/** A visible section reference; source strings and saved locations stay untouched. */
export function sectionLabel(section) {
  const label = typeof section?.label === 'string' && section.label ? section.label : typeof section?.title === 'string' ? section.title : '';
  const part = typeof section?.part === 'string' ? section.part : '';
  if (!part || !label) return label || part;
  const words = value => value.normalize('NFKC').toLocaleLowerCase('en').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const prefix = words(part), heading = words(label);
  return prefix && (heading === prefix || heading.startsWith(`${prefix} `)) ? label : `${part} · ${label}`;
}

const ROMAN = /^(?=[IVXLCDM])M{0,3}(?:CM|CD|D?C{0,3})(?:XC|XL|L?X{0,3})(?:IX|IV|V?I{0,3})$/;
const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'from', 'in', 'into', 'nor', 'of', 'on', 'or', 'the', 'to', 'upon', 'with']);
const LEADING = /^(ACT|SCENE|PART|BOOK|VOLUME|CHAPTER|STAVE|CANTO)(?=\s+[IVXLC\d]+\b)/;

function titleCase(words) {
  let first = true;
  return words.replace(/[\p{L}\p{N}][\p{L}\p{N}\p{M}’']*(?:-[\p{L}][\p{L}\p{M}’']*)*[.:]?/gu, word => {
    const start = first, bare = word.replace(/[.:]$/, '');
    first = /:$/.test(word) || start && /^[\dIVXLC]+\.$/.test(word);
    if (/^\p{L}\.$/u.test(word) || ROMAN.test(bare)) return word;
    const lower = word.toLowerCase();
    if (!start && SMALL.has(bare.toLowerCase())) return lower;
    if (lower.startsWith('al-')) return `al-${lower.slice(3, 4).toUpperCase()}${lower.slice(4)}`;
    return lower[0].toUpperCase() + lower.slice(1);
  });
}

/**
 * A heading an edition prints in capitals, as the library sets it: ACT II as
 * Act II, THE ASH-TREE as The Ash-tree. Anything else is left as it is. The
 * length never changes, so a place in the heading is still the same place.
 */
export function headingCase(text) {
  if (typeof text !== 'string') return '';
  const result = text.split(/(\s+[·—–]\s+)/).map(piece => {
    const letters = piece.replace(/[^\p{L}]/gu, '');
    return letters.length > 1 && letters === letters.toUpperCase() && letters !== letters.toLowerCase() && !ROMAN.test(letters)
      ? titleCase(piece) : piece.replace(LEADING, word => word[0] + word.slice(1).toLowerCase());
  }).join('');
  return result.length === text.length ? result : text;
}

/** Set a section's label, part and title that way once, when a book is loaded. */
export function setHeadings(sections) {
  for (const section of sections || []) {
    if (section.label) section.label = headingCase(section.label);
    if (section.part) section.part = headingCase(section.part);
    if (section.title && !section.titleUnit) section.title = headingCase(section.title);
  }
  return sections;
}

/** Act II, Scene I as Scene I, for a list that already stands under Act II. */
export function labelWithinPart(label, part) {
  if (!part || label.length <= part.length || label.slice(0, part.length).toLowerCase() !== part.toLowerCase()) return label;
  return label.slice(part.length).match(/^\s*[,·:–—-]\s*(\S.*)$/u)?.[1] || label;
}

const NUMBERED_PART = /^(Act|Part|Book|Volume|Chapter)\s+([IVXLC]+|\d+|One|Two|Three|Four|Five|Six)$/i;
const PLAIN_PART = /^(the (novel|play|text|poems?|story)|reading text)$/i;

/**
 * How a section is headed on its own page. A numbered part leads the title: Act I,
 * Scene III. A part with a name of its own stands above it, once.
 */
export function sectionHeading(section) {
  const title = headingCase(section?.title || ''), part = headingCase(section?.part || '').trim();
  if (!part || PLAIN_PART.test(part) || title.toLowerCase().startsWith(part.toLowerCase())) return { lead: '', above: '' };
  if (NUMBERED_PART.test(part)) return { lead: part, above: '' };
  const names = part.split(/\s+·\s+/), last = names.at(-1).toLowerCase() === title.toLowerCase();
  return { lead: '', above: (last ? names.slice(0, -1) : names).join(' · ') };
}

/**
 * The lines of a list of contents. Where neighbours share the opening of their
 * labels, as each narrator's chapters do in The Woman in White, it is said once,
 * under the first of them, and the rest go by their own names.
 */
export function contentsLines(entries, part = '') {
  const names = entries.map(entry => {
    const label = labelWithinPart(entry.label, part), at = label.lastIndexOf(' · ');
    return at > 0 ? { label, lead: label.slice(0, at), own: label.slice(at + 3) } : { label, lead: '', own: label };
  });
  return names.map((name, index) => {
    const before = names[index - 1]?.lead === name.lead, after = names[index + 1]?.lead === name.lead;
    return name.lead && (before || after) ? { title: name.own, detail: before ? '' : name.lead } : { title: name.label, detail: null };
  });
}
