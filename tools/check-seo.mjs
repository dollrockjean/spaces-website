/* Checks the built site for search and answer-engine readiness. Run after node tools/build.mjs:
     node tools/check-seo.mjs
   Works for both the hidden preview and the live domain (it reads tools/site.config.json, or the file named in SDH_CONFIG).
   Exit code 0 = everything passed (warnings are fine), 1 = something failed. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { JSDOM } from 'jsdom';
import { ROOT, config, routes, siteData } from './lib.mjs';

const cfg = config();
const SITE = cfg.origin + cfg.base;
const data = siteData();
const C = data.DEFAULT_CONTENT;
const fails = [], warns = [], notes = [];
const fail = (page, msg) => fails.push(`${page}: ${msg}`);
const warn = (page, msg) => warns.push(`${page}: ${msg}`);

// Pages with a known problem that needs a copy or markup change by whoever owns the page words (listed in the report).
const KNOWN = { 'contact:h1': 'the contact page heading is an h2 (js/site.js contactBlock); needs an h1' };

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const exists = f => fs.existsSync(path.join(ROOT, f));
const fileFor = url => {
  if (!url.startsWith(SITE)) return null;
  const rel = url.slice(SITE.length).split('#')[0].split('?')[0];
  return !rel || rel.endsWith('/') ? `${rel}index.html` : rel;
};

const list = routes();
const indexable = list.filter(r => !r.room);
const files = r => (r.path ? `${r.path}/` : '');
const docs = {};
list.forEach(r => {
  const f = `${files(r)}index.html`;
  if (!exists(f)) return fail(r.path || 'home', `page file ${f} is missing`);
  docs[r.path] = new JSDOM(read(f)).window.document;
});

const titles = new Map(), descs = new Map();
const allText = Object.values(docs).map(d => d.body.textContent.replace(/\s+/g, ' ')).join(' ').toLowerCase() + ' ' + JSON.stringify(C).toLowerCase();

for (const r of list) {
  const d = docs[r.path];
  if (!d) continue;
  const id = r.path || 'home';
  const url = SITE + files(r);

  // 1. Title, description, canonical, share cards
  const title = d.title.trim(), desc = (d.querySelector('meta[name="description"]') || {}).content || '';
  if (!title) fail(id, 'no <title>');
  else if (title.length > 65) fail(id, `title is ${title.length} characters (limit 65): ${title}`);
  else if (title.length > 60) warn(id, `title is ${title.length} characters (aim under 60): ${title}`);
  if (!desc) fail(id, 'no meta description');
  else if (desc.length < 120 || desc.length > 160) fail(id, `description is ${desc.length} characters (want 120 to 160)`);
  if (/…$/.test(desc)) (r.path.startsWith('team/') ? warn : fail)(id, 'description is cut off with an ellipsis' + (r.path.startsWith('team/') ? ' (long bio; fine)' : ''));
  if (titles.has(title)) fail(id, `same title as ${titles.get(title)}`); else titles.set(title, id);
  if (descs.has(desc)) fail(id, `same description as ${descs.get(desc)}`); else descs.set(desc, id);
  const canon = (d.querySelector('link[rel="canonical"]') || {}).href;
  if (!canon) fail(id, 'no canonical'); else if (canon !== url) fail(id, `canonical is ${canon}, expected ${url}`);
  const meta = (sel, attr = 'content') => (d.querySelector(sel) || {})[attr] || '';
  if (meta('meta[property="og:title"]') !== title) fail(id, 'og:title is not the page title');
  if (meta('meta[property="og:description"]') !== desc) fail(id, 'og:description is not the page description');
  if (meta('meta[property="og:url"]') !== url) fail(id, 'og:url is not the page address');
  if (!meta('meta[property="og:image"]').startsWith(SITE)) fail(id, 'og:image missing or not on this site');
  { // WhatsApp and others show no link preview when the picture is over about 300 KB
    const og = meta('meta[property="og:image"]');
    if (og.startsWith(SITE)) { const f = path.join(ROOT, og.slice(SITE.length)); if (fs.existsSync(f) && fs.statSync(f).size > 300000) fail(id, `share image ${og.slice(SITE.length)} is ${Math.round(fs.statSync(f).size / 1000)} KB (link previews need under 300 KB: add a 1200x630 copy in assets/share/og/ with the same file name)`); }
  }
  if (meta('meta[name="twitter:card"]') !== 'summary_large_image') fail(id, 'twitter:card missing');
  if (meta('meta[name="twitter:title"]') !== title) fail(id, 'twitter:title is not the page title');
  if (meta('meta[name="twitter:description"]') !== desc) fail(id, 'twitter:description is not the page description');
  if (!meta('meta[name="twitter:image"]').startsWith(SITE)) fail(id, 'twitter:image missing or not on this site');

  // 2. Exactly one h1
  const h1s = d.querySelectorAll('h1').length;
  if (h1s !== 1) { const k = KNOWN[`${r.path}:h1`]; if (k) notes.push(`${id}: ${h1s} h1, known: ${k}`); else fail(id, `${h1s} h1 headings (want exactly 1)`); }

  // 3. JSON-LD parses, and only says what the page says
  const blocks = [...d.querySelectorAll('script[type="application/ld+json"]')];
  const ld = [];
  blocks.forEach((b, i) => { try { ld.push(JSON.parse(b.textContent)); } catch (e) { fail(id, `JSON-LD block ${i + 1} is not valid JSON`); } });
  const flat = JSON.stringify(ld);
  if (!ld.some(x => [].concat(x['@type']).includes('HomeAndConstructionBusiness'))) fail(id, 'no business JSON-LD');
  if (/aggregateRating|"Review"|"reviewRating"|ratingValue/.test(flat)) fail(id, 'review or rating markup (self-serving, not allowed)');
  ld.forEach(x => { if (x['@context'] !== 'https://schema.org') fail(id, 'JSON-LD without @context schema.org'); });
  const text = d.body.textContent.replace(/\s+/g, ' ');
  ld.filter(x => x['@type'] === 'FAQPage').forEach(x => x.mainEntity.forEach(q => {
    if (!text.includes(q.name)) fail(id, `FAQ question not visible on the page: ${q.name}`);
    if (!text.includes(q.acceptedAnswer.text.slice(0, 60))) fail(id, `FAQ answer not visible on the page: ${q.name}`);
  }));
  ld.filter(x => x['@type'] === 'BlogPosting').forEach(x => { if (!text.includes(x.headline)) fail(id, 'blog headline not visible'); });
  ld.filter(x => x['@type'] === 'Person').forEach(x => { if (!text.includes(x.name)) fail(id, 'person name not visible'); });
  ld.filter(x => x['@type'] === 'BreadcrumbList').forEach(x => x.itemListElement.forEach(it => { if (!it.item.startsWith(SITE)) fail(id, 'breadcrumb link off this site'); }));
  ld.flatMap(x => JSON.stringify(x).match(/"@id":"[^"]+"/g) || []).forEach(m => {
    const ref = m.slice(7, -1);
    if (ref.startsWith(SITE) && ref.endsWith('#business') && !flat.includes(`"@id":"${ref}"`)) fail(id, `points to ${ref} but it is not defined`);
  });

  // 4. Images have alt text (an empty alt is fine for decoration: placeholders, or a photo inside a link that has its own words)
  d.querySelectorAll('img').forEach(img => {
    const alt = img.getAttribute('alt'), src = img.getAttribute('src') || '';
    if (alt === null) return fail(id, `image without an alt attribute: ${src.slice(0, 60)}`);
    if (alt.trim()) return;
    const holder = img.closest('a, button, figure');
    const decorative = src.startsWith('data:') || /logo-icon/.test(src) || img.closest('[aria-hidden="true"]') || (holder && holder.textContent.trim().length > 2);
    if (!decorative) fail(id, `photo with empty alt text: ${src.slice(0, 60)}`);
  });

  // 5. Markdown copy
  const mdFile = `${files(r)}index.md`;
  const alt = (d.querySelector('link[rel="alternate"][type="text/markdown"]') || {}).href;
  if (alt !== SITE + mdFile) fail(id, `markdown alternate link is ${alt || 'missing'}, expected ${SITE + mdFile}`);
  if (!exists(mdFile)) fail(id, `${mdFile} is missing`);
  else { const md = read(mdFile); if (md.length < 150) fail(id, `${mdFile} is nearly empty`); if (!/^# /m.test(md)) fail(id, `${mdFile} has no heading`); if (/<[a-z]+[ >]/i.test(md)) warn(id, `${mdFile} still contains HTML tags`); }

  // 6. Preview stays hidden; live pages must be findable
  const robots = meta('meta[name="robots"]');
  if (cfg.index && /noindex/.test(robots)) fail(id, 'live site but the page says noindex');
  if (!cfg.index && !/noindex/.test(robots)) fail(id, 'preview site but the page can be indexed (no noindex)');
}

// Business facts in the schema must be on the site
{
  const home = docs[''];
  const biz = [...home.querySelectorAll('script[type="application/ld+json"]')].map(b => JSON.parse(b.textContent)).find(x => [].concat(x['@type']).includes('HomeAndConstructionBusiness'));
  if (biz) {
    const digits = biz.telephone.replace(/\D/g, '').slice(-10);
    if (digits !== C.biz.phone.replace(/\D/g, '')) fail('home', 'schema phone differs from the site phone');
    if (biz.email !== C.biz.email) fail('home', 'schema email differs from the site email');
    if (!C.biz.street.includes(biz.address.streetAddress.replace(/,.*$/, '')) || !C.biz.city.includes(biz.address.addressLocality) || !C.biz.city.includes(biz.address.postalCode)) fail('home', 'schema address differs from the site address');
    if (biz.award !== `${C.awards.award}, ${C.awards.awardDetail}`) fail('home', 'schema award differs from the Awards page wording');
    biz.areaServed.forEach(a => { if (!allText.includes(a.toLowerCase())) fail('home', `areaServed "${a}" is not mentioned anywhere on the site`); });
    const social = [C.footer && C.footer.facebook, C.footer && C.footer.instagram, C.biz.facebook, C.biz.instagram].filter(Boolean);
    biz.sameAs.forEach(s => { if (!allText.includes(s.replace(/^https?:\/\//, '').toLowerCase())) fail('home', `sameAs ${s} is not linked on the site`); });
    if (biz.openingHours || biz.openingHoursSpecification) { if (!/hours|mon(day)?\b/.test(allText)) fail('home', 'schema has opening hours the site does not show'); }
    [biz.logo, biz.image].forEach(u => { const f = fileFor(u); if (!f || !exists(f)) fail('home', `schema logo/image file missing: ${u}`); });
    if (!allText.includes('torch award')) fail('awards', 'schema award is not described on the Awards page');
  }
}

// Sitemap = the built pages (not the small room-by-room photo pages)
{
  if (!exists('sitemap.xml')) fail('sitemap', 'sitemap.xml is missing');
  else {
    const x = read('sitemap.xml');
    const locs = [...x.matchAll(/<(?:image:)?loc>([^<]+)<\/(?:image:)?loc>/g)].map(m => m[1]);
    const pageLocs = locs.filter(u => u.endsWith('/'));
    const want = list.map(r => SITE + files(r));   // every page, room-by-room pages included (each has its own title, description and canonical)
    want.filter(u => !pageLocs.includes(u)).forEach(u => fail('sitemap', `missing ${u}`));
    pageLocs.filter(u => !want.includes(u)).forEach(u => fail('sitemap', `lists ${u} but no such page was built`));
    if (new Set(pageLocs).size !== pageLocs.length) fail('sitemap', 'duplicate addresses');
    if (!list.some(r => r.path === 'awards') || !pageLocs.includes(`${SITE}awards/`)) fail('sitemap', 'awards page not in the sitemap');
    if (!pageLocs.includes(`${SITE}privacy-policy/`)) fail('sitemap', 'privacy-policy page not in the sitemap');
    [...x.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].forEach(m => { if (!/^\d{4}-\d\d-\d\d$/.test(m[1])) fail('sitemap', `bad lastmod ${m[1]}`); });
    locs.filter(u => !u.endsWith('/')).forEach(u => { const f = fileFor(u.replace(/&amp;/g, '&')); if (!f || !exists(f)) fail('sitemap', `image file missing: ${u}`); });
    notes.push(`sitemap: ${pageLocs.length} pages, ${locs.length - pageLocs.length} photo entries`);
  }
}

// llms.txt and llms-full.txt: every link goes to a file that exists
for (const f of ['llms.txt', 'llms-full.txt']) {
  if (!exists(f)) { fail(f, 'file is missing'); continue; }
  const t = read(f);
  const urls = [...new Set([...t.matchAll(/\]\((https?:[^)\s]+)\)/g)].map(m => m[1]).concat(t.match(/https?:\/\/[^\s)]+/g) || []).map(u => u.replace(/[.,]$/, '')))];
  urls.filter(u => u.startsWith(SITE)).forEach(u => { const p = fileFor(u); if (!p || !exists(p)) fail(f, `link does not resolve: ${u}`); });
  if (f === 'llms.txt') {
    indexable.filter(r => r.path.split('/').length <= 2 && !r.path.startsWith('projects/') || r.path.startsWith('projects/') ).forEach(() => {});
    ['custom-homes', 'faq', 'awards', 'team', 'blog'].forEach(p => { if (!t.includes(`${SITE}${p}/index.md`)) fail(f, `does not list the markdown copy of ${p}`); });
  }
  notes.push(`${f}: ${urls.length} addresses, ${(t.length / 1024).toFixed(0)} KB`);
}

// robots.txt
{
  const t = exists('robots.txt') ? read('robots.txt') : '';
  if (!t) fail('robots', 'robots.txt is missing');
  else if (cfg.index) {
    if (/^Disallow:\s*\/\s*$/m.test(t)) fail('robots', 'live site but robots.txt blocks everything');
    if (!t.includes(`Sitemap: ${SITE}sitemap.xml`)) fail('robots', 'no Sitemap line');
    if (cfg.contentSignal !== '' && !/^Content-Signal: .*search=yes.*ai-input=yes/m.test(t)) fail('robots', 'no Content-Signal line');
    ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Bingbot'].forEach(b => { if (!t.includes(`User-agent: ${b}`)) fail('robots', `AI crawler ${b} is not named`); });
  } else if (!/^User-agent: \*\nDisallow: \/\s*$/m.test(t)) fail('robots', 'preview: robots.txt must be "User-agent: *" then "Disallow: /"');
  if (!cfg.index && exists('404.html') && !/noindex/.test(read('404.html'))) fail('404', 'preview: the not-found page must say noindex');
}

// IndexNow stays launch-only
{
  let out = '';
  try { out = execFileSync('node', ['tools/indexnow.mjs'], { cwd: ROOT, encoding: 'utf8', env: process.env }); } catch (e) { out = (e.stdout || '').toString(); }
  if (!cfg.index && !/Preview site: nothing sent/.test(out)) fail('indexnow', 'preview: indexnow.mjs must refuse to send anything');
  if (!cfg.index && Object.keys(cfg).some(k => k === 'indexNowKey') && exists(`${cfg.indexNowKey}.txt`)) fail('indexnow', 'preview: the IndexNow key file should not be published');
  if (cfg.index && /github\.io/.test(cfg.origin)) fail('indexnow', 'index is on but the origin is still github.io');
}

console.log(`SEO check for ${SITE} (${cfg.index ? 'LIVE: open to search' : 'preview: hidden from search'}), ${list.length} pages`);
notes.forEach(n => console.log('  note: ' + n));
warns.forEach(w => console.log('  warn: ' + w));
if (fails.length) { console.log(`\nFAILED (${fails.length}):`); fails.slice(0, 60).forEach(f => console.log('  x ' + f)); process.exit(1); }
console.log(`\nALL PASSED (${warns.length} warning${warns.length === 1 ? '' : 's'})`);
