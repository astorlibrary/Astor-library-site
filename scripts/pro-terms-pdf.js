// The membership terms as a PDF, made from pro/terms/ at each build. It goes
// with the welcome letter, so that a member keeps a copy that cannot change
// (docs/ASTOR-PRO.md). The Worker reads it from /pro/terms/terms.pdf.
const fs = require('fs');
const path = require('path');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');

const entities = { nbsp: ' ', lt: '<', gt: '>', quot: '"', amp: '&' };
const plain = html => html.replace(/<[^>]+>/g, '').replace(/&(nbsp|lt|gt|quot|amp);/g, (_, name) => entities[name]).replace(/\s+/g, ' ').trim();

/** The headings and paragraphs of the terms page, in order. */
function termsParts(html) {
  const main = /<main[^>]*>([\s\S]*?)<\/main>/.exec(html)[1].replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(<span data-pro-seller>)[^<]*/, '$1The legal name and postal address for Astor Library are printed at astorlibrary.com/pro/terms/.');
  return [...main.matchAll(/<(h1|h2|p)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(([, tag, text]) => ({ tag, text: plain(text) }));
}

async function termsPdf(html, mark) {
  const pdf = await PDFDocument.create();
  const serif = await pdf.embedFont(StandardFonts.TimesRoman), bold = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const logo = await pdf.embedPng(mark);
  const ink = rgb(0.118, 0.161, 0.149), width = 595.28, height = 841.89, left = 68, foot = 64;
  pdf.setTitle('Astor Pro membership terms'); pdf.setAuthor('Astor Library'); pdf.setLanguage('en-GB');
  const dated = new Date(/bought from (\d{1,2} \w+ \d{4})/.exec(html)[1] + ' UTC'); pdf.setCreationDate(dated); pdf.setModificationDate(dated);
  let page = pdf.addPage([width, height]);
  const tall = 70, wide = tall * logo.width / logo.height;
  page.drawImage(logo, { x: (width - wide) / 2, y: height - 44 - tall, width: wide, height: tall });
  let y = height - 44 - tall - 26;
  const styles = { h1: { font: serif, size: 22, line: 28, before: 0, after: 6 }, h2: { font: bold, size: 12, line: 16, before: 8, after: 1 }, p: { font: serif, size: 11, line: 14.5, before: 0, after: 5 } };
  for (const { tag, text } of termsParts(html)) {
    const { font, size, line, before, after } = styles[tag], lines = [''];
    for (const word of text.split(' ')) {
      const longer = lines.at(-1) ? lines.at(-1) + ' ' + word : word;
      if (font.widthOfTextAtSize(longer, size) > width - 2 * left) lines.push(word); else lines[lines.length - 1] = longer;
    }
    y -= before;
    // A heading stays with the start of what follows it.
    if (y - lines.length * line < foot + (tag === 'h2' ? 40 : 0) && (tag === 'h2' || lines.length < 4)) { page = pdf.addPage([width, height]); y = height - 72; }
    for (const words of lines) {
      if (y - line < foot) { page = pdf.addPage([width, height]); y = height - 72; }
      y -= line;
      page.drawText(words, { x: left, y, size, font, color: ink });
    }
    y -= after;
  }
  const pages = pdf.getPages();
  pages.forEach((sheet, index) => {
    const label = `${index + 1} of ${pages.length}`;
    sheet.drawText(label, { x: (width - serif.widthOfTextAtSize(label, 10)) / 2, y: 40, size: 10, font: serif, color: ink });
  });
  return pdf.save();
}

/** Writes dist/pro/terms/terms.pdf from the page just built. */
async function writeTermsPdf(outDir) {
  const html = fs.readFileSync(path.join(outDir, 'pro', 'terms', 'index.html'), 'utf8');
  const bytes = await termsPdf(html, fs.readFileSync(path.join(__dirname, '..', 'assets', 'astor-device.png')));
  fs.writeFileSync(path.join(outDir, 'pro', 'terms', 'terms.pdf'), bytes);
}

module.exports = { termsParts, termsPdf, writeTermsPdf };
