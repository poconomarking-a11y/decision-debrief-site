import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === 'node_modules') continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, acc);
    else acc.push(path);
  }
  return acc;
}

test('sitemap lists each public URL once and includes the new sections', () => {
  const xml = readFileSync(join(ROOT, 'sitemap.xml'), 'utf8');
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, new Set(locs).size);
  for (const path of [
    'https://decision-debrief.com/cheat-sheet/',
    'https://decision-debrief.com/blog/',
    'https://decision-debrief.com/blog/what-changed-for-veterans-on-january-1-2027/',
    'https://decision-debrief.com/veteran-benefits/new-york/',
    'https://decision-debrief.com/va-ratings/ptsd/',
  ]) {
    assert.equal(locs.includes(path), true, path);
  }
});

test('menu, forms page, and generated pages keep the combined navigation', () => {
  const menu = readFileSync(join(ROOT, 'assets/menu.js'), 'utf8');
  for (const href of ['/blog/', '/veteran-benefits/', '/va-ratings/', '/cheat-sheet/', '/quick-va-links.html']) {
    assert.equal(menu.includes(href), true, href);
  }
  const forms = readFileSync(join(ROOT, 'tools/va-forms.html'), 'utf8');
  assert.match(forms, /ended December 31, 2026/);
  assert.doesNotMatch(forms, /ends December 31, 2026/);
  const ny = readFileSync(join(ROOT, 'veteran-benefits/new-york/index.html'), 'utf8');
  assert.match(ny, /Lifetime Liberty Pass/);
  assert.match(ny, /data-newsletter="full"/);
  assert.match(ny, /newsletter\.js/);
  const post = readFileSync(join(ROOT, 'blog/what-changed-for-veterans-on-january-1-2027/index.html'), 'utf8');
  assert.equal((post.match(/data-newsletter="full"/g) || []).length, 1);
  assert.match(post, /ended on December 31, 2026/);
});

test('internal page links resolve to files in the site', () => {
  const htmlFiles = walk(ROOT).filter((path) => path.endsWith('.html'));
  const missing = [];
  for (const file of htmlFiles) {
    const html = readFileSync(file, 'utf8');
    for (const match of html.matchAll(/\shref="([^"]+)"/g)) {
      const href = match[1];
      if (!href.startsWith('/') || href.startsWith('//')) continue;
      const clean = href.split('#')[0].split('?')[0];
      if (!clean || clean === '/') continue;
      let target = join(ROOT, clean);
      if (clean.endsWith('/')) target = join(target, 'index.html');
      else if (!existsSync(target) && existsSync(`${target}.html`)) target = `${target}.html`;
      if (!existsSync(target)) missing.push(`${file.slice(ROOT.length)} -> ${href}`);
    }
  }
  assert.deepEqual(missing, []);
});
