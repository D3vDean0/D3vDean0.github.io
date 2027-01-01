// The screens of a day sold by hand: buying at dawn, serving with the scale and the price, and what to do with the fish that is left.
import { V, toScreen, frame, wide, mood, wait } from '../core/stage.js';
import { ui, $, PIC, ICON } from '../core/ui.js';
import { snd, audio } from '../core/audio.js';
import { burst } from '../core/fx.js';
import { t } from '../data/text.js';
import { num } from '../data/goals.js';
import * as h from './hand.js';
import * as sim from './sim.js';
import * as crowd from './shoppers.js';
import * as view from './view.js';
import * as stk from './stockui.js';
const H = (k, v) => t(h.HT[k], v), peso = n => '₱' + num(Math.round(n)), kg = n => (Math.round(n * 100) / 100).toString();
const E = { fair: '<circle cx="9" cy="9" r="4.500" fill="#ffd66b" stroke="#6a4a3c" stroke-width="2"/><path d="M9 1.500v1.200M1.500 9h1.200M3.700 3.700l.9.9" stroke="#eab33f" stroke-width="2" stroke-linecap="round"/><path d="M10 20a3.500 3.500 0 0 1 0-7 4.500 4.500 0 0 1 8.500.8A3.100 3.100 0 0 1 18.500 20z" fill="#fff" stroke="#6a4a3c" stroke-width="2" stroke-linejoin="round"/>', wind: '<path d="M3 9h10a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2.300 2.300 0 1 1-2.300 2.300" fill="none" stroke="#4a90e2" stroke-width="2.200" stroke-linecap="round"/>', sun: '<circle cx="12" cy="12" r="5" fill="#ffd66b" stroke="#6a4a3c" stroke-width="2"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300 19 19M19 5l-1.700 1.700M6.700 17.300 5 19" stroke="#eab33f" stroke-width="2.200" stroke-linecap="round"/>', rain: '<path d="M7 14a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 1A3.600 3.600 0 0 1 17 14z" fill="#dcecf2" stroke="#6a4a3c" stroke-width="2" stroke-linejoin="round"/><path d="M8 17l-1 3M12.500 17l-1 3M17 17l-1 3" stroke="#4a90e2" stroke-width="2.200" stroke-linecap="round"/>', bag: '<path d="M5 9h14l-1 12H6z" fill="#ff7f6b" stroke="#6a4a3c" stroke-width="2" stroke-linejoin="round"/><path d="M9 11V7a3 3 0 0 1 6 0v4" fill="none" stroke="#6a4a3c" stroke-width="2" stroke-linecap="round"/>', star: '<path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z" fill="#ffd66b" stroke="#6a4a3c" stroke-width="2" stroke-linejoin="round"/>', fish: '<path d="M3 12c3-5 9-6 13-1.500L20.500 7v10L16 13.500C12 18 6 17 3 12z" fill="#bfeef0" stroke="#6a4a3c" stroke-width="2" stroke-linejoin="round"/>', coin: '<circle cx="12" cy="12" r="8.500" fill="#ffd66b" stroke="#6a4a3c" stroke-width="2"/><path d="M10 17V7.500h2.500a2.700 2.700 0 0 1 0 5.500H10M8 9.500h8" fill="none" stroke="#6a4a3c" stroke-width="1.800"/>' };
export const ic = k => `<svg viewBox="0 0 24 24">${E[k]}</svg>`;
let c, P, cur = null, later = 0, idle = 0;
export const open = ctx => { c = ctx; P = c.P; cur = null; later = 0; idle = 0; if (h.hand(P)) ready(); };
export const on = () => !!c && h.hand(P), serving = () => !!cur;
// A new day, or a palengke from before this way of selling
export function ready() { const b = h.place(P); if (b) { P.me = b.id; b.by = null; b.stock = sim.cap(b); } if (!P.h || P.h.day !== P.day) { h.plan(P); P.h.day = P.day; } later = 0; idle = 0; }
export const light = () => P.h?.ev === 'rain' ? 'rain' : null;
const left = () => P.h.list.filter(v => !v.done), first = () => crowd.list.find(s => s.v && !s.v.done && s.st === 'line' && s.slot === 0);
export const label = () => !P.bought ? H('morn') : H('serve');
export const front = first;
export const stop = () => { if (!cur) return; const d = cur.done; cur = null; ui.closeSheet(); d(); };
export const waiting = () => !P.bought || !!(h.kilos(P) && first());
export const hush = () => { later = 1; };
// The crates are in the stall: open, and stand behind the counter
export function begin() { const d = h.dried(P); c.openGate(); c.sellAt(h.place(P)); if (d) c.toast(H('dry', { p: peso(d) }), 4200); c.save(); c.hud(); }
export const act = () => { if (P.done) return; if (!P.bought) { later = 0; return morning(); } const s = h.kilos(P) && first(); if (s) serve(s); else snd('back'); };
export const closeB = () => H('closeS');
// Runs four times a second while nothing else is open
export function tick(dt) {
  if (!P.bought) { if (!later) morning(); return; } P.min = Math.min(1070, sim.OPEN + 60 + h.served(P) / h.total(P) * 630); idle += dt; const out = !h.kilos(P); if (out && left().length && !P.h.out) { P.h.out = 1; idle = 0; snd('win'); c.toast(H('sold'), 3000); } if (!out && (!P.gate || first())) idle = 0;
  if ((!left().length || !h.kilos(P)) && idle > 2.2) c.evening(); else if (P.gate && idle > 14) { idle = 0; crowd.replan(); }
}
export function shut() { const n = left().length; if (!n || !h.kilos(P)) return c.evening(); snd('tap'); c.panel(`<h2>${H('closeN')}</h2><p>${H('endEarly', { n })}</p><button class="btn mango wide" id="clY">${H('closeN')}</button><button class="btn cream wide" data-x>${c.L('back')}</button>`); $('clY').onclick = () => { ui.closeSheet(); c.evening(); }; }
// ---- dawn
export const evt = (i, a, b) => `<div class="evt">${ic(i)}<div><b>${a}</b><p>${b}</p></div></div>`;
export const today = (ev, small) => { const e = h.EVENTS[ev]; return `<div class="evt">${ic(e.ic)}<div><b>${small ? small + ': ' : ''}${t(e.n)}</b><p>${t(e.h)}</p></div></div>`; };
function morning() {
  if (stk.on()) return stk.show();
  const q = {}; let lent = 0; if (P.money < 150 && h.kilos(P) < 2) { lent = 150 - P.money; P.money = 150; c.hud(); }
  const have = h.kilos(P), sum = () => h.KINDS.reduce((s, k) => s + (q[k] || 0), 0);
  const e = c.panel(`${c.purse()}<h2>${H('morn')}</h2>${today(P.h.ev)}<p class="cmt">${H('come', { n: h.total(P) })}${have ? ' ' + H(P.day > 1 ? 'haveI' : 'have', { n: kg(have) }) : ''}${lent ? ' ' + H('lend', { n: lent }) : ''} <span id="buyR"></span></p><div class="buys">${h.KINDS.map(k => { const f = h.FISH[k], x = P.h.cost[k] / f.c; return `<div class="byr"><img alt="" src="${PIC[k]}"><div><h3>${t(f.n)}${x < .92 ? `<i class="ch">${H('cheap')}</i>` : x > 1.08 ? `<i class="ch d">${H('dear')}</i>` : ''}</h3><p>${t(f.d)}</p><p><b>${H('per', { c: P.h.cost[k], s: f.s })}</b></p></div><div class="stp"><button data-m="${k}" aria-label="−">−</button><output id="q_${k}"></output><button data-p="${k}" aria-label="+">+</button></div>${h.board(P) ? `<div class="pseg">${Object.keys(h.TIER).map(x => `<button data-b="${k}:${x}" aria-pressed="${(P.board?.[k] || 'fair') === x}">${H('b_' + x)}</button>`).join('')}</div>` : ''}</div>`; }).join('')}</div><div class="two"><button class="btn cream" id="buyL">${c.L('later')}</button><button class="btn mango" id="buyB"></button></div>`, 'buyc');
  const draw = () => { const b = h.bill(P, q), n = sum(), full = have + n + 1 > h.room(P) + .5, poor = !full && h.KINDS.some(k => b + P.h.cost[k] > P.money); $('purse').outerHTML = c.purse(b); $('buyR').innerHTML = H('roomK', { n: kg(have + n), m: h.room(P) }) + (full ? ` <b>${H(h.iced(P) ? 'fullS' : 'full')}.</b>` : poor ? ` <b>${H(h.KINDS.every(k => b + P.h.cost[k] > P.money) ? 'poorA' : 'poorS')}</b>` : ''); for (const k of h.KINDS) { $('q_' + k).textContent = H('kg', { n: q[k] || 0 }); e.querySelector(`[data-m=${k}]`).disabled = !q[k]; e.querySelector(`[data-p=${k}]`).disabled = b + P.h.cost[k] > P.money || have + n + 1 > h.room(P) + .5; } $('buyB').innerHTML = n ? H('buyB', { p: peso(b) }) : H('openB'); $('buyB').disabled = !n && !have; };
  e.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { q[b.dataset.m]--; snd('pop', 1); draw(); }); e.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const k = b.dataset.p; q[k] = (q[k] || 0) + 1; snd('slap'); draw(); });
  e.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const [k, x] = b.dataset.b.split(':'); (P.board ||= {})[k] = x; snd('pop', 3); e.querySelectorAll(`[data-b^="${k}:"]`).forEach(o => o.setAttribute('aria-pressed', o === b)); });
  $('buyL').onclick = () => { later = 1; snd('back'); ui.closeSheet(); }; $('buyB').onclick = () => { h.buy(P, q); snd('ice'); snd('coin'); ui.closeSheet(); const d = h.dried(P); c.openGate(); c.sellAt(h.place(P)); if (d) c.toast(H('dry', { p: peso(d) }), 4200); c.save(); c.hud(); }; draw();
}
// ---- one customer
const who = v => v.id ? c.name(v.id) : '', pick = (l, v) => l[(v.kg * 10 + P.day | 0) % l.length];
const words = v => { const l = h.LIKE[v.id]; return !v.id ? t(h.ASK[v.f][v.q]) : v.sp ? t(l.pay.say) : l.big || !h.met2(P, v) ? t(l.first) : t(pick(h.USUAL, v)); };
const face = src => src ? `<img alt="" src="${src}">` : `<i class="anon">${ICON.heart}</i>`;
// The steps for this customer: cleaning is there only when they ask for it
export const steps = () => { if (!cur) return null; const l = [['fish', ['Choose', 'Pumili']], ['scale', ['Weigh', 'Timbang']], ...(cur.v.cl ? [['brush', ['Clean', 'Linis']]] : []), ['wrap', ['Wrap', 'Balot']], ['coin', ['Price', 'Presyo']]], n = l.length; return { list: l, at: cur.at === 'pick' ? cur.k ? 1 : 0 : cur.at === 'clean' ? 2 : cur.at === 'wrap' ? n - 2 : n - 1 }; };
function serve(s) {
  if (c.busy()) return; snd('tap'); const v = s.v, known = h.met2(P, v); cur = { s, v, k: null, g: new Set(), o: {}, say: words(v), kg: known && !v.sp ? 0 : 1 }; c.close(s, () => new Promise(done => { cur.done = done; scale(); }), 1).then(() => c.after());
}
// About eight fish of a kind lie in front, from small to big
const shown = k => { const l = P.fish[k].map((g, i) => [g, i]), n = Math.min(Math.max(8, Math.ceil(cur.v.kg * 1500 / ((l.reduce((s, x) => s + x[0], 0) / l.length) || 1))), l.length); return Array.from({ length: n }, (_, i) => l[n < 2 ? 0 : Math.round(i * (l.length - 1) / (n - 1))]); };
export const dial = (w, want) => { const top = want * 1.6, a = x => Math.PI * (1 - Math.min(1, x / top)), at = (x, r) => `${(60 + Math.cos(a(x)) * r).toFixed(1)} ${(60 - Math.sin(a(x)) * r).toFixed(1)}`, arc = (p, q, col, r = 47) => `<path d="M${at(p * want, r)}A${r} ${r} 0 0 1 ${at(q * want, r)}" stroke="${col}"/>`; return `<svg class="dial" viewBox="0 0 120 68"><g fill="none" stroke-width="12">${arc(0, 1.6, '#f0dfc3')}${arc(.88, 1.12, '#a9dfb0')}${arc(.95, 1.05, '#3f9d56')}</g><path id="ndl" d="M60 60L${at(w, 42)}" stroke="#cf4b38" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="60" r="6" fill="#5c3f33"/></svg>`; };
const head = (extra = '') => `<div class="cust">${face(PIC[cur.v.id])}<div>${who(cur.v) ? `<b>${who(cur.v)}</b>` : ''}<p>“${cur.say}”</p>${extra}</div></div>`;
function scale() { if (cur) cur.at = 'pick';
  const { v, s } = cur, k = cur.k, g = [...cur.g].map(i => P.fish[k][i]), m = k ? h.weigh(P, v, k, g) : null, w = m?.w || 0, note = v.id && h.met2(P, v) && !h.LIKE[v.id].big && !v.sp;
  const gone = !P.fish[v.f].length, st = !w && gone ? H('gone', { f: t(h.FISH[v.f].n) }) : !k || !w ? H('tapF') : m.short ? H(m.all && m.ok ? 'last' : 'short') : m.sakto ? H('sakto') : m.heavy ? H('heavy') : H('good');
  const e = c.panel(`${head(cur.o.peeked ? `<p class="nt">${t(h.LIKE[v.id].note)}</p>` : '')}<div class="kinds">${h.KINDS.map(x => `<button data-k="${x}" aria-pressed="${x === k}" ${P.fish[x].length ? '' : 'disabled'}><img alt="" src="${PIC[x]}"><b>${t(h.FISH[x].n)}</b><small>${H('left', { n: kg(h.kilos(P, x)) + ' kg' })}</small></button>`).join('')}</div>
<div class="wgh"><div class="tray">${k ? shown(k).map(([q, i]) => `<button data-i="${i}" aria-pressed="${cur.g.has(i)}" aria-label="${t(h.FISH[k].n)}"><img alt="" src="${PIC[k]}" style="width:${Math.round(32 + 26 * Math.sqrt((q - 100) / 580))}px"></button>`).join('') : ''}</div><div class="scl">${dial(w, v.kg)}<b>${H('kg', { n: w.toFixed(2) })}</b><small>${H('wants', { n: v.kg })}</small></div></div><p class="st2${m?.sakto ? ' ok' : ''}">${st}</p>
<div class="two">${note && !cur.o.peeked ? `<button class="btn cream" id="svN">${H('notes')}</button>` : `<button class="btn cream" id="svX">${H('none')}</button>`}<button class="btn mango" id="svG" ${w && (!m.short || m.all) ? '' : 'disabled'}>${t(cur.v.cl ? ['Next: clean', 'Linisin na'] : ['Wrap it', 'Balutin na'])}</button></div>${note && !cur.o.peeked ? `<button class="lnk" id="svX">${H('none')}</button>` : ''}`, 'low srv');
  e.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { snd('pop', 2); if (cur.k !== b.dataset.k) cur.g = new Set(); cur.k = b.dataset.k; scale(); }); e.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; snd('slap'); cur.g.has(i) ? cur.g.delete(i) : cur.g.add(i); scale(); });
  if ($('svN')) $('svN').onclick = () => { snd('paper'); cur.o.peeked = 1; scale(); };
  $('svX').onclick = () => { snd('back'); h.refuse(P, v); s.p?.face('shy', 'smile'); over({ no: 1, say: H('tNo') }); };
  $('svG').onclick = () => { if (m.right || m.swap) { if (m.swap) { cur.say = H('swap'); } cur.m = m; cur.gr = g; snd('pour'); return v.cl ? clean() : wrapUp(); } snd('back'); s.p?.face('shy', 'oh'); cur.say = H('wrong', { c: t(cur.o.wrong ? h.ASK[v.f][1] : h.FISH[v.f].d) }); cur.o.wrong = 1; cur.g = new Set(); scale(); };
}
// Brush the scales off. As it is, is fine too: a clean fish only earns a tip
function clean() { if (cur) cur.at = 'clean';
  const { k } = cur; let left = 0, dead = 0; cur.say = H('cleanA');
  const e = c.panel(`${head()}<div class="brd" id="brd"><img alt="" src="${PIC[k]}">${Array.from({ length: 22 }, (_, i) => { const x = 22 + (i % 8) * 7.2 + (i >> 3) * 2.4, y = 36 + (i >> 3) * 11 + (i % 2) * 5; return `<i style="left:${x}%;top:${y}%"></i>`; }).join('')}</div><p class="st2" id="clS">${H('cleanT')}</p><button class="btn cream wide" id="clN">${H('asIs')}</button>`, 'low srv');
  const b = $('brd'), dots = [...b.querySelectorAll('i')]; left = dots.length; const rub = ev => { if (dead) return; for (const d of dots) { if (d.off) continue; const r = d.getBoundingClientRect(); if (Math.hypot(r.left + r.width / 2 - ev.clientX, r.top + r.height / 2 - ev.clientY) < 30) { d.off = 1; d.className = 'off'; left--; if (left % 3 === 0) snd('scrub'); } } if (!left) { dead = 1; cur.o.clean = 1; b.classList.add('ok'); $('clS').textContent = H('cleanOk'); $('clS').classList.add('ok'); $('clN').textContent = H('next'); $('clN').className = 'btn mango wide'; snd('splash'); snd('win'); cur.s.p?.face('happy', 'open'); } };
  b.onpointerdown = ev => { b.setPointerCapture?.(ev.pointerId); rub(ev); }; b.onpointermove = rub; $('clN').onclick = () => { snd('tap'); wrapUp(); };
}
// One tap for the knot. It keeps going back and forth, so there is no hurry
function wrapUp() { if (cur) cur.at = 'wrap';
  c.panel(`${head()}<div class="wrp"><svg viewBox="0 0 64 44"><path d="M6 12 32 5l26 7v22l-26 7-26-7z" fill="#f3e3c2" stroke="#8a6b58" stroke-width="2.500" stroke-linejoin="round"/><path d="M6 12l26 9 26-9M32 21v20" fill="none" stroke="#8a6b58" stroke-width="2"/><path d="M19 8.500v29M45 8.500v29" stroke="#f0705c" stroke-width="2.500"/></svg><div class="bar"><s></s><i id="knt"></i></div></div><p class="st2" id="wrS">${H('wrapT')}</p><button class="btn mango wide" id="wrB">${H('tie')}</button>`, 'low srv');
  $('wrB').onclick = async () => { const k = $('knt'), b = k.parentNode.getBoundingClientRect(), r = k.getBoundingClientRect(), x = (r.left + r.width / 2 - b.left) / b.width, ok = Math.abs(x - .5) < .14; $('wrB').disabled = true; k.style.animationPlayState = 'paused'; cur.o.wrap = ok ? 1 : 0; snd('paper'); if (ok) snd('win'); $('wrS').textContent = H(ok ? 'wrapOk' : 'wrapSo'); $('wrS').classList.toggle('ok', ok); await wait(550); if (cur) h.board(P) ? ask(P.board?.[cur.k] || 'fair') : price(); };
}
function price() { if (cur) cur.at = 'pay';
  const { v, k, m } = cur, b = (id, n, d) => `<button data-t="${id}" class="t_${id}"><strong>${peso(h.amount(k, m, h.TIER[id]))}</strong><b>${H(n)}</b><small>${H(d)}</small></button>`;
  const e = c.panel(`${head()}<h3>${H('price')}</h3><div class="tiers">${b('suki', 'pSuki', 'pS')}${b('fair', 'pFair', 'pF')}${b('high', 'pHigh', 'pH')}</div>`, 'low srv');
  e.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { snd('tap'); ask(x.dataset.t); });
}
function ask(id) { const { v, k, m } = cur, a = h.answer(P, v, m, id); if (!a) return sold(h.TIER[id], id === 'suki'); cur.s.p?.face('shy', 'oh'); cur.say = H('tEn', { p: peso(h.amount(k, m, a.low)) }); tawad(a); }
function tawad(a, no) {
  const { k, m } = cur, p = x => peso(h.amount(k, m, x)); c.panel(`${head()}<div class="two"><button class="btn cream" id="twL">${H('yes', { p: p(a.low) })}</button>${no ? '' : `<button class="btn mango" id="twM">${H('mid', { p: p(a.mid) })}</button>`}</div>`, 'low srv');
  $('twL').onclick = () => sold(a.low); if ($('twM')) $('twM').onclick = () => { if (a.ok) return sold(a.mid); cur.o.pushed = 1; snd('back'); cur.say = H('midNo', { p: p(a.low) }); tawad(a, 1); };
}
function sold(rate, kind) { const { v, k, m, gr, o } = cur, had = h.met2(P, v); o.kind = kind; const r = h.sell(P, v, k, gr, m, rate, o); cur.s.p?.face('happy', 'open'); cur.s.p?.jump(.2); over({ ...r, m, say: H(r.mem ? 'tMem' : m.sakto ? 'tS' : m.heavy ? 'tH' : kind ? 'tK' : 't1'), learn: v.id && !had && h.met2(P, v) ? v.id : 0 }); }
async function over(r) {
  const { s, v, done } = cur; cur = null; ui.closeSheet(); const at = V(s.x, 2.4, s.z), [a, b] = toScreen(at);
  if (!r.no) { snd('coin'); ui.float('+' + peso(r.v) + (r.tip ? ` +${r.tip}` : ''), a, Math.max(80, b), 'pay'); burst('coin', at.clone().setY(1.5), 6); if (r.hearts) { snd('heart'); burst('heart', at, r.hearts * 7, { wide: .9 }); } if (r.m.sakto || r.mem) snd('win'); sim.addFeel(P, 'fresh', 1 + r.hearts); }
  c.toast(r.learn ? `${r.say} ${H('learned', { n: c.name(r.learn) })}` : r.say, r.learn ? 4600 : 2600); c.say(s, r.say); c.xp(r.no ? 0 : 3 + Math.round(r.v / 30)); await wait(650); const told = v.id && !r.no && c.on() && sim.tale(P, v.id); s.stay = told ? 1 : 0; crowd.served(s, !r.no); if (told) c.tale(s); c.save(); done();
}
// ---- the evening
export function leftovers(then) {
  if (!P.bought) { ready(); return then(); } for (const v of left()) h.refuse(P, v); const n = h.kilos(P); if (!n) return then(); const know = Object.keys(P.know || {}).filter(k => k !== 'bebang'), id = know.includes('lola') ? 'lola' : know[P.day % (know.length || 1)] || 'gino', nm = c.name(id);
  const row = (k, i, a, b) => `<button class="it" data-w="${k}">${i}<div><b>${a}</b><p>${b}</p></div></button>`, e = c.panel(`<h2>${H('leftT', { n: kg(n) })}</h2><p>${H('leftP')}</p>${row('dry', ic('sun'), H('oDry'), H('oDryP', { p: peso(h.leftPay(P, 'dry')) }))}${h.iced(P) ? row('ice', ic('fish'), H('oIce'), H('oIceP')) : ''}${row('cheap', ic('coin'), H('oCheap'), H('oCheapP', { p: peso(h.leftPay(P, 'cheap')) }))}${row('give', `<img alt="" src="${PIC[id]}">`, H('oGive', { n: nm }), H('oGiveP'))}`, 'lft');
  e.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const w = b.dataset.w; h.clearUp(P, w, id); snd(w === 'give' ? 'heart' : w === 'dry' ? 'paper' : 'coin'); ui.closeSheet(); c.save(); then(); });
}
export const receipt = () => h.KINDS.filter(k => P.h.by?.[k]).map(k => `<div><dt>${t(h.FISH[k].n)} <small>${H('kg', { n: kg(P.h.by[k].w) })}</small></dt><dd>${peso(P.h.by[k].v)}</dd></div>`).join('') + (P.h.tips ? `<div><dt>${H('tips')}</dt><dd>${peso(P.h.tips)}</dd></div>` : '') + [['rDry', P.h.dry], ['rCheap', P.h.cheap]].map(([k, v]) => v ? `<div><dt>${H(k)}</dt><dd>${peso(v)}</dd></div>` : '').join('');
export function report(last) { const x = P.h, miss = Object.entries(x.miss).sort((a, b) => b[1] - a[1])[0]; return `<p>${H('best', { a: x.sakto, b: x.mem, c: x.tips })}</p>${miss ? `<p>${H('miss', { n: miss[1], f: t(h.FISH[miss[0]].n) })}</p>` : ''}${last ? '' : today(h.eventOf(P.day + 1), H('tomo'))}`; }
