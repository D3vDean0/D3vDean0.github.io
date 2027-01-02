// The Stock screen: what every stall has left, the supplier of each stall, and one order slip for all of them.
import { wide } from '../core/stage.js';
import { ui, $, PIC } from '../core/ui.js';
import { snd } from '../core/audio.js';
import { t } from '../data/text.js';
import { num } from '../data/goals.js';
import { pic as goodPic } from '../phases/kit.js';
import { GOOD, GATE } from './data.js';
import * as B from './boss.js';
import * as h from './hand.js';
import * as hand from './handui.js';
import * as boss from './bossui.js';
import * as sim from './sim.js';
import * as KD from './kinds.js';
import * as kui from './kindsui.js';
import * as truck from './truck.js';
import { i as pc } from './icons.js';
export const KT = {
  stock: ['Stock', 'Stock'], order: ['Order', 'Order'], back: ['Back to stock', 'Bumalik'], send: ['Send order', 'Ipadala'], openM: ['Open the market', 'Buksan ang palengke'], mine: ['My order', 'Order ko'], dlv: ['Delivery', 'Delivery'], free: ['Free', 'Libre'], tot: ['Total', 'Kabuuan'],
  low: ['Low', 'Paubos'], out: ['Sold out', 'Ubos'], none: ['Empty', 'Wala pa'], way: ['{n} coming', '{n} parating'], left: ['{n} left', '{n} ang natira'], each: ['{p} each', '{p} bawat isa'], kilo: ['{p} a kilo', '{p} ang kilo'], kg: ['{n} kg', '{n} kg'], cheap: ['cheap', 'mura'], dear: ['pricey', 'mahal'],
  sells: ['sells for {p}', 'benta {p}'], buy1: ['{n} buys this', 'Ito ang binibili ni {n}'], buy2: ['{n} and {m} buy this', 'Ito ang binibili nina {n} at {m}'],
  prices: ['Prices and sellers', 'Presyo at tindera'], pricesH: ['Prices', 'Presyo'], ador: ['Ask Uncle Ador', 'Tanungin si Mang Ador'], mgr: ['Managers plan all', 'Managers na ang bahala'], same: ['Same as yesterday', 'Gaya kahapon'], fill: ['Fill what is low', 'Punuin ang paubos'], full: ['Everything is well stocked', 'May laman pa lahat'],
  when: ['The truck comes before you open.', 'Darating ang truck bago ka magbukas.'], soon: ['The truck comes right away. Same-day orders cost 25% more.', 'Darating agad ang truck. Mas mahal ng 25% ang dagdag na order.'], soonA: ['The truck comes right away.', 'Darating agad ang truck.'], once: ['The boats come once a day. Order more fish tomorrow.', 'Isang beses lang sa isang araw ang mga bangka. Um-order ulit bukas.'], nothing: ['Nothing on the list yet. Tap + to add goods.', 'Wala pang laman. Pindutin ang + para magdagdag.'], space: ['Space used: {n} of {m}', 'Lamang espasyo: {n} sa {m}'], poor: ['Not enough money for more.', 'Kulang na ang pera para sa dagdag.'], lend: ['Uncle Teroy lends you ₱{n} for today.', 'Pinahiram ka ni Mang Teroy ng ₱{n}.'],
  chipIn: ['Your truck is on the way', 'Parating na ang truck'], chipInP: ['{n} crates', '{n} kahon'], chipIn1: ['1 crate', '1 kahon'], chipAt: ['Your order is here!', 'Nandito na ang order mo!'], chipAtP: ['Your team is filling the stalls', 'Pinupuno na ng team ang mga puwesto'], tag: ['On the way', 'Parating na'],
};
// Who brings what. Each section of the market has its own supplier
export const WHO = { isda: ['teroy', ['Fish dealer', 'Isda'], '#4a90e2'], rekado: ['nita', ['Spices', 'Rekado'], '#3a9c84'], gulay: ['kardo', ['Vegetable farmer', 'Gulay'], '#43a457'], prutas: ['dindo', ['Fruit', 'Prutas'], '#e8735f'], karinderya: ['bebang', ['Cooked food', 'Lutong ulam'], '#c97b3d'], shelf: ['caloy', ['Spice shelf', 'Estante ng rekado'], '#8a6bb5'], shelf2: ['caloy', ['Grocery shelf', 'Estante ng grocery'], '#8a6bb5'], fridge: ['caloy', ['Fridge', 'Refrigerator'], '#4b9fb8'] };
const T = (k, v) => t(KT[k], v), peso = n => '₱' + num(Math.round(n)), cap1 = s => s[0].toUpperCase() + s.slice(1), gn = g => t(GOOD[g][2]), gp = g => PIC[g] || goodPic(g), kg = n => (Math.round(n * 10) / 10).toString();
const VAN = `<svg viewBox="0 0 48 48"><g stroke="#5e3f45" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"><path d="M18 12h26v22H18z" fill="url(#gB)"/><path d="M18 12c4-4 22-4 26 0v4H18z" fill="url(#gR)"/><path d="M4 34V24l5-8h9v18z" fill="url(#gR)"/><path d="M9 24l3-5h4v5z" fill="#dff4f8"/><circle cx="13" cy="36" r="5" fill="#fff6df"/><circle cx="35" cy="36" r="5" fill="#fff6df"/></g></svg>`;
export const BOX = `<svg viewBox="0 0 48 48"><g stroke="#5e3f45" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"><path d="M11 20c0-7 6-10 10-7 2-6 11-6 12 1 5-1 7 3 6 7z" fill="url(#gL)"/><circle cx="18" cy="17" r="5" fill="url(#gR)"/><path d="M6 20h36l-2 22H8z" fill="url(#gW)"/><path d="M7 27h34M8 35h32"/><path d="M14 20v22M34 20v22" stroke-width="2"/></g></svg>`;
let c, P, q = {}, tab = 'isda', page = '', lent = 0;
export const open = ctx => { c = ctx; P = c.P; q = {}; page = ''; truck.open(Object.assign({}, c, { idle, landed })); dom(); };
const byHand = () => h.hand(P) && h.iced(P);
export const on = () => !!c && (B.boss(P) || byHand()); // from the first fish stall on
export const label = () => T('stock'), coming = truck.coming;
const idle = () => c.live() && c.calm();
// ---- what the screens show: sections, and the goods in them. In Part 2 the fish is counted in kilos
const early = () => byHand() ? !P.bought : !P.planned;
function rows() {
  if (byHand()) return [{ k: 'isda', items: [h.place(P)], n: h.kilos(P), m: h.room(P), goods: h.KINDS.map(g => ({ g, n: h.kilos(P, g), par: h.room(P) / 3, way: 0, u: P.h.cost[g], x: P.h.cost[g] / h.FISH[g].c })) }];
  const o = []; for (const it of sim.shops(P)) { B.goods(it); const k = sim.sec(it.k); let s = o.find(r => r.k === k); if (!s) o.push(s = { k, items: [], n: 0, m: 0, goods: [] }); s.items.push(it); s.n += it.stock + B.due(P, it); s.m += sim.cap(it); const l = sim.def(it).goods; for (const g of l) { let r = s.goods.find(y => y.g === g); if (!r) s.goods.push(r = { g, n: 0, par: 0, way: 0, u: B.rate(P, g, it), x: P.mk?.[g] || 1 }); r.n += it.g[g] || 0; r.way += B.due(P, it, g); r.par += sim.cap(it) / l.length; } }
  const ord = Object.keys(WHO); return o.sort((a, b) => ord.indexOf(a.k) - ord.indexOf(b.k)).map(s => { s.items.sort((a, b) => sim.def(b).goods.length - sim.def(a).goods.length); return s; });
}
const qty = (s, g) => byHand() ? q[g] || 0 : s.items.reduce((a, it) => a + (q[it.id]?.[g] || 0), 0), added = s => s.goods.reduce((a, r) => a + qty(s, r.g), 0);
const total = () => byHand() ? h.bill(P, q) : B.total(P, q), free = it => B.room(P, it) - Object.values(q[it.id] || {}).reduce((a, b) => a + b, 0);
const canAdd = (s, r) => total() + r.u <= P.money && (byHand() ? s.n + added(s) + 1 <= s.m + .5 : s.items.some(it => sim.def(it).goods.includes(r.g) && free(it) > 0));
function add(s, r, up) { // three at a time, or one kilo
  for (let i = byHand() ? 1 : 3; i--;) { if (up ? !canAdd(s, r) : !qty(s, r.g)) return; if (byHand()) { q[r.g] = (q[r.g] || 0) + (up ? 1 : -1); continue; } const l = s.items.filter(it => up ? sim.def(it).goods.includes(r.g) && free(it) > 0 : q[it.id]?.[r.g]).sort((a, b) => up ? free(b) - free(a) : q[b.id][r.g] - q[a.id][r.g]), o = q[l[0].id] ||= {}; o[r.g] = (o[r.g] || 0) + (up ? 1 : -1); }
}
const low = r => r.n + r.way < r.par / 3, mark = r => r.n < (byHand() ? .05 : 1) ? r.way ? '' : early() ? 'none' : 'out' : low(r) ? 'lw' : '';
// A whole list at once. want(it): how much of each good a stall should have
function list(want) {
  q = {}; if (byHand()) { for (const k of h.KINDS) q[k] = Math.max(0, Math.round(want(k))); const s = rows()[0]; while (s.n + added(s) > s.m + .5 || h.bill(P, q) > P.money) { const g = h.KINDS.filter(k => q[k]).sort((a, b) => q[b] - q[a])[0]; if (!g) break; q[g]--; } return; }
  for (const it of sim.shops(P)) { const w = want(it), o = q[it.id] = {}; for (const g of sim.def(it).goods) o[g] = Math.max(0, (w[g] || 0) - (it.g[g] || 0) - B.due(P, it, g)); while (free(it) < 0) { const g = Object.keys(o).sort((a, b) => o[b] - o[a])[0]; o[g]--; } }
  while (total() > P.money) { let m = null; for (const id in q) for (const g in q[id]) if (q[id][g] && (!m || q[id][g] > q[m[0]][m[1]])) m = [id, g]; if (!m) break; q[m[0]][m[1]]--; } // a thin wallet takes a little from everything
}
const fillLow = () => list(byHand() ? k => { const r = rows()[0].goods.find(x => x.g === k); return low(r) ? r.par - r.n : 0; } : it => { const l = sim.def(it).goods, p = Math.floor(sim.cap(it) / l.length), o = {}; for (const g of l) { const n = it.g[g] + B.due(P, it, g); o[g] = n < p / 3 ? p : n; } return o; });
const before = () => byHand() ? P.fq : sim.shops(P).some(it => it.y && Object.keys(it.y).length);
// ---- the screens
export function show(k) { if (c.busy() || P.done) return; lent = 0; if (byHand() && !P.bought && P.money < 150 && h.kilos(P) < 2) { lent = 150 - P.money; P.money = 150; c.hud(); } if (!truck.coming() && early()) q = {}; if (k) { tab = k; return order(); } stock(); }
const shut = () => { snd('back'); page = ''; ui.closeSheet(); if (early()) (byHand() ? hand : boss).hush(); c.save(); c.hud(); };
const frame = (ic, ti, cost, body, foot, cls) => { const same = page === cls, old = $('card').querySelector('.skB'), y = same && old ? [...old.querySelectorAll('[data-sc]')].concat(old).map(e => e.scrollTop) : null; page = cls; const e = c.panel(`<div class="skH"><i>${ic}</i><h2>${ti}</h2>${c.purse(cost)}<button class="skX" id="skX" aria-label="${c.L('back')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></button></div><i class="skL"></i><div class="skB">${body}</div><div class="skF">${foot}</div>`, 'skc ' + cls); if (y) { const n = e.querySelector('.skB'); [...n.querySelectorAll('[data-sc]')].concat(n).forEach((o, i) => { o.scrollTop = y[i] || 0; }); } $('skX').onclick = shut; return e; };
const face = id => `<img class="fc" alt="" src="${PIC[id]}">`, cnt = n => byHand() ? kg(n) : n;
const news = () => `<div class="skN">${byHand() ? hand.today(P.h.ev) + `<p class="cmt">${t(h.HT.come, { n: h.total(P) })}</p>` : boss.today()}${lent ? `<p class="cmt"><b>${T('lend', { n: lent })}</b></p>` : ''}</div>`;
function stock() {
  const l = rows(), e0 = early(), once = byHand() && !e0, any = l.some(s => s.goods.some(low)), smart = !byHand() && (P.hl ? 'mgr' : P.crew.includes('ador') ? 'ador' : '');
  const e = frame(BOX, T('stock'), 0, `${news()}<div class="skG n${Math.min(4, l.length)}">${l.map(s => `<section style="--c:${WHO[s.k][2]}"><header>${face(WHO[s.k][0])}<span><h3>${t(sim.def(s.items[0]).n)}</h3><small>${c.name(WHO[s.k][0])} · ${cnt(s.n)}/${s.m}</small></span>${once ? '' : `<button class="btn cream" data-o="${s.k}">${T('order')}</button>`}</header>${s.goods.map(r => { const m = mark(r); return `<div class="skR ${m}"><img alt="" src="${gp(r.g)}"><div><p><b>${cap1(gn(r.g))}</b>${KD.inSeason(P, r.g) && !byHand() ? `<em class="sea">${t(KD.KT.sea)}</em>` : ''}${m ? `<em>${T(m === 'lw' ? 'low' : m)}</em>` : r.way ? `<em class="way">${T('way', { n: r.way })}</em>` : ''}</p><div><i><u style="width:${Math.min(100, r.n / r.par * 100)}%"></u></i><span>${byHand() ? T('kg', { n: kg(r.n) }) : r.n}</span></div></div></div>`; }).join('')}</section>`).join('')}</div>`,
    `<button class="btn cream" id="skP">${T(byHand() ? 'pricesH' : 'prices')}</button>${once ? `<span>${T('once')}</span>` : `${smart ? `<button class="btn cream" id="skA">${smart === 'ador' ? face('ador') : ''}${T(smart)}</button>` : ''}${e0 && before() ? `<button class="btn cream" id="skS">${T('same')}</button>` : ''}${any ? `<button class="btn mango" id="skO">${T('fill')}</button>` : e0 ? `<button class="btn mango" id="skO">${T('openM')}</button>` : `<button class="btn mango" disabled>${T('full')}</button>`}`}`, 'skS');
  const kd = !byHand() && !P.gate && sim.stalls(P).find(i => KD.canPick(P, i)); if (kd) { e.querySelector('.skH h2').insertAdjacentHTML('afterend', `<button class="btn cream skK" id="skKd">${t(KD.KT.pickS)}</button>`); $('skKd').onclick = () => { page = ''; kui.choose(kd, () => { q = {}; stock(); }); }; }
  e.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { snd('tap'); tab = b.dataset.o; order(); }); const go = f => () => { snd('paper'); f(); const s = rows().find(x => added(x)); if (s) tab = s.k; order(); };
  $('skP').onclick = () => { snd('tap'); page = ''; byHand() ? prices() : boss.plan(stock); }; if ($('skA')) $('skA').onclick = go(() => list(it => B.clever(P, it))); if ($('skS')) $('skS').onclick = go(() => list(byHand() ? k => P.fq[k] : it => B.usual(P, it))); if ($('skO')) $('skO').onclick = any ? go(fillLow) : send;
}
function prices() { const e = c.panel(`<h2>${T('pricesH')}</h2><div class="buys">${h.KINDS.map(k => `<div class="byr"><img alt="" src="${PIC[k]}"><div><h3>${t(h.FISH[k].n)}</h3><p>${T('kilo', { p: peso(h.FISH[k].s * h.TIER[P.board?.[k] || 'fair']) })}</p></div><div class="pseg">${Object.keys(h.TIER).map(x => `<button data-b="${k}:${x}" aria-pressed="${(P.board?.[k] || 'fair') === x}">${t(h.HT['b_' + x])}</button>`).join('')}</div></div>`).join('')}</div><p class="cmt">${t(B.BT.tip)}</p><button class="btn mango wide" id="skK">${T('back')}</button>`, 'buyc'); e.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const [k, x] = b.dataset.b.split(':'); (P.board ||= {})[k] = x; snd('pop', 3); prices(); }); $('skK').onclick = () => { snd('back'); c.save(); stock(); }; }
// The regulars whose taste you have learned. A big order is known to all: the day's hint says it
const fans = g => !byHand() ? [] : Object.keys(h.LIKE).filter(id => { const l = h.LIKE[id]; return l.big ? P.h.ev === 'order' && l.f === g : P.know?.[id] && (P.h.ev === 'pay' && l.pay || l).f === g; });
const likes = g => { const l = fans(g), a = l.map(c.name); return l.length ? `<div class="fan">${l.map(face).join('')}<span>${l.length > 1 ? T('buy2', { n: a.slice(0, -1).join(', '), m: a.at(-1) }) : T('buy1', { n: a[0] })}</span></div>` : ''; };
const sale = (s, g) => byHand() ? h.FISH[g].s * h.TIER[P.board?.[g] || 'fair'] : sim.price(s.items.find(it => sim.def(it).goods.includes(g)), g);
function order() {
  const l = rows(), s = l.find(x => x.k === tab) || l[0]; tab = s.k; const c0 = total(), e0 = early(), n = l.reduce((a, x) => a + added(x), 0), full = s.n + added(s) >= s.m, poor = !full && s.goods.some(r => c0 + r.u > P.money), ready = byHand() ? n || h.kilos(P) >= .1 : e0 || n;
  const e = frame(VAN, T('order'), c0, `<div class="skT" data-sc>${l.map(x => `<button data-k="${x.k}" aria-pressed="${x === s}">${face(WHO[x.k][0])}<span><b>${c.name(WHO[x.k][0])}</b><small>${t(WHO[x.k][1])}</small></span></button>`).join('')}</div>
<div class="skM" data-sc><div class="skW">${face(WHO[s.k][0])}<div class="skN">${byHand() ? hand.today(P.h.ev) : boss.today()}</div></div>${s.goods.map((r, i) => `<div class="skO"><img alt="" src="${gp(r.g)}"><div><p><b>${cap1(gn(r.g))}</b>${KD.inSeason(P, r.g) && !byHand() ? `<em class="sea">${t(KD.KT.sea)}</em>` : r.x < .92 ? `<em>${T('cheap')}</em>` : r.x > 1.08 ? `<em class="dr">${T('dear')}</em>` : ''}</p>${byHand() ? `<small>${t(h.FISH[r.g].d)}</small>` : ''}<small><b>${byHand() ? T('kilo', { p: peso(r.u) }) : T('each', { p: peso(r.u) }).replace(/^(\S+) (.*)/, '$1<i> $2</i>')}, ${T('sells', { p: peso(sale(s, r.g)) })}</b> · ${T('left', { n: byHand() ? T('kg', { n: kg(r.n) }) : r.n + r.way })}</small>${likes(r.g)}</div><div class="stp"><button data-m="${i}" aria-label="−" ${qty(s, r.g) ? '' : 'disabled'}>−</button><output>${qty(s, r.g)}</output><button data-p="${i}" aria-label="+" ${canAdd(s, r) ? '' : 'disabled'}>+</button></div></div>`).join('')}<p class="cmt">${T('space', { n: cnt(s.n + added(s)), m: s.m })}${poor ? `. <b>${T('poor')}</b>` : ''}</p></div>
<div class="skI"><h3>${T('mine')}</h3><div data-sc>${n ? l.filter(added).map(x => `<div class="sl">${face(WHO[x.k][0])}<div>${x.goods.filter(r => qty(x, r.g)).map(r => `<p><span>${byHand() ? T('kg', { n: qty(x, r.g) }) : qty(x, r.g)} ${gn(r.g)}</span><b>${peso(qty(x, r.g) * r.u)}</b></p>`).join('')}</div></div>`).join('') : `<p class="cmt">${T('nothing')}</p>`}</div><p><span>${T('dlv')}</span><b>${T('free')}</b></p><p class="tt"><span>${T('tot')}</span><b>${peso(c0)}</b></p></div>`,
    `<button class="btn cream" id="skK">${T('back')}</button><span>${VAN}${T(e0 ? 'when' : P.crew.includes('ador') ? 'soonA' : 'soon')}</span><button class="btn mango" id="skG" ${ready ? '' : 'disabled'}>${T(n || !e0 ? 'send' : 'openM')}</button>`, 'skD' + (l.length < 2 ? ' one' : ''));
  e.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { snd('tap'); tab = b.dataset.k; order(); }); e.querySelectorAll('[data-p],[data-m]').forEach(b => b.onclick = () => { const up = b.dataset.p !== undefined; add(s, s.goods[b.dataset.p ?? b.dataset.m], up); snd(up ? 'slap' : 'pop', 1); order(); });
  $('skK').onclick = () => { snd('back'); stock(); }; $('skG').onclick = send;
}
// ---- paid, and on the way
function jobs(l) { return l.filter(added).map(s => ({ k: s.goods.filter(r => qty(s, r.g)).sort((a, b) => qty(s, b.g) - qty(s, a.g))[0].g, it: s.items.find(it => byHand() || Object.values(q[it.id] || {}).some(Boolean)), ids: byHand() ? [] : s.items.map(it => it.id), n: byHand() ? added(s) : 0 })); }
function send() {
  const first = early(), l = jobs(rows()); if (byHand()) { if (!h.buy(P, q)) return snd('back'); if (l.length) P.fq = { ...q }; } else if (!B.send(P, q)) return snd('back');
  q = {}; page = ''; ui.closeSheet(); snd(l.length ? 'coin' : 'tap'); c.save(); c.hud(); const then = first ? byHand() ? hand.begin : boss.begin : null; if (!l.length) return then?.(); truck.call(l, first, then); if (first) c.look(); chip();
}
// One stall is filled from its tag or its panel
export function quick(it) { if (early()) { show(sim.sec(it.k)); return 1; } const n = B.need(P, it); if (!Object.keys(n).length) return 0; const keep = q; q = { [it.id]: n }; if (!B.send(P, q)) { q = keep; return 0; } truck.call([{ k: Object.keys(n).sort((a, b) => n[b] - n[a])[0], it, ids: [it.id], n: 0 }], 0); q = keep; snd('coin'); chip(); return 1; }
const landed = (it, n) => c.landed(it, byHand() ? T('kg', { n }) : n);
// The sign says Open market while the crates are carried in. A tap opens at once
export const rush = () => { if (!truck.coming()) return 0; snd('tap'); truck.skip(); return 1; };
export const over = () => { if (truck.out()) { truck.skip(); } };
export const clear = () => truck.clear(), atGate = () => truck.atGate();
let el; function dom() { el = $('pkDlv'); if (!el) { el = document.createElement('div'); el.id = 'pkDlv'; el.className = 'off'; $('pk').append(el); } el.h = ''; }
function chip() { const s = truck.state(), on = s && s.at !== 'off' && s.n; el.classList.toggle('off', !on); if (!on) return; const x = `${VAN}<span><b>${T(s.at === 'in' ? 'chipIn' : 'chipAt')}</b><small>${s.at === 'in' ? s.n > 1 ? T('chipInP', { n: s.n }) : T('chipIn1') : T('chipAtP')}</small></span>`; if (el.h !== x) { el.h = x; el.innerHTML = x; } }
export function tick(dt, t, show3, walk) { if (!c) return; if (P.done && truck.out() && truck.state().at !== 'off') truck.skip(); truck.tick(dt, t, show3, walk); chip(); }
export const button = () => BOX + `<span>${T('stock')}</span>` + (!early() && !byHand() && rows().some(s => s.goods.some(low)) ? '<q></q>' : '');
export const tagged = it => B.boss(P) && B.due(P, it) > 0, tagT = () => VAN + `<b>${T('tag')}</b>`;
