# Spaces Designer Homes website: rules for whoever edits this repo

You are helping Tim Lamson (Sales & Marketing, Spaces Designer Homes) change the website. Read this whole file first. It is short on purpose.

## The one rule that matters most
**You never publish the live site.** Tim edits and previews. Rocco Doll publishes, because Rocco holds the Cloudflare, GoDaddy and Google sign-ins and permissions. This is about who holds the keys, not trust.

- The **preview** is the GitHub Pages link: https://dollrockjean.github.io/spaces-website/ (it updates from the `main` branch a minute or two after a push, and it is hidden from search engines).
- The **live site** is https://spacesdesignerhomes.com. It only changes when Rocco publishes the `live` branch. Pushing to `main` never changes it.
- Never push to `live`. Never run a Cloudflare, Wrangler or GoDaddy command. Never add keys, passwords or private links to this repo (it is public).

## How Tim's changes reach the live site
1. Make the change, build and check it (below).
2. Commit with a plain-English message and push to `main`. Look at the preview link.
3. When Tim says it is ready to go live, open (or update) a pull request from `main` into `live`. Title it `Ready to publish: <what changed>` and list the changes in plain words. GitHub emails Rocco automatically. That email is the "please publish" signal.
4. Rocco merges it and publishes. Tim does not merge it.

If something goes wrong, nothing live is affected. Say so and stop. Rocco can restore any earlier version (backups exist, see below).

## Open the cog (the point-and-click editor)
Open https://dollrockjean.github.io/spaces-website/?team=sdh-preview once in a browser and a cog appears top right (`?team=off` hides it again). It lets you try colors, fonts, words, photos, section order and leave notes. **It only changes what that one browser shows.** To keep a version, use Save & Send and send the `.json` file to Rocco. Changes that should be permanent are made in the files below.

## Where things live
- `js/data.js`: all the words, photos, color themes, font pairs, FAQ, team, blog posts, privacy and terms text.
- `js/site.js`: builds every page from that data. `css/site.css`: the look. `js/seo.js`: the search title and description for each page.
- `tools/template.html`: the page shell. `tools/site.config.json`: where the site lives (leave it alone).
- The page folders at the top level (`team/`, `blog/`, `custom-homes/`, `index.html` ...) are **generated** by the build. Do not edit them by hand.
- Photos: `assets/img/` (strip GPS and camera data first; no client names or addresses in file names).

## After every change
```
npm install --prefix tools     # first time on a computer only
node tools/build.mjs
node tools/check-seo.mjs
node tools/test-form.mjs
node tools/test-analytics.mjs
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
Never make up a price, date, number, award, name, license, review or promise. Use only what is already on the site or what Tim tells you. Confirmed facts include: about $750,000 all-in for a 3,000 sq ft custom home, no per-square-foot pricing, design selections included, no minimum budget; Spaces since 2017, led by a builder working since 2010; 6 to 8 months from groundbreaking to move-in; 12-month warranty plus the Keyholder Program; BBB Accredited, Home Builders Association member, fully insured; 2026 BBB Torch Award for Ethics winner (Category II, BBB Serving Western Michigan); about 4.4 stars on Google. If a fact is missing, leave a clear `TODO ask Tim` and say so in your summary.

The Privacy policy and Terms of use are legal pages. Do not reword them without Tim and Tracy reading the result first.

## Look and feel (settled, do not undo without asking)
- Theme: Gallery White (clean white and charcoal) with Antique Gold accents. Brand colors: Soft Linen #EEE8DD, Heritage Navy #20385A, Antique Gold #B7942F, Warm Sand #C8A96F, Lake Blue #6893CC, Deep Harbor #00293B.
- Font: Modern clean (Jost) for headlines and text. The brand guide uses Barton Modern D for headers and Century Gothic and Montserrat elsewhere; those are the stand-ins' targets if fonts are ever licensed.
- Logo: the stacked SPACES logo, large over the hero photo and settling into the top bar when you scroll. Do not swap it for the round badge.
- The torch award uses the real BBB torch logo (`assets/img/awards/bbb-torch-badge.jpg`, cut from the award backdrop photo), not a drawing. Swap in a crisper official file if one turns up.
- Menus: dropdowns open on hover and keyboard focus, never snap shut on the way to them, and close with Escape. Keep that behavior.
- Modern practices only: semantic HTML, keyboard and screen-reader friendly, no layout that breaks on a phone, text that stays readable over photos, respect reduced-motion settings.
- Mobile first: check every change at phone width.

## If you are unsure
Do the smaller, reversible thing, tell Tim in plain words what you did and what you left alone, and let Rocco know on the pull request.

## Tracking (decided Dec 9, 2026, Shari call)
HubSpot is the only tracker and the cookie banner is HubSpot's (set in HubSpot). Keep `ga4Id` and `clarityId` empty in `tools/site.config.json`, so our own notice in `js/analytics.js` never shows next to HubSpot's. Contact forms are moving to HubSpot embeds that Shari sends.
