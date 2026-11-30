# Visitor statistics: one-time setup (Spaces Google account)

The site already contains the code (js/analytics.js). It stays completely off until two ids are added and the site runs on the real domain.

## What you get
- **Google Analytics 4**: where visitors come from, which pages, how long they stay, phone taps, email taps, contact-form sends (as a "generate_lead" goal), video plays.
- **Microsoft Clarity** (free): heatmaps, where people click, how far they scroll, short recordings, rage clicks. Typing in the contact form is hidden.
- Both load only after a visitor presses Accept on the small notice. No thanks loads nothing. "Cookie choices" in the footer changes it later. Team members (anyone with the editor on) are never counted.

## Steps (about 15 minutes, signed in as the Spaces Google account, never a personal one)
1. analytics.google.com: Create account "Spaces Designer Homes" > property "Spaces website" (time zone Eastern, USD) > Web data stream for https://spacesdesignerhomes.com. Copy the **Measurement ID** (starts with G-).
2. In that stream open **Enhanced measurement** (gear) and turn OFF "Page changes based on browser history events". The site sends its own page views, and leaving this on counts every page twice.
3. Admin > Events: mark **generate_lead** as a key event. Admin > Data collection: set data retention to 14 months.
4. Admin > Property access: add Rocco as Administrator, so nothing breaks if one person leaves.
5. clarity.microsoft.com: sign in with the same Google account > New project, site address https://spacesdesignerhomes.com. Copy the **Project ID** (the code after /tag/ in the install snippet, about 10 letters and numbers). Settings > Setup > link it to the Google Analytics property. Settings > Masking: Balanced or Strict.
6. search.google.com/search-console: add the domain and verify (the DNS record already exists on the old site; keep it). This shows what people typed into Google.
7. In `tools/site.config.json` put the two ids in `ga4Id` and `clarityId`, run `node tools/build.mjs`, push.
8. Test on the live site in a private window: the notice appears, press Accept, then GA4 > Reports > Realtime shows you. Press No thanks in another private window: nothing should appear. Clarity takes up to two hours to show its first data.

## Links with tags
When Spaces posts the site link somewhere, add `?utm_source=facebook&utm_medium=social` (or instagram, google-business-profile, email-signature). Analytics then shows the source by name, and the contact form passes it to the Sheet in "Came from".

## If the current site's Tag Manager already has a Google Analytics property
Ask VanDenBerg for its Measurement ID and use that one in step 7 instead of making a new property, so the history carries over. Ask for access before they close anything.

## Test
`node tools/test-analytics.mjs` checks the rules (nothing before Accept, nothing on the preview or localhost, nothing for the team).
