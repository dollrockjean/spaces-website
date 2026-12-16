/* Tests what a visitor's browser does after a page arrives, with no internet: node tools/test-pages.mjs (exits 1 on any failure).
   Every page starts invisible and fades in once the fonts and the first photo are ready (tools/template.html, App.boot in js/site.js).
   These tests prove it always becomes visible: when the fonts never finish loading, when the first photo fails, and on every kind
   of page. Each page also runs for a few seconds (its timers, the page-load handler, the hero video queue) and fails on any script
   error. The build cannot see those: it saves each page the moment it is drawn. */
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';
import { ROOT, page } from './lib.mjs';

let failed = 0, passed = 0;
const ok = (c, name, extra = '') => { c ? passed++ : failed++; console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${c ? '' : '  ' + String(extra).slice(0, 600)}`); };
const code = ['js/imgmeta.js', 'js/data.js', 'js/seo.js', 'js/site.js', 'js/analytics.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const html = page({ base: '/', site: 'https://spacesdesignerhomes.com/', index: true });
const opened = [];
// A promise that fails with nobody handling it would crash this test midway; count it as a plainly named failure instead.
const unhandled = [];
process.on('unhandledRejection', e => unhandled.push(String((e && e.message) || e)));

// before(w) runs before the site's scripts, to set up a browser feature the way a test needs it.
function visit(urlPath = '/', before = () => {}) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/^Not implemented:/.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(String).join(' ')));
  const dom = new JSDOM(html, { url: `https://spacesdesignerhomes.com${urlPath}?team=off`, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.load = () => {};
  w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  before(w);
  try { w.eval(code + '\n;window.__route = () => (App.route && App.route.name) || "";'); } catch (e) { errors.push(e.message); }
  opened.push(w);
  return { w, errors, ready: () => w.document.documentElement.classList.contains('site-ready'), route: () => (w.__route ? w.__route() : '') };
}
const fontsThat = ready => w => Object.defineProperty(w.document, 'fonts', { value: { ready }, configurable: true });

try {
  // 1. The fonts never finish loading: the page waits for them, then shows anyway (the 1.8-second fallback in App.boot).
  const slowFonts = visit('/', fontsThat(new Promise(() => {})));
  // 2. The first photo fails to decode: the page shows at once instead of waiting.
  let decodes = 0;
  const badPhoto = visit('/', w => { fontsThat(Promise.resolve())(w); w.HTMLImageElement.prototype.decode = () => { decodes++; return Promise.reject(new Error('decode failed')); }; });
  ok(decodes > 0, 'home: the fade-in really waits on the first photo (it asked the photo to decode)', `${decodes} calls`);
  // 3. Fonts and photo ready: the page shows at once, without waiting for the fallback.
  const quick = visit('/', w => { fontsThat(Promise.resolve())(w); w.HTMLImageElement.prototype.decode = () => Promise.resolve(); });
  const firstPhoto = quick.w.document.querySelector('#site .slide.on img, #site .hero img');
  ok(!!firstPhoto, 'home: there is a first photo for the fade-in to wait for');
  await sleep(100);
  ok(!slowFonts.ready(), 'fonts still loading: the page is held back for now');
  ok(badPhoto.ready(), 'first photo fails to load: the page shows at once');
  ok(quick.ready(), 'fonts and first photo ready: the page shows at once');

  // 4. Every kind of page, run for a few seconds with a scroll and a click, as a visitor would.
  const paths = ['/', '/about/', '/custom-homes/', '/additions/', '/design-build/', '/projects/', '/projects/holland-cottage/', '/projects/holland-cottage/Kitchen/',
    '/blog/', '/blog/what-does-it-cost/', '/faq/', '/contact/', '/team/', '/team/tracy/', '/privacy-policy/'];
  const runs = paths.map(p => [p, visit(p)]);
  await sleep(150);
  runs.forEach(([, v]) => { v.w.document.dispatchEvent(new v.w.Event('scroll')); v.w.document.body.dispatchEvent(new v.w.MouseEvent('click', { bubbles: true })); });
  await sleep(2600);   // past the 1.8-second fallback, the 2-second video check and the 150 ms scroll save

  ok(slowFonts.ready(), 'fonts that never finish: the page still shows after the fallback');
  runs.forEach(([p, v]) => {
    const r = v.route();   // the home page's route name is ''; every other page has its own name, never 'not-found'
    ok((p === '/' ? r === '' : r && r !== 'not-found') && !!v.w.document.querySelector('#site main'), `${p}: draws its own page`, `route "${r}"`);
    ok(v.ready(), `${p}: becomes visible`);
    ok(v.errors.length === 0, `${p}: no script errors in its first seconds`, v.errors.slice(0, 3).join(' | '));
  });
  [slowFonts, badPhoto, quick].forEach((v, i) => ok(v.errors.length === 0, `fade-in case ${i + 1}: no script errors`, v.errors.slice(0, 3).join(' | ')));
  ok(unhandled.length === 0, 'no promise failed with nobody handling it', unhandled.slice(0, 3).join(' | '));
} catch (e) {
  ok(false, 'test run finished without an unexpected error', e.stack || e.message);
} finally {
  opened.forEach(w => { try { w.close(); } catch { /* already closed */ } });
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
