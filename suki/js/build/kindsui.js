// The screen where you choose what a stall sells, and the Goods page of your book
import { $, PIC } from '../core/ui.js';
import { snd } from '../core/audio.js';
import { t } from '../data/text.js';
import { num } from '../data/goals.js';
import { pic as goodPic } from '../phases/kit.js';
import { GOOD, ITEMS } from './data.js';
import * as R from './rest.js';
import * as sim from './sim.js';
import * as K from './kinds.js';
let c, P; export const open = ctx => { c = ctx; P = c.P; };
const T = (k, v) => t(K.KT[k], v), gp = g => PIC[g] || goodPic(g), cap1 = s => s[0].toUpperCase() + s.slice(1), gn = g => cap1(t(GOOD[g][2]));
const how = g => K.isLater(g) ? T('later') : K.OPENS[g].hall ? T('hall') : K.OPENS[g].lvl ? T('lvl', { n: K.OPENS[g].lvl }) : T(K.OPENS[g].goal, { n: K.way(P, g), m: K.OPENS[g].goal === 'fish' ? K.FISH100 : K.HEARTS });
const kitchen = g => R.on(P) && P.rs?.menu?.some(d => R.DISH[d].r[g]);
// back: where the player came from
export function choose(it, back) {
  if (P.gate) { snd('back'); return c.toast(T('open'), 3400); }
  const was = new Map(), l0 = s => was.get(s.id) || was.set(s.id, [...K.chosen(s)]).get(s.id), same = sim.stalls(P).filter(s => K.canPick(P, s)).sort((a, b) => K.KINDS.indexOf(a.k) - K.KINDS.indexOf(b.k) || a.id - b.id), nth = s => { const l = same.filter(x => x.k === s.k); return t(ITEMS[s.k].n) + (l.length > 1 ? ' ' + (l.indexOf(s) + 1) : ''); };
  const done = () => { let n = 0; for (const s of same) if (was.has(s.id) && [...was.get(s.id)].sort().join() !== [...K.chosen(s)].sort().join()) n += K.setPick(P, s, was.get(s.id)).back || 0; if (n) c.toast(T('back', { n: num(n) }), 3200); c.save(); c.hud(); back(it); };
  const draw = () => { const l = l0(it), more = ITEMS[it.k].goods.slice(K.BASE[it.k].length), y = $('card').querySelector('.kdc') ? $('card').scrollTop : 0;
    const e = c.panel(`<div class="kdc"><h2>${T('pickT')}</h2><p>${T('pickP', { m: K.MAX })}</p>${same.length > 1 ? `<div class="tabs2 kdT">${same.map(s => `<button data-s="${s.id}" aria-pressed="${s === it}">${nth(s)}</button>`).join('')}</div>` : ''}<div class="kdG">${K.all(it.k).map(g => { const o = K.opened(P, g), tag = o ? K.inSeason(P, g) ? 'sea' : K.wanted(P, g) ? 'hot' : kitchen(g) ? 'grill' : '' : ''; return `<button class="kd${o ? '' : ' shut'}" data-g="${g}" aria-pressed="${l.includes(g)}" ${o ? '' : 'disabled'}><img alt="" src="${gp(g)}"><span><b>${gn(g)}</b><small>${o ? T('sells', { s: sim.price(it, g) }) : how(g)}</small>${tag ? `<em${tag === 'sea' ? ' class="sea"' : ''}>${T(tag)}</em>` : ''}</span></button>`; }).join('')}</div>${more.length ? `<p class="cmt">${T('plus', { l: more.map(g => t(GOOD[g][2])).join(', ') })}</p>` : ''}</div><button class="btn mango wide" id="kdK">${T('ok')} · ${T('of', { n: l.length, m: K.MAX })}</button>`, 'buyc');
    e.scrollTop = y; e.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { snd('tap'); it = same.find(s => s.id === +b.dataset.s); draw(); });
    e.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const g = b.dataset.g, i = l.indexOf(g); if (i < 0 && l.length >= K.MAX) { snd('back'); return c.toast(T('full', { m: K.MAX }), 2600); } if (i >= 0 && l.length < 2) { snd('back'); return c.toast(T('one'), 2600); } i < 0 ? l.push(g) : l.splice(i, 1); snd('pop', 3); draw(); if (i >= 0 && kitchen(g) && !sim.stalls(P).some(s => (was.get(s.id) || sim.def(s).goods).includes(g))) c.toast(T('need', { g: t(GOOD[g][2]) }), 4200); }); $('kdK').onclick = () => { snd('back'); done(); }; };
  snd('tap'); draw();
}
// ---- the Goods page
export function page() {
  const l = K.KINDS.flatMap(K.book), n = l.filter(g => P.gd?.[g]).length;
  const sl = K.seasonal(P), d = K.daysLeft(P), top = sl.length ? `<div class="kdS"><p><b>${T('seaT')}</b> · ${d > 1 ? T('seaD', { n: d }) : T('seaD1')}</p><div>${sl.map(g => `<span><img alt="" src="${gp(g)}"><b>${gn(g)}</b></span>`).join('')}</div><p>${T('seaP')}</p></div>` : '';
  return `${top}<p>${n === l.length ? T('allB') : T('bookP', { n, m: l.length })}</p>${K.KINDS.map(k => `<h3>${T(k)}</h3><div class="kdB">${K.book(k).map(g => { const s = P.gd?.[g], o = s || !K.isLater(g) && K.opened(P, g) || ITEMS[k].goods.includes(g), f = K.fans(g); return `<div class="kb${s ? '' : o ? ' dim' : ' dark'}"><img alt="" src="${gp(g)}"><div><b>${gn(g)}</b><small>${s ? t(K.FACT[g]) : o ? K.OPENS[g] ? T('try') : T('not') : how(g)}</small>${o && f.length ? `<em>${T('love', { n: c.name(f[0]) })}</em>` : ''}</div></div>`; }).join('')}</div>`).join('')}`;
}
