/* Makes one ready-to-read file per page (team/index.html, blog/.../index.html and so on), plus 404.html,
   sitemap.xml, robots.txt and llms.txt. Run after every change to words, photos or code: node tools/build.mjs
   Each file already holds that page's words, title and description, so Google and answer engines can read
   it without running code. The page then redraws itself from js/ as usual. Settings: tools/site.config.json. */
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';
import { ROOT, config, page, routes, siteData, redirectLines } from './lib.mjs';
import crypto from 'node:crypto';
import { schemaFor } from './schema.mjs';
import { toMarkdown } from './markdown.mjs';

const cfg = config();
const SITE = cfg.origin + cfg.base;
const scripts = ['js/imgmeta.js', 'js/data.js', 'js/seo.js', 'js/site.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8'));
const problems = [];
const mdOf = {};   // each page's Markdown copy, filled while the pages are drawn

/* Draw one page the way a browser would, and return its finished HTML. */
function render(route, { noindex = false } = {}) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/^Not implemented:/.test(e.message)) problems.push(`${route || 'home'}: ${e.message}`); });   // only jsdom's own "Not implemented: ..." is expected
  // site.js catches drawing errors and logs them, so a broken section or page would otherwise pass unseen.
  vc.on('error', (...a) => problems.push(`${route || 'home'}: console.error: ${a.map(x => (x && x.stack) || String(x)).join(' ').split('\n')[0]}`));
  const html = page({ base: cfg.base, site: SITE, index: cfg.index && !noindex });
  const dom = new JSDOM(html, { url: `${SITE}${route ? route + '/' : ''}?team=off`, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  // Things a real browser has that this one does not.
  w.HTMLMediaElement.prototype.play = () => Promise.resolve();
  w.HTMLMediaElement.prototype.pause = () => {};
  w.HTMLMediaElement.prototype.load = () => {};
  w.scrollTo = () => {};
  w.Element.prototype.scrollIntoView = () => {};
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  // The same page from every build: the hero's first clip is a random pick per visit, so the built page would show a new
  // clip each time and the home page would claim "changed today" in the sitemap after every build. Visitors still get a random one.
  w.Math.random = () => 0;
  // One run, like separate <script> tags sharing the page.
  try { w.eval(scripts.join('\n;\n') + '\n;window.__sdhRoute = () => (typeof App === "object" && App.route ? App.route.name : "");'); } catch (e) { problems.push(`${route || 'home'}: ${e.message}`); }
  const doc = w.document;
  doc.documentElement.classList.remove('site-ready');
  if (!doc.documentElement.className) doc.documentElement.removeAttribute('class');
  // The top video is picked in the visitor's browser (random start, file sized to their screen), so the saved page
  // only shows the still frame and does not start downloading a clip the page is about to swap out.
  doc.querySelectorAll('.hero-video video').forEach(v => { v.removeAttribute('src'); v.setAttribute('preload', 'none'); });
  // Link previews (WhatsApp, iMessage, Facebook) skip a picture over about 300 KB. A big photo has a 1200x630 copy in
  // assets/share/og/ with the same file name (made once, see README); the share tags point at that copy when it exists.
  doc.querySelectorAll('meta[property="og:image"], meta[name="twitter:image"]').forEach(m => {
    const u = m.getAttribute('content') || '';
    if (!u.startsWith(`${SITE}assets/img/`)) return;
    const copy = `assets/share/og/${u.slice(`${SITE}assets/img/`.length)}`;
    if (fs.existsSync(path.join(ROOT, copy))) m.setAttribute('content', SITE + copy);
  });
  // The home headline is italic. Without this the italic font arrives late and the headline is redrawn (slow phones: about 2 seconds later).
  if (!route) doc.querySelector('link[rel="preload"][as="font"]')?.insertAdjacentHTML('afterend', '<link rel="preload" href="assets/fonts/jost-italic-latin.woff2" as="font" type="font/woff2" crossorigin>');
  const drawnAs = typeof w.__sdhRoute === 'function' ? w.__sdhRoute() : '';
  if (drawnAs === 'not-found' && route !== 'page-not-found') problems.push(`${route || 'home'}: drew as "page not found" (an error while drawing it, see above)`);
  if (!doc.querySelector('main')) throw new Error(`${route || 'home'}: the page did not draw (no <main>). ${problems.slice(-3).join(' | ')}`);
  if (!noindex) mdOf[route] = toMarkdown(doc.querySelector('main'), `${SITE}${route ? route + '/' : ''}`, SITE);
  // data-t is the moment the form was drawn (a spam check made fresh on every visit); saving it would
  // make every page look changed on every build.
  // Cloudflare hides email addresses behind a script, so AI and search crawlers that run no code read "[email protected]".
  // These two comments switch that off for the page (the addresses are already public in the page's business details).
  return dom.serialize().replace(/ data-t="\d+"/g, '')   // the page's own timers are left to run out; the build exits when done
    .replace(/<body[^>]*>/, '$&<!--email_off-->').replace('</body>', '<!--/email_off--></body>');
}

/* Remove the page files the last build made, so a deleted page does not linger. */
const manifestFile = path.join(ROOT, 'tools/generated.json');

const written = [];
const old = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : [];   // what the last build made
const write = (rel, text) => {
  const abs = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, text);
  written.push(rel);
};

const list = routes();
const data = siteData();
const C = data.DEFAULT_CONTENT;
const unesc = t => t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const SUFFIX = ' | Spaces Designer Homes';
const roomName = k => (data.CATS.find(c => c[0] === k) || [])[1] || k;
/* Short page name for breadcrumbs and llms.txt, from the site's own data (the search title is longer on purpose). */
function nameOf(p) {
  const [top, id, room] = p.split('/');
  if (top === 'projects' && id) { const h = data.PROJECTS.find(x => x.id === id); return h ? (room ? `${roomName(room)}, ${h.name}` : h.name) : p; }
  if (top === 'team' && id) return (C.team.find(m => m.id === id) || {}).name || p;
  if (top === 'blog' && id) return (C.posts.find(x => x.id === id) || {}).title || p;
  return seoName(p);
}
const seoName = p => new JSDOM('').window.eval(scripts[0] + ';' + scripts[1] + ';' + scripts[2] + ';SDH_SEO.name(' + JSON.stringify(p) + ')');
const pages = {};
const html = {};
list.forEach(r => {
  html[r.path] = render(r.path);
  const title = unesc((html[r.path].match(/<title>([^<]*)<\/title>/) || [])[1] || '');
  pages[r.path] = {
    title,
    name: nameOf(r.path) || title.replace(SUFFIX, ''),
    desc: unesc((html[r.path].match(/<meta name="description" content="([^"]*)"/) || [])[1] || ''),
  };
});
const mdUrl = p => `${SITE}${p ? p + '/' : ''}index.md`;
// Page labels for answer engines and the Markdown copy's address go in last, once every page's title is known (breadcrumbs need the parents').
// (Made for every page before anything is written: a label naming a missing photo or person stops the build here.)
const ldOf = Object.fromEntries(list.map(r => [r.path, schemaFor(r.path, data, SITE, pages)]));
// A clean Markdown copy of every page (example: /custom-homes/index.md), for AI tools that read text, not code.
const mdPage = r => {
  const body = mdOf[r.path].replace(/^(!\[[^\n]*\n+)+/, '');   // a photo above the heading is dropped; the heading comes first
  const h1 = /^# /m.test(body);
  return `${h1 ? '' : `# ${pages[r.path].name}\n\n`}Source: ${SITE}${r.path ? r.path + '/' : ''}\n\n${body}\n`;
};
const mdText = Object.fromEntries(list.map(r => [r.path, mdPage(r)]));
// Shown by GitHub Pages for any address that has no file. It still draws the right page if the address is real.
const notFoundHtml = render('page-not-found', { noindex: true }).replace(/<link rel="canonical"[^>]*>\n?/, '');

// Nothing has been written yet. If any page failed to draw or logged an error, stop here: a failed build leaves every
// file exactly as it was (the problems are listed; fix them and build again).
if (problems.length) {
  console.log(`\n${problems.length} problem(s), so nothing was written:\n` + [...new Set(problems)].slice(0, 20).join('\n'));
  process.exit(1);
}
list.forEach(r => {
  const alt = `<link rel="alternate" type="text/markdown" href="${mdUrl(r.path)}" title="Markdown copy of this page">`;
  const ld = ldOf[r.path];
  write(r.path ? `${r.path}/index.html` : 'index.html', html[r.path].replace('</head>', `${alt}\n${ld ? ld + '\n' : ''}</head>`));
});
list.forEach(r => write(r.path ? `${r.path}/index.md` : 'index.md', mdText[r.path]));
write('404.html', notFoundHtml);

/* Sitemap. lastmod is the day a page's own words or photos last changed, not the day of the last build: tools/lastmod.json keeps
   a fingerprint and a date per page, and a page's date moves to today only when its fingerprint changes. The fingerprint ignores
   the cache-busting ?v= numbers, the site address, the preview/live base folder, the search-hiding tag, the security-policy tag and the HubSpot snippet (live only), so a CSS tweak or a preview-vs-live build
   does not make every page look new. Commit tools/lastmod.json with the build. Project pages list their photos. */
const today = new Date().toISOString().slice(0, 10);
const lmFile = path.join(ROOT, 'tools/lastmod.json');
const lmOld = fs.existsSync(lmFile) ? JSON.parse(fs.readFileSync(lmFile, 'utf8')) : {};
const lmNew = {};
const fingerprint = html => {
  // The HubSpot setting and the footer cookie button are on the live build only and are not page words.
  let t = html.replace(/&quot;hub&quot;:&quot;[^&]*&quot;,/g, '').replace(/<button class="linklike" type="button" data-cookie-choices[^>]*>[^<]*<\/button>/g, '').replace(/\?v=[0-9a-f]{8}/g, '').split(SITE).join('@SITE@');
  if (cfg.base !== '/') t = t.split(cfg.base).join('/');
  return crypto.createHash('sha1').update(t.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/g, '').replace(/<!-- Start of HubSpot Embed Code -->[\s\S]*?<!-- End of HubSpot Embed Code -->\n?/g, '').replace(/<meta name="robots"[^>]*>\n?/g, '')).digest('hex').slice(0, 12);
};
const lastmod = file => {
  const h = fingerprint(fs.readFileSync(path.join(ROOT, file), 'utf8'));
  const prev = lmOld[file];
  const d = prev && prev.h === h ? prev.d : today;
  lmNew[file] = { h, d };
  return d;
};
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const photosOf = r => { const [top, id, room] = r.path.split('/'); return top === 'projects' && id ? data.PHOTOS.filter(p => p.project === id && (!room || p.cat === room)) : []; };   // a room page lists only that room's photos
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${list.map(r => `  <url><loc>${SITE}${r.path ? r.path + '/' : ''}</loc><lastmod>${lastmod(r.path ? `${r.path}/index.html` : 'index.html')}</lastmod>${photosOf(r).map(p => `<image:image><image:loc>${esc(SITE + data.IMG + p.src)}</image:loc></image:image>`).join('')}</url>`).join('\n')}
</urlset>
`);
if (process.env.SDH_NO_LASTMOD_SAVE !== '1') fs.writeFileSync(lmFile, JSON.stringify(lmNew, null, 1) + '\n');   // so the next build can tell which pages really changed
// Answer-engine crawlers are named on purpose, so a later "block bots" setting at the host cannot silently catch them.
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot'];
// Content Signals (contentsignals.org, read by Cloudflare): what the page may be used for. Flip it in tools/site.config.json ("contentSignal").
const signal = cfg.contentSignal === undefined ? 'search=yes, ai-input=yes, ai-train=no' : cfg.contentSignal;
const sig = signal ? `Content-Signal: ${signal}\n` : '';
write('robots.txt', cfg.index
  ? `User-agent: *\n${sig}Allow: /\n\n${AI_BOTS.map(b => `User-agent: ${b}`).join('\n')}\n${sig}Allow: /\n\nSitemap: ${SITE}sitemap.xml\n`
  : 'User-agent: *\nDisallow: /\n');

/* A plain-text map of the site for AI tools (llmstxt.org). Built only from the site's own words. */
const line = r => `- [${pages[r].name}](${SITE}${r ? r + '/' : ''}index.md): ${pages[r].desc}`;
const group = pre => list.filter(r => !r.room && r.path.startsWith(pre + '/')).map(r => line(r.path)).join('\n');
const MAIN = ['design-build', 'home-design', 'custom-homes', 'lake-homes', 'additions', 'remodeling', 'studio', 'projects', 'areas', 'about', 'team', 'awards', 'faq', 'blog', 'contact'];
write('llms.txt', `# ${C.biz.name}

> ${C.footer.blurb}

${C.voice.facts.introBody.replace(/\s*Every photo on this page[^.]*\./, '')}

- Phone: ${C.biz.phone}
- Email: ${C.biz.email}
- Design Studio: ${C.biz.street}, ${C.biz.city}
- Award: ${C.awards.award}, ${C.awards.awardDetail}
- Ratings: ${C.awards.proof.slice(0, 2).map(x => `${x.big} ${x.label}`).join(', ')}
- Service area: ${C.pages.serviceTowns.join(', ')}. Counties: ${C.pages.serviceCounties}
- Every page below is a clean Markdown copy of the page on the site. The same pages as normal web pages: ${SITE}
- All of it in one file: ${SITE}llms-full.txt

## Main pages

${MAIN.map(line).join('\n')}

## Common questions

${[...C.faq, ...(C.pages.designbuild.faq || [])].map(f => `### ${f.q}\n\n${f.a}`).join('\n\n')}

## Blog

${group('blog')}

## Where we build

${group('areas')}

## Projects

${group('projects')}

## Team

${group('team')}

## Optional

- [Spaces University](${SITE}university/index.md): ${pages.university.desc}
- [Privacy Policy](${SITE}privacy-policy/index.md): ${pages['privacy-policy'].desc}
- [Terms of Use](${SITE}terms/index.md): ${pages.terms.desc}
`);
// Every page's text in one file (room-by-room photo pages left out: they only repeat the project page).
write('llms-full.txt', `# ${C.biz.name}: full site text\n\nSource: ${SITE}\n\n${list.filter(r => !r.room).map(r => `---\n\n${mdPage(r).replace(/^# (.*)$/m, '# $1')}`).join('\n')}`);
write('.nojekyll', '');

/* Cloudflare Pages reads these two files (GitHub Pages ignores them). Written only for the real domain. */
if (cfg.base === '/') {
  const lines = redirectLines(JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/redirects.json'), 'utf8')));
  write('_redirects', `# Old WordPress addresses to the new pages, then the QR code short links (made by tools/build.mjs from tools/redirects.json)\n${lines.join('\n')}\n`);
  // HTTPS-only for a year (no subdomains, so mail and other services are never affected). The page's CSS and
  // scripts are always linked with ?v=<hash of their content>, so browsers may keep them a year: any edit changes the address.
  if (cfg.hubspotForms && cfg.hubspotId) {   // the forms' own-address route, for browsers that block HubSpot (tools/lead-worker.js)
    write('_worker.js', fs.readFileSync(path.join(ROOT, 'tools/lead-worker.js'), 'utf8').replace('__FORMS__', JSON.stringify({ portal: String(cfg.hubspotId), ...cfg.hubspotForms })));
    write('_routes.json', JSON.stringify({ version: 1, include: ['/api/lead'], exclude: [] }));
  }
  write('_headers', `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Strict-Transport-Security: max-age=31536000\n\n/assets/*\n  Cache-Control: public, max-age=604800\n\n/css/*\n  Cache-Control: public, max-age=31536000, immutable\n\n/js/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
}
if (cfg.index && cfg.indexNowKey) write(`${cfg.indexNowKey}.txt`, cfg.indexNowKey);   // proves to IndexNow the site is ours
// Last: remove what the last build made and this one did not (a deleted page must not linger). Done after every
// new file is written, so a build that stops part way never leaves the site with fewer pages than before.
const keep = new Set(written);
old.filter(f => !keep.has(f)).forEach(f => {
  const abs = path.join(ROOT, f);
  if (abs.startsWith(ROOT + path.sep) && fs.existsSync(abs)) fs.rmSync(abs);
  for (let d = path.dirname(abs); d !== ROOT && d.startsWith(ROOT); d = path.dirname(d)) {
    try { fs.rmdirSync(d); } catch { break; }   // only removes folders that are now empty
  }
});
fs.writeFileSync(manifestFile, JSON.stringify(written, null, 1) + '\n');

console.log(`Built ${list.length} pages (each with a .md copy) + 404, sitemap, robots, llms.txt, llms-full.txt for ${SITE}${cfg.index ? '' : ' (preview: hidden from search)'}`);
if (problems.length) console.log(`\n${problems.length} problem(s):\n` + [...new Set(problems)].slice(0, 20).join('\n'));
process.exit(problems.length ? 1 : 0);
