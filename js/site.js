/* Spaces Designer Homes — site engine.
   The whole site renders from App.state, so the customize panel can change anything and re-render. */

const STORE_KEY = 'spaces-site-v1';

/* The cog editor is for the Spaces team. It turns on for localhost (Rocco's computer),
   or on any browser that has opened the team link once (?team=CODE). ?team=off hides it in that browser, to see the site as visitors do.
   Everyone else gets the plain website: no cog, no editor code, and no saved changes from this browser.
   The code is not a password: the editor only ever changes what this one browser shows. */
const TEAM_CODE = 'sdh-preview';
const EDITOR_ON = (() => {
  const q = new URLSearchParams(location.search).get('team');
  let saved = null;
  try {
    if (q === TEAM_CODE) localStorage.setItem('spaces-team', '1');
    if (q === 'off') localStorage.setItem('spaces-team', '0');   // "see it the way visitors do"
    saved = localStorage.getItem('spaces-team');
  } catch (e) { /* storage blocked */ }
  if (saved === '0') return false;
  if (saved === '1') return true;
  return /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
})();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Settings the build puts in the page (tools/site.config.json): form address, analytics ids. All public by design. */
const SDH = (() => { try { return JSON.parse(document.querySelector('meta[name="sdh-config"]').content) || {}; } catch (e) { return {}; } })();

/* Where this visit came from, kept for this visit only (session storage) and sent only when someone presses Send. */
const VISIT = (() => {
  const own = location.hostname;
  let v = null;
  try { v = JSON.parse(sessionStorage.getItem('sdh-visit') || 'null'); } catch (e) { /* storage blocked */ }
  if (!v) {
    const q = new URLSearchParams(location.search);
    let ref = ''; try { ref = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch (e) { /* no referrer */ }
    if (ref === own.replace(/^www\./, '')) ref = '';
    const tag = ['utm_source', 'utm_medium', 'utm_campaign'].map(k => q.get(k) || '').filter(Boolean).join(' / ');
    v = { ref, tag, first: location.pathname, pages: 0 };
  }
  return v;
})();
const tracking = () => !!(SDH.ga4 || SDH.clarity || SDH.hub);
const saveVisit = () => { try { sessionStorage.setItem('sdh-visit', JSON.stringify(VISIT)); } catch (e) { /* fine */ } };

/* Real page addresses (spacesdesignerhomes.com/team/), so Google and answer engines can read each page.
   BASE is where the site lives, from the <base> tag: "/" on the real domain, "/spaces-website/" on the preview.
   Templates still write links as "#/team"; render() turns them into real addresses. Old "#/" links still work. */
const BASE = new URL(document.baseURI).pathname.replace(/[^/]*$/, '');
const cleanPath = p => String(p || '').replace(/^#?\/?/, '').replace(/[?#].*$/, '').replace(/index\.html$/, '').replace(/\/+$/, '');
const pageUrl = p => { const c = cleanPath(p); return BASE + (c ? c + '/' : ''); };
const safeDecode = p => { try { return decodeURI(p); } catch (e) { try { return decodeURI(p.replace(/%[0-9a-fA-F]?$/, '')); } catch (e2) { return 'not-found'; } } };   // a malformed address like /team/%E0%A4 must not stop the page; a stray % on the end of a real address (chat apps add one) is dropped
const currentPath = () => (location.pathname.startsWith(BASE) ? cleanPath(safeDecode(location.pathname.slice(BASE.length))) : '');
const routeHash = () => '#/' + currentPath();   // how notes remember which page they are on
// Remember where the visitor is (scroll, search text, filter chip) in the current history entry, so Back and Forward can return there.
function saveView() {
  try {
    if (!App.booted || App.restoring || location.pathname !== App.shownPath) return;   // never save while a restore is still settling   // the address already moved on but the old page is still drawn
    const site = $('#site'); if (!site) return;
    const input = $('#psearch', site) || $('#bsearch', site);
    const chip = $('.chip[aria-pressed="true"][data-kind], .chip[aria-pressed="true"][data-topic]', site);
    history.replaceState({ ...(history.state || {}), scroll: { s: site.scrollTop, w: window.scrollY }, q: input ? input.value : '', filter: chip ? (chip.dataset.kind || chip.dataset.topic) : '' }, '');
  } catch (e) { /* history can refuse in odd frames; never break navigation */ }
}
function navigate(p) {
  const url = pageUrl(p);
  if (url !== location.pathname) { saveView(); history.pushState({}, '', url); }
  App.go();
}
const realLinks = html => html.replace(/href="#\/([^"]*)"/g, (m, p) => `href="${pageUrl(p)}"`);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
const setPath = (o, p, v) => { const ks = p.split('.'); let a = o; ks.slice(0, -1).forEach(k => (a = a[k])); a[ks[ks.length - 1]] = v; };
/* Path -> new value for every spot that differs. A list that grew or shrank is stored whole. */
function diffContent(a, b, path = '', out = {}) {
  if (Array.isArray(a) && Array.isArray(b) && a.length !== b.length) { out[path] = b; return out; }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => diffContent(a[k], b[k], path ? `${path}.${k}` : k, out));
    return out;
  }
  if (JSON.stringify(a) !== JSON.stringify(b)) out[path] = b;
  return out;
}

const App = {
  state: null,
  history: [],
  future: [],
  listeners: [],
  route: { name: '', param: '' },

  init() {
    this.state = this.load();
    applySettings();
    // An old "#/team" link becomes /team/ before the page draws.
    const fromHash = () => { if (location.hash.startsWith('#/')) { history.replaceState({}, '', pageUrl(location.hash) + location.search); return true; } };
    fromHash();
    window.addEventListener('hashchange', () => { if (fromHash()) this.go(); });
    // The page is rebuilt on Back/Forward, so the browser's own scroll restore would act on the wrong content: we restore it ourselves.
    try { history.scrollRestoration = 'manual'; } catch (e) { /* ignore */ }
    window.addEventListener('popstate', e => this.go(e.state));
    // Keep the current entry up to date as the visitor scrolls, types or picks a chip (Forward needs the page we just left).
    let saveT = 0;
    const later = () => { clearTimeout(saveT); saveT = setTimeout(saveView, 150); };
    document.addEventListener('scroll', later, { capture: true, passive: true });
    document.addEventListener('input', later, true);
    document.addEventListener('click', later, true);
    // The show fallback is set first, so a page that fails to draw still becomes visible.
    const show = () => { if (this.ready) return; this.ready = true; document.documentElement.classList.add('site-ready'); };
    setTimeout(show, 1800);
    // A reload (or coming back from a phone/email link) returns to the saved spot, as the browser used to.
    const st = history.state && history.state.scroll ? history.state : undefined;
    try { this.go(st, true); } catch (err) { console.error(err); show(); }
    this.booted = true;
    // Show the page once, gently, after the fonts and the first photo are ready,
    // instead of letting each piece pop in on its own.
    const first = $('#site .slide.on img, #site .hero img');
    const waits = [document.fonts ? document.fonts.ready : null, first && first.decode ? first.decode().catch(() => {}) : null].filter(Boolean);
    Promise.all(waits).then(show, show);
  },
  fresh() {
    return { settings: deepCopy(DEFAULT_SETTINGS), content: deepCopy(DEFAULT_CONTENT), notes: [], author: '' };
  },
  /* Saved data is merged over the defaults, so new content added later still shows up. */
  normalize(s) {
    const f = this.fresh();
    return {
      settings: { ...f.settings, ...(s.settings || {}) },
      content: { ...f.content, ...(s.content || {}) },
      notes: Array.isArray(s.notes) ? s.notes : [],
      author: s.author || '',
    };
  },
  /* Only the differences from the defaults are stored, so when Rocco updates the site
     (new photos, new words), visitors still get them unless they changed that spot. */
  load() {
    if (!EDITOR_ON) return this.fresh();
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && s.format === 2) {
        const st = this.fresh();
        Object.assign(st.settings, s.settings);
        Object.entries(s.changes || {}).forEach(([p, v]) => { try { setPath(st.content, p, v); } catch (e) { /* spot no longer exists */ } });
        st.notes = s.notes || [];
        st.author = s.author || '';
        return st;
      }
      if (s && s.settings) return this.normalize(s);
    } catch (e) { /* private mode or bad data: start fresh */ }
    return this.fresh();
  },
  compact() {
    const settings = {};
    Object.keys(this.state.settings).forEach(k => {
      if (JSON.stringify(this.state.settings[k]) !== JSON.stringify(DEFAULT_SETTINGS[k])) settings[k] = this.state.settings[k];
    });
    return { format: 2, settings, changes: diffContent(DEFAULT_CONTENT, this.state.content), notes: this.state.notes, author: this.state.author };
  },
  save() {
    if (!EDITOR_ON) return true;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(this.compact())); return true; }
    catch (e) { toast('This browser is out of room to save. Try a smaller photo, or download your version.'); return false; }
  },
  get(path) { return getPath(this.state, path); },

  /* Every change goes through here so Undo works. */
  change(fn, { render = true } = {}) {
    this.history.push(JSON.stringify(this.state));
    if (this.history.length > 80) this.history.shift();
    this.future = [];
    fn(this.state);
    this.save();
    applySettings();
    if (render) this.render();
    this.emit('change');
  },
  replace(newState) {
    this.change(s => Object.assign(s, this.normalize(newState)));
  },
  undo() { this.step(this.history, this.future); },
  redo() { this.step(this.future, this.history); },
  step(from, to) {
    if (!from.length) return;
    to.push(JSON.stringify(this.state));
    this.state = JSON.parse(from.pop());
    this.save();
    applySettings();
    this.render();
    this.emit('change');
  },
  // Back/Forward: put the search text and filter back (through the same handlers typing and clicking use), then scroll once laid out.
  restoreView(v) {
    const site = $('#site');
    const input = $('#psearch', site) || $('#bsearch', site);
    if (input && v.q) { input.value = v.q; input.dispatchEvent(new Event('input', { bubbles: true })); }
    if (v.filter) {
      const chip = $$('.chip[data-kind], .chip[data-topic]', site).find(c => (c.dataset.kind || c.dataset.topic) === v.filter);
      if (chip) chip.click();
    }
    const apply = () => { site.scrollTop = v.scroll.s || 0; if (!inFrame()) window.scrollTo(0, v.scroll.w || 0); };
    this.restoring = true;
    apply();
    requestAnimationFrame(() => { apply(); requestAnimationFrame(() => { apply(); setTimeout(() => { apply(); this.restoring = false; }, 250); }); });
  },
  on(fn) { this.listeners.push(fn); },
  emit(type) { this.listeners.forEach(fn => fn(type)); },

  go(saved, first) {
    const [name = '', param = '', sub = ''] = currentPath().split('/');
    const known = PAGES[name] && name !== 'not-found' ? name : 'not-found';
    const changing = this.route.name !== known || this.route.param !== param || this.route.sub !== sub;
    this.route = { name: known, param, sub };
    this.shownPath = location.pathname;
    this.drawn = false;
    try { this.render(); }
    catch (err) {
      console.error(err);
      // The page body was already drawn: keep it rather than reloading over a small late error.
      if (this.drawn) { /* keep the drawn page */ } else {
      // Moving between pages: a full load of the real address is the safest way out.
      if (this.booted) { location.reload(); return; }
      // First load: show the not-found page instead of a blank one.
      this.route = { name: 'not-found', param: '', sub: '' };
      try { this.render(); } catch (err2) { console.error(err2); }
      }
    }
    const restore = (this.booted || first) && saved && saved.scroll ? saved : null;
    try { if (restore) this.restoreView(restore); else scrollSiteTop(); }
    catch (err) { console.error(err); this.restoring = false; scrollSiteTop(); }
    // After moving to another page, keyboard and screen-reader users land on the new page.
    if (this.booted) {
      const ae = document.activeElement;
      if (!ae || ae === document.body || $('#site').contains(ae)) { const m = $('#main'); if (m) m.focus({ preventScroll: true }); }
    }
    // A soft fade when moving to another page, so it doesn't jump.
    if (changing && this.ready) {
      const site = $('#site');
      site.classList.remove('page-in'); void site.offsetWidth; site.classList.add('page-in');
    }
  },
  render() {
    const site = $('#site');
    const page = PAGES[this.route.name];
    stopHero();
    lbReturn = null;   // route change replaces the whole page, including the photo viewer
    site.classList.remove('menu-open'); document.documentElement.style.overflow = ''; document.documentElement.style.paddingRight = '';
    site.innerHTML = realLinks(header() + `<main id="main" tabindex="-1">${placeNames(page.render(this.route.param, this.route.sub))}</main>` + footer() + stickyBar() + lightboxShell());
    // A page with no big top photo starts with the solid top bar, before anything is measured, so the bar doesn't
    // fade from see-through to solid each time the page is drawn (visible now that pages show before the scripts run).
    { const hdr = $('.hdr', site); if (hdr && !$('.hero', site)) { hdr.classList.remove('on-photo'); hdr.classList.add('solid'); } }
    this.drawn = true;
    const own = page.title(this.route.param, this.route.sub) + (this.route.name ? ' | Spaces Designer Homes' : '');
    try {
      document.title = SDH_SEO.title(this.route, own);   // js/seo.js has the search titles
      setMeta();
    } catch (e) { console.error(e); }   // a title problem must not stop the page being set up
    afterRender();
    VISIT.pages++; saveVisit();
    this.emit('render');
  },
};

/* ---------- small render helpers ---------- */
const T = p => getPath(App.state.content, p);
// Town names stay on one line in the big headlines, so a phone never shows "Grand" on one line and "Rapids" on the next.
const placeNames = html => html.replace(/<h[12][ >][^]*?<\/h[12]>/g, h => h.replace(/\b(Grand|West|East|Spring|Byron|New)( Grand)? (Rapids|Michigan|Haven|Lake|Center|Richmond)\b/g, m => m.replace(/ /g, '\u00a0')));
const E = (p, tag = 'span', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-edit="content.${p}">${esc(T(p))}</${tag}>`;
/* Keeps our full name together on its own line in a page's big title (Tim, Dec 21). */
const brandLine = html => html.replace('Spaces Designer Homes', '<span class="brand-line">Spaces Designer Homes</span>');
const srcOf = v => (!v ? '' : v.startsWith('data:') || v.includes('/') ? v : photoSrc(v));
const altOf = v => {
  const p = photo(v); if (!p) return 'Photo of a Spaces Designer Homes project';
  if (p.alt) return p.alt;   // a photo that says what it is in its own words (e.g. a stock photo that is not our work)
  if (p.project === 'studio') return `Design selections at the Spaces Designer Homes Design Studio, ${p.town}`;
  const name = projName(p);   // a photo with no project name used to read "More in , Grand Rapids"
  // desc = what this photo shows, in a few plain words (PHOTOS in data.js), so photos of one room do not all share one label.
  const what = p.desc ? p.desc.charAt(0).toUpperCase() + p.desc.slice(1) : (ROOMS[p.cat] || 'Photo');
  if (!name) return `Home by Spaces Designer Homes, ${p.town}`;
  // A group of homes (Remodel highlights, More Spaces homes) is not one place, so it is not named as one.
  if ((project(p.project) || {}).group) return `${what} by Spaces Designer Homes, ${p.town}`;
  return `${what} in ${name}${name === p.town ? '' : `, ${p.town}`}, built by Spaces Designer Homes`;
};
/* Library photos load at the right size for the screen, over a tiny blurred preview,
   so nothing ever flashes white while a photo loads. Uploaded photos are used as is. */
const SIZES = {
  full: '100vw',
  half: '(min-width: 900px) 50vw, 100vw',
  third: '(min-width: 900px) 33vw, 50vw',
  stack: '(min-width: 900px) 33vw, (min-width: 600px) 50vw, 100vw', /* cards that are one per row on a phone */
  post: '(min-width: 900px) 33vw, 100vw',
  card: '(min-width: 760px) 40vw, 85vw',
};
function imgAttrs(v, sizes = SIZES.full) {
  const p = photo(v);
  if (!p) return `src="${esc(srcOf(v))}"`;
  const f = p.src;
  const m = IMGMETA[f];
  if (!m) return `src="${IMG + f}"`;
  const long = Math.max(m[0], m[1]);
  const at = n => Math.round(m[0] * Math.min(1, n / long));
  const set = [`${IMG}sm/${f} ${at(640)}w`, `${IMG}md/${f} ${at(1280)}w`];
  if (long > 1280) set.push(`${IMG}${f} ${m[0]}w`);
  return `src="${IMG}md/${f}" width="${m[0]}" height="${m[1]}" srcset="${set.join(', ')}" sizes="${sizes}" data-full="${IMG + f}" style="background-image:url(data:image/png;base64,${m[2]})"`;
}
// The same photo as a lighter WebP file, when tools/make-webp.py has made one (WEBP in js/imgmeta.js lists them).
// <picture> lets the browser take the WebP and fall back to the JPEG in the <img> if it can't show WebP.
const hasWebp = f => typeof WEBP !== 'undefined' && WEBP.includes(f);
// Photos whose WebP files were remade: a new ?v= number makes browsers and the web host fetch the new file
// instead of a copy they kept (photos are kept for a week). Raise the number each time a photo is redone.
const WEBP_VERSION = { '2025-10-img_1031.jpg': 2 };
function pic(v, sizes, img) {
  const p = photo(v), f = p && p.src, m = f && IMGMETA[f];
  if (!m || !hasWebp(f)) return img;
  const long = Math.max(m[0], m[1]);
  const at = n => Math.round(m[0] * Math.min(1, n / long));
  const w = f.replace(/\.jpe?g$/i, '.webp') + (WEBP_VERSION[f] ? `?v=${WEBP_VERSION[f]}` : '');
  // WebP has an extra phone size (ph, 960 on the long side): most phones need about 720-1100 pixels across.
  const set = [`${IMG}sm/${w} ${at(640)}w`, `${IMG}ph/${w} ${at(960)}w`, `${IMG}md/${w} ${at(1280)}w`];
  if (long > 1280) set.push(`${IMG}${w} ${m[0]}w`);
  return `<picture><source type="image/webp" srcset="${set.join(', ')}" sizes="${sizes}">${img}</picture>`;
}
const I = (full, cls = '', eager = false, sizes = SIZES.full) => {
  const v = App.get(full);
  return pic(v, sizes, `<img${cls ? ` class="${cls}"` : ''} data-img="${full}" ${imgAttrs(v, sizes)} alt="${esc(altOf(v))}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`);
};
const voice = () => (VOICES[App.state.settings.voice] ? App.state.settings.voice : 'you');
const EV = (k, tag = 'span', cls = '') => E(`voice.${voice()}.${k}`, tag, cls);
// Only plain web links are allowed in places people can edit (no javascript: and the like).
const safeUrl = u => (/^(https?:|mailto:|tel:|#|\/|assets\/)/i.test(String(u || '').trim()) ? String(u).trim() : '#');
/* Email addresses as people see them: our domain in title case (Tim, Dec 17 2026), e.g. Info@SpacesDesignerHomes.com.
   Only the shown text changes; the mailto: address stays as it is. */
const shownEmail = e => String(e || '').replace(/^[a-z]/, c => c.toUpperCase()).replace(/@spacesdesignerhomes\.com$/i, '@SpacesDesignerHomes.com');
const link = (route, label, cls = '') => `<a href="#/${route}"${cls ? ` class="${cls}"` : ''}>${label}</a>`;

/* Line drawings for the process steps, built on the roof-and-chimney shape of the Spaces icon. */
const DRAW = {
  vision: '<circle cx="32" cy="32" r="21"/><path d="M32 6v5M32 53v5M6 32h5M53 32h5"/><path d="M32 15.5v2M32 46.5v2M15.5 32h2M46.5 32h2" opacity=".5"/><path class="g f" d="M32 17.5 37 32l-5 14.5L27 32Z"/><path class="g" d="M27 32h10"/><circle cx="32" cy="32" r="1.6"/>',
  plan: '<path class="f" d="M11 11h37l6 6v36H11Z"/><path d="M48 11v6h6"/><path class="g" d="M18 31 30 21l12 10"/><path class="g" d="M21 28.5V41h18V28.5"/><path class="g" d="M27.5 41v-6.5h5V41"/><path d="M18 47.5h24M18 45.5v4M42 45.5v4"/>',
  swatch: '<g transform="rotate(-26 32 49)"><rect class="f" x="25.5" y="11" width="13" height="42" rx="2"/><path d="M25.5 19h13"/></g><g transform="rotate(26 32 49)"><rect class="f" x="25.5" y="11" width="13" height="42" rx="2"/><path d="M25.5 19h13"/></g><rect class="f" x="25.5" y="11" width="13" height="42" rx="2"/><path class="g" d="M25.5 19h13M25.5 26h13"/><circle cx="32" cy="47" r="2"/>',
  build: '<path class="g" d="M9 32 32 13l23 19Z"/><path class="g" d="M32 13v19M20.5 32 32 22.5 43.5 32"/><path d="M14 32v22M50 32v22M23 32v22M32 32v22M41 32v22"/><path d="M14 43h36" opacity=".5"/><path d="M6 54h52"/>',
  key: '<circle cx="19" cy="32" r="11.5"/><circle class="g" cx="19" cy="32" r="4.5"/><path d="M30.5 32H57"/><path d="M35 28.5v7"/><path class="g" d="M45 32v6.5h4V35h3.5v5H57V32"/>',
  home: '<path class="g" d="M5 41 16 31.5 27 41"/><path d="M8 38.5V53h16V38.5"/><path d="M29 35.5 44 22.5l15 13"/><path d="M33 32v21h22V32"/><path d="M48.5 27.3V20h4.5v4"/><path class="g" d="M14 26c2-10 13-15 23-11"/><path class="g" d="m33.5 12.5 3.6 2.6-2.4 3.8"/><path d="M4 53h56"/>',
  torch: '<path class="g" d="M32 5c5.5 6 8.5 10.5 8.5 15.5a8.5 8.5 0 0 1-17 0c0-3.2 1.6-5.8 3.6-7.8.3 3 1.7 5 3.7 5.7-1-4.2 0-9 1.2-13.4Z"/><path d="M20 31h24l-4.5 8h-15Z"/><path d="m26.5 39 2.3 20h6.4l2.3-20"/><path d="M8 59h48"/>',
  sign: '<path d="M15 7h25l11 11v39H15Z"/><path d="M40 7v11h11"/><path d="M22 22h12M22 29h20"/><path class="g" d="m23 42 6 6 13-14"/>',
};
const drawing = k => `<svg class="draw" viewBox="0 0 64 64" aria-hidden="true">${DRAW[k]}</svg>`;
const chevron = dir => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${dir < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
const paras = s => esc(s).split(/\n\s*\n/).map(x => `<p>${x}</p>`).join('');
const initials = n => n.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const fmtDate = d => new Date(d + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

const LOGO_BOX = { 'logo-horizontal': [272, 59], 'logo-stacked': [180, 169], 'logo-icon': [157, 103], badge: [256, 256] };
const logoBox = f => { const [w, h] = LOGO_BOX[f]; return `width="${w}" height="${h}"`; };
function logo(where) {
  const L = LOGOS[App.state.settings.logo] || LOGOS.horizontal;
  if (L.file === 'badge') return `<img class="logo logo-badge" src="assets/logo/badge.svg?v=2" ${logoBox('badge')} alt="Spaces Designer Homes">`;
  const file = where === 'footer' && L.file !== 'logo-icon' ? 'logo-stacked' : L.file;
  return `<img class="logo logo-${L.file} logo-light" src="assets/logo/${file}-light.svg?v=2" ${logoBox(file)} alt="Spaces Designer Homes"><img class="logo logo-${L.file} logo-dark" src="assets/logo/${file}-navy.svg?v=2" ${logoBox(file)} alt="" aria-hidden="true">`;
}

/* ---------- header, footer, floating bar ---------- */
const NAV = [
  { label: 'Home', route: '' },
  { label: 'Build', hub: 'build', kids: [['design-build', 'Design-Build'], ['home-design', 'Home Design'], ['custom-homes', 'Custom Homes'], ['lake-homes', 'Lake Homes'], ['additions', 'Additions'], ['remodeling', 'Remodeling']] },
  { label: 'Our Projects', hub: 'projects', kids: [['projects', 'All Projects'], ['areas', 'Where We Build']] },
  { label: 'Design Studio', route: 'studio' },
  { label: 'Why Spaces', hub: 'about-us', kids: [['about', 'Our Story'], ['team', 'Meet Your Team'], ['awards', 'Awards']] },
  { label: 'FAQ', route: 'faq' },
  { label: 'Blog', route: 'blog' },
  { label: 'University', route: 'university', soon: true },
];

function header() {
  const r = App.route.name;
  const active = item => (item.route === r || item.hub === r || (item.kids || []).some(k => k[0] === r) ? ' aria-current="page"' : '');
  // Menu headings with a dropdown are links too: to an overview page, or straight to the first page (cog setting).
  const target = n => (App.state.settings.navClick === 'first' ? n.kids[0][0] : n.hub);
  const items = NAV.map(n => n.kids
    ? `<li class="has-kids"><a class="nav-top" href="#/${target(n)}"${active(n)}>${n.label}</a><button type="button" class="nav-caret" aria-expanded="false" aria-label="Show ${n.label} pages"><svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4"/></svg></button>
        <ul class="sub">${n.kids.map(k => `<li><a href="#/${k[0]}">${k[1]}</a></li>`).join('')}</ul></li>`
    : `<li><a class="nav-top" href="#/${n.route}"${active(n)}>${n.label}${n.soon ? ' <small>soon</small>' : ''}</a></li>`).join('');
  const mobile = NAV.map((n, i) => n.kids
    ? `<li style="--i:${i}"><a class="m-group" href="#/${target(n)}">${n.label}</a><ul>${n.kids.map(k => `<li><a href="#/${k[0]}"${k[0] === r ? ' aria-current="page"' : ''}>${k[1]}</a></li>`).join('')}</ul></li>`
    : `<li style="--i:${i}"><a href="#/${n.route}"${active(n)}>${n.label}${n.soon ? ' <small>soon</small>' : ''}</a></li>`).join('');
  return `<header class="hdr on-photo" data-sec="header" data-label="Top menu">
    <a class="brand" href="#/" aria-label="Spaces Designer Homes, home">${logo('header')}</a>
    <nav class="nav" aria-label="Main"><ul>${items}</ul></nav>
    <a class="btn btn-hdr" href="#/contact">Contact us</a>
    <a class="call-btn" href="#/contact" aria-label="Contact us"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16v11H4z"/><path d="m4.5 7 7.5 6 7.5-6"/></svg></a>
    <button type="button" class="menu-btn" aria-expanded="false" aria-controls="mmenu"><span class="bars" aria-hidden="true"></span><span class="sr">Menu</span></button>
    <div class="m-scrim" aria-hidden="true"></div>
    <div class="mmenu" id="mmenu" inert>
      <ul>${mobile}<li style="--i:${NAV.length}"><a href="#/contact" class="m-contact">Contact us</a></li></ul>
      <p class="m-reach"><a href="tel:${T('biz.phone').replace(/\D/g, '')}">${esc(T('biz.phone'))}</a><a href="mailto:${esc(T('biz.email'))}">${esc(shownEmail(T('biz.email')))}</a></p>
    </div>
  </header>`;
}

function footer() {
  return `<footer class="ftr" data-sec="footer" data-label="Bottom of page">
    <div class="ftr-top">
      <div class="ftr-brand">${logo('footer')}<p>${E('footer.blurb')}</p></div>
      <div class="ftr-cols">
        <div><h2>Build</h2><ul><li>${link('design-build', 'Design-Build')}</li><li>${link('home-design', 'Home Design')}</li><li>${link('custom-homes', 'Custom Homes')}</li><li>${link('lake-homes', 'Lake Homes')}</li><li>${link('additions', 'Additions')}</li><li>${link('remodeling', 'Remodeling')}</li><li>${link('studio', 'Design Studio')}</li></ul></div>
        <div><h2>Explore</h2><ul><li>${link('projects', 'Our Projects')}</li><li>${link('areas', 'Where We Build')}</li><li>${link('blog', 'Blog')}</li><li>${link('university', 'Spaces University')}</li><li>${link('faq', 'FAQ')}</li></ul></div>
        <div><h2>Why Spaces</h2><ul><li>${link('about', 'Our Story')}</li><li>${link('team', 'Meet Your Team')}</li><li>${link('awards', 'Awards')}</li></ul></div>
        <div><h2>Contact Us</h2><ul class="reach">
          <li><a href="tel:${T('biz.phone').replace(/\D/g, '')}">${E('biz.phone')}</a></li>
          <li><a class="ftr-email" href="mailto:${esc(T('biz.email'))}"><span data-edit="content.biz.email">${esc(shownEmail(T('biz.email'))).replace('@', '<wbr>@')}</span></a></li>
          <li><a href="https://maps.google.com/?q=${encodeURIComponent(T('biz.street') + ' ' + T('biz.city'))}" target="_blank" rel="noopener">${E('biz.street')}<br>${E('biz.city')}</a></li>
          <li class="social">${[['bbb', 'BBB'], ['houzz', 'Houzz'], ['facebook', 'Facebook'], ['youtube', 'YouTube'], ['instagram', 'Instagram'], ['google', 'Google reviews']].filter(([k]) => T(`biz.${k}`)).map(([k, l]) => `<a href="${esc(safeUrl(T(`biz.${k}`)))}" target="_blank" rel="noopener noreferrer">${l}</a>`).join('')}</li>
        </ul></div>
      </div>
    </div>
    <div class="ftr-bottom">
      <p class="ftr-tag slogan">${E('footer.tagline')}</p>
      <p>© ${new Date().getFullYear()} Spaces Designer Homes LLC. All rights reserved. BBB Accredited Business. ${link('awards', esc(T('awards.award')) + ', ' + esc(T('awards.awardDetail')), 'ftr-award')}. Serving Grand Rapids, Holland, Saugatuck, Lowell, Spring Lake, Muskegon and the lakeshore.</p>
      <div class="ftr-legal"><p>${link('privacy-policy', 'Privacy policy')}${link('terms', 'Terms of use')}${tracking() ? '<button class="linklike" type="button" data-cookie-choices>Cookie choices</button>' : ''}</p><p class="ftr-credit">Website by Rocco Doll</p></div>
    </div>
  </footer>`;
}

/* Photos live inside the site (assets/img). The site never connects to Google Drive. */
const fullSrc = p => IMG + p.src;
const thumbSrc = p => `${IMG}sm/${p.src}`;

/* Small contact bar on phones: home page only, after the top video, gone again near the contact form. */
const stickyBar = () => (App.route.name === '' && App.state.settings.stickyContact !== 'off'
  ? `<aside class="sticky-cta" aria-label="Contact us" inert><span>Ready to talk about your home?</span><a class="btn btn-solid" href="#/contact">Contact us</a></aside>` : '');

const lightboxShell = () => `<div class="lb" hidden role="dialog" aria-modal="true" aria-label="Photo viewer">
  <div class="lb-top"><span class="lb-count"></span><button type="button" class="lb-x"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>Close</button></div>
  <figure><img alt="" width="1" height="1" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><figcaption></figcaption></figure>
  <div class="lb-nav"><button type="button" class="lb-prev" aria-label="Previous photo">${chevron(-1)}</button><button type="button" class="lb-next" aria-label="Next photo">${chevron(1)}</button></div></div>`;

/* ---------- home page sections ---------- */
function heroHome() {
  const s = App.state.settings;
  const ids = s.heroPhotos.length ? s.heroPhotos : DEFAULT_SETTINGS.heroPhotos;
  // Split after each full stop. Written without a regex "lookbehind", which iPhones on iOS 16.3 or older cannot read (it stops the whole script there).
  const [a, b] = T('hero.title').replace(/\.\s+/g, '.\u0000').split('\u0000');
  let media;
  if (s.heroMode === 'video') {
    media = heroVideo(s.heroVideo, ids[0]);
  } else {
    media = `<div class="slides">${ids.map((id, i) => `<figure class="slide${i === 0 ? ' on' : ''}">${I('settings.heroPhotos.' + i, '', i === 0)}</figure>`).join('')}</div>`;
    // Only the first photo loads up front; the rest load once the page is showing.
  }
  const cap = id => { const p = photo(id); return p ? `<b>${esc(projName(p))}</b> ${esc(p.town)}${p.town === 'West Michigan' ? '' : ', Michigan'}` : ''; };
  return `<section class="hero hero-home" data-sec="hero" data-label="Top photo & headline">
    ${media}
    <div class="hero-shade"></div>
    <div class="hero-inner">
      <h1 class="hero-title${b ? '' : ' one'}" data-edit="content.hero.title">${esc(a)}${b ? ` <em>${esc(b)}</em>` : ''}</h1>
      <p class="hero-sub">${EV('sub')}</p>
      <div class="hero-btns"><a class="btn btn-light" href="#/contact">${EV('button')}</a><a class="link-light" href="#/projects">${E('hero.button2')}</a></div>
    </div>
    ${heroShowsAward() ? (() => { const c = VIDEOS[firstClip()]; return `<div class="hero-meta"><p class="hero-cap"><b>${esc(c.place[0])}</b> ${esc(c.place[1])}</p>${heroAward()}</div>`; })() : ''}
    ${s.heroMode !== 'video' ? `<div class="hero-meta"><p class="hero-cap">${cap(ids[0])}</p>
      <div class="hero-dots">${ids.map((_, i) => `<button type="button" aria-label="Show photo ${i + 1}"${i === 0 ? ' aria-current="true"' : ''}></button>`).join('')}</div></div>` : ''}
  </section>`;
}

/* The BBB Torch Awards Winner logo, small, in the bottom right corner of the top video. Links to the awards page. */
const heroShowsAward = () => App.state.settings.heroMode === 'video' && !App.state.settings.heroVideo;
// The alt text is what search engines and screen readers get for the logo, and it is the wording of the link on the top video.
const AWARD_LOGO_ALT = '2026 BBB Torch Awards for Ethics Winner logo, awarded to Spaces Designer Homes by BBB of Michigan';
const heroAward = () => `<a class="hero-award" href="#/awards"><span class="award-seal"><img class="award-img" src="assets/img/awards/bbb-torch-winner.png" width="600" height="600" alt="${AWARD_LOGO_ALT}" decoding="async"></span></a>`;

function heroVideo(url, fallbackId) {
  const yt = (url || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  const vm = (url || '').match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (yt) return `<div class="hero-video"><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&mute=1&loop=1&playlist=${yt[1]}&controls=0&playsinline=1" title="Spaces Designer Homes video" allow="autoplay; encrypted-media" tabindex="-1"></iframe></div>`;
  if (vm) return `<div class="hero-video"><iframe src="https://player.vimeo.com/video/${vm[1]}?background=1&autoplay=1&loop=1&muted=1" title="Spaces Designer Homes video" allow="autoplay" tabindex="-1"></iframe></div>`;
  if (url && /^https:\/\//i.test(url) && /\.(mp4|webm|mov)(\?|$)/i.test(url)) return `<div class="hero-video"><video src="${esc(url)}" autoplay muted loop playsinline></video></div>`;
  return droneVideo();
}

/* The built-in drone B-roll (a Spaces home in Holland). Phones get a lighter file,
   big screens a sharper one. The still frame shows until the video is playing. */
const clipId = () => { const c = App.state.settings.heroClip; return c === 'mix' || c === 'random' || VIDEOS[c] ? c : 'mix'; };
// One random pick per visit: a new video each time the site is opened, but it stays put while you click around.
const VISIT_PICK = Math.random();
const firstClipIndex = () => {
  const pick = clipId(), n = Object.keys(VIDEOS).length;
  if (pick === 'random' || (pick === 'mix' && App.state.settings.clipStart !== 'first')) return Math.floor(VISIT_PICK * n);
  return pick === 'mix' ? 0 : Object.keys(VIDEOS).indexOf(pick);
};
const firstClip = () => Object.keys(VIDEOS)[firstClipIndex()];
// The hero crops the video to fill the screen (object-fit: cover), so a tall phone screen blows a 16:9 clip up a lot.
// Pick the file from the pixels it really has to cover, so sharp big screens get the 1080 file.
// Phones top out at the 720 file: the 1080 one (about 9 MB a clip) stalls on a weak cell signal,
// and on a phone's small screen the difference is hard to see. A slow connection gets the 540 file.
const clipSize = () => {
  const site = $('#site'), hero = $('.hero', site);
  const w = site.clientWidth || innerWidth, h = (hero && hero.clientHeight) || innerHeight;
  const need = Math.max(w, h * 16 / 9) * (devicePixelRatio || 1);
  const size = need <= 960 ? 540 : need <= 1440 ? 720 : 1080;
  const net = navigator.connection && navigator.connection.effectiveType;
  if (net && /2g|3g/.test(net)) return 540;
  const phone = Math.min(screen.width || innerWidth, screen.height || innerHeight) < 768;
  return phone ? Math.min(size, 720) : size;
};
const clipSrc = id => `assets/video/${id}-${clipSize()}.mp4`;
function droneVideo() {
  const pick = clipId();
  const id = firstClip();
  // Data saver, motion off in the cog, or the visitor's own 'reduce motion' setting: show the still photo instead of the moving video.
  const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const still = (navigator.connection && navigator.connection.saveData) || $('#site').dataset.motion === 'none' || reduce;
  const poster = `assets/video/${id}-poster.jpg`;
  const v = (cls, src, loop) => `<video class="${cls}" src="${src}" muted ${loop ? 'loop ' : ''}playsinline preload="auto" aria-hidden="true" tabindex="-1"></video>`;
  // "Play them all" keeps a second video ready underneath and crossfades to it when one ends.
  return `<div class="hero-video drone${pick === 'mix' ? ' mix' : ''}"><img class="poster" src="${poster}" width="1280" height="720" alt="Drone view of a Spaces Designer Homes home in ${esc(VIDEOS[id].place[1])}">${still ? ''
    : pick === 'mix' ? v('a', clipSrc(id), false) + v('b', '', false) : v('a', clipSrc(id), true)}</div>`;
}

const SECTION_RENDER = {
  trust() {
    return `<section class="sec trust" data-sec="trust" data-label="Why families choose us" aria-labelledby="trust-h">
      <h2 class="sr" id="trust-h">Why families choose Spaces Designer Homes</h2>
      <ul class="trust-list">${T('trust.items').map((t, i) => `<li>${drawing(DRAW[t.icon] ? t.icon : 'home')}<div><h3 data-edit="content.trust.items.${i}.title">${esc(t.title)}</h3><p data-edit="content.trust.items.${i}.text">${esc(t.text)}</p></div></li>`).join('')}</ul>
    </section>`;
  },
  awards() {
    return `<section class="sec award-strip" data-sec="awards" data-label="Award & ratings">
      <a class="award-badge" href="#/awards"><span class="award-seal"><img class="award-img" src="assets/img/awards/bbb-torch-winner.png" width="600" height="600" alt="BBB Torch Awards for Ethics Winner logo" loading="lazy" decoding="async"></span><span><h2 class="award-name" data-edit="content.awards.award">${esc(T('awards.award'))}</h2><small data-edit="content.awards.awardDetail">${esc(T('awards.awardDetail')).replace('Category II', 'Category&nbsp;II')}</small></span></a>
      ${proofList()}
    </section>`;
  },
  intro() {
    return `<section class="sec intro" data-sec="intro" data-label="Who we are">
      <figure class="intro-photo">${I('content.intro.photo', '', false, SIZES.half)}<figcaption>${E('intro.caption')}</figcaption></figure>
      <div class="intro-text">
        ${EV('introTitle', 'h2', 'h-lg')}
        ${EV('introBody', 'p', 'lede')}
        ${E('hero.who', 'p')}
        <p class="intro-links">${link('home-design', 'Home designers in Grand Rapids')}${link('custom-homes', 'Custom homes in Grand Rapids')}${link('about', 'Read our story')}${link('team', 'Meet the team')}</p>
      </div>
    </section>`;
  },
  paths() {
    return `<section class="sec paths" data-sec="paths" data-label="Big photo buttons">
      ${EV('pathsTitle', 'h2', 'h-md sec-title').replace('<h2', '<h2 data-accent-word="you" data-accent-caps="1"')}
      <div class="path-grid">${T('paths.items').map((it, i) => `<a class="path" href="#/${it.route}">
        ${I(`content.paths.items.${i}.photo`, '', false, i < 2 ? SIZES.half : SIZES.stack)}
        <span class="path-txt"><span class="path-label" data-edit="content.paths.items.${i}.label">${esc(it.label)}</span><span class="path-sub" data-edit="content.paths.items.${i}.text">${esc(it.text)}</span></span></a>`).join('')}</div>
    </section>`;
  },
  featured() {
    return `<section class="sec featured" data-sec="featured" data-label="Featured homes">
      <div class="sec-head">${E('featured.title', 'h2', 'h-md')}${E('featured.body', 'p')}</div>
      <div class="rail" tabindex="0" role="region" aria-label="Featured homes, scroll sideways">${T('featured.items').map((id, i) => {
        const p = photo(App.get(`content.featured.items.${i}`)) || {};
        return `<a class="card" href="#/projects/${p.project || ''}">${I(`content.featured.items.${i}`, '', false, SIZES.card)}<span class="card-name">${esc(projName(p) || 'Spaces home')}</span><span class="card-town">${esc(p.town || '')}</span></a>`;
      }).join('')}</div>
      <p class="sec-more">${link('projects', 'Search all our photos', 'btn btn-line')}</p>
    </section>`;
  },
  process() {
    return `<section class="sec process" data-sec="process" data-label="Our 5-step process">
      <div class="sec-head">${EV('processTitle', 'h2', 'h-md')}${EV('processBody', 'p')}</div>
      <ol class="steps">${T('process.steps').map((st, i) => `<li>${drawing(['vision', 'plan', 'swatch', 'build', 'key'][i] || 'plan')}<span class="step-n">Step ${i + 1}</span>
        <h3 data-edit="content.process.steps.${i}.title">${esc(st.title)}</h3><p data-edit="content.process.steps.${i}.text">${esc(st.text)}</p></li>`).join('')}</ol>
    </section>`;
  },
  video() {
    const url = App.state.settings.clientVideo;
    return `<section class="sec video" data-sec="video" data-label="Client video & reviews">
      ${E('video.title', 'h2', 'h-md sec-title')}
      <div class="video-grid${url || EDITOR_ON ? '' : ' solo'}">
        ${url || EDITOR_ON ? `<div class="video-box">${I('content.video.poster', '', false, SIZES.half)}<button type="button" class="play" data-video="${esc(url)}" aria-label="Play client video"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>
          <p class="video-cap">${url ? E('video.caption') : 'Team only: no client video yet (this box is hidden from visitors)'}</p></div>` : ''}
        <div class="reviews" aria-roledescription="carousel">
          ${T('reviews').map((r, i) => `<blockquote class="review${i === 0 ? ' on' : ''}"><p data-edit="content.reviews.${i}.text">${esc(r.text)}</p><footer data-edit="content.reviews.${i}.name">${esc(r.name)}</footer></blockquote>`).join('')}
          <div class="rev-nav"><button type="button" class="rev-prev" aria-label="Previous review">${chevron(-1)}</button><span class="rev-count">1 of ${T('reviews').length}</span><button type="button" class="rev-next" aria-label="Next review">${chevron(1)}</button></div>
        </div>
      </div>
    </section>`;
  },
  convictions() {
    return `<section class="sec convictions" data-sec="convictions" data-label="What we believe">
      <figure class="conv-photo">${I('content.convictions.photo', '', false, SIZES.half)}</figure>
      <div class="conv-text">${E('convictions.title', 'h2', 'h-md')}
      <dl class="conv-list">${T('convictions.items').map((c, i) => `<div class="conv"><dt data-edit="content.convictions.items.${i}.title">${esc(c.title)}</dt><dd data-edit="content.convictions.items.${i}.text">${esc(c.text)}</dd></div>`).join('')}</dl></div>
    </section>`;
  },
  studio() {
    return `<section class="sec studio-teaser" data-sec="studio" data-label="Design Studio">
      <figure class="st-photo">${I('content.studio.photo', '', false, SIZES.half)}</figure>
      <div class="st-panel">${E('studio.title', 'h2', 'h-md')}${E('studio.body', 'p')}<a class="btn btn-solid" href="#/studio">${E('studio.button')}</a></div>
    </section>`;
  },
  blog() {
    return `<section class="sec blog-teaser" data-sec="blog" data-label="From the blog">
      <div class="sec-head">${E('blogTeaser.title', 'h2', 'h-md')}${E('blogTeaser.body', 'p')}</div>
      <div class="post-grid">${T('posts').slice(0, 3).map((p, i) => postCard(p, i)).join('')}</div>
    </section>`;
  },
  contact() { return contactBlock(); },
};

const postCard = (p, i) => `<a class="post-card" href="#/blog/${p.id}" data-post="${i}">${I(`content.posts.${i}.photo`, '', false, SIZES.post)}<span class="post-date"><time datetime="${p.date}">${fmtDate(p.date)}</time>${p.topic ? ` · ${esc(p.topic)}` : ''}</span><span class="post-title">${esc(p.title)}</span><span class="post-ex">${esc(p.excerpt)}</span></a>`;

/* The Sheet script only accepts these, so a bot that makes up its own answer is dropped. */
const KIND_CHOICES = ['A new custom home', 'An addition', 'A remodel', 'Not sure yet'];
// Word for word the choices of HubSpot's own "How did you hear about us?" field (Tim, Dec 23 2026). HubSpot refuses a choice it does not have, so change both together.
const HEARD_CHOICES = ['Friend or Family Referral', 'Homeowner Referral', 'Google Search', 'Social Media', 'Houzz', 'Drive-By / Signage', 'Builder Referral', 'Trade Partner Referral', 'Other'];
const HEARD_FIELD = 'how_did_you_hear_about_us';

function contactBlock(head = 'h2') {   // the Contact page passes h1: it is that page's main heading
  const tel = T('biz.phone').replace(/\D/g, '');
  return `<section class="sec contact" id="contact" data-sec="contact" data-label="Contact us">
    <div class="contact-text">${EV('contactTitle', head, 'h-lg')}${EV('contactBody', 'p', 'lede')}
      <ul class="contact-ways">
        <li><span>Call us</span><a href="tel:${tel}">${esc(T('biz.phone'))}</a></li>
        <li><span>Email</span><a href="mailto:${esc(T('biz.email'))}">${esc(shownEmail(T('biz.email')))}</a></li>
        <li><span>Visit the Design Studio</span><a href="https://maps.google.com/?q=${encodeURIComponent(T('biz.street') + ' ' + T('biz.city'))}" target="_blank" rel="noopener">${esc(T('biz.street'))}, Grand Rapids</a></li>
      </ul></div>
    <form class="contact-form" novalidate data-hs-do-not-collect="true" data-clarity-mask="True" data-t="${Date.now()}">
      <label>Your name<input name="name" autocomplete="name" required maxlength="100"></label>
      <label>Email<input name="email" type="email" autocomplete="email" required maxlength="150"></label>
      <label><span>Phone <span class="opt">(optional)</span></span><input name="phone" type="tel" autocomplete="tel" maxlength="30"></label>
      <label>Where is your property or lot?<input name="place" autocomplete="address-level2" placeholder="City or township" required maxlength="80"></label>
      <label class="hp" aria-hidden="true">Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label>
      <label class="full">What are you planning?<select name="kind" required><option value="">Choose one</option>${KIND_CHOICES.map(k => `<option>${k}</option>`).join('')}</select></label>
      <label class="full">Tell us a little about it<textarea name="msg" rows="4" maxlength="2000"></textarea></label>
      <label class="full"><span>How did you hear about us? <span class="opt">(optional)</span></span><select name="heard"><option value="">Choose one</option>${HEARD_CHOICES.map(k => `<option>${k}</option>`).join('')}</select></label>
      <button class="btn btn-solid full" type="submit">${E('contact.button')}</button>
      <p class="form-note full">No pressure and no sales pitch. Prefer to talk? Call <a href="tel:${tel}">${esc(T('biz.phone'))}</a>.</p>
      <p class="form-msg full" role="status"></p>
    </form>
  </section>`;
}

/* ---------- inner pages ---------- */
function pageHero(key, title, lead) {
  return `<section class="hero hero-page" data-sec="page-hero" data-label="Page top photo">
    <div class="slides"><figure class="slide on">${I(`content.pages.${key}.photo`, '', true)}</figure></div>
    <div class="hero-shade"></div>
    <div class="hero-inner">${brandLine(E(`pages.${key}.title`, 'h1', 'hero-title'))}${E(`pages.${key}.lead`, 'p', 'hero-sub')}</div>
  </section>`;
}

/* A page's photo group, with a heading so it never looks pasted on. Six photos fill the grid exactly. */
function photoGroup(key) {
  const pg = T(`pages.${key}`);
  return `<div class="sec-head">${E(`pages.${key}.galleryTitle`, 'h2', 'h-md')}${E(`pages.${key}.galleryNote`, 'p')}</div>
    <div class="mosaic">${pg.gallery.map((id, i) => { const lab = (photo(id) || {}).label; return `<button type="button" class="mo" data-lb="${i}">${I(`content.pages.${key}.gallery.${i}`, '', false, i ? SIZES.third : SIZES.half)}${lab ? `<span class="mo-cap">${esc(lab)}</span>` : ''}</button>`; }).join('')}</div>`;
}

/* Plain-worded links to the service pages, so search engines see what each page is about (Elite Strategies review, 2026-12-11). */
const SERVICE_LINKS = [['design-build', 'Design-build in Grand Rapids'], ['custom-homes', 'Custom home builder in Grand Rapids'], ['lake-homes', 'Custom lake homes in West Michigan'], ['additions', 'Home additions'], ['remodeling', 'Home remodeling'], ['home-design', 'Home designer in Grand Rapids'], ['studio', 'The Design Studio']];
const serviceLinks = (skip = '') => `<p class="intro-links">${SERVICE_LINKS.filter(([r]) => r !== skip).map(([r, l]) => link(r, l)).join('')}</p>`;
const SERVICE_ROUTE = { designbuild: 'design-build', homedesign: 'home-design', custom: 'custom-homes', additions: 'additions', remodel: 'remodeling', lake: 'lake-homes' };

/* Ratings written out in words with links to the profiles themselves, so people and AI tools can check them. */
function serviceProof() {
  const pr = T('pages.serviceProof');
  const ext = (k, label) => T(`biz.${k}`) ? `<a href="${esc(safeUrl(T(`biz.${k}`)))}" target="_blank" rel="noopener">${label}</a>` : '';
  return `<div class="svc-block svc-proof">${E('pages.serviceProof.title', 'h2', 'h-sm')}
      <ul class="checks">${pr.items.map((x, i) => `<li data-edit="content.pages.serviceProof.items.${i}">${esc(x)}</li>`).join('')}</ul>
      <p class="svc-reviews">Read the reviews: ${[ext('google', 'Google'), ext('houzz', 'Houzz'), ext('bbb', 'BBB')].filter(Boolean).join(' · ')} · ${link('awards', 'Our awards')}</p>
    </div>`;
}

/* The towns we build in. A town links to a finished Spaces home there when we have one. */
function serviceTowns() {
  const towns = T('pages.serviceTowns') || [];
  const home = t => PROJECTS.find(h => h.town === t && photosOf(h.id).length);
  const area = t => (T('areas') || []).find(a => a.towns.includes(t));
  const to = t => { const a = area(t), h = home(t); return a ? `#/areas/${a.id}` : h ? `#/projects/${h.id}` : ''; };
  return `<div class="svc-block svc-where">${E('pages.whereTitle', 'h2', 'h-sm')}${E('pages.whereNote', 'p')}
      <ul class="town-list">${towns.map(t => { const u = to(t); return `<li>${u ? `<a href="${u}">${esc(t)}</a>` : esc(t)}</li>`; }).join('')}</ul>
      ${(T('areas') || []).length ? `<p>${link('areas', 'See the Spaces homes in each town')}</p>` : ''}
      ${T('pages.serviceCounties') ? `<p class="svc-counties">We also build across ${E('pages.serviceCounties')}</p>` : ''}
    </div>`;
}

/* One detail section of a service page. `look` in js/data.js picks the layout, so no page is one long column of text:
   split (photo beside words), path (photo beside numbered steps), homes (photo cards), cards (small tinted cards),
   band (words over a wide photo), pair (two cards side by side) and note (a tinted strip with a drawing). */
function serviceSection(key, x, i) {
  const p = `content.pages.${key}.sections.${i}`;
  const head = `<h2 class="h-md" data-edit="${p}.h">${esc(x.h)}</h2>`;
  const words = x.p ? `<p data-edit="${p}.p">${esc(x.p)}</p>` : '';
  const list = cls => x.list ? `<ul class="${cls}">${x.list.map((l, k) => `<li data-edit="${p}.list.${k}">${esc(l)}</li>`).join('')}</ul>` : '';
  const steps = x.steps ? `<ol class="look-steps">${x.steps.map((st, k) => `<li><h3 data-edit="${p}.steps.${k}.t">${esc(st.t)}</h3><p data-edit="${p}.steps.${k}.p">${esc(st.p)}</p></li>`).join('')}</ol>` : '';
  const shot = sizes => x.photo ? `<figure class="look-photo">${I(`${p}.photo`, '', false, sizes)}</figure>` : '';
  const icon = x.icon ? drawing(x.icon) : '';
  const wrap = (look, html) => `<section class="sec look look-${look}${x.flip ? ' is-flip' : ''}" data-sec="svc-details-${i}" data-label="${esc(x.h)}">${html}</section>`;
  switch (x.look) {
    case 'path': return wrap('path', `${shot(SIZES.half)}<div class="look-text">${head}${words}${steps}</div>`);
    case 'homes': return wrap('homes', `${head}${words}<div class="look-grid" data-n="${x.homes.length}">${x.homes.map((hm, k) => {
      const h = project(hm.project), ph = h && photosOf(h.id)[0];
      return h ? `<a class="look-home" href="#/projects/${h.id}">${ph ? pic(ph.id, SIZES.half, `<img ${imgAttrs(ph.id, SIZES.half)} alt="${esc(altOf(ph.id))}" loading="lazy" decoding="async">`) : ''}<h3>${esc(h.name)}</h3><span class="look-where" data-edit="${p}.homes.${k}.where">${esc(hm.where)}</span><p data-edit="${p}.homes.${k}.p">${esc(hm.p)}</p></a>` : '';
    }).join('')}</div>`);
    case 'cards': return wrap('cards', `${head}${words}${list('look-tiles')}`);
    case 'band': return wrap('band', `${shot(SIZES.full)}<div class="look-text">${head}${x.figs ? `<ul class="look-figs">${x.figs.map((f, k) => `<li><b data-edit="${p}.figs.${k}.n">${esc(f.n)}</b><span data-edit="${p}.figs.${k}.t">${esc(f.t)}</span></li>`).join('')}</ul>` : ''}${words}${list('checks')}</div>`);
    case 'pair': return `<div class="look-card">${icon}<h2 class="h-sm" data-edit="${p}.h">${esc(x.h)}</h2>${words}${list('checks')}</div>`;
    case 'note': return wrap('note', `<div class="look-strip">${icon}<div><h2 class="h-sm" data-edit="${p}.h">${esc(x.h)}</h2>${words}${list('checks')}</div></div>`);
    default: return wrap('split', `${shot(SIZES.half)}<div class="look-text">${icon}${head}${words}${list('checks')}${steps}</div>`);
  }
}

/* Sections in order; neighbours with the "pair" look share one row. */
function serviceSections(key) {
  const list = T(`pages.${key}.sections`) || [];
  let out = '';
  for (let i = 0; i < list.length; i++) {
    if (list[i].look !== 'pair') { out += serviceSection(key, list[i], i); continue; }
    let cards = '', from = i;
    for (; i < list.length && list[i].look === 'pair'; i++) cards += serviceSection(key, list[i], i);
    i--;
    out += `<section class="sec look look-pair" data-sec="svc-details-${from}" data-label="${esc(list[from].h)}">${cards}</section>`;
  }
  return out;
}

function servicePage(key) {
  const pg = T(`pages.${key}`);
  const faq = pg.faq || [];
  const ownSteps = (pg.sections || []).some(x => x.steps);   // a page with its own steps skips the general 5-step row, so it is not said twice
  return pageHero(key) + `
  <section class="sec svc" data-sec="svc-intro" data-label="Page intro">
    <div class="svc-body">${E(`pages.${key}.body`, 'p', 'lede svc-answer')}${pg.more ? E(`pages.${key}.more`, 'p') : ''}<a class="btn btn-solid" href="#/contact">Talk to our team</a></div>
    <ul class="checks">${pg.points.map((p, i) => `<li data-edit="content.pages.${key}.points.${i}">${esc(p)}</li>`).join('')}</ul>
  </section>
  ${serviceSections(key)}
  <section class="sec gallery-sec" data-sec="svc-gallery" data-label="Page photos">
    ${photoGroup(key)}
    <p class="sec-more">${link('projects', 'See more projects', 'btn btn-line')}</p>
  </section>${ownSteps ? '' : SECTION_RENDER.process()}
  <section class="sec look look-foot" data-sec="svc-proof" data-label="Ratings and towns">
    ${serviceProof()}
    ${serviceTowns()}
  </section>` + (faq.length ? `
  <section class="sec faq svc-faq" data-sec="svc-faq" data-label="Questions">
    <h2 class="h-md">Questions</h2>
    <div class="faq-list">${faq.map((f, i) => `<details${i === 0 ? ' open' : ''}><summary data-edit="content.pages.${key}.faq.${i}.q">${esc(f.q)}</summary><p data-edit="content.pages.${key}.faq.${i}.a">${esc(f.a)}</p></details>`).join('')}</div>
    ${link('faq', 'More questions and answers')}
    ${serviceLinks(SERVICE_ROUTE[key])}
  </section>` : '') + contactBlock();
}

/* Town pages (Dec 17 2026): one page per town or group of towns with a finished Spaces home there.
   Routes: #/areas (every town) and #/areas/<id>. The words live in content.areas (js/data.js). */
function areaHero(photoPath, titlePath, leadPath) {
  return `<section class="hero hero-page" data-sec="page-hero" data-label="Page top photo">
    <div class="slides"><figure class="slide on">${I(photoPath, '', true)}</figure></div>
    <div class="hero-shade"></div>
    <div class="hero-inner">${E(titlePath, 'h1', 'hero-title')}${E(leadPath, 'p', 'hero-sub')}</div>
  </section>`;
}

function areaFacts() {
  const f = T('areaFacts');
  return `<div class="svc-block">${E('areaFacts.title', 'h2', 'h-sm')}
      <ul class="checks">${f.items.map((x, i) => `<li data-edit="content.areaFacts.items.${i}">${esc(x)}</li>`).join('')}</ul>
      <p class="intro-links">${link('blog/buildable-lots', 'Is your lot buildable?')}${link('blog/what-does-it-cost', 'What a custom home costs')}${link('blog/planning-guide', 'Planning a custom home')}${link('lake-homes', 'Building a lake home')}${link('faq', 'Questions and answers')}</p>
    </div>`;
}

// Town photos that are not our work: each shows its photographer and license, as the license asks.
function photoCredit(p) {
  const c = p.credit;
  if (!c) return '';
  const title = c.file ? `<a href="${esc(safeUrl(c.file))}" target="_blank" rel="noopener">${esc(c.title)}</a>` : esc(c.title);
  const lic = c.licenseUrl ? `<a href="${esc(safeUrl(c.licenseUrl))}" target="_blank" rel="noopener license">${esc(c.license)}</a>` : esc(c.license);
  return `<span class="photo-credit">Photo: ${title}${c.by ? ' by ' + esc(c.by) : ''}, ${lic}${c.via ? ', ' + esc(c.via) : ''}</span>`;
}
function townPhotos(a) {
  const list = (a.townPhotos || []).map(photo).filter(Boolean);
  if (!list.length) return '';
  const sizes = list.length > 1 ? SIZES.half : SIZES.full;
  return `<section class="sec town-photos" data-sec="area-town-photos" data-label="Town photos">
    <div class="town-photo-grid">${list.map(p => `<figure class="town-photo${(IMGMETA[p.src] || [4, 3])[1] > (IMGMETA[p.src] || [4, 3])[0] ? ' is-tall' : ''}">${pic(p.id, sizes, `<img ${imgAttrs(p.id, sizes)} alt="${esc(altOf(p.id))}" loading="lazy" decoding="async">`)}
      <figcaption>${p.caption ? `<span>${esc(p.caption)}</span> ` : ''}${photoCredit(p)}</figcaption></figure>`).join('')}</div>
  </section>`;
}

function areasPage(id) {
  const list = T('areas') || [];
  const i = list.findIndex(a => a.id === id);
  if (i < 0) return areasHub();
  const a = list[i];
  const homes = a.homes.map((x, k) => ({ ...x, k, h: project(x.project) })).filter(x => x.h && photosOf(x.h.id).length);
  const photos = a.gallery.map(photo).filter(Boolean);
  const others = list.filter(x => x.id !== a.id);
  return areaHero(`content.areas.${i}.photo`, `areas.${i}.title`, `areas.${i}.lead`) + `
  <section class="sec svc" data-sec="area-intro" data-label="Page intro">
    <div class="svc-body">${E(`areas.${i}.body`, 'p', 'lede svc-answer')}<a class="btn btn-solid" href="#/contact">Talk to our team</a></div>
    <ul class="checks"><li>Custom homes, additions and remodels</li><li>One team for design, pricing and the build</li><li>Design selections at our Design Studio in Grand Rapids</li></ul>
  </section>
  ${townPhotos(a)}
  <section class="sec more-homes" data-sec="area-homes" data-label="Homes in this town">
    <h2 class="h-md">Spaces homes ${esc(inTown(a.name))}</h2>
    <div class="house-grid area-homes">${homes.map(x => `<div class="area-home">${houseCard(x.h, [])}
      <p data-edit="content.areas.${i}.homes.${x.k}.text">${esc(x.text)}</p>
      ${x.lot ? `<p class="area-lot" data-edit="content.areas.${i}.homes.${x.k}.lot">${esc(x.lot)}</p>` : ''}
      <p class="area-links">${link('projects/' + x.h.id, 'Walk through ' + esc(x.h.name))}${x.video ? `<a href="${esc(safeUrl(x.video))}" target="_blank" rel="noopener">${esc(x.videoLabel || 'Watch the drone video on YouTube')}</a>` : ''}</p></div>`).join('')}</div>
  </section>
  ${a.local ? `<section class="sec svc-more area-local" data-sec="area-local" data-label="What to know about building here">
    <div class="svc-block"><h2 class="h-sm" data-edit="content.areas.${i}.local.title">${esc(a.local.title)}</h2>
      <ul class="local-list">${a.local.items.map((x, k) => `<li><strong data-edit="content.areas.${i}.local.items.${k}.h">${esc(x.h)}.</strong> <span data-edit="content.areas.${i}.local.items.${k}.p">${esc(x.p)}</span></li>`).join('')}</ul>
    </div>
  </section>` : ''}
  <section class="sec gallery-sec" data-sec="area-gallery" data-label="Page photos">
    <div class="sec-head"><h2 class="h-md">Photos from ${esc(a.name)}</h2><p>Real Spaces homes. Tap a photo to see it bigger.</p></div>
    ${tileGrid(photos, false)}
    <p class="sec-more">${link('projects', 'See more projects', 'btn btn-line')}</p>
  </section>
  <section class="sec svc-more" data-sec="area-details" data-label="Cost, timing and details">
    ${areaFacts()}
    ${serviceProof()}
    <div class="svc-block"><h2 class="h-sm">Home designers for ${esc(a.name)}</h2>
      <p>Our home designers draw the plans in-house for new homes, additions and remodels, and the same team builds them. ${link('home-design', 'See how we design a home')}</p></div>
    <div class="svc-block"><h2 class="h-sm">More towns we build in</h2>
      <ul class="town-list">${others.map(x => `<li>${link('areas/' + x.id, esc(x.name))}</li>`).join('')}<li>${link('areas', 'Every town')}</li></ul>
    </div>
    ${serviceLinks()}
  </section>` + contactBlock();
}

function areasHub() {
  const list = T('areas') || [];
  const covered = list.flatMap(a => a.towns);
  const otherHomes = houses().filter(h => h.town !== 'West Michigan' && !covered.includes(h.town));
  const rest = (T('pages.serviceTowns') || []).filter(t => !covered.includes(t) && !otherHomes.some(h => h.town === t));
  // Every town page, plus any home in a town without its own page (its card opens the home itself), A to Z by town (Tim, Dec 23 2026).
  const cards = [...list.map(a => ({ to: 'areas/' + a.id, name: a.name, photo: a.photo })),
    ...otherHomes.map(h => ({ to: 'projects/' + h.id, name: h.town, photo: h.cover }))].sort((x, y) => x.name.localeCompare(y.name));
  return areaHero('content.areasHub.photo', 'areasHub.title', 'areasHub.lead') + `
  <section class="sec svc" data-sec="areas-intro" data-label="Page intro">
    <div class="svc-body">${E('areasHub.body', 'p', 'lede svc-answer')}<a class="btn btn-solid" href="#/contact">Talk to our team</a></div>
  </section>
  <section class="sec more-homes" data-sec="areas-list" data-label="Town pages">
    <div class="house-grid">${cards.map(({ to, name, photo: c }) => `<a class="house-card" href="#/${to}"><span class="hc-img">${pic(c, SIZES.stack, `<img ${imgAttrs(c, SIZES.stack)} alt="${esc(altOf(c))}" loading="lazy" fetchpriority="low">`)}</span>
      <span class="hc-name">${esc(name)}</span></a>`).join('')}</div>
  </section>
  <section class="sec svc-more" data-sec="areas-more" data-label="More towns">
    <div class="svc-block">${E('areasHub.alsoTitle', 'h2', 'h-sm')}<ul class="town-list">${rest.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      ${T('pages.serviceCounties') ? `<p class="svc-counties">We also build across ${E('pages.serviceCounties')}</p>` : ''}</div>
    ${areaFacts()}
    ${serviceLinks()}
  </section>` + contactBlock();
}

/* Our Projects: houses first, then a house's rooms, then a room's photos.
   Routes: #/projects, #/projects/<house>, #/projects/<house>/<room> */
const houses = () => PROJECTS.filter(p => photosOf(p.id).length);
const roomsOf = id => CATS.map(([k, label]) => ({ k, label, photos: photosOf(id).filter(p => p.cat === k) })).filter(r => r.photos.length);
const houseHay = h => `${h.name} ${h.town} ${KINDS[h.kind] || ''} ${photosOf(h.id).map(p => `${ROOMS[p.cat]} ${p.tags}`).join(' ')}`.toLowerCase();
const tileGrid = (list, labels = true, eagerFirst = false) => `<div class="masonry" data-photos="${list.map(p => p.id).join(',')}">${list.map((p, i) => `<button type="button" class="tile" data-lb="${i}"><span class="tile-img" style="aspect-ratio:${(IMGMETA[p.src] || [4, 3])[0]}/${(IMGMETA[p.src] || [4, 3])[1]}">${pic(p.id, SIZES.third, `<img ${imgAttrs(p.id, SIZES.third)} alt="${esc(altOf(p.id))}"${eagerFirst && i === 0 ? ' fetchpriority="high"' : ' loading="lazy"'}>`)}</span>${labels ? `<span>${esc(p.label || ROOMS[p.cat])}</span>` : ''}</button>`).join('')}</div>`;

function projectsPage(id, room) {
  const h = project(id);
  if (h && photosOf(h.id).length) return room && ROOMS[room] ? roomPage(h, room) : housePage(h);
  return `<section class="sec proj-head" data-sec="projects-search" data-label="Projects search">
    <h1 class="h-lg">Our Projects</h1>
    <p class="lede">Every home here is a real Spaces home. Open one to walk through it room by room.</p>
    <label class="search"><span class="sr">Search homes</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
      <input type="search" id="psearch" placeholder="Try kitchen, lake or Holland" autocomplete="off"></label>
    <div class="chips" role="group" aria-label="Kind of project">${Object.entries(KINDS).map(([k, v]) => `<button type="button" class="chip" data-kind="${k}" aria-pressed="false">${v}</button>`).join('')}</div>
  </section>
  <section class="sec proj-results" data-sec="projects-grid" data-label="Project list">
    <p class="result-count" role="status"></p>
    <div class="house-grid" id="hgrid"></div>
  </section>`;
}

function houseCard(h, words) {
  // When searching for a room or feature, the card shows a matching photo and says how many match.
  const all = photosOf(h.id);
  const match = words.length ? all.filter(p => words.every(w => `${ROOMS[p.cat]} ${p.tags}`.toLowerCase().includes(w))) : [];
  const nameHit = words.every(w => `${h.name} ${h.town}`.toLowerCase().includes(w));
  const cover = match.length && !nameHit ? match[0].id : h.cover;
  const note = match.length && !nameHit ? `${match.length} matching photo${match.length > 1 ? 's' : ''}` : `${all.length} photos`;
  return `<a class="house-card" href="#/projects/${h.id}"><span class="hc-img">${pic(cover, SIZES.stack, `<img ${imgAttrs(cover, SIZES.stack)} alt="${esc(h.name)}, a Spaces Designer Homes project ${esc(inTown(h.town))}" loading="lazy" fetchpriority="low">`)}</span>
    <span class="hc-name">${esc(h.name)}</span><span class="hc-meta">${esc(h.place || h.town)}<i aria-hidden="true"></i>${note}</span></a>`;
}

/* House and room pages are built for people who don't use websites much:
   a big back button that stays on screen, plain titles, one hint, and no hidden steps. */
const backIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const backBar = (href, label) => `<div class="backbar"><a class="back-btn" href="${href}">${backIcon}<span>${label}</span></a></div>`;
/* "on Lake Allegan", "in Holland" */
const inTown = t => `${/^Lake /.test(t || '') ? 'on' : 'in'} ${t}`;
const townLine = h => `${esc(h.place || h.town)}${h.town === 'West Michigan' ? '' : ', Michigan'}`;
// Every project page points to the service page for its kind of work, so visitors (and search engines) can go from
// the photos to what it costs and how it works.
const KIND_LINK = { custom: ['custom-homes', 'How we build custom homes'], addition: ['additions', 'How we build additions'], remodel: ['remodeling', 'How we remodel'] };
// Homes on the water (listed on the lake homes page) also link to it.
const onWater = h => ((T('pages.lake.sections') || []).find(x => x.homes) || { homes: [] }).homes.some(x => x.project === h.id);
const kindLinks = h => { const k = KIND_LINK[h.kind]; return k ? `<p class="intro-links">${link(k[0], k[1])}${onWater(h) ? link('lake-homes', 'How we build lake homes') : ''}${link('design-build', 'What design-build means')}</p>` : ''; };

function moreHomes(h) {
  const others = houses().filter(x => x.id !== h.id);
  const at = Math.max(0, houses().findIndex(x => x.id === h.id));
  const pick = [0, 1, 2].map(i => others[(at + i) % others.length]).filter(Boolean);
  return `<section class="sec more-homes" data-sec="more-homes" data-label="More homes">
    <h2 class="h-md">More homes</h2>
    <div class="house-grid">${pick.map(x => houseCard(x, [])).join('')}</div>
    <p class="big-actions"><a class="btn btn-solid" href="#/projects">See more homes</a></p>
  </section>`;
}

function housePage(h) {
  const rooms = roomsOf(h.id);
  const all = photosOf(h.id);
  const folders = App.state.settings.projectView !== 'tags' && rooms.length > 1;
  const video = h.video && VIDEOS[h.video]
    ? `<div class="house-video"><video controls preload="none" playsinline poster="assets/video/${h.video}-poster.jpg" src="assets/video/${h.video}-720.mp4"></video><p>Drone video. Press play to watch.</p></div>` : '';
  const body = folders
    ? `<p class="hint">Tap a room to see its photos.</p>
       <div class="room-grid">${rooms.map(r => `<a class="room-tile" href="#/projects/${h.id}/${r.k}">${pic(r.photos[0].id, SIZES.third, `<img ${imgAttrs(r.photos[0].id, SIZES.third)} alt="" loading="lazy" fetchpriority="low">`)}<span><b>${esc(r.label)}</b>${r.photos.length} photo${r.photos.length > 1 ? 's' : ''}</span></a>`).join('')}</div>`
    : `<p class="hint">Tap a photo to see it bigger. Use the buttons to show one room.</p>
       <div class="chips room-chips" role="group" aria-label="Show a room"><button type="button" class="chip" data-room="" aria-pressed="true">All rooms</button>${rooms.map(r => `<button type="button" class="chip" data-room="${r.k}" aria-pressed="false">${esc(r.label)} <small>${r.photos.length}</small></button>`).join('')}</div>
       <div id="house-photos">${tileGrid(all)}</div>`;
  return backBar('#/projects', 'All homes') + `<section class="sec house-head" data-sec="house-top" data-label="Home title">
    <h1 class="h-lg">${esc(h.name)}</h1><p class="house-meta">${townLine(h)}<i aria-hidden="true"></i>${all.length} photos</p>
    <figure class="house-cover">${pic(h.cover, SIZES.full, `<img ${imgAttrs(h.cover, SIZES.full)} alt="${esc(h.name)}, built by Spaces Designer Homes" fetchpriority="high">`)}</figure>
  </section>
  <section class="sec house-body" data-sec="house-rooms" data-label="Rooms">${video}${body}${kindLinks(h)}</section>` + moreHomes(h);
}

function roomPage(h, room) {
  const list = photosOf(h.id).filter(p => p.cat === room);
  const others = roomsOf(h.id).filter(r => r.k !== room);
  return backBar(`#/projects/${h.id}`, `Back to ${esc(h.name)}`) + `<section class="sec house-head" data-sec="room-top" data-label="Room title">
    <h1 class="h-lg">${esc(ROOMS[room])}<span class="sr">${h.group ? `, ${esc(h.name)}` : ` in ${esc(h.name)}${h.name === h.town ? ', Michigan' : `, ${townLine(h)}`}`}</span></h1><p class="house-meta">${esc(h.name)}<i aria-hidden="true"></i>${list.length} photo${list.length > 1 ? 's' : ''}</p>
  </section>
  <section class="sec house-body room-body" data-sec="room-photos" data-label="Room photos">
    <p class="hint">Tap a photo to see it bigger.</p>
    ${tileGrid(list, false, true)}
    ${others.length ? `<h2 class="h-sm other-rooms-title">Other rooms in ${esc(h.name)}</h2>
    <div class="other-rooms">${others.map((r, i) => `<a class="other-room" href="#/projects/${h.id}/${r.k}">${pic(r.photos[0].id, SIZES.third, `<img ${imgAttrs(r.photos[0].id, SIZES.third)} alt=""${i < 2 && list.length <= 2 ? '' : ' loading="lazy"'}>`)}<span>${esc(r.label)}</span></a>`).join('')}</div>` : ''}
    <p class="big-actions"><a class="btn btn-solid" href="#/projects/${h.id}">${backIcon.replace('<svg', '<svg class="btn-ico"')} Back to ${esc(h.name)}</a><a class="btn btn-line" href="#/projects">See more homes</a></p>
    ${kindLinks(h)}
  </section>`;
}

/* Search and filters on the projects list. Listeners live on the section, so they go away with it. */
function initProjects() {
  const site = $('#site');
  const grid = $('#hgrid', site);
  if (grid) {
    const input = $('#psearch', site), count = $('.result-count', site);
    let kind = null;
    const run = () => {
      const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      const hits = houses().filter(h => (!kind || h.kind === kind) && words.every(w => houseHay(h).includes(w)));
      // realLinks: the cards are written as "#/projects/..."; without it a tap went to the home page.
      grid.innerHTML = realLinks(hits.map(h => houseCard(h, words)).join(''));
      count.innerHTML = hits.length ? `${hits.length} home${hits.length > 1 ? 's' : ''}`
        : `Nothing matches that yet. Try “kitchen”, “lake” or “Holland”. <button type="button" class="linkish clear-search">Show all homes</button>`;
    };
    input.addEventListener('input', run);
    $('.proj-head', site).addEventListener('click', e => {
      const c = e.target.closest('.chip');
      if (!c) return;
      kind = kind === c.dataset.kind ? null : c.dataset.kind;
      $$('.chip[data-kind]', site).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.kind === kind)));
      run();
    });
    $('.proj-results', site).addEventListener('click', e => { if (e.target.closest('.clear-search')) { input.value = ''; kind = null; $$('.chip[data-kind]', site).forEach(x => x.setAttribute('aria-pressed', 'false')); run(); } });
    run();
  }
  // Blog search and topics: hides the posts that don't match, so the editor's photo links stay in place.
  const bsearch = $('#bsearch', site);
  if (bsearch) {
    const list = $('.blog-list', site), count = $('.result-count', list);
    let topic = null;
    const run = () => {
      const words = bsearch.value.toLowerCase().split(/\s+/).filter(Boolean);
      let n = 0;
      $$('[data-post]', list).forEach(card => {
        const p = T('posts')[+card.dataset.post];
        const hay = `${p.title} ${p.excerpt} ${p.body} ${(p.sections || []).map(x => [x.h, x.p, ...(x.list || [])].join(' ')).join(' ')} ${p.topic || ''}`.toLowerCase();
        const hit = (!topic || p.topic === topic) && words.every(w => hay.includes(w));
        card.hidden = !hit; n += hit;
      });
      count.innerHTML = !words.length && !topic ? ''
        : n ? `${n} post${n > 1 ? 's' : ''}` : `No posts about that yet. <button type="button" class="linkish clear-search">Show all posts</button>`;
    };
    bsearch.addEventListener('input', run);
    list.addEventListener('click', e => {
      if (e.target.closest('.clear-search')) { bsearch.value = ''; topic = null; }
      else {
        const c = e.target.closest('.chip[data-topic]');
        if (!c) return;
        topic = topic === c.dataset.topic ? null : c.dataset.topic;
      }
      $$('.chip[data-topic]', list).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.topic === topic)));
      run();
    });
  }
  // Room tags on a house page (when rooms are shown all at once).
  const chips = $('.room-chips', site);
  if (chips) chips.addEventListener('click', e => {
    const c = e.target.closest('.chip');
    if (!c) return;
    $$('.chip', chips).forEach(x => x.setAttribute('aria-pressed', String(x === c)));
    const id = App.route.param;
    $('#house-photos', site).innerHTML = tileGrid(photosOf(id).filter(p => !c.dataset.room || p.cat === c.dataset.room));
  });
}

function teamPage(id) {
  const team = T('team');
  const tabs = `<nav class="tabs" aria-label="Team members"><a href="#/team"${!id ? ' aria-current="page"' : ''}>Everyone</a>${team.map(m => `<a href="#/team/${esc(m.id)}"${m.id === id ? ' aria-current="page"' : ''}>${esc(m.name)}</a>`).join('')}</nav>`;
  // photoSm = a 400px copy of the same headshot, so the team grid does not download the 800px one.
  // Only used while photo is still that same file (a photo swapped in the cog has no small copy).
  const smSet = (m, sizes) => m.photoSm && m.photo && m.photoSm.split('/').pop() === m.photo.split('/').pop()
    ? ` srcset="${esc(m.photoSm)} 400w, ${esc(srcOf(m.photo))} 800w" sizes="${sizes}"` : '';
  const head = (m, sizes = '(min-width: 1100px) 280px, (min-width: 760px) 33vw, 50vw') => m.photo ? `<img data-img="content.team.${team.indexOf(m)}.photo" src="${esc(srcOf(m.photo))}"${smSet(m, sizes)} width="800" height="1000" alt="${esc(m.name)}, ${esc(m.role)} at Spaces Designer Homes">`
    : `<span class="mono" data-img="content.team.${team.indexOf(m)}.photo" role="img" aria-label="${esc(m.name)}"><img src="assets/logo/logo-icon-light.svg?v=2" ${logoBox('logo-icon')} alt=""><b>${initials(m.name)}</b><small class="mono-note">Coming Soon</small></span>`;
  if (id) {
    const i = team.findIndex(m => m.id === id);
    if (i < 0) return teamPage('');
    const m = team[i];
    return `<section class="sec person" data-sec="person" data-label="Team member page">${tabs}
      <div class="person-grid"><figure class="headshot big">${head(m, '(min-width: 760px) 40vw, 100vw')}</figure>
      <div>${E(`team.${i}.name`, 'h1', 'h-lg')}${E(`team.${i}.role`, 'p', 'role')}${E(`team.${i}.bio`, 'p', 'lede')}
      <p><a class="btn btn-solid" href="mailto:${esc(m.email)}?subject=${encodeURIComponent('Hello ' + m.name)}">Email ${esc(m.name.split(' ')[0])}</a></p>
      <p class="edit-only"><button type="button" class="btn btn-line" data-remove-member="${i}">Remove this person</button></p></div></div>
    </section>` + contactBlock();
  }
  return `<section class="sec team" data-sec="team" data-label="Team page">
    <h1 class="h-lg">Meet Your Team</h1><p class="lede">One team stays with you from the first conversation to the keys, and long after. No rotating cast, no phone tree.</p>
    ${tabs}
    <div class="team-grid">${team.map((m, i) => `<a class="member" href="#/team/${esc(m.id)}"><figure class="headshot">${head(m)}</figure>
      <span class="m-name" data-edit="content.team.${i}.name">${esc(m.name)}</span><span class="m-role" data-edit="content.team.${i}.role">${esc(m.role)}</span>${m.line ? `<span class="m-line" data-edit="content.team.${i}.line">${esc(m.line)}</span>` : ''}</a>`).join('')}
      <button type="button" class="member add-member edit-only"><span>+</span>Add a team member</button></div>
  </section>` + contactBlock();
}

// A post's "Answered by" line: the team member named in its author field (a team id), linked to their page.
// No author: no line, and the business stays the author in the search data.
const postByline = p => {
  const m = p.author && T('team').find(x => x.id === p.author);
  if (!m) return '';
  const r = p.reviewer && p.reviewer !== p.author && T('team').find(x => x.id === p.reviewer);
  return `<p class="post-byline">Answered by ${link('team/' + m.id, esc(m.name))}, ${esc(m.role)}${r ? ` · Reviewed by ${link('team/' + r.id, esc(r.name))}` : ''}</p>`;
};
// Two more posts to read next: the same topic first, then the newest.
const morePosts = p => {
  const others = T('posts').filter(x => x.id !== p.id).sort((a, b) => (b.topic === p.topic) - (a.topic === p.topic) || (b.date || '').localeCompare(a.date || '')).slice(0, 2);
  return others.length ? `<section class="more-posts" aria-label="More from the blog"><h2 class="h-sm">Keep reading</h2><p class="intro-links">${others.map(x => link('blog/' + x.id, esc(x.title))).join('')}</p></section>` : '';
};
// A post's headed parts, under its opening answer: a heading, a paragraph, then an optional list and photo.
const postSection = (x, at) => `<section class="post-section"><h2 class="h-sm" data-edit="${at}.h">${esc(x.h)}</h2>
          <p data-edit="${at}.p">${esc(x.p)}</p>
          ${x.list ? `<ul class="checks">${x.list.map((li, k) => `<li data-edit="${at}.list.${k}">${esc(li)}</li>`).join('')}</ul>` : ''}
          ${x.photo ? `<figure class="post-photo">${I(`${at}.photo`, '', false, '(min-width: 860px) 820px, 100vw')}</figure>` : ''}</section>`;
const blogTopics = () => [...new Set(T('posts').map(p => p.topic).filter(Boolean))];

function blogPage(id) {
  const posts = T('posts');
  if (id) {
    const i = posts.findIndex(p => p.id === id);
    if (i >= 0) {
      const p = posts[i];
      return `<article class="sec post" data-sec="post" data-label="Blog post">
        <p class="crumb">${link('blog', 'All posts')}</p>
        <p class="post-date"><time datetime="${p.date}">${fmtDate(p.date)}</time>${p.updated && p.updated !== p.date ? ` · Updated <time datetime="${p.updated}">${fmtDate(p.updated)}</time>` : ''}</p>${E(`posts.${i}.title`, 'h1', 'h-lg')}
        ${postByline(p)}
        <figure class="post-photo">${I(`content.posts.${i}.photo`, '', true, '(min-width: 860px) 820px, 100vw')}</figure>
        <div class="post-body" data-edit="content.posts.${i}.body">${esc(p.body)}</div>
        ${(p.sections || []).map((x, j) => postSection(x, `content.posts.${i}.sections.${j}`)).join('')}
        ${(p.faq || []).length ? `<section class="faq post-faq" aria-label="Questions">
          <h2 class="h-md">Questions</h2>
          <div class="faq-list">${p.faq.map((f, j) => `<details${j === 0 ? ' open' : ''}><summary data-edit="content.posts.${i}.faq.${j}.q">${esc(f.q)}</summary><p data-edit="content.posts.${i}.faq.${j}.a">${esc(f.a)}</p></details>`).join('')}</div>
        </section>` : ''}
        ${morePosts(p)}
        ${serviceLinks()}
      </article>` + contactBlock();
    }
  }
  return `<section class="sec blog-list" data-sec="blog-list" data-label="Blog list">
    <h1 class="h-lg">The Spaces Blog</h1><p class="lede">Plain answers about building, remodeling and living well in West Michigan. Video posts are on the way.</p>
    <label class="search"><span class="sr">Search the blog</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
      <input type="search" id="bsearch" placeholder="Try cost, budget or framing" autocomplete="off"></label>
    <div class="chips" role="group" aria-label="Blog topics">${blogTopics().map(t => `<button type="button" class="chip" data-topic="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('')}</div>
    <p class="result-count" role="status"></p>
    <div class="post-grid">${posts.map((p, i) => postCard(p, i)).join('')}</div>
  </section>`;
}

function studioPage() {
  const pg = T('pages.studio');
  return pageHero('studio') + `
  <section class="sec svc" data-sec="studio-intro" data-label="Studio intro">
    <div class="svc-body">${E('pages.studio.body', 'p', 'lede')}<a class="btn btn-solid" href="#/contact">Book a Design Studio visit</a></div>
    <div class="materials"><h2 class="h-sm">What you will choose here</h2><ul>${pg.materials.map((m, i) => `<li data-edit="content.pages.studio.materials.${i}">${esc(m)}</li>`).join('')}</ul></div>
  </section>
  ${pg.designTitle ? `<section class="sec svc-more" data-sec="studio-design" data-label="Home design">
    <div class="svc-block">${E('pages.studio.designTitle', 'h2', 'h-sm')}${E('pages.studio.designBody', 'p')}</div>
  </section>` : ''}
  <section class="sec process" data-sec="studio-steps" data-label="Studio steps">
    <div class="sec-head"><h2 class="h-md">A visit, step by step</h2></div>
    <ol class="steps four">${pg.steps.map((st, i) => `<li>${drawing(['vision', 'plan', 'swatch', 'sign'][i] || 'plan')}<span class="step-n">Step ${i + 1}</span><h3 data-edit="content.pages.studio.steps.${i}.title">${esc(st.title)}</h3><p data-edit="content.pages.studio.steps.${i}.text">${esc(st.text)}</p></li>`).join('')}</ol>
  </section>
  <section class="sec gallery-sec" data-sec="studio-gallery" data-label="Studio photos">
    ${photoGroup('studio')}
    ${serviceLinks('studio')}
  </section>` + contactBlock();
}

function aboutPage() {
  return pageHero('about') + `
  <section class="sec story" data-sec="story" data-label="Our story">
    <h2 class="h-md">Our story</h2>${E('pages.about.body', 'p', 'lede')}
    <h2 class="h-md">Our mission</h2>${E('pages.about.mission', 'p', 'lede')}
    <p class="intro-links">${link('team', 'Meet the team')}${link('faq', 'Common questions')}</p>
  </section>` + SECTION_RENDER.awards() + SECTION_RENDER.convictions() + SECTION_RENDER.video() + contactBlock();
}

const proofList = () => `<ul class="proof">${T('awards.proof').map((x, i) => `<li><span class="proof-big" data-edit="content.awards.proof.${i}.big">${esc(x.big)}</span><span class="proof-label" data-edit="content.awards.proof.${i}.label">${esc(x.label)}</span></li>`).join('')}</ul>`;

/* Awards: Tim asked for the award photos on their own page (2026-11-18). Photos live in assets/img/awards/. */
function awardsPage() {
  const photos = T('awards.photos') || [];
  return `<section class="sec awards" data-sec="awards-top" data-label="Awards">
    ${E('awards.title', 'h1', 'h-lg')}${E('awards.lead', 'p', 'lede')}
    <div class="award-card">
      <span class="award-seal"><img class="award-img" src="assets/img/awards/bbb-torch-winner.png" width="600" height="600" alt="${AWARD_LOGO_ALT}" loading="lazy" decoding="async"></span>
      <div class="award-body">${E('awards.award', 'h2', 'h-md')}${E('awards.awardDetail', 'p', 'award-detail')}${E('awards.awardText', 'p')}${E('awards.awardJudging', 'p')}
        <ul class="award-criteria">${(T('awards.awardCriteria') || []).map((c, i) => `<li><strong data-edit="content.awards.awardCriteria.${i}.name">${esc(c.name)}:</strong> <span data-edit="content.awards.awardCriteria.${i}.text">${esc(c.text)}</span></li>`).join('')}</ul>
        ${E('awards.awardClose', 'p')}<p class="award-source"><a href="${esc(T('awards.sourceUrl'))}" target="_blank" rel="noopener">${E('awards.sourceLink')}</a></p><p class="award-tag slogan">${E('footer.tagline')}</p></div>
    </div>
  </section>
  ${photos.length ? `<section class="sec gallery-sec${photos.length === 1 ? ' award-photos-sec-one' : ''}" data-sec="award-photos" data-label="Award photos">
    <div class="sec-head">${E('awards.photosTitle', 'h2', 'h-md')}${E('awards.photosNote', 'p')}</div>
    <div class="award-photos${photos.length === 1 ? ' award-photos-one' : ''}">${photos.map((ph, i) => `<button type="button" class="mo" data-lb="${i}"><img src="${IMG}awards/${esc(ph.sm || ph.src)}"${ph.sm ? ` srcset="${IMG}awards/${esc(ph.sm)} 640w, ${IMG}awards/${esc(ph.src)} 1600w" sizes="${photos.length === 1 ? '(min-width: 980px) 940px, 100vw' : '50vw'}" data-full="${IMG}awards/${esc(ph.src)}"` : ''} width="${ph.w || 1600}" height="${ph.h || 1200}" alt="${esc(ph.alt || T('awards.award'))}" loading="lazy" decoding="async"></button>`).join('')}</div>
  </section>` : ''}
  <section class="sec awards-proof" data-sec="awards-proof" data-label="Ratings and memberships">
    ${E('awards.proofTitle', 'h2', 'h-md')}${proofList()}
    <p class="intro-links">${link('about', 'Read our story')}${link('faq', 'Common questions')}</p>
  </section>` + contactBlock();
}

function faqPage() {
  return `<section class="sec faq" data-sec="faq" data-label="FAQ">
    <h1 class="h-lg">Frequently asked questions</h1><p class="lede">Straight answers. If yours is not here, ask us.</p>
    <div class="faq-list">${T('faq').map((f, i) => `<details${i === 0 ? ' open' : ''}><summary data-edit="content.faq.${i}.q">${esc(f.q)}</summary><p data-edit="content.faq.${i}.a">${esc(f.a)}</p></details>`).join('')}</div>
    ${serviceLinks()}
  </section>` + contactBlock();
}

function universityPage() {
  return `<section class="sec uni" data-sec="university" data-label="Spaces University">
    <img class="uni-badge" src="assets/logo/badge-university.svg?v=2" width="256" height="257" alt="Spaces University badge">
    ${E('pages.university.title', 'h1', 'h-lg')}<p class="soon-tag">${E('pages.university.lead')}</p>${E('pages.university.body', 'p', 'lede')}
    <form class="notify" novalidate data-clarity-mask="True" data-t="${Date.now()}"><label><span class="sr">Your email</span><input name="email" type="email" placeholder="Your email" required maxlength="150"></label><label class="hp" aria-hidden="true">Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label><button class="btn btn-solid" type="submit">Tell me when it opens</button><p class="form-msg" role="status"></p></form>
  </section>`;
}

/* Overview pages for the Build and Why Spaces menu headings. */
const HUB_ART = {
  'design-build': ['lowell-front', 'One team designs and builds'], 'home-design': ['fennville-kitchen', 'Drawn in-house, seen in 3D'], 'custom-homes': ['farm-front', 'Built from your ideas, start to finish'], 'lake-homes': ['thornapple-great-room-2', 'Designed for the view. Built for the homesite.'], additions: ['pool-house', 'More room, without moving'], remodeling: ['remodel-kitchen', 'Kitchens, baths and whole homes'],
  about: ['wooded-drive', 'How Spaces started and what we stand for'], team: ['farm-entry', 'The people who will build with you'], awards: ['holland-front', '2026 BBB Torch Award for Ethics winner'], faq: ['fennville-living', 'Straight answers about cost and timing'],
};
function hubPage(key) {
  const n = NAV.find(x => x.hub === key);
  return `<section class="sec hub" data-sec="hub" data-label="${n.label} overview">
    <h1 class="h-lg">${key === 'build' ? 'What we build' : 'Why Spaces'}</h1>
    <div class="path-grid hub-grid">${n.kids.map(([r, l]) => { const [ph, txt] = HUB_ART[r]; return `<a class="path" href="#/${r}">${pic(ph, SIZES.third, `<img ${imgAttrs(ph, SIZES.third)} alt="" loading="lazy">`)}<span class="path-txt"><span class="path-label">${l}</span><span class="path-sub">${txt}</span></span></a>`; }).join('')}</div>
  </section>` + contactBlock();
}

const PAGES = {
  build: { title: () => 'What we build', render: () => hubPage('build') },
  'about-us': { title: () => 'Why Spaces', render: () => hubPage('about-us') },
  '': { title: () => 'Custom Home Builder in Grand Rapids, MI | Spaces Designer Homes', render: () => {
    const s = App.state.settings;
    return heroHome() + s.homeOrder.filter(k => !s.homeHidden.includes(k) && SECTION_RENDER[k]).map(k => SECTION_RENDER[k]()).join('');
  } },
  'design-build': { title: () => 'Design-Build', render: () => servicePage('designbuild') },
  'home-design': { title: () => 'Home Design', render: () => servicePage('homedesign') },
  'custom-homes': { title: () => 'Custom Homes', render: () => servicePage('custom') },
  'lake-homes': { title: () => 'Custom Lake Homes', render: () => servicePage('lake') },
  additions: { title: () => 'Home Additions', render: () => servicePage('additions') },
  remodeling: { title: () => 'Remodeling', render: () => servicePage('remodel') },
  projects: { title: (id, room) => { const h = project(id); return h ? (room && ROOMS[room] ? `${ROOMS[room]}, ${h.name}` : h.name) : 'Our Projects'; }, render: projectsPage,
    desc: (id, room) => { const h = project(id); if (!h) return ''; const n = photosOf(h.id).length;
      return room && ROOMS[room] ? `${ROOMS[room]} photos from ${h.name} ${inTown(h.town)}, built by Spaces Designer Homes.`
        : `${h.name} ${inTown(h.town)}, ${{ custom: 'a custom home', addition: 'an addition', remodel: 'remodeling work' }[h.kind] || 'a home'} by Spaces Designer Homes. Walk through ${n} photos room by room.`; } },
  areas: { title: id => { const a = (T('areas') || []).find(x => x.id === id); return a ? a.title : 'Where we build'; }, render: areasPage,
    desc: id => { const a = (T('areas') || []).find(x => x.id === id); return a ? a.body : T('areasHub.body'); } },
  studio: { title: () => 'Design Studio', render: studioPage },
  about: { title: () => 'Our Story', render: aboutPage },
  team: { title: id => { const m = T('team').find(x => x.id === id); return m ? `${m.name}, ${m.role}` : 'Meet Your Team'; }, render: teamPage,
    desc: id => { const m = T('team').find(x => x.id === id); return m ? `${m.name}, ${m.role} at Spaces Designer Homes. ${m.bio}` : ''; } },
  blog: { title: id => (T('posts').find(p => p.id === id) || {}).title || 'Blog', render: blogPage, desc: id => (T('posts').find(p => p.id === id) || {}).excerpt },
  awards: { title: () => 'Awards', render: awardsPage, desc: () => `${T('awards.award')}, ${T('awards.awardDetail')}. Spaces Designer Homes is rated 5.0 on Houzz and 4.4 on Google.` },
  faq: { title: () => 'FAQ', render: faqPage },
  university: { title: () => 'Spaces University', render: universityPage },
  contact: { title: () => 'Contact Us', render: () => `<div class="contact-page">${contactBlock('h1')}</div>` },
  'privacy-policy': { title: () => 'Privacy Policy', render: privacyPage, desc: () => T('privacy.intro') },
  terms: { title: () => 'Terms of Use', render: termsPage, desc: () => T('terms.intro') },
  'not-found': { title: () => 'Page not found', render: notFoundPage },
};

function termsPage() {
  const tel = T('biz.phone').replace(/\D/g, '');
  return `<section class="sec legal" data-sec="terms" data-label="Terms of use">
    ${E('terms.title', 'h1', 'h-lg')}<p class="legal-date">${E('terms.updated')}</p>${E('terms.intro', 'p', 'lede')}
    ${T('terms.sections').map((s, i) => `<h2 class="h-sm" data-edit="content.terms.sections.${i}.h">${esc(s.h)}</h2>${s.p.map((t, j) => `<p data-edit="content.terms.sections.${i}.p.${j}">${esc(t)}</p>`).join('')}`).join('')}
    <h2 class="h-sm">Questions</h2>
    <p>Spaces Designer Homes LLC, ${esc(T('biz.street'))}, ${esc(T('biz.city'))}. Call <a href="tel:${tel}">${esc(T('biz.phone'))}</a> or email <a href="mailto:${esc(T('biz.email'))}">${esc(shownEmail(T('biz.email')))}</a>. See also our ${link('privacy-policy', 'privacy policy')}.</p>
  </section>`;
}

function privacyPage() {
  const tel = T('biz.phone').replace(/\D/g, '');
  return `<section class="sec legal" data-sec="privacy" data-label="Privacy policy">
    ${E('privacy.title', 'h1', 'h-lg')}<p class="legal-date">${E('privacy.updated')}</p>${E('privacy.intro', 'p', 'lede')}
    ${T('privacy.sections').map((s, i) => `<h2 class="h-sm" data-edit="content.privacy.sections.${i}.h">${esc(s.h)}</h2>${s.p.map((t, j) => `<p data-edit="content.privacy.sections.${i}.p.${j}">${esc(t)}</p>`).join('')}`).join('')}
    <h2 class="h-sm">Contact us about your information</h2>
    <p>Spaces Designer Homes LLC, ${esc(T('biz.street'))}, ${esc(T('biz.city'))}. Call <a href="tel:${tel}">${esc(T('biz.phone'))}</a> or email <a href="mailto:${esc(T('biz.email'))}">${esc(shownEmail(T('biz.email')))}</a>.</p>
    ${SDH.ga4 || SDH.clarity ? '<p><button class="linklike" type="button" data-cookie-choices>Change my cookie choice</button></p>' : ''}
  </section>`;
}

function notFoundPage() {
  return `<section class="sec not-found" data-sec="not-found" data-label="Page not found">
    <h1 class="h-lg">We could not find that page</h1>
    <p class="lede">It may have moved, or the address has a typo. These will get you back on track.</p>
    <p class="big-actions"><a class="btn btn-solid" href="#/">Go to the home page</a><a class="btn btn-line" href="#/projects">See our homes</a><a class="btn btn-line" href="#/contact">Contact us</a></p>
  </section>`;
}

/* ---------- behaviour after each render ---------- */
let heroTimer = null;
function stopHero() { clearInterval(heroTimer); heroTimer = null; }

function afterRender() {
  const site = $('#site');
  const motion = site.dataset.motion;
  // Each step is on its own, so one that fails (say the slideshow) cannot stop the ones after it (search, filters, header).
  try {
  // Hero slideshow
  const slides = $$('.hero-home .slide', site);
  if (slides.length > 1) {
    let cur = 0;
    const ids = App.state.settings.heroPhotos;
    const show = n => {
      slides[cur].classList.remove('on');
      cur = (n + slides.length) % slides.length;
      slides[cur].classList.add('on');
      $$('.hero-dots button', site).forEach((b, i) => (i === cur ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
      const p = photo(App.get('settings.heroPhotos.' + cur) || ids[cur]);
      const cap = $('.hero-cap', site);
      if (cap && p) cap.innerHTML = `<b>${esc(projName(p))}</b> ${esc(p.town)}${p.town === 'West Michigan' ? '' : ', Michigan'}`;
    };
    $$('.hero-dots button', site).forEach((b, i) => b.addEventListener('click', () => { show(i); restart(); }));
    // Move on only to a photo that has finished loading, so a slide never appears half-drawn.
    const next = () => {
      for (let k = 1; k < slides.length; k++) {
        const n = (cur + k) % slides.length;
        const im = $('img', slides[n]);
        if (im && im.complete && im.naturalWidth) return show(n);
      }
    };
    const restart = () => { stopHero(); if (motion !== 'none' && !matchMedia('(prefers-reduced-motion: reduce)').matches) heroTimer = setInterval(next, 6500); };
    setTimeout(() => $$('img', site).forEach(im => { if (im.closest('.slide')) im.loading = 'eager'; }), 1200);
    restart();
  }
  } catch (e) { console.error(e); }
  try {
  // Drone video: fade in over the still frame once it is really playing.
  const vid = $('.hero-video video.a', site);
  if (vid) {
    vid.addEventListener('playing', () => vid.classList.add('playing'), { once: true });
    vid.play().catch(() => {});
    if ($('.hero-video.mix', site)) playInTurn(vid, $('.hero-video video.b', site));
    // One clip on a loop: if it freezes, load it again from the start.
    else keepPlaying(() => vid, v => { v.load(); v.play().catch(() => {}); });
  }
  } catch (e) { console.error(e); }
  try {
  // Reviews
  const revs = $$('.review', site);
  let rv = 0;
  const showRev = n => { revs[rv].classList.remove('on'); rv = (n + revs.length) % revs.length; revs[rv].classList.add('on'); $('.rev-count', site).textContent = `${rv + 1} / ${revs.length}`; };
  if (revs.length) { $('.rev-prev', site).onclick = () => showRev(rv - 1); $('.rev-next', site).onclick = () => showRev(rv + 1); }
  } catch (e) { console.error(e); }
  try { if (App.route.name === 'projects' || App.route.name === 'blog') initProjects(); } catch (e) { console.error(e); }
  try { styleHeadings(site); } catch (e) { console.error(e); }
  try { updateHeader(); } catch (e) { console.error(e); }
}

/* "Play them all": when one clip ends, the other video fades in with the next one,
   but only once that clip has loaded enough to play. Phones often don't load a hidden video ahead,
   and switching to one that isn't ready left the top of the page frozen. */
function playInTurn(a, b) {
  const ids = Object.keys(VIDEOS);
  let i = firstClipIndex(), cur = a, nxt = b, waiting = null;
  const cap = $('#site .hero-cap');
  const label = id => `<b>${esc(VIDEOS[id].place[0])}</b> ${esc(VIDEOS[id].place[1])}`;
  const queue = () => { if (!nxt.isConnected) return; nxt.src = clipSrc(ids[(i + 1) % ids.length]); nxt.load(); };
  // The next clip starts downloading once the page has loaded and this clip can play to its end, so on a phone the
  // two clips don't fight each other (and the page) for the connection, and a quick visit never downloads both.
  // If this clip ends first anyway, advance() waits for the next one as it always has.
  let queued = false;
  const first = () => { if (queued) return; queued = true; queue(); };
  const afterLoad = () => { if (a.readyState >= 4) first(); else { a.addEventListener('canplaythrough', first, { once: true }); a.addEventListener('ended', first, { once: true }); } };
  if (document.readyState === 'complete') afterLoad(); else addEventListener('load', afterLoad, { once: true });
  const swap = () => {
    if (!nxt.isConnected) return;
    i = (i + 1) % ids.length;
    nxt.currentTime = 0;
    nxt.play().catch(() => {});
    nxt.classList.add('playing');
    cur.classList.remove('playing');
    if (cap) cap.innerHTML = label(ids[i]);
    [cur, nxt] = [nxt, cur];
    setTimeout(queue, 1200);
  };
  const advance = () => {
    if (waiting || !nxt.isConnected) return;
    first();   // a clip that stalls or ends before the next one was queued: queue it now, so the video can still move on
    if (nxt.readyState >= 3) return swap();   // 3 = enough loaded to start playing
    // Not ready yet: wait for it a few seconds. If it still isn't ready, play this clip again
    // and try the next one when this one ends, so the video never just stops.
    const go = () => { clearTimeout(waiting.t); nxt.removeEventListener('canplay', go); waiting = null; swap(); };
    waiting = { t: setTimeout(() => { nxt.removeEventListener('canplay', go); waiting = null; cur.currentTime = 0; cur.play().catch(() => {}); }, 6000) };
    nxt.addEventListener('canplay', go);
    if (nxt.preload !== 'auto' || nxt.networkState === 3) nxt.load();   // 3 = no source loaded
  };
  a.addEventListener('ended', advance);
  b.addEventListener('ended', advance);
  // A clip frozen in the middle (lost signal, or the phone paused it) moves on to the next one.
  keepPlaying(() => cur, advance);
}

/* Phones pause videos on their own: when you switch apps, lock the screen, scroll away,
   or the signal drops mid-clip. Nothing started them again, so the video sat on one frame.
   This checks every 2 seconds while the top of the page is on screen: a paused clip gets
   play() again, and a clip still frozen after about 8 seconds is handed to onStuck. */
let stopKeepPlaying = null;
function keepPlaying(current, onStuck) {
  if (stopKeepPlaying) stopKeepPlaying();
  let last = -1, frozen = 0;
  const inView = v => { const r = v.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  const kick = () => { const v = current(); if (!document.hidden && v.isConnected && v.paused && !v.ended && inView(v)) v.play().catch(() => {}); };
  const check = () => {
    const v = current();
    if (!v.isConnected) return stopKeepPlaying();
    if (document.hidden || v.ended || !inView(v)) { frozen = 0; return; }
    if (v.currentTime !== last) { last = v.currentTime; frozen = 0; return; }
    frozen += 2;
    if (frozen === 2) kick();
    // Only a clip that has really played counts as frozen. If the phone won't start video at all
    // (Low Power Mode on an iPhone, for one), the still photo simply stays, which looks fine.
    else if (frozen >= 8 && v.played.length) { frozen = 0; last = -1; onStuck(v); }
  };
  const timer = setInterval(check, 2000);
  document.addEventListener('visibilitychange', kick);
  window.addEventListener('pageshow', kick);
  window.addEventListener('scroll', kick, { passive: true });
  stopKeepPlaying = () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', kick);
    window.removeEventListener('pageshow', kick);
    window.removeEventListener('scroll', kick);
    stopKeepPlaying = null;
  };
}

/* Headline style (cog): "accent" sets the end of each section headline in gold italic,
   the way the brand guide sets "Our Masterpiece." The words themselves stay editable. */
function styleHeadings(site) {
  if ((App.state.settings.headings || 'accent') === 'plain') return;
  $$('main .h-lg, main .h-md', site).forEach(h => {
    if (h.closest('.hero') || h.children.length) return;
    const words = h.textContent.trim().split(/\s+/);
    if (words.length < 3) return;
    // Split at a comma if there is one, otherwise accent roughly the last 40% of the words.
    const comma = words.findIndex((w, i) => i > 0 && i < words.length - 1 && /,$/.test(w));
    // A heading can accent one chosen word instead (Tim: "What are YOU envisioning?", YOU in gold italic capitals).
    const aw = (h.dataset.accentWord || '').toLowerCase();
    const at = aw ? words.findIndex(w => w.toLowerCase() === aw) : -1;
    if (at >= 0) {
      const cls = h.dataset.accentCaps ? 'hl hl-caps' : 'hl';
      h.innerHTML = words.map((w, i) => i === at ? `<em class="${cls}">${esc(w)}</em>` : esc(w)).join(' ');
      return;
    }
    const k = comma > 0 ? words.length - comma - 1 : Math.max(2, Math.round(words.length * 0.4));
    h.innerHTML = `${esc(words.slice(0, -k).join(' '))} <em class="hl">${esc(words.slice(-k).join(' '))}</em>`;
  });
}

/* Lightbox for any grid of photos */
let lbList = [], lbAt = 0;
let lbReturn = null;
function closeLightbox() {
  const lb = $('#site .lb');
  if (lb) lb.hidden = true;
  const back = lbReturn; lbReturn = null;
  if (back && document.contains(back) && typeof back.focus === 'function') back.focus();
}
function openLightbox(list, at) {
  const lb = $('#site .lb');
  lbList = list; lbAt = at;
  lbReturn = document.activeElement;
  lb.hidden = false;
  showLb();
  $('.lb-x', lb).focus();
}
function showLb() {
  const lb = $('#site .lb');
  const p = lbList[(lbAt + lbList.length) % lbList.length];
  lbAt = (lbAt + lbList.length) % lbList.length;
  const pic = $('img', lb);
  pic.removeAttribute('width'); pic.removeAttribute('height');   // the 1-pixel stand-in's size must not stick to the real photo
  // A photo that fails to load says so, instead of leaving the last photo or a blank on screen.
  pic.onerror = () => { pic.onerror = null; pic.removeAttribute('src'); $('figcaption', lb).textContent = 'This photo could not load. Please try again in a moment.'; };
  pic.src = p.src; pic.alt = p.alt;
  $('figcaption', lb).textContent = p.caption;
  $('.lb-count', lb).textContent = lbList.length > 1 ? `Photo ${lbAt + 1} of ${lbList.length}` : '';
  $('.lb-nav', lb).hidden = lbList.length < 2;
}
// Swipe left or right on a phone to move between photos.
let lbTouch = null;
document.addEventListener('touchstart', e => { if (e.target.closest('.lb')) lbTouch = e.touches[0].clientX; }, { passive: true });
document.addEventListener('touchend', e => {
  if (lbTouch === null || !e.target.closest('.lb')) return;
  const dx = e.changedTouches[0].clientX - lbTouch; lbTouch = null;
  if (Math.abs(dx) > 50) { lbAt += dx < 0 ? 1 : -1; showLb(); }
}, { passive: true });

/* ---------- contact form safety ----------
   Spam traps: a hidden field people never see (bots fill it in), a minimum time on the page,
   and one message per minute from the same browser. Whatever people type is cleaned and cut
   to a sensible length before it goes anywhere. The Google Sheet side checks all of this again.
   Sending is honest: "thanks" shows only after the Sheet confirms, a failed send keeps what was typed and offers phone and a ready-made email. */
const FORM_ENDPOINT = SDH.form || '';   // the add-only Google Sheet script address, set in tools/site.config.json (see contact-form/SETUP.md)
/* HubSpot route: when tools/site.config.json lists hubspotForms, a message goes straight to that HubSpot form (portal + form id, both public)
   and "thanks" shows only after HubSpot accepts it. Each form (contact, university) has its own id; one without an id falls back to the Sheet address.
   It only sends from the real domain (analyticsHosts), so the github.io preview and local tests never reach HubSpot. */
const HS = SDH.hs || null;
const hsTarget = kind => (HS && HS.portal && HS[kind] && (SDH.hosts || []).includes(location.hostname))
  ? 'https://api.hsforms.com/submissions/v3/integration/submit/' + encodeURIComponent(HS.portal) + '/' + encodeURIComponent(HS[kind]) : '';
const hsFields = data => {
  const parts = data.name.split(' '), first = parts.shift() || '', last = parts.join(' ');
  // Their own words first; the project type, place, how they heard and where they came from go at the end, so nothing is lost.
  const extra = [data.kind && 'Planning: ' + data.kind, data.place && 'City or township: ' + data.place, data.heard && 'Heard about us: ' + data.heard,
    (data.ref || data.tag) && 'Came from: ' + [data.ref, data.tag].filter(Boolean).join(' / ')].filter(Boolean).join('\n');
  const note = [data.message, extra].filter(Boolean).join('\n\n');
  const rows = data.form === 'university' ? [['email', data.email]] : [['firstname', first], ['lastname', last], ['email', data.email], ['phone', data.phone], ['message', note], [HEARD_FIELD, data.noHeard ? '' : data.heard]];
  return rows.filter(r => r[1]).map(([name, value]) => ({ name, value }));
};
async function postHubspot(url, data, signal, again = false) {
  let hutk = ''; try { hutk = (document.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/) || [])[1] || ''; } catch (e) { /* cookies blocked */ }
  const body = { fields: hsFields(data), context: { pageUri: location.href, pageName: document.title, ...(hutk ? { hutk } : {}) } };
  const send = (to, what) => fetch(to, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(what), signal });
  let r; try { r = await send(url, body); }
  catch (e) { if (signal && signal.aborted) throw e; r = await send('/api/lead', { form: data.form, ...body }); }   // HubSpot blocked by the browser: go through our own address (functions/api/lead.js)
  if (r.ok) return { ok: true };
  let j = null; try { j = await r.json(); } catch (e) { /* not json */ }
  // HubSpot does not know the "how did you hear" field or choice yet: send the message again without it, so a lead is never lost over it (the answer is also in the message).
  if (r.status === 400 && !again && data.heard && !(j && /EMAIL/i.test(JSON.stringify(j.errors || [])))) return postHubspot(url, { ...data, noHeard: true }, signal, true);
  if (r.status === 400 && j && /EMAIL/i.test(JSON.stringify(j.errors || []))) return { ok: false, error: 'email' };
  if (r.status === 429 || r.status >= 500) throw new Error('http ' + r.status);   // busy or down: try once more
  return { ok: false, error: 'hubspot' };   // any other refusal: say it did not send, keep what they typed, no second try
}
const FORM_TIMING = { minMs: 3000, retryMs: 1500, timeoutMs: 20000 };
const clean = (v, max) => String(v || '').normalize('NFC').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/[<>]/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, max);
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* One try at sending. Gives back the script's answer, or throws if the network, the timeout or the server failed. */
async function postLead(data) {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = setTimeout(() => ctl && ctl.abort(), FORM_TIMING.timeoutMs);
  try {
    const hs = hsTarget(data.form);
    if (hs) return await postHubspot(hs, data, ctl ? ctl.signal : undefined);
    const r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data), signal: ctl ? ctl.signal : undefined });
    if (!r.ok) throw new Error('http ' + r.status);
    return await r.json();
  } finally { clearTimeout(timer); }
}

/* When sending fails we say so, keep everything they typed, and hand them two other ways in,
   including an email already filled in with what they wrote. */
function failureNote(data, formOff = false) {
  const email = T('biz.email'), phone = T('biz.phone');
  // A lone half of an emoji would make encodeURIComponent throw and empty the email, so swap it for "?".
  const full = ['Name: ' + data.name, 'Email: ' + data.email, 'Phone: ' + (data.phone || ''), 'Location: ' + (data.place || ''), 'Project: ' + (data.kind || ''), '', data.message || ''].join('\n')
    .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g, m => (m.length === 2 ? m : '?'));   // whole emoji kept, a stray half becomes "?"
  const chars = Array.from(full);
  const body = chars.length > 1500 ? chars.slice(0, 1500).join('') + '\n\n(shortened)' : full;
  let mail;
  try { mail = `mailto:${email}?subject=${encodeURIComponent('Website inquiry')}&body=${encodeURIComponent(body)}`; }
  catch (e) { mail = `mailto:${email}?subject=Website%20inquiry`; }
  if (formOff) return `Sorry, the form is not working right now, but nothing you typed is lost. Please call <a href="tel:${phone.replace(/\D/g, '')}">${esc(phone)}</a> or <a href="${esc(mail)}">email us this message</a> (it opens your email with what you wrote).`;
  return `We could not send that just now, and nothing has been lost: what you typed is still here. Please call <a href="tel:${phone.replace(/\D/g, '')}">${esc(phone)}</a>, <a href="${esc(mail)}">email us this message</a>, or press Send again in a minute.`;
}

async function sendForm(form, msg) {
  const f = new FormData(form);
  const quiet = text => { msg.textContent = text || 'Thanks! We got your message and will be in touch soon.'; form.reset(); };
  if (f.get('website')) return quiet();                                     // a bot filled the hidden trap: pretend it worked
  const sentKey = form.classList.contains('notify') ? 'spaces-notify-sent' : 'spaces-form-sent';   // each form has its own one-minute guard
  let last = 0; try { last = +localStorage.getItem(sentKey) || 0; } catch (e) { /* storage blocked */ }
  if (Date.now() - last < 60000) { msg.textContent = 'Thanks, we already have your message. Please wait a minute before sending another.'; return; }
  const data = {
    name: clean(f.get('name'), 100), email: clean(f.get('email'), 150).toLowerCase(), phone: clean(f.get('phone'), 30).replace(/[^0-9+()\-. ]/g, ''),
    place: clean(f.get('place'), 80), kind: clean(f.get('kind'), 40), message: clean(f.get('msg'), 2000), form: form.classList.contains('notify') ? 'university' : 'contact',
    heard: clean(f.get('heard'), 40), ref: clean(VISIT.ref, 80), tag: clean(VISIT.tag, 120), first: clean(VISIT.first, 120), pages: Math.min(+VISIT.pages || 0, 999),
  };
  if (data.form === 'contact') {
    const missing = !data.name ? 'name' : !data.place ? 'place' : !KIND_CHOICES.includes(data.kind) ? 'kind' : '';
    if (missing) { msg.textContent = { name: 'Please add your name.', place: 'Please tell us the city or township of your property or lot.', kind: 'Please choose what you are planning.' }[missing]; form.elements[missing].focus(); return; }
  }
  const emailField = form.elements.email;
  if (emailField) emailField.removeAttribute('aria-invalid');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) { msg.textContent = 'Please check your email address.'; if (emailField) { emailField.setAttribute('aria-invalid', 'true'); emailField.focus(); } return; }
  if (!FORM_ENDPOINT && !hsTarget(data.form)) {
    // No form address yet: never pretend a message was sent. Local testing keeps the old pretend-success so the form can be tried.
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { msg.textContent = 'Thanks! This is a local test, so nothing was sent.'; form.reset(); }
    else msg.innerHTML = failureNote(data, true);   // until the form address is set: one tap opens an email with what they typed
    return;
  }
  const btn = form.querySelector('button[type="submit"]');
  const label = btn ? btn.textContent : '';
  const busy = on => { if (btn) { btn.disabled = on; btn.textContent = on ? 'Sending…' : label; } form.setAttribute('aria-busy', String(on)); };
  if (form.dataset.sending) return;                                         // a second click while the first is still going
  form.dataset.sending = '1'; busy(true); msg.textContent = 'Sending…';
  try {
    // A person who fills the form faster than 3 seconds (autofill) just waits the rest of it; only bots are stopped by this.
    const wait = FORM_TIMING.minMs - (Date.now() - (+form.dataset.t || 0));
    if (wait > 0) await sleep(wait);
    let out = null, retried = false;
    for (let attempt = 0; attempt < 2 && !out; attempt++) {
      try { out = await postLead(data); }
      catch (err) { if (attempt === 0) { retried = true; await sleep(FORM_TIMING.retryMs); } }
    }
    // The first try may have landed even though the answer was lost; "wait" on the second try means it did.
    if (out && !out.ok && out.error === 'wait' && retried) out = { ok: true };
    if (!out) { msg.innerHTML = failureNote(data); return; }
    if (out.ok) {
      try { localStorage.setItem(sentKey, String(Date.now())); } catch (e) { /* fine */ }
      quiet(data.form === 'university' ? 'Thanks! We will email you when Spaces University opens.' : '');
      window.dispatchEvent(new CustomEvent('sdh:lead', { detail: { form: data.form, kind: data.kind } }));
      return;
    }
    if (out.error === 'email') msg.textContent = 'Please check your email address.';
    else if (out.error === 'wait') msg.textContent = 'Thanks, we already have your message. Please wait a couple of minutes before sending another.';
    else msg.innerHTML = failureNote(data);
  } finally { delete form.dataset.sending; busy(false); }
}

/* Delegated events on the site (survive re-renders) */
function bindSite() {
  const site = $('#site');
  site.addEventListener('click', e => {
    if (document.body.classList.contains('editing-words') && e.target.closest('[data-edit]')) return;
    const t = e.target;
    // Mobile menu
    const mb = t.closest('.menu-btn');
    if (mb) { setMenu(!site.classList.contains('menu-open')); return; }
    if (t.closest('.mmenu a') || t.closest('.m-scrim')) setMenu(false);
    // Dropdowns
    const top = t.closest('.nav-caret');
    if (top) { const ex = top.getAttribute('aria-expanded') === 'true'; $$('.nav-caret', site).forEach(b => b.setAttribute('aria-expanded', 'false')); top.setAttribute('aria-expanded', String(!ex)); return; }
    if (!t.closest('.has-kids')) $$('.nav-caret', site).forEach(b => b.setAttribute('aria-expanded', 'false'));
    // Lightbox from grids
    const tile = t.closest('[data-lb]');
    if (tile && !document.body.classList.contains('swapping')) {
      const holder = tile.parentElement;
      const list = holder.dataset.photos
        ? holder.dataset.photos.split(',').map(photo).map(p => ({ src: fullSrc(p), alt: altOf(p.id), caption: p.label || `${ROOMS[p.cat]}, ${projName(p)}` }))
        : $$('img', holder).map(im => ({ src: im.dataset.full || im.currentSrc || im.src, alt: im.alt, caption: ((im.closest('.mo') && $('.mo-cap', im.closest('.mo'))) || {}).textContent || im.alt.replace(/, built by Spaces Designer Homes$/, '') }));
      openLightbox(list, +tile.dataset.lb);
      return;
    }
    if (t.closest('.lb-x') || t.classList.contains('lb') || t.tagName === 'FIGURE') { closeLightbox(); return; }
    if (t.closest('.lb-prev')) { lbAt--; showLb(); return; }
    if (t.closest('.lb-next')) { lbAt++; showLb(); return; }
    // Client video
    const play = t.closest('.play');
    if (play) {
      const box = play.closest('.video-box');
      const url = play.dataset.video;
      if (!url) { $('.video-cap', box).textContent = 'The client video will play here once it is added.'; return; }
      box.innerHTML = heroVideo(url, '').replace('mute=1', 'mute=0').replace('controls=0', 'controls=1').replace('background=1', 'background=0').replace('muted', '').replace(' tabindex="-1"', '');
      box.classList.add('playing');
      return;
    }
    // Team editing
    if (t.closest('.add-member')) { App.change(s => s.content.team.push({ id: 'person-' + Date.now().toString(36), name: 'New team member', role: 'Role', photo: '', bio: 'A short, friendly bio goes here.', email: s.content.biz.email })); toast('Added. Click the new name to edit it.'); return; }
    const rm = t.closest('[data-remove-member]');
    if (rm) { const i = +rm.dataset.removeMember; App.change(s => s.content.team.splice(i, 1)); navigate('team'); toast('Removed. Use Undo if that was a mistake.'); return; }
    // Skip link inside site not needed; anchors are routes.
  });
  site.addEventListener('submit', e => {
    e.preventDefault();
    const form = e.target;
    const msg = $('.form-msg', form);
    const bad = form.querySelector(':invalid');
    if (bad) {
      msg.textContent = bad.type === 'email' && bad.value ? 'Please check your email address.' : `Please fill in “${bad.closest('label').innerText.split('\n')[0].trim()}” so we can reply.`;
      form.reportValidity(); return;
    }
    sendForm(form, msg).catch(err => {
      console.error(err);
      form.removeAttribute('aria-busy');
      const g = k => clean(form.elements[k] && form.elements[k].value, 2000);
      msg.innerHTML = failureNote({ name: g('name'), email: g('email'), phone: g('phone'), place: g('place'), kind: g('kind'), message: g('msg') });
    });
  });
  document.addEventListener('keydown', e => {
    const lb = $('#site .lb');
    if (!lb || lb.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'Tab') {
      const f = [...lb.querySelectorAll('button')].filter(b => !b.disabled && b.offsetParent !== null);
      if (!f.length) { e.preventDefault(); return; }
      const first = f[0], last = f[f.length - 1];
      if (!lb.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    if (e.key === 'ArrowLeft') { lbAt--; showLb(); }
    if (e.key === 'ArrowRight') { lbAt++; showLb(); }
  });
  const onScroll = () => updateHeader();
  window.addEventListener('scroll', onScroll, { passive: true });
  site.addEventListener('scroll', onScroll, { passive: true });
  $('.skip').addEventListener('click', e => { e.preventDefault(); $('#main').focus(); });
  // Links to other pages of the site open without a reload. Files, new tabs and other sites work as usual.
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith(BASE) || /\.[a-z0-9]+$/i.test(url.pathname)) return;
    e.preventDefault();
    navigate(url.pathname.slice(BASE.length));
  });
}

/* Title, description, address and share photo for the page on screen. The build script saves these
   into each page's file, so search and answer engines see them without running any code. */
function setMeta() {
  const main = $('#main');
  const meta = (sel, attr, val) => { const el = document.head.querySelector(sel); if (el && val) el.setAttribute(attr, val); };
  /* Always name the site's one official address (the one the build wrote into the page), never the
     address the visitor happened to type, such as www.spacesdesignerhomes.com. */
  const site = (() => { try { return new URL(document.head.querySelector('link[rel="canonical"]').href).origin; } catch (e) { return location.origin; } })();
  const here = site + pageUrl(currentPath());
  const pg = PAGES[App.route.name];
  const lede = $('.lede', main) || $('p', main);
  const own = ((pg.desc && pg.desc(App.route.param, App.route.sub)) || (lede ? lede.textContent : '')).trim().replace(/\s+/g, ' ');
  const desc = App.route.name ? SDH_SEO.desc(App.route, own) : SDH_SEO.desc(App.route, '');
  const img = App.route.name && $('img[data-full], .post-photo img', main);
  meta('meta[name="description"]', 'content', desc);
  meta('meta[property="og:description"]', 'content', desc);
  meta('meta[property="og:title"]', 'content', document.title);
  meta('meta[name="twitter:description"]', 'content', desc);
  meta('meta[name="twitter:title"]', 'content', document.title);
  meta('meta[property="og:url"]', 'content', here);
  meta('link[rel="canonical"]', 'href', here);
  if (img) { const full = new URL(img.dataset.full || img.getAttribute('src'), document.baseURI).href; meta('meta[property="og:image"]', 'content', full); meta('meta[name="twitter:image"]', 'content', full); }
}

const inFrame = () => document.body.classList.contains('device-phone') || document.body.classList.contains('device-tablet');
const scrollPos = () => (inFrame() ? $('#site').scrollTop : window.scrollY);
function scrollSiteTop() { $('#site').scrollTop = 0; if (!inFrame()) window.scrollTo(0, 0); }
/* Phone menu: slide-in panel. Locks page scroll while open; Escape or a tap outside closes it. */
function setMenu(open) {
  const site = $('#site'); const m = $('#mmenu', site); const mb = $('.menu-btn', site);
  if (!m || !mb) return;
  site.classList.toggle('menu-open', open);
  m.inert = !open;
  mb.setAttribute('aria-expanded', String(open));
  $('.sr', mb).textContent = open ? 'Close menu' : 'Menu';
  // Hiding the page's scroll bar would make the page a few pixels wider, enough to tip a mid-size window into the
  // wide layout with the menu gone and the page still dimmed. Padding keeps the width exactly as it was.
  const root = document.documentElement;
  const bar = open ? window.innerWidth - root.clientWidth : 0;
  root.style.overflow = open ? 'hidden' : '';
  root.style.paddingRight = bar > 0 ? bar + 'px' : '';
  if (open) setTimeout(() => { const a = $('a', m); if (a) a.focus({ preventScroll: true }); }, 80);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#site.menu-open')) { setMenu(false); $('#site .menu-btn').focus(); } });
/* Window made wider (or a tablet turned) with the phone menu open: the full menu bar takes over, so close the panel. */
window.addEventListener('resize', () => { const mb = $('#site.menu-open .menu-btn'); if (mb && getComputedStyle(mb).display === 'none') setMenu(false); });
/* Desktop dropdowns: Escape closes the open one (focus goes back to its arrow); it reopens when you point at it or tab to it again. */
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const li = (document.activeElement && document.activeElement.closest && document.activeElement.closest('.has-kids')) || $('#site .has-kids:hover');
  const open = $('#site .nav-caret[aria-expanded="true"]');
  if (open) open.setAttribute('aria-expanded', 'false');
  if (li) { li.dataset.closed = '1'; const c = $('.nav-caret', li); if (c && li.contains(document.activeElement)) c.focus(); }
});
const reopenKids = e => { $$('#site .has-kids[data-closed]').forEach(li => { if (!li.contains(e.target)) delete li.dataset.closed; }); };
document.addEventListener('focusin', reopenKids);
document.addEventListener('pointerover', e => { const li = e.target.closest && e.target.closest('.has-kids'); if (li && !li.contains(e.relatedTarget)) delete li.dataset.closed; reopenKids(e); });
document.addEventListener('pointerout', e => {
  if (e.pointerType === 'touch') return;
  const li = e.target.closest && e.target.closest('.has-kids');
  if (li && !li.contains(e.relatedTarget)) setTimeout(() => { if (!li.matches(':hover')) $('.nav-caret', li).setAttribute('aria-expanded', 'false'); }, 220);
});

function updateHeader() {
  const h = $('#site .hdr');
  if (!h) return;
  const hero = $('#site .hero');
  const y = scrollPos();
  const solid = y > 40 || !hero;
  h.classList.toggle('solid', solid);
  h.classList.toggle('on-photo', !solid);
  const bar = $('#site .sticky-cta');
  if (bar) {
    const vh = inFrame() ? $('#site').clientHeight : innerHeight;
    const form = $('#site #contact');
    const nearForm = form && y + vh > form.offsetTop + 120;
    const show = !!hero && y > hero.offsetHeight * 0.8 && !nearForm;
    bar.classList.toggle('show', show);
    bar.inert = !show;   // while it is out of sight, keyboard and screen readers skip it
  }
}

/* ---------- settings to CSS ---------- */
function applySettings() {
  const s = App.state.settings;
  const site = $('#site');
  const th = THEMES[s.theme] || THEMES.heritage;
  const fp = FONTS[s.fonts] || FONTS.brand;
  const vars = { bg: th.bg, alt: th.alt, ink: th.ink, soft: th.soft, accent: th.accent, 'accent-ink': th.accentInk, deep: th.deep, 'on-deep': th.onDeep, line: th.line, 'f-head': fp.head, 'f-body': fp.body, 'f-accent': fp.accent };
  Object.entries(vars).forEach(([k, v]) => site.style.setProperty('--' + k, v));
  site.classList.toggle('dark', !!th.dark);
  site.dataset.corners = s.corners;
  site.dataset.size = s.textSize;
  site.dataset.logo = s.logo;
  site.dataset.headings = s.headings || 'accent';
  site.dataset.links = s.linkStyle || 'buttons';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  site.dataset.motion = s.motion === 'full' && reduce ? 'min' : s.motion;
  let fl = $('#font-link');
  if (fp.local) { if (fl) fl.remove(); }   // Jost comes from assets/fonts (css/site.css)
  else {
    const href = `https://fonts.googleapis.com/css2?family=${fp.load}&display=swap`;
    if (!fl) { fl = document.createElement('link'); fl.id = 'font-link'; fl.rel = 'stylesheet'; document.head.appendChild(fl); }
    if (fl.getAttribute('href') !== href) fl.setAttribute('href', href);
  }
  document.querySelector('meta[name=theme-color]').setAttribute('content', th.deep);
}

let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3800);
}

bindSite();
App.init();
if (EDITOR_ON) startEditor();

/* Adds the cog and loads the editor, only for the team (see EDITOR_ON). */
function startEditor() {
  const v = (document.querySelector('script[src*="site.js"]').src.split('?')[1] || '');
  const css = document.createElement('link');   // the editor's styles load only for the team, never for visitors
  css.rel = 'stylesheet'; css.href = 'css/editor.css' + (v ? '?' + v : '');
  document.head.appendChild(css);
  document.body.insertAdjacentHTML('beforeend', `<button id="cog" type="button" aria-label="Customize this website" aria-expanded="false" aria-controls="editor">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.4 13a7.5 7.5 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-1.7-1l-.4-2.6h-4l-.4 2.6a7.6 7.6 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.6a7.5 7.5 0 0 0 0 2l-2 1.6 2 3.4 2.4-1c.5.4 1.1.7 1.7 1l.4 2.6h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.4 1 2-3.4-2-1.6ZM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z"/></svg>
    <span class="cog-tip">Customize</span></button><aside id="editor" aria-label="Customize panel" hidden></aside>`);
  document.body.classList.add('has-editor');
  const sc = document.createElement('script');
  sc.src = 'js/editor.js' + (v ? '?' + v : '');
  document.body.appendChild(sc);
}
