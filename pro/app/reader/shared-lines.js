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
 * In a wide measure the next speaker's name and words start where the previous part ends.
 * If that cannot fit, the entire group uses the explicit compact treatment.
 * Never squeeze type, create a new source number, or push a speaker's name off the page.
 */
export function layoutSharedLines(root) {
  for (const group of root.querySelectorAll('.shared-verse')) {
    group.classList.remove('shared-compact');
    const rows = [...group.querySelectorAll('.shared-part')];
    for (const row of rows) row.style.removeProperty('--shared-start');
    let compact = group.clientWidth < 520;
    for (let index = 1; index < rows.length && !compact; index++) {
      const previous = textRects(rows[index - 1].querySelector('.words'));
      const words = rows[index].querySelector('.words');
      const speaker = rows[index].querySelector('.speaker');
      if (!previous.length || isWrapped(previous)) { compact = true; break; }
      const area = words.getBoundingClientRect(), offset = previous.at(-1).right - area.left;
      const name = speaker ? textRects(speaker).reduce((width, rect) => width + rect.width, 0) : 0;
      if (offset < 0 || offset > area.width - Math.max(24, name)) {
        compact = true; break;
      }
      rows[index].style.setProperty('--shared-start', `${offset}px`);
      if (isWrapped(textRects(words))) compact = true;
    }
    if (compact) {
      group.classList.add('shared-compact');
      for (const row of rows) row.style.removeProperty('--shared-start');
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
