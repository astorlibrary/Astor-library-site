import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const read = file => fs.readFileSync(file, 'utf8');

test('every decorative plate has a documented source, a built image and a page', () => {
  const sources = read('docs/frontispieces.md');
  const sheets = ['library', 'library-app'].map(name => read('dist/assets/' + name + '.css')).join('\n');
  const images = new Set([...sheets.matchAll(/url\("\/assets\/plates\/([a-z-]+\.webp)"\)/g)].map(m => m[1]));
  assert.ok(images.size > 0);
  assert.deepEqual([...images].sort(), fs.readdirSync('assets/plates').filter(f => f.endsWith('.webp')).sort());
  for (const file of images) {
    const original = fs.readFileSync(path.join('assets/plates', file));
    const built = fs.readFileSync(path.join('dist/assets/plates', file));
    assert.ok(built.equals(original), file);
    assert.equal(built.toString('ascii', 8, 12), 'WEBP', file);
    const record = sources.split(/^## /m).find(section => section.split('\n')[0].includes(file));
    assert.ok(record && /https:\/\//.test(record), file);
  }
  for (const dir of fs.readdirSync('dist', {recursive: true}).filter(f => f.endsWith('index.html'))) {
    const html = read(path.join('dist', dir));
    const key = html.match(/<main [^>]*data-frontispiece="([^"]+)"/)?.[1];
    if (!key) continue;
    assert.ok(images.has(key + '.webp'), dir);
    assert.ok(sheets.includes('[data-frontispiece="' + key + '"]'), dir);
    // Plates replace only an ornamental repeat of jackets, never a linked book.
    const covers = html.match(/<div class="al-hub-covers" aria-hidden="true">([\s\S]*?)<\/div>/)?.[1];
    if (covers) {
      assert.doesNotMatch(covers, /<(?:a|button)\b/);
      assert.equal(covers.replace(/<[^>]+>/g, '').trim(), '');
      for (const [, src] of covers.matchAll(/<img [^>]*\bsrc="([^"]+)"/g)) {
        assert.ok(html.split(covers).at(-1).includes(src), dir + ' ' + src);
      }
    }
  }
});

test('the browser gets a fresh version of study and membership styles on change', () => {
  for (const [file, routes] of [['study-design', ['guides', 'guides/macbeth', 'passage-room', 'today', 'explore', 'play']], ['pro', ['pro', 'pro/terms']]]) {
    const url = '/assets/' + file + '.css';
    const hash = crypto.createHash('sha256').update(fs.readFileSync('dist' + url)).digest('hex').slice(0, 10);
    for (const route of routes) {
      const page = read('dist/' + route + '/index.html');
      assert.ok(page.includes('href="' + url + '?v=' + hash + '"'), route);
    }
  }
});

test('each period in the illustrated index uses the plate of the linked collection', () => {
  const section = read('dist/classic-literature/index.html').match(/<section class="classic-periods\b[\s\S]*?<\/section>/)?.[0];
  const periods = [...section.matchAll(/<h3><a href="(\/[a-z-]+\/)"/g)].map(match => match[1]);
  const css = read('dist/assets/library.css');
  assert.ok(periods.length > 0);
  for (const period of periods) {
    const page = read('dist' + period + 'index.html');
    const plate = page.match(/data-frontispiece="([a-z-]+)"/)?.[1];
    assert.ok(plate, period);
    const rule = css.split('}').find(item => item.includes('.classic-periods .hub-entry:has(a[href="' + period + '"])'));
    assert.ok(rule?.includes('/assets/plates/' + plate + '.webp'), period);
  }
});
