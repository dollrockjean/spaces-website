# Spaces Designer Homes website: rules for whoever edits this repo

You are helping Tim Lamson (Sales & Marketing, Spaces Designer Homes) change the website. Read this whole file first. It is short on purpose.

## Who decides what goes live
**Tim and Rocco have the same say.** Tim can publish his own changes, or ask Rocco to look first. Both are fine. It is Tim's call, not yours.

- The **preview** is the GitHub Pages link: https://dollrockjean.github.io/spaces-website/ (it updates from the `main` branch a minute or two after a push, and it is hidden from search engines).
- The **live site** is https://spacesdesignerhomes.com. It changes when the `live` branch changes: a merge into `live` publishes it automatically within a few minutes (GitHub Actions, "Publish the live site"). Pushing to `main` never changes it.
- Never run a Cloudflare, Wrangler or GoDaddy command yourself, and never add keys, passwords or private links to this repo (it is public).

## How a change reaches the live site
1. Make the change, build and check it (below).
2. Commit with a plain-English message and push to `main`. Look at the preview link.
3. Open (or update) a pull request from `main` into `live`. Title it `Ready to publish: <what changed>` and list the changes in plain words.
4. Then ask Tim which he wants, in one plain question:
   - **Publish it now:** Tim (or you, if Tim says so) merges the pull request. The site updates by itself. Check the live site afterwards.
   - **Have Rocco look first:** leave the pull request open. GitHub emails Rocco, and he reviews and merges it.

### When to recommend Rocco's review (recommend, never force)
For look, words and photos, publishing straight away is normal. For **behind-the-scenes changes**, say once that you recommend Rocco looks first, explain why in one line, and then do what Tim decides. Behind-the-scenes means:
- the contact form or anything that sends or stores visitor info (`contact-form/`, form code in `js/site.js`)
- tracking, HubSpot, cookies or the privacy page (`js/analytics.js`, `tools/site.config.json`, privacy text in `js/data.js`)
- QR and short links (`tools/redirects.json`), security headers, `robots.txt`, the sitemap
- the build and its tools (`tools/`, `.github/`), and anything about the domain or email

If something goes wrong after publishing, say so plainly and stop. Any earlier version can be restored: every publish is kept in Cloudflare, and `live` has a dated tag for each one.

## Open the cog (the point-and-click editor)
Open https://dollrockjean.github.io/spaces-website/?team=sdh-preview once in a browser and a cog appears top right (`?team=off` hides it again). It lets you try colors, fonts, words, photos, section order and leave notes. **It only changes what that one browser shows.** To keep a version, use Save & Send and send the `.json` file to Rocco. Changes that should be permanent are made in the files below.

## Where things live
- `js/data.js`: all the words, photos, color themes, font pairs, FAQ, team, blog posts, privacy and terms text.
- Blog posts (`posts` in `js/data.js`) can also carry `author` and `reviewer` (team ids, such as `'tracy'` and `'tim'`), `updated` (a date) and `faq` (a list of `{ q, a }`). The author shows as "Answered by", and the questions show on the page and go into the search data word for word.
- `js/site.js`: builds every page from that data. `css/site.css`: the look. `js/seo.js`: the search title and description for each page.
- `tools/template.html`: the page shell. `tools/site.config.json`: where the site lives (leave it alone).
- The page folders at the top level (`team/`, `blog/`, `custom-homes/`, `index.html` ...) are **generated** by the build. Do not edit them by hand.
- Photos: `assets/img/` (strip GPS and camera data first; no client names or addresses in file names).
- WebP copies: after adding or replacing a photo, run `python3 tools/make-webp.py` (needs Pillow). It makes the lighter `.webp` copies (including a 960-pixel phone size in `assets/img/ph/`) and lists them in `js/imgmeta.js`; a photo without them still shows as its JPEG. The SEO check fails if a listed WebP file is missing.
- Notes for the team (`tools/tim/`: Tim's setup note and change log). The live site copies every file in the top folder, so put new notes under `tools/`, never at the top.
- Font: `assets/fonts/` holds Jost, served from the site itself (its rules are at the top of `css/site.css`). Only a font pair tried in the cog loads from Google Fonts.
- Photo alt text is built from each photo's `desc` in `PHOTOS` (`js/data.js`): a few plain words about what the photo shows. A new project photo needs one (the SEO check fails without it).

## After every change
```
npm install --prefix tools     # first time on a computer only
node tools/build.mjs
node tools/check-seo.mjs
node tools/test-form.mjs
node tools/test-analytics.mjs
node tools/test-pages.mjs
node tools/test-build.mjs        # only after changing anything in tools/
```
All must pass. Then commit and push to `main`. Look at the preview and read the page out loud before you call it done.

## How the site should sound
Warm, confident, direct, occasionally witty. Plain words. No builder jargon. Say things early and complete.
- Speak with confidence, not hedges: "We build your home around the way you live", not "We could build...". Cut "a little", "just", "kind of", "we hope to".
- Talk to the visitor ("you"), say "we" for Spaces. Short sentences. Real numbers over adjectives.
- The six convictions are the message pillars: the homeowner's vision, old-fashioned respect, our word, plainspoken, honest work, stewardship.
- The slogan "Your Vision. Our Masterpiece." is always set in quotation marks and italics, everywhere it appears (the stylesheet does this; keep it that way).
- Keep AI out of anything visitors or Spaces staff read. Call the site an option alongside the current one, never a replacement.

## No invented facts
Never make up a price, date, number, award, name, license, review or promise. Use only what is already on the site or what Tim tells you. Confirmed facts include: about $750,000 all-in for a 3,000 sq ft custom home (not including the lot), no per-square-foot pricing, design selections included, no minimum budget; Spaces since 2018, led by a builder working since 2010; 6 to 8 months from groundbreaking to move-in; 12-month warranty plus the Keyholder Program; BBB Accredited, Home Builders Association member, fully insured; 2026 BBB Torch Award for Ethics winner, named by BBB of Michigan (Category II: 4–15 Employees). BBB rules (BBB of Michigan, Dec 17 2026): always say "BBB of Michigan", never "BBB Serving Western Michigan" (merged April 2025); category is "Category II: 4–15 Employees" or "Category II"; no "#1 in Michigan", "first place" or "only builder" claims; about 4.4 stars on Google. If a fact is missing, leave a clear `TODO ask Tim` and say so in your summary.

The Privacy policy and Terms of use are legal pages. Do not reword them without Tim and Tracy reading the result first.

## Look and feel (settled, do not undo without asking)
- Theme: Gallery White (clean white and charcoal) with Antique Gold accents. Brand colors: Soft Linen #EEE8DD, Heritage Navy #20385A, Antique Gold #B7942F, Warm Sand #C8A96F, Lake Blue #6893CC, Deep Harbor #00293B.
- Font: Modern clean (Jost) for headlines and text. The brand guide uses Barton Modern D for headers and Century Gothic and Montserrat elsewhere; those are the stand-ins' targets if fonts are ever licensed.
- Logo: the stacked SPACES logo, large over the hero photo and settling into the top bar when you scroll. Do not swap it for the round badge.
- The torch award uses the official BBB Torch Awards for Ethics **Winner** logo (`assets/img/awards/bbb-torch-winner.png`, sent by BBB of Michigan, Dec 17 2026). Never use the general Torch Awards logo, and never crop or recolor the winner logo.
- Menus: dropdowns open on hover and keyboard focus, never snap shut on the way to them, and close with Escape. Keep that behavior.
- Modern practices only: semantic HTML, keyboard and screen-reader friendly, no layout that breaks on a phone, text that stays readable over photos, respect reduced-motion settings.
- Mobile first: check every change at phone width.

## If you are unsure
Do the smaller, reversible thing, tell Tim in plain words what you did and what you left alone, and mention it on the pull request so Rocco sees it too.

## Tracking (decided Dec 9, 2026, Shari call)
HubSpot is the only tracker and the cookie banner is HubSpot's (set in HubSpot). Keep `ga4Id` and `clarityId` empty in `tools/site.config.json`, so our own notice in `js/analytics.js` never shows next to HubSpot's. Contact forms are moving to HubSpot embeds that Shari sends.
