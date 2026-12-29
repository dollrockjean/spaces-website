/* Checks the built site for search and answer-engine readiness. Run after node tools/build.mjs:
     node tools/check-seo.mjs
   Works for both the hidden preview and the live domain (it reads tools/site.config.json, or the file named in SDH_CONFIG).
   Exit code 0 = everything passed (warnings are fine), 1 = something failed. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { JSDOM } from 'jsdom';
import { ROOT, config, routes, siteData, version } from './lib.mjs';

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

// Every photo on the WebP list (js/imgmeta.js, written by tools/make-webp.py) must have all three WebP files,
// or browsers would show a broken picture instead of falling back to the JPEG.
{
  const m = read('js/imgmeta.js').match(/const WEBP = (\[.*?\]);/);
  (m ? JSON.parse(m[1]) : []).forEach(f => ['', 'md/', 'ph/', 'sm/'].forEach(sub => {
    const w = `assets/img/${sub}${f.replace(/\.jpe?g$/i, '.webp')}`;
    if (!exists(w)) fail('photos', `${w} is missing (run python3 tools/make-webp.py)`);
  }));
}

// Every page shows as soon as it arrives (tools/template.html). Hiding #site until the scripts run held the
// main photo back by 1-2 seconds on a phone, so no saved page may hide it again.
[...list.map(r => [r.path || 'home', `${files(r)}index.html`]), ['404', '404.html']].forEach(([id, f]) => {
  if (!exists(f)) return;
  if (/#site \{[^}]*opacity: 0/.test(read(f))) fail(id, 'the page is hidden until its scripts run, which delays the main photo (tools/template.html)');
});

const titles = new Map(), descs = new Map();
const norm = t => (t || '').replace(/\s+/g, ' ').trim();
const pagesLd = {};     // page path -> its parsed JSON-LD blocks (for the @id check after the loop)
const idRefs = [];      // [page, @id] for every own-site @id with a #fragment
const mainLinks = (d, base) => [...d.querySelectorAll('main a[href]')].map(a => a.getAttribute('href')).filter(h => h.startsWith(base)).map(h => decodeURI(h.slice(base.length).split('#')[0].split('?')[0]));
// Walks any JSON value and calls cb on every object in it.
const walk = (v, cb) => { if (Array.isArray(v)) v.forEach(x => walk(x, cb)); else if (v && typeof v === 'object') { cb(v); Object.values(v).forEach(x => walk(x, cb)); } };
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
  if (/…$/.test(desc)) fail(id, 'description is cut off with an ellipsis (end it at a whole sentence; team pages: js/seo.js)');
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
  ld.filter(x => x['@type'] === 'FAQPage').forEach(x => {
    const visible = new Map([...d.querySelectorAll('.faq-list details')].map(el => [norm(el.querySelector('summary') && el.querySelector('summary').textContent), norm(el.querySelector('p') && el.querySelector('p').textContent)]));
    if (x.mainEntity.length !== visible.size) fail(id, `FAQ markup has ${x.mainEntity.length} questions but the page shows ${visible.size}`);
    x.mainEntity.forEach(q => {
      if (!text.includes(q.name)) fail(id, `FAQ question not visible on the page: ${q.name}`);
      else if (!visible.has(norm(q.name))) fail(id, `FAQ question is not in the page's question list: ${q.name}`);
      else if (visible.get(norm(q.name)) !== norm(q.acceptedAnswer.text)) fail(id, `FAQ answer in the markup differs from the answer shown on the page: ${q.name}`);
    });
  });
  ld.filter(x => x['@type'] === 'BlogPosting').forEach(x => { if (!text.includes(x.headline)) fail(id, 'blog headline not visible'); });
  ld.filter(x => x['@type'] === 'Person').forEach(x => { if (!text.includes(x.name)) fail(id, 'person name not visible'); });
  ld.filter(x => x['@type'] === 'BreadcrumbList').forEach(x => x.itemListElement.forEach(it => { if (!it.item.startsWith(SITE)) fail(id, 'breadcrumb link off this site'); }));
  pagesLd[r.path] = ld;
  walk(ld, o => { if (typeof o['@id'] === 'string' && o['@id'].startsWith(SITE) && o['@id'].includes('#')) idRefs.push([id, o['@id']]); });

  // Project pages: every house and room page leads on to a service page and to design-build
  if (/^projects\/[^/]+/.test(r.path)) {
    const links = mainLinks(d, cfg.base);
    if (!links.some(h => /^(custom-homes|additions|remodeling)\/?$/.test(h))) fail(id, 'no link to custom-homes/, additions/ or remodeling/ inside <main>');
    if (!links.some(h => /^design-build\/?$/.test(h))) fail(id, 'no link to design-build/ inside <main>');
  }
  // Room pages: heading names the house, one eager hero picture
  if (r.room) {
    const house = (data.PROJECTS.find(h => h.id === r.path.split('/')[1]) || {}).name;
    const h1 = d.querySelector('h1');
    if (!house) fail(id, 'room page for a house that is not in PROJECTS');
    else if (!h1 || !norm(h1.textContent).includes(house)) fail(id, `h1 does not contain the house name "${house}": ${h1 ? norm(h1.textContent) : 'no h1'}`);
    const hi = [...d.querySelectorAll('img[fetchpriority="high"]')];
    if (hi.length !== 1) fail(id, `${hi.length} images with fetchpriority="high" (want exactly 1)`);
    else if (hi[0].getAttribute('loading') === 'lazy') fail(id, 'the fetchpriority="high" image is also loading="lazy"');
  }
  // Room page titles: "<Room>, <House>" with the site suffix only when the whole title fits in 60 characters
  if (r.room) {
    const [, hid, room] = r.path.split('/');
    const house = (data.PROJECTS.find(h => h.id === hid) || {}).name;
    const label = ((data.CATS.find(c => c[0] === room) || [])[1]) || room;
    const bare = `${label}, ${house}`;
    const want = (bare + ' | Spaces Designer Homes').length <= 60 ? bare + ' | Spaces Designer Homes' : bare;
    if (title !== want) fail(id, `room title is "${title}", expected "${want}"`);
    const proj = data.PROJECTS.find(h => h.id === hid);
    if (proj && proj.name === proj.town) { const t1 = norm((d.querySelector('h1') || {}).textContent); if (!t1.endsWith(', Michigan')) fail(id, `h1 for a home named after its town should end with ", Michigan": ${t1}`); }
  }
  // Grouped projects (Remodel highlights, More Spaces homes) are not one place: no " in <name>" in their photo alts, and each ends with the town
  { const m = r.path.match(/^projects\/([^/]+)/), g = m && data.PROJECTS.find(h => h.id === m[1] && h.group);
    if (g) d.querySelectorAll('.masonry').forEach(mas => {
      const ids = (mas.getAttribute('data-photos') || '').split(',');
      [...mas.querySelectorAll('img')].forEach((img, i) => {
        const a = img.getAttribute('alt') || '', ph = data.PHOTOS.find(x => x.id === ids[i]);
        if (a.includes(` in ${g.name}`)) fail(id, `grouped project photo alt names the group as a place: "${a}"`);
        if (ph && !ph.alt && !a.endsWith(`by Spaces Designer Homes, ${ph.town}`)) fail(id, `grouped project photo alt should end with "by Spaces Designer Homes, ${ph.town}": "${a}"`);
      });
    }); }
  // No doubled town ("Spring Lake, Spring Lake") in any photo alt
  { const towns = [...new Set(data.PROJECTS.map(h => h.town))];
    d.querySelectorAll('img[alt]').forEach(img => { const a = img.getAttribute('alt'); towns.forEach(t => { if (a.includes(`${t}, ${t}`)) fail(id, `photo alt repeats the town: "${a}"`); }); }); }
  // Gallery photos each have their own alt text
  { const seen = new Map(); d.querySelectorAll('.masonry img').forEach(img => { const a = norm(img.getAttribute('alt')); if (!a) return; if (seen.has(a)) fail(id, `two gallery photos share the alt text "${a}"`); seen.set(a, 1); }); }
  // Links inside <main> that point into the site go to a page or file that exists
  [...d.querySelectorAll('main a[href]')].map(a => a.getAttribute('href')).filter(h => h.startsWith(cfg.base)).forEach(h => {
    const rel = decodeURI(h.slice(cfg.base.length).split('#')[0].split('?')[0]);
    const target = !rel || rel.endsWith('/') ? `${rel}index.html` : rel;
    if (!exists(target) && !exists(`${rel}/index.html`)) fail(id, `link goes nowhere: ${h}`);
  });
  // Blog posts end with two other posts to read
  if (/^blog\/[^/]+$/.test(r.path) && C.posts.length >= 3) {
    const mp = [...d.querySelectorAll('.more-posts a[href]')].map(a => a.getAttribute('href'));
    if (mp.length !== 2) fail(id, `.more-posts has ${mp.length} links (want exactly 2)`);
    if (mp.some(h => h.startsWith(cfg.base) && h.slice(cfg.base.length).replace(/\/$/, '') === r.path)) fail(id, '.more-posts links back to this same post');
  }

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

// Own-site @id references: the page they point to is built and defines that exact @id
{
  const defined = {};
  Object.entries(pagesLd).forEach(([p, ld]) => { const set = defined[p] = new Set(); walk(ld, o => { if (typeof o['@id'] === 'string' && Object.keys(o).length > 1) set.add(o['@id']); }); });
  const seen = new Set();
  idRefs.forEach(([page, ref]) => {
    if (seen.has(page + ref)) return; seen.add(page + ref);
    const rel = ref.slice(SITE.length).split('#')[0];
    const target = rel.replace(/\/$/, '');
    if (!(target in docs)) fail(page, `@id ${ref} points to a page that was not built`);
    else if (!defined[target] || !defined[target].has(ref)) fail(page, `@id ${ref} is used but the page it points to does not define it`);
  });
}

// Blog Q&A shared with the FAQ page must match it word for word
{
  const faqA = new Map(C.faq.map(f => [f.q, f.a]));
  C.posts.forEach(p => (p.faq || []).forEach(f => { if (faqA.has(f.q) && faqA.get(f.q) !== f.a) fail(`blog/${p.id}`, `answer to "${f.q}" differs from the FAQ page answer`); }));
}

// Photo descriptions: a house photo without its own alt text needs a desc to build one from
data.PHOTOS.filter(p => p.project && p.project !== 'studio' && !p.alt && !(p.desc || '').trim()).forEach(p => fail('photos', `photo ${p.id} (${p.project}) has no alt and no desc`));

// Schema completeness: every BlogPosting and Service has an image; post author and reviewer are real people
{
  Object.entries(pagesLd).forEach(([p, ld]) => walk(ld, o => {
    const types = [].concat(o['@type'] || []);
    if (types.includes('Service') && !o.image) fail(p || 'home', 'Service JSON-LD has no image');
    if (types.includes('BlogPosting') && !o.image) fail(p || 'home', 'BlogPosting JSON-LD has no image');
    if (types.includes('BlogPosting') && (!o.author || !o.dateModified)) fail(p || 'home', `BlogPosting JSON-LD "${o.headline}" has no ${!o.author ? 'author' : 'dateModified'}`);
  }));
  const listed = ((pagesLd.blog || []).find(x => x['@type'] === 'Blog') || {}).blogPost || [];
  C.posts.forEach(post => {
    const bp = (pagesLd[`blog/${post.id}`] || []).find(x => x['@type'] === 'BlogPosting');
    if (!bp) return fail(`blog/${post.id}`, 'no BlogPosting JSON-LD');
    // The Blog page's list says the same as the post's own page.
    const li = listed.find(x => x.headline === bp.headline);
    const who = a => (a && (a['@id'] || a.name)) || '';
    if (!li) fail('blog', `the Blog list has no entry for "${bp.headline}"`);
    else if (li.datePublished !== bp.datePublished || li.dateModified !== bp.dateModified || who(li.author) !== who(bp.author)) fail('blog', `the Blog list's dates or author for "${bp.headline}" differ from the post's own page`);
    if (post.author) {
      const a = bp.author;
      if (!a || a['@type'] !== 'Person' || !String(a['@id'] || '').endsWith(`team/${post.author}/#person`)) fail(`blog/${post.id}`, `BlogPosting author should be the Person team/${post.author}/#person`);
    }
    if (post.reviewer && post.reviewer !== post.author) {
      const c = bp.contributor;
      if (!c || c['@type'] !== 'Person' || !String(c['@id'] || '').endsWith(`team/${post.reviewer}/#person`)) fail(`blog/${post.id}`, `BlogPosting has no contributor Person for reviewer ${post.reviewer}`);
    }
  });
}

// Design Studio page has its Service markup
{
  const svc = ((pagesLd.studio || []).find(x => x['@type'] === 'Service'));
  if (!svc) fail('studio', 'no Service JSON-LD');
  else {
    if (!(svc.description || '').trim()) fail('studio', 'Service JSON-LD has no description');
    if (!svc.provider || !String(svc.provider['@id'] || '').endsWith('#business')) fail('studio', 'Service provider @id does not end with #business');
    if (!svc.areaServed || (Array.isArray(svc.areaServed) && !svc.areaServed.length)) fail('studio', 'Service JSON-LD has no areaServed');
  }
}

// Fonts: self-hosted only, and every file exists
{
  Object.entries(docs).forEach(([p, d]) => {
    if (d.querySelector('link[rel="stylesheet"][href*="fonts.googleapis.com"]')) fail(p || 'home', 'loads a stylesheet from fonts.googleapis.com');
    const pre = d.querySelector('link[rel="preload"][as="font"]');
    if (pre) { const h = pre.getAttribute('href'); const rel = h.startsWith(cfg.base) ? h.slice(cfg.base.length) : h; if (!exists(rel)) fail(p || 'home', `font preload file is missing: ${h}`);
      if (!pre.hasAttribute('crossorigin')) fail(p || 'home', 'font preload has no crossorigin attribute (browsers fetch the font twice without it)');
      if (pre.getAttribute('type') !== 'font/woff2') fail(p || 'home', 'font preload type is not font/woff2');
      const fileName = h.split('/').pop().split('?')[0];
      if (![...read('css/site.css').matchAll(/@font-face\s*\{[^}]*\}/g)].some(m => [...m[0].matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)].some(u => u[1].split('?')[0].split('/').pop() === fileName))) fail(p || 'home', `preloaded font ${fileName} is not used by any @font-face in css/site.css`); }
  });
  const css = read('css/site.css');
  [...css.matchAll(/@font-face\s*\{[^}]*\}/g)].forEach(m => [...m[0].matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)].forEach(u => {
    if (!fs.existsSync(path.join(ROOT, 'css', u[1].split('?')[0]))) fail('css/site.css', `@font-face file is missing: ${u[1]}`);
  }));
}

// Build fingerprint ignores line endings but notices real changes
{
  const crlf = f => read(f).replace(/\r?\n/g, '\r\n');
  if (version() !== version(crlf)) fail('build', 'version() changes with CRLF line endings');
  let n = 0;
  if (version() === version(f => { const t = read(f); return n++ === 0 ? t + ' ' : t; })) fail('build', 'version() does not change when a file changes');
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
    ['custom-homes', 'faq', 'awards', 'team', 'blog'].forEach(p => { if (!t.includes(`${SITE}${p}/index.md`)) fail(f, `does not list the markdown copy of ${p}`); });
  }
  notes.push(`${f}: ${urls.length} addresses, ${(t.length / 1024).toFixed(0)} KB`);
}

// The search and phone icon. Google and phones cut it to a circle, so every size must be square or it shows squashed.
{
  const png = f => { const b = fs.readFileSync(path.join(ROOT, f)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
  for (const [f, n] of [['assets/icon/spaces-icon-96.png', 96], ['assets/icon/spaces-icon-192.png', 192], ['apple-touch-icon.png', 180]]) {
    if (!exists(f)) { fail('icon', `${f} is missing`); continue; }
    const [w, h] = png(f);
    if (w !== n || h !== n) fail('icon', `${f} is ${w} by ${h}, not ${n} by ${n}`);
  }
  if (!exists('favicon.ico')) fail('icon', 'favicon.ico is missing');
  const box = (read('assets/icon/spaces-icon.svg').match(/viewBox="[^ ]+ [^ ]+ ([^ ]+) ([^"]+)"/) || []);
  if (!box[1] || box[1] !== box[2]) fail('icon', 'assets/icon/spaces-icon.svg is not square');
  if (!/<link rel="icon" href="[^"]*favicon\.ico"/.test(read('index.html'))) fail('icon', 'the home page does not name favicon.ico');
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
