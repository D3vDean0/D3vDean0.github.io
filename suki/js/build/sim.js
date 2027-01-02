// The rules of the palengke you build: squares, ways through, money, levels and goals. Nothing here draws, so it can be tested alone.
import { bought } from './style.js';
import { ITEMS, GOOD, XP, LAND, GATE, CREW, GOALS1, GOALS2, GOALS3, AREAS, FEEL, HALL } from './data.js';
import { SCENES, TALES, LAST } from './story.js';
import { hand } from './hand.js';
import * as B from './boss.js';
import * as F from './rest.js';
import { raining, sky } from './sky.js';
import * as PR from './perya.js';
import * as FE from './feast.js';
import * as VL from './village.js';
import * as KD from './kinds.js';
import * as ML from './mall.js';
export const OPEN = 360, CLOSE = 1080; // 6 AM to 6 PM, in minutes
const day0 = () => ({ orders: 0, sales: 0, cost: 0, wages: 0, other: 0, feel: {}, by: {} });
export const fresh = () => ({ v: 6, eco: 1, life: 0, part: 1, card: 0, sc: {}, ok: {}, areas: {}, money: 200, day: 1, min: OPEN, gate: 0, xp: 0, lvl: 1, land: 0, happy: .7, id: 3, goal: 0, base: 0, crew: [], n: {}, seen: {}, chat: {}, me: 1, done: 0, today: day0(), items: [{ id: 1, k: 'bilao', i: -1, z: -1, r: 0, stock: 14, lv: 1, by: null, sold: 0 }, { id: 2, k: 'plant', i: -3, z: 0, r: 0 }] });
export const land = P => LAND[P.land];
export const def = it => it.pick ? KD.own(it) : ITEMS[it.k]; // a stall may sell other kinds than the usual ones
export const dims = (k, r) => r % 2 ? [ITEMS[k].d, ITEMS[k].w] : [ITEMS[k].w, ITEMS[k].d];
export const DIR = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // which way the front looks after each quarter turn
export const key = (i, z) => i + ',' + z;
export function cells(k, i, z, r) { const [w, d] = dims(k, r), out = []; for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) out.push([i + a, z + b]); return out; }
export const mid = it => { if (it.at) return it.at; const [w, d] = dims(it.k, it.r); return [(it.i + (w - 1) / 2) * 2, (it.z + (d - 1) / 2) * 2]; };
export function front(k, i, z, r) { // the squares where customers stand
  const [w, d] = dims(k, r), [dx, dz] = DIR[r], out = []; if (dz) for (let a = 0; a < w; a++) out.push([i + a, dz > 0 ? z + d : z - 1]); else for (let b = 0; b < d; b++) out.push([dx > 0 ? i + w : i - 1, z + b]);
  return k === 'bilao' && r % 2 ? out.slice(0, 1) : out;
}
export const inside = (P, i, z) => { const l = land(P); return i >= l.i0 && i <= l.i1 && z >= l.k0 && z <= l.k1; };
const solid = (P, skip) => { const s = new Map(); for (const it of P.items) if (it.id !== skip && !def(it).flat) for (const [a, b] of cells(it.k, it.i, it.z, it.r)) s.set(key(a, b), it.id); for (const c of ML.stairs(P)) s.set(key(...c), 0); return s; };
export function flood(P, block, from = [GATE, land(P).k1]) { // steps from the gate to every square
  const D = new Map([[key(...from), 0]]), q = [from]; for (let n = 0; n < q.length; n++) { const [i, z] = q[n], c = D.get(key(i, z)); for (const [a, b] of DIR) { const x = i + a, y = z + b, u = key(x, y); if (!D.has(u) && inside(P, x, y) && !block.has(u)) { D.set(u, c + 1); q.push([x, y]); } } } return D;
}
export function path(P, from, to) { // a way around the stalls, square by square
  const D = flood(P, solid(P), to), out = []; let [i, z] = from, c = D.get(key(i, z));
  if (c === undefined) { let best = null; for (const [a, b] of DIR) { const u = D.get(key(i + a, z + b)); if (u !== undefined && (!best || u < best[0])) best = [u, i + a, z + b]; } if (!best) return [to]; [c, i, z] = best; out.push([i, z]); }
  while (c > 0) { let q = null; for (const [a, b] of DIR) if (D.get(key(i + a, z + b)) === c - 1) { q = [i + a, z + b]; if (Math.abs(to[0] - i) > Math.abs(to[1] - z) === !!a) break; } if (!q) break; [i, z] = q; c--; out.push(q); } return out;
}
// '' when it fits, or the reason why not
export function fits(P, k, i, z, r, skip) {
  const c = cells(k, i, z, r); if (!c.every(([a, b]) => inside(P, a, b))) return 'bad'; const flat = ITEMS[k].flat;
  if (flat) return P.items.some(it => it.id !== skip && def(it).flat && it.i === i && it.z === z) ? 'bad' : '';
  const s = solid(P, skip); if (c.some(([a, b]) => s.has(key(a, b)))) return 'bad'; if (c.some(([a, b]) => a === GATE && b === land(P).k1)) return 'badW';
  for (const [a, b] of c) s.set(key(a, b), -1); const D = flood(P, s); const ok = (k2, i2, z2, r2) => front(k2, i2, z2, r2).every(([a, b]) => D.has(key(a, b)));
  const line = d => d.stall || d.till; if (line(ITEMS[k]) && !ok(k, i, z, r)) return 'badW'; for (const it of P.items) if (it.id !== skip) { if (line(def(it)) && !ok(it.k, it.i, it.z, it.r)) return 'badW'; if (def(it).seat && !cells(it.k, it.i, it.z, it.r).some(([a, b]) => DIR.some(([x, y]) => D.has(key(a + x, b + y))))) return 'badW'; } return '';
}
export function spot(P, k, r = 0, near = [0, 0]) { // the closest place where it fits
  const l = land(P); let best = null; for (let z = l.k0; z <= l.k1; z++) for (let i = l.i0; i <= l.i1; i++) if (!fits(P, k, i, z, r)) { const d = Math.hypot(i - near[0], (z - near[1]) * 1.1); if (!best || d < best[2]) best = [i, z, d]; } return best;
}
export const count = (P, k) => P.items.filter(x => x.k === k).length;
export const cap = it => def(it).cap * (it.many || 1) + (it.lv - 1) * 12 + Math.max(0, def(it).goods.length - 4 + (def(it).fish ? 1 : 0)) * 8; // an upgraded section holds more
export const upCost = it => [0, 1500, 4000][it.lv] || 0;
export const price = (it, g) => Math.round(GOOD[g][0] * (1 + (it.lv - 1) * .1) * (it.pr?.[g] || 1) * (it.sale || 1) / 5) * 5;
const avg = it => { const g = def(it).goods; return g.reduce((s, x) => s + GOOD[x][1], 0) / g.length; };
export const seafood = it => def(it).fish || it.k === 'bilao', one = (P, it) => avg(it) * (P.areas?.pier && seafood(it) ? .75 : 1);
export const refillCost = (P, it) => P.boss ? B.refillCost(P, it) : Math.round((cap(it) - it.stock) * one(P, it));
export function refill(P, it, share = 1, keeper) { if (P.boss) return B.refill(P, it, share, keeper); const miss = cap(it) - it.stock, u = one(P, it), n = Math.min(miss, Math.floor(P.money * share / u)); if (n < 1) return 0; const c = Math.round(n * u); it.stock += n; P.money -= c; return n; }
export const stalls = P => P.items.filter(it => def(it).stall);
// ---- shelves and fridges: shoppers help themselves. All of one kind share their goods, kept by the first of them
export const RACKS = ['shelf', 'shelf2', 'fridge'];
export function racks(P) { if (!P.hl || !P.boss) return []; return RACKS.flatMap(k => { const l = P.items.filter(x => x.k === k); if (!l.length) return []; const it = l.find(x => x.g) || l[0]; it.many = l.length; it.lv ||= 1; it.sold ||= 0; if (!it.g) { it.stock = Math.round(cap(it) * .75); B.goods(it); } return [it]; }); }
export const shops = P => [...stalls(P), ...racks(P)], rackOf = (P, g) => racks(P).find(it => def(it).goods.includes(g));
// Taken from a shelf now, paid at the cashier later. P.owe: what is still in the carts
export function pick(P, it, g) { const v = price(it, g); it.g[g]--; B.recount(it); (it.day ||= {})[g] = (it.day[g] || 0) + 1; it.sold++; P.today.cost += Math.round(it.c[g]); P.today.by[it.k] = (P.today.by[it.k] || 0) + v; P.n[it.k] = (P.n[it.k] || 0) + 1; P.n.shop = (P.n.shop || 0) + 1; P.owe = (P.owe || 0) + v; return v; }
export function collect(P, v = P.owe || 0) { v = Math.min(v, P.owe || 0); if (v <= 0) return 0; P.owe -= v; P.money += v; P.today.sales += v; P.today.orders++; if (P.crew.includes('cora')) did(P, 'cora', 1, v); return v; }
// ---- sections of the Indoor Palengke. Whoever works at a counter manages its whole section, and helpers stand at the other counters
export const HELP = 80, PACE = 3.3, sec = k => k === 'bilao' ? 'isda' : k, section = (P, k) => stalls(P).filter(s => sec(s.k) === sec(k));
export function manager(P, it) { if (!P.hl || !P.boss || !def(it).stall) return null; let b = null; for (const s of section(P, it.k)) if (s.by && (!b || B.rank(P, s.by) > B.rank(P, b))) b = s.by; return b; }
// Outdoors the player hires a helper for a stall nobody else looks after (it.help). Slower than the sellers, and never learns. Paid only on a day with sales
export const canHelp = (P, it) => !!P.boss && !P.hl && !!def(it).stall, hired = (P, it) => !!it.help && canHelp(P, it) && !it.by;
export const helped = (P, it) => !it.by && P.me !== it.id && (!!manager(P, it) || hired(P, it));
export const LOOK = it => ['n7', 'n8', 'n2', 'n11'][it.id % 4];
export const helpers = P => P.hl ? stalls(P).filter(it => it.sold > 0 && helped(P, it)).length : Object.keys(P.today.hs || {}).length;
export const owed = P => P.crew.reduce((s, c) => s + wageOf(P, c), 0) + helpers(P) * HELP;
export const beauty = P => P.items.reduce((s, it) => s + (def(it).joy || 0), 0) + FE.steps(P) * 3 + bought(P) * 2;
export const seats = P => P.items.reduce((s, it) => s + (def(it).seat || 0), 0);
// How pretty a place feels: things that brighten the squares around it
export const charm = (P, x, z) => { let s = 0; for (const it of P.items) { const j = def(it).joy; if (!j) continue; const [a, b] = mid(it), d = Math.hypot(a - x, b - z); if (d < 7) s += j * (1 - d / 9); } return Math.min(1, s / 5); };
// Where things go in the Indoor Palengke: fish along the back wall, fresh goods on the left, shelves in the middle, food on the right, cashiers near the gate
const SMALL = [[7, -4, 0], [7, 0, 0], [4, 0, 0], [-3, -3, 0], [-3, -1, 0]], PLAN = {
  isda: [[-7, -6, 0], [-5, -6, 0], [-3, -6, 0]], bilao: [[3, -3, 0], [-8, -6, 0]], rekado: [[3, -6, 0], [5, -6, 0]], gulay: [[-8, -3, 0], [-6, -3, 0]], prutas: [[-8, 0, 0], [-6, 0, 0]], karinderya: [[6, -3, 0], [4, -3, 0]], kahera: [[-2, 1, 1], [0, 1, 1], [-4, 1, 1]],
  tank: [[-1, -6, 0]], fridge: [[1, -6, 0], [7, -6, 3]], shelf: [[-2, -3, 0], [0, -1, 0]], shelf2: [[0, -3, 0], [-2, -1, 0]], trolley: [[3, 1, 0]], pillar: [[-3, -2, 0], [2, -2, 0]], table: [[4, -3, 0], [6, 1, 0], [4, 1, 0]], plant: SMALL, palm: SMALL, fan: SMALL, parol: SMALL, bench: SMALL,
};
export const nook = (P, k) => P.hl && PLAN[k]?.find(([i, z, r]) => !fits(P, k, i, z, r)); // the place the plan keeps for it
// A place for something new in the building, without the player having to look for one. Small decor steps aside when it must, and is paid back
export function room(P, k) {
  let n = nook(P, k); if (n) return n; const at = PLAN[k] || [[0, 0, 0]], any = () => { for (const r of [0, 1, 3, 2]) { const s = spot(P, k, r, at[0]); if (s) return [s[0], s[1], r]; } return null; };
  if (k === 'prutas') { const l = P.items.filter(it => def(it).till && it.r % 2 && it.z === 1).sort((a, b) => b.i - a.i), was = l.map(it => it.i); for (const it of l) it.i++; if (l.every(it => !fits(P, it.k, it.i, it.z, it.r, it.id)) && (n = nook(P, k))) return n; l.forEach((it, i) => { it.i = was[i]; }); } // the cashiers make room for a second fruit counter
  const small = it => { const d = def(it); return !d.stall && !d.till && !d.rack; }, all = P.items; let best = null;
  for (const [i, z, r] of at) { P.items = all; const l = all.filter(small).sort((a, b) => Math.hypot(a.i - i, a.z - z) - Math.hypot(b.i - i, b.z - z)); let m = 0; while (m < l.length && fits(P, k, i, z, r)) { const x = l[m++]; P.items = P.items.filter(o => o !== x); } if (!fits(P, k, i, z, r) && (!best || m < best.m)) best = { m, s: [i, z, r], out: l.slice(0, m) }; }
  P.items = all; if (!best) return any(); for (const it of best.out) P.items = P.items.filter(o => o !== it), P.money += it.gift ? 0 : def(it).cost; return best.s;
}
// What can still be opened in the building: counters first, then the rest. Bilao are for the open market
export const still = P => Object.keys(ITEMS).filter(k => { const d = ITEMS[k]; return k !== 'bilao' && !d.out && !d.soon && !d.flat && (!d.max || count(P, k) < d.max) && (d.stall || d.till || !!nook(P, k)); });
const GIFT = ['shelf', 'shelf', 'shelf2', 'shelf2', 'fridge', 'fridge', 'tank', 'trolley', 'pillar', 'pillar'];
// Trees, street lamps and paths are for outside. Under the roof they become indoor pieces, or are paid back
export function bringIn(P) { let n = 0; if (!P.hl) return 0; P.items = P.items.filter(it => { const o = def(it).out; if (!o) return true; n++; if (o === 1) { P.money += def(it).cost; return false; } it.k = o; return true; }); return n; }
export function furnish(P) { // moving in. What finds no place is paid back in full
  bringIn(P);
  const old = P.items, rank = it => def(it).stall ? 0 : def(it).till ? 1 : it.k === 'table' ? 3 : ITEMS[it.k].hall ? 2 : 4, left = []; P.sec = 1; P.items = []; const add = it => { const s = nook(P, it.k); if (!s) return 0; [it.i, it.z, it.r] = s; P.items.push(it); return 1; };
  const list = [...old].sort((a, b) => rank(a) - rank(b)), extra = [...GIFT, ...(till({ items: old }) ? Array(3 - count({ items: old }, 'kahera')).fill('kahera') : [])].map(k => ({ id: P.id++, k, gift: 1 }));
  for (const it of [...list.filter(it => rank(it) < 3), ...extra, ...list.filter(it => rank(it) > 2)]) if (!add(it)) left.push(it);
  let back = 0; for (const it of left) { if (it.gift) continue; const s = def(it).stall && spot(P, it.k); if (s) { [it.i, it.z] = s; it.r = 0; P.items.push(it); } else back += worth(it); } P.money += back; P.neat = { back }; return back;
}
export const till = P => P.items.find(it => def(it).till);
export const seller = (P, it) => it.by || (P.me === it.id ? 'me' : manager(P, it) || (hired(P, it) ? 'help' : null));
export function pace(P, it) { const w = seller(P, it); if (!w) return 0; let s = w === 'me' ? 2.4 : w === 'help' ? PACE : CREW[w].sell; if (def(it).fish && P.crew.includes('tess')) s *= P.boss ? .8 - B.rank(P, 'tess') * .06 : .74; if (P.crew.includes('cora')) s *= (P.boss ? .84 - B.rank(P, 'cora') * .05 : .8) * (till(P) ? .93 - count(P, 'kahera') * .03 : 1); if (P.boss) s *= 1.12 * B.skill(P, it, w) * (w !== 'help' && helped(P, it) ? 1.15 : 1); return s * (1 - (it.lv - 1) * .08); }
export function assign(P, it, who) { // one person, one stall. 'help': a helper, or nobody when one works here already
  if (who === 'help') { const on = hired(P, it) && P.me !== it.id; it.by = null; it.help = on ? 0 : 1; if (P.me === it.id) P.me = 0; return; } it.help = 0;
  if (who === 'me') { const w = it.by; it.by = null; P.me = it.id; if (w && P.hl) { const o = section(P, it.k).find(s => s !== it && !s.by); if (o) o.by = w; } if (P.hl && P.boss) settleIn(P); return; }
  if (P.hl && P.boss) { const o = stalls(P).find(s => s.by === who), was = it.by; if (o === it) return settleIn(P, who); if (o) o.by = null; it.by = who; if (P.me === it.id) P.me = 0; if (was) { if (o) o.by = was; } else if (o && sec(o.k) !== sec(it.k) && !manager(P, o)) { const x = section(P, it.k).find(s => s !== it && s.by); if (x) { o.by = x.by; x.by = null; } } return settleIn(P, who); } for (const o of stalls(P)) if (o.by === who) o.by = null; if (P.me === it.id) { const other = stalls(P).find(o => o !== it && !o.by && !o.help); P.me = other ? other.id : 0; } it.by = who;
}
// Outdoors a full market holds more people for every stall with a seller after the fifth, so one more stall is worth its helper
export const MOST = 26, more = P => P.hl ? [0, 6, 10, 14][P.hl] + ML.more(P) : Math.max(0, stalls(P).filter(it => seller(P, it)).length - 5) * 2;
export const crowd = P => Math.min(LAND[P.land].room + more(P) + (P.hl > 1 ? 8 : 0), 5 + P.lvl * 2 + stalls(P).length * 2 + opened(P) * 2 + (P.hl || 0) * 3 + racks(P).length + (FE.today(P) ? 5 : 0) + VL.room(P));
export const gap = P => (raining(P) ? P.hl ? .92 : 1.1 : 1) * (P.hl > 1 ? .85 : 1) * (FE.today(P) === 'pay' ? .78 : 1) * (1 - FE.steps(P) * .02) * 6.4 / (1 + (P.lvl - 1) * .22 + (stalls(P).length - 1) * .22) * (1.35 - P.happy * .6) * (1 - opened(P) * .06) * (P.boss ? B.pull(P) : 1) * VL.pull(P) * ML.pull(P); // seconds between visitors
// ---- the Indoor Palengke: 1 the building, 2 with parking, 3 with the park
export const canHall = (P, n) => (P.hl || 0) >= n ? 'open' : n === 1 && P.land < 3 ? 'land' : (P.hl || 0) < n - 1 ? 'before' : P.lvl < LAND[4].lvl ? 'level' : P.money < HALL[n].cost ? 'poor' : '';
export function openHall(P) { const n = (P.hl || 0) + 1; if (canHall(P, n)) return 0; P.money -= HALL[n].cost; P.hl = n; P.land = 4; if (n === 1) furnish(P); return gainXp(P, HALL[n].xp); }
// ---- the island
export const opened = P => Object.keys(P.areas ||= {}).length;
export const canOpen = (P, a) => P.areas?.[a] ? 'open' : P.lvl < AREAS[a].lvl ? 'level' : P.money < AREAS[a].cost ? 'poor' : '';
export function openArea(P, a) { P.money -= AREAS[a].cost; P.areas[a] = 1; if (a === 'pier') KD.atPier(P); F.start(P); if (a === 'village') P.ordAt = 0; return gainXp(P, AREAS[a].cost / 25); }
const KIND = { isda: seafood, rekado: it => it.k === 'rekado', gulay: it => it.k === 'gulay', prutas: it => it.k === 'prutas' };
const pool = (P, k) => stalls(P).filter(KIND[k]); export const inStock = (P, k) => pool(P, k).reduce((s, it) => s + it.stock, 0);
function take(P, k, n) { let c = 0; while (n > 0) { const it = pool(P, k).sort((a, b) => b.stock - a.stock)[0], q = Math.min(n, Math.ceil(it.stock / 2)); if (!q) break; if (P.boss) { B.goods(it); for (let i = 0; i < q; i++) { const g = Object.keys(it.g).sort((a, b) => it.g[b] - it.g[a])[0]; KD.note(P, g); it.g[g]--; c += it.c[g]; } B.recount(it); } else { it.stock -= q; c += q * one(P, it); } n -= q; } P.today.cost += Math.round(c); }
const clockNow = P => P.day * 1440 + P.min;
export function order(P, rnd = Math.random) { // a neighbor sends word. The order stays until it is filled
  if (!P.areas?.village || hand(P)) return null; if (P.ord && inStock(P, P.ord.k) + 1 > 0 && pool(P, P.ord.k).length) return P.ord; if (clockNow(P) < (P.ordAt || 0)) return null;
  const ks = Object.keys(KIND).filter(k => pool(P, k).length), k = ks[rnd() * ks.length | 0], n = 4 + Math.min(4, P.lvl - 2) + (rnd() * 3 | 0), g = pool(P, k).flatMap(it => def(it).goods), p = g.reduce((s, x) => s + GOOD[x][0], 0) / g.length; return P.ord = { k, n, r: Math.round(n * p * 1.3 / 10) * 10, who: ['nita', 'lola', 'boyet', 'gino'][rnd() * 4 | 0] };
}
const earn = (P, v, by) => { P.money += v; P.today.sales += v; P.today.orders++; P.today.by[by] = (P.today.by[by] || 0) + v; P.n[by] = (P.n[by] || 0) + 1; };
export function deliver(P, tip = 0) { const o = P.ord; if (!o || inStock(P, o.k) < o.n) return 0; take(P, o.k, o.n); earn(P, o.r + tip, 'order'); P.ord = null; P.ordAt = clockNow(P) + 280; return o.r; }
export const GRILL = 150; export function grill(P) { if (hand(P)) return 0; const g = P.grill ||= { n: 0, t: 0 }, n = Math.min(6, 12 - g.n, inStock(P, 'isda')); if (n < 1) return 0; take(P, 'isda', n); g.n += n; return n; }
export function grilling(P, dt) { const g = P.grill; if (P.rs || !P.areas?.beach || !g?.n || !P.gate) return 0; if ((g.t += dt) < 9) return 0; g.t = 0; g.n--; earn(P, GRILL, 'grill'); return GRILL; }
export const boatIn = P => !!P.areas?.pier && P.caught !== P.day;
export function haul(P) { let n = 12, c = 0; for (const it of pool(P, 'isda').sort((a, b) => a.stock - b.stock)) { const q = Math.min(n, cap(it) - it.stock); if (P.boss) { const l0 = def(it).goods, l1 = l0.filter(g => B.FISH.includes(g)), l = l1.length ? l1 : l0; for (let i = 0; i < q; i++) B.add(P, it, l[i % l.length], 1, 0); } else it.stock += q; n -= q; c += q; } if (c) { P.caught = P.day; P.n.catch = (P.n.catch || 0) + 1; } return c; }
const kindsAt = (P, k) => [...new Set(stalls(P).filter(s => s.k === k).flatMap(s => def(s).goods))];
export function basket(P, rnd = Math.random) { // what a visitor came for: up to one good from each kind of stall
  const kinds = [...new Set(stalls(P).map(s => s.k === 'bilao' ? 'isda' : s.k))].sort(() => rnd() - .5), n = 1 + (rnd() < .6 ? 1 : 0) + (rnd() < .3 ? 1 : 0), out = kinds.slice(0, n).map(k => { const s = stalls(P).filter(x => x.k === k || k === 'isda' && x.k === 'bilao'), g = [...new Set(s.flatMap(x => def(x).goods))]; return P.boss ? B.choose(P, g, rnd) : g[rnd() * g.length | 0]; });
  if (FE.today(P) === 'pay' && rnd() < .5) { const k = kinds[n]; if (k) out.push(B.choose(P, kindsAt(P, k), rnd)); } const sl = FE.onSale(P); if (sl && rnd() < .85) { const l = kindsAt(P, sl); if (!out.some(g => l.includes(g))) out.unshift(B.choose(P, l, rnd)); if (rnd() < .6) out.push(B.choose(P, l, rnd)); }
  const all = { 2: ['suka', 'bawang'], 3: ['suka', 'bagoong'], 4: ['kangkong', 'kamatis'], 5: ['kangkong', 'talong'] }[P.lvl]; let miss = null; if (all && rnd() < .16) { const g = all[rnd() * 2 | 0]; if (!stalls(P).some(s => def(s).goods.includes(g))) miss = g; } for (const r of racks(P)) if (rnd() < .4) { const g = B.choose(P, def(r).goods, rnd); out.push(g); if (rnd() < .3) { const h = B.choose(P, def(r).goods, rnd); if (h !== g) out.push(h); } } return { want: out, miss };
}
export const addFeel = (P, k, w = 1) => { P.today.feel[k] = (P.today.feel[k] || 0) + 1; P.happy = Math.max(.25, Math.min(1, P.happy + (FEEL[k].up ? (1 - P.happy) * .05 : -.022) * w)); };
export function gainXp(P, n) { P.xp += n; let up = 0; while (XP[P.lvl + 1] && P.xp >= XP[P.lvl + 1]) { P.lvl++; up = P.lvl; } return up; }
export const lvlPart = P => XP[P.lvl + 1] ? (P.xp - XP[P.lvl]) / (XP[P.lvl + 1] - XP[P.lvl]) : 1;
// Who did what today. n: how many times, v: pesos
export const did = (P, id, n = 1, v = 0) => { if (P.boss) B.learn(P, id, id === 'ador' ? 6 : id === 'cora' ? .5 : 1); const w = (P.today.w ||= {})[id] ||= { n: 0, v: 0 }; w.n += n; w.v += v; };
// What someone in the team is doing: a stall to work at, or the reason why there is nothing to do
export function post(P, id) { const c = CREW[id], st = stalls(P); if (c?.rest) return { why: F.plates(P) ? '' : 'wPlate' }; if (id === 'me' || c.sell) { const it = st.find(s => id === 'me' ? P.me === s.id && !s.by : s.by === id); return it ? { it, why: it.stock ? '' : 'wStock' } : { why: 'wStall' }; } if (id === 'tess') { const it = st.find(s => def(s).fish && seller(P, s)) || st.find(s => def(s).fish); return it ? { it, why: '' } : { why: 'wFish' }; } return { it: id === 'cora' && till(P) || st.find(s => s.k !== 'bilao') || st[0], why: '' }; }
export const wageOf = (P, id) => CREW[id].wage && P.today.w?.[id]?.n ? CREW[id].wage : 0; // a day without work costs nothing
// n portions sold by your own hand, for v in all
export function soldHand(P, it, g, n, v) { KD.note(P, g); B.goods(it); n = Math.min(n, it.g[g]); FE.count(P, it, n); it.g[g] -= n; B.recount(it); (it.day ||= {})[g] = (it.day[g] || 0) + n; it.sold += n; did(P, 'me', 1, v); P.money += v; P.today.sales += v; P.today.cost += Math.round(it.c[g] * n); P.today.orders++; P.today.by[it.k] = (P.today.by[it.k] || 0) + v; P.n.any = (P.n.any || 0) + 1; P.n[it.k] = (P.n[it.k] || 0) + 1; }
export function sold(P, it, g, extra = 0) { const v = price(it, g) - extra, w0 = seller(P, it); FE.count(P, it); KD.note(P, g); if (w0 === 'help') (P.today.hs ||= {})[it.id] = 1; else if (w0) did(P, w0, 1, v); if (def(it).fish && P.crew.includes('tess')) did(P, 'tess'); if (P.crew.includes('cora')) did(P, 'cora', 1, v); if (P.boss) { B.goods(it); it.g[g]--; B.recount(it); (it.day ||= {})[g] = (it.day[g] || 0) + 1; } else it.stock--; it.sold++; P.money += v; P.today.sales += v; P.today.cost += Math.round(P.boss ? it.c[g] : GOOD[g][1] * (P.areas?.pier && seafood(it) ? .75 : 1)); P.today.orders++; P.today.by[it.k] = (P.today.by[it.k] || 0) + v; const k = it.k === 'bilao' ? 'bilao' : it.k; P.n.any = (P.n.any || 0) + 1; P.n[k] = (P.n[k] || 0) + 1; return v; }
// ---- goals
export function tally(P, g) { const [c, x] = g.c.split(':'); return c === 'sell' ? P.n[x] || 0 : c === 'mix' ? P.n.mix || 0 : c === 'night' ? P.n.night || 0 : c === 'know' ? Object.keys(P.know || {}).length : c === 'have' ? count(P, x) : c === 'seat' ? seats(P) : c === 'resto' ? F.lv(P) : c === 'rank' ? B.rank(P, x) : c === 'crew' ? +P.crew.includes(x) : c === 'land' ? P.land : c === 'hall' ? P.hl || 0 : c === 'mgr' ? new Set(stalls(P).filter(s => manager(P, s)).map(s => sec(s.k))).size : c === 'area' ? +!!P.areas?.[x] : c === 'pr' ? PR.tally(P, x) : c === 'ml' ? ML.tally(P, x) : c === 'ups' ? FE.steps(P) : c === 'grown' ? FE.grown(P) : c === 'joy' ? Math.floor(beauty(P)) : Math.round(P.happy * 100); }
export const goals = () => GOALS3, gk = g => g.c + ':' + g.n;
export const goal = P => GOALS3.find(g => !P.ok[gk(g)]);
const from0 = (P, g) => g && /^(sell|mix|night)/.test(g.c) ? tally(P, g) : 0;
// A save from before the one story keeps everything. Its finished goals are ticked off in the new list
// The slower money of eco 1: an older save keeps its places, its level and its money, and gets back what it paid, not the new price
const PAID = { isda: 1500, rekado: 2500, gulay: 3500, prutas: 5000, karinderya: 6500, kahera: 3000 }, XP0 = [0, 0, 120, 480, 1300, 2700, 5000, 8500, 14000];
function slower(P) { if (P.eco) return; P.eco = 1; for (const it of P.items) if (PAID[it.k] && !it.gift) it.paid = PAID[it.k]; const l = P.lvl; if (XP[l + 1]) P.xp = Math.round(XP[l] + Math.max(0, Math.min(.99, (P.xp - XP0[l]) / (XP0[l + 1] - XP0[l]))) * (XP[l + 1] - XP[l])); else P.xp = Math.max(P.xp, XP[l]); }
export const worth = it => it.gift ? 0 : it.paid ?? def(it).cost;
export function upgrade(P) { const r = upTo5(P); slower(P); if (P.hl && !P.sec) furnish(P); else if (bringIn(P)) P.inN = 1; if (P.hl && P.boss) settleIn(P); if (P.v === 5) { const g = goal(P); if (g?.nu) P.base = from0(P, g); P.v = 6; } if (F.on(P)) F.start(P); FE.fit(P); FE.mark(P); KD.recall(P); return r; } // the restaurant came with v 6
function upTo5(P) {
  if (P.v > 4) return 0; const later = () => { if (P.part > 3 || GOALS3.every(g => g.p !== 3 || g.c.startsWith('rank') || P.ok[gk(g)])) P.ok['rank:bong:1'] = 1; /* people grow since v 5 */ if (P.part > 1 || P.ok['sell:any:12'] && P.ok['have:plant:2'] && P.v < 3) P.ok['know:suki:3'] = P.ok['sell:any:18'] = 1; }; /* part 1 is sold by hand since v 4 */ if (P.v > 2) { const o = P.v, g0 = goal(P); later(); P.v = 5; P.goal = Object.keys(P.ok).length; const g1 = goal(P); if (o === 3 && P.part === 1) P.base = 0; else if (g0 !== g1) P.base = from0(P, g1); if (B.start(P)) { const min = P.min; B.newDay(P); P.planned = min > OPEN || P.done ? 1 : 0; settleIn(P); } return 0; } const old = P.v > 1 ? GOALS2 : GOALS1, cur = old[P.goal]; P.ok = {}; old.slice(0, P.goal).forEach(g => { P.ok[gk(g)] = 1; }); if (P.ok['have:plant:1']) P.ok['have:plant:2'] = 1; later(); P.v = 5; P.goal = Object.keys(P.ok).length;
  const g = goal(P); if (!g || !cur || gk(g) !== gk(cur)) P.base = from0(P, g); P.part = Math.min(LAST + 1, g ? g.p : LAST + 1); P.card = 0; P.sc = {}; P.seen ||= {}; for (const s of SCENES) if (s.p < P.part || s.p === P.part && s.on.every(c => met(P, c))) P.sc[s.id] = 2; if (B.start(P)) { const min = P.min; B.newDay(P); P.planned = min > OPEN || P.done ? 1 : 0; settleIn(P); } return P.goal ? 1 : 0;
}
// ---- the story. P.sc: 1 a scene that was played, 2 one that waits in the story book
export function met(P, c) { if (c[0] === '!') return !met(P, c.slice(1) + '>=1'); if (c.startsWith('ok:')) return !!P.ok[c.slice(3)]; if (c.startsWith('seen:')) return !!P.sc[c.slice(5)]; const [k, n] = c.split('>='); return (k === 'part' ? P.part : tally(P, { c: k })) >= +n; }
export const scene = (P, any) => SCENES.find(s => s.p === P.part && !P.sc[s.id] && s.on.every(c => met(P, c)) && !s.no?.some(c => met(P, c)) && (any || !s.from || P.min >= s.from && !P.done));
export function partOver(P) { const g = goal(P); return P.part <= LAST && (!g || g.p > P.part) && !scene(P, 1); } // its goals are done and nothing is left to tell
export function nextPart(P) { for (const s of SCENES) if (s.p === P.part && !P.sc[s.id]) P.sc[s.id] = 2; P.part++; if (P.part === 3 && P.lvl < 3) { P.lvl = 3; P.xp = Math.max(P.xp, XP[3]); } }
export const tale = (P, id) => { const b = P.sk?.[id], x = TALES[id]?.[b?.t || 0]; return b && x && b.hearts >= x.h && !(b.t && hand(P)) ? x : null; };
export const goalAt = P => { const g = goal(P); return g ? Math.min(g.n, tally(P, g) - (/^(sell|mix|night)/.test(g.c) ? P.base : 0)) : 0; };
export function goalNext(P) { const g = goal(P); if (!g || goalAt(P) < g.n) return null; P.money += g.r; P.today.other += g.r; P.ok[gk(g)] = 1; P.goal++; P.base = from0(P, goal(P)); return g; }
// ---- building
export function place(P, k, i, z, r) { const it = { id: P.id++, k, i, z, r }; if (ITEMS[k].stall) Object.assign(it, { stock: 0, lv: 1, by: null, sold: 0 }); P.money -= ITEMS[k].cost; if (ITEMS[k].stall) it.stock = Math.round(cap(it) * .6); if (P.boss && ITEMS[k].stall) { B.goods(it); it.free = value(it); } /* the first goods are a gift, so they are not paid back */ P.items.push(it); if (it.k === 'rekado' && !P.crew.includes('ising')) { P.crew.push('ising'); it.by = 'ising'; } else if (ITEMS[k].stall && hand(P)) P.me = it.id; else if (ITEMS[k].stall) { const free = P.crew.find(c => CREW[c].sell && !stalls(P).some(s => s.by === c)); if (free) it.by = free; else if (!manager(P, it)) { const now = P.items.find(x => x.id === P.me); if (!now || now.k === 'bilao') P.me = it.id; } } if (P.hl && P.boss) settleIn(P); return it; }
const value = it => it.g ? Object.keys(it.g).reduce((s, g) => s + it.g[g] * (it.c[g] || 0), 0) : 0;
export function remove(P, it) { if (P.boss && def(it).stall) P.money += Math.max(0, Math.round(value(it) - (it.free || 0))); /* what was paid for the goods comes back too */ P.items = P.items.filter(x => x !== it); if (def(it).rack && it.g) { const o = P.items.find(x => x.k === it.k); if (o) for (const k of ['g', 'c', 'pr', 'ti', 'stock', 'lv', 'sold', 'y', 'day']) o[k] = it[k]; else P.money += Math.round(def(it).goods.reduce((s, g) => s + it.g[g] * it.c[g], 0)); } P.money += worth(it) + (it.lv > 1 ? 1500 : 0) + (it.lv > 2 ? 4000 : 0); if (P.me === it.id) { const o = stalls(P).find(x => !x.by && !x.help); P.me = o ? o.id : 0; } settleIn(P); }
export const canBuy = (P, k) => { const d = ITEMS[k]; return d.soon ? 'soon' : d.out && P.hl ? 'out' : d.hall && !P.hl ? 'hall' : d.stall && hand(P) && (P.part < 2 || k !== 'isda') ? 'part2' : P.lvl < d.lvl ? 'level' : d.max && count(P, k) >= d.max ? 'full' : P.money < d.cost ? 'poor' : ''; };
export const crewShut = (P, id) => P.lvl < CREW[id].lvl ? 'level' : P.part < 3 ? 'part' : CREW[id].hall && !P.hl ? 'hall' : ''; // the team comes in Part 3
export function hire(P, id) { P.crew.push(id); if (hand(P)) return; if (CREW[id].sell) { const s = stalls(P).filter(x => !x.by && x.k !== 'bilao').sort((a, b) => !!a.help - !!b.help); const to = s.find(x => x.id === P.me) || s[0] || stalls(P).find(x => !x.by); if (to) { const own = stalls(P).find(x => x.k === B.TALENT[id]), had = own?.by; if (own && own !== to && had && B.TALENT[had] !== own.k) { assign(P, own, id); assign(P, to, had); } else assign(P, to, id); } } }
// Sellers without a stall take one that nobody looks after
export function settleIn(P, keep) { for (const id of P.crew) if (CREW[id].sell && !stalls(P).some(s => s.by === id)) { const it = stalls(P).find(s => !seller(P, s) && s.k === B.TALENT[id]) || stalls(P).find(s => !seller(P, s) && s.k !== 'bilao') || stalls(P).find(s => !seller(P, s)) || P.hl && stalls(P).find(s => !s.by && P.me !== s.id && s.k !== 'bilao'); if (it) it.by = id; }
  if (P.hl && P.boss) for (const it of stalls(P)) if (!seller(P, it)) { const o = stalls(P).filter(s => s.by && s.by !== keep && section(P, s.k).filter(x => x.by).length > 1).sort((a, b) => (B.TALENT[a.by] === sec(a.k)) - (B.TALENT[b.by] === sec(b.k)))[0]; if (!o) break; it.by = o.by; o.by = null; } } // two in one section, none in another: one moves over
// ---- the end of a day. Fish that is left becomes daing, other goods keep until tomorrow
export function evening(P) { B.arrive(P); PR.close(P, PR.SKY[sky(P)] || 1); collect(P); F.close(P); ML.evening(P); let n = 0, p; if (P.boss) { const d = B.dry(P); n = d.n; p = d.p; P.today.lost = d.lost; } else for (const it of stalls(P)) if (def(it).fish || it.k === 'bilao') { n += it.stock; P.today.cost += Math.round(it.stock * one(P, it)); it.stock = 0; } p ??= n * 55; // a little more than the fish cost, so nothing is ever lost
  P.money += p; P.today.sales += p; const w = owed(P), pay = Math.max(0, Math.min(P.money, w, Math.round((P.today.sales + ML.income(P.today) - P.today.cost) * .6))); // on a short day the team shares what came in
  P.money -= pay; P.today.wages = pay; P.life = (P.life || 0) + P.today.sales + (P.today.pr?.s || 0) + ML.income(P.today); if (pay) P.n.paid = (P.n.paid || 0) + 1; P.done = 1; P.daing = [n, p]; return { n, p }; }
export function morning(P) { B.arrive(P); PR.morning(P); P.gate0 = 0; P.day++; P.min = OPEN; P.gate = 0; P.done = 0; P.today = day0(); for (const it of shops(P)) it.sold = 0; if (B.start(P)) { const f = stalls(P).find(s => s.k === 'isda'), w = P.crew.find(c => CREW[c].sell && !stalls(P).some(s => s.by === c)); if (f && w && !f.by) assign(P, f, w); /* the first seller takes over the fish stall, as promised */ settleIn(P); P.newBoss = 1; } if (P.boss) { const l = B.newDay(P); F.morning(P); return l; } if (hand(P)) { P.bought = 0; return 0; } return stock(P); }
// Every stall starts the day with goods. When the wallet is too thin, a friend lends enough to begin
export function stock(P) { for (const it of stalls(P)) refill(P, it, .6); if (stalls(P).some(s => s.stock > 5)) return 0; const it = stalls(P)[0]; it.stock = Math.max(it.stock, 10); return 1; }
