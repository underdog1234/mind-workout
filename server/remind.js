// Sends the daily reminder. REMINDER is the text the app gives you, kept as a repository secret.
const push = require('web-push');
const raw = process.env.REMINDER;
if (!raw) { console.log('No REMINDER secret yet, so there is nothing to send.'); process.exit(0); }
const r = JSON.parse(raw);

// The workflow has one schedule per UTC hour. Send only on the one that matches the chosen local hour.
const cron = process.env.CRON; // empty for a manual test run
if (cron) {
  const utcHour = Number(cron.split(' ')[1]);
  const at = new Date();
  at.setUTCHours(utcHour, 30, 0, 0);
  const local = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: r.tz }).format(at));
  if (local !== r.hour) process.exit(0);
}

push.setVapidDetails('https://github.com/' + process.env.GITHUB_REPOSITORY, r.publicKey, r.privateKey);
push.sendNotification(r.subscription, JSON.stringify({ test: !cron }), { TTL: 6 * 3600, urgency: 'high' })
  .then(() => console.log('Reminder sent.'))
  .catch(e => {
    if (e.statusCode === 404 || e.statusCode === 410) return console.log('This reminder was turned off on the phone. Turn it on again and update the secret.');
    console.error('Could not send:', e.statusCode || e.message);
    process.exit(1);
  });
