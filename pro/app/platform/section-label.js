/** A visible section reference; source strings and saved locations stay untouched. */
export function sectionLabel(section) {
  const label = typeof section?.label === 'string' && section.label ? section.label : typeof section?.title === 'string' ? section.title : '';
  const part = typeof section?.part === 'string' ? section.part : '';
  if (!part || !label) return label || part;
  const words = value => value.normalize('NFKC').toLocaleLowerCase('en').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const prefix = words(part), heading = words(label);
  return prefix && (heading === prefix || heading.startsWith(`${prefix} `)) ? label : `${part} · ${label}`;
}
