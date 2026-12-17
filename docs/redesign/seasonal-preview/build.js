// Development only: every homepage seasonal variant on one page.
//
// The homepage shows one seasonal supplement at a time, chosen by date from
// scripts/home-calendar.json. This page prints all sixteen in calendar order
// (the nine collections and the seven features between them), each with the
// dates it runs, so they can be reviewed together in light and dark. It lives
// under docs/, which the build leaves out, so it is never published.
//
// Run from the repository root after the seasonal pages are generated, and
// after build-static if the titles should be set in italic as on the site:
//   node docs/redesign/seasonal-preview/build.js
// Then open docs/redesign/seasonal-preview/index.html in a browser. Pictures,
// covers and type load from the repository's own assets by relative path, so
// the page works straight from the file; its links point at the live paths
// and do nothing offline. On a running site, /?date=YYYY-MM-DD shows the
// homepage as it will be on any day.

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '../../..');
const up = '../../../';
const calendar = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'home-calendar.json'), 'utf8'));
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = md => { const [m, d] = md.split('-').map(Number); return d + ' ' + MONTHS[m - 1]; };
const when = theme => theme.when.map(w => {
  if (w.easter !== undefined) return 'Easter week (Palm Sunday to Easter Monday)';
  return w.from === w.to ? day(w.from) : day(w.from) + ' to ' + day(w.to);
}).join('; ');
const escape = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const sections = calendar.themes.map((theme, i) => {
  // The built fragments, where there are any, carry the build's italics.
  const built = path.join(root, 'dist', 'assets', 'home-heroes', theme.slug + '.json');
  const source = fs.existsSync(built) ? built : path.join(root, 'assets', 'home-heroes', theme.slug + '.json');
  const fragment = JSON.parse(fs.readFileSync(source, 'utf8')).html
    .replace(/(src|srcset)="\/assets\//g, '$1="' + up + 'assets/')
    .replace(/, \/assets\//g, ', ' + up + 'assets/')
    // One page holds sixteen of these, so each keeps its own heading id.
    .replace(/(id|aria-labelledby)="home-season-title"/g, '$1="home-season-title-' + theme.slug + '"');
  const kind = theme.season ? 'Collection: ' + theme.season : 'Calendar feature';
  const priority = theme.priority ? '; priority ' + theme.priority : '';
  return '<div class="preview-entry" id="' + theme.slug + '"><p class="preview-label"><span>' + (i + 1) + ' of ' + calendar.themes.length +
    '. ' + escape(theme.slug) + '</span><span>' + escape(when(theme)) + priority + '. ' + escape(kind) + '</span></p>' + fragment + '</div>';
}).join('\n');

const fonts = ['latin', 'latin-ext'].flatMap(range => ['', 'italic-'].map(style =>
  '@font-face{font-family:"EB Garamond";font-style:' + (style ? 'italic' : 'normal') + ';font-weight:400 800;font-display:swap;' +
  'src:url("' + up + 'assets/fonts/eb-garamond-' + style + range + '.woff2") format("woff2")}')).join('');

const html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Seasonal supplements: development preview</title>
<link rel="stylesheet" href="${up}assets/navigation.css">
<link rel="stylesheet" href="${up}assets/seasons.css">
<link rel="stylesheet" href="${up}assets/house.css">
<link rel="stylesheet" href="${up}assets/theme.css">
<style>
${fonts}
body { margin: 0; background: var(--h-paper); color: var(--h-ink); font-family: var(--h-serif); }
.preview-head { max-width: 1200px; margin: 0 auto; padding: 32px 40px 24px; }
.preview-head h1 { margin: 0 0 8px; font-size: 30px; font-weight: 400; }
.preview-head p { margin: 0 0 10px; max-width: 46em; font-size: 18px; line-height: 1.5; }
.preview-head nav { display: flex; flex-wrap: wrap; gap: 4px 16px; font-size: 16px; }
.preview-head button { font: inherit; font-size: 16px; padding: 4px 12px; border: 1px solid var(--h-rule-strong); background: none; color: inherit; cursor: pointer; }
.preview-label { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 20px; max-width: 1200px; margin: 0 auto; padding: 40px 40px 8px; font-size: 16px; color: var(--h-ink-muted); font-variant-caps: all-small-caps; letter-spacing: .06em; }
.home-season [data-home-occasion] { display: none; }
@media (max-width: 700px) { .preview-head, .preview-label { padding-left: 20px; padding-right: 20px; } }
</style>
</head>
<body>
<header class="preview-head">
<h1>Seasonal supplements</h1>
<p>All ${calendar.themes.length} homepage variants in calendar order: the nine collections and the seven features between them. Development preview only; this page is not part of the site.</p>
<p><button type="button" onclick="var h=document.documentElement;h.dataset.theme=h.dataset.theme==='dark'?'light':'dark'">Light / dark</button></p>
<nav aria-label="Variants">${calendar.themes.map(t => '<a href="#' + t.slug + '">' + escape(t.slug) + '</a>').join('')}</nav>
</header>
${sections}
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('Wrote the preview of ' + calendar.themes.length + ' seasonal supplements to docs/redesign/seasonal-preview/index.html');
