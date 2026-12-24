/* Tests what a visitor's browser does after a page arrives, with no internet: node tools/test-pages.mjs (exits 1 on any failure).
   Every page starts invisible and fades in once the fonts and the first photo are ready (tools/template.html, App.boot in js/site.js).
   These tests prove it waits for both, and always becomes visible: when the fonts or the photo never finish loading, when the photo
   fails, when a page crashes while drawing, and on every kind of page. Each page also runs for a few seconds after a scroll and a
   click (its timers and handlers) and fails on any script error, which the build cannot see: it saves each page the moment it is
   drawn. The hero video's clip queue is tested in tools/test-analytics.mjs. */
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
// change(code) plants a fault in the site's code for one visit.
function visit(urlPath = '/', before = () => {}, change = c => c) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/^Not implemented:/.test(e.message)) errors.push(e.message); });
  vc.on('error', (...a) => errors.push(a.map(String).join(' ')));
  const dom = new JSDOM(html, { url: `https://spacesdesignerhomes.com${urlPath}?team=off`, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.load = () => {};
  w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  // A browser has fonts and photo decoding; jsdom has neither, so give every visit ready ones (a test's before() can change them).
  fontsThat(Promise.resolve())(w); w.HTMLImageElement.prototype.decode = () => Promise.resolve();
  before(w);
  try { w.eval(change(code) + '\n;window.__route = () => (App.route && App.route.name) || "";'); } catch (e) { errors.push(e.message); }
  opened.push(w);
  return { w, errors, ready: () => w.document.documentElement.classList.contains('site-ready'), route: () => (w.__route ? w.__route() : '') };
}
// Replaces text that must be there exactly once, so a planted fault can never quietly miss.
const plant = (c, find, put) => { if (c.split(find).length !== 2) throw new Error(`test setup: "${find}" is not in the site code exactly once`); return c.replace(find, put); };
const fontsThat = ready => w => Object.defineProperty(w.document, 'fonts', { value: { ready }, configurable: true });

try {
  // Each case is checked a moment after it opens, well before its 1.8-second fallback, so a slow machine cannot blur the two.
  const never = () => new Promise(() => {});
  const failing = w => { w.HTMLImageElement.prototype.decode = () => { decodes++; return Promise.reject(new Error('decode failed')); }; };
  let decodes = 0;
  // 1. Fonts still loading: the page is held back (and shows anyway after the fallback, checked at the end).
  const slowFonts = visit('/', fontsThat(never()));
  await sleep(20); ok(!slowFonts.ready(), 'fonts still loading: the page is held back for now');
  // 2. The first photo still loading: the page is held back too.
  const slowPhoto = visit('/', w => { w.HTMLImageElement.prototype.decode = never; });
  ok(!!slowPhoto.w.document.querySelector('#site .slide.on img, #site .hero img'), 'home: there is a first photo for the fade-in to wait for');
  await sleep(20); ok(!slowPhoto.ready(), 'first photo still loading: the page is held back for now');
  // 3. The first photo fails while the fonts still load: the failure does not cut the font wait short.
  const badPhotoSlowFonts = visit('/', w => { fontsThat(never())(w); failing(w); });
  await sleep(20); ok(!badPhotoSlowFonts.ready(), 'a photo that fails while the fonts still load: the page still waits for the fonts');
  // 4. The first photo fails, fonts ready: the page shows at once.
  decodes = 0;
  const badPhoto = visit('/', failing);
  ok(decodes > 0, 'home: the fade-in really waits on the first photo (it asked the photo to decode)', `${decodes} calls`);
  await sleep(20); ok(badPhoto.ready(), 'first photo fails to load: the page shows at once');
  // 5. Fonts and photo ready: the page shows at once, without waiting for the fallback.
  const quick = visit('/');
  await sleep(20); ok(quick.ready(), 'fonts and first photo ready: the page shows at once');

  // 6. A page that crashes while drawing on first load: the visitor gets the "page not found" page, visible, never a blank screen.
  const crashFaq = c => plant(c, 'function faqPage() {', "function faqPage() { throw new Error('planted faq crash');");
  const crash = visit('/faq/', () => {}, crashFaq);
  // 7. Even the "page not found" page crashes: the page still becomes visible instead of staying held back.
  const crash2 = visit('/faq/', () => {}, c => plant(crashFaq(c), 'function notFoundPage() {', "function notFoundPage() { throw new Error('planted not-found crash');"));
  await sleep(100);
  ok(crash.route() === 'not-found' && !!crash.w.document.querySelector('#site main .not-found'), 'a page that crashes on first load: the visitor gets the "page not found" page', `route "${crash.route()}"`);
  ok(crash.ready(), 'a page that crashes on first load: it is visible at once');
  ok(crash.errors.some(e => /planted faq crash/.test(e)), 'a page that crashes on first load: the error is logged, not hidden', crash.errors.join(' | '));
  ok(crash2.ready(), '"page not found" crashing too: the page is still not held back');
  ok(['planted faq crash', 'planted not-found crash'].every(t => crash2.errors.some(e => e.includes(t))), '"page not found" crashing too: both errors are logged', crash2.errors.join(' | '));

  // 8. Every kind of page, run for a few seconds with a scroll and a click, as a visitor would.
  const paths = ['/', '/about/', '/custom-homes/', '/additions/', '/design-build/', '/home-design/', '/projects/', '/projects/holland-cottage/', '/projects/holland-cottage/Kitchen/',
    '/blog/', '/blog/what-does-it-cost/', '/faq/', '/contact/', '/team/', '/team/tracy/', '/privacy-policy/'];
  const runs = paths.map(p => [p, visit(p)]);
  await sleep(150);
  runs.forEach(([, v]) => { v.w.document.dispatchEvent(new v.w.Event('scroll')); v.w.dispatchEvent(new v.w.Event('scroll')); v.w.document.body.dispatchEvent(new v.w.MouseEvent('click', { bubbles: true })); });
  await sleep(2600);   // past the 1.8-second fallback, the 2-second video check and the 150 ms scroll save

  [[slowFonts, 'fonts that never finish'], [slowPhoto, 'a photo that never finishes'], [badPhotoSlowFonts, 'a failed photo and fonts that never finish']]
    .forEach(([v, what]) => ok(v.ready(), `${what}: the page still shows after the fallback`));
  runs.forEach(([p, v]) => {
    const r = v.route();   // the home page's route name is ''; every other page has its own name, never 'not-found'
    ok((p === '/' ? r === '' : r && r !== 'not-found') && !!v.w.document.querySelector('#site main'), `${p}: draws its own page`, `route "${r}"`);
    ok(v.ready(), `${p}: becomes visible`);
    ok(v.errors.length === 0, `${p}: no script errors in its first seconds`, v.errors.slice(0, 3).join(' | '));
  });
  [slowFonts, slowPhoto, badPhotoSlowFonts, badPhoto, quick].forEach((v, i) => ok(v.errors.length === 0, `fade-in case ${i + 1}: no script errors`, v.errors.slice(0, 3).join(' | ')));
  ok(unhandled.length === 0, 'no promise failed with nobody handling it', unhandled.slice(0, 3).join(' | '));
} catch (e) {
  ok(false, 'test run finished without an unexpected error', e.stack || e.message);
} finally {
  opened.forEach(w => { try { w.close(); } catch { /* already closed */ } });
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
