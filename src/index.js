// Server für das Spiel: prüft Läufe, führt Bestenliste und Serien. Läuft als Cloudflare Worker mit D1-Datenbank.
import * as S from '../public/sim.js';
import {wahl, zaehlt, botNr, KARTEN, FASSUNG} from '../public/karten.js';
import {LADEN} from './karten.js';
import {OPT, LK, owns} from '../public/items.js';
import {SEITE} from '../public/sprache.js';
import {cleanName} from './namen.js';

const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), {status, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra}});
class Stop extends Error { constructor(status, why) { super(why); this.status = status; this.why = why; } }

/* ---------- Datenbank: legt sich beim ersten Aufruf selbst an ---------- */
let ready = null;
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS players(id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL DEFAULT '', look TEXT NOT NULL DEFAULT '[]', days TEXT NOT NULL DEFAULT '[]', best INTEGER NOT NULL DEFAULT 0, boss INTEGER NOT NULL DEFAULT 0, bot INTEGER NOT NULL DEFAULT 0, ways INTEGER NOT NULL DEFAULT 0, wday INTEGER NOT NULL DEFAULT 0, wlist TEXT NOT NULL DEFAULT '', lasthash TEXT NOT NULL DEFAULT '', seen INTEGER NOT NULL, banned INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS runs(day INTEGER NOT NULL, player TEXT NOT NULL, t REAL NOT NULL, log TEXT NOT NULL, hidden INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL, PRIMARY KEY(day, player))`,
  `CREATE INDEX IF NOT EXISTS runs_rank ON runs(day, hidden, t)`,
  // laeufe und zahlen gibt es seit dem Umstieg auf große Karten: eine Bestenliste je Tag und Karte. runs und stats sind die alten Tage davor
  `CREATE TABLE IF NOT EXISTS laeufe(day INTEGER NOT NULL, karte TEXT NOT NULL, player TEXT NOT NULL, t REAL NOT NULL, log TEXT NOT NULL, hidden INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL, PRIMARY KEY(day, karte, player))`,
  `CREATE INDEX IF NOT EXISTS laeufe_rang ON laeufe(day, karte, hidden, t)`,
  `CREATE TABLE IF NOT EXISTS zahlen(day INTEGER NOT NULL, karte TEXT NOT NULL, tries INTEGER NOT NULL DEFAULT 0, home INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(day, karte))`,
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

/* ---------- Karten und Bestenliste im Zwischenspeicher ---------- */
// Welche Karte meint die Anfrage? Unbekannte oder heute nicht erlaubte gelten als die Karte des Tages
const karteVon = (wunsch, day) => { const k = wahl(wunsch, day); return zaehlt(k, day) ? k : wahl('', day); };
const botOf = (plan, day) => plan.BOTS[botNr(day, plan.BOTS.length)][1];
const tops = new Map();
// In der Datenbank hängt an der Karte die Fassung der Physik, damit alte Läufe nicht gegen neue antreten
const db = karte => karte + '~' + FASSUNG;
// Für die Verwaltung: aktuelle Läufe heißen dort schlicht wie die Karte, ältere „karte~1“
const lesbar = k => k.endsWith('~' + FASSUNG) ? k.slice(0, -String(FASSUNG).length - 1) : k.includes('~') ? k : k + '~1', roh = k => k.endsWith('~1') ? k.slice(0, -2) : k.includes('~') ? k : db(k);
async function top(env, day, karte) {
  const id = day + karte, c = tops.get(id); if (c && Date.now() - c.at < 5000) return c.v;
  const [a, b] = await env.DB.batch([
    env.DB.prepare('SELECT r.player id, r.t, p.name, p.look FROM laeufe r JOIN players p ON p.id=r.player WHERE r.day=? AND r.karte=? AND r.hidden=0 ORDER BY r.t, r.at LIMIT 50').bind(day, db(karte)),
    env.DB.prepare('SELECT tries, home FROM zahlen WHERE day=? AND karte=?').bind(day, db(karte))]);
  const v = {day, karte, bot: botOf(await LADEN[karte](), day), top: a.results.map(r => ({...r, look: list(r.look)})), tries: b.results[0]?.tries || 0, home: b.results[0]?.home || 0};
  if (tops.size > 60) tops.clear(); tops.set(id, {at: Date.now(), v}); return v;
}
const bump = (env, day, karte, tries, home) => env.DB.prepare('INSERT INTO zahlen(day,karte,tries,home) VALUES(?1,?2,?3,?4) ON CONFLICT(day,karte) DO UPDATE SET tries=tries+?3, home=home+?4').bind(day, db(karte), tries, home);
const count = n => Math.max(0, Math.min(60, Math.floor(+n) || 0));

/* ---------- Ein Lauf kommt an ---------- */
async function submit(env, p, body) {
  const n = now(env), day = body.day, karte = body.karte;
  if (day !== n.day && !(day === before(n.day) && n.sec < 600)) throw new Stop(409, 'tag'); // kurz nach Mitternacht zählt noch der alte Tag
  if (!KARTEN.some(k => k.id === karte) || !zaehlt(karte, day)) throw new Stop(409, 'karte');
  const plan = await LADEN[karte](); S.use(plan); const run = S.replay(body.log, true); // use und replay ohne Pause dazwischen, die Karte gilt für alle Anfragen
  if (!run || !run.end && run.t < 7.9) throw new Stop(422, 'lauf');
  // Belohnungen gibt es nur, wenn man schneller ist als der Praktikant: Serientage, umgefahrene Chefs und Leistungen. Entdeckte Orte sammelt auch ein abgebrochener Lauf
  const done = run.end === 'done', hash = await sha(day + karte + body.log), fresh = hash !== p.lasthash, sieg = done && run.t < botOf(plan, day);
  const days = [...new Set([...list(p.days), ...(sieg ? [day] : [])])].sort((a, b) => a - b).slice(-90);
  const found = new Set(p.wday === day ? p.wlist.split(',').filter(Boolean) : []); for (const w of run.ways) found.add(karte + '.' + w);
  p.days = JSON.stringify(days); p.best = Math.max(p.best, longest(days)); p.lasthash = hash; p.wday = day; p.wlist = [...found].join(',');
  if (fresh && sieg) p.boss = Math.min(999, p.boss + [...run.gone].filter(i => plan.PROP[i].k === 'boss').length);
  const old = await env.DB.prepare('SELECT t FROM laeufe WHERE day=? AND karte=? AND player=?').bind(day, db(karte), p.id).first();
  if (sieg) p.bot = 1;
  if ((sieg || old && old.t < botOf(plan, day)) && Object.keys(plan.PLACE).every(w => found.has(karte + '.' + w))) p.ways = 1;
  const tasks = [env.DB.prepare('UPDATE players SET days=?,best=?,lasthash=?,wday=?,wlist=?,boss=?,bot=?,ways=?,seen=? WHERE id=?').bind(p.days, p.best, p.lasthash, p.wday, p.wlist, p.boss, p.bot, p.ways, n.day, p.id)];
  if (done && (!old || run.t < old.t - 1e-9)) {
    // Protokolle sind für Geister einsehbar. Wer eins kopiert und als seins einreicht, fliegt hier auf. Das gilt auch für die Fahrten vom Bot
    const near = await env.DB.prepare('SELECT log FROM laeufe WHERE day=? AND karte=? AND player<>? AND t BETWEEN ? AND ? LIMIT 25').bind(day, db(karte), p.id, run.t - .2, run.t + .2).all();
    if ([...near.results.map(r => r.log), ...plan.BOTS.filter(b => Math.abs(b[1] - run.t) < .2).map(b => b[0])].some(l => l && S.alike(l, body.log) > .96)) throw new Stop(422, 'kopie');
    tasks.push(env.DB.prepare('INSERT INTO laeufe(day,karte,player,t,log,hidden,at) VALUES(?1,?2,?3,?4,?5,?6,?7) ON CONFLICT(day,karte,player) DO UPDATE SET t=?4, log=?5, at=?7').bind(day, db(karte), p.id, run.t, body.log, p.banned ? 1 : 0, Date.now()));
    tops.delete(day + karte);
  }
  tasks.push(bump(env, day, karte, count(body.tries), done && !old ? 1 : 0));
  await env.DB.batch(tasks);
  return {me: me(p), t: done ? run.t : null, ...await rank(env, day, karte, p.id)};
}
async function rank(env, day, karte, id) {
  const r = await env.DB.prepare('SELECT t FROM laeufe WHERE day=? AND karte=? AND player=?').bind(day, db(karte), id).first(); if (!r) return {rank: null};
  const n = await env.DB.prepare('SELECT COUNT(*) n FROM laeufe WHERE day=? AND karte=? AND hidden=0 AND t<?').bind(day, db(karte), r.t - 1e-9).first();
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
    const r = await env.DB.prepare('SELECT r.player id, r.karte, r.t, r.hidden, p.name, p.banned FROM laeufe r JOIN players p ON p.id=r.player WHERE r.day=? ORDER BY r.karte, r.t LIMIT 300').bind(day).all();
    const s = await env.DB.prepare('SELECT * FROM zahlen ORDER BY day DESC, karte LIMIT 40').all();
    for (const r2 of [...r.results, ...s.results]) r2.karte = lesbar(r2.karte);
    const m = await env.DB.prepare('SELECT * FROM post ORDER BY at DESC LIMIT 100').all(); return json({day, runs: r.results, stats: s.results, post: m.results}); }
  const {id, day, karte, was} = await body(req), q = {
    verstecken: ['UPDATE laeufe SET hidden=1 WHERE player=?1 AND day=?2 AND karte=?3', id, day, roh(String(karte ?? ''))], zeigen: ['UPDATE laeufe SET hidden=0 WHERE player=?1 AND day=?2 AND karte=?3', id, day, roh(String(karte ?? ''))],
    name: ["UPDATE players SET name='' WHERE id=?1", id], sperren: ['UPDATE players SET banned=1 WHERE id=?1', id], entsperren: ['UPDATE players SET banned=0 WHERE id=?1', id], erledigt: ['DELETE FROM post WHERE id=?1', id]}[was];
  if (!q) throw new Stop(400, 'unbekannt');
  await env.DB.prepare(q[0]).bind(...q.slice(1)).run(); if (was === 'sperren') await env.DB.prepare('UPDATE laeufe SET hidden=1 WHERE player=?').bind(id).run();
  tops.clear(); return json({ok: true});
}

async function body(req) {
  if (+(req.headers.get('content-length') || 0) > 70000) throw new Stop(413, 'zu groß');
  const s = await req.text(); if (s.length > 70000) throw new Stop(413, 'zu groß');
  try { const o = JSON.parse(s); if (o && typeof o === 'object' && !Array.isArray(o)) return o; } catch {} throw new Stop(400, 'kein JSON');
}
async function calm(env, name, key) { const l = env[name]; if (l && !(await l.limit({key})).success) throw new Stop(429, 'zu schnell'); }

// Englische Fassung: dieselbe Seite, nur mit ausgetauschten Texten. Alles Weitere übersetzt das Spiel selbst (public/sprache.js)
async function englisch(req, env) {
  const url = new URL(req.url); if (url.pathname !== '/en') return Response.redirect(url.origin + '/en' + url.search, 301);
  const r = await env.ASSETS.fetch(new Request(url.origin + '/', {headers: {accept: 'text/html'}})); if (!r.ok) return r;
  let s = await r.text(); for (const [de, en] of SEITE) s = s.replaceAll(de, en);
  const h = new Headers(r.headers); for (const k of ['etag', 'content-length', 'last-modified']) h.delete(k); h.set('content-type', 'text/html; charset=utf-8'); h.set('content-language', 'en'); h.set('cache-control', 'public, max-age=0, must-revalidate');
  return new Response(req.method === 'HEAD' ? null : s, {headers: h});
}

async function api(req, env) {
  const url = new URL(req.url), path = req.method + ' ' + url.pathname.slice(4), ip = req.headers.get('cf-connecting-ip') || 'lokal';
  await setup(env);
  if (url.pathname.startsWith('/api/admin')) { await calm(env, 'NEW', 'admin' + ip); return admin(req, env, url); }
  const karte = day => karteVon(url.searchParams.get('karte') || '', day);
  if (path === 'GET /day') { const n = now(env), k = karte(n.day), p = await who(req, env); return json({left: n.left, ...await top(env, n.day, k), me: p ? me(p) : null, ...(p ? await rank(env, n.day, k, p.id) : {})}); }
  if (path === 'GET /yesterday') { const day = before(now(env).day); return json(await top(env, day, karte(day))); }
  if (path === 'GET /log') { const day = now(env).day;
    const r = await env.DB.prepare('SELECT log,t FROM laeufe WHERE day=? AND karte=? AND player=? AND hidden=0').bind(day, db(karte(day)), url.searchParams.get('id') || '').first(); if (!r?.log) throw new Stop(404, 'weg'); return json(r); }
  if (path === 'POST /tries') { await calm(env, 'NEW', 'tries' + ip); const b = await body(req), day = now(env).day; await bump(env, day, karteVon(b.karte || '', day), count(b.n), 0).run(); return json({ok: true}); }
  if (path === 'POST /kontakt') { await calm(env, 'POST', ip); await contact(env, await body(req)); return json({ok: true}); }
  if (path === 'POST /player') { await calm(env, 'NEW', ip); const b = await body(req), code = random(16), id = random(10), look = JSON.stringify(cleanLook(b.look, {max: 0, boss: 0, bot: 0, ways: 0})), name = cleanName(b.name);
    await env.DB.prepare('INSERT INTO players(id,code,name,look,seen) VALUES(?,?,?,?,?)').bind(id, await sha(code), name, look, now(env).day).run(); return json({code: code.match(/.{4}/g).join('-'), id, name}); }
  const p = await who(req, env); if (!p) throw new Stop(401, 'code'); await calm(env, 'PLAY', p.id);
  if (path === 'POST /run') return json(await submit(env, p, await body(req)));
  if (path === 'POST /me') { const b = await body(req); p.name = cleanName(b.name); p.look = JSON.stringify(cleanLook(b.look, progress(p)));
    await env.DB.prepare('UPDATE players SET name=?,look=? WHERE id=?').bind(p.name, p.look, p.id).run(); tops.clear(); return json({me: me(p)}); }
  if (path === 'DELETE /me') { await env.DB.batch([env.DB.prepare('UPDATE zahlen SET home=MAX(0,home-1) WHERE day=?1 AND karte IN(SELECT karte FROM laeufe WHERE day=?1 AND player=?2)').bind(now(env).day, p.id), env.DB.prepare('DELETE FROM laeufe WHERE player=?').bind(p.id), env.DB.prepare('DELETE FROM runs WHERE player=?').bind(p.id), env.DB.prepare('DELETE FROM players WHERE id=?').bind(p.id)]); tops.clear(); return json({ok: true}); }
  throw new Stop(404, 'gibt es nicht');
}

export default {
  async fetch(req, env) {
    const weg = new URL(req.url).pathname;
    if (/^\/en(\/|$)/.test(weg)) return englisch(req, env);
    if (!weg.startsWith('/api/')) return env.ASSETS.fetch(req);
    try { return await api(req, env); }
    catch (e) { if (e instanceof Stop) return json({why: e.why}, e.status); console.error(e?.stack || e); return json({why: 'fehler'}, 500); }
  },
  // Nachts aufräumen: Protokolle nach 14 Tagen, Nachrichten nach 180 Tagen, Zeiten und verwaiste Spieler nach gut einem Jahr
  async scheduled(_, env) {
    await setup(env); const back = n => { let d = now(env).day; while (n-- > 0) d = before(d); return d; };
    await env.DB.batch([env.DB.prepare("UPDATE laeufe SET log='' WHERE day<? AND log<>''").bind(back(14)), env.DB.prepare('DELETE FROM laeufe WHERE day<?').bind(back(400)), env.DB.prepare("UPDATE runs SET log='' WHERE day<? AND log<>''").bind(back(14)), env.DB.prepare('DELETE FROM runs WHERE day<?').bind(back(400)), env.DB.prepare('DELETE FROM players WHERE seen<?').bind(back(400)), env.DB.prepare('DELETE FROM post WHERE at<?').bind(Date.now() - 180 * 864e5)]);
  },
};
