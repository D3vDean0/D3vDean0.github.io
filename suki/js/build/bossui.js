// The screens of a day as the boss: the morning plan, prices, small questions, and people who grow.
import { V } from '../core/stage.js';
import { ui, $, PIC } from '../core/ui.js';
import { snd } from '../core/audio.js';
import { burst } from '../core/fx.js';
import { t } from '../data/text.js';
import { num } from '../data/goals.js';
import { pic as goodPic } from '../phases/kit.js';
import { ITEMS, GOOD, CREW } from './data.js';
import { EVENTS, eventOf } from './hand.js';
import { evt, ic } from './handui.js';
import { sky, skyOf, WX } from './sky.js';
import * as B from './boss.js';
import * as sim from './sim.js';
import * as F from './rest.js';
import * as crowd from './shoppers.js';
import * as view from './view.js';
import * as fx from './feastui.js';
import { SPECIAL, on as fest } from './feast.js';
const T = (k, v) => t(B.BT[k], v), peso = n => '₱' + num(Math.round(n)), gn = g => t(GOOD[g][2]), gp = g => PIC[g] || goodPic(g);
let c, P, later = 0, tab = 0, q = {}, self = 0;
export const open = ctx => { c = ctx; P = c.P; later = 0; q = {}; };
export const on = () => !!c && B.boss(P);
export const label = () => T('planB');
export const fresh = () => { later = 0; q = {}; };
const day = (ev, small) => { const s = fest(P) && SPECIAL[ev]; return evt((s || EVENTS[ev]).ic, (small ? small + ': ' : '') + t((s || EVENTS[ev]).n), t(s ? s.h : B.HINT[ev])); };
const wxl = k => `<p class="wxl">${ic(WX[k].ic)}<span><b>${t(WX[k].n)}.</b> ${t(WX[k].h)}</span></p>`;
const seg = (it, g) => `<div class="pseg">${['low', 'fair', 'high'].map(k => `<button data-pr="${g}:${k}" aria-pressed="${(it.ti?.[g] || 'fair') === k}">${T('t' + k)}</button>`).join('')}</div>`;
const segs = (e, it, then) => e.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => { const [g, k] = b.dataset.pr.split(':'); B.tier(it, g, k); snd('pop', 3); then(); });
// ---- the morning
export function tick() {
  if (P.newBoss) { P.newBoss = 0; c.toast(T('boss1'), 4500); snd('chorus', 1); } if (P.rose?.length) rise(P.rose.shift());
  if (!P.planned) { if (!later) plan(); return; } const n = P.asked || 0; if (P.gate && !P.ask && (P.min > 570 && n < 1 || P.min > 800 && n < 2)) { P.asked = P.min > 800 ? 2 : 1; if (B.question(P)) snd('pop', 4); }
}
const set = (it, want) => { q[it.id] = {}; let over = it.stock - sim.cap(it); for (const g of sim.def(it).goods) { q[it.id][g] = Math.max(0, want[g] - (it.g[g] || 0)); over += q[it.id][g]; } for (const g of sim.def(it).goods) { const m = Math.max(0, Math.min(over, q[it.id][g])); q[it.id][g] -= m; over -= m; } while (B.total(P, q) > P.money) { const g = sim.def(it).goods.filter(x => q[it.id][x] > 0).sort((a, b) => q[it.id][b] - q[it.id][a])[0]; if (!g) break; q[it.id][g]--; } };
const sum = it => Object.values(q[it.id] || {}).reduce((a, b) => a + b, 0);
export function act() { later = 0; snd('tap'); plan(); }
export function plan() {
  const all = sim.shops(P), ord = it => it.k === 'bilao' ? 3 : sim.def(it).rack ? 1 : all.find(x => x.k === it.k) === it ? 0 : 2, st = [...all].sort((a, b) => ord(a) - ord(b)); /* one of each section, the shelves, then the other counters */ for (const it of st) { B.goods(it); if (!q[it.id]) { q[it.id] = {}; if (it.y && Object.keys(it.y).length) set(it, B.usual(P, it)); } } tab = Math.min(tab, st.length - 1); const it = st[tab], d = sim.def(it), w = sim.seller(P, it), sellers = [...P.crew.filter(k => CREW[k].sell), 'me'], sc = $('card').querySelector?.('.bplan') ? $('card').scrollTop : 0;
  const e = c.panel(`${c.purse(B.total(P, q))}<div class="bplan"><h2>${T('plan')}</h2>${day(P.ev)}${P.ev === 'rain' ? '' : wxl(sky(P))}${fx.saleRow()}${st.length > 1 ? `<div class="stb">${st.map((s, i) => `<button data-tab="${i}" aria-pressed="${i === tab}"><img alt="" src="${view.pic(s.k)}"><b>${t(sim.def(s).n)}</b><small>${s.stock + sum(s)}/${sim.cap(s)}</small></button>`).join('')}</div>` : ''}
<div class="quick"><button data-q="usual">${T('as0')}</button>${P.crew.includes('ador') ? `<button data-q="clever">${T('asA')}</button>` : ''}${P.hl ? `<button id="plA">${T('asM')}</button>` : ''}<button data-q="none">${T('asN')}</button></div>
<div class="buys">${d.goods.map(g => { const x = P.mk?.[g] || 1; return `<div class="byr"><img alt="" src="${gp(g)}"><div><h3>${gn(g)}${x < .92 ? `<i class="ch">${c.L('cheap')}</i>` : x > 1.08 ? `<i class="ch d">${c.L('dear')}</i>` : ''}</h3><p><b>${T('each', { c: B.unit(P, g, it), s: sim.price(it, g) })}</b>${it.g[g] ? ' · ' + T('hv', { n: it.g[g] }) : ''}</p></div><div class="stp"><button data-m="${g}" aria-label="−" ${q[it.id][g] ? '' : 'disabled'}>−</button><output>${q[it.id][g] || 0}</output><button data-p="${g}" aria-label="+" ${it.stock + sum(it) >= sim.cap(it) || B.total(P, q) + B.unit(P, g, it) > P.money ? 'disabled' : ''}>+</button></div>${seg(it, g)}</div>`; }).join('')}</div>
<p class="cmt">${T('room', { n: it.stock + sum(it), m: sim.cap(it) })}. ${it.stock + sum(it) < sim.cap(it) && d.goods.some(g => B.total(P, q) + B.unit(P, g, it) > P.money) ? `<b>${T('noM')}</b> ` : ''}${T('tip')}</p>${d.rack ? `<p class="cmt"><b>${c.L('rackP')}</b></p>` : `<h3>${T(P.hl ? 'whoM' : 'who')}</h3><div class="whos">${sellers.map(k => `<button data-w="${k}" aria-pressed="${w === k}"><img alt="" src="${PIC[k === 'me' ? 'player' : k]}"><b>${c.name(k)}</b>${k === 'me' ? `<small>${T('self')}</small>` : `<small>${T('r' + B.rank(P, k))}${B.TALENT[k] === it.k ? ' ★' : ''}</small>`}</button>`).join('')}</div><p class="cmt">${T(sim.stalls(P).some(s => sim.seller(P, s) === 'me') ? 'meOn' : 'meOff')}</p>`}</div>
<div class="two"><button class="btn cream" id="plL">${c.L('later')}</button><button class="btn mango" id="plO">${B.total(P, q) ? T('buyO', { p: peso(B.total(P, q)) }) : T('openO')}</button></div>`, 'buyc bpl');
  e.scrollTop = sc; segs(e, it, plan); fx.wireSale(e, plan); const step = n => { const g = n.dataset.p || n.dataset.m, up = !!n.dataset.p; for (let i = 0; i < 3; i++) { if (up && (it.stock + sum(it) >= sim.cap(it) || B.total(P, q) + B.unit(P, g, it) > P.money)) break; q[it.id][g] = Math.max(0, (q[it.id][g] || 0) + (up ? 1 : -1)); } snd(up ? 'slap' : 'pop', 1); plan(); };
  e.querySelectorAll('[data-p],[data-m]').forEach(b => b.onclick = () => step(b)); e.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { snd('tap'); tab = +b.dataset.tab; $('card').scrollTop = 0; $('card').querySelector('.bplan')?.classList.remove('bplan'); plan(); });
  e.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { snd('paper'); q[it.id] = {}; if (b.dataset.q !== 'none') set(it, B[b.dataset.q](P, it)); plan(); }); e.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { snd('pop', 4); if (b.dataset.w === 'me' && w && w !== 'me') it.was = w; sim.assign(P, it, b.dataset.w); self = b.dataset.w === 'me' ? it.id : self === it.id ? 0 : self; c.sync(); plan(); });
  if ($('plA')) $('plA').onclick = () => { snd('paper'); q = {}; for (const s of st) q[s.id] = {}; for (const s of st) set(s, B.clever(P, s)); plan(); };
  $('plL').onclick = () => { later = 1; snd('back'); ui.closeSheet(); c.save(); }; $('plO').onclick = () => { if (!B.buy(P, q)) return snd('back'); q = {}; snd('ice'); snd('coin'); ui.closeSheet(); c.save(); const go = () => { if (!P.gate) c.openGate(); c.sync(); c.save(); c.hud(); const me = sim.stalls(P).find(s => s.id === self); self = 0; if (me && P.me === me.id) c.sellAt(me); }; F.on(P) && F.lv(P) > 1 ? c.kitchen(go) : go(); };
}
// ---- in the stall panel: what is left, and the price
export const rows = it => { B.goods(it); return `<div class="buys">${sim.def(it).goods.map(g => `<div class="byr"><img alt="" src="${gp(g)}"><div><h3>${gn(g)} <small>${T('hv', { n: it.g[g] || 0 })}</small></h3><p><b>${peso(sim.price(it, g))}</b></p></div>${seg(it, g)}</div>`).join('')}</div><p class="cmt">${T('refN')}</p>`; };
export const wire = (e, it, then) => segs(e, it, then);
// ---- small questions
export const asker = () => P.ask && P.gate ? P.ask.who : null;
export const askT = () => T('ask');
export function ask() {
  const x = P.ask; if (!x) return; snd('tap'); const v = { g: x.g ? gn(x.g) : '', n: x.n, p: x.p && num(x.p) }, k = x.k === 'boat' && !sim.seafood(sim.stalls(P).find(s => s.id === x.it)) ? 'boat2' : x.k; c.panel(`<div class="cust"><img alt="" src="${PIC[x.who]}"><div><b>${c.name(x.who)}</b><p>“${T('q' + k, v)}”</p></div></div><div class="two asq"><button class="btn cream" id="aqN">${T('no')}</button><button class="btn mango" id="aqY">${T('y' + x.k)}</button></div>`, 'low');
  $('aqN').onclick = () => { P.ask = null; snd('back'); ui.closeSheet(); c.toast(`${c.name(x.who)}: ${T('noA')}`, 2200); }; $('aqY').onclick = () => { const ok = B.yes(P); ui.closeSheet(); snd(ok ? 'win' : 'back'); c.toast(`${c.name(x.who)}: ${T(ok ? 'okA' : 'poorA')}`, 2600); if (ok) { const p = c.folk(x.who); if (p) { p.jump(.3); burst('heart', V(p.g.position.x, 2, p.g.position.z), 7, { wide: .8 }); } } c.save(); c.hud(); };
}
// ---- people
function rise(id) { const r = B.rank(P, id); snd('chorus', r); snd('win'); c.toast(T('rose', { n: c.name(id), r: T('r' + r) }), 4500); const p = c.folk(id); if (p) { p.jump(.45); p.wave?.(3); burst('spark', V(p.g.position.x, 2, p.g.position.z), 22, { wide: 1.6 }); } c.save(); }
export const badge = id => on() ? `<i class="rk r${B.rank(P, id)}">${T('r' + B.rank(P, id))}</i>` : '';
export const grows = id => { if (!on()) return ''; const s = B.TALENT[id] ? T('good', { s: t(ITEMS[B.TALENT[id]].n) }) : { paeng: T('gPaeng'), tess: T('gTess'), ador: T('gAdor'), cora: T('gCora'), mama: T('gMama'), jun: T('gJun') }[id]; return `<p class="str">★ ${s}</p>${B.rank(P, id) < 2 ? `<i class="pb"><u style="width:${Math.max(4, B.toNext(P, id) * 100)}%"></u></i>` : ''}${P.teach === id ? `<p class="now on">${T('teachN', { n: c.name(id) })}</p>` : !P.teach && B.rank(P, id) < 2 ? `<button class="btn cream gs" data-te="${id}">${T('teach')}</button>` : ''}`; };
export const lead = () => on() ? T('teachP') : '';
export const teach = (e, then) => e.querySelectorAll('[data-te]').forEach(b => b.onclick = () => { P.teach = b.dataset.te; snd('heart'); c.save(); then(); });
// ---- the evening
const names = o => Object.entries(o || {}).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g, n]) => `${gn(g)} ${n}`).join(', ');
export function report() { const m = names(P.today.miss), l = names(P.today.lost); return `${m ? `<p><b>${T('missB', { l: m })}</b></p>` : ''}${l ? `<p>${T('leftB', { l })}</p>` : ''}${day(eventOf(P.day + 1), c.L('tomo'))}${eventOf(P.day + 1) === 'rain' ? '' : wxl(skyOf(P.day + 1))}`; }
