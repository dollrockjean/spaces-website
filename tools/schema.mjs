/* Page labels for search and answer engines (schema.org JSON-LD), one set per page.
   They only restate what the page already says, from js/data.js. Never add a fact here that is not on the site.
   The business itself is described once in tools/template.html; everything here points to it by its @id. */

const SUFFIX = ' | Spaces Designer Homes';
const clean = t => (t || '').replace(SUFFIX, '').trim();

/* d = siteData(), SITE = full home address ending in "/", pages = { path: { title, desc } } from the build. */
export function schemaFor(path, d, SITE, pages) {
  const C = d.DEFAULT_CONTENT;
  const biz = { '@id': `${SITE}#business` };
  const url = p => SITE + (p ? p + '/' : '');
  const img = id => {
    if (!id) return undefined;
    const p = d.PHOTOS.find(x => x.id === id);
    if (!p) throw new Error(`schema: ${path || 'home'} names photo "${id}", which is not in PHOTOS`);
    return SITE + d.IMG + p.src;
  };
  // A team member named on a page, pointing to their own team page.
  const personRef = id => {
    const m = id && C.team.find(x => x.id === id);
    if (id && !m) throw new Error(`schema: ${path || 'home'} names team member "${id}", who is not in the team list`);
    return m ? { '@type': 'Person', '@id': `${url('team/' + m.id)}#person`, name: m.name, jobTitle: m.role, url: url('team/' + m.id) } : undefined; };
  const here = pages[path] || {};
  const out = [];

  // Every page but home: where it sits in the site.
  if (path) {
    const parts = path.split('/');
    const items = [{ name: 'Home', path: '' }];
    parts.forEach((_, i) => {
      const p = parts.slice(0, i + 1).join('/');
      if (pages[p]) items.push({ name: (pages[p].name || clean(pages[p].title)), path: p });
    });
    out.push({
      '@type': 'BreadcrumbList',
      itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: url(it.path) })),
    });
  }

  const [top, id, room] = path.split('/');
  if (!path) {
    out.push({ '@type': 'WebSite', '@id': `${SITE}#website`, name: C.biz.name, url: SITE, publisher: biz });
  } else if (top === 'faq') {
    out.push({
      '@type': 'FAQPage', url: url(path),
      mainEntity: C.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  } else if (top === 'team' && id) {
    const m = C.team.find(x => x.id === id);
    if (m) out.push({ '@type': 'Person', '@id': `${url(path)}#person`, name: m.name, jobTitle: m.role, description: m.bio, url: url(path), worksFor: biz });
  } else if (top === 'team') {
    out.push({
      '@type': 'ItemList', name: (here.name || clean(here.title)),
      itemListElement: C.team.map((m, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Person', '@id': `${url('team/' + m.id)}#person`, name: m.name, jobTitle: m.role, url: url('team/' + m.id) } })),
    });
  } else if (top === 'blog' && id) {
    const p = C.posts.find(x => x.id === id);
    if (p) out.push({
      '@type': 'BlogPosting', headline: p.title, description: p.excerpt, datePublished: p.date,
      dateModified: p.updated || p.date,   // a post never updated was last changed the day it was published
      articleSection: p.topic, image: img(p.photo), url: url(path), mainEntityOfPage: url(path),
      author: personRef(p.author) || biz, publisher: biz,
      ...(personRef(p.reviewer) && p.reviewer !== p.author ? { contributor: personRef(p.reviewer) } : {}),
    });
    // The post's own questions, word for word as shown on the page.
    if (p && p.faq && p.faq.length) out.push({
      '@type': 'FAQPage', url: url(path),
      mainEntity: p.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  } else if (top === 'blog') {
    out.push({
      '@type': 'Blog', name: (here.name || clean(here.title)), url: url(path), publisher: biz,
      // The same facts each post's own page gives, so the list and the posts agree.
      blogPost: C.posts.map(p => ({ '@type': 'BlogPosting', headline: p.title, datePublished: p.date, dateModified: p.updated || p.date,
        author: personRef(p.author) || biz, image: img(p.photo), url: url('blog/' + p.id) })),
    });
  } else if (top === 'projects' && id) {
    const h = d.PROJECTS.find(x => x.id === id);
    if (h) {
      const photos = d.PHOTOS.filter(p => p.project === id && (!room || p.cat === room));
      out.push({
        '@type': 'ImageGallery', name: (here.name || clean(here.title)), description: here.desc, url: url(path),
        about: d.KINDS[h.kind], creator: biz,
        contentLocation: { '@type': 'Place', name: h.town === 'West Michigan' ? 'West Michigan' : `${h.town}, Michigan` },
        image: photos.slice(0, 12).map(p => SITE + d.IMG + p.src),
      });
    }
  } else if (['design-build', 'home-design', 'custom-homes', 'lake-homes', 'additions', 'remodeling'].includes(top)) {
    const pg = C.pages[{ 'design-build': 'designbuild', 'home-design': 'homedesign', 'custom-homes': 'custom', 'lake-homes': 'lake', additions: 'additions', remodeling: 'remodel' }[top]];
    out.push({
      '@type': 'Service', name: pg.title, serviceType: { 'design-build': 'Design-build construction', 'home-design': 'Home design', 'custom-homes': 'Custom home building', 'lake-homes': 'Custom lake home building', additions: 'Home additions', remodeling: 'Home remodeling' }[top], description: pg.body,
      url: url(path), image: img(pg.photo), provider: biz,
      areaServed: (C.pages.serviceTowns || []).map(t => ({ '@type': 'City', name: `${t}, Michigan` })),
    });
    // The page's own questions, word for word as shown on the page.
    if (pg.faq && pg.faq.length) out.push({
      '@type': 'FAQPage', url: url(path),
      mainEntity: pg.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  } else if (top === 'areas' && id) {
    // A town page: the same building service, for the towns the page names, with the real homes shown there.
    const a = (C.areas || []).find(x => x.id === id);
    if (a) out.push({
      '@type': 'Service', name: a.title, serviceType: 'Custom home building', description: a.body,
      url: url(path), image: img(a.photo), provider: biz,
      areaServed: a.towns.map(t => ({ '@type': 'City', name: `${t}, Michigan` })),
      subjectOf: a.homes.map(x => d.PROJECTS.find(h => h.id === x.project)).filter(Boolean).map(h => ({ '@type': 'ImageGallery', name: h.name, url: url('projects/' + h.id) })),
    });
  } else if (top === 'areas') {
    out.push({
      '@type': 'ItemList', name: (here.name || clean(here.title)),
      itemListElement: [...(C.areas || [])].sort((x, y) => x.name.localeCompare(y.name)).map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.title, url: url('areas/' + a.id) })),
    });
  } else if (top === 'studio') {
    // The Design Studio: home design and selections, in the page's own words.
    const pg = C.pages.studio;
    out.push({
      '@type': 'Service', name: pg.title, serviceType: 'Home design and selections', description: [pg.body, pg.designBody].filter(Boolean).join(' '),
      url: url(path), image: img(pg.photo), provider: biz,
      areaServed: (C.pages.serviceTowns || []).map(t => ({ '@type': 'City', name: `${t}, Michigan` })),
    });
  } else if (top === 'awards') {
    out.push({ '@type': 'AboutPage', name: (here.name || clean(here.title)), description: here.desc, url: url(path), about: biz });
  } else if (top === 'about' || top === 'about-us') {
    out.push({ '@type': 'AboutPage', name: (here.name || clean(here.title)), url: url(path), about: biz });
  } else if (top === 'contact') {
    out.push({ '@type': 'ContactPage', name: (here.name || clean(here.title)), url: url(path), about: biz });
  }

  return out.map(o => `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', ...o }, null, 1).replace(/</g, '\\u003c')}\n</script>`).join('\n');
}
