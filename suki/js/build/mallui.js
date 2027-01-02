// The mall on the screen: floor buttons, looking around upstairs, choosing who rents a shop, and the evening's numbers.
import { V, toPlane, frame, sunAt, sunFrom, wide, pinching } from '../core/stage.js';
import { input } from '../core/input.js';
import { ui, $, PIC, show } from '../core/ui.js';
import { snd } from '../core/audio.js';
import { burst } from '../core/fx.js';
import { t } from '../data/text.js';
import { num } from '../data/goals.js';
import { photo } from '../core/stage.js';
import { folk } from '../world/crowd.js';
import * as M from './mall.js';
import * as D from './mall3d.js';
import * as view from './view.js';
const T = {
  f1: ['Market', 'Palengke'], f2: ['Shops', 'Mga tindahan'], f3: ['Food', 'Kainan'], fP: ['Parking', 'Paradahan'], n1: ['1st floor', '1st floor'], n2: ['2nd floor', '2nd floor'], n3: ['3rd floor', '3rd floor'], nP: ['Basement', 'Basement'], t1: ['Fresh market', 'Palengke'], t2: ['Shops', 'Mga tindahan'], t3: ['Food and fun', 'Kainan at palaruan'], tP: ['Parking', 'Paradahan'],
  park: ['The small park comes first.', 'Mauna ang munting parke.'], mgr: ['Give all 5 sections a manager first ({n} of 5).', 'Bigyan muna ng manager ang 5 section ({n} sa 5).'], mall: ['Santa Marilag Mall comes first.', 'Mauna ang Santa Marilag Mall.'], shops: ['Rent out all 4 shops first ({n} of 4).', 'Paupahan muna ang 4 na puwesto ({n} sa 4).'], poor: ['{p} more to go.', '{p} pa ang kulang.'],
  buy: ['Open for {p}', 'Buksan, {p}'], has: ['Open', 'Bukas na'], back: ['Back', 'Bumalik'], done: ['Done', 'Tapos'],
  hi: ['Welcome to Santa Marilag Mall! Tap 2 on the right to see the new floor.', 'Maligayang pagdating sa Santa Marilag Mall! I-tap ang 2 sa kanan para makita ang bagong floor.'], hi2: ['Four empty shops! Tap one to choose who rents it.', 'Apat na bakanteng puwesto! I-tap ang isa para pumili ng uupa.'], hi3: ['The food stalls buy what your market has left each evening.', 'Binibili ng mga kainan ang natira sa palengke mo tuwing gabi.'], hiP: ['More families can come now.', 'Mas maraming pamilya na ang makakapunta.'],
  m_mall: ['Shops to rent upstairs', 'May puwestong paupahan sa taas'], m_food: ['Food, play area, roof deck', 'Kainan, palaruan, roof deck'], m_park: ['More shoppers, rent for parking', 'Dagdag na mamimili at upa sa paradahan'],
  who: ['Choose a vendor', 'Pumili ng vendor'], whoP: ['They pay you rent every evening. You can change any time.', 'Nagbabayad sila ng upa tuwing gabi. Puwede kang magpalit kahit kailan.'], rent: ['{p} a day', '{p} bawat araw'], draw: ['{n} more shoppers', '{n} pang mamimili'], draw1: ['1 more shopper', '1 pang mamimili'], spaceW: ['Parking space: {p} a day', 'Paradahan: {p} bawat araw'], now: ['Renting now', 'Umuupa na'], pick: ['Choose', 'Piliin'], empty: ['For rent', 'Paupahan'], in: ['{n} moved in!', 'Lumipat na ang {n}!'],
  eat: ['Uses what is left of: {g}', 'Gumagamit ng natirang: {g}'], eatN: ['Up to {n} pieces each evening, at 80% of your price.', 'Hanggang {n} piraso bawat gabi, 80% ng presyo mo.'], rentR: ['Rent from the shops', 'Upa ng mga tindahan'], spaceR: ['Parking spaces for vendors', 'Paradahan ng mga vendor'], leftR: ['Sold to the food stalls', 'Nabenta sa mga kainan'], grow: ['Grow the mall', 'Palakihin ang mall'],
  gulay: ['vegetables', 'gulay'], rekado: ['spices', 'rekado'], isda: ['fish', 'isda'], prutas: ['fruit', 'prutas'],
};
const L = (k, v) => t(T[k], v), peso = n => '₱' + num(n), F = D.F;
let c, P, on = 0, look = { x: 0, z: 0, w: 30 }, flo, nam;
export const open = x => { c = x; P = x.P; dom(); draw(); };
export const here = () => on, eye = () => look;
function dom() { if (flo?.isConnected) return; const b = $('pk'); flo = document.createElement('div'); flo.id = 'pkFlo'; flo.className = 'off'; nam = document.createElement('div'); nam.id = 'pkFlN'; nam.className = 'off'; b.append(flo, nam); flo.onclick = e => { const q = e.target.closest('[data-f]'); if (q) go(q.dataset.f === 'P' ? 'P' : +q.dataset.f); }; }
const shut = f => f === 3 && !M.has(P, 'food') ? 'food' : f === 'P' && !M.has(P, 'park') ? 'park' : '';
// Only written again when something changed, so a button never disappears under a finger
export function draw() {
  if (!flo) return; const yes = M.on(P), now = on || 1; show('pkFlo', yes); if (!yes) return show('pkFlN', false); const h = [3, 2, 1, 'P'].map(f => `<button data-f="${f}" class="${f === now ? 'on' : ''}${shut(f) ? ' no' : ''}" aria-pressed="${f === now}"><b>${f}</b><small>${L('f' + f)}</small></button>`).join(''); if (flo.h !== h) flo.innerHTML = flo.h = h; const n = `<i>${L('n' + now)}</i>${L('t' + now)}`; if (nam.h !== n) nam.innerHTML = nam.h = n; show('pkFlN', !!on);
}
// ---- going up and down
const START = { 2: [-.5, -4.9, 30], 3: [-.9, -4.7, 31], P: [-.6, -4.2, 32] };
export async function go(f) {
  if (!M.on(P) || c.busyNow() || !c.live()) return; if (f === (on || 1)) return; if (shut(f)) return step(shut(f)); snd('whoosh'); ui.closeSheet(); if (f === 1) return out(); const first = !on; if (first) c.away(); on = f; $('pk').classList.add('mlz'); view.storey(f); const [x, z, w] = START[f]; look = { x, z, w: wide() ? w : w * .72 }; hands(); aim(first && f !== 'P' ? 700 : 0); draw(); c.hud(); const k = 'ml' + f; if (!P.seen[k]) { P.seen[k] = 1; c.toast(L('hi' + f), 6000); c.save(); }
}
export function out(now) { if (!on) return; on = 0; $('pk').classList.remove('mlz'); view.storey(1); sunFrom(null); c.back(now ? 0 : 700); draw(); c.hud(); }
export function clear() { if (on) { on = 0; $('pk').classList.remove('mlz'); } view.storey(1); if (flo?.isConnected) { show('pkFlo', false); show('pkFlN', false); } }
export const redraw = () => { if (on) view.storey(on); draw(); };
const tall = () => on === 'P' ? 0 : (on - 1) * F;
export function aim(ms = 0) { look.w = Math.max(wide() ? 12 : 9, Math.min(wide() ? 36 : 27, look.w)); look.x = Math.max(-15, Math.min(13, look.x)); look.z = Math.max(-11, Math.min(3, look.z)); sunAt(0, -2); return frame({ at: [look.x, tall() + 1, look.z], az: -.32, el: on === 'P' ? .72 : .6, w: look.w, h: 1, up: wide() ? -.02 : 0 }, ms); }
function hands() {
  let last, from, far; const zoom = pinching(() => look, () => aim()); input.set({
    down(p) { from = last = p; far = 0; }, move(p) { if (!last) { last = p; from ||= p; far ??= 0; return; } far = Math.max(far, Math.hypot(p.x - from.x, p.y - from.y)); const a = toPlane(last, tall()), b = toPlane(p, tall()); last = p; if (!a || !b || far < 7) return; look.x += a.x - b.x; look.z += a.z - b.z; aim(); },
    pinch(g, m, one) { far = 99; if (!g) last = null; zoom(g, m, one); },
    up(p) { if (far > 9 || c.busyNow()) return; for (const y of [2.6, 1.2, 0]) { const q = toPlane(p, tall() + y); if (!q || q.z > -7.6 || q.z < -13.6) continue; if (on === 2 && q.x < 7) { const k = Object.keys(M.SHOPS)[Math.floor((q.x + 17) / 6)]; if (k) return shop(k); } if (on === 3 && q.x > -6.6 && q.x < 5.4) { const k = Object.keys(M.FOOD)[Math.floor((q.x + 6.6) / 4)]; if (k) return stall(k); } } },
  });
}
// ---- panels
const face = k => PIC['ml_' + k] ||= photo(folk(k).clone(), { w: 1.75, at: [0, 1.5, 0], az: .25, el: .08 });
const ways = w => w.draw === 1 ? L('draw1') : L('draw', { n: w.draw });
export function shop(k) {
  snd('tap'); const s = M.SHOPS[k], now = P.ml.rent[k], e = c.panel(`<h2>${t(s.n)}</h2><p>${L('whoP')}</p>${Object.entries(s.who).map(([id, w]) => `<div class="tm"><img alt="" src="${face(w.look)}"><div><h3>${t(w.n)}</h3><p>${t(w.x)}</p><p><b>${L('rent', { p: peso(w.rent) })}</b>, ${ways(w)}${M.has(P, 'park') ? `. ${L('spaceW', { p: peso(M.SPACE) })}` : ''}</p></div>${id === now ? `<b class="in">${L('now')}</b>` : `<button class="btn mango" data-w="${id}">${L('pick')}</button>`}</div>`).join('')}<button class="btn cream wide" data-x>${L('back')}</button>`);
  e.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const id = b.dataset.w; if (!M.rent(P, k, id)) return; ui.closeSheet(); D.refit(); snd('chorus', 1); const i = Object.keys(M.SHOPS).indexOf(k); burst('spark', V(-14 + i * 6, tall() + 2.4, -8), 20, { wide: 4 }); c.toast(L('in', { n: t(s.who[id].n) }), 3500); if (!now) c.xp(80); c.save(); c.hud(); c.check(); });
}
function stall(k) { snd('tap'); const f = M.FOOD[k]; c.panel(`<h2>${t(f.n)}</h2><p>${L('eat', { g: f.from.map(x => L(x)).join(', ') })}</p><p>${L('eatN', { n: f.n1 })}</p><button class="btn cream wide" data-x>${L('back')}</button>`, 'low'); }
export const why = k => { const w = M.can(P, k); return !w || w === 'open' ? '' : L(w, { n: w === 'mgr' ? M.managers(P) : M.rented(P), p: peso(M.STEPS[k].cost - P.money) }); };
// One step of the mall, with its price
export function step(k) { snd('tap'); const s = M.STEPS[k], w = M.can(P, k), e = c.panel(`<h2>${t(s.n)}</h2><p>${t(s.d)}</p>${w ? `<p class="pfl">${why(k)}</p>` : ''}<div class="two"><button class="btn cream" data-x>${L('back')}</button><button class="btn mango" id="mlB" ${w ? 'disabled' : ''}>${L('buy', { p: peso(s.cost) })}</button></div>`, 'low'); $('mlB').onclick = () => grow(k); }
// Rows for the market's card on the map
export const rows = (row, im, btn, see) => (P.hl || 0) < 3 ? '' : Object.keys(M.STEPS).map(k => { const w = M.can(P, k); return row(im(k), t(M.STEPS[k].n), w && w !== 'open' && w !== 'poor' ? why(k) : L('m_' + k), w === 'open' ? k === 'mall' ? see : `<b class="hv">${L('has')}</b>` : w && w !== 'poor' ? '' : btn(k, peso(M.STEPS[k].cost), w)); }).join('');
export async function grow(k) {
  if (c.busyNow() || M.can(P, k)) return snd('back'); const my = c; ui.closeSheet(); if (on) out(true); c.away(); c.hold(1); snd('shutter'); await c.curtain(true); if (!my.live()) return; const xp = M.buy(P, k); c.save(); c.rebuild(); c.showcase(k === 'park' ? 'PARKING' : 0); c.curtain(false); snd('chorus', 1); snd('win'); burst('spark', k === 'park' ? V(-6, 3, 14) : V(0, k === 'mall' ? 11 : 15, 3), 34, { wide: 14 }); c.toast(t(M.STEPS[k].n) + '!', 4000); await c.linger(); if (!my.live()) return; c.hold(-1); c.home(); draw(); c.hud(); c.xp(xp); c.check(); if (k === 'mall') c.toast(L('hi'), 7000); else go(k === 'food' ? 3 : 'P');
}
export const receipt = (d, r) => d.ml ? (d.ml.r ? r(L('rentR'), peso(d.ml.r)) : '') + (d.ml.k ? r(L('spaceR'), peso(d.ml.k)) : '') + (d.ml.v ? r(L('leftR') + ` <small>(${d.ml.n})</small>`, peso(d.ml.v)) : '') : '';
export const total = M.income;
// Signs over the shops: who rents, or that it is free
export function marks(tag) { if (on !== 2) return; Object.keys(M.SHOPS).forEach((k, i) => { if (!M.vendor(P, k)) tag('ml:' + k, -14 + i * 6, F + 2.3, -9, 'me', `<b>${L('who')}</b>`, L('who'), () => shop(k)); }); }
export const stairs = M.stairs;
