/* Tests the visitor-statistics rules with no internet: node tools/test-analytics.mjs (exits 1 on any failure).
   The rules: nothing loads on the preview or localhost, nothing loads for the team editor, nothing loads
   before Accept, No thanks loads nothing, ids that are not set load nothing. */
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';
import { ROOT, page, csp, configMeta, redirectLines } from './lib.mjs';

let failed = 0, passed = 0;
const scriptErrors = [];   // errors the site's own scripts raise during the visits below (jsdom's 'Not implemented' notes aside)
const ok = (c, name, extra = '') => { c ? passed++ : failed++; console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${c ? '' : '  ' + extra}`); };
const code = ['js/imgmeta.js', 'js/data.js', 'js/seo.js', 'js/site.js', 'js/analytics.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n');

function quietButWatching() {
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/^Not implemented:/.test(e.message)) scriptErrors.push(e.message); });
  vc.on('error', (...a) => scriptErrors.push(a.map(String).join(' ')));
  return vc;
}

function visit({ host = 'spacesdesignerhomes.com', ga = 'G-TEST123', cl = 'abcd1234', consent = null, team = false, urlPath = '/', hub = '', scroll = true, cookies = [] } = {}) {
  const cfg = { form: '', ga4: ga, clarity: cl, ...(hub ? { hub } : {}), hosts: ['spacesdesignerhomes.com', 'www.spacesdesignerhomes.com'] };
  const html = page({ base: '/', site: `https://${host}/`, index: true }).replace(/<meta name="sdh-config"[^>]*>/, `<meta name="sdh-config" content="${JSON.stringify(cfg).replace(/"/g, '&quot;')}">`);
  const dom = new JSDOM(html, { url: `https://${host}${urlPath}${team ? '' : '?team=off'}`, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: quietButWatching() });
  const w = dom.window;
  w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.load = () => {};
  w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  if (consent) w.localStorage.setItem('sdh-consent', consent);
  if (team) w.localStorage.setItem('spaces-team', '1');
  cookies.forEach(c => { w.document.cookie = c; });
  w.eval(code + '\n;window.__t = { App, FONTS };');   // site.js keeps App in a const, so hand it out for the font test
  const scrollTo = y => { Object.defineProperty(w, 'scrollY', { value: y, configurable: true }); w.dispatchEvent(new w.Event('scroll')); };
  if (scroll) scrollTo(2000);   // past the top video, where the notice may show
  const loaded = () => [...w.document.head.querySelectorAll('script[src]')].map(s => s.src).filter(s => /googletagmanager|clarity/.test(s));
  const hubJs = () => [...w.document.querySelectorAll('script[src]')].filter(s => /hs-scripts/.test(s.src)).length;
  const hubSaid = () => (w._hsp || []).filter(a => a[0] === 'setHubSpotConsent').map(a => Object.values(a[1]).every(v => v === true) ? 'yes' : Object.values(a[1]).every(v => v === false) ? 'no' : 'mixed').join(',');
  return { w, loaded, scrollTo, hubJs, hubSaid, notice: () => w.document.querySelector('.consent'), events: () => (w.dataLayer || []).map(a => [...a]) };
}

{ const v = visit(); ok(!!v.notice() && v.loaded().length === 0, 'live site, first visit: notice shows and NOTHING has loaded yet');
  const btns = [...v.notice().querySelectorAll('button')].map(b => b.textContent); ok(btns.join('|') === 'Accept|No thanks', 'two equal buttons: Accept and No thanks', btns.join('|')); }
{ const v = visit(); v.notice().querySelector('[data-consent="yes"]').click();
  ok(v.loaded().some(s => s.includes('googletagmanager.com/gtag/js?id=G-TEST123')) && v.loaded().some(s => s.includes('clarity.ms/tag/abcd1234')), 'Accept loads Google Analytics and Clarity');
  ok(!v.notice() && v.w.localStorage.getItem('sdh-consent') === 'yes', 'Accept hides the notice and remembers');
  ok(v.events().some(e => e[0] === 'event' && e[1] === 'page_view' && e[2].page_path === '/'), 'first page view is sent');
  v.w.dispatchEvent(new v.w.CustomEvent('sdh:lead', { detail: { form: 'contact', kind: 'A remodel' } }));
  ok(v.events().some(e => e[1] === 'generate_lead'), 'a sent contact form counts as a lead goal'); }
{ const v = visit(); v.notice().querySelector('[data-consent="no"]').click();
  ok(v.loaded().length === 0 && !v.notice() && v.w.localStorage.getItem('sdh-consent') === 'no', 'No thanks loads nothing and is remembered'); }
{ const v = visit({ consent: 'no' }); ok(v.loaded().length === 0 && !v.notice(), 'returning visitor who said No: nothing loads, no nagging'); }
{ const v = visit({ consent: 'yes' }); ok(v.loaded().length === 2 && !v.notice(), 'returning visitor who said Accept: loads right away, no notice'); }
{ const v = visit({ host: 'dollrockjean.github.io', urlPath: '/spaces-website/' }); ok(!v.notice() && v.loaded().length === 0, 'preview link: no notice, nothing loads'); }
{ const v = visit({ host: 'localhost', consent: 'yes' }); ok(!v.notice() && v.loaded().length === 0, 'localhost: nothing loads even if someone said yes'); }
{ const v = visit({ team: true, consent: 'yes' }); ok(!v.notice() && v.loaded().length === 0, 'team editor browser: never counted'); }
{ const v = visit({ ga: '', cl: '' }); ok(!v.notice() && v.loaded().length === 0, 'no ids set yet: no notice, nothing loads'); }
{ const v = visit({ cl: '' }); v.notice().querySelector('[data-consent="yes"]').click(); ok(v.loaded().length === 1 && v.loaded()[0].includes('googletagmanager'), 'only Google set: only Google loads'); }
{ const v = visit({ consent: 'yes' }); const a = v.w.document.createElement('a'); a.href = 'tel:6166827119'; v.w.document.body.appendChild(a); a.addEventListener('click', e => e.preventDefault()); a.click();
  ok(v.events().some(e => e[1] === 'phone_click'), 'phone tap is counted'); }
{ const v = visit({ consent: 'yes' }); v.w.document.querySelector('a[href="/faq/"]').click();
  ok(v.events().some(e => e[1] === 'page_view' && e[2].page_path === '/faq/'), 'moving to another page counts a new page view'); }
{ // security policy only opens the doors when ids are set
  ok(!/googletagmanager|clarity/.test(csp({})), 'page rules allow no analytics sites when no ids are set');
  ok(/script-src 'self' https:\/\/www\.googletagmanager\.com https:\/\/www\.clarity\.ms https:\/\/scripts\.clarity\.ms/.test(csp({ ga4Id: 'G-1' })), 'page rules allow exactly the Google and Clarity script sites once ids are set');
  const scriptSrc = c => (c.match(/(?:^|;\s*)script-src ([^;]*)/) || [])[1];
  ok([csp({}), csp({ ga4Id: 'G-1', clarityId: 'c1' })].every(c => scriptSrc(c) && !/'unsafe-(inline|eval)'/.test(scriptSrc(c))), 'scripts still cannot be inline', scriptSrc(csp({ ga4Id: 'G-1' }))); }

{ // HubSpot (Tim, Dec 2026): every visitor on the real domain, never on the preview or localhost, and no cookies before Accept
  const live = { origin: "https://spacesdesignerhomes.com", analyticsHosts: ["spacesdesignerhomes.com", "www.spacesdesignerhomes.com"], hubspotId: "245324294", hubspotHost: "js-na2.hs-scripts.com" };
  const src = 'https://js-na2.hs-scripts.com/245324294.js', has = c => configMeta(c).includes(src);
  ok(has(live), "real domain: the page knows the HubSpot address");
  ok(!/<script[^>]*hs-scripts/.test(page({ base: '/', site: 'https://spacesdesignerhomes.com/', index: true, ...live })), "HubSpot is never loaded straight from the page, only after the no-cookies answer is set");
  ok(/script-src [^;]*https:\/\/\*\.hs-scripts\.com/.test(csp(live)) && /connect-src [^;]*https:\/\/\*\.hubspot\.com/.test(csp(live)), "real domain: page rules let HubSpot load and report");
  ok(!has({ ...live, origin: "https://dollrockjean.github.io" }) && !/hs-scripts/.test(csp({ ...live, origin: "https://dollrockjean.github.io" })), "preview: no HubSpot");
  ok(!has({ ...live, hubspotId: "" }) && !/hubspot/.test(csp({})), "no HubSpot id: nothing loads");
  const only = { ga: '', cl: '', hub: src };
  { const v = visit({ ...only, scroll: false, cookies: ['hubspotutk=old', '__hstc=old', 'mine=keep'] });
    ok(v.hubJs() === 1 && v.hubSaid() === 'no' && v.w.disableHubSpotCookieBanner === true, 'HubSpot, first visit: counts the visit, told no cookies, its own notice off', v.hubSaid());
    ok(!/hubspotutk|__hstc/.test(v.w.document.cookie) && /mine=keep/.test(v.w.document.cookie), 'HubSpot cookies from before are cleared until the visitor answers, others left alone', v.w.document.cookie);
    ok(!v.notice(), 'nothing shows over the first screen');
    v.scrollTo(2000); ok(!!v.notice() && /HubSpot cookies/.test(v.notice().textContent) && !/Google|Clarity/.test(v.notice().textContent), 'past the top video the small bar shows, naming only what is used');
    v.scrollTo(0); ok(!v.notice() && !v.w.document.documentElement.classList.contains('asking'), 'back at the top it steps aside');
    v.scrollTo(2000); v.notice().querySelector('[data-consent="yes"]').click(); v.scrollTo(2100);
    ok(v.hubSaid() === 'no,yes' && !v.notice(), 'Accept: HubSpot is told yes, the bar is gone', v.hubSaid()); }
  { const v = visit(only); v.notice().querySelector('[data-consent="no"]').click(); v.scrollTo(2100); ok(v.hubSaid() === 'no,no' && !v.notice(), 'No thanks: HubSpot stays at no, no nagging', v.hubSaid()); }
  { const v = visit({ ...only, consent: 'yes', cookies: ['hubspotutk=kept'] }); ok(v.hubSaid() === 'yes' && !v.notice() && /hubspotutk=kept/.test(v.w.document.cookie), 'returning visitor who said Accept: yes from the start, cookies kept', v.hubSaid()); }
  { const v = visit({ ...only, consent: 'no' }); ok(v.hubSaid() === 'no' && !v.notice(), 'returning visitor who said No: no from the start, no bar', v.hubSaid()); }
  { const v = visit({ ...only, consent: 'no' }); const b = v.w.document.querySelector('[data-cookie-choices]'); ok(!!b, 'Cookie choices is in the footer'); b.click(); v.scrollTo(0); ok(!!v.notice(), 'Cookie choices opens the bar and it stays until answered'); }
  { const v = visit({ ...only, host: 'localhost' }); ok(v.hubJs() === 0 && !v.notice(), 'localhost: no HubSpot, no bar'); }
  { const v = visit({ ...only, team: true }); ok(v.hubSaid() === 'no' && !v.notice(), 'team editor browser: no cookies, no bar', v.hubSaid()); }
}

{ // QR short links: 302 to the tagged home page, with and without the slash, then a /go/ catch-all
  const lines = redirectLines(JSON.parse(fs.readFileSync(path.join(ROOT, "tools/redirects.json"), "utf8")));
  const qr = lines.filter(l => l.startsWith("/go/") && !l.startsWith("/go/*"));
  ok(qr.length === 32 && qr.every(l => / \/\?utm_source=[^ ]+&utm_medium=qr&utm_campaign=[^ ]+&utm_content=[^ ]+ 302$/.test(l)), "16 QR links x 2 (with and without slash), each a 302 to tagged home page", qr.length);
  ok(lines.includes("/go/card-tim /?utm_source=business-card&utm_medium=qr&utm_campaign=business-cards&utm_content=tim 302"), "card-tim goes where Tim's list says");
  ok(lines.indexOf("/go/* / 302") === lines.length - 1, "unknown /go/ links land on the home page, checked last");
  ok(lines.includes("/project/ /projects/ 301") && lines.includes("/project /projects/ 301"), "old WordPress links still 301"); }

{ // fonts: the page rules allow the site's own fonts and the Google font stylesheet the cog's font pairs use
  const rule = (c, d) => ((c.match(new RegExp(`(?:^|; )${d} ([^;]*)`)) || [])[1] || '').split(/\s+/);
  const meta = fs.existsSync(path.join(ROOT, 'index.html')) ? ((fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/http-equiv="Content-Security-Policy" content="([^"]*)"/) || [])[1] || '') : '';
  [['csp()', csp({})], ['built index.html', meta]].forEach(([n, c]) => {
    ok(rule(c, 'font-src').includes("'self'") && rule(c, 'font-src').includes('https://fonts.gstatic.com'), `${n}: font-src allows 'self' and fonts.gstatic.com`, rule(c, 'font-src').join(' '));
    ok(rule(c, 'style-src').includes('https://fonts.googleapis.com'), `${n}: style-src allows fonts.googleapis.com`, rule(c, 'style-src').join(' '));
  }); }

{ // the cog's font switch: Google stylesheet link only for pairs that are not self-hosted, never more than one
  const v = visit({ team: true });
  const { App, FONTS } = v.w.__t;
  const pick = k => App.change(s => { s.settings.fonts = k; });
  const links = () => [...v.w.document.head.querySelectorAll('#font-link')];
  const hrefOf = () => (links()[0] || {}).href || '';
  const remote = Object.keys(FONTS).filter(k => !FONTS[k].local), local = Object.keys(FONTS).filter(k => FONTS[k].local);
  ok(remote.length >= 2 && local.length === 1 && local[0] === 'modern', 'font pairs: at least two Google pairs and one self-hosted pair (modern)', `${remote} / ${local}`);
  const [a, b] = remote;
  pick('modern'); ok(links().length === 0, 'font pair modern (self-hosted): no #font-link');
  pick(a); ok(links().length === 1 && links()[0].rel === 'stylesheet' && hrefOf().includes(`family=${FONTS[a].load}`), `font pair ${a}: exactly one #font-link with its families`, hrefOf());
  pick(b); ok(links().length === 1 && hrefOf().includes(`family=${FONTS[b].load}`) && !hrefOf().includes(FONTS[a].load), `font pair ${b}: still one #font-link, new address`, hrefOf());
  pick('modern'); ok(links().length === 0, 'back to modern: the #font-link is removed');
  pick(a); ok(links().length === 1 && hrefOf().includes(`family=${FONTS[a].load}`), `font pair ${a} again: the #font-link comes back`, hrefOf()); }

{ // hero video (js/site.js playInTurn): the second clip waits until the first can play through,
  // and a first clip that freezes before that still queues the next one, so the video can move on
  const v = visit();
  const w = v.w, d = w.document;
  const checks = []; w.setInterval = fn => { checks.push(fn); return checks.length; };   // keepPlaying's 2-second check, run by hand below
  const clip = () => {
    const el = d.createElement('video'); d.body.appendChild(el);
    Object.defineProperty(el, 'readyState', { value: 0, configurable: true });
    Object.defineProperty(el, 'played', { value: { length: 1 } });   // it has really played (keepPlaying ignores clips that never started)
    el.getBoundingClientRect = () => ({ top: 0, bottom: 300 });      // on screen
    return el;
  };
  const queued = el => /assets\/video\/[^/]+\.mp4$/.test(el.getAttribute('src') || '');
  let a = clip(), b = clip();
  w.playInTurn(a, b);
  if (d.readyState !== 'complete') w.dispatchEvent(new w.Event('load'));   // the page finishes loading
  ok(!queued(b), 'hero video: the second clip waits while the first is still loading', b.getAttribute('src'));
  a.dispatchEvent(new w.Event('canplaythrough'));
  ok(queued(b), 'hero video: the second clip is queued once the first can play through', b.getAttribute('src'));
  a = clip(); b = clip();
  w.playInTurn(a, b);
  const n = checks.length;
  for (let k = 0; k < 6; k++) checks[n - 1]();   // about 12 seconds of a frozen picture
  ok(queued(b), 'hero video: a first clip that freezes early still queues the next clip', b.getAttribute('src')); }

ok(scriptErrors.length === 0, 'the site\'s scripts raised no errors during the visits above', scriptErrors.slice(0, 5).join(' | '));
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
