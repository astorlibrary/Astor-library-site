// The close readings in the current design.
//
// Each opens on a band in the colour of its book's cover (as the book's own
// page does), with the line or phrase as its title, what the reading argues,
// and the cover. The passage follows as a page of type with its notes beside
// it; then the discussion, the question to take away, the classroom prompts
// and the ways on. The markup site.js and the checks rely on (.passage-spread,
// data-passage-mark, data-passage-note, .passage-question, .passage-context)
// is kept as it is; only the opening is rebuilt.

const { plateAttributes } = require('./book-page');

const slugOf = href => (String(href).match(/^\/books\/([^/]+)\//) || [])[1] || '';

function usePassageDesign(html, href) {
  if (!/^\/passage-room\/[^/]+\/$/.test(href)) return html;
  const open = html.match(/<main\b[^>]*\bclass="[^"]*\bpassage-reading-page\b[^"]*"[^>]*>/);
  if (!open || /data-design=/.test(open[0])) return html;
  const start = open.index + open[0].length;
  const end = html.indexOf('</main>', start);
  if (end < 0) return html;
  let main = html.slice(start, end);

  const hero = main.match(/<section class="passage-reading-hero">([\s\S]*?)<\/section>/);
  if (!hero) return html;
  let crumbs = '';
  main = main.replace(/^\s*<nav class="book-breadcrumb"[\s\S]*?<\/nav>\s*/, whole => { crumbs = whole.trim(); return ''; });

  const title = (hero[1].match(/<h1>([\s\S]*?)<\/h1>/) || [])[1] || '';
  const deck = (hero[1].match(/<p class="deck">([\s\S]*?)<\/p>/) || [])[1] || '';
  const aside = (hero[1].match(/<aside>([\s\S]*?)<\/aside>/) || [])[1] || '';
  const cover = (aside.match(/<a class="passage-hero-cover"[\s\S]*?<\/a>/) || [])[0] || '';
  const author = (aside.match(/<span>([\s\S]*?)<\/span>/) || [])[1] || '';
  const place = (aside.match(/<b>([\s\S]*?)<\/b>/) || [])[1] || '';
  const note = (aside.match(/<p>([\s\S]*?)<\/p>/) || [])[1] || '';

  // The book: the cover's link, or the breadcrumb's middle step.
  const bookHref = (cover.match(/href="([^"]+)"/) || [])[1] || (crumbs.match(/<a href="(\/books\/[^"]+)">/) || [])[1] || '';
  const bookTitle = (crumbs.match(new RegExp('<a href="' + bookHref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '">([\\s\\S]*?)</a>')) || [])[1] || '';
  const plate = slugOf(bookHref) ? plateAttributes(slugOf(bookHref)) : '';

  const kicker = 'Close reading' + (bookTitle && bookHref ? ' · <a href="' + bookHref + '"><em>' + bookTitle + '</em></a>' : '');
  const facts = [author, place].filter(Boolean).join(' · ');
  const band = '<header class="al-passage-band' + (plate ? ' has-cover' : '') + '"' + plate + '>' +
    '<div class="al-wrap al-passage-band-grid"><div class="al-passage-band-text">' + crumbs +
    '<p class="al-passage-kicker">' + kicker + '</p>' +
    '<h1>' + title + '</h1>' +
    (deck ? '<p class="al-passage-deck">' + deck + '</p>' : '') +
    (facts ? '<p class="al-passage-facts">' + facts + '</p>' : '') +
    '</div>' + (cover ? '<figure class="al-passage-cover">' + cover + '</figure>' : '') + '</div></header>';
  main = main.replace(hero[0], band);
  // Which text the passage follows, and how to read it, said once at the
  // head of it.
  let instructions = '';
  main = main.replace(/\s*<section class="passage-instructions">([\s\S]*?)<\/section>/, (whole, inner) => {
    instructions = inner.replace(/<p>/g, '<p class="al-passage-instructions">');
    return '';
  });
  const head = (note ? '<p class="al-passage-textnote">' + note + '</p>' : '') + instructions;
  if (head) main = main.replace(/(<div class="passage-paper[^"]*">)/, (whole, paper) => paper + head);

  const newOpen = open[0].replace(/\bclass="([^"]*)"/, (whole, value) => 'class="' + value + ' al-passage"').replace(/>$/, ' data-design="library">');
  return html.slice(0, open.index) + newOpen + main + html.slice(end);
}

module.exports = { usePassageDesign };
