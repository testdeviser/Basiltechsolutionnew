#!/usr/bin/env node
/*
 * Blog dates: keep every post on a 12-day publishing rhythm.
 *
 * The newest post (first card in blog/index.html) gets TODAY's date and every older post
 * is dated 12 days before the one above it, in the order of the cards on the blog page.
 *
 * Updates, for every post:
 *   - blog/<slug>.html : hero date (<time>) + BlogPosting "datePublished" / "dateModified"
 *   - blog/index.html  : the card's date + the featured banner's date
 *   - sitemap.xml      : <lastmod> of the post (only for posts that are in the sitemap)
 * and warns when an article's text mentions a month later than its new date.
 *
 * Runs automatically from tools/githooks/pre-commit when a commit adds a new blog post.
 * Manual use (from the project root):
 *   node tools/redate-blogs.js              re-date everything, ending today
 *   node tools/redate-blogs.js 2026-11-18   ... ending on a given date
 *   node tools/redate-blogs.js --dry        only show what would change
 * Prints the changed files on lines starting with "CHANGED " (used by the hook).
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const GAP_DAYS = 12;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const dateArg = args.find(a => /^\d{4}-\d{2}-\d{2}$/.test(a));

function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const END = dateArg || localToday();

// Files keep their own line endings (CRLF or LF)
function read(file) {
  const s = fs.readFileSync(file, 'utf8');
  return { file, nl: s.includes('\r\n') ? '\r\n' : '\n', orig: s, s: s.replace(/\r\n/g, '\n') };
}
const changed = [];
function save(o) {
  const out = o.s.replace(/\n/g, o.nl);
  if (out === o.orig) return;
  changed.push(path.relative(ROOT, o.file).replace(/\\/g, '/'));
  if (!DRY) fs.writeFileSync(o.file, out);
}
function sub(o, re, fn, label) {
  if (!re.test(o.s)) throw new Error(`Could not find the ${label} in ${path.relative(ROOT, o.file)}`);
  o.s = o.s.replace(re, fn);
}

// 1. Post order = order of the cards on the blog page (newest first)
const idx = read(path.join(ROOT, 'blog/index.html'));
const gridStart = idx.s.indexOf('data-blog-grid');
if (gridStart < 0) throw new Error('No blog grid ([data-blog-grid]) in blog/index.html');
const order = [...idx.s.slice(gridStart).matchAll(/<a href="\.\.\/blog\/([a-z0-9-]+)" class="post-card/g)].map(m => m[1]);
if (!order.length) throw new Error('No blog cards found in blog/index.html');

// 2. Dates: END, END-12, END-24, ...
const [y, m, d] = END.split('-').map(Number);
const base = Date.UTC(y, m - 1, d);
const dates = {};
order.forEach((slug, k) => {
  const dt = new Date(base - k * GAP_DAYS * 864e5);
  dates[slug] = {
    iso: dt.toISOString().slice(0, 10),
    txt: `${dt.getUTCDate()} ${MON[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`,
    month: dt.getUTCMonth(), year: dt.getUTCFullYear(),
  };
});

const warnings = [];
// 3. Each post page
for (const slug of order) {
  const file = path.join(ROOT, 'blog', slug + '.html');
  if (!fs.existsSync(file)) { warnings.push(`Card links to blog/${slug}.html, which does not exist (skipped)`); continue; }
  const o = read(file);
  const { iso, txt } = dates[slug];
  sub(o, /(<p class="ar-hero__meta">[\s\S]*?)<time datetime="[^"]*">[^<]*<\/time>/, (_, a) => `${a}<time datetime="${iso}">${txt}</time>`, 'hero date');
  sub(o, /"datePublished": "[^"]*"/, () => `"datePublished": "${iso}"`, 'datePublished');
  sub(o, /"dateModified": "[^"]*"/, () => `"dateModified": "${iso}"`, 'dateModified');
  save(o);

  // Text that mentions a later month than the post's new date (e.g. "October 2026" in a September post)
  const body = o.s.slice(o.s.indexOf('<article'), o.s.indexOf('</article>')).replace(/<[^>]+>/g, '');
  const dt = dates[slug];
  for (const mm of body.matchAll(/\b(January|February|March|April|May|June|July|August|September|October|November|December) (20\d\d)\b/g)) {
    const yr = +mm[2], mi = MONTHS.indexOf(mm[1]);
    if (yr > dt.year || (yr === dt.year && mi > dt.month)) warnings.push(`blog/${slug}.html (dated ${dt.txt}) mentions "${mm[0]}"`);
  }
}

// 4. Blog page: each card's visible date + the featured banner
for (const slug of order) {
  const { iso, txt } = dates[slug];
  const re = new RegExp(`(<a href="\\.\\./blog/${slug}" class="post-card[\\s\\S]*?<span class="post-foot">[\\s\\S]*?)<time datetime="[^"]*">[^<]*</time>`);
  sub(idx, re, (_, a) => `${a}<time datetime="${iso}">${txt}</time>`, `card date for ${slug}`);
}
const featured = (idx.s.match(/<a href="\.\.\/blog\/([a-z0-9-]+)" class="bl-featured/) || [])[1];
if (featured && dates[featured]) {
  sub(idx, /(<time class="bl-featured__time" datetime=")[^"]*(">)[^<]*(<\/time>)/,
    (_, a, b, c) => `${a}${dates[featured].iso}${b}${dates[featured].txt}${c}`, 'featured banner date');
}
if (featured && featured !== order[0]) warnings.push(`The featured banner shows "${featured}", but the newest card is "${order[0]}"`);
save(idx);

// 5. Sitemap lastmod (only posts already listed in it)
const smFile = path.join(ROOT, 'sitemap.xml');
if (fs.existsSync(smFile)) {
  const sm = read(smFile);
  const missing = [];
  for (const slug of order) {
    const re = new RegExp(`(<loc>https://basiltechsolutions\\.com/blog/${slug}</loc>\\s*<lastmod>)[^<]*(</lastmod>)`);
    if (re.test(sm.s)) sm.s = sm.s.replace(re, (_, a, b) => `${a}${END}T00:00:00+00:00${b}`);
    else missing.push(slug);
  }
  if (missing.length) warnings.push(`Not in sitemap.xml: ${missing.join(', ')}`);
  save(sm);
}

// Report
console.log(`${DRY ? '[dry run] ' : ''}Blog dates: ${order.length} posts, newest ${dates[order[0]].txt}, every ${GAP_DAYS} days back to ${dates[order[order.length - 1]].txt}`);
for (const f of changed) console.log('CHANGED ' + f);
for (const w of new Set(warnings)) console.log('WARNING ' + w);
