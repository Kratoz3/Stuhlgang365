// Server für das Spiel: prüft Läufe, führt Bestenliste und Serien. Läuft als Cloudflare Worker mit D1-Datenbank.
import {courseOf, replay, alike, ids} from '../public/sim.js';
import {CHEFS} from '../public/maps.js';
import {OPT, LK, owns} from '../public/items.js';
import {cleanName} from './namen.js';

const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), {status, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra}});
class Stop extends Error { constructor(status, why) { super(why); this.status = status; this.why = why; } }

/* ---------- Datenbank: legt sich beim ersten Aufruf selbst an ---------- */
let ready = null;
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS players(id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL DEFAULT '', look TEXT NOT NULL DEFAULT '[]', days TEXT NOT NULL DEFAULT '[]', best INTEGER NOT NULL DEFAULT 0, boss INTEGER NOT NULL DEFAULT 0, bot INTEGER NOT NULL DEFAULT 0, ways INTEGER NOT NULL DEFAULT 0, wday INTEGER NOT NULL DEFAULT 0, wlist TEXT NOT NULL DEFAULT '', lasthash TEXT NOT NULL DEFAULT '', seen INTEGER NOT NULL, banned INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS runs(day INTEGER NOT NULL, player TEXT NOT NULL, t REAL NOT NULL, log TEXT NOT NULL, hidden INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL, PRIMARY KEY(day, player))`,
  `CREATE INDEX IF NOT EXISTS runs_rank ON runs(day, hidden, t)`,
  `CREATE TABLE IF NOT EXISTS post(id TEXT PRIMARY KEY, at INTEGER NOT NULL, name TEXT NOT NULL DEFAULT '', mail TEXT NOT NULL, text TEXT NOT NULL, sent INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS stats(day INTEGER PRIMARY KEY, tries INTEGER NOT NULL DEFAULT 0, home INTEGER NOT NULL DEFAULT 0)`,
];
const setup = env => ready ||= env.DB.batch(SCHEMA.map(q => env.DB.prepare(q))).catch(e => { ready = null; throw e; });

/* ---------- Zeit: Es zählt immer die Uhr des Servers, Tageswechsel um Mitternacht in Berlin ---------- */
const clock = new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'});
function now(env) {
  const ms = Date.now() + (env.TEST_SHIFT ? +env.TEST_SHIFT * 864e5 : 0);
  const p = Object.fromEntries(clock.formatToParts(new Date(ms)).map(x => [x.type, +x.value]));
  const sec = p.hour * 3600 + p.minute * 60 + p.second;
  return {day: p.year * 1e4 + p.month * 100 + p.day, sec, left: 86400 - sec};
}
const before = n => { const d = new Date(Date.UTC(n / 1e4 | 0, (n / 100 | 0) % 100 - 1, n % 100 - 1)); return d.getUTCFullYear() * 1e4 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
const longest = days => { const S = new Set(days); let m = 0; for (const d of days) { let n = 0, x = d; while (S.has(x)) { n++; x = before(x); } m = Math.max(m, n); } return m; };

/* ---------- Spieler: kein Konto, nur ein geheimer Code. Gespeichert wird davon bloß der Fingerabdruck ---------- */
const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const random = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => ABC[b & 31]).join('');
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const plain = s => String(s || '').toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
async function who(req, env) {
  const c = plain((req.headers.get('authorization') || '').replace(/^Bearer /i, ''));
  if (c.length !== 16) return null;
  return env.DB.prepare('SELECT * FROM players WHERE code=?').bind(await sha(c)).first();
}
const list = s => { try { const v = JSON.parse(s); return Array.isArray(v) ? v : []; } catch { return []; } };
const progress = p => ({max: p.best, boss: p.boss, bot: p.bot, ways: p.ways});
const me = p => ({id: p.id, name: p.name, look: list(p.look), days: list(p.days), ...progress(p)});
// Nur Teile annehmen, die es gibt und die dieser Spieler freigeschaltet hat
const cleanLook = (look, prog) => LK.map((k, i) => { const n = Array.isArray(look) ? look[i] : 0; return Number.isInteger(n) && n >= 0 && n < OPT[k].length && owns(prog, k, n) ? n : 0; });

/* ---------- Strecken und Bestenliste im Zwischenspeicher ---------- */
const courses = new Map();
const course = day => { if (!courses.has(day)) { if (courses.size > 3) courses.clear(); courses.set(day, courseOf(day)); } return courses.get(day); };
const tops = new Map();
async function top(env, day) {
  const c = tops.get(day); if (c && Date.now() - c.at < 5000) return c.v;
  const [a, b] = await env.DB.batch([
    env.DB.prepare('SELECT r.player id, r.t, p.name, p.look FROM runs r JOIN players p ON p.id=r.player WHERE r.day=? AND r.hidden=0 ORDER BY r.t, r.at LIMIT 50').bind(day),
    env.DB.prepare('SELECT tries, home FROM stats WHERE day=?').bind(day)]);
  const v = {day, bot: course(day).botT, top: a.results.map(r => ({...r, look: list(r.look)})), tries: b.results[0]?.tries || 0, home: b.results[0]?.home || 0};
  if (tops.size > 4) tops.clear(); tops.set(day, {at: Date.now(), v}); return v;
}
const bump = (env, day, tries, home) => env.DB.prepare('INSERT INTO stats(day,tries,home) VALUES(?1,?2,?3) ON CONFLICT(day) DO UPDATE SET tries=tries+?2, home=home+?3').bind(day, tries, home);
const count = n => Math.max(0, Math.min(60, Math.floor(+n) || 0));

/* ---------- Ein Lauf kommt an ---------- */
async function submit(env, p, body) {
  const n = now(env), day = body.day;
  if (day !== n.day && !(day === before(n.day) && n.sec < 600)) throw new Stop(409, 'tag'); // kurz nach Mitternacht zählt noch der alte Tag
  const run = replay(body.log, course(day).c, true);
  if (!run) throw new Stop(422, 'lauf');
  const done = run.end === 'done', hash = await sha(day + body.log), fresh = hash !== p.lasthash;
  const days = [...new Set([...list(p.days), day])].sort((a, b) => a - b).slice(-90);
  const found = new Set(p.wday === day ? p.wlist.split(',').filter(Boolean) : []); for (const w of run.ways) found.add(w);
  p.days = JSON.stringify(days); p.best = Math.max(p.best, longest(days)); p.lasthash = hash; p.wday = day; p.wlist = [...found].join(',');
  if (fresh && !done && CHEFS.includes(run.hit?.k)) p.boss = Math.min(999, p.boss + 1);
  if (done && run.t < course(day).botT) p.bot = 1;
  if (found.size >= ids.length) p.ways = 1;
  const tasks = [env.DB.prepare('UPDATE players SET days=?,best=?,lasthash=?,wday=?,wlist=?,boss=?,bot=?,ways=?,seen=? WHERE id=?').bind(p.days, p.best, p.lasthash, p.wday, p.wlist, p.boss, p.bot, p.ways, n.day, p.id)];
  const old = await env.DB.prepare('SELECT t FROM runs WHERE day=? AND player=?').bind(day, p.id).first();
  if (done && (!old || run.t < old.t - 1e-9)) {
    // Protokolle sind für Geister einsehbar. Wer eins kopiert und als seins einreicht, fliegt hier auf.
    const near = await env.DB.prepare('SELECT log FROM runs WHERE day=? AND player<>? AND t BETWEEN ? AND ? LIMIT 25').bind(day, p.id, run.t - .2, run.t + .2).all();
    if (near.results.some(r => r.log && alike(r.log, body.log) > .96)) throw new Stop(422, 'kopie');
    tasks.push(env.DB.prepare('INSERT INTO runs(day,player,t,log,hidden,at) VALUES(?1,?2,?3,?4,?5,?6) ON CONFLICT(day,player) DO UPDATE SET t=?3, log=?4, at=?6').bind(day, p.id, run.t, body.log, p.banned ? 1 : 0, Date.now()));
    tops.delete(day);
  }
  tasks.push(bump(env, day, count(body.tries), done && !old ? 1 : 0));
  await env.DB.batch(tasks);
  return {me: me(p), t: done ? run.t : null, ...await rank(env, day, p.id)};
}
async function rank(env, day, id) {
  const r = await env.DB.prepare('SELECT t FROM runs WHERE day=? AND player=?').bind(day, id).first(); if (!r) return {rank: null};
  const n = await env.DB.prepare('SELECT COUNT(*) n FROM runs WHERE day=? AND hidden=0 AND t<?').bind(day, r.t - 1e-9).first();
  return {rank: n.n + 1, mine: r.t};
}

/* ---------- Kontaktformular: landet in der Verwaltung und, sobald MAIL eingerichtet ist, auch im Postfach ---------- */
const line = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n);
async function contact(env, b) {
  const m = {id: random(12), at: Date.now(), name: line(b.name, 80), mail: line(b.mail, 120), text: String(b.text ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, 3000)};
  if (b.web) return; // unsichtbares Feld: das füllen nur Programme aus
  if (!/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/.test(m.mail) || m.text.length < 5) throw new Stop(422, 'angaben');
  const n = await env.DB.prepare('SELECT COUNT(*) n FROM post WHERE at>?').bind(m.at - 36e5).first(); if (n.n >= 60) throw new Stop(429, 'zu viele');
  await env.DB.prepare('INSERT INTO post(id,at,name,mail,text) VALUES(?,?,?,?,?)').bind(m.id, m.at, m.name, m.mail, m.text).run();
  if (!env.MAIL || !env.MAIL_FROM || !env.MAIL_TO) return;
  try { await env.MAIL.send({to: env.MAIL_TO, from: env.MAIL_FROM, replyTo: m.mail, subject: 'Kontaktformular Stuhlgang 365', text: `Von: ${m.name || 'ohne Namen'} <${m.mail}>\n\n${m.text}\n`}); await env.DB.prepare('UPDATE post SET sent=1 WHERE id=?').bind(m.id).run(); }
  catch (e) { console.error('Weiterleitung fehlgeschlagen', e?.code || '', e?.message || e); } // die Nachricht steht trotzdem in der Verwaltung
}

/* ---------- Verwaltung: nur mit dem Schlüssel ADMIN_KEY ---------- */
async function admin(req, env, url) {
  const key = env.ADMIN_KEY || ''; if (key.length < 12 || key.startsWith('bitte-')) throw new Stop(403, 'kein Schlüssel eingerichtet');
  if (await sha(req.headers.get('x-admin') || '') !== await sha(key)) throw new Stop(403, 'falscher Schlüssel');
  if (req.method === 'GET') { const day = +url.searchParams.get('day') || now(env).day;
    const r = await env.DB.prepare('SELECT r.player id, r.t, r.hidden, p.name, p.banned FROM runs r JOIN players p ON p.id=r.player WHERE r.day=? ORDER BY r.t LIMIT 200').bind(day).all();
    const s = await env.DB.prepare('SELECT * FROM stats ORDER BY day DESC LIMIT 14').all(); 
    const m = await env.DB.prepare('SELECT * FROM post ORDER BY at DESC LIMIT 100').all(); return json({day, runs: r.results, stats: s.results, post: m.results}); }
  const {id, day, was} = await body(req), q = {
    verstecken: ['UPDATE runs SET hidden=1 WHERE player=?1 AND day=?2', id, day], zeigen: ['UPDATE runs SET hidden=0 WHERE player=?1 AND day=?2', id, day],
    name: ["UPDATE players SET name='' WHERE id=?1", id], sperren: ['UPDATE players SET banned=1 WHERE id=?1', id], entsperren: ['UPDATE players SET banned=0 WHERE id=?1', id], erledigt: ['DELETE FROM post WHERE id=?1', id]}[was];
  if (!q) throw new Stop(400, 'unbekannt');
  await env.DB.prepare(q[0]).bind(...q.slice(1)).run(); if (was === 'sperren') await env.DB.prepare('UPDATE runs SET hidden=1 WHERE player=?').bind(id).run();
  tops.clear(); return json({ok: true});
}

async function body(req) {
  if (+(req.headers.get('content-length') || 0) > 70000) throw new Stop(413, 'zu groß');
  const s = await req.text(); if (s.length > 70000) throw new Stop(413, 'zu groß');
  try { const o = JSON.parse(s); if (o && typeof o === 'object' && !Array.isArray(o)) return o; } catch {} throw new Stop(400, 'kein JSON');
}
async function calm(env, name, key) { const l = env[name]; if (l && !(await l.limit({key})).success) throw new Stop(429, 'zu schnell'); }

async function api(req, env) {
  const url = new URL(req.url), path = req.method + ' ' + url.pathname.slice(4), ip = req.headers.get('cf-connecting-ip') || 'lokal';
  await setup(env);
  if (url.pathname.startsWith('/api/admin')) { await calm(env, 'NEW', 'admin' + ip); return admin(req, env, url); }
  if (path === 'GET /day') { const n = now(env), p = await who(req, env); return json({left: n.left, ...await top(env, n.day), me: p ? me(p) : null, ...(p ? await rank(env, n.day, p.id) : {})}); }
  if (path === 'GET /yesterday') { return json(await top(env, before(now(env).day))); }
  if (path === 'GET /log') { const today = now(env).day, day = +url.searchParams.get('day') === before(today) ? before(today) : today; // heute oder, fürs Reel, gestern
    const r = await env.DB.prepare('SELECT log,t FROM runs WHERE day=? AND player=? AND hidden=0').bind(day, url.searchParams.get('id') || '').first(); if (!r?.log) throw new Stop(404, 'weg'); return json(r); }
  if (path === 'POST /tries') { await calm(env, 'NEW', 'tries' + ip); const b = await body(req); await bump(env, now(env).day, count(b.n), 0).run(); return json({ok: true}); }
  if (path === 'POST /kontakt') { await calm(env, 'POST', ip); await contact(env, await body(req)); return json({ok: true}); }
  if (path === 'POST /player') { await calm(env, 'NEW', ip); const b = await body(req), code = random(16), id = random(10), look = JSON.stringify(cleanLook(b.look, {max: 0, boss: 0, bot: 0, ways: 0})), name = cleanName(b.name);
    await env.DB.prepare('INSERT INTO players(id,code,name,look,seen) VALUES(?,?,?,?,?)').bind(id, await sha(code), name, look, now(env).day).run(); return json({code: code.match(/.{4}/g).join('-'), id, name}); }
  const p = await who(req, env); if (!p) throw new Stop(401, 'code'); await calm(env, 'PLAY', p.id);
  if (path === 'POST /run') return json(await submit(env, p, await body(req)));
  if (path === 'POST /me') { const b = await body(req); p.name = cleanName(b.name); p.look = JSON.stringify(cleanLook(b.look, progress(p)));
    await env.DB.prepare('UPDATE players SET name=?,look=? WHERE id=?').bind(p.name, p.look, p.id).run(); tops.clear(); return json({me: me(p)}); }
  if (path === 'DELETE /me') { await env.DB.batch([env.DB.prepare('UPDATE stats SET home=MAX(0,home-1) WHERE day=?1 AND EXISTS(SELECT 1 FROM runs WHERE day=?1 AND player=?2)').bind(now(env).day, p.id), env.DB.prepare('DELETE FROM runs WHERE player=?').bind(p.id), env.DB.prepare('DELETE FROM players WHERE id=?').bind(p.id)]); tops.clear(); return json({ok: true}); }
  throw new Stop(404, 'gibt es nicht');
}

export default {
  async fetch(req, env) {
    if (!new URL(req.url).pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try { return await api(req, env); }
    catch (e) { if (e instanceof Stop) return json({why: e.why}, e.status); console.error(e?.stack || e); return json({why: 'fehler'}, 500); }
  },
  // Nachts aufräumen: Protokolle nach 14 Tagen, Nachrichten nach 180 Tagen, Zeiten und verwaiste Spieler nach gut einem Jahr
  async scheduled(_, env) {
    await setup(env); const back = n => { let d = now(env).day; while (n-- > 0) d = before(d); return d; };
    await env.DB.batch([env.DB.prepare("UPDATE runs SET log='' WHERE day<? AND log<>''").bind(back(14)), env.DB.prepare('DELETE FROM runs WHERE day<?').bind(back(400)), env.DB.prepare('DELETE FROM players WHERE seen<?').bind(back(400)), env.DB.prepare('DELETE FROM post WHERE at<?').bind(Date.now() - 180 * 864e5)]);
  },
};
