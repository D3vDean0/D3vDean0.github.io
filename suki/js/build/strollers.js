// People who stroll through the market behind the first screen. They only walk and look: they buy nothing, so the saved game stays as it was.
import { quality, calm } from '../core/stage.js';
import { slim, folk, stepping } from '../world/crowd.js';
import { ITEMS, GATE } from './data.js';
import * as sim from './sim.js';
import { root, size, outline } from './view.js';
import { local, near } from './shoppers.js';
import { lane, join, behind, start } from './lanes.js';
const PI = Math.PI, R = Math.random, LOOKS = ['n1', 'w1', 'n5', 'n8', 'w2', 'n11', 'n3', 'n13'];
export const list = []; let P, home = false, gap = 0, n = 0;
export function open(p) { clear(); P = p; home = false; n = 0; gap = 4; const st = sim.stalls(P).length; for (let i = Math.min([7, 5, 4, 3][quality.tier] ?? 4, 2 + st); i--;) add(true); }
export function clear() { for (const s of list) s.m.removeFromParent(); list.length = 0; }
export const leave = () => { home = true; for (const s of list) out(s); };
function add(inside) {
  let from = R() < .5 ? -1 : 1; const look = LOOKS.find(k => !list.some(s => s.look === k)) || LOOKS[n % LOOKS.length], z = size().z1, m = folk(look).clone(), s = { look, m, n: n++, x: start(GATE * 2 + from * 9, z + lane(-from), from), z: z + lane(-from), side: (R() - .5) * .8, sp: 1.1 + R() * .4, t: 0, face: 0 };
  m.visible = true; m.position.y = 0; m.castShadow = quality.tier < 2; outline(m); root.add(m); list.push(s);
  if (inside) { const to = spot(s); if (to) { [s.x, s.z] = to.at; s.face = to.face; s.to = to; } else { s.x = GATE * 2 + s.side * 3; s.z = z - 1 - R() * 3; } s.t = 1 + R() * 5; s.route = []; } else s.route = [[GATE * 2 + s.side * .5, s.z], [GATE * 2 + s.side * .5, z - .8]];
  m.position.set(s.x, 0, s.z); m.rotation.y = s.face;
}
// A free place in front of a stall or a shelf
function spot(s) { const l = P.items.filter(it => ITEMS[it.k].goods).flatMap(it => [-.8, .8].map(a => ({ it, a, k: it.id + ':' + a }))).filter(o => !list.some(x => x !== s && x.to?.k === o.k)); if (!l.length) return null; const o = l[R() * l.length | 0], f = sim.front(o.it.k, o.it.i, o.it.z, o.it.r); return f.length ? { k: o.k, cell: f[R() * f.length | 0], at: local(o.it, o.it.k === 'bilao' ? o.a * .9 : o.a, 2.4), face: o.it.r * PI / 2 + PI } : null; }
const cell = s => { const l = sim.land(P); return [Math.max(l.i0, Math.min(l.i1, Math.round(s.x / 2))), Math.max(l.k0, Math.min(l.k1, Math.round(s.z / 2)))]; };
const way = (s, to) => (sim.path(P, cell(s), to) || []).slice(0, -1).map(([i, z]) => [i * 2 + s.side, z * 2 + s.side * .6]);
function out(s) { const z = size().z1, y = z + lane(s.n % 2 ? 1 : -1), a = [GATE * 2 + s.side * .5, y], b = [GATE * 2 + (s.n % 2 ? 10 : -10), y]; s.to = null; s.t = 0; s.bye = 1; s.route = s.z > z ? [b] : [...way(s, [GATE, sim.land(P).k1]), [GATE * 2 + s.side * .5, z - .6], a, b]; }
export function tick(dt, t) {
  if (!home && (gap -= dt) < 0) { gap = 5 + R() * 5; if (list.length < ([7, 5, 4, 3][quality.tier] ?? 4)) add(); }
  for (let i = list.length; i--;) { const s = list[i], m = s.m; slim(m, s.look);
    if (s.t > 0) { s.t -= dt; m.position.y *= .8; m.rotation.z *= .8; }
    else if (s.route.length) { const [x, z] = s.route[0], dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz), k = s.sp * dt * (home ? 1.5 : 1); if (d <= k) { s.x = x; s.z = z; s.route.shift(); if (!s.route.length) { if (s.bye) { m.removeFromParent(); list.splice(i, 1); continue; } if (s.to) s.face = s.to.face; s.t = 3 + R() * 6; } } else if (s.z > size().z1 + .5 && behind(s, dx, dz, dt)) { m.position.y *= .8; } else { s.x += dx / d * k; s.z += dz / d * k; s.face = Math.atan2(dx, dz); stepping(m, t, s.n); } m.position.x = s.x; m.position.z = s.z; }
    else if (!home && R() < .2) out(s); else { s.to = null; const to = spot(s); if (to) { s.to = to; s.route = [...way(s, to.cell), to.at]; } else s.t = 4; }
    const r = Math.atan2(Math.sin(s.face - m.rotation.y), Math.cos(s.face - m.rotation.y)); m.rotation.y += r * Math.min(1, dt * 7);
  }
}
// Neighbours who only pass by on the street in front of the gate, all day long
export const street = []; join(list); join(street); let wait2 = 0, m2 = 0;
export function pass(dt, t, on, wide = 20) {
  const max = [4, 2, 1, 1][quality.tier] ?? 2; if (on && !calm && street.length < max && (wait2 -= dt) < 0) { const first = !street.length, d = R() < .5 ? 1 : -1, look = LOOKS[(m2 * 3 + 2) % LOOKS.length], m = folk(look).clone(); wait2 = first ? .4 : 2.5 + R() * 4; m.visible = true; m.castShadow = quality.tier < 2; outline(m); root.add(m); m.rotation.y = d * PI / 2; street.push({ m, look, d, n: m2++, x: GATE * 2 - d * (first ? R() * 8 : wide), lane: lane(d), sp: 1 + R() * .5, t: 0 }); }
  for (let i = street.length; i--;) { const s = street[i], m = s.m; slim(m, s.look); if (s.t > 0) { s.t -= dt; m.rotation.z = Math.sin(t * 1.7 + s.n) * .026; m.position.y = 0; } else if (behind(s, s.d, 0, dt)) m.position.y *= .8; else { s.x += s.d * s.sp * dt; stepping(m, t, s.n); if (Math.abs(s.x - GATE * 2) > wide + 2) { m.removeFromParent(); street.splice(i, 1); continue; } if (!s.saw && Math.abs(s.x - GATE * 2) < 3) { s.saw = 1; if (R() < .6) s.t = 1.5 + R() * 2.5; } } m.position.x = s.x; m.position.z = size().z1 + s.lane; const r = (s.t > 0 ? PI : s.d * PI / 2) - m.rotation.y; m.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 6); }
}
export function gone() { for (const s of street) s.m.removeFromParent(); street.length = 0; }
export const atGate = () => list.some(s => s.route.length && near(s.x, s.z, s.bye));
