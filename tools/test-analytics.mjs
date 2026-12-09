/* Tests the visitor-statistics rules with no internet: node tools/test-analytics.mjs (exits 1 on any failure).
   The rules: nothing loads on the preview or localhost, nothing loads for the team editor, nothing loads
   before Accept, No thanks loads nothing, ids that are not set load nothing. */
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';
import { ROOT, page, csp, hubspotTag, redirectLines } from './lib.mjs';

let failed = 0, passed = 0;
const ok = (c, name, extra = '') => { c ? passed++ : failed++; console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${c ? '' : '  ' + extra}`); };
const code = ['js/imgmeta.js', 'js/data.js', 'js/seo.js', 'js/site.js', 'js/analytics.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n');

function visit({ host = 'spacesdesignerhomes.com', ga = 'G-TEST123', cl = 'abcd1234', consent = null, team = false, urlPath = '/' } = {}) {
  const cfg = { form: '', ga4: ga, clarity: cl, hosts: ['spacesdesignerhomes.com', 'www.spacesdesignerhomes.com'] };
  const html = page({ base: '/', site: `https://${host}/`, index: true }).replace(/<meta name="sdh-config"[^>]*>/, `<meta name="sdh-config" content="${JSON.stringify(cfg).replace(/"/g, '&quot;')}">`);
  const dom = new JSDOM(html, { url: `https://${host}${urlPath}${team ? '' : '?team=off'}`, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
  const w = dom.window;
  w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.load = () => {};
  w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  if (consent) w.localStorage.setItem('sdh-consent', consent);
  if (team) w.localStorage.setItem('spaces-team', '1');
  w.eval(code);
  const loaded = () => [...w.document.head.querySelectorAll('script[src]')].map(s => s.src).filter(s => /googletagmanager|clarity/.test(s));
  return { w, loaded, notice: () => w.document.querySelector('.consent'), events: () => (w.dataLayer || []).map(a => [...a]) };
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
  ok(!/'unsafe-inline'[^;]*;?\s*font/.test(csp({ ga4Id: 'G-1' }).split('script-src')[1].split(';')[0]), 'scripts still cannot be inline'); }

{ // HubSpot (Tim, Dec 2026): every visitor on the real domain, never on the preview or localhost
  const live = { origin: "https://spacesdesignerhomes.com", analyticsHosts: ["spacesdesignerhomes.com", "www.spacesdesignerhomes.com"], hubspotId: "245324294", hubspotHost: "js-na2.hs-scripts.com" };
  ok(hubspotTag(live).includes('src="https://js-na2.hs-scripts.com/245324294.js"'), "real domain: HubSpot tracking code is on the page");
  ok(/script-src [^;]*https:\/\/\*\.hs-scripts\.com/.test(csp(live)) && /connect-src [^;]*https:\/\/\*\.hubspot\.com/.test(csp(live)), "real domain: page rules let HubSpot load and report");
  ok(hubspotTag({ ...live, origin: "https://dollrockjean.github.io" }) === "" && !/hs-scripts/.test(csp({ ...live, origin: "https://dollrockjean.github.io" })), "preview: no HubSpot");
  ok(hubspotTag({ ...live, hubspotId: "" }) === "" && !/hubspot/.test(csp({})), "no HubSpot id: nothing loads"); }

{ // QR short links: 302 to the tagged home page, with and without the slash, then a /go/ catch-all
  const lines = redirectLines(JSON.parse(fs.readFileSync(path.join(ROOT, "tools/redirects.json"), "utf8")));
  const qr = lines.filter(l => l.startsWith("/go/") && !l.startsWith("/go/*"));
  ok(qr.length === 32 && qr.every(l => / \/\?utm_source=[^ ]+&utm_medium=qr&utm_campaign=[^ ]+&utm_content=[^ ]+ 302$/.test(l)), "16 QR links x 2 (with and without slash), each a 302 to tagged home page", qr.length);
  ok(lines.includes("/go/card-tim /?utm_source=business-card&utm_medium=qr&utm_campaign=business-cards&utm_content=tim 302"), "card-tim goes where Tim's list says");
  ok(lines.indexOf("/go/* / 302") === lines.length - 1, "unknown /go/ links land on the home page, checked last");
  ok(lines.includes("/project/ /projects/ 301") && lines.includes("/project /projects/ 301"), "old WordPress links still 301"); }

{ // QR hello (delight touch): a scanned code gets a one-line welcome matched to where it was printed, once per visit
  const v = visit({ urlPath: "/?utm_source=business-card&utm_medium=qr&utm_campaign=business-cards&x=" });
  const n = v.w.document.querySelector(".qr-hello");
  ok(!!n && /Thanks for scanning/.test(n.textContent) && n.getAttribute("role") === "status", "QR visitor from a business card gets the business-card welcome", n && n.textContent);
  n.querySelector("button").click(); ok(!n.classList.contains("show"), "the close button tucks it away");
  const y = visit({ urlPath: "/?utm_source=yard-sign&utm_medium=qr&x=" }); ok(/one of ours/.test(y.w.document.querySelector(".qr-hello")?.textContent || ""), "yard sign visitor gets the yard-sign line");
  ok(!visit().w.document.querySelector(".qr-hello"), "ordinary visitor: no welcome note");
  ok(!visit({ team: true, urlPath: "/?utm_medium=qr&x=" }).w.document.querySelector(".qr-hello"), "team editor: no welcome note"); }

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
