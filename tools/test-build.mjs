/* Tests the build's safety net: node tools/test-build.mjs   (exits 1 if anything fails). Run it after changing anything in tools/.
   It NEVER touches the real site folder. It copies what the build needs into a fresh folder under the system temp folder,
   plants faults there (a page that throws, a console.error, an unknown photo id, a bad site address), runs the real
   tools/build.mjs on the copy, and checks that a broken build exits 1, says why, and leaves the previous pages untouched.
   The temp folder is removed at the end. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { ROOT } from './lib.mjs';

let failed = 0, passed = 0;
const ok = (c, name, extra = '') => { c ? passed++ : failed++; console.log(`${c ? 'PASS' : 'FAIL'}  ${name}${c ? '' : '  ' + String(extra).slice(0, 600)}`); };
const started = Date.now();

/* ---------- a throwaway copy of the site ---------- */
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'sdh-test-build-'));
const real = f => path.join(ROOT, f), tmp = f => path.join(TMP, f);
const copy = (from, to) => fs.cpSync(from, to, { recursive: true, filter: s => !s.split(path.sep).includes('node_modules') });
let linked = false;
// Runs inside the try below, so a failure while copying still removes the temp folder.
const setup = () => {
  ['js', 'css', 'tools'].forEach(d => copy(real(d), tmp(d)));
  if (fs.existsSync(real('assets/share/og'))) copy(real('assets/share/og'), tmp('assets/share/og'));   // the only part of assets/ the build reads (share images that exist)
  // The pages the last build made (tools/generated.json lists them), so "previous pages stay put" means something.
  JSON.parse(fs.readFileSync(real('tools/generated.json'), 'utf8')).forEach(f => { if (fs.existsSync(real(f))) { fs.mkdirSync(path.dirname(tmp(f)), { recursive: true }); fs.copyFileSync(real(f), tmp(f)); } });
  fs.symlinkSync(real('tools/node_modules'), tmp('tools/node_modules'), 'junction');   // a junction on Windows, a plain link on a Mac or Linux
  linked = true;
  [SITE_JS, DATA_JS].forEach(f => { pristine[f] = fs.readFileSync(tmp(f), 'utf8'); });
};

const SITE_JS = 'js/site.js', DATA_JS = 'js/data.js';
const pristine = {};   // filled by setup()
const restore = () => Object.entries(pristine).forEach(([f, t]) => fs.writeFileSync(tmp(f), t));
const edit = (f, fn) => { const t = fn(pristine[f]); if (t === pristine[f]) throw new Error(`test setup: the edit to ${f} changed nothing`); fs.writeFileSync(tmp(f), t); };

const build = (env = {}) => {
  const e = { ...process.env, ...env };
  delete e.SDH_CONFIG;
  const r = spawnSync(process.execPath, [tmp('tools/build.mjs')], { cwd: TMP, env: e, encoding: 'utf8', timeout: 540000 });
  return { code: r.status, out: `${r.stdout || ''}\n${r.stderr || ''}` };
};
const sha = f => fs.existsSync(tmp(f)) ? crypto.createHash('sha1').update(fs.readFileSync(tmp(f))).digest('hex') : null;
const KEY = ['index.html', 'faq/index.html', 'team/index.html', 'tools/generated.json', 'sitemap.xml', 'tools/lastmod.json'];
const snapshot = () => {
  const m = {};
  KEY.forEach(f => { m[f] = sha(f); });
  JSON.parse(fs.readFileSync(tmp('tools/generated.json'), 'utf8')).forEach(f => { m[f] = sha(f); });
  return m;
};
const same = (a, b) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => a[k] === b[k]);
/* A build that fails writes nothing: every page the last build made, tools/generated.json, sitemap.xml and tools/lastmod.json
   are byte-identical to before. */
const intact = (before, name) => {
  const now = snapshot();
  const diff = [...new Set([...Object.keys(before), ...Object.keys(now)])].filter(k => before[k] !== now[k]);
  ok(!diff.length, name, `changed: ${diff.slice(0, 8).join(', ')}${diff.length > 8 ? ` and ${diff.length - 8} more` : ''}`);
};

try {
  setup();
  // 1. Baseline
  let r = build();
  ok(r.code === 0, 'baseline: the build of an unchanged copy exits 0', r.out);
  const base = snapshot();
  ok(KEY.every(f => base[f]), 'baseline: index.html, faq, team and tools/generated.json exist');
  // Nothing random in the built pages (the hero clip is picked per visit, not per build), so the sitemap dates stay honest.
  r = build();
  const changed = Object.keys(base).filter(f => snapshot()[f] !== base[f]);
  ok(r.code === 0 && changed.length === 0, 'building twice gives byte-identical files', changed.slice(0, 5).join(', '));

  // 2. A page that throws while drawing
  restore(); edit(SITE_JS, t => t.replace('function faqPage() {', "function faqPage() { throw new Error('planted faq failure');"));
  r = build();
  ok(r.code !== 0, 'a page that throws while drawing: build exits non-zero', `exit ${r.code}`);
  ok(/(^|\s)faq: console\.error:[^\n]*planted faq failure/.test(r.out), 'a page that throws: the output names the page ("faq: ...") and the error', r.out);   // not just /faq/, which the planted text itself contains
  ok(/drew as "page not found"/.test(r.out), 'a page that throws: the output says it drew as "page not found"', r.out);
  ok(/nothing was written/.test(r.out), 'a page that throws: the output says nothing was written', r.out);
  intact(base, 'a page that throws: every file is byte-identical to before');

  // 3. A console.error while drawing
  restore(); edit(SITE_JS, t => t + "\n;console.error(new Error('planted'));\n");
  r = build();
  ok(r.code !== 0 && /console\.error/.test(r.out), 'a console.error while drawing: exits non-zero and says "console.error"', `exit ${r.code} ${r.out}`);
  ok(/nothing was written/.test(r.out), 'a console.error: the output says nothing was written', r.out);
  intact(base, 'a console.error: every file is byte-identical to before');

  // 4. A post that names a photo that does not exist
  restore(); edit(DATA_JS, t => t.replace(/(\{ id: 'five-steps'[^\n]*?photo: ')[^']*(')/, '$1no-such-photo-id$2'));
  r = build();
  ok(r.code !== 0 && /not in PHOTOS/.test(r.out), 'a post naming an unknown photo: exits non-zero and says "not in PHOTOS"', `exit ${r.code} ${r.out}`);
  intact(base, 'an unknown photo id: every file is byte-identical to before');

  // 5. A removed post: its folder goes, the others stay
  restore(); edit(DATA_JS, t => t.replace(/^[ \t]*\{ id: 'five-steps'.*\r?\n/m, ''));
  r = build();
  ok(r.code === 0, 'a removed blog post: the build still exits 0', `exit ${r.code} ${r.out}`);
  ok(!fs.existsSync(tmp('blog/five-steps')), 'a removed blog post: its folder is gone');
  ok(['buildable-lots', 'planning-guide', 'what-does-it-cost', 'behind-the-walls'].every(p => fs.existsSync(tmp(`blog/${p}/index.html`))), 'a removed blog post: the other posts keep their pages');
  ok(!JSON.parse(fs.readFileSync(tmp('tools/generated.json'), 'utf8')).some(f => f.startsWith('blog/five-steps/')), 'a removed blog post: tools/generated.json no longer lists it');

  // 6. A site address that is not a URL
  restore(); r = build();   // clean again (this also puts the removed post back), then a fresh snapshot
  ok(r.code === 0 && fs.existsSync(tmp('blog/five-steps/index.html')), 'restored copy builds again and brings the post back', r.out);
  const base2 = snapshot();
  r = build({ SITE_ORIGIN: 'not a url' });
  ok(r.code !== 0 && /not a valid URL/.test(r.out), 'an invalid SITE_ORIGIN: exits non-zero and says "not a valid URL"', `exit ${r.code} ${r.out}`);
  intact(base2, 'an invalid SITE_ORIGIN: every file is byte-identical to before');
} catch (e) {
  ok(false, 'test run finished without an unexpected error', e.stack || e.message);
} finally {
  // Remove only the folder this run made. The junction to node_modules goes first; if that fails, nothing is deleted
  // (a recursive delete must never be able to follow the link into the real tools/node_modules).
  try {
    const link = tmp('tools/node_modules');
    if (linked) { try { fs.unlinkSync(link); } catch { fs.rmdirSync(link); } }   // a plain link (Mac, Linux), or a Windows junction
    let still = true; try { fs.lstatSync(link); } catch { still = false; }
    if (still) throw new Error('the link is still there');
    if (path.basename(TMP).startsWith('sdh-test-build-') && path.dirname(TMP) === os.tmpdir()) fs.rmSync(TMP, { recursive: true, force: true });
  } catch (e) { failed++; console.log(`FAIL  cleanup: could not remove the link to node_modules, so ${TMP} was left in place (${e.message})`); }
}

console.log(`\n${passed} passed, ${failed} failed (${Math.round((Date.now() - started) / 1000)} s)`);
process.exit(failed ? 1 : 0);
