// From Part 3 you are the boss: what to buy, what to charge, who works where. The team serves. Nothing here draws.
import { GOOD, CREW } from './data.js';
import { stalls, shops, def, seller, cap, seafood, gainXp } from './sim.js';
import { eventOf } from './hand.js';
import { sky, WX, pulls } from './sky.js';
import { mark, NEW } from './feast.js';
import { season, inSeason, SEASON } from './kinds.js';
export const boss = P => !!P.boss;
const FISH = ['bangus', 'tilapia', 'galunggong', 'hito', 'pompano', 'lapulapu', 'tuna'], GULAY = ['kangkong', 'talong', 'kamatis', 'kalabasa'], REK = ['suka', 'bagoong', 'bawang', 'sibuyas'];
// w: how many look for it, 1 is usual. c: what it costs, lim: how much easier a high price is accepted
export const DAYS = {
  calm: { w: {} }, rain: { w: { tahong: 1.9, dilaw: 1.5, sayote: 1.6, hito: 1.4, sitaw: 2, okra: .7, kalamansi: 1.6, kape: 2.2, noodles: 2.4, softdrink: .6, sorbetes: .4, bangus: 2.6, galunggong: .5, tilapia: .7, kangkong: 2.4, kamatis: 1.8, talong: .5, sibuyas: 1.5, bagoong: .6, sinigang: 2.4, mangga: .6 }, c: { kangkong: 1.1 } },
  pay: { w: { alimango: 1.9, lapulapu: 2, tuna: 1.6, pompano: 1.5, hito: .7, ube: 1.7, hipon: 1.8, pusit: 1.6, pakwan: 1.5, halohalo: 1.4, lumpia: 1.4, gatas: 1.6, kape: 1.5, sabon: 1.4, bangus: 2, galunggong: .6, kalabasa: 1.5, bagoong: 1.4 }, lim: .24, more: .9 }, order: { w: { hito: 1.6, sili: 1.6, repolyo: 1.8, paminta: 1.5, tilapia: 2.6, kamatis: 1.7, sibuyas: 1.6, bawang: 1.4 }, c: { tilapia: 1.05 } },
  fiesta: { w: { alimango: 1.9, lapulapu: 2.2, tuna: 2, dilaw: 1.4, pompano: 1.6, hito: .6, kalamansi: 2, sili: 1.5, ube: 2, okra: .6, pusit: 2, hipon: 1.6, pakwan: 1.8, lumpia: 2, gata: 1.6, softdrink: 2.4, juice: 1.8, sorbetes: 1.8, toyo: 1.6, mantika: 1.5, bangus: 2.4, tilapia: 1.6, galunggong: .25, suka: 2, bawang: 1.7, talong: 2, kangkong: .5, mangga: 2, prito: 1.6 }, lim: .14, more: .85 }, catch: { w: { pompano: 1.5, tahong: 1.5, sitaw: 1.4, galunggong: 2.8, tilapia: .8, bangus: .6, suka: 2.2, talong: 1.4 }, c: { galunggong: .7 } },
};
export const HINT = { // the fish hints of Part 1 go on, with what the other stalls may expect
  calm: ['Nothing special today. People will cook a little of everything.', 'Walang espesyal ngayon. Halo-halo ang lulutuin.'], rain: ['Sour soup weather. Big fish, and water spinach and tomatoes for the pot.', 'Panahon ng sinigang. Malaking isda, at kangkong at kamatis para sa kaldero.'], pay: ['It is payday. People buy the good things and accept a higher price.', 'Sahod ngayon. Bibili sila ng masarap, at okay lang ang mas mataas na presyo.'], order: ['The small diners all cook tilapia with tomatoes today.', 'Tilapia na may kamatis ang luto ng mga karinderya ngayon.'], fiesta: ['Festival! Everyone is grilling: big fish, eggplant, vinegar and garlic.', 'Pista! Lahat mag-iihaw: malaking isda, talong, suka at bawang.'], catch: ['The boats are full of cheap mackerel. Fried fish needs vinegar.', 'Puno ng murang galunggong ang mga bangka. Kailangan ng suka ang prito.'] };
export const PRICE = { low: .88, fair: 1, high: 1.2 }, NOON = 1.25;
// ---- people grow. x: how much they have learned
export const NEED = [0, 60, 260], SPEED = [1, .88, .77];
export const TALENT = { ising: 'rekado', bong: 'isda', weng: 'gulay', luz: 'prutas' };
export const learned = (P, id) => P.st?.[id] || 0;
export const rank = (P, id) => { const x = learned(P, id); return x >= NEED[2] ? 2 : x >= NEED[1] ? 1 : 0; };
export const toNext = (P, id) => { const r = rank(P, id), x = learned(P, id); return r > 1 ? 1 : (x - NEED[r]) / (NEED[r + 1] - NEED[r]); };
export function learn(P, id, n = 1) { if (!CREW[id]) return; const r = rank(P, id); (P.st ||= {})[id] = learned(P, id) + n * (P.teach === id ? 2 : 1) * (P.today.snack ? 1.5 : 1); if (rank(P, id) > r) (P.rose ||= []).push(id); }
export const skill = (P, it, who) => (who === 'me' ? 1 : SPEED[rank(P, who)] * (TALENT[who] === it.k ? .86 : 1)) * (P.today.snack ? .85 : 1);
// ---- goods, counted one kind at a time
export function goods(it) { if (!it.g) { const l = def(it).goods; it.g = {}; it.c = {}; l.forEach((g, i) => { it.g[g] = Math.floor(it.stock / l.length) + (i < it.stock % l.length ? 1 : 0); it.c[g] = GOOD[g][1]; }); } for (const g of def(it).goods) if (it.g[g] === undefined) { it.g[g] = 0; it.c[g] = GOOD[g][1]; } it.pr ||= {}; it.ti ||= {}; return it.g; }
export const recount = it => { it.stock = Object.values(it.g).reduce((a, b) => a + b, 0); };
export const hand2 = P => !P.boss; // Part 2: the team starts later
export const has = (it, g) => it.g ? it.g[g] > 0 : it.stock > 0;
export const unit = (P, g, it) => Math.max(1, Math.round(GOOD[g][1] * (P.mk?.[g] || 1) * (P.areas?.pier && seafood(it) ? .75 : 1) * (def(it).food && ['isda', 'rekado', 'gulay'].every(k => stalls(P).some(s => s.k === k)) ? .82 : 1) * (P.crew.includes('ador') ? .97 - rank(P, 'ador') * .03 : 1)));
export function add(P, it, g, n, u) { goods(it); const h = it.g[g] || 0; it.c[g] = h + n ? ((it.c[g] || 0) * h + u * n) / (h + n) : u; it.g[g] = h + n; recount(it); }
export function tier(it, g, k) { goods(it); it.ti[g] = k; it.pr[g] = PRICE[k]; }
export const wish = (P, g) => P.w?.[g] || 1;
// The mix a good stock keeper would choose
export function mix(P, it, want) { const l = def(it).goods, S = l.reduce((s, g) => s + want(g), 0) || 1, room = cap(it), out = {}; let left = room; l.forEach((g, i) => { out[g] = i === l.length - 1 ? left : Math.min(left, Math.round(room * want(g) / S)); left -= out[g]; }); return out; }
export const usual = (P, it) => { goods(it); return mix(P, it, g => 3 + (it.y?.[g] || 0)); };
export const clever = (P, it) => mix(P, it, g => wish(P, g));
// ---- orders. P.dlv: what is paid for and still on the truck, { stall id: { good: [how many, what one cost] } }
export const extra = P => P.planned && !P.crew.includes('ador') ? NOON : 1; // another order on the same day costs a quarter more, unless Mang Ador works for you
export const rate = (P, g, it) => Math.max(1, Math.round(unit(P, g, it) * extra(P)));
export const due = (P, it, g) => Object.entries(P.dlv?.[it.id] || {}).reduce((s, [k, [n]]) => s + (!g || g === k ? n : 0), 0);
export const room = (P, it) => Math.max(0, cap(it) - it.stock - due(P, it));
export const total = (P, q) => shops(P).reduce((s, it) => s + def(it).goods.reduce((a, g) => a + (q[it.id]?.[g] || 0) * rate(P, g, it), 0), 0);
export function send(P, q) { const c = total(P, q); if (c > P.money) return 0; for (const it of shops(P)) for (const g of def(it).goods) { const n = q[it.id]?.[g]; if (!n) continue; const d = (P.dlv ||= {})[it.id] ||= {}, [a, b] = d[g] || [0, 0]; d[g] = [a + n, (a * b + n * rate(P, g, it)) / (a + n)]; } P.money -= c; P.planned = 1; return 1; }
// The crates are in: for some stalls, or for all. What does not fit, or has no stall anymore, is paid back
export function arrive(P, ids) { let n = 0; for (const k of ids || Object.keys(P.dlv || {})) { const l = P.dlv?.[k], it = P.items.find(x => x.id === +k); if (!l) continue; for (const g in l) { const [m, u] = l[g], f = it && def(it).goods.includes(g) ? Math.min(m, Math.max(0, cap(it) - it.stock)) : 0; if (f) add(P, it, g, f, u); P.money += Math.round((m - f) * u); n += f; } delete P.dlv[k]; } if (P.dlv && !Object.keys(P.dlv).length) delete P.dlv; return n; }
// ---- the days
export function start(P) { if (P.boss || P.part < 4 && !P.crew.some(c => CREW[c].sell)) return 0; P.boss = 1; P.fish = P.h = undefined; P.bought = 0; return 1; }
export function setEvent(P, ev, rnd = Math.random) { // also used to try a special day in the test palengke
  const D = DAYS[P.ev = ev], k = sky(P); P.mk = {}; P.w = {}; season(P); for (const g in GOOD) { const sea = inSeason(P, g); P.mk[g] = (.85 + rnd() * .3) * (D.c?.[g] || 1) * (WX[k].c?.[g] || 1) * (sea ? SEASON.c : 1); P.w[g] = (D.w[g] || 1) * (NEW.has(g) ? 1.5 : 1) * pulls(P, k, g) * (.75 + rnd() * .5) * (sea ? SEASON.w : 1); } mark(P);
}
export function newDay(P, rnd = Math.random) {
  setEvent(P, eventOf(P.day), rnd); P.planned = 0; P.asked = 0; P.ask = null; P.teach = null;
  for (const it of shops(P)) { goods(it); it.y = it.day || it.y; if (it.free) it.free = Math.max(0, it.free - Object.entries(it.day || {}).reduce((s, [g, n]) => s + n * (it.c[g] || 0), 0)); /* gifts that were sold are gone */ it.day = {}; } if (P.money < 250 && stalls(P).every(it => it.stock < 6)) { P.money = 250; return 1; } return 0;
}
// What a stall needs to be full again
export function need(P, it) { goods(it); let miss = room(P, it), money = P.money; const w = clever(P, it), q = {}, have = g => it.g[g] + due(P, it, g); for (const g of def(it).goods.slice().sort((a, b) => (have(a) - w[a]) - (have(b) - w[b]))) { const u = rate(P, g, it), n = Math.min(miss, Math.max(0, w[g] - have(g)), Math.floor(money / u)); if (n > 0) { q[g] = n; miss -= n; money -= n * u; } } return q; }
// Mang Ador brings more by himself, at the morning price
export function refill(P, it, share, keeper) { goods(it); let miss = room(P, it), money = P.money * share, n = 0; const w = clever(P, it), l = def(it).goods.slice().sort((a, b) => (it.g[a] - w[a]) - (it.g[b] - w[b])), k = keeper ? 1 : extra(P); for (const g of l) { const u = unit(P, g, it) * k, q = Math.min(miss, Math.max(0, w[g] - it.g[g]), Math.floor(money / u)); if (q > 0) { add(P, it, g, q, u); const c = Math.round(q * u); P.money -= c; money -= c; miss -= q; n += q; } } return n; }
export const refillCost = (P, it) => { goods(it); const w = clever(P, it); let miss = room(P, it), c = 0; for (const g of def(it).goods) { const q = Math.min(miss, Math.max(0, w[g] - it.g[g] - due(P, it, g))); c += q * rate(P, g, it); miss -= q; } return Math.round(c); };
// Someone who comes for g and sees the price
export function tooMuch(P, it, g, rnd = Math.random) { if (it.ti?.[g] !== 'high') return false; const w = seller(P, it), r = w && w !== 'me' ? rank(P, w) : 1; return rnd() < Math.max(.04, .42 - (DAYS[P.ev]?.lim || 0) - r * .08 - (w === 'paeng' ? .14 : 0) - (def(it).fish && P.crew.includes('tess') ? .05 + rank(P, 'tess') * .04 : 0)); }
export const pull = P => { let n = 0, l = 0; for (const it of stalls(P)) for (const g of def(it).goods) { n++; if (it.ti?.[g] === 'low') l++; } return (DAYS[P.ev]?.more || 1) * (1 - .3 * l / (n || 1)); };
export function choose(P, l, rnd = Math.random) { let x = rnd() * l.reduce((s, g) => s + wish(P, g), 0); for (const g of l) if ((x -= wish(P, g)) <= 0) return g; return l[0]; }
// ---- fish that is left becomes daing. It gives back most of what it cost, and never lets a day end in a loss
export function dry(P) { let n = 0, c = 0; const lost = {}; for (const it of stalls(P)) if (def(it).fish || it.k === 'bilao') { goods(it); for (const g in it.g) if (it.g[g]) { n += it.g[g]; lost[g] = (lost[g] || 0) + it.g[g]; c += it.g[g] * it.c[g]; it.g[g] = 0; } recount(it); } P.today.cost += Math.round(c); const d = P.today; return { n, lost, p: Math.round(Math.min(c, Math.max(c * .8, d.cost - d.sales + 50))) }; }
// ---- small questions during the day. Nobody waits for the answer
const most = (P, f) => stalls(P).flatMap(it => def(it).goods.map(g => ({ it, g, v: f(it, g) }))).filter(o => o.v > 0).sort((a, b) => b.v - a.v)[0];
export function question(P, rnd = Math.random) {
  const who = P.crew.filter(c => CREW[c].sell), l = [], one = a => a[rnd() * a.length | 0], left = (it, g) => it.g?.[g] || 0; if (!who.length) return null;
  const hot = most(P, (it, g) => it.ti?.[g] !== 'high' && left(it, g) > 3 && wish(P, g) > 1.5 ? wish(P, g) : 0), slow = most(P, (it, g) => it.ti?.[g] !== 'low' && left(it, g) > 7 && wish(P, g) < .8 ? left(it, g) : 0), low = most(P, (it, g) => left(it, g) < 4 && cap(it) - it.stock >= 8 ? wish(P, g) : 0), bulk = most(P, (it, g) => left(it, g) >= 9 ? left(it, g) : 0);
  if (hot && DAYS[P.ev]?.lim) l.push({ k: 'hot', g: hot.g, it: hot.it.id }); if (slow) l.push({ k: 'slow', g: slow.g, it: slow.it.id }); if (low) l.push({ k: 'boat', g: low.g, it: low.it.id, n: 8, p: Math.round(8 * unit(P, low.g, low.it) * .7) }); if (bulk) l.push({ k: 'bulk', g: bulk.g, it: bulk.it.id, n: 8, p: Math.round(8 * GOOD[bulk.g][0] * .85 / 10) * 10 }); if (!P.today.snack) l.push({ k: 'snack', p: 30 + P.crew.length * 20 });
  const q = one(l.filter(x => x.k !== P.lastQ).concat(l.length > 1 ? [] : l)); if (!q) return null; P.lastQ = q.k; const it = stalls(P).find(x => x.id === q.it), by = it && seller(P, it); q.who = by && by !== 'me' && by !== 'help' ? by : one(who); return P.ask = q;
}
export function yes(P) { const q = P.ask, it = stalls(P).find(x => x.id === q.it), D = P.today; P.ask = null; if (q.k === 'hot') tier(it, q.g, 'high'); if (q.k === 'slow') tier(it, q.g, 'low'); if (q.k === 'snack') { if (P.money < q.p) return 0; P.money -= q.p; D.cost += q.p; D.snack = 1; } if (q.k === 'boat') { if (P.money < q.p) return 0; const n = Math.min(q.n, cap(it) - it.stock), p = Math.round(q.p * n / q.n); add(P, it, q.g, n, p / Math.max(1, n)); P.money -= p; } if (q.k === 'bulk') { const n = Math.min(q.n, it.g[q.g]), p = Math.round(q.p * n / q.n); it.g[q.g] -= n; recount(it); P.money += p; D.sales += p; D.cost += Math.round(n * it.c[q.g]); D.by[it.k] = (D.by[it.k] || 0) + p; } return 1; }
export { FISH, GULAY, REK };
export const BT = {
  noM: ['Not enough money for more.', 'Kulang na ang pera para sa dagdag.'], plan: ['Prices and sellers', 'Presyo at tindera'], planB: ['Order goods', 'Um-order'], done: ['Back to stock', 'Bumalik sa stock'], whoM: ['Who manages this section', 'Sino ang manager ng section'], room: ['{n} of {m} places filled', '{n} sa {m} ang laman'], who: ['Who sells here', 'Sino ang magtitinda rito'], none: ['Nobody', 'Wala'], each: ['Costs ₱{c}, sells for ₱{s}', 'Puhunan ₱{c}, benta ₱{s}'], hv: ['have {n}', 'may {n}'],
  inP3: ['Part 3', 'Bahagi 3'], wFree: ['Free today, no wage', 'Libre ngayon, walang sahod'], self: ['sell myself', 'ako ang titinda'], meOn: ['You sell today. You serve each customer face to face and get tips.', 'Magtitinda ka ngayon. Haharapin mo ang bawat mamimili at may tip ka.'], meOff: ['You are not selling today. Your team earns for you.', 'Hindi ka magtitinda ngayon. Ang team mo ang kumikita para sa iyo.'],
  tlow: ['Low', 'Mura'], tfair: ['Fair', 'Tama'], thigh: ['High', 'Mahal'], tip: ['Low brings more people. High earns more, but some walk away.', 'Mas marami ang dadayo sa mura. Mas malaki ang kita sa mahal, pero may aalis.'], good: ['Best at the {s}', 'Pinakamagaling sa {s}'], gPaeng: ['Charming: people accept higher prices', 'Mabiro: tanggap ng tao ang mas mataas na presyo'], gTess: ['Clean fish can cost a little more', 'Puwedeng mas mahal nang konti ang malinis na isda'], gAdor: ['Buys for less, and refills at no extra cost', 'Mas mura mamili, at walang dagdag sa refill'], gMama: ['Cooks faster as she learns', 'Bumibilis magluto habang natututo'], gJun: ['Walks faster as he learns', 'Bumibilis maglakad habang natututo'], gCora: ['Every line moves faster', 'Mas mabilis ang lahat ng pila'],
  r0: ['Trainee', 'Baguhan'], r1: ['Pro', 'Pro'], r2: ['Master', 'Master'], rose: ['{n} is now a {r}!', '{r} na si {n}!'], teach: ['Teach today', 'Turuan ngayon'], teachN: ['You teach {n} today', 'Tinuturuan mo si {n} ngayon'], teachP: ['Pick one person to teach each day. They learn twice as fast.', 'Pumili ng isang tuturuan bawat araw. Doble ang bilis nilang matuto.'], tomS: ['Starts tomorrow morning', 'Magsisimula bukas ng umaga'], boss1: ['Bong serves now. You are the boss!', 'Si Bong na ang magtitinda. Ikaw na ang boss!'],
  ask: ['Boss?', 'Boss?'], qhot: ['Boss, everyone wants {g} today! Shall we raise the price?', 'Boss, lahat gusto ng {g} ngayon! Itaas ba natin ang presyo?'], qslow: ['Boss, the {g} is moving slowly. Shall we lower the price?', 'Boss, mabagal ang {g}. Babaan ba natin ang presyo?'], qboat: ['Boss, a boat has {n} {g} for only ₱{p}. We are almost out!', 'Boss, may bangkang may {n} {g}, ₱{p} lang. Paubos na tayo!'], qboat2: ['Boss, a friend has {n} {g} for only ₱{p}. We are almost out!', 'Boss, may kaibigang may {n} {g}, ₱{p} lang. Paubos na tayo!'], qbulk: ['Boss, a small diner wants {n} {g} now, for ₱{p}. A little cheaper, but sure.', 'Boss, may karinderyang gusto ng {n} {g} ngayon, ₱{p}. Mas mura nang konti, pero sigurado.'], qsnack: ['Boss, snacks for the team? It is ₱{p}. We work faster when we are full!', 'Boss, merienda para sa team? ₱{p} lang. Mas mabilis kami pag busog!'],
  yhot: ['Raise it', 'Itaas'], yslow: ['Lower it', 'Babaan'], yboat: ['Buy them', 'Bilhin'], ybulk: ['Sell them', 'Ibenta'], ysnack: ['My treat!', 'Sagot ko!'], no: ['Not today', 'Huwag muna'], okA: ['Yes, boss!', 'Yes, boss!'], noA: ['Okay, boss.', 'Sige, boss.'], poorA: ['We do not have enough money yet, boss.', 'Kulang pa ang pera natin, boss.'],
  missB: ['Looked for but sold out: {l}', 'Hinanap pero ubos na: {l}'], leftB: ['Left over: {l}', 'Natira: {l}'], refN: ['Another order on the same day costs 25% more.', 'Mas mahal ng 25% ang dagdag na order sa araw ding iyon.'],
};
