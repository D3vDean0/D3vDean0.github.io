// The beach grill that grows into a restaurant: dishes, the kitchen, and what an evening brings. Nothing here draws.
// It cooks what the palengke sells, so every plate is fish and vegetables that were not sold fresh.
import { GOOD } from './data.js';
import { stalls, def, did, seafood } from './sim.js';
import * as B from './boss.js';
// r: what goes in one plate. p: price. k: how it is cooked. h: the suki who shares the recipe, and the hearts it takes
export const DISH = {
  ihaw: { r: { tilapia: 1 }, p: 130, k: 'grill', n: ['Grilled tilapia', 'Inihaw na tilapia'] },
  bang: { r: { bangus: 1, kamatis: 1, sibuyas: 1 }, p: 270, k: 'grill', n: ['Stuffed milkfish', 'Inihaw na bangus'] },
  ensa: { r: { talong: 2, kamatis: 1 }, p: 160, k: 'mix', n: ['Eggplant salad', 'Ensaladang talong'] },
  sini: { r: { bangus: 1, kangkong: 1, kamatis: 1 }, p: 260, k: 'pot', n: ['Sour milkfish soup', 'Sinigang na bangus'] },
  prit: { r: { galunggong: 2, suka: 1 }, p: 250, k: 'grill', n: ['Crispy mackerel', 'Pritong galunggong'] },
  kala: { r: { kalabasa: 1, kangkong: 1, bawang: 1 }, p: 155, k: 'pot', n: ['Squash in coconut milk', 'Ginataang kalabasa'] },
  kini: { r: { bangus: 1, suka: 1, sibuyas: 1 }, p: 255, k: 'mix', n: ['Citrus fish salad', 'Kinilaw'] },
  paks: { r: { bangus: 1, suka: 1, bawang: 1, talong: 1 }, p: 310, k: 'pot', h: ['lola', 3], n: ['Grandma’s vinegar fish', 'Paksiw ni Lola'] },
  pina: { r: { kalabasa: 1, talong: 1, bagoong: 1, kamatis: 1 }, p: 250, k: 'pot', h: ['nita', 3], n: ['Auntie Nita’s vegetable stew', 'Pinakbet ni Ate Nita'] },
  boye: { r: { bangus: 1, bagoong: 1, sibuyas: 1 }, p: 290, k: 'grill', h: ['boyet', 3], n: ['Uncle Boyet’s grilled milkfish', 'Inihaw ni Kuya Boyet'] },
};
export const LV = [null, { cap: 12, n: ['Beach grill', 'Ihaw-ihaw'] }, { cap: 20, lvl: 6, cost: 8000, need: 12, menu: 4, n: ['Beach Grill House', 'Ihawan sa dalampasigan'] }, { cap: 32, lvl: 7, cost: 22000, need: 25, menu: 5, n: ['Seaside restaurant', 'Restawran sa tabing-dagat'] }];
export const NIGHT = 1230, PARTY = 6, BONUS = 1.5; // the restaurant stays open until 8:30 PM
export const on = P => !!P.boss && !!P.areas?.beach;
export function start(P) { if (!on(P)) return null; if (!P.rs) { P.rs = { lv: 1, pl: {}, c: {}, menu: ['ihaw'] }; if (P.grill?.n) { P.rs.pl.ihaw = P.grill.n; P.rs.c.ihaw = 0; } P.grill = undefined; } return P.rs; }
export const lv = P => P.rs?.lv || (P.areas?.beach ? 1 : 0);
export const closeAt = P => lv(P) > 2 && on(P) ? NIGHT : 1080;
export const plates = P => Object.values(P.rs?.pl || {}).reduce((a, b) => a + b, 0);
export const cap = P => LV[lv(P)].cap;
export const known = (P, d) => { const h = DISH[d].h; return !h || (P.sk?.[h[0]]?.hearts || 0) >= h[1]; };
export const have = (P, g) => stalls(P).reduce((s, it) => def(it).goods.includes(g) ? s + (B.goods(it)[g] || 0) : s, 0);
// How many more plates the goods in the stalls allow
export const room = (P, d) => Math.max(0, Math.min(cap(P) - plates(P), ...Object.entries(DISH[d].r).map(([g, n]) => Math.floor(have(P, g) / n))));
function take(P, g, n) { let c = 0; while (n > 0) { const it = stalls(P).filter(s => B.goods(s)[g] > 0).sort((a, b) => b.g[g] - a.g[g])[0]; if (!it) break; it.g[g]--; c += it.c[g]; n--; B.recount(it); } return c; }
export function cook(P, d, n = 1) { const q = Math.min(n, room(P, d)), s = P.rs; if (q < 1) return 0; let c = 0; for (const g in DISH[d].r) c += take(P, g, DISH[d].r[g] * q); const h = s.pl[d] || 0; s.c[d] = ((s.c[d] || 0) * h + c) / (h + q); s.pl[d] = h + q; return q; }
// A plate that was planned but not cooked yet goes back to the stall
export function back(P, d) { const s = P.rs; if (!s.pl[d]) return 0; s.pl[d]--; const sum = Object.entries(DISH[d].r).reduce((a, [g, n]) => a + GOOD[g][1] * n, 0) || 1; for (const g in DISH[d].r) { const it = stalls(P).find(x => def(x).goods.includes(g)); if (it) B.add(P, it, g, DISH[d].r[g], s.c[d] * GOOD[g][1] / sum); } return 1; }
// What Aling Rosa would cook: a bit of everything, and at least half of each good stays fresh for the stalls
export function advise(P) { const left = {}; for (const g in GOOD) left[g] = Math.floor(have(P, g) / 2); let n = 0, more = 1; while (more) { more = 0; for (const d of P.rs.menu) { const r = Object.entries(DISH[d].r); if (plates(P) < cap(P) && r.every(([g, q]) => left[g] >= q) && cook(P, d)) { r.forEach(([g, q]) => { left[g] -= q; }); n++; more = 1; } } } return n; }
export const canGrow = P => { const n = LV[lv(P) + 1]; return !n ? 'top' : P.lvl < n.lvl ? 'level' : done(P) < n.need ? 'need' : P.money < n.cost ? 'poor' : ''; };
export const done = P => lv(P) < 2 ? P.n.grill || 0 : P.n.dish || 0;
export function grow(P) { if (canGrow(P)) return 0; const s = P.rs; P.money -= LV[s.lv + 1].cost; s.lv++; if (s.lv === 2) { s.menu = ['ihaw', 'bang', 'ensa', 'sini']; for (const id of ['mama', 'jun']) if (!P.crew.includes(id)) P.crew.push(id); } if (s.lv === 3) s.menu = [...s.menu, 'prit']; return s.lv; }
export function setMenu(P, d) { const m = P.rs.menu, i = m.indexOf(d); if (i >= 0) { if (m.length < 2 || P.rs.pl[d]) return 0; m.splice(i, 1); return 1; } if (m.length >= LV[3].menu || !known(P, d)) return 0; m.push(d); return 1; }
// ---- serving
export const free = P => Math.max(0, plates(P) - (P.rs?.nt?.on ? PARTY : 0)); // the plates of a special night are kept aside
export function order(P, rnd = Math.random) { if (free(P) < 1) return null; const l = Object.keys(P.rs.pl).filter(d => P.rs.pl[d] > 0); let x = rnd() * l.reduce((s, d) => s + P.rs.pl[d], 0); for (const d of l) if ((x -= P.rs.pl[d]) <= 0) return d; return l[0]; }
function pay(P, d, v) { const s = P.rs, D = P.today, c = Math.round(s.c[d] || 0); s.pl[d]--; P.money += v; D.sales += v; D.cost += c; D.orders++; D.by.dish = (D.by.dish || 0) + v; D.dish = (D.dish || 0) + 1; P.n.dish = (P.n.dish || 0) + 1; if (DISH[d].k === 'grill') P.n.grill = (P.n.grill || 0) + 1; }
export function serve(P, d, by, tip = 0) { if (!P.rs.pl[d]) return 0; const v = DISH[d].p + tip; pay(P, d, v); if (by === 'me') did(P, 'me', 1, v); else if (by) did(P, by, 1, v); if (lv(P) > 1) did(P, 'jun'); return v; }
export const speed = P => lv(P) < 2 ? 8 : 6.4 * B.SPEED[B.rank(P, 'mama')] * (P.today.snack ? .85 : 1); // seconds for one plate when you are not cooking
export const gap = P => [0, 8, 6, 5][lv(P)] * (P.min > 1080 ? .8 : 1); // seconds between guests
// ---- special nights: a suki brings the family
const HOST = ['lola', 'nita', 'boyet', 'gino', 'bebang'];
export function morning(P, rnd = Math.random) { const s = start(P); if (!s) return; s.nt = null; if (s.lv > 2 && P.day - (s.ntDay || 0) > 2) { const l = HOST.filter(h => h !== s.last); s.nt = { who: l[rnd() * l.length | 0], on: 0 }; } }
export function party(P) { const s = P.rs; if (!s?.nt?.on || s.nt.done) return 0; let v = 0, n = 0; while (n < PARTY && plates(P)) { const d = Object.keys(s.pl).filter(x => s.pl[x] > 0).sort((a, b) => DISH[b].p - DISH[a].p)[0], p = Math.round(DISH[d].p * BONUS); pay(P, d, p); did(P, 'mama', 1, p); did(P, 'jun'); v += p; n++; } if (!n) return 0; s.nt.done = v; s.ntDay = P.day; s.last = s.nt.who; P.n.night = (P.n.night || 0) + 1; const b = (P.sk ||= {})[s.nt.who] ||= { hearts: 0, knows: {}, c: 0 }; b.hearts += 2; return v; }
// Plates that are left go home as ulam, for what they cost. Nothing is lost
export function close(P) { const s = P.rs; if (!s) return; party(P); let n = 0, c = 0; for (const d in s.pl) { n += s.pl[d]; c += s.pl[d] * (s.c[d] || 0); s.pl[d] = 0; } c = Math.round(c); P.money += c; P.today.sales += c; P.today.cost += c; P.today.ulam = [n, c]; }
