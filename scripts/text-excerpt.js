// A catalogue sentence must not stop at personal initials or common titles.
function isAbbreviation(prefix) {
  const token = prefix.replace(/<[^>]*>/g, '').match(/([\p{L}]+)$/u)?.[1] || '';
  return /^[A-Z]$/.test(token) || /^(?:Mr|Mrs|Ms|Dr|Prof|Rev|St|Jr|Sr|c|e|g|i)$/i.test(token);
}

// A sentence may end with a closing quotation mark, but not while a quotation
// is still open: “I am a sick man.... I am a spiteful man.” is one sentence.
const sentenceEnd = /[.!?]”?(?=\s|$)/g;
function insideQuotation(text) {
  return (text.match(/“/g) || []).length > (text.match(/”/g) || []).length;
}

function firstSentence(value) {
  for (const match of value.matchAll(sentenceEnd)) {
    const end = match.index + match[0].length;
    if (match[0] === '.' && isAbbreviation(value.slice(0, match.index))) continue;
    if (insideQuotation(value.slice(0, end))) continue;
    return value.slice(0, end);
  }
  return value;
}

function sentences(value) {
  const found = [];
  let start = 0;
  for (const match of value.matchAll(sentenceEnd)) {
    const end = match.index + match[0].length;
    if (match[0] === '.' && isAbbreviation(value.slice(start, match.index))) continue;
    if (insideQuotation(value.slice(start, end))) continue;
    found.push(value.slice(start, end).trim());
    start = end;
  }
  const rest = value.slice(start).trim();
  if (rest) found.push(rest);
  return found;
}

// A search description is made of whole sentences: long enough to say what the
// page is, and short enough that a results page does not cut it off mid-sentence.
// A one-sentence description may borrow the next sentence of the page's own deck.
function searchDescription(value, deck = '', min = 90, max = 160) {
  const text = value.length < min && deck.length > value.length && deck.startsWith(value) ? deck : value;
  const parts = sentences(text);
  let result = parts[0] || text;
  for (const part of parts.slice(1)) {
    const next = result + ' ' + part;
    if (result.length >= min && next.length > max) break;
    result = next;
  }
  return result;
}

// A card prints the opening of the book's description, in whole sentences; the
// rest is on the book's own page. The first sentence is always whole, and the
// next are added while together they stay about four lines long.
function openingSentences(html, most = 150) {
  const [first = '', ...rest] = sentences(String(html).trim());
  const length = value => value.replace(/<[^>]+>/g, '').replace(/&[#\w]+;/g, 'x').length;
  let text = first;
  for (const next of rest) {
    if (length(text + ' ' + next) > most) break;
    text += ' ' + next;
  }
  return text;
}

// A run of short details, "Tragedy · Written c. 1599–1601 · First printed
// 1603". With three or more, the last carries the dot before it, so that on a
// phone it can start a line of its own and no line ends on a dot.
function detailRun(items, dot) {
  if (items.length < 3) return items.join(dot);
  return items.slice(0, -1).join(dot) + '<span class="run-last"><span class="run-dot">' + dot + '</span>' + items[items.length - 1] + '</span>';
}

module.exports = { firstSentence, sentences, openingSentences, searchDescription, detailRun };
