// A second copy of the player's own game, kept with this page for the signed-in player only. The phone stays first; this copy is for when the phone forgets.
// A copy is written only when this device already knows the one that is there. So an empty or older game can never replace a newer one.
import * as state from './state.js';
const META = 'suki.fishmarket.cloud', wait = ms => new Promise(r => setTimeout(r, ms));
let ref = null, prev = null, known = false, timer = 0, flying = null, ask = null, memo = {}, last = 0;
export const cloud = { on: false, done: false, ready: null };
const meta = () => { try { return JSON.parse(localStorage.getItem(META)) || memo; } catch { return memo; } }, note = m => { memo = m; try { localStorage.setItem(META, JSON.stringify(m)); } catch {} };
const sum = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h + ':' + s.length; };
const mine = () => { const { trial, own, test, ...g } = state.S; if (trial) g.pk = own ?? null; return JSON.stringify(g); }; // the test palengke is never kept
const played = g => !!(g && (g.started || g.pk && (g.pk.day > 1 || g.pk.xp > 0 || g.pk.n?.any)));
export const about = g => g.pk ? { day: g.pk.day, lvl: g.pk.lvl, money: g.pk.money } : { day: g.day, lvl: 0, money: g.wallet };
const parse = d => { try { const g = JSON.parse(d.body); return g?.v === 2 ? g : null; } catch { return null; } };
async function read() { const s = await ref.get(); if (s.metadata?.fromCache) throw Error('not sure yet'); return s.exists ? s.data() : null; }
// What is there compared with what is here: 'go' to write, 'take' to bring it back, 'ask' when both have been played
function compare(d) { const m = meta(), there = d && parse(d), body = mine(); if (d && !there) return 'stop'; if (!d) return 'go'; if (d.rev === m.rev) return 'go'; if (!played(JSON.parse(body)) || m.sum === sum(body)) return 'take'; return sum(d.body) === sum(body) ? 'same' : 'ask'; }
async function check() { // answers true when writing is safe
  const d = await read(), k = compare(d); if (k === 'go') return d || 1; if (k === 'same') { note({ rev: d.rev, sum: sum(d.body) }); return d; } if (k === 'stop') return 0;
  const g = parse(d); if (k === 'take') { if (await ask.take(() => state.adopt(g), () => compare(d) === 'take')) note({ rev: d.rev, sum: sum(mine()) }); else timer = setTimeout(sync, 1500); return 0; }
  const keep = await ask.choose(about(g), about(JSON.parse(mine()))); if (keep === 'there') { await prev.set({ body: mine(), at: Date.now() }); if (await ask.take(() => state.adopt(g))) note({ rev: d.rev, sum: sum(mine()) }); return 0; } if (keep === 'here') { await prev.set({ body: d.body, at: Date.now() }); note({ rev: d.rev, sum: '' }); return d; } return 0;
}
async function push() {
  const d = await check(); known = true; if (!d) return; const body = mine(), g = JSON.parse(body); if (!played(g) || meta().sum === sum(body)) return;
  const old = d.body && parse(d); if (old && about(old).day > about(g).day) await prev.set({ body: d.body, at: Date.now() }); // starting over keeps the game before it
  const rev = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); await ref.set({ body, rev, at: Date.now() }); note({ rev, sum: sum(body) }); last = Date.now(); cloud.done = true;
}
function sync() { clearTimeout(timer); timer = 0; if (!ref) return Promise.resolve(); return flying ||= push().then(() => { cloud.on = true; }, e => { if (['invalid_argument', 'revoked', 'not_granted', 'capability_disabled', 'capability_removed', 'quota_exceeded'].includes(e?.code)) { cloud.on = false; ref = null; } else timer = setTimeout(sync, 15000 + Math.random() * 5000); }).finally(() => { flying = null; }); }
export function changed(now) { if (!ref || !known) return; if (now) return sync(); timer ||= setTimeout(sync, Math.max(4000, 20000 - (Date.now() - last))); }
export function open(hooks) {
  ask = hooks; cloud.ready = (async () => { try { const [db, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]), id = db && await user?.id(); if (!id) return; const c = db.collection('data/users/' + id); prev = c.doc('before'); ref = c.doc('game'); await sync(); } catch {} })(); return cloud.ready;
}
// A phone that forgot its game waits a little for the copy before a new one starts
export const lookFirst = () => window.claude?.use && !known && !state.S.trial && !played(JSON.parse(mine())) ? Promise.race([cloud.ready, wait(9000)]) : null;
