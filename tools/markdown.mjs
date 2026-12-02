/* Turns a finished page (the <main> part of the DOM tools/build.mjs draws) into clean Markdown for AI tools.
   Keeps headings, paragraphs, lists, links, tables and photos that have alt text. Drops forms, buttons, video,
   menus and anything hidden. No packages: a small walker over the DOM. */

const SKIP = new Set(['SCRIPT', 'STYLE', 'FORM', 'BUTTON', 'SVG', 'VIDEO', 'AUDIO', 'IFRAME', 'NAV', 'INPUT', 'SELECT', 'TEXTAREA', 'NOSCRIPT', 'TEMPLATE', 'DIALOG']);
const HEAD = /^H([1-6])$/;
const BLOCKS = new Set(['ADDRESS', 'ARTICLE', 'ASIDE', 'BLOCKQUOTE', 'DETAILS', 'DIV', 'DL', 'FIGURE', 'FIGCAPTION', 'FOOTER', 'HEADER', 'MAIN', 'P', 'SECTION', 'SUMMARY', 'TABLE', 'UL', 'OL', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6']);

export function toMarkdown(root, base, siteRoot = base) {
  const abs = href => { try { return new URL(href, siteRoot).href; } catch { return ''; } };
  const hidden = e => e.hidden || e.getAttribute('aria-hidden') === 'true' || /(^|\s)(lightbox|sr-only|skip|hero-meta)(\s|$)/.test(e.className || '') || e.id === 'lightbox';
  const skip = e => SKIP.has(e.tagName.toUpperCase()) || hidden(e);
  const collapse = t => t.replace(/[ \t\r\n ]+/g, ' ');

  /* The inline (in-sentence) Markdown of a node's contents. */
  function inline(n) {
    let s = '';
    n.childNodes.forEach(c => {
      if (c.nodeType === 3) { s += collapse(c.nodeValue); return; }
      if (c.nodeType !== 1 || skip(c)) return;
      const tag = c.tagName.toUpperCase();
      if (tag === 'BR') { s += ' '; return; }
      if (tag === 'IMG') {
        const alt = (c.getAttribute('alt') || '').trim(), src = c.getAttribute('src') || '';
        if (alt && !src.startsWith('data:')) s += `![${alt}](${abs(c.dataset.full || src)})`;
        return;
      }
      const inner = inline(c);
      if (tag === 'A') {
        const href = c.getAttribute('href') || '';
        const label = inner.trim();
        s += label && href && !href.startsWith('#') && !/^javascript:/i.test(href) ? `[${label}](${/^(mailto|tel):/.test(href) ? href : abs(href)})` : inner;
      } else if (tag === 'STRONG' || tag === 'B') s += inner.trim() ? `**${inner.trim()}**` : '';
      else if (tag === 'EM' || tag === 'I') s += inner.trim() ? `*${inner.trim()}*` : '';
      else if (BLOCKS.has(tag) || tag === 'LI') s += ` ${inner} `;
      else s += inner;
    });
    return s;
  }
  const tidy = s => s.replace(/\s+/g, ' ').replace(/\s+([.,;:!?)])/g, '$1').replace(/\(\s+/g, '(').trim();

  function list(e, depth) {
    const lines = [];
    let i = 0;
    [...e.children].forEach(li => {
      if (li.tagName !== 'LI' || skip(li)) return;
      i++;
      const bullet = e.tagName === 'OL' ? `${i}.` : '-';
      let own = '';
      const nested = [];
      li.childNodes.forEach(c => {
        if (c.nodeType === 1 && (c.tagName === 'UL' || c.tagName === 'OL')) nested.push(list(c, depth + 1));
        else if (c.nodeType === 3) own += collapse(c.nodeValue);
        else if (c.nodeType === 1 && !skip(c)) own += inline({ childNodes: [c] });
      });
      lines.push(`${'  '.repeat(depth)}${bullet} ${tidy(own)}`, ...nested);
    });
    return lines.join('\n');
  }

  function table(e) {
    const rows = [...e.querySelectorAll('tr')].map(tr => [...tr.children].map(c => tidy(inline(c)).replace(/\|/g, '\\|')));
    if (!rows.length) return '';
    const w = Math.max(...rows.map(r => r.length));
    const fix = r => `| ${[...r, ...Array(w - r.length).fill('')].join(' | ')} |`;
    return [fix(rows[0]), fix(Array(w).fill('---')), ...rows.slice(1).map(fix)].join('\n');
  }

  const out = [];
  let loose = '';
  const flush = () => { const t = tidy(loose); if (t) out.push(t); loose = ''; };

  function block(e) {
    e.childNodes.forEach(c => {
      if (c.nodeType === 3) { loose += collapse(c.nodeValue); return; }
      if (c.nodeType !== 1 || skip(c)) return;
      const tag = c.tagName.toUpperCase();
      const h = tag.match(HEAD);
      if (h) { flush(); const t = tidy(inline(c)); if (t) out.push(`${'#'.repeat(+h[1])} ${t}`); }
      else if (tag === 'UL' || tag === 'OL') { flush(); const l = list(c, 0); if (l) out.push(l); }
      else if (tag === 'TABLE') { flush(); const t = table(c); if (t) out.push(t); }
      else if (tag === 'BLOCKQUOTE') { flush(); const t = tidy(inline(c)); if (t) out.push(`> ${t}`); }
      else if (tag === 'P' || tag === 'SUMMARY' || tag === 'FIGCAPTION') { flush(); const t = tidy(inline(c)); if (t) out.push(tag === 'SUMMARY' ? `**${t}**` : t); }
      else if (BLOCKS.has(tag) || c.querySelector('h1,h2,h3,h4,h5,h6,p,ul,ol,table')) { flush(); block(c); flush(); }
      else loose += inline({ childNodes: [c] });
    });
  }
  block(root);
  flush();
  // The same line twice in a row (a repeated tile label, a caption shown twice) reads as noise.
  return out.filter((b, i) => b !== out[i - 1]).join('\n\n');
}
