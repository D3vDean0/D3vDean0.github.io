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
import * as KD from './kinds.js';
import * as kui from './kindsui.js';
import * as F from './rest.js';
import * as crowd from './shoppers.js';
import * as view from './view.js';
import * as fx from './feastui.js';
import * as stk from './stockui.js';
import { SPECIAL, on as fest } from './feast.js';
const T = (k, v) => t(B.BT[k], v), peso = n => '₱' + num(Math.round(n)), gn = g => t(GOOD[g][2]), gp = g => PIC[g] || goodPic(g);
let c, P, later = 0, tab = 0, self = 0;
export const open = ctx => { c = ctx; P = c.P; later = 0; };
export const on = () => !!c && B.boss(P);
export const label = () => T('planB');
export const fresh = () => { later = 0; };
const day = (ev, small) => { const s = fest(P) && SPECIAL[ev]; return evt((s || EVENTS[ev]).ic, (small ? small + ': ' : '') + t((s || EVENTS[ev]).n), t(s ? s.h : B.HINT[ev])); };
const wxl = k => `<p class="wxl">${ic(WX[k].ic)}<span><b>${t(WX[k].n)}.</b> ${t(WX[k].h)}</span></p>`;
const seg = (it, g) => `<div class="pseg">${['low', 'fair', 'high'].map(k => `<button data-pr="${g}:${k}" aria-pressed="${(it.ti?.[g] || 'fair') === k}">${T('t' + k)}</button>`).join('')}</div>`;
const segs = (e, it, then) => e.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => { const [g, k] = b.dataset.pr.split(':'); B.tier(it, g, k); snd('pop', 3); then(); });
// ---- the morning
export function tick() {
  if (P.newBoss) { P.newBoss = 0; c.toast(T('boss1'), 4500); snd('chorus', 1); } if (P.rose?.length) rise(P.rose.shift());
  if (!P.planned) { if (!later) stk.show(); return; } const n = P.asked || 0; if (P.gate && !P.ask && (P.min > 570 && n < 1 || P.min > 800 && n < 2)) { P.asked = P.min > 800 ? 2 : 1; if (B.question(P)) snd('pop', 4); }
}
export function act() { later = 0; snd('tap'); stk.show(); }
// Prices, who sells, and a festival sale. The goods are ordered on the Stock screen
export function plan(back) {
  const all = sim.shops(P), ord = it => it.k === 'bilao' ? 3 : sim.def(it).rack ? 1 : all.find(x => x.k === it.k) === it ? 0 : 2, st = [...all].sort((a, b) => ord(a) - ord(b)); /* one of each section, the shelves, then the other counters */ for (const it of st) B.goods(it); tab = Math.min(tab, st.length - 1); const it = st[tab], d = sim.def(it), w = sim.seller(P, it), sc = $('card').querySelector?.('.bplan') ? $('card').scrollTop : 0, again = () => plan(back);
  const e = c.panel(`<div class="bplan"><h2>${T('plan')}</h2>${fx.saleRow()}${st.length > 1 ? `<div class="stb">${st.map((s, i) => `<button data-tab="${i}" aria-pressed="${i === tab}"><img alt="" src="${view.pic(s.k)}"><b>${t(sim.def(s).n)}</b><small>${s.stock}/${sim.cap(s)}</small></button>`).join('')}</div>` : ''}
<div class="buys">${d.goods.map(g => `<div class="byr"><img alt="" src="${gp(g)}"><div><h3>${gn(g)}</h3><p><b>${T('each', { c: B.unit(P, g, it), s: sim.price(it, g) })}</b></p></div>${seg(it, g)}</div>`).join('')}</div>
${KD.canPick(P, it) && !P.gate ? `<button class="btn cream wide" id="plK">${t(KD.KT.pickB)}</button>` : ''}<p class="cmt">${T('tip')}</p>${d.rack ? `<p class="cmt"><b>${c.L('rackP')}</b></p>` : `<h3>${T(P.hl ? 'whoM' : 'who')}</h3>${c.whos(it, k => k === 'me' ? '' : `<small>${T('r' + B.rank(P, k))}${B.TALENT[k] === it.k ? ' ★' : ''}</small>`)}<p class="cmt">${T(sim.stalls(P).some(s => sim.seller(P, s) === 'me') ? 'meOn' : 'meOff')}</p>`}</div>
<button class="btn mango wide" id="plB">${T('done')}</button>`, 'buyc bpl');
  if ($('plK')) $('plK').onclick = () => kui.choose(it, again); e.scrollTop = sc; segs(e, it, again); fx.wireSale(e, again); e.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { snd('tap'); tab = +b.dataset.tab; $('card').scrollTop = 0; $('card').querySelector('.bplan')?.classList.remove('bplan'); again(); });
  e.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { snd('pop', 4); if (b.dataset.w === 'me' && w && w !== 'me' && w !== 'help') it.was = w; sim.assign(P, it, b.dataset.w); self = b.dataset.w === 'me' ? it.id : self === it.id ? 0 : self; c.sync(); again(); }); $('plB').onclick = () => { snd('back'); c.save(); back(); };
}
// The goods are in the stalls: the kitchen first, and then the day begins
export function begin() { const go = () => { if (!P.gate) c.openGate(); c.sync(); c.save(); c.hud(); const me = sim.stalls(P).find(s => s.id === self); self = 0; if (me && P.me === me.id) c.sellAt(me); }; F.on(P) && F.lv(P) > 1 ? c.kitchen(go) : go(); }
export const today = () => day(P.ev) + (P.ev === 'rain' ? '' : wxl(sky(P))), hush = () => { later = 1; };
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
