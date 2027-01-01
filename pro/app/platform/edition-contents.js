import { node, button, link, readerHref } from './ui.js';
import { contentsLines } from './section-label.js';

// Longer than any book here (the Sonnets have 154): a book's contents are one list.
export const EDITION_CONTENTS_PAGE_SIZE = 200;
const text = value => typeof value === 'string' ? value : '';
const normalise = value => text(value).normalize('NFKD').replace(/\p{M}/gu, '').replace(/['‘’ʼ]/g, '').replace(/\s+/gu, ' ').trim().toLocaleLowerCase('en');
const compact = value => text(value).toLocaleLowerCase('en').replace(/[^\p{L}\p{N}]/gu, '');

/** Show a source title when it adds to the section label, in either contents view. */
export function contentsSubtitle(entry) {
  const title = entry.section.title;
  if (!title) return '';
  const normalized = value => String(value || '').normalize('NFKC').toLocaleLowerCase('en').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const label = normalized(entry.label), subtitle = normalized(title);
  if (subtitle && ` ${label} `.includes(` ${subtitle} `)) return '';
  // The reference is already on the first line. Keep only the exact source
  // title after its explicit separator, without changing the edition itself.
  if (entry.label && title.toLocaleLowerCase('en').startsWith(entry.label.toLocaleLowerCase('en'))) {
    const remainder = title.slice(entry.label.length);
    const heading = remainder.match(/^\s*[·:–—-]\s+(.+)$/u);
    if (heading) return heading[1];
  }
  return title;
}

/** Include a range only when the contents view shows part of its matching set. */
export function contentsCount(view) {
  if (!view.total) return 'No matching sections';
  const noun = view.total === 1 ? 'section' : 'sections';
  return view.from === 1 && view.to === view.total ? `${view.total} ${noun}` : `${view.from}–${view.to} of ${view.total} ${noun}`;
}

/** Preserve consecutive source groups, including separate runs of the same label. */
export function createEditionContentsIndex(sections) {
  const groups = [], entries = [];
  let group;
  for (const [index, section] of (Array.isArray(sections) ? sections : []).entries()) {
    const part = text(section.part), label = text(section.label) || text(section.title);
    if (!group || group.part !== part) {
      group = { key: `group-${index + 1}`, part, start: index, end: index, entries: [] };
      groups.push(group);
    }
    const entry = {
      section, index, groupKey: group.key, label,
      ariaLabel: part && !compact(label).startsWith(compact(part)) ? `${part} · ${label}` : label,
      searchText: normalise([label, text(section.title), part].join(' ')),
    };
    group.end = index + 1;
    group.entries.push(entry); entries.push(entry);
  }
  // A source label may legitimately recur in the same part. Keep that label
  // intact and distinguish its link by the stable position in the whole work.
  const labelCounts = new Map();
  for (const entry of entries) labelCounts.set(entry.ariaLabel, (labelCounts.get(entry.ariaLabel) || 0) + 1);
  for (const entry of entries) entry.destinationLabel = labelCounts.get(entry.ariaLabel) > 1
    ? `${entry.ariaLabel} · section ${entry.index + 1} of ${entries.length}` : entry.ariaLabel;
  return { groups, entries };
}

/** URL-facing state is bounded independently of how many sections currently match. */
export function normaliseEditionContentsState(value, index) {
  return {
    query: text(value?.query).slice(0, 200),
    group: index.groups.some(group => group.key === value?.group) ? value.group : 'all',
    page: Number.isInteger(value?.page) ? Math.max(0, Math.min(value.page, 10000)) : 0,
  };
}

/** A complete ordered query; paging never changes source identity or group boundaries. */
export function queryEditionContents(index, value = {}) {
  const state = normaliseEditionContentsState(value, index), needle = normalise(state.query);
  const matches = index.entries.filter(entry =>
    (state.group === 'all' || entry.groupKey === state.group) && (!needle || entry.searchText.includes(needle))
  );
  const total = matches.length, pageCount = Math.ceil(total / EDITION_CONTENTS_PAGE_SIZE);
  state.page = Math.min(state.page, Math.max(0, pageCount - 1));
  const offset = state.page * EDITION_CONTENTS_PAGE_SIZE;
  const entries = matches.slice(offset, offset + EDITION_CONTENTS_PAGE_SIZE), groups = [];
  for (const entry of entries) {
    let group = groups.at(-1);
    if (!group || group.key !== entry.groupKey) {
      const source = index.groups.find(group => group.key === entry.groupKey);
      group = { key: source.key, part: source.part, start: source.start, end: source.end, entries: [] };
      groups.push(group);
    }
    group.entries.push(entry);
  }
  return { state, entries, groups, total, offset, pageCount, from: total ? offset + 1 : 0, to: offset + entries.length };
}

/** A reusable contents view. It reads catalogue sections only, never personal records. */
export function mountEditionContents(root, book, { initialState, onStateChange } = {}) {
  const index = createEditionContentsIndex(book.sections);
  let state = initialState, destroyed = false;
  const wrapper = node('div', 'edition-contents-browser');
  const controls = node('div', 'edition-contents-controls');
  const searchLabel = node('label', 'edition-contents-search');
  const search = node('input'); search.type = 'search'; search.maxLength = 200; search.autocomplete = 'off';
  search.placeholder = 'Find in the contents'; search.setAttribute('aria-label', 'Find in the contents');
  searchLabel.append(search); controls.append(searchLabel);
  const groupLabel = node('label', 'edition-contents-part');
  const groupField = node('select'); groupField.setAttribute('aria-label', 'Part of the book');
  const all = node('option', '', 'All parts'); all.value = 'all'; groupField.append(all);
  for (const group of index.groups) {
    const option = node('option', '', group.part || 'Outside the parts');
    option.value = group.key; groupField.append(option);
  }
  groupLabel.hidden = index.groups.length < 2;
  groupLabel.append(groupField); controls.append(groupLabel);
  const count = node('p', 'edition-contents-count'); count.setAttribute('role', 'status'); count.setAttribute('aria-atomic', 'true');
  const results = node('div', 'edition-contents-results');
  const paging = node('nav', 'edition-contents-paging'); paging.setAttribute('aria-label', 'Contents pages');
  const previous = button('Previous sections', () => change({ page: state.page - 1 }), 'outline-button');
  const next = button('Next sections', () => change({ page: state.page + 1 }), 'outline-button');
  const pageLabel = node('span', 'edition-contents-page');
  paging.append(previous, pageLabel, next);
  wrapper.append(controls, count, results, paging); root.replaceChildren(wrapper);

  function draw() {
    if (destroyed) return;
    const focusedPager = document.activeElement === previous ? previous : document.activeElement === next ? next : null;
    const view = queryEditionContents(index, state); state = view.state;
    // Controls keep their identity and native editing/focus state between queries.
    if (search.value !== state.query) search.value = state.query;
    groupField.value = state.group;
    // Said only when part of the list is showing; otherwise the list speaks for itself.
    count.textContent = contentsCount(view); count.classList.toggle('sr-only', !state.query && view.pageCount <= 1);
    results.replaceChildren();
    for (const group of view.groups) {
      const element = node('div', 'edition-contents-group'); element.dataset.contentsGroup = group.key;
      if (group.part) {
        const heading = node('h3', 'edition-contents-group-title', group.part); heading.id = `contents-part-${group.start + 1}`;
        element.append(heading);
      }
      const list = node('ol', 'edition-contents');
      if (group.part) list.setAttribute('aria-label', group.part);
      const lines = contentsLines(group.entries, group.part);
      for (const [place, entry] of group.entries.entries()) {
        const item = node('li'), target = link('', readerHref(book, entry.section.id));
        target.setAttribute('aria-label', entry.destinationLabel); target.append(node('span', '', lines[place].title));
        const subtitle = lines[place].detail ?? contentsSubtitle(entry);
        if (subtitle) {
          const title = node('small', 'edition-contents-section-title', subtitle);
          title.id = `edition-contents-title-${entry.index + 1}`;
          target.setAttribute('aria-describedby', title.id); target.append(title);
        }
        item.append(target); list.append(item);
      }
      element.append(list); results.append(element);
    }
    if (!view.total) {
      const empty = node('div', 'edition-contents-empty');
      empty.append(node('p', '', index.entries.length ? 'Try another word, or show the whole of the contents.' : 'This book has no contents to show.'));
      if (state.query || state.group !== 'all') empty.append(button('Show all the contents', () => {
        change({ query: '', group: 'all', page: 0 }); search.focus({ preventScroll: true });
      }, 'al-button is-quiet'));
      results.append(empty);
    }
    paging.hidden = view.pageCount <= 1;
    previous.disabled = state.page === 0; next.disabled = state.page + 1 >= view.pageCount;
    pageLabel.textContent = view.pageCount ? `Page ${state.page + 1} of ${view.pageCount}` : '';
    if (focusedPager && (focusedPager.disabled || paging.hidden)) {
      const available = !paging.hidden && (!previous.disabled ? previous : !next.disabled ? next : null);
      if (available) available.focus({ preventScroll: true });
      else { count.tabIndex = -1; count.focus({ preventScroll: true }); }
    }
  }
  function notify() { if (!destroyed) onStateChange?.({ ...state }); }
  function change(patch) { if (destroyed) return; state = { ...state, ...patch }; draw(); notify(); }
  const input = () => change({ query: search.value, page: 0 });
  const chooseGroup = () => change({ group: groupField.value, page: 0 });
  search.addEventListener('input', input); groupField.addEventListener('change', chooseGroup);
  draw();
  return {
    getState() { return { ...state }; },
    setState(value, { notify: shouldNotify = false } = {}) { if (destroyed) return; state = value; draw(); if (shouldNotify) notify(); },
    destroy() { destroyed = true; search.removeEventListener('input', input); groupField.removeEventListener('change', chooseGroup); },
  };
}
