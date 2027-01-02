// The truck on the road: it drives in, Kuya Boyet and Mang Ador carry the crates to the stalls, and it drives off again.
// The goods are safe without it: whatever is still on the truck (P.dlv) also arrives when the day ends or the game is opened again.
import { V, quality } from '../core/stage.js';
import { snd } from '../core/audio.js';
import { burst } from '../core/fx.js';
import { person } from '../world/people.js';
import * as D from './truck3d.js';
import * as view from './view.js';
import * as sim from './sim.js';
import * as B from './boss.js';
import { GATE } from './data.js';
import { local } from './shoppers.js';
const PI = Math.PI, FAR = 41, STOP = GATE * 2 + 4, ROAD = 8.85;
let c, P, T = null, then = [];
export const open = ctx => { clear(); c = ctx; P = c.P; };
export const out = () => !!T, state = () => T && { at: T.at, left: T.jobs.length, n: T.n }, coming = () => !!T?.first; // first: the morning order, before the market opens
export function clear() { for (const w of T?.crew || []) w.p.gone(); T?.g.removeFromParent(); T?.down.forEach(d => d.m.removeFromParent()); T?.hid && (T.hid.visible = true); T = null; then = []; }
// jobs: one for each section that gets goods: { ids, it, k }
export function call(jobs, first, done) {
  if (done) then.push(done); if (T && T.at !== 'off') { T.next.push(...jobs); if (T.at === 'in') load(); return; } if (T) { const d = then; clear(); then = d; }
  const g = view.group(); g.add(D.truck()); view.root.add(g); T = { g, at: 'in', x: FAR, t: 0, r: 0, first, jobs: [], next: [...jobs], n: 0, crew: [], down: [], box: [], clock: 0 }; load(); put(); snd('whoosh');
}
function load() { T.jobs.push(...T.next); T.next = []; T.n = T.jobs.length; T.box.forEach(m => m.removeFromParent()); T.box = T.jobs.slice(0, 6).map((j, i) => { const m = D.crate(j.k); m.scale.setScalar(.82); m.position.set(.02 + i % 3 * .86, .73, i < 3 ? .32 : -.34); T.g.add(m); return m; }); }
const put = () => { T.g.position.set(T.x, view.height(T.x, ROAD) ?? 0, ROAD + Math.sin(T.r) * .9); T.g.rotation.y = T.r; T.g.scale.setScalar(1.15 * Math.max(.01, Math.min(1, (FAR - T.x) / 1.5))); };
// The way from the truck to a stall, around everything that stands there
function way(from, it) { const f = sim.front(it.k, it.i, it.z, it.r), l = sim.land(P), cell = f[f.length >> 1], k1 = l.k1, inside = from[1] < k1 * 2 + 1; const a = inside ? [Math.round(from[0] / 2), Math.round(from[1] / 2)] : [GATE, k1]; return [...(inside ? [] : [[GATE * 2, 6.7], [GATE * 2, k1 * 2]]), ...sim.path(P, a, cell).map(([i, z]) => [i * 2, z * 2])]; }
const home = from => [...sim.path(P, [Math.round(from[0] / 2), Math.round(from[1] / 2)], [GATE, sim.land(P).k1]).map(([i, z]) => [i * 2, z * 2]), [GATE * 2, 6.7], [STOP - .6, 7.1]];
function start() {
  T.at = 'stop'; snd('till'); const two = P.crew.includes('ador') && !B.hand2(P), ids = two ? ['boyet', 'ador'] : ['boyet'], dist = j => Math.hypot(sim.mid(j.it)[0] - GATE * 2, sim.mid(j.it)[1] - 5); const jobs = T.jobs.slice().sort((a, b) => dist(a) - dist(b)); let len = 0;
  T.crew = ids.map((id, n) => { const p = person(id), w = { p, id, n, x: STOP - 1 + n * 1.6, z: 7.1, jobs: jobs.filter((j, i) => i % ids.length === n), route: [], load: [], wait: n * .35 }; p.g.position.set(w.x, 0, w.z); p.g.rotation.y = -.6; p.face('happy', n ? 'smile' : 'open'); view.outline(p.g); view.root.add(p.g); let at = [w.x, w.z], l = 0; for (const j of w.jobs) { const r = way(at, j.it); for (const q of r) { l += Math.hypot(q[0] - at[0], q[1] - at[1]); at = q; } } len = Math.max(len, l); arms(w); return w; });
  T.sp = Math.max(4.2, len / 5.5); // a big market is not a longer wait
}
function arms(w) { w.load.forEach(m => m.removeFromParent()); w.load = w.jobs.slice(0, 2).map((j, i) => { const m = D.crate(j.k); m.scale.setScalar(.6); m.position.set(0, .2 + i * .33, .5); w.p.inn.add(m); return m; }); w.p.armL.rotation.x = w.p.armR.rotation.x = w.jobs.length ? -1.15 : 0; }
function drop(w) {
  const j = w.jobs.shift(), i = T.jobs.indexOf(j); arms(w); T.jobs.splice(i, 1); T.box.pop()?.removeFromParent(); const [x, z] = local(j.it, 0, j.it.k === 'bilao' ? 1.6 : 1.95), m = D.crate(j.k); m.position.set(x, 0, z); m.rotation.y = j.it.r * PI / 2; view.root.add(m); T.down.push({ m, t: 1.1 });
  const n = B.arrive(P, j.ids); snd('ice'); burst('dust', V(x, .5, z), 6, { wide: 1.2 }); c.landed(j.it, n || j.n); c.save();
}
// Everything at once: when the player opens early, or the day is over
export function skip() { if (!T) return; for (const j of [...T.jobs, ...T.next]) B.arrive(P, j.ids); T.jobs = []; T.next = []; for (const w of T.crew) w.p.gone(); T.crew = []; T.hid && (T.hid.visible = true); T.hid = null; T.box.forEach(m => m.removeFromParent()); T.box = []; T.at = 'off'; T.t = 0; finish(1); }
function finish(now) { const go = () => { const l = then; if (!l.length) return; if (!now && !c.idle()) return setTimeout(() => T_live === c && go(), 300); then = []; if (T) T.first = 0; l.forEach(f => f()); }, T_live = c; go(); }
export function tick(dt, t, show, walk) {
  if (!T) return; dt = Math.min(.1, dt); T.g.visible = show; for (const w of T.crew) w.p.g.visible = show && walk; const a = c.folk('ador'); if (T.crew.some(w => w.id === 'ador') && a) { T.hid = a.g; a.g.visible = false; }
  for (const d of T.down) { d.t -= dt; if (d.t < .3) d.m.scale.setScalar(Math.max(.01, d.t / .3)); if (d.t < 0) d.m.removeFromParent(); } T.down = T.down.filter(d => d.t > 0);
  if (T.at === 'in') { const k = Math.max(2.4, Math.min(16, (T.x - STOP) * 1.7)); T.x = Math.max(STOP, T.x - k * dt); put(); if (T.x <= STOP + .02) start(); return; }
  if (T.at === 'off') { T.t += dt; if (T.r < PI) T.r = Math.min(PI, T.r + dt * 3); else T.x += Math.min(15, (T.t - .8) * 9) * dt; put(); if (T.x > FAR - .1) { const d = then; clear(); then = d; } return; }
  for (const w of T.crew) { const p = w.p; if (w.gone) continue; if (w.wait > 0) { w.wait -= dt; continue; }
    if (!w.route.length) { if (w.at) { w.at = 0; drop(w); w.wait = .25; } if (w.jobs.length) { w.route = way([w.x, w.z], w.jobs[0].it); w.at = 1; } else { if (!w.back) { w.back = 1; w.route = home([w.x, w.z]); } else { w.gone = 1; p.g.visible = false; } } if (!w.route.length) continue; }
    const [x, z] = w.route[0], dx = x - w.x, dz = z - w.z, d = Math.hypot(dx, dz), k = T.sp * (w.back ? 1.25 : 1) * dt; if (d <= k) { w.x = x; w.z = z; w.route.shift(); } else { w.x += dx / d * k; w.z += dz / d * k; const r = Math.atan2(dx, dz) - p.g.rotation.y; p.g.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 12); } p.g.position.set(w.x, Math.abs(Math.sin(t * 9 + w.n)) * .07, w.z); p.inn.rotation.z = Math.sin(t * 9 + w.n) * .04; }
  for (const w of T.crew) if (w.gone) w.p.g.visible = false;
  if (!T.jobs.length && !T.told) { T.told = 1; finish(); } if (T.crew.every(w => w.gone)) { for (const w of T.crew) w.p.gone(); T.crew = []; if (T.hid) { T.hid.visible = true; T.hid = null; } if (T.next.length) { T.told = 0; load(); return start(); } T.at = 'off'; T.t = 0; snd('whoosh'); }
}
export const atGate = () => !!T && T.crew.some(w => !w.gone);
