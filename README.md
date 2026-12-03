# Key West Wedding App 🌺

Installable iPhone web app (PWA): schedule, map, photo booth, quizzes, challenges, scavenger hunt, PDF score report.

## Customize
Edit **`config.js`** — names, date, events, map pins, quiz questions, challenges, booth props.
Put your photo at **`assets/couple.jpg`** (shows on the home screen).

## Publishing
Merge to `main`. `.github/workflows/pages.yml` publishes the site to GitHub Pages
(`https://keyditty.github.io/Keywell-wedding/`). In **Settings → Pages**, set Source to **GitHub Actions** if it isn't already.

## The secret scavenger hunt
The hunt is **not** in the app files. It ships encrypted as `hunt.enc.json`. The decryption key is
only published to the live site at reveal time (**Sat Dec 12, 2026, 6:00 PM Key West = 23:00 UTC**), so no one can read the clues
before then — not even by viewing the page source.

One-time setup:
1. Repo **Settings → Secrets and variables → Actions → New repository secret** named `HUNT_KEY`, value = the key you were given.
2. At reveal time the scheduled workflow publishes the key and every phone unlocks itself (checks every 30 seconds while on the Hunt tab).
3. To reveal early or if the schedule runs late: **Actions → Publish site → Run workflow → tick "Reveal now"**.

Editing the hunt (keep the plain-text file OUT of git — `hunt.src.json` is git-ignored):
```
node tools/hunt.mjs encrypt hunt.src.json "<KEY>" > hunt.enc.json
node tools/hunt.mjs decrypt hunt.enc.json "<KEY>"      # to read it back
```
Host testing: on the locked Hunt screen tap the 🙈 five times and paste the key.

## Test locally
`python3 -m http.server 8000` then visit http://localhost:8000 (camera needs HTTPS or localhost).
