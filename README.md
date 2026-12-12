# Spaces Designer Homes website (preview)

A new website for Spaces Designer Homes, with a built-in customize panel (the cog, top right) so the Spaces team can try colors, fonts, photos, words, section order and animations, leave notes, and send their favorite version back.

## Open it
- Live preview: GitHub Pages link for this repo.
- On your own computer: run `node tools/serve.mjs`, then open http://localhost:8770/spaces-website/.

## How it works
- `js/data.js`: all words, photos (with search tags), color themes and font pairs. Change defaults here.
- `js/site.js`: renders every page from that data. Pages use `#/name` links.
- `js/editor.js`: the cog panel (team only, see Security rules). Edits save in that browser (only the differences from the defaults).
- `css/site.css`: the site. Responsive rules use container queries on `#site`, so the panel's phone view is the real phone layout.
- `css/editor.css`: the panel, device frames and edit modes.
- `tools/template.html`: the page shell (head, Google business details). Edit this, not the `index.html` files.
- `tools/build.mjs`: makes one ready-to-read file per page (`team/doug/index.html` and so on), plus `404.html`, `sitemap.xml` and `robots.txt`. Search and answer engines read each page's words, title and description without running code.
- `js/seo.js`: the search title and description for every page (one place). Change a page's search wording here, not in `site.js`.
- `tools/markdown.mjs`: the build uses this to save a clean Markdown copy of every page (`custom-homes/index.md`), plus `llms.txt` and `llms-full.txt`, for AI tools.
- `tools/check-seo.mjs`: `node tools/check-seo.mjs` after a build checks titles, descriptions, canonicals, one h1, JSON-LD, alt text, Markdown copies, sitemap, llms.txt, robots and that the preview is still hidden.
- `tools/site.config.json`: where the site lives. Preview: github.io, hidden from search. At launch: the real domain, `index: true`.

## After every change
Run `node tools/build.mjs` (first time on a computer: `npm install --prefix tools`), then `node tools/check-seo.mjs`, then commit and push. The build also stamps new file versions, so there is no `?v=` to bump by hand. The page folders at the top level (`team/`, `blog/`, `projects/` ...) are made by the build: do not edit them.

## Taking in a client's version
In the cog panel, open **Save & Send**, then **Open a version file**, and pick the `.json` file they sent. Their notes show in the **Notes** tab, with pins on the page.

## Link-preview pictures (added 2026-12-12)
- WhatsApp and some other apps show no preview when the share picture is over about 300 KB. A page's share picture is its main photo. For every photo over 300 KB, keep a 1200x630 copy under 300 KB in `assets/share/og/` with the **same file name**; the build points the share tags at that copy, and `node tools/check-seo.mjs` fails if a page still shares a picture over 300 KB. The full-size photo stays as it is (the photo viewer uses it).

## Awards page
- `/awards/` (About menu, footer, and a strip on the home and Our Story pages). Words and ratings: `awards` in `js/data.js`.
- Award photos: copy them into `assets/img/awards/` (hidden data stripped, no client names in file names), then list each in `awards.photos` as `{ src: 'file.jpg', alt: 'what it shows' }` and run the build. The photo section stays hidden until at least one photo is listed.

## Settings, redirects, tests (added 2026-11-30)
- `tools/site.config.json` also holds `formEndpoint` (the Sheet script address), `ga4Id` and `clarityId` (see `contact-form/SETUP.md` and `contact-form/ANALYTICS.md`). Blank means off.
- `tools/redirects.json`: old WordPress addresses to new pages. On the real domain the build writes them to `_redirects` (Cloudflare Pages), plus `_headers`. Add pairs from VanDenBerg's Redirection export.
- A privacy page lives at `/privacy-policy/` (words in `privacy` in `js/data.js`). It names Google Analytics and Clarity, so do not launch without them, or edit the page first. Have Tracy read it.
- Tests (no internet needed): `node tools/test-form.mjs` and `node tools/test-analytics.mjs`.

## Before launch
- Switch on the contact form: `contact-form/SETUP.md` (private, add-only Google Sheet). Switch on statistics: `contact-form/ANALYTICS.md`.
- Hosting is Cloudflare Pages (see the vault note Spaces Launch Plan 2026-12-02). Cloudflare builds with `npm ci --prefix tools && node tools/build.mjs && rm -rf tools/node_modules`, output folder `/`, and variables NODE_VERSION=22, SITE_ORIGIN=https://spacesdesignerhomes.com, SITE_BASE=/, SITE_INDEX=0 (set 1 on switch day). tools/site.config.json stays on the github.io preview.
- Confirm team names, roles and headshots, and the name of the "Modern Farmhouse" project.

## Security rules
- No keys, passwords or private links in this repo. It is public.
- The site never connects to Google Drive. Photos and videos are copied into `assets/` with hidden data (GPS, camera info) stripped and no client names or addresses in file names.
- The cog editor only loads on the preview link, on localhost, or after opening the team link (`?team=sdh-preview`). `?team=off` hides it in that browser to see the site as visitors do. It only changes what that one browser shows.
- The page may only load from itself, Google Fonts, YouTube/Vimeo players, and send to the Google Sheet form script (Content-Security-Policy in `index.html`).
- Contact form: see `contact-form/SETUP.md`. The Sheet script can only add rows.

## Preview vs live, and who publishes (added 2026-12-08)
- `main` is the preview (GitHub Pages, hidden from search). Tim and Rocco can push to it freely; nothing live changes.
- `live` is what is published at https://spacesdesignerhomes.com. It changes only through a pull request from `main` titled "Ready to publish: ...". Tim or Rocco can merge it, and merging publishes the site automatically (GitHub Actions "Publish the live site"). Tim can also leave it open for Rocco to review first. For behind-the-scenes changes (forms, tracking, links, build tools) a review is recommended, not required. Updated 2026-12-09.
- After each publish, tag the live version (`live-YYYY-MM-DD`) so any earlier version can be restored. A full bundle backup of the repo is kept outside GitHub.
- `CLAUDE.md` holds the rules and sound of the site for any AI helper working in this repo.
