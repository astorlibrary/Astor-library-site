/** Contents filters preserve the edition address and unrelated URL state. */
const fields = ['contentsQ', 'contentsGroup', 'contentsPage'];
const text = value => typeof value === 'string' ? value.slice(0, 200) : '';
const page = value => /^(?:0|[1-9]\d*)$/.test(String(value ?? '')) ? Math.min(10000, Number(value)) : 0;

export function readEditionContentsLocation(value) {
  const url = new URL(value, 'https://astor.invalid/');
  return { query: text(url.searchParams.get(fields[0])), group: text(url.searchParams.get(fields[1])) || 'all', page: page(url.searchParams.get(fields[2])) };
}

export function writeEditionContentsLocation(value, state = {}) {
  const url = new URL(value, 'https://astor.invalid/');
  for (const name of fields) url.searchParams.delete(name);
  const query = text(state.query), group = text(state.group), position = page(state.page);
  if (query) url.searchParams.set(fields[0], query);
  if (group && group !== 'all') url.searchParams.set(fields[1], group);
  if (position) url.searchParams.set(fields[2], String(position));
  return url.href;
}
