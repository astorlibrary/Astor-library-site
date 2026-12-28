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
 * If that cannot fit, the entire group uses the explicit compact treatment.
 * Never squeeze type, create a new source number, or overlap a speaker label.
 */
export function layoutSharedLines(root) {
  for (const group of root.querySelectorAll('.shared-verse')) {
    group.classList.remove('shared-compact');
    const rows = [...group.querySelectorAll('.shared-part')];
    for (const row of rows) row.querySelector('.words').style.removeProperty('margin-inline-start');
    let compact = group.clientWidth < 520;
    for (let index = 1; index < rows.length && !compact; index++) {
      const previous = textRects(rows[index - 1].querySelector('.words'));
      const line = rows[index].querySelector('.line-text');
      const words = rows[index].querySelector('.words');
      const speaker = line.querySelector('.speaker');
      if (!previous.length || isWrapped(previous)) { compact = true; break; }
      const offset = previous.at(-1).right - line.getBoundingClientRect().left;
      if (offset < (speaker?.getBoundingClientRect().width || 0) + 8 || offset > line.clientWidth - 24) {
        compact = true; break;
      }
      words.style.marginInlineStart = `${offset}px`;
      if (isWrapped(textRects(words))) compact = true;
    }
    if (compact) {
      group.classList.add('shared-compact');
      for (const row of rows) row.querySelector('.words').style.removeProperty('margin-inline-start');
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
