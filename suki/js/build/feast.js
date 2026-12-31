// What keeps the Indoor Palengke growing: two upgrades for every section, and special days. Rules and texts, nothing here draws.
import { ITEMS, GOOD, HALL } from './data.js';
import * as B from './boss.js';
import * as sim from './sim.js';
// ---- upgrades. g: the new item a section can sell after the step
export const UPS = {
  isda: [{ cost: 11000, g: 'hipon', n: ['Live tanks', 'Buhay na isda'], d: ['Glass tanks with live shrimp.', 'Mga tangke na may buhay na hipon.'] }, { cost: 25000, g: 'pusit', n: ['Seafood bar', 'Seafood bar'], d: ['A big bed of ice with fresh squid.', 'Malaking higaan ng yelo na may sariwang pusit.'] }],
  gulay: [{ cost: 8500, g: 'pechay', n: ['Fresh mist', 'Malamig na ambon'], d: ['Cool mist keeps the leaves crisp. Sells bok choy.', 'Laging sariwa ang dahon. May pechay na.'] }, { cost: 19500, g: 'ampalaya', n: ['Farm corner', 'Bukid corner'], d: ['A green trellis with bitter melon from the hills.', 'Balag na may ampalaya galing bundok.'] }],
  rekado: [{ cost: 8500, g: 'luya', n: ['Spice wall', 'Pader ng rekado'], d: ['Little drawers full of spices and ginger.', 'Mga kahong puno ng rekado at luya.'] }, { cost: 19500, g: 'gata', n: ['Coconut press', 'Pigaan ng gata'], d: ['Fresh coconut milk, pressed while people watch.', 'Sariwang gata, pinipiga sa harap ng mamimili.'] }],
  prutas: [{ cost: 10000, g: 'pakwan', n: ['Cold display', 'Malamig na display'], d: ['Fruit on ice, with big sweet watermelon.', 'Prutas sa yelo, may malaking matamis na pakwan.'] }, { cost: 22500, g: 'halohalo', n: ['Mixed shaved ice bar', 'Halo-halo bar'], d: ['Tall cold glasses for hot days.', 'Malalamig na baso para sa mainit na araw.'] }],
  karinderya: [{ cost: 12500, g: 'lumpia', n: ['Bigger kitchen', 'Mas malaking kusina'], d: ['A real stove and a hood. Sells crispy spring rolls.', 'May totoong kalan. May malutong na lumpia.'] }, { cost: 25000, g: 'ginataan', n: ['Snack corner', 'Merienda corner'], d: ['A warm pot of sweet coconut milk stew all day.', 'Mainit at matamis na ginataan buong araw.'] }],
};
const BASE = {}; for (const k in UPS) BASE[k] = ITEMS[k].goods.slice();
export const level = (P, k) => P.hl && P.sec2?.[sim.sec(k)] || 0;
// The goods of each section follow the game that is open. Called whenever a game is loaded or a section grows
export function fit(P) { for (const k in UPS) ITEMS[k].goods = [...BASE[k], ...UPS[k].slice(0, level(P, k)).map(u => u.g)]; if (P.boss) for (const it of sim.stalls(P)) B.goods(it); }
export const canUp = (P, k) => { const u = UPS[k][level(P, k)]; return !u ? 'max' : !P.hl || !P.boss ? 'hall' : !sim.stalls(P).some(s => s.k === k) ? 'none' : P.money < u.cost ? 'poor' : ''; };
export function grow(P, k) { // the first batch of the new item is part of the price
  if (canUp(P, k)) return 0; const u = UPS[k][level(P, k)]; P.money -= u.cost; (P.sec2 ||= {})[k] = level(P, k) + 1; fit(P); const it = sim.stalls(P).find(s => s.k === k); B.add(P, it, u.g, Math.max(0, Math.min(8, sim.cap(it) - it.stock)), GOOD[u.g][1]); return u;
}
export const NEW = new Set(Object.values(UPS).flat().map(u => u.g)); // people are curious about these
export const steps = P => Object.keys(UPS).reduce((s, k) => s + level(P, k), 0), grown = P => Object.keys(UPS).filter(k => level(P, k)).length;
// ---- special days
export const on = P => !!P.hl && !!P.boss;
export const SPECIAL = {
  pay: { ic: 'coin', n: ['Payday rush', 'Sahod rush'], h: ['Many more shoppers come, buy more, and accept higher prices.', 'Mas maraming mamimili, mas marami ang bibilhin, at okay ang mas mataas na presyo.'] },
  fiesta: { ic: 'star', n: ['Festival sale', 'Pista sale'], h: ['Put one section on sale. Almost everyone will stop there.', 'I-sale ang isang section. Halos lahat ay dadaan doon.'] },
};
export const today = P => on(P) && SPECIAL[P.ev] ? P.ev : null;
export const PRIZE = 1500, AIM = 30;
export const onSale = P => today(P) === 'fiesta' && P.sale?.d === P.day ? P.sale.k : null;
export function setSale(P, k) { if (today(P) !== 'fiesta') return 0; P.sale = { d: P.day, k, n: P.sale?.d === P.day ? P.sale.n : 0, won: P.sale?.d === P.day ? P.sale.won : 0 }; mark(P); return 1; }
export function mark(P) { const k = onSale(P); for (const it of sim.stalls(P)) if (k && sim.sec(it.k) === k) it.sale = .8; else delete it.sale; }
export function count(P, it, n = 1) { if (!it.sale || !onSale(P)) return; const s = P.sale; s.n += n; P.n.promo = (P.n.promo || 0) + n; if (s.n >= AIM && !s.won) { s.won = 1; P.money += PRIZE; P.today.other += PRIZE; P.prize = 1; } }
// ---- a suki's birthday. The order waits for as long as it takes, and can be filled bit by bit
export const PARTY = {
  nita: { l: [['noodles', 4], ['hipon', 2], ['bawang', 2], ['pechay', 2], ['bangus', 2], ['kalabasa', 2]], a: ['Noodles for long life! And my husband will NOT hide it this time.', 'Pancit para sa mahabang buhay! At HINDI na ito itatago ng asawa ko.'] },
  boyet: { l: [['bangus', 3], ['talong', 3], ['softdrink', 4], ['suka', 2], ['pusit', 2]], a: ['Beach grill with the whole shop, boss! Everyone is invited!', 'Ihaw-ihaw kasama ang buong talyer, boss! Imbitado ang lahat!'] },
  lola: { l: [['saging', 4], ['gata', 2], ['galunggong', 2], ['kalabasa', 2], ['kape', 2]], a: ['I only wanted something simple, child. But look at all this!', 'Simple lang sana ang gusto ko, anak. Pero tingnan mo ito!'] },
  gino: { l: [['tilapia', 3], ['lumpia', 3], ['softdrink', 4], ['sardinas', 3], ['sinangag', 2]], a: ['A real feast for the dorm! Thank you!', 'Totoong handaan sa dorm! Salamat po!'] },
  tonton: { l: [['sorbetes', 4], ['mangga', 2], ['juice', 3], ['halohalo', 2], ['saging', 3]], a: ['ICE CREAM! This is the best birthday in the WHOLE world!', 'SORBETES! Ito ang pinakamasayang birthday sa BUONG mundo!'] },
  bebang: { l: [['tilapia', 4], ['kamatis', 3], ['sibuyas', 2], ['mantika', 2], ['luya', 2]], a: ['For once, someone else did the marketing for me!', 'Sa wakas, may namili naman para sa akin!'] },
};
export const GUESTS = Object.keys(PARTY), sells = (P, g) => sim.shops(P).filter(it => sim.def(it).goods.includes(g));
export function birthday(P) { // the next one, when its day has come
  if (!on(P)) return null; if (P.bd) return P.bd; if (P.day < (P.bdAt || 0)) return null; const id = GUESTS[(P.bdN || 0) % GUESTS.length], l = PARTY[id].l.filter(([g]) => sells(P, g).length).slice(0, 4); if (l.length < 2) return null;
  return P.bd = { id, need: Object.fromEntries(l), got: {}, r: Math.round(l.reduce((s, [g, n]) => s + GOOD[g][0] * n, 0) * 1.8 / 10) * 10 };
}
export const left = b => Object.keys(b.need).reduce((s, g) => s + b.need[g] - (b.got[g] || 0), 0);
export const stockOf = (P, g) => sells(P, g).reduce((s, it) => s + (B.goods(it)[g] || 0), 0);
export const ready = P => P.bd ? Object.keys(P.bd.need).reduce((s, g) => s + Math.min(P.bd.need[g] - (P.bd.got[g] || 0), stockOf(P, g)), 0) : 0;
export function pack(P) { // puts whatever is in stock into the box
  const b = P.bd; let n = 0, c = 0; if (!b) return 0; for (const g in b.need) while ((b.got[g] || 0) < b.need[g]) { const it = sells(P, g).sort((x, y) => y.g[g] - x.g[g])[0]; if (!it || !it.g[g]) break; it.g[g]--; c += it.c[g]; B.recount(it); b.got[g] = (b.got[g] || 0) + 1; n++; } P.today.cost += Math.round(c); return n;
}
export function deliver(P) { const b = P.bd; if (!b || left(b)) return null; P.money += b.r; P.today.sales += b.r; P.today.orders++; P.today.by.bday = (P.today.by.bday || 0) + b.r; P.n.bday = (P.n.bday || 0) + 1; const s = (P.sk ||= {})[b.id] ||= { hearts: 0, knows: {}, c: 0 }; s.hearts += 3; P.bdN = (P.bdN || 0) + 1; P.bdAt = P.day + 4; P.bd = null; sim.addFeel(P, 'fresh', 4); return b; }
export const FT = {
  ups: ['Section upgrades', 'Pagandahin ang section'], upsP: ['Each step changes how a section looks and adds a new item to sell.', 'Bawat hakbang ay nagpapaganda sa section at may bagong paninda.'], upsB: ['Upgrade this section', 'Pagandahin ang section'], upsS: ['See', 'Tingnan'], newG: ['New: {g}', 'Bago: {g}'], maxU: ['Complete', 'Kumpleto na'], noneU: ['Open it', 'Buksan'], up1: ['Upgrade', 'Upgrade'], tSec: ['Sections', 'Section'], tNew: ['Open new', 'Magbukas'], tSty: ['Style', 'Ayos'], newP: ['Tap one to open it. It goes to its own place by itself.', 'Pindutin para buksan. Kusa itong pupunta sa puwesto nito.'], allN: ['Every counter and shelf is open. Your market is complete!', 'Bukas na ang lahat ng counter at estante. Kumpleto na ang palengke mo!'], more: ['Small touches', 'Pampaganda'], have: ['{n} of {m} open', '{n} sa {m} ang bukas'], styP: ['Pay once, then change it any time.', 'Isang beses lang babayaran, tapos puwedeng palitan kahit kailan.'], wearN: ['In use', 'Gamit na'], useN: ['Use', 'Gamitin'], isNew: ['{n} is open!', 'Bukas na ang {n}!'], upOk: ['Ready: {n}! You can now sell {g}.', 'Handa na: {n}! Puwede ka nang magtinda ng {g}.'],
  days: ['Special days', 'Mga espesyal na araw'], inN: ['in {n} days', 'sa loob ng {n} araw'], tom: ['tomorrow', 'bukas'], now: ['today', 'ngayon'], tryD: ['Test market only: try each special day', 'Para sa test palengke lang: subukan ang espesyal na araw'], usual: ['Usual day', 'Karaniwang araw'],
  saleQ: ['Which section is on sale? Prices there go down by 20%.', 'Aling section ang naka-sale? Bababa nang 20% ang presyo roon.'], saleN: ['On sale: {s}. Sold: {n} of {m}, prize ₱{p}', 'Naka-sale: {s}. Nabenta: {n} sa {m}, premyo ₱{p}'], saleW: ['The town loved your festival sale! Prize: +₱{p}', 'Nagustuhan ng bayan ang pista sale mo! Premyo: +₱{p}'], saleE: ['Festival sale: {n} items sold', 'Pista sale: {n} ang nabenta'], pickS: ['Choose a sale', 'Pumili ng i-sale'],
  bday: ['Birthday', 'Birthday'], bdT: ['{who} has a birthday!', 'Birthday ni {who}!'], bdP: ['No rush. Add what you have now, and finish on any day.', 'Walang madalian. Ilagay ang meron ka, at tapusin kahit anong araw.'], bdF: ['Put in what we have: {n}', 'Ilagay ang meron tayo: {n}'], bdG: ['Give the box for {p}', 'Ibigay ang kahon, {p}'], bdW: ['Refill the missing items, then come back.', 'I-refill ang kulang, tapos bumalik dito.'], bdS: ['Happy birthday, {who}! I packed everything myself.', 'Happy birthday, {who}! Ako mismo ang nag-empake.'], bdN: ['Birthday order for {who}', 'Birthday order para kay {who}'],
};
