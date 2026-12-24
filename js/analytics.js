/* Visitor statistics: HubSpot (Tim's tracking), and, once their ids are set, Google Analytics 4 (where visitors come from,
   time on site, goals) and Microsoft Clarity (heatmaps, where people click, scroll depth, recordings).

   HubSpot: its script loads for every visitor on the real domain and counts the visit, but it is told "no cookies" before it
   starts, and may set them only after Accept. Its own notice is switched off (it covered the top video and came after the cookies).
   The script is added from here, never from the page itself, so it can not run without that answer.

   Safety rules, all built in:
   - Google and Clarity: nothing loads, and no notice shows, unless an id is set in tools/site.config.json AND the page is on the real domain
     (analyticsHosts). Never on localhost, the GitHub preview, or a browser that has the team editor on.
   - Google and Clarity load nothing before the visitor presses Accept. "No thanks" is remembered and loads nothing, ever.
   - The notice never covers the first screen: it is a small bar at the bottom that shows only once the visitor has scrolled past the top picture or video.
   - "Cookie choices" in the footer lets people change their mind (switching to No thanks clears the cookies and reloads).
   - Typing in the contact form is hidden from Clarity (data-clarity-mask on the forms).
   Setup steps: contact-form/ANALYTICS.md. */
(() => {
  const C = typeof SDH === 'object' && SDH ? SDH : {};
  const ga = C.ga4 || '', cl = C.clarity || '';
  const onLiveHost = Array.isArray(C.hosts) && C.hosts.includes(location.hostname);
  const isTeam = typeof EDITOR_ON !== 'undefined' && EDITOR_ON;
  const hub = C.hub || '';
  if (!onLiveHost || (!ga && !cl && !hub)) return;

  const KEY = 'sdh-consent';
  let said = null;   // this visit's answer, for browsers that block storage
  const get = () => { if (said) return said; try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const set = v => { said = v; try { localStorage.setItem(KEY, v); } catch (e) { /* storage blocked: the notice will simply ask again next visit */ } };
  let started = false, lastSent = '';
  const HS_COOKIES = /^(__hstc|hubspotutk|__hssc|__hssrc|__hs_)/;

  const addScript = src => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); };
  const track = (name, params) => {
    if (!started) return;
    if (ga && window.gtag) window.gtag('event', name, params || {});
    if (cl && window.clarity) { try { window.clarity('event', name); } catch (e) { /* fine */ } }
  };
  const pageView = () => {
    const here = location.pathname + location.search;
    if (!started || here === lastSent) return;
    lastSent = here;
    if (ga && window.gtag) window.gtag('event', 'page_view', { page_title: document.title, page_location: location.href, page_path: location.pathname });
  };

  function start() {
    if (started) return;
    started = true;
    if (ga) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', ga, { send_page_view: false });    // page views are sent below, once per page, so every page counts
      addScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ga));
    }
    if (cl) {
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      addScript('https://www.clarity.ms/tag/' + encodeURIComponent(cl));
      try { window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }); } catch (e) { /* fine */ }
    }
    pageView();
    App.on(t => { if (t === 'render') pageView(); });
  }

  /* ---------- HubSpot ---------- */
  const hubConsent = yes => { if (hub) (window._hsp = window._hsp || []).push(['setHubSpotConsent', { analytics: yes, advertisement: yes, functionality: yes }]); };
  if (hub) {
    const yes = get() === 'yes' && !isTeam;
    if (!yes) clearCookies(HS_COOKIES);        // left over from before the visitor was asked
    window.disableHubSpotCookieBanner = true;
    hubConsent(yes);
    const s = document.createElement('script'); s.async = true; s.id = 'hs-script-loader'; s.src = hub; document.head.appendChild(s);
  }
  if (isTeam) return;

  /* ---------- goals ---------- */
  window.addEventListener('sdh:lead', e => track('generate_lead', { form_type: (e.detail || {}).form, project_type: (e.detail || {}).kind }));
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href], .play');
    if (!a) return;
    if (a.classList.contains('play')) return track('video_play');
    const href = a.getAttribute('href') || '';
    if (href.startsWith('tel:')) track('phone_click');
    else if (href.startsWith('mailto:')) track('email_click');
    else if (/\/contact\/$/.test(href)) track('contact_button', { button_text: (a.textContent || '').trim().slice(0, 40) });
  });

  /* ---------- the notice ---------- */
  let box = null, asked = false;
  const root = document.documentElement;
  const close = () => { if (box) { box.remove(); box = null; } root.classList.remove('asking'); };
  function clearCookies(which) {
    const host = location.hostname, parts = host.split('.');
    const domains = ['', host, '.' + host, parts.length > 2 ? '.' + parts.slice(-2).join('.') : '.' + host];
    document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => which.test(n)).forEach(n =>
      domains.forEach(d => { document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/` + (d ? `; domain=${d}` : ''); }));
  }
  function choose(yes) {
    const had = get() === 'yes';
    set(yes ? 'yes' : 'no');
    asked = false;
    close();
    hubConsent(yes);
    if (yes) start();
    else if (had) { clearCookies(HS_COOKIES); clearCookies(/^(_ga|_gid|_gat|_clck|_clsk|CLID|ANONCHK|SM|MR|MUID)/); location.reload(); }   // scripts already running cannot be unloaded, so start over clean
  }
  function showNotice() {
    close();
    box = document.createElement('div');
    box.className = 'consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Cookie choices');
    const policy = BASE + 'privacy-policy/';
    const who = [hub && 'HubSpot', ga && 'Google Analytics', cl && 'Microsoft Clarity'].filter(Boolean);
    const names = who.length > 1 ? who.slice(0, -1).join(', ') + ' and ' + who[who.length - 1] : who[0];
    box.innerHTML = `<p>May we use ${names} cookies to see which pages help people? <a href="${policy}">Privacy policy</a></p>
      <div class="consent-btns"><button type="button" data-consent="yes">Accept</button><button type="button" data-consent="no">No thanks</button></div>`;
    box.addEventListener('click', e => { const b = e.target.closest('[data-consent]'); if (b) choose(b.dataset.consent === 'yes'); });
    document.body.appendChild(box);
    root.classList.add('asking');
  }
  /* opened from "Cookie choices": stays until answered */
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-cookie-choices]')) { asked = true; showNotice(); } });

  /* Past the top picture or video (or one full screen, on pages without one)? Only then may the bar show. Back at the top, it steps aside. */
  const pastTop = () => {
    const hero = document.querySelector('#site .hero');
    const end = hero ? hero.getBoundingClientRect().bottom + window.scrollY : window.innerHeight;
    return window.scrollY > 0 && window.scrollY >= end - 90;   // 90: the header strip, which covers what is left of it
  };
  const check = () => {
    if (asked || get() === 'yes' || get() === 'no') return;
    if (pastTop()) { if (!box) showNotice(); } else if (box) close();
  };

  if (get() === 'yes') start();
  window.addEventListener('scroll', check, { passive: true });
  App.on(t => { if (t === 'render') check(); });
})();
