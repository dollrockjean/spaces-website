# Contact form to a private Google Sheet

Not switched on yet. Until it is, the website form tells visitors to call or email instead, and sends nothing.

## What it does
- Every message becomes one new row in a private Google Sheet owned by the Spaces account.
- Tracy and Tim get an email for each message. Pressing Reply answers the visitor directly.
- The script can only add rows. It has no way to read the sheet back, so nobody can pull client messages out through the website.

## Spam and junk protection
- A hidden trap field that people never see. Bots fill it in and their message is quietly dropped.
- The form must be on screen at least 3 seconds before it can be sent (bots are instant).
- One message per minute from the same browser, and the script also caps messages per hour and per email address.
- Everything typed is cleaned: invisible characters and < > removed, length limits, email checked, and anything that could run as a spreadsheet formula is turned into plain text.

## One-time setup (about 10 minutes, signed in as the Spaces Google account)
1. Make a Google Sheet called **Spaces Website Messages**. Do not share it with anyone outside Spaces.
2. Extensions → Apps Script. Paste `Code.gs` in, replacing what is there. Save.
3. Project Settings (gear) → Script Properties → add `ALERT_EMAILS` with Tracy's and Tim's addresses, separated by a comma.
4. Deploy → New deployment → Web app. Execute as: **Me**. Who has access: **Anyone**. Allow access when asked.
   ("Anyone" only means anyone can send a message to it. It still can only add rows.)
5. Copy the web app address. Put it in `formEndpoint` in `tools/site.config.json`, run `node tools/build.mjs`, and push. (The page's security rules pick up the address by themselves.)
6. Send a test message from the live site. Check the new row and the email. Also send one with the phone off wifi for a moment, then back on, to see the "could not send" message and the ready-made email appear instead of a false thank-you.
7. If the Sheet was made from an older version of this script, delete its Messages tab first; the script rebuilds it with the new columns (Heard about us, Came from, First page, Pages viewed).

## How it is tested without Google
`node tools/test-form.mjs` runs the page's real form code against this real script on a pretend Sheet and mailer: 40 checks (happy path, spam, flood, formulas, links, network down, double click, lost answer, mail failure). Run it after any change to `js/site.js` or `Code.gs`. It cannot prove the live Google deployment, so step 6 above is still required.

## What a visitor sees when something goes wrong
- Network or script down: the form says it could not send, keeps everything typed, shows the phone number and an email link already filled in with their message. Nothing is ever reported as sent unless the Sheet confirmed it.
- One failed try is retried once automatically.
- If only the alert email fails (Google's daily mail limit), the message is still saved and the visitor still sees thanks. Look at Apps Script > Executions for "Alert email failed".

## Keep it private
- Share the Sheet only with the Spaces people who answer leads.
- If someone leaves, remove them from the Sheet's sharing list.
