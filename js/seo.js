/* Search titles and descriptions, one place. Loaded before site.js; site.js asks this for what goes in <title>
   and the description tag, and tools/build.mjs saves the answer into each page file, so search and answer
   engines read it without running any code.
   Rules: title under about 60 characters, description 120 to 160. Only say what the page itself says.
   A page not listed here keeps the title and description site.js works out on its own.
   `name` is the short label used in breadcrumbs and llms.txt. */
const SDH_SEO = (() => {
  const SUF = ' | Spaces Designer Homes';
  const titled = t => (t + SUF).length > 60 ? t : t + SUF;   // a long room title drops the name suffix (search shows the site name anyway)
  const PAGES = {
    '': { t: 'Custom Home Builder & Home Designer, Grand Rapids | Spaces', name: 'Home',
      d: 'Home designers and custom home builders in Grand Rapids and West Michigan. Custom homes, additions and remodels, designed and built by one team.' },
    build: { t: 'What We Build' + SUF, name: 'What we build',
      d: 'Custom homes, additions and remodels across Grand Rapids and the West Michigan lakeshore, designed and built by one in-house Spaces Designer Homes team.' },
    'about-us': { t: 'Why Spaces Designer Homes', name: 'Why Spaces',
      d: 'Meet Spaces Designer Homes, a boutique builder serving Grand Rapids and West Michigan. One team designs and builds your home, from first idea to keys.' },
    'design-build': { t: 'Design-Build Company in Grand Rapids' + SUF, name: 'Design-Build',
      d: 'Spaces Designer Homes is a design-build company in Grand Rapids, MI. One team designs, prices and builds your custom home, addition or remodel.' },
    'home-design': { t: 'Home Designer in Grand Rapids, MI' + SUF, name: 'Home Design',
      d: 'Home designers in Grand Rapids who also build. Homes, additions and remodels drawn in-house in 3D, with interior design and finishes included.' },
    'custom-homes': { t: 'Custom Homes in Grand Rapids, MI' + SUF, name: 'Custom Homes',
      d: 'Custom design-build homes in Grand Rapids and the West Michigan lakeshore. One team designs, prices and builds. About $750K for 3,000 sq ft, plus your lot.' },
    'lake-homes': { t: 'Custom Lake Homes in West Michigan | Spaces Designer Homes', name: 'Custom Lake Homes',
      d: 'Custom lake homes in West Michigan, designed and built by one team: a lot walk before you buy, a design around your view, permits and the build to the keys.' },
    additions: { t: 'Home Additions in Grand Rapids, MI' + SUF, name: 'Home Additions',
      d: 'Home addition designers and builders in Grand Rapids. Sunrooms, primary suites, kitchens, baths and pool houses, designed to match your home by one team.' },
    remodeling: { t: 'Home Remodeling in Grand Rapids, MI' + SUF, name: 'Remodeling',
      d: 'Renovation and remodeling designers in Grand Rapids who also build. Kitchens, baths, basements and whole homes, seen in 3D first, with clear numbers.' },
    projects: { t: 'Custom Home Projects and Photos' + SUF, name: 'Our Projects',
      d: 'See real Spaces homes in Fennville, Holland, Lowell, Lake Allegan, South Haven, Spring Lake and Muskegon. Open one to walk through it room by room.' },
    areas: { t: 'Where We Build in West Michigan' + SUF, name: 'Where We Build',
      d: 'Towns where Spaces Designer Homes builds custom homes, additions and remodels, from Grand Rapids to the lakeshore, with real Spaces homes in each one.' },
    studio: { t: 'Design Studio in Grand Rapids' + SUF, name: 'Design Studio',
      d: 'Choose every finish in one place at the Spaces Design Studio in Grand Rapids: real samples of cabinets, counters, floors, tile, lighting and hardware.' },
    about: { t: 'Our Story' + SUF, name: 'Our Story',
      d: 'Spaces Designer Homes built its name by staying flexible through years that closed other builders’ doors. Read how one team designs and builds your home.' },
    team: { t: 'Meet Your Team | Custom Home Builders in West Michigan', name: 'Meet Your Team',
      d: 'Meet the Spaces Designer Homes team. One team stays with you from the first conversation to the keys, and long after. No rotating cast, no phone tree.' },
    awards: { t: 'BBB Torch Award for Ethics Winner' + SUF, name: 'Awards' },
    blog: { t: 'Building and Remodeling Blog' + SUF, name: 'Blog',
      d: 'Plain answers about building, remodeling and living well in West Michigan, from the Spaces Designer Homes team. Video posts are on the way.' },
    faq: { t: 'Custom Home Building FAQ' + SUF, name: 'FAQ',
      d: 'Straight answers on custom home cost, build time, pricing and process in West Michigan from Spaces Designer Homes. If yours is not here, ask us.' },
    university: { t: 'Spaces University' + SUF, name: 'Spaces University',
      d: 'Free classes and guides for anyone thinking about building or remodeling: how budgets really work, how to pick a lot, what to ask any builder, and more.' },
    contact: { t: 'Contact Spaces Designer Homes in Grand Rapids', name: 'Contact Us',
      d: 'Tell us about your project and we will reach out to set up a time to talk. Call (616) 682-7119 or visit the Design Studio at 3624 29th St SE, Grand Rapids.' },
    'privacy-policy': { t: 'Privacy Policy' + SUF, name: 'Privacy Policy',
      d: 'Plain-language privacy policy: what Spaces Designer Homes LLC collects when you use this website, why we collect it, and the choices you have.' },
    terms: { t: 'Terms of Use' + SUF, name: 'Terms of Use',
      d: 'Plain-language terms of use for the Spaces Designer Homes LLC website: general information only, who owns the photos and plans, and links to other sites.' },
  };
  // Blog posts: the post's own wording, with a shorter title and a description built from the post itself.
  const POSTS = {
    'home-designer-architect-interior-designer': { t: 'Home Designer, Architect or Interior Designer?',
      d: 'What a home designer, an architect and an interior designer each do, which one your project needs, and what to ask before you hire in Grand Rapids.' },
    'budgets-shift': { t: 'Why Custom Home Budgets Shift' + SUF, d: 'Why custom home budgets change and how to keep yours steady: design and finishes move the price most, and we price every choice before we order.' },
    'what-is-design-build': { t: 'What Is Design Build in Grand Rapids?' + SUF, d: 'Design-build in Grand Rapids: one team designs and builds your home under one agreement, with your budget guiding the plan from the first sketch.' },
    'buildable-lots': { t: 'Buildable Lots in West Michigan' + SUF,
      d: 'How to tell if a West Michigan lot is buildable: survey, slope, wetlands, city water or a well, septic costs and the tests to get before you close.' },
    'what-does-it-cost': { t: 'Custom Home Cost in West Michigan' + SUF,
      d: 'A nicely appointed 3,000 sq ft custom home in West Michigan runs around $750,000 all-in, plus your lot. See what that covers and what moves the price.' },
    'behind-the-walls': { t: 'What Is Behind the Walls Matters' + SUF,
      d: 'Why framing, waterproofing and mechanicals get the same care as the kitchen. The hidden work in a home is where builders cut corners and problems start.' },
    'five-steps': { t: 'How Long Does It Take to Build a Custom Home?',
      d: 'About 6 to 8 months from groundbreaking to move-in in West Michigan, plus time up front for design. See the five steps every Spaces home follows.' },
    'planning-guide': { t: 'Plan a Custom Home in West Michigan' + SUF,
      d: 'What a custom home in West Michigan costs, how to pick a lot, how design and selections work and how long the build takes, answered by the Spaces team.' },
  };
  // Town pages: only towns with a finished Spaces home on the site.
  const AREAS = {
    ada: { t: 'Custom Home Builder in Ada, MI' + SUF, name: 'Ada',
      d: 'Custom homes, additions and remodels in Ada, MI, designed and built by one Spaces team. Walk through our Thornapple River home and see what a build costs.' },
    holland: { t: 'Custom Home Builder in Holland, MI' + SUF, name: 'Holland',
      d: 'Custom homes, additions and remodels in Holland, MI, designed and built by one Spaces team. See the Holland Cottage room by room and what a build costs.' },
    'saugatuck-douglas-fennville': { t: 'Custom Homes in Saugatuck, Douglas and Fennville', name: 'Saugatuck, Douglas and Fennville',
      d: 'Custom homes, additions and remodels in Saugatuck, Douglas and Fennville by Spaces Designer Homes. See our Fennville home room by room.' },
    'spring-lake-grand-haven': { t: 'Custom Homes in Spring Lake and Grand Haven, MI', name: 'Spring Lake and Grand Haven',
      d: 'Custom homes, additions and remodels in Spring Lake and Grand Haven by Spaces Designer Homes. Walk through our Spring Lake home and watch its drone video.' },
    lowell: { t: 'Custom Home Builder in Lowell, MI' + SUF, name: 'Lowell',
      d: 'Custom homes, additions and remodels in Lowell, MI by Spaces Designer Homes. Walk through the Lowell Contemporary room by room and watch its video tour.' },
    muskegon: { t: 'Custom Lake Homes in Muskegon, MI' + SUF, name: 'Muskegon',
      d: 'Custom homes, additions and remodels in Muskegon and Norton Shores by Spaces Designer Homes. See our dune home on Muskegon Lake, room by room.' },
    'lake-allegan': { t: 'Custom Homes on Lake Allegan, MI' + SUF, name: 'Lake Allegan',
      d: 'Custom homes, additions and remodels on Lake Allegan by Spaces Designer Homes. Walk through our Modern Farmhouse room by room and see what a build costs.' },
    'south-haven': { t: 'Custom Homes in South Haven, MI' + SUF, name: 'South Haven',
      d: 'Custom homes, additions and remodels in South Haven, MI by Spaces Designer Homes. Walk through South Haven Living room by room and watch its drone video.' },
  };
  const project = id => (typeof PROJECTS !== 'undefined' ? PROJECTS : []).find(p => p.id === id);
  const photoCount = id => (typeof PHOTOS !== 'undefined' ? PHOTOS : []).filter(p => p.project === id).length;
  const where = h => (h.town && h.town !== 'West Michigan' ? `${h.town}, Michigan` : 'West Michigan');
  const kindWord = h => ({ custom: 'custom home', addition: 'home addition', remodel: 'remodel' }[h.kind] || 'home');
  // ", Custom Home" after the name, unless the name already says what it is.
  const tag = h => (h.kind === 'custom' && !/home/i.test(h.name) ? ', Custom Home' : h.kind === 'addition' && !/addition/i.test(h.name) ? ', Home Addition' : '');
  const room = key => ((typeof CATS !== 'undefined' ? CATS : []).find(c => c[0] === key) || [])[1];

  /* The entry for a page: { t, d } with either part missing when site.js's own answer should stand. */
  function entry(r) {
    if (!r) return {};
    const { name, param: id, sub } = r;
    if (name === 'blog' && id) return POSTS[id] || {};
    if (name === 'areas' && id) return AREAS[id] || {};
    if (name === 'projects' && id) {
      const h = project(id);
      if (!h) return {};
      const n = photoCount(id);
      if (sub && room(sub)) return {
        t: titled(`${room(sub)}, ${h.name}`),
        d: `${room(sub)} photos from ${h.name}, a ${kindWord(h)} by Spaces Designer Homes ${/^Lake /.test(h.town || '') ? 'on' : 'in'} ${where(h)}. Open the project to walk through every room.`,
      };
      return {
        t: `${h.name}${tag(h)}${SUF}`,
        d: `${h.name}, a ${kindWord(h)} by Spaces Designer Homes ${/^Lake /.test(h.town || '') ? 'on' : 'in'} ${where(h)}. Walk through ${n} photo${n === 1 ? '' : 's'} room by room and see how one team builds.`,
      };
    }
    if (name === 'team' && id) {
      const m = ((typeof DEFAULT_CONTENT !== 'undefined' && DEFAULT_CONTENT.team) || []).find(x => x.id === id);
      if (!m) return {};
      const full = `${m.name}, ${m.role}${SUF}`;
      const bio = (m.bio || '').replace(/([.!?])\s+/g, '$1\u0000').split('\u0000');   // sentence split without a regex lookbehind (old iPhones cannot read one)
      // Whole sentences only: the long intro, then the short one, then the bio alone; the cut-off fallback is a last resort.
      const d = [[`${m.name}, ${m.role} at Spaces Designer Homes.`, ...bio], [`${m.name}, ${m.role} at Spaces.`, ...bio], bio].map(fit).find(x => x.length >= 120)
        || `${m.name}, ${m.role} at Spaces Designer Homes. ${m.bio || ''}`;
      return { t: full.length > 60 ? `${m.name}, ${m.role} | Spaces` : full, d };
    }
    return PAGES[name || ''] || {};
  }
  /* As many whole sentences as fit in 160 characters. */
  function fit(sentences) {
    let out = '';
    for (const x of sentences) { if ((out + ' ' + x).trim().length > 160) break; out = (out + ' ' + x).trim(); }
    return out;
  }
  /* A description cut at a sentence end when it must be shortened, never mid-word with dots. */
  function trim(d) {
    d = (d || '').trim().replace(/\s+/g, ' ');
    if (d.length <= 160) return d;
    const cut = d.slice(0, 160);
    const stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
    return stop >= 100 ? cut.slice(0, stop + 1) : cut.slice(0, 157).replace(/\s+\S*$/, '') + '…';
  }
  return {
    title: (r, fallback) => entry(r).t || fallback,
    desc: (r, fallback) => trim(entry(r).d || fallback),
    /* Short label for breadcrumbs and llms.txt (route key, e.g. "custom-homes"). */
    name: key => { const [k, id] = String(key).split('/'); return k === 'areas' && id ? (AREAS[id] || {}).name : (PAGES[key] || {}).name; },
  };
})();
