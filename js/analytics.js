/* Visitor statistics: Google Analytics 4 (where visitors come from, time on site, goals) and
   Microsoft Clarity (heatmaps, where people click, scroll depth, recordings).

   Safety rules, all built in:
   - Nothing loads, and no notice shows, unless an id is set in tools/site.config.json AND the page is on the real domain
     (analyticsHosts). Never on localhost, the GitHub preview, or a browser that has the team editor on.
   - Nothing loads before the visitor presses Accept. "No thanks" is remembered and loads nothing, ever.
   - "Cookie choices" in the footer lets people change their mind (switching to No thanks clears the cookies and reloads).
   - Typing in the contact form is hidden from Clarity (data-clarity-mask on the forms).
   Setup steps: contact-form/ANALYTICS.md. */
(() => {
  const C = typeof SDH === 'object' && SDH ? SDH : {};
  const ga = C.ga4 || '', cl = C.clarity || '';
  const onLiveHost = Array.isArray(C.hosts) && C.hosts.includes(location.hostname);
  const isTeam = typeof EDITOR_ON !== 'undefined' && EDITOR_ON;
  if (!onLiveHost || isTeam || (!ga && !cl)) return;

  const KEY = 'sdh-consent';
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const set = v => { try { localStorage.setItem(KEY, v); } catch (e) { /* storage blocked: the notice will simply ask again next visit */ } };
  let started = false, lastSent = '';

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
  let box = null;
  const close = () => { if (box) { box.remove(); box = null; } };
  function clearCookies() {
    const host = location.hostname, parts = host.split('.');
    const domains = ['', host, '.' + host, parts.length > 2 ? '.' + parts.slice(-2).join('.') : '.' + host];
    document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^(_ga|_gid|_gat|_clck|_clsk|CLID|ANONCHK|SM|MR|MUID)/.test(n)).forEach(n =>
      domains.forEach(d => { document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/` + (d ? `; domain=${d}` : ''); }));
  }
  function choose(yes) {
    const had = get() === 'yes';
    set(yes ? 'yes' : 'no');
    close();
    if (yes) start();
    else if (had) { clearCookies(); location.reload(); }   // scripts already running cannot be unloaded, so start over clean
  }
  function showNotice() {
    close();
    box = document.createElement('div');
    box.className = 'consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Cookie choices');
    const policy = BASE + 'privacy-policy/';
    box.innerHTML = `<p>May we measure how this site is used? We use Google Analytics and Microsoft Clarity to see which pages help people, so we can make the site better. <a href="${policy}">Privacy policy</a></p>
      <div class="consent-btns"><button type="button" data-consent="yes">Accept</button><button type="button" data-consent="no">No thanks</button></div>`;
    box.addEventListener('click', e => { const b = e.target.closest('[data-consent]'); if (b) choose(b.dataset.consent === 'yes'); });
    document.body.appendChild(box);
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-cookie-choices]')) showNotice(); });

  if (get() === 'yes') start();
  else if (get() !== 'no') showNotice();
})();
