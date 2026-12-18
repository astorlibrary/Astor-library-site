// When a book was written, as a phrase that can stand in a line of facts.
// The records give this sometimes as a date and sometimes as a phrase with
// its own verb, and each needs a different way in.
function writtenPhrase(written) {
  const text = String(written || '').trim();
  if (!text) return '';
  // Already has its verb: "Drafted…", "Begun…", "Composed…", "Planned…".
  if (/^(Drafted|Begun|Composed|Researched|Planned|Dictated|Revised|Finished|Started)\b/.test(text)) return text;
  // "Early 1590s", "Mid-1890s, largely at Woking".
  if (/^(Early|Mid|Late)[ -]/.test(text)) return 'Written in the ' + text.charAt(0).toLowerCase() + text.slice(1);
  // "Out of a canoe journey…", "Between 1893 and 1936…", "In the 1720s", "About 1905–1923", "Mostly between…".
  if (/^(Out of|Between|In the|About|Mostly|Probably|Over|During|After|Before|From)\b/.test(text)) return 'Written ' + text.charAt(0).toLowerCase() + text.slice(1);
  // A date: "1843", "c. 1606", "1846–47".
  if (/^(c\. ?)?\d/.test(text)) return 'Written ' + text;
  // Anything else is a note in its own words ("The Yellow Wall-Paper in two days…").
  return 'Written: ' + text;
}

// The same, short enough for the line under a title: up to the first
// semicolon, and then, if still long, up to the last comma that keeps it
// under ninety characters.
function shortWrittenPhrase(written) {
  let phrase = writtenPhrase(written).split(';')[0].trim();
  if (phrase.length > 90) {
    const cut = phrase.slice(0, 90).lastIndexOf(',');
    if (cut > 20) phrase = phrase.slice(0, cut);
  }
  return phrase;
}

module.exports = { writtenPhrase, shortWrittenPhrase };
