/* Accessibility checks, no browser needed.
   1. Every built page (tools/generated.json and 404.html): one h1 and one main, no skipped heading levels,
      no repeated ids, every photo has alt text, every button, link and form field has a name,
      nothing you can tab to hides inside aria-hidden, no tabindex above 0, the skip link has a target.
   2. The home page in a pretend browser: the moving top (drone video) has a pause button that really pauses,
      says what it does, and stays paused; a visitor who asked for less motion gets the still photo and no button.
   3. The phone menu: while it is open, the page behind it can't be reached; closing it gives the page back.
   Run: node tools/build.mjs && node tools/test-a11y.mjs     (exits 1 if anything fails) */
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';
import { ROOT, page } from './lib.mjs';

let failed = 0, passed = 0;
const ok = (cond, name, extra = '') => { cond ? passed++ : failed++; if (!cond || process.env.VERBOSE) console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${cond ? '' : '  ' + extra}`); };

/* ---------- 1. every built page ---------- */
const files = [...JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/generated.json'), 'utf8')).filter(f => f.endsWith('.html')), '404.html']
  .filter((f, i, a) => a.indexOf(f) === i);
const FOCUSABLE = 'a[href], button, input:not([type="hidden"]), select, textarea, iframe, [tabindex]';
const nameOf = (el, doc) => {
  const by = el.getAttribute('aria-labelledby');
  if (by) return by.split(/\s+/).map(id => (doc.getElementById(id) || {}).textContent || '').join(' ').trim();
  return (el.getAttribute('aria-label') || el.textContent || [...el.querySelectorAll('img[alt]')].map(i => i.getAttribute('alt')).join(' ') || el.getAttribute('title') || '').trim();
};
let pagesChecked = 0;
for (const f of files) {
  const file = path.join(ROOT, f);
  if (!fs.existsSync(file)) { ok(false, `${f}: built page exists`, 'run node tools/build.mjs first'); continue; }
  const doc = new JSDOM(fs.readFileSync(file, 'utf8')).window.document;
  const body = doc.body;
  const where = f.replace(/index\.html$/, '') || 'home';
  pagesChecked++;
  ok(!!doc.documentElement.getAttribute('lang'), `${where}: page says its language`);
  ok(body.querySelectorAll('h1').length === 1, `${where}: exactly one h1`, `found ${body.querySelectorAll('h1').length}`);
  ok(body.querySelectorAll('main').length === 1, `${where}: exactly one main`);
  const levels = [...body.querySelectorAll('h1, h2, h3, h4, h5, h6')].map(h => +h.tagName[1]);
  const skip = levels.findIndex((l, i) => i && l > levels[i - 1] + 1);
  ok(skip < 0, `${where}: no skipped heading levels`, skip >= 0 ? `h${levels[skip - 1]} then h${levels[skip]}` : '');
  const ids = [...body.querySelectorAll('[id]')].map(e => e.id);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  ok(!dup.length, `${where}: no repeated ids`, dup.slice(0, 5).join(', '));
  const noAlt = [...body.querySelectorAll('img:not([alt])')].map(i => i.getAttribute('src'));
  ok(!noAlt.length, `${where}: every photo has alt text`, noAlt.slice(0, 3).join(', '));
  const unnamedBtn = [...body.querySelectorAll('button')].filter(b => !nameOf(b, doc)).map(b => b.outerHTML.slice(0, 80));
  ok(!unnamedBtn.length, `${where}: every button has a name`, unnamedBtn.slice(0, 2).join(' | '));
  const unnamedLink = [...body.querySelectorAll('a[href]')].filter(a => !nameOf(a, doc)).map(a => a.getAttribute('href'));
  ok(!unnamedLink.length, `${where}: every link has a name`, unnamedLink.slice(0, 3).join(', '));
  const unlabelled = [...body.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"]), select, textarea')]
    .filter(el => !(el.closest('label') || (el.id && doc.querySelector(`label[for="${el.id}"]`)) || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')))
    .map(el => el.getAttribute('name') || el.outerHTML.slice(0, 60));
  ok(!unlabelled.length, `${where}: every form field has a label`, unlabelled.join(', '));
  const untitled = [...body.querySelectorAll('iframe:not([title])')].length;
  ok(!untitled, `${where}: every frame has a title`);
  const positive = [...body.querySelectorAll('[tabindex]')].filter(e => +e.getAttribute('tabindex') > 0).length;
  ok(!positive, `${where}: no tabindex above 0`);
  const hiddenFocus = [...body.querySelectorAll('[aria-hidden="true"]')].flatMap(h => [h, ...h.querySelectorAll(FOCUSABLE)])
    .filter(e => e.matches(FOCUSABLE) && e.getAttribute('tabindex') !== '-1' && !e.disabled).map(e => e.outerHTML.slice(0, 70));
  ok(!hiddenFocus.length, `${where}: nothing you can tab to hides inside aria-hidden`, hiddenFocus.slice(0, 2).join(' | '));
  const skipLink = body.querySelector('a.skip');
  ok(!!skipLink && !!doc.getElementById((skipLink.getAttribute('href') || '').slice(1)), `${where}: "Skip to content" has a target`);
  const vids = body.querySelectorAll('.hero-video video, video[autoplay]');
  ok(!vids.length || !!body.querySelector('.hero-hold[aria-label]'), `${where}: a moving video has a pause button`);
}
ok(pagesChecked >= 90, `checked every built page (${pagesChecked})`);

/* ---------- 2 and 3. the home page in a pretend browser ---------- */
const scripts = ['js/imgmeta.js', 'js/data.js', 'js/seo.js', 'js/site.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n');
function open(route, { reduceMotion = false, held = null } = {}) {
  const html = page({ base: '/', site: 'https://spacesdesignerhomes.com/', index: true });
  const dom = new JSDOM(html, { url: `https://spacesdesignerhomes.com/${route}?team=off`, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
  const w = dom.window;
  // jsdom can't play video: a pretend player that remembers play and pause and tells listeners, as a browser does.
  Object.defineProperty(w.HTMLMediaElement.prototype, 'paused', { configurable: true, get() { return !this._on; } });
  w.HTMLMediaElement.prototype.play = function () { this._on = true; this.dispatchEvent(new w.Event('play')); return Promise.resolve(); };
  w.HTMLMediaElement.prototype.pause = function () { this._on = false; };
  w.HTMLMediaElement.prototype.load = () => {};
  w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
  w.matchMedia = q => ({ matches: reduceMotion && /reduce/.test(q), addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  if (held !== null) w.sessionStorage.setItem('sdh-hero-held', held ? '1' : '0');
  w.eval(scripts);
  return { w, doc: w.document, $: s => w.document.querySelector(s), $$: s => [...w.document.querySelectorAll(s)] };
}
const tick = ms => new Promise(r => setTimeout(r, ms));
{
  const h = open('');
  const btn = h.$('.hero-hold');
  ok(!!btn, 'home: the drone video has a pause button');
  if (btn) {
    ok(btn.getAttribute('aria-label') === 'Pause the video', 'home: the button says "Pause the video"', btn.getAttribute('aria-label'));
    ok(btn.tagName === 'BUTTON' && btn.getAttribute('type') === 'button', 'home: it is a real button');
    btn.click();
    const vids = h.$$('.hero-video video');
    ok(vids.length > 0 && vids.every(v => v.paused), 'home: pressing it pauses every hero video');
    ok(btn.getAttribute('aria-label') === 'Play the video' && btn.classList.contains('held'), 'home: then it says "Play the video"');
    ok(h.w.sessionStorage.getItem('sdh-hero-held') === '1', 'home: the choice holds for the visit');
    vids[0].play();   // anything that tries to start it again (the phone "keep playing" check) is undone
    ok(vids[0].paused, 'home: a paused video stays paused');
    btn.click();
    await tick(10);
    ok(btn.getAttribute('aria-label') === 'Pause the video' && vids.some(v => !v.paused), 'home: pressing again plays it');
  }
  const again = open('', { held: true });
  ok(again.$('.hero-hold') && again.$('.hero-hold').getAttribute('aria-label') === 'Play the video' && again.$$('.hero-video video').every(v => v.paused), 'home: a visit that paused it opens paused');
  const still = open('', { reduceMotion: true });
  ok(!still.$('.hero-hold') && !still.$$('.hero-video video').length && !!still.$('.hero-video img'), 'home: "reduce motion" shows the still photo and no button');
}
{
  const h = open('about/');
  const mb = h.$('.menu-btn'), main = h.$('#site > main'), foot = h.$('#site > footer');
  ok(!!mb && !!main && !!foot, 'menu: page has the menu button, main and footer');
  if (mb && main && foot) {
    mb.click();
    ok(h.$('#site').classList.contains('menu-open') && main.inert === true && foot.inert === true, 'menu: while open, the page behind it is out of reach');
    ok(h.$('#mmenu').inert === false, 'menu: the menu itself can be reached');
    h.doc.dispatchEvent(new h.w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    ok(!h.$('#site').classList.contains('menu-open') && main.inert === false && foot.inert === false, 'menu: Escape closes it and gives the page back');
    ok(h.doc.activeElement === mb, 'menu: focus returns to the menu button');
  }
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
