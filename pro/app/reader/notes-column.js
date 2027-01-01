/**
 * The notes beside the text. As the text is scrolled the column moves with it, so
 * that the notes in view are the ones for the passage in view. A reader who has
 * scrolled the column alone finds it drifts back as they read on.
 */
export function createNotesColumn({ panel, list, text }) {
  let pairs = [], set = null, drift = 0, frame = 0;
  const shown = () => panel.getClientRects().length > 0;
  const limit = value => Math.max(0, Math.min(panel.scrollHeight - panel.clientHeight, value));
  const top = element => element.getBoundingClientRect().top;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.readingReduceMotion === 'true';

  /** Read again which phrase belongs to which note, after the text has been set. */
  function refresh() {
    const entries = new Map([...list.children].map(entry => [entry.dataset.entry, entry])), seen = new Set();
    let last = -1;
    pairs = [];
    const order = [...list.children];
    for (const anchor of text.querySelectorAll('.annotation-anchor')) for (const id of anchor.dataset.notes.split(' ')) {
      const entry = entries.get(id), at = order.indexOf(entry);
      if (!entry || seen.has(id)) continue;
      seen.add(id);
      if (at > last) { pairs.push({ anchor, entry }); last = at; }
    }
    panel.scrollTop = 0; set = 0; drift = 0; follow();
  }
  function place() {
    frame = 0;
    if (!pairs.length || !shown()) return;
    const area = panel.getBoundingClientRect(), line = area.top + Math.min(area.height * .3, 240);
    let low = 0, high = pairs.length;
    while (low < high) { const middle = low + high >> 1; if (top(pairs[middle].anchor) <= line) low = middle + 1; else high = middle; }
    const before = pairs[low - 1], after = pairs[low], bounds = before && after ? null : text.getBoundingClientRect();
    const from = before ? top(before.anchor) : bounds.top, to = after ? top(after.anchor) : bounds.bottom;
    const start = before ? before.entry.offsetTop : 0, end = after ? after.entry.offsetTop : panel.scrollHeight;
    const along = to > from ? Math.max(0, Math.min(1, (line - from) / (to - from))) : 0;
    if (set !== null && Math.abs(panel.scrollTop - set) > 1.5) drift += panel.scrollTop - set;
    drift = Math.abs(drift) < 1 ? 0 : drift * .9;
    // Nothing has gone by at the head of the section, so the first note is still first.
    const gone = Math.max(0, Math.min(1, (area.top - top(text)) / (line - area.top)));
    panel.scrollTop = limit(gone * (start + along * (end - start) - (line - area.top)) + drift);
    set = panel.scrollTop;
  }
  function follow() { frame ||= requestAnimationFrame(place); }
  /** Bring one note level with its phrase, or as near as the column allows. */
  function show(id) {
    const entry = [...list.children].find(item => item.dataset.entry === id);
    if (!entry || !shown()) return;
    const anchor = pairs.find(pair => pair.entry === entry)?.anchor, area = panel.getBoundingClientRect();
    const beside = anchor ? top(anchor) - area.top - 14 : 0, room = Math.max(0, Math.min(area.height, innerHeight - area.top) - entry.offsetHeight - 12);
    panel.scrollTo({ top: limit(entry.offsetTop - Math.max(0, Math.min(room, beside))), behavior: calm() ? 'instant' : 'smooth' });
  }
  addEventListener('scroll', follow, { passive: true });
  addEventListener('resize', follow, { passive: true });
  return { refresh, follow, show };
}
