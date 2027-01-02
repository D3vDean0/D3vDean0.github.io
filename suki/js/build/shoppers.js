// The people who visit: they come through the gate, line up, buy, sit down, say how they feel and go home.
import { lane, join, behind, start } from './lanes.js';
import { quality, calm, toScreen, V } from '../core/stage.js';
import { slim, folk, stepping } from '../world/crowd.js';
import { person, CAST } from '../world/people.js';
import { snd } from '../core/audio.js';
import { burst } from '../core/fx.js';
import { FEEL, GOOD, GATE, CHATS, ITEMS } from './data.js';
import { REST, trolley, parcel } from './hall3d.js';
import * as sim from './sim.js';
import { FAV, kindOf } from './kinds.js';
import { hand, place as handAt } from './hand.js';
import { has as holds, tooMuch } from './boss.js';
import { root, size, outline } from './view.js';
import { raining, sky, COLD } from './sky.js';
import { cover } from './weather3d.js';
const PI = Math.PI, R = Math.random, LOOKS = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n10', 'n11', 'n12', 'n13', 'n14', 'w1', 'w2', 'w3'];
export const SUKI = { lola: 1, tonton: 2, nita: 2, boyet: 3, gino: 3, dindo: 4, bebang: 4, weng: 4 }; // the level at which each regular starts to come
export const list = [], Q = {}; let P, hook, next = 0, seq = 0, today = new Set(), lately = 0;
join(list);
// Slower phones draw fewer people. The others still walk, buy and pay as always, so the day earns the same on every phone
const DRAWN = [26, 12, 10, 8], drawn = () => list.reduce((n, s) => n + !s.ghost, 0);
function reveal(s) { if (!s.ghost) return; s.ghost = 0; s.pop = 0; s.big = s.m.scale.x; root.add(s.m); place(s); }
// The place in line that is seen: people who are not drawn leave no hole in it
const seen = (q, s) => s.ghost ? q.indexOf(s) : q.slice(0, q.indexOf(s)).filter(x => !x.ghost).length;
export function open(p, h) { P = p; hook = h; sim.collect(P); /* carts left from last time are paid */ clear(); next = 1; }
export function clear() { for (const s of list) gone(s); list.length = 0; for (const k in Q) delete Q[k]; today = new Set(); }
const gone = s => { if (s.p) s.p.gone(); else s.m.removeFromParent(); };
const cell = s => { const l = sim.land(P); return [Math.max(l.i0, Math.min(l.i1, Math.round(s.x / 2))), Math.max(l.k0, Math.min(l.k1, Math.round(s.z / 2)))]; };
export const local = (it, x, z) => { const [a, b] = sim.mid(it), r = it.r * PI / 2; return [a + x * Math.cos(r) + z * Math.sin(r), b - x * Math.sin(r) + z * Math.cos(r)]; };
const slot = (it, n) => { const p = spotOf(it, n); if (it.k === 'kahera' || inside(p)) return p; return bent(it, n) || [Math.max(ground().x0, Math.min(ground().x1, p[0])), Math.max(ground().z0, Math.min(ground().z1, p[1]))]; };
// A line never goes through the wall and out on the road: where the floor ends, people stand beside each other
const ground = () => { const l = sim.land(P); return { x0: l.i0 * 2 - .4, x1: l.i1 * 2 + .4, z0: l.k0 * 2 - .4, z1: l.k1 * 2 + .4 }; }, inside = ([x, z]) => { const g = ground(); return x >= g.x0 && x <= g.x1 && z >= g.z0 && z <= g.z1; };
function bent(it, n) {
  const full = new Set(P.items.filter(x => !sim.def(x).flat).flatMap(x => sim.cells(x.k, x.i, x.z, x.r).map(c => sim.key(...c)))), one = it.k === 'bilao', r0 = one ? 2.3 : 2.4; let m = -1; for (let i = 0; i <= n; i++) if (!inside(spotOf(it, i))) m++;
  const l = [1.1, -1.1, 2.2, -2.2, 3.3, -3.3].map(a => a + (one ? 0 : Math.sign(a) * .75)).map(a => local(it, a, r0)).filter(p => inside(p) && !full.has(sim.key(Math.round(p[0] / 2), Math.round(p[1] / 2)))); return l[m];
}
const spotOf = (it, n) => it.k === 'kahera' ? local(it, -1 + n * 1.05, 1.35) : it.k === 'bilao' ? local(it, 0, 2.3 + n * 1.05) : local(it, n % 2 ? .95 : -.75, (n % 2 ? 2.75 : 2.4) + (n >> 1) * 1.3);
function go(s, to, last, then) { s.route = sim.path(P, cell(s), to).slice(0, -1).map(([i, z]) => [i * 2 + s.side, z * 2 + s.side * .6]); s.route.push(last); s.then = then; s.st = 'walk'; }
function come() {
  const v = hand(P) ? P.h.list.find(x => !x.done && !list.some(s => s.v === x)) : null; if (hand(P) && !v) return; const inn = Object.keys(SUKI).filter(k => P.lvl >= SUKI[k] && !today.has(k) && !P.crew.includes(k)), id = v ? v.id || null : inn.length && lately > 3 && R() < .55 ? inn[R() * inn.length | 0] : null, look = id || v?.look || LOOKS.filter(k => !list.some(s => s.look === k))[R() * 6 | 0] || LOOKS[R() * LOOKS.length | 0];
  let from = R() < .5 ? -1 : 1; const z = size().z1, b = v ? { want: ['tilapia'], miss: null } : sim.basket(P), s = { v, n: seq++, look, id, x: start(GATE * 2 + from * 9, z + lane(-from), from), z: z + lane(-from), side: (R() - .5) * .8, want: b.want, miss: b.miss, got: [], wait: 0, sp: 1.55 + R() * .5, seatT: 0, said: 0, seen: 0 };
  if (id && !v && FAV[id] && R() < .6 && sim.stalls(P).some(it => sim.def(it).goods.includes(FAV[id]))) s.want = [FAV[id], ...s.want.filter(g => kindOf(g) !== kindOf(FAV[id]))]; // what this regular loves
  if (id) { today.add(id); lately = 0; s.p = person(id); s.m = s.p.g; s.offer = v ? null : hook.tale?.(id) ? 'tale' : CHATS[id] && (R() < .5 || id === 'tonton') ? 'chat' : 'taw'; s.hold = s.offer === 'tale' ? 16 : 8; s.sp = 1.5; } else { lately++; s.m = folk(look).clone(); s.m.visible = true; s.m.position.y = 0; /* the original may be hidden in the old street */ s.m.castShadow = quality.tier < 2; }
  s.ghost = !id && !v && drawn() >= DRAWN[quality.tier] ? 1 : 0; s.due = 0; if (P.hl && !s.ghost && !id && !v && (s.n % 4 === 1 || s.want.some(g => sim.rackOf(P, g))) && list.filter(x => x.cart).length < [9, 7, 4, 2][quality.tier]) { s.cart = trolley(s.n); s.cart.scale.setScalar(.72); s.cart.position.set(0, 0, .62); s.m.add(s.cart); }
  outline(s.m); if (!s.ghost) root.add(s.m); s.route = [[GATE * 2 + s.side * .5, s.z], [GATE * 2 + s.side * .5, z - .8]]; s.then = () => { if (P.hl && !v && raining(P) && R() < .4) feel(s, 'dry', .5); decide(s); }; s.st = 'walk'; list.push(s); place(s);
}
const place = s => { if (s.ghost) return; s.m.position.x = s.x; s.m.position.z = s.z; if (s.pop < 1) { s.pop = Math.min(1, s.pop + .12); s.m.scale.setScalar(s.big * s.pop); } if (!s.p) slim(s.m, s.look); };
function drop(s) { for (const k in Q) { const i = Q[k].indexOf(s); if (i >= 0) Q[k].splice(i, 1); } s.stall = null; }
export function feel(s, k, w = 1, v) { sim.addFeel(P, k, w); if (s.said > 1 || !v && R() < .25) return; s.said++; const f = FEEL[k].t, x = f[R() * f.length | 0]; if (!s.ghost) hook.bubble(s, k, x, v); }
function decide(s) {
  drop(s);
  while (s.want.length) {
    const g = s.want[0], rk = !s.v && sim.rackOf(P, g); if (rk) { if (holds(rk, g) && toRack(s, rk)) return; s.want.shift(); if (!holds(rk, g)) { (P.today.miss ||= {})[g] = (P.today.miss[g] || 0) + 1; feel(s, 'out', .5); } continue; }
    const all = sim.stalls(P).filter(it => sim.def(it).goods.includes(g) && (!s.v || it === handAt(P))), open0 = all.filter(it => s.v || holds(it, g)), sold0 = open0.filter(it => s.v || sim.seller(P, it)), has = sold0.length ? sold0 : open0 /* where somebody sells, if there is such a stall */, free = has.filter(it => (Q[it.id] || []).length < sim.def(it).q);
    if (!has.length) { s.want.shift(); if (all.length) { (P.today.miss ||= {})[g] = (P.today.miss[g] || 0) + 1; feel(s, 'out'); } continue; } if (!free.length) { s.want.shift(); feel(s, 'wait'); continue; }
    const it = free.sort((a, b) => (Q[a.id] || []).length - (Q[b.id] || []).length + Math.hypot(sim.mid(a)[0] - s.x, sim.mid(a)[1] - s.z) * .08 - Math.hypot(sim.mid(b)[0] - s.x, sim.mid(b)[1] - s.z) * .08)[0], q = Q[it.id] ||= [], f = sim.front(it.k, it.i, it.z, it.r);
    s.stall = it.id; s.wait = 0; q.push(s); const n = q.length - 1; s.slot = n; go(s, f[n % f.length], slot(it, s.vs = seen(q, s)), () => { s.st = 'line'; s.face = it.r * PI / 2 + PI; }); s.seen = Math.max(s.seen, sim.charm(P, ...sim.mid(it))); return;
  }
  const ate = s.got.some(g => ITEMS.karinderya.goods.includes(g)); if (!s.rested && s.got.length && R() < (ate ? .95 : .5)) { s.rested = 1; const st = seat(s); if (st) return; if (P.lvl > 1 && R() < .5) feel(s, 'seat'); }
  leave(s);
}
// Walk to a shelf or a fridge that can be reached, and take the goods
const around = () => sim.flood(P, new Set(P.items.filter(x => !sim.def(x).flat).flatMap(x => sim.cells(x.k, x.i, x.z, x.r).map(q => sim.key(...q)))));
function toRack(s, rk) {
  const D = around(), l = []; for (const it of P.items) if (it.k === rk.k) for (const r of it.k === 'fridge' ? [it.r] : [it.r, (it.r + 2) % 4]) { const [dx, dz] = sim.DIR[r], [w, d] = sim.dims(it.k, it.r); for (let a = 0; a < (dz ? w : d); a++) { const i = dz ? it.i + a : dx > 0 ? it.i + w : it.i - 1, z = dz ? dz > 0 ? it.z + d : it.z - 1 : it.z + a; if (D.has(sim.key(i, z))) l.push({ i, z, dx, dz, k: i + ':' + z + ':' + r, v: Math.hypot(i * 2 - s.x, z * 2 - s.z) + R() * 5 }); } }
  const o = l.filter(o => !list.some(x => x.at === o.k)).sort((a, b) => a.v - b.v)[0] || l[0]; if (!o) return 0; s.at = o.k; go(s, [o.i, o.z], [o.i * 2 - o.dx * .3, o.z * 2 - o.dz * .3], () => { s.st = 'pick'; s.seatT = 1.2 + R(); s.face = Math.atan2(-o.dx, -o.dz); }); return 1;
}
function grab(s) { const g = s.want.shift(), it = sim.rackOf(P, g); s.at = null; if (it && holds(it, g)) { if (tooMuch(P, it, g)) feel(s, 'dear'); else { s.due += sim.pick(P, it, g); s.got.push(g); hook.picked?.(s, it, g); if (COLD.includes(g) && sky(P) === 'hot' && R() < .6) feel(s, 'cool', .5); if (s.cart && (s.load = (s.load || 0) + 1) < 5) { const b = parcel(s.n + s.load); b.position.set(s.load % 2 ? -.17 : .17, .78, s.load > 2 ? .22 : -.14); s.cart.add(b); } } } decide(s); }
const settle = s => { const v = sim.collect(P, s.due); s.due = 0; return v; };
const SEAT = { bench: [[-.42, -.1, 0], [.42, -.1, 0]], table: [0, 1, 2, 3].map(i => [Math.cos(i * PI / 2 + PI / 4) * 1.15, Math.sin(i * PI / 2 + PI / 4) * 1.15, -i * PI / 2 - PI / 4 - PI / 2]) };
function seat(s) {
  const l = P.items.filter(it => SEAT[it.k]).flatMap(it => SEAT[it.k].map((q, n) => ({ it, q, k: it.id + ':' + n }))).filter(o => !list.some(x => x.seat === o.k)); if (!l.length) return 0;
  const o = l.sort((a, b) => Math.hypot(sim.mid(a.it)[0] - s.x, sim.mid(a.it)[1] - s.z) - Math.hypot(sim.mid(b.it)[0] - s.x, sim.mid(b.it)[1] - s.z))[0], c = sim.cells(o.it.k, o.it.i, o.it.z, o.it.r), D = around();
  let to = null; for (const [a, b] of c) for (const [x, y] of sim.DIR) { const d = D.get(sim.key(a + x, b + y)); if (d !== undefined && (!to || d < to[2])) to = [a + x, b + y, d]; } if (!to) return 0; s.seat = o.k;
  go(s, to, [to[0] * 2, to[1] * 2], () => { const [x, z] = local(o.it, o.q[0], o.q[1]); s.route = [[x, z]]; s.st = 'walk'; s.then = () => { s.st = 'sit'; s.seatT = 7 + R() * 5; s.face = o.it.r * PI / 2 + o.q[2]; feel(s, s.got.some(g => ITEMS.karinderya.goods.includes(g)) ? 'yum' : 'rest'); }; }); return 1;
}
// With a cashier counter shoppers pay Ma'am Cora on the way out
function pay(s) { const it = P.items.filter(x => sim.def(x).till).sort((a, b) => (Q[a.id]?.length || 0) - (Q[b.id]?.length || 0))[0]; if (!it || s.paid || s.v || !s.got.length || !P.crew.includes('cora')) return 0; const q = Q[it.id] ||= []; if (q.length > 3) return 0; s.paid = 1; s.stall = it.id; q.push(s); s.slot = q.length - 1; const f = sim.front(it.k, it.i, it.z, it.r); s.seatT = 1.5; go(s, f[0], slot(it, s.vs = seen(q, s)), () => { s.st = 'till'; s.face = it.r * PI / 2 + PI; }); return 1; }
function leave(s) {
  if (pay(s)) return; if (s.due) hook.paid?.(s, settle(s)); s.home = 1; if (s.got.length) { if (s.miss) feel(s, 'none', .5, s.miss); else if (s.seen > .55) feel(s, 'pretty'); else if (s.seen < .16 && P.lvl > 1 && R() < .5) feel(s, 'plain'); else if (R() < .6) feel(s, 'fresh'); }
  const k = new Set(s.got.map(g => kindOf(g))); if (k.has('isda') && k.has('rekado')) P.n.mix = (P.n.mix || 0) + 1;
  const z = size().z1; go(s, [GATE, sim.land(P).k1], [GATE * 2 + s.side * .5, z - .6], () => { if (P.hl > 2 && !s.v && s.got.length && R() < .45 && rest(s, z)) return; { const a = z + lane(s.n % 2 ? 1 : -1); s.route = [[GATE * 2 + s.side * .5, a], [GATE * 2 + (s.n % 2 ? 10 : -10), a]]; }; s.st = 'walk'; s.then = () => { s.dead = 1; }; });
}
// Some go to the park before they go home
function rest(s, z) { const n = REST.findIndex((_, i) => !list.some(x => x.park === i)); if (n < 0) return 0; s.park = n; const [a, b, r] = REST[n]; s.route = [[GATE * 2 + s.side * .5, z + 5.2], [6.2, 11.2], [a, b]]; s.st = 'walk'; s.then = () => { s.st = 'park'; s.face = r; s.seatT = 6 + R() * 6; s.said = 0; feel(s, 'park', 2); }; return 1; }
// After the market is rearranged everyone looks for the way again
export function replan() { for (const k in Q) delete Q[k]; for (const s of [...list]) { if (s.z > size().z1) { if (s.home) continue; s.stall = null; continue; } s.seat = s.at = null; s.m.position.y = 0; if (s.home) leave2(s); else decide(s); } }
const leave2 = s => { const g = s.got; s.got = []; leave(s); s.got = g; };
export const waiting = it => (Q[it.id] || []).some(s => s.st === 'line');
export const crowdIn = () => list.filter(s => s.z < size().z1).length;
export function serve(s, it, less = 0) { // one order done
  if (P.boss && !less && tooMuch(P, it, s.want[0])) { s.want.shift(); it.t = 0; s.offer = null; feel(s, 'dear'); drop(s); shuffle(it); return decide(s); }
  const g = s.want[0], v = sim.sold(P, it, g, less); s.want.shift(); s.got.push(g); it.t = 0; s.offer = null; hook.sale(s, it, v); if (s.wait > 15) feel(s, 'wait'); else if (R() < .3) feel(s, 'quick'); drop(s); shuffle(it); decide(s); if (s.p) { s.p.face('happy', 'open'); s.p.jump(.14); }
}
export const head = it => { const s = Q[it.id]?.[0]; return s && s.st === 'line' && !s.v ? s : null; };
export function handed(s, it, g, ok) { s.want.shift(); if (ok) s.got.push(g); it.t = 0; drop(s); shuffle(it); decide(s); }
// Sold by hand: the first in line goes on with the visit
export function served(s, ok) { const it = P.items.find(x => x.id === s.stall); s.want = []; if (ok) s.got.push('tilapia'); drop(s); if (it) shuffle(it); ok && !s.stay ? decide(s) : s.stay ? 0 : leave(s); }
// Someone who talks with you comes to the counter first; the others move back one place
export function first(s, it) { const q = Q[it.id], i = q ? q.indexOf(s) : -1; if (i > 0) { q.splice(i, 1); q.unshift(s); shuffle(it); } [s.x, s.z] = slot(it, 0); s.route = []; s.st = 'line'; s.face = it.r * PI / 2 + PI; s.m.rotation.y = s.face; s.vs = 0; place(s); }
export const onward = s => { s.stay = 0; if (!s.home && !s.dead) decide(s); };
function shuffle(it) { (Q[it.id] || []).forEach((s, n, q) => { s.slot = n; const v = seen(q, s); if (s.vs === v) return; s.vs = v; const to = slot(it, v); if (s.st === 'line' || s.st === 'till') { const st = s.st; s.route = [to]; s.st = 'walk'; s.then = () => { s.st = st; s.face = it.r * PI / 2 + PI; /* face the counter again after moving up */ }; } else if (s.route.length) s.route[s.route.length - 1] = to; }); }
// While a card is open the day waits, but people do not freeze (soft): they walk, sit and look around. Only soft.n more sales are made by the team
export function tick(dt, clock, soft) {
  const max = Math.min(sim.crowd(P), sim.MOST + sim.more(P)); next -= dt; if (P.gate && next < 0 && (hand(P) ? list.filter(s => !s.home && !s.v?.done).length < 3 : list.length < max)) { next = hand(P) ? 1.6 : sim.gap(P) * (.7 + R() * .6); come(); }
  for (const it of sim.stalls(P)) { const q = Q[it.id], s = q?.[0], w = sim.pace(P, it); if (q && q.some(x => x.ghost) && (sim.seller(P, it) === 'me' || !w || hook.desk?.(it))) { q.forEach(reveal); shuffle(it); } /* whoever the player serves is always there to see */ if (!s || s.st !== 'line') { it.t = 0; continue; } if (s.v || hook.desk?.(it)) continue; if (!holds(it, s.want[0])) { decide(s); continue; } if (!w) continue; if (soft && !(soft.n > 0)) continue; if (s.offer && s.hold > 0) { s.hold -= dt; continue; } if (s.offer) s.offer = null; it.t = (it.t || 0) + dt; if (it.t >= w) { serve(s, it); if (soft) soft.n--; } }
  const wet = raining(P), sun = sky(P) === 'hot' && P.min > 540 && P.min < 960, z1 = size().z1;
  for (let i = list.length; i--;) {
    const s = list[i]; if (s.dead) { gone(s); list.splice(i, 1); continue; }
    if (s.st === 'walk' && !dt) ; else if (s.st === 'walk') { const to = s.route[0]; if (!to) { s.then(s); continue; } const dx = to[0] - s.x, dz = to[1] - s.z, d = Math.hypot(dx, dz), m = s.sp * dt; if (d <= m) { s.x = to[0]; s.z = to[1]; s.route.shift(); if (!s.route.length) { s.m.position.y = 0; s.m.rotation.z = 0; s.then(s); } } else if (!s.ghost && s.z > z1 + .5 && behind(s, dx, dz, dt)) { s.m.position.y *= .8; } else { s.x += dx / d * m; s.z += dz / d * m; s.face = Math.atan2(dx, dz); if (!s.ghost) stepping(s.m, clock, s.n); } }
    else if (s.st === 'line') { if (!soft && !hook.desk?.(P.items.find(x => x.id === s.stall))) s.wait += dt; if (!s.v && s.wait > 45 && (!s.offer || !sim.seller(P, P.items.find(x => x.id === s.stall)))) { s.offer = null; /* with nobody at the counter they would wait for a chat forever, and the day would not end */ s.want = []; feel(s, 'wait', .6); const it = P.items.find(x => x.id === s.stall); decide(s); if (it) shuffle(it); } }
    else if (s.st === 'pick') { if (!(soft && !soft.sell) && (s.seatT -= dt) < 0) grab(s); }
    else if (s.st === 'sit') { s.m.position.y = .34; s.seatT -= dt; if (s.seatT < 0) { s.seat = null; s.m.position.y = 0; leave(s); } }
    else if (s.st === 'till') { if (!s.slot && !(soft && !soft.sell) && (s.seatT -= dt) < 0) { const it = P.items.find(x => x.id === s.stall); hook.paid?.(s, settle(s)); feel(s, 'paid', .5); drop(s); if (it) shuffle(it); leave(s); } }
    else if (s.st === 'park') { s.seatT -= dt; if (s.seatT < 0) { s.park = undefined; s.route = [[6.2, 11.2], [4.4, 10.3], [4.4, 6.8], [s.n % 2 ? 16 : -8, 6.8]]; s.st = 'walk'; s.then = () => { s.dead = 1; }; } }
    if (s.ghost) continue;
    cover(s.m, s.st !== 'sit' && (wet || sun && s.n % 4 === 2 && s.st === 'walk') && !(P.hl && s.z <= z1 + .3), dt, s.n);
    if (s.p && (s.look2 = (s.look2 ?? 4) - dt) < 0) { s.look2 = 3 + R() * 5; const [e, m] = s.st === 'line' && s.wait > 25 ? ['shy', 'flat'] : [['open', 'smile'], ['happy', 'smile'], ['wink', 'grin'], ['open', 'smile'], ['happy', 'grin']][R() * 5 | 0]; if (!hook.desk?.(P.items.find(x => x.id === s.stall)) || s.st !== 'line') s.p.face(e, m); }
    if (s.cart) s.cart.visible = !(s.st === 'line' && hook.desk?.(P.items.find(x => x.id === s.stall))) && s.z < size().z1 - .5 && s.st !== 'sit' && !s.seat;
    place(s); let r = s.face ?? PI; if (!calm && (s.st !== 'walk' || !dt)) { const q = clock * .9 + s.n * 2.3, near = s.st === 'line' && !s.slot && hook.desk?.(P.items.find(x => x.id === s.stall)); r += Math.sin(q * .55) * (near ? .06 : .3); s.m.rotation.z = Math.sin(q * 1.9) * .026; if (!s.p && s.st !== 'sit') s.m.position.y = Math.max(0, Math.sin(q * 2.1)) * .022; } const d = Math.atan2(Math.sin(r - s.m.rotation.y), Math.cos(r - s.m.rotation.y)); s.m.rotation.y += d * Math.min(1, dt * 8);
  }
}
// Somebody walks through the gate, in or out. The gate opens for them, also when the market takes no new customers
const cross = (x, z, home) => { const z1 = size().z1, a = Math.abs(x - GATE * 2); return home ? a < 4.5 && z > z1 - 4.5 && z < z1 + 1.15 : z > z1 ? a < 4.5 && z < z1 + 2.2 : a < 1.6 && z > z1 - 1.3; };
export const atGate = () => list.some(s => !s.ghost && s.st === 'walk' && s.park === undefined && cross(s.x, s.z, s.home));
export const near = cross;
