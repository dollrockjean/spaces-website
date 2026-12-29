# What changed for Tim (publishing)

## 2026-12-09
- Tim and Rocco now have the same say on publishing. Tim no longer needs Rocco to publish.
- New: the "Publish the live site" Action (`.github/workflows/publish-live.yml`). Merging a pull request into `live`, or pressing Run workflow in the Actions tab, builds the site, runs the four checks and publishes to Cloudflare Pages. If any check fails nothing is published.
- The Cloudflare publish key is stored once as a GitHub repo secret (limited to editing the Pages project only). No one needs to handle it again.
- First run tested by hand: site published, `/`, `/go/card-tim`, `/go/card-tracy`, `/go/show27-custom`, `/contact/`, `/robots.txt` all answered 200 afterwards.
- `CLAUDE.md` rewritten so Tim's Claude asks "publish now, or have Rocco look first?" and recommends (never forces) Rocco's review for behind-the-scenes changes.
- How-to for Tim's Claude: `tools/tim/TIM-CLAUDE-SETUP.txt`.
