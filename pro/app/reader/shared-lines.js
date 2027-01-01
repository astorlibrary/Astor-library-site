/** Text rectangles only: nested annotation links must not be counted twice. */
function textRects(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const rects = [];
  while (walker.nextNode()) {
    const range = document.createRange();
    range.selectNodeContents(walker.currentNode);
    rects.push(...range.getClientRects());
  }
  return rects.filter(rect => rect.width > 0);
}

function isWrapped(rects) {
  return rects.length && Math.max(...rects.map(rect => rect.top)) - Math.min(...rects.map(rect => rect.top)) > 2;
}

/**
 * In a wide measure the next speaker's words start where the previous part ends.
 * Only the words move: a speaker's name stays at the left, as it does in every speech.
 * Words with no room left there go as far across as they can on one row, and words longer
 * than the measure hang from a small indent. A narrow measure uses the compact treatment.
 * Never squeeze type or create a new source number.
 */
export function layoutSharedLines(root) {
  for (const group of root.querySelectorAll('.shared-verse')) {
    group.classList.remove('shared-compact');
    const parts = [...group.querySelectorAll('.shared-part .words')];
    for (const words of parts) words.style.removeProperty('--shared-start');
    if (group.clientWidth < 520) { group.classList.add('shared-compact'); continue; }
    for (const [index, words] of parts.entries()) {
      const previous = index ? textRects(parts[index - 1]) : [];
      if (!previous.length) continue;
      const area = words.getBoundingClientRect(), own = textRects(words);
      const end = previous.at(-1).right - area.left;
      const length = own.length ? Math.max(...own.map(rect => rect.right)) - area.left : 0;
      const room = isWrapped(own) ? 0 : area.width - length - 1;
      const start = end <= room ? end : Math.max(room, 1.4 * parseFloat(getComputedStyle(words).fontSize));
      words.style.setProperty('--shared-start', `${start}px`);
    }
  }
}

/** Re-measure on font loading, container resizing and explicit size changes. */
export function observeSharedLines(root) {
  let frame;
  let width;
  let destroyed = false;
  const refresh = () => {
    if (destroyed) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => layoutSharedLines(root));
  };
  const observer = new ResizeObserver(entries => {
    const nextWidth = entries[0].contentRect.width;
    if (nextWidth !== width) { width = nextWidth; refresh(); }
  });
  observer.observe(root);
  document.fonts.ready.then(refresh);
  return { refresh, destroy() { destroyed = true; observer.disconnect(); cancelAnimationFrame(frame); } };
}
