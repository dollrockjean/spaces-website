/* Backup route for the website forms. Privacy browsers and ad blockers stop pages from talking to HubSpot,
   so js/site.js sends the message to /api/lead (our own address) when that happens, and this passes it to the same HubSpot form.
   tools/build.mjs writes this out as _worker.js, and _routes.json limits it to /api/lead, so every page is still served as a plain file.
   It only knows the forms in tools/site.config.json, only takes the fields below, and keeps and logs nothing. */
const FORMS = __FORMS__;   // filled in by tools/build.mjs from tools/site.config.json

const FIELDS = ['firstname', 'lastname', 'email', 'phone', 'message', 'how_did_you_hear_about_us'];
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

async function lead(request) {
  if (request.method !== 'POST') return reply(405, { error: 'method' });
  const here = new URL(request.url);
  if (request.headers.get('Origin') !== here.origin) return reply(403, { error: 'origin' });
  const text = await request.text();
  if (text.length > 20000) return reply(413, { error: 'size' });
  let d; try { d = JSON.parse(text); } catch (e) { return reply(400, { error: 'json' }); }
  const id = ['contact', 'university'].includes(d && d.form) ? FORMS[d.form] : '';
  if (!FORMS.portal || !id || !Array.isArray(d.fields)) return reply(400, { error: 'form' });
  const fields = d.fields.filter(f => f && FIELDS.includes(f.name) && typeof f.value === 'string').slice(0, FIELDS.length)
    .map(f => ({ name: f.name, value: f.value.slice(0, 6000) }));
  const c = d.context || {}, context = { pageName: String(c.pageName || '').slice(0, 200) };
  if (String(c.pageUri || '').startsWith(here.origin + '/')) context.pageUri = String(c.pageUri).slice(0, 500);
  if (/^[a-f0-9]{32}$/i.test(c.hutk || '')) context.hutk = c.hutk;
  try {
    const r = await fetch(`https://api.hsforms.com/submissions/v3/integration/submit/${FORMS.portal}/${id}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields, context }) });
    return new Response(await r.text(), { status: r.status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  } catch (e) { return reply(502, { error: 'upstream' }); }
}

export default {
  fetch: (request, env) => (new URL(request.url).pathname === '/api/lead' ? lead(request) : env.ASSETS.fetch(request)),
};
