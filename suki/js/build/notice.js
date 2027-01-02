// Notices: word from the village, an empty stall, a boat at the pier. They also show while you serve, and nothing ever runs out.
import { ui, $, PIC } from '../core/ui.js';
import { snd } from '../core/audio.js';
import { t } from '../data/text.js';
import { num } from '../data/goals.js';
import { AREAS } from './data.js';
import * as sim from './sim.js';
import * as R from './rest.js';
import * as FE from './feast.js';
import * as VL from './village.js';
import * as truck from './truck.js';
import * as stk from './stockui.js';
import * as rest from './restui.js';
import * as boss from './bossui.js';
import * as KD from './kinds.js';
import { GOOD } from './data.js';
import { pic as goodPic } from '../phases/kit.js';
import { i as pc } from './icons.js';
const NT = {
  bell: ['Notices', 'Mga paalala'], listP: ['No rush. Everything here waits for you.', 'Walang madalian. Naghihintay lang ang mga ito.'], see: ['See', 'Tingnan'],
  after: ['It opens after this customer', 'Bubukas pagkatapos ng bumibili'],
  ord: ['{who} sent an order', 'May order si {who}'], ordS: ['{n} {g} for {p}', '{n} {g}, {p}'], ordN: ['{n} {g}. You have {h}', '{n} {g}. Mayroon kang {h}'],
  low: ['{s}: running low', '{s}: paubos na'], out: ['{s}: sold out', '{s}: ubos na'], lows: ['{n} stalls need goods', '{n} puwesto ang kailangang punuin'], lowS: ['Tap to order more', 'Pindutin para um-order'],
  wait: ['{s}: no seller', '{s}: walang tindero'], waitS: ['Tap to choose one, or a helper', 'Pindutin para pumili, o kumuha ng katulong'],
  boat: ['Fresh catch at the pier', 'May bagong huli sa pantalan'], boatS: ['Tap to collect it', 'Pindutin para kunin'],
  rest: ['No food ready at the beach', 'Wala pang luto sa dalampasigan'], restS: ['Tap to plan the dishes', 'Pindutin para maghanda'],
  bday: ['{who} has a birthday', 'Birthday ni {who}'], bdayS: ['There is a box to fill', 'May kahong pupunuin'],
  sale: ['It is festival day', 'Pista ngayon'], saleS: ['Pick a stall for the sale', 'Pumili ng puwesto para sa sale'],
  ask: ['{who} has a question', 'May tanong si {who}'], askS: ['Tap to answer', 'Pindutin para sumagot'],
  area: ['You can open a new place', 'Puwede ka nang magbukas ng bagong lugar'],
  dlv: ['Your order is here!', 'Nandito na ang order mo!'], dlvS: ['Your team is filling the stalls', 'Pinupuno na ng team ang mga puwesto'],
};
const T = (k, v) => t(NT[k], v), peso = n => '₱' + num(Math.round(n)), SHOW = 7;
const BELL = '<svg viewBox="0 0 48 48"><g stroke="#5e3f45" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"><circle cx="24" cy="39" r="4.500" fill="url(#gR)"/><path d="M24 6c9 0 13 7 13 15 0 7 2 10 5 13H6c3-3 5-6 5-13C11 13 15 6 24 6z" fill="url(#gG)"/><circle cx="24" cy="6.500" r="3" fill="url(#gG)"/></g><path d="M17 20c0-5 2-7.500 5-8.500" stroke="#fff" stroke-width="2.400" stroke-linecap="round" fill="none" opacity=".8"/></svg>';
// k: what it is, ids: what is new about it, once: only said, never kept in the list
let c, P, el, card, bell, list = [], told = {}, now = null, left = 0, gap = 0, scan = 0, was = 0, later = '', here = '', held = {};
export function open(ctx) {
  c = ctx; P = c.P; clear(); if (el) return;
  el = document.createElement('div'); el.id = 'nt'; el.className = 'off'; el.innerHTML = '<button id="ntBell" class="off"></button><button id="ntCard" class="off" aria-live="polite"></button>'; document.body.append(el);
  bell = $('ntBell'); card = $('ntCard'); bell.onclick = () => tap('list'); card.onclick = () => now && tap(now.k);
}
export function clear() { list = []; told = {}; now = null; left = gap = scan = 0; later = ''; held = {}; here = ''; if (el) { el.classList.add('off'); card.classList.add('off'); bell.classList.add('off'); } }
function find(dt) {
  const o = [], add = (k, pic, a, b, ids = [1], once) => o.push({ k, pic, a, b, ids: ids.map(String), once }), fc = id => `<img alt="" src="${PIC[id]}">`, nm = it => t(sim.def(it).n);
  if (!boss.on() || !P.planned || P.done) return o;
  const q = sim.order(P); if (q && !(here === 'village' && document.querySelector('#vg .job'))) { /* not the one in your basket */ const h = sim.inStock(P, q.k), g = c.L({ isda: 'gFish', rekado: 'gRek', gulay: 'gGul', prutas: 'gFru' }[q.k]); add('ord', fc(q.who), T('ord', { who: c.name(q.who) }), T(h < q.n ? 'ordN' : 'ordS', { n: q.n, g, h, p: peso(q.r) }), [[q.who, q.k, q.n, q.r].join()]); }
  const aq = boss.asker(); if (aq) add('ask', fc(aq), T('ask', { who: c.name(aq) }), T('askS'), [aq + P.day]);
  const b = FE.birthday(P); if (b) add('bday', fc(b.id), T('bday', { who: c.name(b.id) }), T('bdayS'), [b.id]);
  if (P.gate && FE.today(P) === 'fiesta' && !FE.onSale(P)) add('sale', pc('goal'), T('sale'), T('saleS'), [P.day]);
  for (const it of sim.stalls(P)) { held[it.id] = P.gate && it.stock && !sim.seller(P, it) ? (held[it.id] || 0) + dt : 0; } // for a few seconds, so nothing pops up while the player changes places
  const w = sim.stalls(P).find(it => held[it.id] > 4); if (w) add('wait', pc('people'), T('wait', { s: nm(w) }), T('waitS'), [w.id]);
  if (P.gate && P.min < 990) { const ador = P.crew.includes('ador'), l = sim.shops(P).filter(it => (ador ? !it.stock : it.stock < sim.cap(it) * .25) && !stk.tagged(it)); if (l.length) add('low', pc('bayong'), l.length > 1 ? T('lows', { n: l.length }) : T(l[0].stock ? 'low' : 'out', { s: nm(l[0]) }), T('lowS'), l.map(x => x.id)); }
  if (sim.boatIn(P)) add('boat', pc('fish'), T('boat'), T('boatS'), [P.day]);
  if (R.on(P) && P.gate && !R.plates(P) && P.min < R.closeAt(P) - 90) add('rest', pc('ulam'), T('rest'), T('restS'), [P.day]);
  for (const a in AREAS) if (!P.areas[a] && !P.seen['nt_' + a] && !sim.canOpen(P, a)) { add('area', pc('map'), T('area'), t(AREAS[a].n), [a], 1); break; }
  KD.keep(P); const nw = Object.keys(P.gs || {}).filter(g => !P.seen['g_' + g] && sim.stalls(P).some(i => KD.MORE[i.k]?.includes(g))); if (nw.length) add('good', `<img alt="" src="${goodPic(nw[0])}">`, nw.length > 1 ? t(KD.KT.newN, { n: nw.length }) : t(KD.KT.new1, { g: t(GOOD[nw[0]][2]) }), t(KD.KT.newS), nw, 1);
  const se = KD.seasonal(P); if (se.length && P.seen.sea !== P.sea.w) add('sea', `<img alt="" src="${PIC[se[0]] || goodPic(se[0])}">`, t(KD.KT.seaT), se.map(g => t(GOOD[g][2])).join(', '), [P.sea.w], 1);
  const s = truck.state(); if (here && s && s.n && s.at !== 'in' && s.at !== 'off') add('dlv', stk.BOX, T('dlv'), T('dlvS'), [1], 1);
  return o;
}
// Something is new when one of its ids was not told yet. What is over may be told again the next time
function fresh() { for (const k in told) { const x = list.find(y => y.k === k); if (!x) delete told[k]; else told[k] = told[k].filter(i => x.ids.includes(i)); } return list.find(x => x.ids.some(i => !told[x.k]?.includes(i))); }
// at: where the player is. open: nothing else is on the screen. serving: a customer is being served
export function tick({ at, open, serving, said }) {
  if (!el) return; const n0 = performance.now(), dt = Math.min(1, (n0 - was) / 1000); was = n0; /* real seconds: a card stays as long on a slow phone */ const vis = open || serving; here = at; el.classList.toggle('off', !vis); el.classList.toggle('sell', serving || at === 'desk'); el.classList.toggle('vill', at === 'village'); if (!vis) return;
  if ((scan -= dt) <= 0) { scan = .5; list = find(.5); const n = list.filter(x => !x.once).length; bell.classList.toggle('off', !n); put(bell, BELL + `<b>${n}</b>`); bell.setAttribute('aria-label', `${T('bell')}: ${n}`); if (now && !later) { const x = list.find(y => y.k === now.k); if (x) draw(x); else if (!now.once) left = 0; } }
  if (later && open && !serving) { const k = later; later = ''; hide(); return go(k); }
  if (now) { if ((left -= dt) <= 0 && !later) hide(); return; }
  if ((gap -= dt) > 0 || later || said && !serving) return; const x = fresh(); if (!x) return;
  told[x.k] = [...x.ids]; if (x.k === 'area') { P.seen['nt_' + x.ids[0]] = 1; } if (x.k === 'sea') P.seen.sea = P.sea.w; if (x.k === 'good') for (const g of x.ids) P.seen['g_' + g] = 1; left = SHOW; draw(x); card.classList.remove('off', 'go'); snd('note');
}
const put = (e, h) => { if (e.h !== h) { e.h = h; e.innerHTML = h; } };
function draw(x) { now = x; put(card, `<span class="p">${x.pic}</span><span><b>${x.a}</b><small>${x.b}</small></span>`); }
function hide() { now = null; gap = 1.5; card.classList.add('off'); }
function tap(k) {
  if (k === 'dlv') return hide(); snd('tap'); if (!el.classList.contains('off') && c.calm2()) { hide(); return go(k); }
  later = k; now ||= { k }; put(card, `<span class="p">${BELL}</span><span><b>${T('after')}</b></span>`); card.classList.remove('off'); card.classList.add('go'); // the customer comes first
}
function go(k) { if (k === 'list') return all(); const x = find(0).find(y => y.k === k); if (!x && k !== 'area' && k !== 'good' && k !== 'sea') return; c.act(k, x?.ids[0]); scan = 0; }
function all() { list = find(0).filter(x => !x.once); if (!list.length) return; const e = c.panel(`<h2>${T('bell')}</h2><p>${T('listP')}</p>${list.map(x => `<button class="ntr" data-nt="${x.k}"><span class="p">${x.pic}</span><span><b>${x.a}</b><small>${x.b}</small></span><i>${T('see')}</i></button>`).join('')}<button class="btn cream wide" data-x>${c.L('back')}</button>`); e.querySelectorAll('[data-nt]').forEach(b => b.onclick = () => { snd('tap'); ui.closeSheet(); go(b.dataset.nt); }); }
export const state = () => ({ now: now?.k, later, list: list.map(x => x.k), told });
