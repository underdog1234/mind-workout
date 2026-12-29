# Mind Workout

Brain games that work offline, with no ads and no accounts: 27 games in six skills, a four-game daily workout, a score graph per game, a day streak, a monthly check-up and a weekly twist. Scores stay on your phone.

The files at the top level are the built app; edit the ones in `src/` (`app.js` for the core, `games/` for the games).

Build: `cd src && npm install && python3 build.py && node icons.js` (icons need Playwright).

Word list: SCOWL via `wordlist-english`, filtered with `naughty-words`. Fonts: Dela Gothic One and Work Sans (SIL Open Font Licence).

Daily reminder: the app makes a code on the More screen. Save it as the repository secret `REMINDER`; `.github/workflows/remind.yml` then sends a web push at the first run after the chosen time (GitHub can start scheduled jobs hours late, so the job runs often). To test, run the "Daily reminder" workflow by hand. GitHub pauses schedules after 60 days without changes to a public repository.
