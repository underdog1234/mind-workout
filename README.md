# Mind Workout

Brain games that work offline, with no ads and no accounts: 27 games in six skills, a four-game daily workout, a score graph per game, a day streak, a monthly check-up and a weekly twist. Scores stay on your phone.

The files at the top level are the built app; edit the ones in `src/` (`app.js` for the core, `games/` for the games).

Build: `cd src && npm install && python3 build.py && node icons.js` (icons need Playwright).

Word list: SCOWL via `wordlist-english`, filtered with `naughty-words`. Fonts: Dela Gothic One and Work Sans (SIL Open Font Licence).

Daily reminder: players turn it on in the app’s More screen. `server/cloud/worker.js` runs on Cloudflare’s free plan (config in `wrangler.toml`, deployed by Cloudflare on every push to main), stores each phone’s push address, chosen hour, time zone and last day played, and sends the reminders every 15 minutes. It needs no secrets.
