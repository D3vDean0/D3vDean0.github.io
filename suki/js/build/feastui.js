// The screens for section upgrades, the fiesta sale, birthdays and the calendar of special days.
import { V } from '../core/stage.js';
import { ui, $, PIC, ICON } from '../core/ui.js';
import { snd } from '../core/audio.js';
import { burst } from '../core/fx.js';
import { t } from '../data/text.js';
import { num } from '../data/goals.js';
import { pic as goodPic } from '../phases/kit.js';
import { ITEMS, GOOD } from './data.js';
import { eventOf } from './hand.js';
import { ic } from './handui.js';
import * as B from './boss.js';
import * as sim from './sim.js';
import * as F from './feast.js';
import * as view from './view.js';
import { STYLE, on as worn, owns, wear } from './style.js';
const T = (k, v) => t(F.FT[k], v), peso = n => '₱' + num(Math.round(n)), gn = g => t(GOOD[g][2]), gp = g => PIC[g] || goodPic(g);
let c, P; export const open = ctx => { c = ctx; P = c.P; };
const back = () => `<button class="btn cream wide" data-x>${c.L('back')}</button>`;
// One panel for everything that grows inside the building: sections, new counters, and the style
let tab = 'sec';
export function ups(first, to) {
  if (to || first) tab = to || 'sec'; if (tab === 'new') return news(); if (tab === 'sty') return style();
  const ks = Object.keys(F.UPS).sort((a, b) => (b === first) - (a === first)), e = open3(`<p>${T('upsP')}</p>${ks.map(k => { const n = F.level(P, k), u = F.UPS[k][n], w = F.canUp(P, k); return `<div class="tm${w === 'none' ? ' lk' : ''}"><img alt="" src="${view.pic(k)}"><div><h3>${t(ITEMS[k].n)} <span class="st">${'★'.repeat(n)}<i>${'★'.repeat(2 - n)}</i></span></h3>${u ? `<p><b>${t(u.n)}.</b> ${t(u.d)}</p><p class="nwg"><img alt="" src="${gp(u.g)}">${T('newG', { g: gn(u.g) })}</p>` : `<p>${F.UPS[k].map(x => t(x.n)).join(', ')}</p>`}</div>${w === 'max' ? `<b class="in">${T('maxU')}</b>` : w === 'none' ? `<button class="btn cream" data-new>${T('noneU')}</button>` : `<button class="btn mango" data-up="${k}" ${w ? 'disabled' : ''}>${peso(u.cost)}</button>`}</div>`; }).join('')}`); e.querySelectorAll('[data-new]').forEach(b => b.onclick = () => { snd('tap'); ups(0, 'new'); });
  e.querySelectorAll('[data-up]').forEach(b => b.onclick = () => buy(b.dataset.up));
}
function open3(h) {
  const e = c.panel(`<h2>${T('up1')}</h2><div class="stb sl u3">${[['sec', 'tSec'], ['new', 'tNew'], ['sty', 'tSty']].map(([k, n]) => `<button data-tb="${k}" aria-pressed="${k === tab}"><b>${T(n)}</b></button>`).join('')}</div>${h}${back()}`);
  e.querySelectorAll('[data-tb]').forEach(b => b.onclick = () => { snd('tap'); ups(0, b.dataset.tb); }); if (P.done) e.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { snd('back'); ui.closeSheet(); c.evening(); }); return e;
}
function news() {
  const l = sim.still(P), big = l.filter(k => ITEMS[k].max), small = l.filter(k => !ITEMS[k].max), card = k => { const d = ITEMS[k], w = sim.canBuy(P, k); return `<div class="tm${w === 'level' ? ' lk' : ''}"><img alt="" src="${view.pic(k)}"><div><h3>${t(d.n)}</h3>${d.max ? `<p>${T('have', { n: sim.count(P, k), m: d.max })}</p>` : ''}</div>${w === 'level' ? `<b class="in">${c.L('level', { n: d.lvl })}</b>` : `<button class="btn mango" data-op="${k}" ${w ? 'disabled' : ''}>${peso(d.cost)}</button>`}</div>`; };
  const e = open3(`<p>${T(big.length ? 'newP' : 'allN')}</p>${big.map(card).join('')}${small.length ? `<h3>${T('more')}</h3>${small.map(card).join('')}` : ''}`); e.querySelectorAll('[data-op]').forEach(b => b.onclick = () => c.openNew(b.dataset.op));
}
function style() {
  const w = worn(P), e = open3(`<p>${T('styP')}</p>${Object.keys(STYLE).filter(p => p !== 'wall' || !P.ml).map(p => `<h3>${t(STYLE[p].n)}</h3><div class="sty">${Object.entries(STYLE[p].o).map(([k, o]) => { const own = owns(P, p, k); return `<button data-st="${p}:${k}" aria-pressed="${w[p] === k}" ${own || P.money >= o.c ? '' : 'disabled'}><i style="--a:${o.s[0]};--b:${o.s[1]}"></i><b>${t(o.n)}</b><small>${w[p] === k ? T('wearN') : own ? T('useN') : peso(o.c)}</small></button>`; }).join('')}</div>`).join('')}`);
  e.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { const [p, k] = b.dataset.st.split(':'), at = $('card').scrollTop, r = wear(P, p, k); if (!r) return snd('back'); snd(r > 1 ? 'win' : 'pop', 4); c.dress(); if (r > 1) c.up(sim.gainXp(P, 40)); c.save(); c.hud(); style(); $('card').scrollTop = at; });
}
async function buy(k) {
  if (c.busy()) return; const u = F.grow(P, k); if (!u) return snd('back'); ui.closeSheet(); c.save(); c.hud(); snd('shutter'); await c.sectionAt(k); if (P !== c.P || !c.live()) return; c.sync(); snd('chorus', 1); snd('win');
  for (const it of sim.stalls(P)) if (it.k === k) { const [x, z] = sim.mid(it); burst('spark', V(x, 2.6, z), 18, { wide: 3.4 }); } c.toast(T('upOk', { n: t(u.n), g: gn(u.g) }), 5000); c.up(sim.gainXp(P, 150)); c.check(); c.save(); c.again();
}
// ---- the fiesta sale
const own = () => Object.keys(F.UPS).filter(k => sim.stalls(P).some(s => s.k === k));
export const saleRow = () => F.today(P) !== 'fiesta' ? '' : `<p class="cmt">${T('saleQ')}</p><div class="stb sl">${own().map(k => `<button data-sl="${k}" aria-pressed="${F.onSale(P) === k}"><img alt="" src="${view.pic(k)}"><b>${t(ITEMS[k].n)}</b></button>`).join('')}</div>`;
export const wireSale = (e, then) => e.querySelectorAll('[data-sl]').forEach(b => b.onclick = () => { snd('pop', 4); F.setSale(P, b.dataset.sl); c.save(); then(); });
export function sale() { snd('tap'); const k = F.onSale(P), e = c.panel(`<h2>${t(F.SPECIAL.fiesta.n)}</h2>${saleRow()}${k ? `<p><b>${T('saleN', { s: t(ITEMS[k].n), n: P.sale.n, m: F.AIM, p: num(F.PRIZE) })}</b></p>` : ''}${back()}`, 'low'); wireSale(e, sale); }
// ---- a birthday
export function bday() {
  const b = F.birthday(P); if (!b || c.busy()) return; snd('tap'); const n = F.ready(P), l = F.left(b), who = c.name(b.id);
  c.panel(`<div class="tm"><img alt="" src="${PIC[b.id]}"><div><h3>${T('bdT', { who })}</h3><p>${T('bdP')}</p></div></div><div class="bdb">${Object.keys(b.need).map(g => { const q = b.got[g] || 0; return `<div class="${q >= b.need[g] ? 'ok' : ''}"><img alt="" src="${gp(g)}"><b>${gn(g)}</b><small>${q}/${b.need[g]}</small></div>`; }).join('')}</div>${l && !n ? `<p>${T('bdW')}</p>` : ''}${l ? `<button class="btn mango wide" id="bdF" ${n ? '' : 'disabled'}>${T('bdF', { n })}</button>` : `<button class="btn mango wide" id="bdG">${T('bdG', { p: peso(b.r) })}</button>`}${back()}`, 'low');
  if ($('bdF')) $('bdF').onclick = () => { if (F.pack(P)) { snd('paper'); snd('pop', 4); } c.save(); c.hud(); bday(); };
  if ($('bdG')) $('bdG').onclick = async () => { const x = F.deliver(P); if (!x) return; ui.closeSheet(); snd('coin'); c.hud(); c.save(); await c.party(x.id, [['player', ...F.FT.bdS.map(s => s.replace('{who}', who))], [x.id, ...F.PARTY[x.id].a, 'happy'], '+heart']); if (!c.live()) return; c.toast(`+${peso(x.r)}`, 2500); c.up(sim.gainXp(P, 80)); c.check(); c.save(); };
}
// ---- which special days are near
export function calendar(trial) {
  if (!F.on(P)) return ''; const l = []; if (F.today(P)) l.push([F.today(P), 0]); for (let d = 1; d < 8 && l.length < 3; d++) { const ev = eventOf(P.day + d); if (F.SPECIAL[ev]) l.push([ev, d]); }
  return `${trial ? `<h3>${T('tryD')}</h3><div class="wxt">${['calm', 'pay', 'fiesta'].map(k => `<button data-ev="${k}" aria-pressed="${(F.today(P) || 'calm') === k}">${ic(F.SPECIAL[k]?.ic || 'sun')}<b>${k === 'calm' ? T('usual') : t(F.SPECIAL[k].n)}</b></button>`).join('')}</div>` : ''}<h3>${T('days')}</h3>${l.map(([k, d]) => `<div class="wxb">${ic(F.SPECIAL[k].ic)}<div><b>${t(F.SPECIAL[k].n)}, ${d ? d > 1 ? T('inN', { n: d }) : T('tom') : T('now')}</b><p>${t(F.SPECIAL[k].h)}</p></div></div>`).join('')}`;
}
export const wireDays = (e, then) => e.querySelectorAll('[data-ev]').forEach(b => b.onclick = () => { snd('pop', 4); B.setEvent(P, b.dataset.ev); c.save(); c.hud(); then(); });
