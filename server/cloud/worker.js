// Daily reminders for Mind Workout, on Cloudflare's free plan.
// Phones sign up from the app; every 15 minutes this sends the ones that are due.
// It stores only what that needs: the phone's push address, the chosen hour, the time zone,
// the last day played and the last day reminded. There are no names, accounts or scores,
// and no secrets to set up: the signing key is made here the first time it is needed.
import { DurableObject } from 'cloudflare:workers';

const APP = 'https://underdog1234.github.io';
const LATEST = 4;        // hours after the chosen time when it is too late to bother
const PER_RUN = 40;      // the free plan allows 50 outgoing requests a run; the rest go next time
const MOST = 500;        // sign-ups kept
const PUSH_HOSTS = ['fcm.googleapis.com', '.push.services.mozilla.com', '.notify.windows.com', 'web.push.apple.com', '.push.apple.com'];

const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const text = s => new TextEncoder().encode(s);

// only real push services, so the server cannot be made to call anything else
function allowed(endpoint, env) {
  let u; try { u = new URL(endpoint); } catch { return false; }
  if (env.TEST_PUSH_ORIGIN && u.origin === env.TEST_PUSH_ORIGIN) return true;
  return u.protocol === 'https:' && endpoint.length < 1000 && PUSH_HOSTS.some(h => h.startsWith('.') ? u.hostname.endsWith(h) : u.hostname === h);
}

// the date and hour where the player is
export function local(tz, now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23', timeZone: tz })
    .formatToParts(now).map(x => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}
export function isDue(s, now) {
  const { day, hour } = local(s.tz, now), late = hour - s.hour;
  return late >= 0 && late < LATEST && s.sent !== day && s.played !== day ? day : null;
}

export class Reminders extends DurableObject {
  async vapid() {
    let v = await this.ctx.storage.get('vapid');
    if (!v) {
      const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
      v = { publicKey: b64(await crypto.subtle.exportKey('raw', k.publicKey)), jwk: await crypto.subtle.exportKey('jwk', k.privateKey) };
      await this.ctx.storage.put('vapid', v);
    }
    return v;
  }
  async id(endpoint) { return 's:' + b64(await crypto.subtle.digest('SHA-256', text(endpoint))); }

  // A push with no contents: the app's service worker writes the message itself.
  async push(endpoint) {
    const v = await this.vapid();
    const key = await crypto.subtle.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
    const part = o => b64(text(JSON.stringify(o)));
    const body = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: APP + '/mind-workout/' })}`;
    const sig = b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, text(body)));
    const res = await fetch(endpoint, { method: 'POST', headers: { TTL: String(6 * 3600), Urgency: 'high', Authorization: `vapid t=${body}.${sig}, k=${v.publicKey}` } });
    return res.status;
  }

  async subscribe({ endpoint, hour, tz, played }) {
    const id = await this.id(endpoint), old = await this.ctx.storage.get(id);
    if (!old && (await this.ctx.storage.list({ prefix: 's:' })).size >= MOST) return false;
    // a new time later the same day should still ring today
    const sent = old && old.hour === hour ? old.sent : undefined;
    await this.ctx.storage.put(id, { endpoint, hour, tz, played: played || old?.played, sent });
    return true;
  }
  async unsubscribe(endpoint) { await this.ctx.storage.delete(await this.id(endpoint)); }
  async played(endpoint, day) {
    const id = await this.id(endpoint), s = await this.ctx.storage.get(id);
    if (s) await this.ctx.storage.put(id, { ...s, played: day });
  }
  // "Send a test now" from the app: only to a phone that has signed up, and not over and over
  async test(endpoint) {
    const id = await this.id(endpoint), s = await this.ctx.storage.get(id);
    if (!s) return 404;
    if (Date.now() - (s.tested || 0) < 30000) return 429;
    await this.ctx.storage.put(id, { ...s, tested: Date.now() });
    return this.push(endpoint);
  }
  async tick(now = Date.now()) {
    let sent = 0, tried = 0;
    for (const [id, s] of await this.ctx.storage.list({ prefix: 's:' })) {
      const day = isDue(s, new Date(now));
      if (!day) continue;
      if (++tried > PER_RUN) break;
      let status = 0;
      try { status = await this.push(s.endpoint); } catch (e) { console.log('could not reach a push service', e.message); }
      if (status === 404 || status === 410) await this.ctx.storage.delete(id); // turned off on the phone
      else if (status >= 200 && status < 300) { sent++; await this.ctx.storage.put(id, { ...s, sent: day }); }
      else console.log('push refused', status);
    }
    return sent;
  }
}

const store = env => env.REMINDERS.get(env.REMINDERS.idFromName('all'));
const isDay = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d);

export default {
  async fetch(request, env) {
    const origin = env.APP_ORIGIN || APP;
    const headers = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST', Vary: 'Origin' };
    const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json' } });
    const { pathname } = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { headers });
    if (request.method === 'GET' && pathname === '/') return reply({ ok: true, service: 'Mind Workout reminders' });
    if (request.method === 'GET' && pathname === '/key') return reply({ publicKey: (await store(env).vapid()).publicKey });
    if (request.method !== 'POST') return reply({ error: 'not found' }, 404);
    if (request.headers.get('Origin') !== origin) return reply({ error: 'not allowed' }, 403);
    let d; try { d = JSON.parse((await request.text()).slice(0, 3000)); } catch { d = null; }
    if (!d || !allowed(d.endpoint, env)) return reply({ error: 'bad request' }, 400);
    if (pathname === '/subscribe') {
      try { local(d.tz); } catch { return reply({ error: 'bad time zone' }, 400); }
      if (!Number.isInteger(d.hour) || d.hour < 0 || d.hour > 23 || typeof d.tz !== 'string') return reply({ error: 'bad request' }, 400);
      return (await store(env).subscribe({ endpoint: d.endpoint, hour: d.hour, tz: d.tz, played: isDay(d.played) ? d.played : undefined })) ? reply({ ok: true }) : reply({ error: 'full' }, 503);
    }
    if (pathname === '/unsubscribe') { await store(env).unsubscribe(d.endpoint); return reply({ ok: true }); }
    if (pathname === '/played' && isDay(d.day)) { await store(env).played(d.endpoint, d.day); return reply({ ok: true }); }
    if (pathname === '/test') { const s = await store(env).test(d.endpoint); return reply({ ok: s >= 200 && s < 300, status: s }, s >= 200 && s < 300 ? 200 : 502); }
    return reply({ error: 'not found' }, 404);
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(store(env).tick());
  }
};
