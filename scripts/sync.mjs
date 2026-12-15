#!/usr/bin/env node
/*
  Copies the shared head, header and footer from partials/ into every page,
  so the pages stay plain HTML that any server can send as it is.

    node scripts/sync.mjs            update the pages
    node scripts/sync.mjs --check    change nothing, fail if a page is out of date

  A page marks each place with <!-- partial:header --> and <!-- /partial:header -->.
  Edit the shared parts in partials/, never between the marks.
*/
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const NAMES = ['head', 'header', 'footer'];
const SKIP = new Set(['partials', 'node_modules']);
const CHECK = process.argv.includes('--check');

function pagesIn(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith('.') || SKIP.has(entry.name)) return [];
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return pagesIn(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });
}

/** work/index.html is /work, and work/twin-peaks.html is /work/twin-peaks. */
function routeOf(file) {
  const path = relative(ROOT, file).split(sep).join('/').replace(/\.html$/, '').replace(/(^|\/)index$/, '');
  return `/${path}`;
}

/** Marks links to this page, and to the section it belongs to. */
function markCurrent(html, route) {
  return html.replace(/href="(\/[^"#]*)"/g, (link, href) => {
    if (href === route) return `${link} aria-current="page"`;
    if (href !== '/' && route.startsWith(`${href}/`)) return `${link} aria-current="true"`;
    return link;
  });
}

const partials = new Map(NAMES.map((name) => [name, readFileSync(join(ROOT, 'partials', `${name}.html`), 'utf8').trimEnd()]));
const stale = [];

for (const file of pagesIn(ROOT)) {
  const before = readFileSync(file, 'utf8');
  let after = before;
  for (const [name, html] of partials) {
    const marks = new RegExp(`(<!-- partial:${name} -->\\n)[\\s\\S]*?([ \\t]*<!-- /partial:${name} -->)`);
    if (!marks.test(after)) throw new Error(`${relative(ROOT, file)} has no ${name} marks`);
    after = after.replace(marks, (_, open, close) => `${open}${markCurrent(html, routeOf(file))}\n${close}`);
  }
  if (after === before) continue;
  stale.push(relative(ROOT, file));
  if (!CHECK) writeFileSync(file, after);
}

if (CHECK && stale.length) {
  console.error(`Out of date, run "node scripts/sync.mjs": ${stale.join(', ')}`);
  process.exit(1);
}
console.log(stale.length ? `Updated ${stale.join(', ')}` : 'Every page is up to date');
