/* Tests the contact form end to end, with no internet and no Google account:
   the page's real form code (js/site.js) talks to the real Sheet script (contact-form/Code.gs),
   which runs here against a pretend Google Sheet, cache, lock and mailer.
   Run: node tools/test-form.mjs     (exits 1 if anything fails) */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM, VirtualConsole } from 'jsdom';
import { ROOT, page } from './lib.mjs';

let failed = 0, passed = 0;
const ok = (cond, name, extra = '') => { cond ? passed++ : failed++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${cond ? '' : '  ' + extra}`); };

/* ---------- a pretend Google behind Code.gs ---------- */
function pretendGoogle({ mailFails = false } = {}) {
  const rows = [], mails = [], cache = new Map(), props = { ALERT_EMAILS: 'tracy@example.com,tim@example.com' };
  const sheet = { appendRow: r => rows.push(r), setFrozenRows() {} };
  const ctx = vm.createContext({
    console,
    SpreadsheetApp: { getActive: () => ({ getSheetByName: () => sheet, insertSheet: () => sheet }) },
    CacheService: { getScriptCache: () => ({ get: k => cache.get(k) ?? null, put: (k, v) => cache.set(k, v) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Utilities: { formatDate: () => '2026113012', base64EncodeWebSafe: s => Buffer.from(String(s)).toString('base64url') },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] ?? null }) },
    MailApp: { sendEmail: o => { if (mailFails) throw new Error('mail quota'); mails.push(o); } },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: s => ({ text: s, setMimeType() { return this; } }) },
  });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'contact-form/Code.gs'), 'utf8'), ctx);
  const post = body => JSON.parse(vm.runInContext('doPost', ctx)({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } }).text);
  return { rows, mails, cache, post, get: () => JSON.parse(vm.runInContext('doGet', ctx)().text) };
}

const good = { name: 'Pat Example', email: 'Pat@Example.com', phone: '616-555-0100', place: 'Holland', kind: 'A remodel', message: 'We want a new kitchen.', form: 'contact', heard: 'Google Search', ref: 'google.com', tag: '', first: '/remodeling/', pages: 3 };

/* ---------- 1. the Sheet script on its own ---------- */
{
  const g = pretendGoogle();
  ok(g.get().ok === true && g.rows.length === 0, 'GET only says "working", returns no data');
  ok(g.post(good).ok === true && g.rows.length === 1, 'valid message is saved');
  ok(g.mails.length === 1 && g.mails[0].to === 'tracy@example.com,tim@example.com' && g.mails[0].replyTo === 'pat@example.com', 'alert email goes to both people, Reply goes to the visitor');
  ok(/How did they hear about us\?\nGoogle Search/.test(g.mails[0].body) && /google\.com/.test(g.mails[0].body), 'email says how they heard and where they came from');
  const r = g.rows[0];
  ok(r[3] === 'pat@example.com' && r[8] === 'Google Search' && r[9] === 'google.com' && r[10] === '/remodeling/' && r[11] === 3 && r[12] === 'New', 'row has every column in the right place', JSON.stringify(r));
  ok(g.post({ ...good, email: 'pat2@example.com', website: 'http://spam' }).ok === true && g.rows.length === 1, 'bot that fills the hidden field is dropped silently');
  ok(g.post({ ...good, email: 'not-an-email' }).error === 'email', 'bad email is refused');
  ok(g.post({ ...good, email: 'a1@example.com', name: '' }).error === 'name', 'missing name is refused');
  const n = g.rows.length;
  ok(g.post({ ...good, email: 'a2@example.com', place: '' }).ok === true && g.rows.length === n, 'missing town (what bots skip) is dropped silently');
  ok(g.post({ ...good, email: 'a3@example.com', kind: 'Buy crypto' }).ok === true && g.rows.length === n, 'made-up project type is dropped silently');
  ok(g.post(good).error === 'wait', 'same email twice in 2 minutes is told to wait');
  g.post({ ...good, email: 'f@example.com', name: '=HYPERLINK("http://x")', message: '+cmd' });
  const f = g.rows.at(-1);
  ok(f[2].startsWith("'=") && f[7].startsWith("'+"), 'text that could run as a spreadsheet formula is made plain');
  g.post({ ...good, email: 'l@example.com', message: 'visit http://evil.ru now' });
  ok(g.rows.at(-1).at(-1) === 'Check: has a link' && /Check: has a link/.test(g.mails.at(-1).subject), 'messages with links are saved but flagged');
  g.post({ ...good, email: 'x@example.com', name: '<b>Al</b>', heard: 'made up' });
  ok(g.rows.at(-1)[2] === 'bAl/b' && g.rows.at(-1)[8] === '', 'angle brackets removed; unknown "heard" answer ignored');
  ok(g.post('not json').error === 'server', 'garbage in gives a clean error, no crash');
  const big = pretendGoogle(); for (let i = 0; i < 30; i++) big.post({ ...good, email: `u${i}@example.com` });
  ok(big.post({ ...good, email: 'one-more@example.com' }).error === 'busy', 'over 30 messages an hour is refused (flood guard)');
  const nomail = pretendGoogle({ mailFails: true });
  ok(nomail.post(good).ok === true && nomail.rows.length === 1, 'if the alert email fails the message is STILL saved and the visitor sees success');
}

/* ---------- 2. the real page form talking to that script ---------- */
const scripts = ['js/imgmeta.js', 'js/data.js', 'js/seo.js', 'js/site.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n');

/* Opens the contact page in a pretend browser whose network goes to `net(body) -> {ok,json|throw}`. */
function openContact(net, cfg = { form: 'https://script.google.com/macros/s/TEST/exec' }, pageUrl = 'https://spacesdesignerhomes.com/contact/?team=off') {
  const html = page({ base: '/', site: 'https://spacesdesignerhomes.com/', index: true })
    .replace(/<meta name="sdh-config"[^>]*>/, `<meta name="sdh-config" content="${JSON.stringify(cfg).replace(/"/g, '&quot;')}">`);
  const vc = new VirtualConsole();
  const dom = new JSDOM(html, { url: pageUrl, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.load = () => {};
  w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
  Object.defineProperty(w.HTMLElement.prototype, 'innerText', { get() { return this.textContent; } });   // jsdom has no innerText; browsers do
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  const calls = [];
  w.fetch = async (url, opts) => { calls.push({ url, body: JSON.parse(opts.body) }); return net(JSON.parse(opts.body), calls.length); };
  w.eval(scripts + '\n;window.__t = { FORM_TIMING, sendForm, T, failureNote };');
  w.__t.FORM_TIMING.minMs = 0; w.__t.FORM_TIMING.retryMs = 5;
  const form = w.document.querySelector('.contact-form'), msg = form.querySelector('.form-msg');
  const fill = (v = {}) => { const d = { name: 'Pat Example', email: 'pat@example.com', phone: '616-555-0100', place: 'Holland', kind: 'A remodel', msg: 'We want a new kitchen.', heard: 'Google Search', ...v }; for (const [k, val] of Object.entries(d)) form.elements[k].value = val; };
  const send = async () => { form.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await new Promise(r => setTimeout(r, 60)); };
  return { w, form, msg, fill, send, calls, storage: w.localStorage };
}
const answer = g => async body => ({ ok: true, status: 200, json: async () => g.post(body) });

{ // happy path
  const g = pretendGoogle(), s = openContact(answer(g));
  ok(!!s.form && !!s.form.elements.heard && s.form.getAttribute('data-clarity-mask') === 'True', 'contact page has the form, the "how did you hear" question and the Clarity mask');
  s.fill(); await s.send();
  ok(g.rows.length === 1 && /Thanks! We got your message/.test(s.msg.textContent), 'happy path: saved in the Sheet and visitor sees thanks', s.msg.textContent);
  ok(g.mails.length === 1, 'happy path: alert email sent');
  ok(s.form.elements.name.value === '' && s.form.querySelector('button').disabled === false, 'form clears and the button works again');
  ok(s.calls.length === 1 && s.calls[0].body.first === '/contact/' && s.calls[0].body.pages >= 1, 'sends the landing page and pages viewed');
}
{ // sending is never faked
  const g = pretendGoogle(), s = openContact(async () => { throw new Error('offline'); });
  s.fill({ msg: 'Please call me about a cottage.' }); await s.send();
  ok(s.calls.length === 2, 'network down: tries twice before giving up', 'calls=' + s.calls.length);
  ok(/could not send/.test(s.msg.textContent) && !/Thanks/.test(s.msg.textContent), 'network down: says it did NOT send (no fake thanks)', s.msg.textContent);
  ok(s.form.elements.msg.value === 'Please call me about a cottage.' && s.form.elements.email.value === 'pat@example.com', 'network down: everything typed is still there');
  const links = [...s.msg.querySelectorAll('a')].map(a => a.getAttribute('href'));
  ok(links.some(h => h.startsWith('tel:6166827119')) && links.some(h => h.startsWith('mailto:info@spacesdesignerhomes.com?subject=') && decodeURIComponent(h).includes('Please call me about a cottage.')), 'network down: phone link and a ready-to-send email with their message', links.join(' '));
  ok(s.storage.getItem('spaces-form-sent') === null && g.rows.length === 0, 'network down: not marked as sent');
}
{ // flaky: first try fails, second works
  const g = pretendGoogle(); let n = 0;
  const s = openContact(async body => { if (++n === 1) throw new Error('blip'); return { ok: true, status: 200, json: async () => g.post(body) }; });
  s.fill(); await s.send();
  ok(g.rows.length === 1 && /Thanks/.test(s.msg.textContent), 'one network blip is retried and still goes through');
}
{ // first try landed but the answer was lost
  const g = pretendGoogle(); let n = 0;
  const s = openContact(async body => { n++; const out = g.post(body); if (n === 1) throw new Error('response lost'); return { ok: true, status: 200, json: async () => out }; });
  s.fill(); await s.send();
  ok(g.rows.length === 1 && /Thanks/.test(s.msg.textContent), 'lost answer then "wait" on retry counts as success (no duplicate, no false error)', s.msg.textContent);
}
{ // server error and http error
  const s = openContact(async () => ({ ok: true, status: 200, json: async () => ({ ok: false, error: 'server' }) }));
  s.fill(); await s.send();
  ok(/could not send/.test(s.msg.textContent), 'script error: honest failure message');
  const s2 = openContact(async () => ({ ok: false, status: 500, json: async () => ({}) }));
  s2.fill(); await s2.send();
  ok(/could not send/.test(s2.msg.textContent) && s2.calls.length === 2, 'HTTP 500: honest failure message after retry');
}
{ // validation never reaches the network
  const s = openContact(async () => { throw new Error('should not be called'); });
  s.fill({ name: '' }); await s.send();
  ok(s.calls.length === 0 && /name/i.test(s.msg.textContent), 'missing name: asked for it, nothing sent', s.msg.textContent);
  s.fill({ email: 'nope' }); await s.send();
  ok(s.calls.length === 0 && /email/i.test(s.msg.textContent), 'bad email: asked to check it, nothing sent', s.msg.textContent);
  s.fill({ kind: '' }); await s.send();
  ok(s.calls.length === 0, 'no project type: nothing sent');
}
{ // spam trap + double click + one-a-minute
  const g = pretendGoogle(), s = openContact(answer(g));
  s.fill(); s.form.elements.website.value = 'http://spam'; await s.send();
  ok(s.calls.length === 0 && /Thanks/.test(s.msg.textContent), 'bot trap: nothing sent, bot is told thanks');
  const s2 = openContact(answer(g)); s2.fill();
  s2.form.dispatchEvent(new s2.w.Event('submit', { bubbles: true, cancelable: true }));
  s2.form.dispatchEvent(new s2.w.Event('submit', { bubbles: true, cancelable: true }));
  await new Promise(r => setTimeout(r, 80));
  ok(s2.calls.length === 1 && g.rows.length === 1, 'double click sends once');
  s2.fill({ email: 'second@example.com' }); await s2.send();
  ok(s2.calls.length === 1 && /wait a minute/.test(s2.msg.textContent), 'second message within a minute from the same browser is held back politely');
}
{ // fast autofill is delayed, not lost
  const g = pretendGoogle(), s = openContact(answer(g));
  s.w.__t.FORM_TIMING.minMs = 150; s.form.dataset.t = String(Date.now());
  s.fill(); s.form.dispatchEvent(new s.w.Event('submit', { bubbles: true, cancelable: true }));
  await new Promise(r => setTimeout(r, 40));
  ok(s.calls.length === 0, 'very fast submit: waits instead of sending instantly');
  await new Promise(r => setTimeout(r, 250));
  ok(g.rows.length === 1, 'very fast submit: still delivered after the short wait (a real person is never dropped)');
}
{ // no endpoint (preview)
  const html = page({ base: '/', site: 'https://spacesdesignerhomes.com/', index: true }).replace(/<meta name="sdh-config"[^>]*>/, '<meta name="sdh-config" content="{}">');
  const dom = new JSDOM(html, { url: 'https://spacesdesignerhomes.com/contact/?team=off', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
  const w = dom.window; w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.load = () => {}; w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.eval(scripts);
  const f = w.document.querySelector('.contact-form'); for (const [k, v] of Object.entries({ name: 'A', email: 'a@b.co', place: 'X', kind: 'A remodel' })) f.elements[k].value = v;
  f.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await new Promise(r => setTimeout(r, 30));
  ok(/not working right now.*\(616\) 682-7119/.test(f.querySelector('.form-msg').textContent), 'with no form address set the page says to call or email (never claims delivery)');
  const mailLink = f.querySelector('.form-msg a[href^="mailto:"]');
  ok(!!mailLink && decodeURIComponent(mailLink.getAttribute('href')).includes('Name: A') && f.elements.name.value === 'A', 'with no form address set it offers a ready-made email with what was typed, and keeps the form filled in');
}
{ // each form has its own one-minute guard: a University signup must not block a real contact message
  const g = pretendGoogle(), s = openContact(answer(g));
  const nform = s.w.document.createElement('form'); nform.className = 'notify'; nform.dataset.t = String(Date.now());
  nform.innerHTML = '<input name="email"><input name="website"><button type="submit">Tell me</button><p class="form-msg"></p>';
  s.w.document.body.appendChild(nform);
  nform.elements.email.value = 'uni@example.com';
  await s.w.__t.sendForm(nform, nform.querySelector('.form-msg'));
  ok(s.calls.length === 1 && s.calls[0].body.form === 'university' && /Spaces University opens/.test(nform.querySelector('.form-msg').textContent), 'University signup goes through', nform.querySelector('.form-msg').textContent);
  ok(s.storage.getItem('spaces-notify-sent') !== null && s.storage.getItem('spaces-form-sent') === null, 'University signup uses its own one-minute key, not the contact form\'s');
  s.fill({ email: 'real@example.com' }); await s.send();
  ok(s.calls.length === 2 && s.calls[1].body.form === 'contact' && !/already have your message/.test(s.msg.textContent) && /Thanks! We got your message/.test(s.msg.textContent), 'contact message right after a University signup is NOT blocked', s.msg.textContent);
  s.fill({ email: 'again@example.com' }); await s.send();
  ok(s.calls.length === 2 && /wait a minute/.test(s.msg.textContent), 'a second contact message within a minute is still held back', s.msg.textContent);
  nform.elements.email.value = 'uni2@example.com';
  await s.w.__t.sendForm(nform, nform.querySelector('.form-msg'));
  ok(s.calls.length === 2 && /wait a minute/.test(nform.querySelector('.form-msg').textContent), 'a second University signup within a minute is still held back');
}
{ // the "(shortened)" note appears only when the emailed copy was really cut
  const mailBody = async message => {
    const s = openContact(async () => { throw new Error('offline'); });
    s.fill({ msg: message }); await s.send();
    const a = s.msg.querySelector('a[href^="mailto:"]');
    return a ? decodeURIComponent(a.getAttribute('href')) : '';
  };
  const long = await mailBody('x'.repeat(1900)), short = await mailBody('A short message.');
  ok(/\(shortened\)$/.test(long) && !long.includes('x'.repeat(1900)), 'long message (over 1500 characters): fallback email is cut and ends with "(shortened)"');
  ok(short.includes('A short message.') && !short.includes('(shortened)'), 'short message: fallback email has no "(shortened)" note');
  // half of an emoji (a lone surrogate) used to make the email come out with no body at all
  // (called directly: the form itself already swaps a stray half for a replacement mark, so this guard is a backstop)
  const s2 = openContact(answer(pretendGoogle())), box = s2.w.document.createElement('div');
  box.innerHTML = s2.w.__t.failureNote({ name: 'Pat', email: 'p@e.co', message: 'Deck plans \uD83D here 😀' });
  const link = box.querySelector('a[href^="mailto:"]'), broken = link ? decodeURIComponent(link.getAttribute('href')) : '';
  ok(broken.includes('Name: Pat') && broken.includes('Deck plans ? here 😀'), 'message with a broken emoji half: fallback email still carries what was typed, whole emoji kept', broken.slice(0, 160));
}
{ // a malformed address must not stop the page
  const s = openContact(answer(pretendGoogle())); const errors = [];
  s.w.addEventListener('error', e => errors.push(e.message || String(e.error)));
  s.w.history.pushState({}, '', '/team/%E0%A4');
  s.w.dispatchEvent(new s.w.Event('popstate'));
  await new Promise(r => setTimeout(r, 30));
  ok(errors.length === 0, 'malformed address like /team/%E0%A4 does not throw', errors.join(' | '));
  ok(!!s.w.document.querySelector('.not-found') && /Page not found/.test(s.w.document.title), 'malformed address like /team/%E0%A4 shows the not-found page', s.w.document.title);
}
{ // a stray % on the end of a real address (chat apps add one) still shows that page
  for (const [path, want] of [['/contact%', '.contact-form'], ['/contact/%', '.contact-form'], ['/contact/%4', '.contact-form']]) {
    const s = openContact(answer(pretendGoogle()));
    s.w.history.pushState({}, '', path);
    s.w.dispatchEvent(new s.w.Event('popstate'));
    await new Promise(r => setTimeout(r, 30));
    ok(!!s.w.document.querySelector(want) && !s.w.document.querySelector('.not-found'), `stray percent: ${path} shows the Contact page`, s.w.document.title);
  }
}

{ // HubSpot route (Shari's Contact Us form): no Sheet address at all, the message goes to api.hsforms.com
  const cfg = { hs: { portal: '245324294', contact: 'e3f7dd1c-83ee-44f3-9724-c00211e84cfd' }, hosts: ['spacesdesignerhomes.com'] };
  const okHs = async () => ({ ok: true, status: 200, json: async () => ({ inlineMessage: 'Thanks' }) });
  const s = openContact(okHs, cfg);
  s.fill({ name: 'Pat Q Example', place: 'Holland', kind: 'A remodel', msg: 'We want a new kitchen.' }); await s.send();
  const c = s.calls[0] || {};
  ok(s.calls.length === 1 && c.url === 'https://api.hsforms.com/submissions/v3/integration/submit/245324294/e3f7dd1c-83ee-44f3-9724-c00211e84cfd', 'HubSpot: posts to the HubSpot form API with the portal and form id', c.url);
  const f = Object.fromEntries(((c.body || {}).fields || []).map(x => [x.name, x.value]));
  ok(f.firstname === 'Pat' && f.lastname === 'Q Example' && f.email === 'pat@example.com' && f.phone === '616-555-0100', 'HubSpot: name split into firstname/lastname, email and phone sent', JSON.stringify(f));
  ok(/Planning: A remodel/.test(f.message) && /City or township: Holland/.test(f.message) && /We want a new kitchen\./.test(f.message), 'HubSpot: kind, city and message all land in the message field (Shari\'s form has no city or kind field)', f.message);
  ok(!('city' in f) && !('place' in f) && !('kind' in f), 'HubSpot: only fields that exist on the form are sent');
  ok(f.how_did_you_hear_about_us === 'Google Search' && /Heard about us: Google Search/.test(f.message), 'HubSpot: how they heard fills its own field, and stays in the message', JSON.stringify(f));
  const s2 = openContact(okHs, cfg); s2.fill({ heard: '' }); await s2.send();
  ok(!s2.calls[0].body.fields.some(x => x.name === 'how_did_you_hear_about_us'), 'HubSpot: an unanswered "how did you hear" is left out');
  ok(c.body && c.body.context && /spacesdesignerhomes\.com/.test(c.body.context.pageUri), 'HubSpot: page address sent as context');
  ok(/Thanks! We got your message/.test(s.msg.textContent), 'HubSpot: thanks shows after HubSpot accepts');
  ok(/^We want a new kitchen\./.test(f.message), 'HubSpot: their own words come first in the message', f.message);
  ok(s.form.getAttribute('data-hs-do-not-collect') === 'true', 'HubSpot: the form tells HubSpot not to collect it a second time (no duplicate submissions)');
}
{ // a preview or local address never reaches HubSpot
  const cfg = { hs: { portal: '245324294', contact: 'e3f7dd1c-83ee-44f3-9724-c00211e84cfd' }, hosts: ['spacesdesignerhomes.com'] };
  const s = openContact(async () => ({ ok: true, status: 200, json: async () => ({}) }), cfg, 'https://preview.example.com/contact/?team=off');
  s.fill(); await s.send();
  ok(s.calls.length === 0, 'HubSpot: a preview address (not the real domain) never sends to HubSpot');
}
{ // a plain refusal (not busy, not down) is not retried and keeps what was typed
  const cfg = { hs: { portal: '245324294', contact: 'e3f7dd1c-83ee-44f3-9724-c00211e84cfd' }, hosts: ['spacesdesignerhomes.com'] };
  const s = openContact(async () => ({ ok: false, status: 400, json: async () => ({ errors: [{ errorType: 'FIELD_NOT_IN_FORM_DEFINITION' }] }) }), cfg);
  s.fill({ msg: 'Keep this text.', heard: '' }); await s.send();
  ok(s.calls.length === 1 && /could not send/.test(s.msg.textContent) && s.form.elements.msg.value === 'Keep this text.', 'HubSpot: other refusals say it did not send, keep the text, no second try', s.msg.textContent);
}
{ // HubSpot does not take the "how did you hear" field or choice: the message still gets through, once, without it
  const cfg = { hs: { portal: '245324294', contact: 'e3f7dd1c-83ee-44f3-9724-c00211e84cfd' }, hosts: ['spacesdesignerhomes.com'] };
  const heardOf = c => c.body.fields.some(x => x.name === 'how_did_you_hear_about_us');
  const s = openContact(async (b, n) => (n === 1 ? { ok: false, status: 400, json: async () => ({ errors: [{ errorType: 'FIELD_NOT_IN_FORM_DEFINITION' }] }) } : { ok: true, status: 200, json: async () => ({}) }), cfg);
  s.fill({ heard: 'Houzz' }); await s.send();
  ok(s.calls.length === 2 && heardOf(s.calls[0]) && !heardOf(s.calls[1]) && /Heard about us: Houzz/.test(s.calls[1].body.fields.find(x => x.name === 'message').value) && /Thanks! We got your message/.test(s.msg.textContent), 'HubSpot refuses the heard field: sent again without it, the answer kept in the message', s.msg.textContent);
  const s2 = openContact(async () => ({ ok: false, status: 400, json: async () => ({ errors: [{ errorType: 'OTHER' }] }) }), cfg);
  s2.fill(); await s2.send();
  ok(s2.calls.length === 2 && /could not send/.test(s2.msg.textContent), 'HubSpot refuses both times: stops after two and says it did not send', s2.msg.textContent);
}
{ // HubSpot refuses: the visitor never sees thanks
  const cfg = { hs: { portal: '245324294', contact: 'e3f7dd1c-83ee-44f3-9724-c00211e84cfd' }, hosts: ['spacesdesignerhomes.com'] };
  const s = openContact(async () => ({ ok: false, status: 500, json: async () => ({}) }), cfg);
  s.fill(); await s.send();
  ok(!/Thanks! We got your message/.test(s.msg.textContent) && /not working right now|could not/i.test(s.msg.textContent) && s.form.elements.name.value === 'Pat Example', 'HubSpot error: no fake thanks, typed text kept, call/email offered', s.msg.textContent);
  const s2 = openContact(async () => ({ ok: false, status: 400, json: async () => ({ errors: [{ errorType: 'INVALID_EMAIL' }] }) }), cfg);
  s2.fill(); await s2.send();
  ok(/check your email address/.test(s2.msg.textContent), 'HubSpot invalid email: asks to check the address');
}
{ // CSP lets the page reach HubSpot only when a HubSpot form is configured
  const { csp } = await import('./lib.mjs');
  const base = { origin: 'https://spacesdesignerhomes.com/', analyticsHosts: ['spacesdesignerhomes.com'], hubspotId: '245324294', hubspotHost: 'js-na2.hs-scripts.com' };
  ok(/connect-src[^;]*https:\/\/api\.hsforms\.com/.test(csp({ ...base, hubspotForms: { contact: 'x' } })), 'CSP: connect-src allows api.hsforms.com when a HubSpot form is set');
  ok(!/https:\/\/api\.hsforms\.com/.test(csp({ ...base })), 'CSP: api.hsforms.com not listed when no HubSpot form is set');
}

{ // a browser that blocks HubSpot (Brave, ad blockers): the message goes through our own address instead
  const cfg = { hs: { portal: '245324294', contact: 'e3f7dd1c-83ee-44f3-9724-c00211e84cfd' }, hosts: ['spacesdesignerhomes.com'] };
  const s = openContact(async (b, n) => { if (n === 1) throw new TypeError('Failed to fetch'); return { ok: true, status: 200, json: async () => ({}) }; }, cfg);
  s.fill(); await s.send();
  ok(s.calls.length === 2 && s.calls[1].url === '/api/lead' && s.calls[1].body.form === 'contact' && s.calls[1].body.fields.length > 3, 'HubSpot blocked: the message goes through /api/lead', JSON.stringify(s.calls.map(c => c.url)));
  ok(/Thanks! We got your message/.test(s.msg.textContent), 'HubSpot blocked: thanks shows once our own address confirms');
}
{ // the backup address itself
  const src = fs.readFileSync(new URL('./lead-worker.js', import.meta.url), 'utf8').replace('__FORMS__', JSON.stringify({ portal: '1', contact: 'c-id' }));
  const worker = (await import('data:text/javascript,' + encodeURIComponent(src))).default;
  const real = globalThis.fetch, sent = []; globalThis.fetch = async (u, o) => { sent.push([u, JSON.parse(o.body)]); return new Response('{}', { status: 200 }); };
  const hit = (body, origin = 'https://spacesdesignerhomes.com', method = 'POST') => worker.fetch(new Request('https://spacesdesignerhomes.com/api/lead', { method, headers: { Origin: origin }, body: method === 'POST' ? JSON.stringify(body) : undefined }), {});
  const good = { form: 'contact', fields: [{ name: 'email', value: 'a@b.co' }, { name: 'how_did_you_hear_about_us', value: 'Houzz' }, { name: 'lifecyclestage', value: 'x' }], context: { pageUri: 'https://spacesdesignerhomes.com/contact/' } };
  ok((await hit(good)).status === 200 && /\/1\/c-id$/.test(sent[0][0]) && sent[0][1].fields.length === 2, 'backup address: passes only known fields to the right form', JSON.stringify(sent));
  ok((await hit(good, 'https://evil.example')).status === 403 && (await hit({ ...good, form: 'other' })).status === 400 && (await hit(null, undefined, 'GET')).status === 405 && sent.length === 1, 'backup address: other sites, unknown forms and plain visits are refused');
  const page = await worker.fetch(new Request('https://spacesdesignerhomes.com/about/'), { ASSETS: { fetch: async () => new Response('page') } });
  ok(await page.text() === 'page', 'backup address: every other address is just the site');
  globalThis.fetch = real;
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
