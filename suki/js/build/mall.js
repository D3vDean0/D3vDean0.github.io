// Santa Marilag Mall: what the Grand Market Hall grows into. Shops on the 2nd floor are rented out, the food stalls on the 3rd floor cook with what the 1st floor did not sell.
// Nothing here draws, so it can be tested alone. Text is [English, Taglish].
import { STYLE } from './style.js';
import * as sim from './sim.js';
import * as B from './boss.js';
// The steps, in this order: the building with its 2nd floor, the 3rd floor, the basement
export const STEPS = {
  mall: { cost: 120000, xp: 900, n: ['Santa Marilag Mall', 'Santa Marilag Mall'], d: ['A modern glass building, with four shops to rent out on a new 2nd floor.', 'Modernong gusaling salamin, may apat na puwestong paupahan sa bagong 2nd floor.'] },
  food: { cost: 90000, xp: 700, n: ['3rd floor', '3rd floor'], d: ['Food stalls, a play area and a roof deck. The stalls buy what your market has left each evening.', 'Mga kainan, palaruan at roof deck. Binibili ng mga kainan ang natira sa palengke mo tuwing gabi.'] },
  park: { cost: 50000, xp: 400, n: ['Basement parking', 'Basement parking'], d: ['15 parking spaces under the mall. More shoppers can come, and each vendor rents a space for ₱150 a day.', '15 paradahan sa ilalim ng mall. Mas maraming mamimili, at umuupa ng puwesto ang bawat vendor, ₱150 bawat araw.'] },
};
// Two vendors want each shop: one pays more, the other brings more shoppers. draw: extra shoppers in the market at once
export const SHOPS = {
  bake: { n: ['Bakery', 'Panaderya'], who: {
    oven: { look: 'n5', rent: 1200, draw: 1, n: ['Golden Oven', 'Golden Oven'], x: ['Soft bread rolls and birthday cakes', 'Malambot na tinapay at birthday cake'] },
    bun: { look: 'n9', rent: 800, draw: 3, n: ['Little Bun', 'Little Bun'], x: ['Warm buns that people line up for', 'Mainit na tinapay na pinipilahan'] } } },
  flor: { n: ['Flower shop', 'Tindahan ng bulaklak'], who: {
    petal: { look: 'n1', rent: 1000, draw: 1, n: ['Petal House', 'Petal House'], x: ['Large bouquets for weddings', 'Malalaking bouquet para sa kasal'] },
    daisy: { look: 'n12', rent: 700, draw: 2, n: ['Daisy Corner', 'Daisy Corner'], x: ['Small, cheap flowers for every day', 'Maliliit at murang bulaklak araw-araw'] } } },
  damit: { n: ['Clothes and slippers', 'Damit at tsinelas'], who: {
    linen: { look: 'n13', rent: 1400, draw: 1, n: ['Linen and Sea', 'Linen and Sea'], x: ['Beach dresses and straw hats', 'Damit pang-beach at sombrero'] },
    step: { look: 'n10', rent: 900, draw: 3, n: ['Happy Steps', 'Happy Steps'], x: ['Slippers for the whole family', 'Tsinelas para sa buong pamilya'] } } },
  laru: { n: ['Toys and school', 'Laruan at gamit pang-eskuwela'], who: {
    bear: { look: 'n6', rent: 1300, draw: 1, n: ['Bear and Book', 'Bear and Book'], x: ['Teddy bears and story books', 'Teddy bear at aklat ng kuwento'] },
    pencil: { look: 'n3', rent: 850, draw: 3, n: ['Pencil Box', 'Pencil Box'], x: ['Everything children need for school', 'Lahat ng kailangan ng bata sa eskuwela'] } } },
};
// The food stalls upstairs. from: the counters they buy from, n: how many pieces they can use in one evening
export const FOOD = { noodle: { n: ['Noodle house', 'Pansitan'], from: ['gulay', 'rekado'], n1: 16 }, grill: { n: ['Beach grill', 'Ihawan'], from: ['isda'], n1: 12 }, ice: { n: ['Shaved ice', 'Halo-halo'], from: ['prutas'], n1: 12 } };
export const SPACE = 150; // what each vendor pays a day for a parking space in the basement (Dean: they rent parking also)
export const PARKED = 5; // extra shoppers at once with the basement
export const on = P => !!P.ml, lv = P => P.ml ? P.ml.food ? 2 : 1 : 0, has = (P, k) => k === 'mall' ? !!P.ml : !!P.ml?.[k];
export const managers = P => new Set(sim.stalls(P).filter(s => sim.manager(P, s)).map(s => sim.sec(s.k))).size;
export const rented = P => P.ml ? Object.keys(SHOPS).filter(k => SHOPS[k].who[P.ml.rent[k]]).length : 0;
export const vendor = (P, k) => SHOPS[k].who[P.ml?.rent[k]] || null;
// '' when it can be bought now, or the reason why not
export const can = (P, k) => has(P, k) ? 'open' : k === 'mall' ? (P.hl || 0) < 3 ? 'park' : managers(P) < 5 ? 'mgr' : P.money < STEPS.mall.cost ? 'poor' : '' : !P.ml ? 'mall' : k === 'food' && rented(P) < 4 ? 'shops' : P.money < STEPS[k].cost ? 'poor' : '';
// The mall has glass walls, so wall colours that were bought are paid back
function walls(P) { let n = 0; P.own = (P.own || []).filter(x => { const [p, k] = x.split(':'); if (p !== 'wall') return true; n += STYLE.wall.o[k]?.c || 0; return false; }); if (P.sty) delete P.sty.wall; P.money += n; return n; }
export function buy(P, k) { if (can(P, k)) return 0; P.money -= STEPS[k].cost; if (k === 'mall') { P.ml = { rent: {}, moved: 0 }; P.ml.moved = makeRoom(P) + walls(P); } else P.ml[k] = 1; return STEPS[k].xp; }
// A new vendor moves in. Changing is free, rent is paid every evening
export function rent(P, k, who) { if (!P.ml || !SHOPS[k]?.who[who] || P.ml.rent[k] === who) return 0; P.ml.rent[k] = who; return 1; }
// ---- the escalator needs floor. Whatever stood there moves to another place, or is paid back
export const stairs = P => { const l = []; if (P.ml) for (const i of [6, 7]) for (const z of [-3, -2, -1, 0, 1, 2]) l.push([i, z]); return l; };
export function makeRoom(P) {
  const no = new Set(stairs(P).map(c => sim.key(...c))), out = P.items.filter(it => sim.cells(it.k, it.i, it.z, it.r).some(c => no.has(sim.key(...c)))); let back = 0; P.items = P.items.filter(it => !out.includes(it)); out.sort((a, b) => (sim.def(b).stall || 0) - (sim.def(a).stall || 0));
  for (const it of out) {
    const q = sim.def(it).stall ? sim.room(P, it.k) : sim.nook(P, it.k), s = q || sim.spot(P, it.k, 0, [it.i, it.z]); if (s) { [it.i, it.z] = s; it.r = q ? q[2] : 0; P.items.push(it); continue; }
    const w = sim.worth(it) + (sim.def(it).stall && it.g ? Math.round(Object.keys(it.g).reduce((a, g) => a + it.g[g] * (it.c[g] || 0), 0)) : 0); P.money += w; back += w;
  } return back;
}
// ---- what it brings
export const more = P => P.ml ? Object.keys(SHOPS).reduce((s, k) => s + (vendor(P, k)?.draw || 0), 0) + (P.ml.food ? 4 : 0) + (P.ml.park ? PARKED : 0) : 0;
export const pull = P => 1 - Math.min(.25, more(P) * .012); // shoppers come a little sooner after each other
export const rents = P => P.ml ? Object.keys(SHOPS).reduce((s, k) => s + (vendor(P, k)?.rent || 0), 0) : 0;
export const spaces = P => P.ml?.park ? rented(P) * SPACE : 0;
// Before leftover fish is dried: the food stalls upstairs buy, at 80% of the market price, newest goods last
export function leftovers(P) {
  if (!P.ml?.food || !P.boss) return { n: 0, v: 0 }; let n = 0, v = 0;
  for (const k in FOOD) { let q = FOOD[k].n1; while (q > 0) { let best = null; for (const it of sim.stalls(P)) { if (!FOOD[k].from.includes(sim.sec(it.k))) continue; B.goods(it); for (const g in it.g) if (it.g[g] > 0 && (!best || it.g[g] > best.it.g[best.g])) best = { it, g }; } if (!best) break; const { it, g } = best; it.g[g]--; B.recount(it); P.today.cost += Math.round(it.c[g] || 0); const p = Math.round(sim.price(it, g) * .8); v += p; n++; q--; } }
  P.money += v; return { n, v };
}
// The evening: rent and leftovers, kept apart from the sales so the receipt can show them
export function evening(P) { if (!P.ml || P.today.ml) return null; const r = rents(P), k = spaces(P), l = leftovers(P); P.money += r + k; P.ml.sum = (P.ml.sum || 0) + r + k + l.v; return P.today.ml = { r, k, n: l.n, v: l.v }; }
export const income = d => d.ml ? d.ml.r + (d.ml.k || 0) + d.ml.v : 0;
export const tally = (P, x) => x === 'open' ? +!!P.ml : x === 'rent' ? rented(P) : has(P, x) ? 1 : 0;
