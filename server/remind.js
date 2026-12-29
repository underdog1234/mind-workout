// Sends the daily reminder. REMINDER is the text the app gives you, kept as a repository secret.
// GitHub often starts scheduled jobs hours late, so this does not rely on any one run: the job runs
// often, and the first run at or after the chosen time sends that day's reminder.
//   node server/remind.js due    says whether a reminder is due, and for which day
//   node server/remind.js send   sends it
const fs = require('fs');
const raw = process.env.REMINDER;
if (!raw) { console.log('No REMINDER secret yet, so there is nothing to send.'); process.exit(0); }
const r = JSON.parse(raw);
const test = process.env.TEST === 'true'; // a run started by hand
const LATEST = 4; // hours after the chosen time when it is too late to bother

if (process.argv[2] === 'due') {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23', timeZone: r.tz })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  const late = Number(p.hour) - r.hour;
  const due = test || (late >= 0 && late < LATEST);
  console.log(due ? 'A reminder is due, unless today’s has already gone.' : 'Not time yet.');
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `due=${due}\nday=${p.year}-${p.month}-${p.day}\n`);
  process.exit(0);
}

const push = require('web-push');
push.setVapidDetails('https://github.com/' + process.env.GITHUB_REPOSITORY, r.publicKey, r.privateKey);
push.sendNotification(r.subscription, JSON.stringify({ test }), { TTL: 6 * 3600, urgency: 'high' })
  .then(() => console.log('Reminder sent.'))
  .catch(e => {
    if (e.statusCode === 404 || e.statusCode === 410) return console.log('This reminder was turned off on the phone. Turn it on again and update the secret.');
    console.error('Could not send:', e.statusCode || e.message);
    process.exit(1);
  });
