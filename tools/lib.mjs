/* Shared by build.mjs (makes the page files) and serve.mjs (local test server). */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/* Settings come from tools/site.config.json (or the file named in SDH_CONFIG, to rehearse launch day without touching
   the real file). A host can override three of them without a code change (Cloudflare Pages: Settings > Variables):
   SITE_ORIGIN, SITE_BASE and SITE_INDEX (1 = let search engines in). */
export const config = () => {
  const cfg = JSON.parse(fs.readFileSync(process.env.SDH_CONFIG || path.join(ROOT, 'tools/site.config.json'), 'utf8'));
  const env = process.env;
  const checkOrigin = c => { try { new URL(c.origin); } catch { throw new Error(`site address is not a valid URL: "${c.origin}" (tools/site.config.json "origin" or SITE_ORIGIN)`); } return c; };
  if (env.SITE_ORIGIN) cfg.origin = env.SITE_ORIGIN.replace(/\/$/, '');
  if (env.SITE_BASE) cfg.base = env.SITE_BASE;
  if (env.SITE_INDEX !== undefined && env.SITE_INDEX !== '') cfg.index = /^(1|true|yes)$/i.test(env.SITE_INDEX);
  return checkOrigin(cfg);
};
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

/* A short fingerprint of the code, so visitors always get the newest files (replaces bumping ?v= by hand). */
export function version(readFile = read) {   // readFile: lets tools/check-seo.mjs prove line endings don't change it
  const h = crypto.createHash('sha1');
  ['css/site.css', 'css/editor.css', 'js/imgmeta.js', 'js/data.js', 'js/seo.js', 'js/site.js', 'js/analytics.js', 'js/editor.js'].forEach(f => h.update(readFile(f).replace(/\r\n/g, '\n'))); // same code on Mac and Windows (CRLF checkouts)
  return h.digest('hex').slice(0, 8);
}

/* The page template with its {{...}} parts filled in. site = full address of the site's home, ending in "/". */
export function page({ base, site, index }) {
  const cfg = config();
  return read('tools/template.html')
    .replaceAll('{{CSP}}', csp(cfg))
    .replaceAll('{{CONFIG}}', configMeta(cfg))
    .replaceAll('{{BASE}}', base)
    .replaceAll('{{SITE}}', site)
    .replaceAll('{{V}}', version())
    .replaceAll('{{ROBOTS}}', index ? '' : '<meta name="robots" content="noindex">\n')
    .replaceAll('{{HUBSPOT}}', hubspotTag(cfg));
}

/* HubSpot tracking (Tim's code). Loads for every visitor, but only in the build for the real domain:
   the github.io preview and local tests never report visits to HubSpot. */
export const hubspotOn = cfg => {
  if (!cfg.hubspotId || !cfg.hubspotHost) return false;
  try { return (cfg.analyticsHosts || []).includes(new URL(cfg.origin).host); } catch { return false; }
};
export const hubspotTag = cfg => hubspotOn(cfg)
  ? `<!-- Start of HubSpot Embed Code -->\n<script id="hs-script-loader" async defer src="https://${cfg.hubspotHost}/${cfg.hubspotId}.js"></script>\n<!-- End of HubSpot Embed Code -->\n`
  : '';

/* Which other sites the page may talk to. Analytics addresses are only allowed once an analytics id is set. */
export function csp(cfg) {
  const tracking = !!(cfg.ga4Id || cfg.clarityId);
  const hs = hubspotOn(cfg);
  const origin = u => { try { return new URL(u).origin; } catch { return ''; } };
  const form = origin(cfg.formEndpoint || '');
  // HubSpot's own list of what its tracking code, cookie banner and form capture talk to.
  const hsScript = ['https://*.hs-scripts.com', 'https://*.hs-analytics.net', 'https://*.hs-banner.com', 'https://*.hscollectedforms.net', 'https://*.hsadspixel.net', 'https://*.hubspot.com', 'https://*.usemessages.com', 'https://*.hsforms.net'];
  const hsConnect = ['https://*.hubspot.com', 'https://*.hs-banner.com', 'https://*.hscollectedforms.net', 'https://*.hsforms.com', 'https://*.hubapi.com', 'https://*.hs-analytics.net', 'https://*.hsappstatic.net'];
  const hsImg = ['https://*.hubspot.com', 'https://*.hsforms.com', 'https://*.hs-banner.com', 'https://*.hsappstatic.net', 'https://*.hubspot.net'];
  const script = ["'self'", ...(tracking ? ['https://www.googletagmanager.com', 'https://www.clarity.ms', 'https://scripts.clarity.ms'] : []), ...(hs ? hsScript : [])];
  const connect = ["'self'", 'https://script.google.com', 'https://script.googleusercontent.com', ...(form && !/script\.google\.com$/.test(form) ? [form] : []),
    ...(tracking ? ['https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://*.googletagmanager.com', 'https://*.clarity.ms', 'https://c.bing.com'] : []), ...(hs ? hsConnect : []), ...(cfg.hubspotForms ? ['https://api.hsforms.com'] : [])];
  const img = ["'self'", 'data:', 'blob:', ...(tracking ? ['https://*.google-analytics.com', 'https://*.googletagmanager.com', 'https://*.clarity.ms', 'https://c.bing.com'] : []), ...(hs ? hsImg : [])];
  const frame = ['https://www.youtube-nocookie.com', 'https://player.vimeo.com', ...(hs ? ['https://*.hubspot.com', 'https://*.hsforms.net', 'https://*.hsforms.com'] : [])];
  return `default-src 'self'; script-src ${script.join(' ')}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src ${img.join(' ')}; media-src 'self' https:; frame-src ${frame.join(' ')}; connect-src ${connect.join(' ')}; form-action 'self'; base-uri 'self'; object-src 'none'`;
}

/* Cloudflare Pages _redirects lines from tools/redirects.json: old WordPress pages (301, permanent),
   then the printed QR short links (302, so a target can change later), then any other /go/ address to the home page. */
export function redirectLines(r) {
  const both = (from, to, code) => {
    const bare = from.length > 1 ? from.replace(/\/$/, '') : from;
    const froms = code === 302 && bare !== '/' ? [bare, bare + '/'] : [from, bare];
    return [...new Set(froms)].map(f => `${f} ${to} ${code}`);
  };
  return [
    ...(r.redirects || []).flatMap(([from, to]) => both(from, to, 301)),
    ...(r.qr || []).flatMap(([from, to]) => both(from, to, 302)),
    ...((r.qr || []).length ? ['/go / 302', '/go/* / 302'] : []),
  ];
}

/* The few settings the page's own code reads (form address, analytics ids). Nothing secret: all of it is public by design. */
export function configMeta(cfg) {
  const hsf = cfg.hubspotForms && cfg.hubspotId ? { portal: String(cfg.hubspotId), ...cfg.hubspotForms } : undefined;
  const j = JSON.stringify({ form: cfg.formEndpoint || '', ...(hsf ? { hs: hsf } : {}), ga4: cfg.ga4Id || '', clarity: cfg.clarityId || '', hosts: cfg.analyticsHosts || [] });
  return `<meta name="sdh-config" content="${j.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">`;
}

/* The site's default words and photos from js/data.js, read without a browser. */
export function siteData() {
  const ctx = vm.createContext({});
  return vm.runInContext(read('js/data.js') + '\n;({ IMG, PHOTOS, PROJECTS, CATS, KINDS, DEFAULT_CONTENT })', ctx);
}

/* Every page address the site has, worked out from js/data.js. room: true for the small room-by-room pages. */
export function routes() {
  const d = siteData();
  const list = ['', 'build', 'about-us', 'design-build', 'custom-homes', 'lake-homes', 'additions', 'remodeling', 'projects', 'studio', 'about', 'team', 'awards', 'blog', 'faq', 'university', 'areas', 'contact', 'privacy-policy', 'terms']
    .map(p => ({ path: p }));
  d.PROJECTS.forEach(h => {
    const photos = d.PHOTOS.filter(p => p.project === h.id);
    if (!photos.length) return;
    list.push({ path: `projects/${h.id}` });
    d.CATS.forEach(([k]) => { if (photos.some(p => p.cat === k)) list.push({ path: `projects/${h.id}/${k}`, room: true }); });
  });
  d.DEFAULT_CONTENT.team.forEach(m => list.push({ path: `team/${m.id}` }));
  d.DEFAULT_CONTENT.posts.forEach(p => list.push({ path: `blog/${p.id}` }));
  (d.DEFAULT_CONTENT.areas || []).forEach(a => list.push({ path: `areas/${a.id}` }));
  return list;
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain' };
export const typeOf = f => TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream';
