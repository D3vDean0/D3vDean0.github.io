// The food bazaar on the screen: going there and back, families who walk around, tickets, the team and its own Build.
import { cover } from './weather3d.js';
import { V, toScreen, toPlane as onPlane, frame, sunAt, quality, wide, pinching } from '../core/stage.js';
import { input } from '../core/input.js';
import { ui, $, PIC, show } from '../core/ui.js';
import { snd } from '../core/audio.js';
import { burst } from '../core/fx.js';
import { t as say } from '../data/text.js';
import { num } from '../data/goals.js';
import { stepping } from '../world/crowd.js';
import { photo } from '../core/stage.js';
import { NAME } from '../phases/kit.js';
import { i as pc, sign as SIGN, starPic } from './icons.js';
import * as W from './sky.js';
import * as R from './perya.js';
import * as D from './perya3d.js';
import * as F from './fairisle.js';
const at3 = (x, y, z) => V(D.ox + x, y, z + D.oz), toPlane = (p, y) => { const q = onPlane(p, y); if (q) q.z -= D.oz; return q; };
const L = (k, v) => say(R.PT[k], v), nm = k => say(R.THINGS[k].n), who = k => say(NAME[k][0]), peso = n => '₱' + num(n), rnd = Math.random, any = l => l[rnd() * l.length | 0];
let c, P, on = 0, mode = '', look = { x: 0, z: 0, w: 38 }, ghost = null, tab = 'all', groups = [], fields = {}, T0 = 0, spawnT = 0, chk = 0, pay = {}, payT = 0, wishT = 0, first = 1, told = 0;
export const open = x => { c = x; P = x.P; };
export const here = () => !!on, building = () => mode === 'build';
export const dbg = { get groups() { return groups; }, get ghost() { return ghost; }, R, D, tap: it => card(it) };
const face = k => PIC['pr_' + k] ||= photo(D.body(k), { w: 1.75, at: [0, 1.18, 0], az: .25, el: .08 });
// ---- going there and back
export async function enter(now) {
  if (on || !P.pr) return; const my = c; ui.closeSheet(); c.away(); on = 1; mode = ''; fields = {}; D.draw(P); D.root.visible = true; $('pk').classList.add('prz'); look = { x: 0, z: wide() ? 4.5 : 4, w: wide() ? 41 : 26 }; if (first) { first = 0; fill(); } hands(); c.hud(); tell(); const f = aim(now ? 0 : 1500); if (!now) await f; if (!my.live() || !on) return;
  if (!P.pr.hi) { P.pr.hi = 1; c.toast(L('hello'), 6500); } else if (!R.running(P) && !P.done) c.toast(L('shut'), 4000); else if (P.min >= 1080 && P.pr.lights) c.toast(L('night'), 4500);
}
export async function out(now) { if (!on) return; const my = c; if (!now) snd('whoosh'); finish(); on = 0; drop(); mode = ''; $('pk').classList.remove('prz', 'bld', 'hld'); show('pkTray', false); D.squares(null); D.front(true); c.back(now ? 0 : 1300); c.hud(); c.save(); }
export function clear() { if (on) out(true); for (const g of groups) for (const m of g.m) m.o.removeFromParent(); groups = []; first = 1; told = 0; D.root.visible = false; }
export function relabel() { if (P.pr) D.draw(P); if (!on) return; if (mode === 'build') tray(); c.hud(); }
export const eye = () => look;
// On the island map the fair is always there. People only walk when it is in the picture
let seen = 0; export function show3d() { D.root.visible = !!P.pr; if (P.pr) D.draw(P); }
export const inView = v => { seen = v; };
export const nightly = p => !!on && R.lit(p) && p.min < R.NIGHT;
export function aim(ms = 0) { D.front(look.w > 21); look.w = Math.max(wide() ? 13 : 9, Math.min(wide() ? 46 : 31, look.w)); look.x = Math.max(-17, Math.min(17, look.x)); look.z = Math.max(-11, Math.min(mode === 'build' ? 11 : 20, look.z)); sunAt(D.ox + Math.round(look.x / 2) * 2, D.oz + Math.round(look.z / 2) * 2 - 1); const k = Math.min(1, Math.max(0, (look.w - 12) / 22)), b = mode === 'build'; return frame({ at: [D.ox + look.x, .6, D.oz + look.z], az: 0, el: b ? .85 : (wide() ? .27 : .38) + k * .26, w: look.w * (b && wide() ? 1.12 : 1), h: 1, up: b ? .1 : wide() ? -.03 : 0 }, ms); }
// ---- touch
const itemAt = p => { for (const y of [2, 1, 0]) { const q = toPlane(p, y); if (!q) continue; const i = Math.floor((q.x - D.ox + R.W) / 2), z = Math.floor((q.z + R.D + 1) / 2), it = P.pr.items.find(o => R.cells(o).some(([a, b]) => a === i && b === z)); if (it) return it; } };
function hands() {
  let last, from, far, grab; const zoom = pinching(() => look, () => aim()); input.set({
    down(p) { from = last = p; far = 0; grab = null; if (ghost) { const q = toPlane(p, 0), [x, z] = R.mid(ghost), [w, d] = R.dims(ghost.k, ghost.r); if (q && Math.abs(q.x - D.ox - x) < w + 1 && Math.abs(q.z - z) < d + 1) grab = [x - q.x, z - q.z]; } },
    move(p) { if (!last) { last = p; from ||= p; far ??= 0; return; } far = Math.max(far, Math.hypot(p.x - from.x, p.y - from.y)); const a = toPlane(last, 0), b = toPlane(p, 0); last = p; if (!a || !b || far < 7) return; if (grab) return to(b.x + grab[0], b.z + grab[1]); look.x += a.x - b.x; look.z += a.z - b.z; aim(); },
    pinch(g, m, one) { far = 99; if (!g) last = null; zoom(g, m, one); },
    up(p) { if (far > 9) return; const it = itemAt(p); if (mode === 'build') { if (ghost) { const q = toPlane(p, 0); if (!grab && q) to(q.x - D.ox, q.z); } else if (it) lift(it); } else if (it && R.THINGS[it.k].pop) { snd('tap'); card(it); } },
  });
}
// ---- Build
export function build(b) { if (b === (mode === 'build')) return; snd('tap'); if (!b) { drop(); mode = ''; $('pk').classList.remove('bld'); show('pkTray', false); D.squares(null); fields = {}; replan(); aim(400); c.hud(); c.save(); c.check(); return; } mode = 'build'; $('pk').classList.add('bld'); show('pkTray', true); $('ghNo').onclick = () => { snd('back'); drop(); }; $('ghRot').onclick = turn; $('ghOk').onclick = settle; $('ghBox').hidden = true; tray(); paint(); aim(400); c.hud(); }
function tray() {
  $('pkTabs').innerHTML = R.TABS.map(([k, n]) => `<button data-t="${k}" aria-pressed="${k === tab}">${say(n)}</button>`).join('');
  const l = Object.keys(R.THINGS).filter(k => tab === 'all' || R.THINGS[k].tab === tab).map(k => { const w = R.canBuy(P, k); return [w === 'opens' ? 50 + Object.keys(R.THINGS).indexOf(k) : w === 'has' || w === 'full' ? 90 : R.THINGS[k].max ? 10 : 0, `<button data-k="${k}" class="${w === 'opens' || w === 'has' || w === 'full' ? 'level' : w}${ghost && !ghost.id && ghost.k === k ? ' on' : ''}"><img alt="" src="${D.pic(k)}"><b>${nm(k)}</b><em>${w === 'opens' ? L('opens', { p: peso(R.THINGS[k].at) }) : w === 'has' || w === 'full' ? '✓' : peso(R.THINGS[k].price)}</em></button>`]; }).sort((a, b) => a[0] - b[0]);
  const e = $('pkCards'), x = e.scrollLeft; e.innerHTML = l.map(q => q[1]).join(''); e.scrollLeft = x; $('pkTabs').querySelectorAll('button').forEach(b => b.onclick = () => { snd('tap'); tab = b.dataset.t; e.scrollLeft = 0; tray(); }); e.querySelectorAll('[data-k]').forEach(b => b.onclick = () => choose(b.dataset.k));
}
function choose(k) { const w = R.canBuy(P, k); if (w) { snd('back'); return c.toast(w === 'opens' ? L('opens', { p: peso(R.THINGS[k].at) }) : L(w)); } drop(); if (k === 'parking') { R.buy(P, { k }); F.fresh(); D.draw(P); snd('chorus', 1); drop(); mode = 'build'; build(false); look.z = 14; look.w = wide() ? 34 : 24; aim(900); for (const x of [-10, 0, 10]) burst('spark', at3(x, 1.5, 24), 14, { wide: 6 }); c.toast(L('parked'), 6000); c.save(); c.hud(); c.check(); return; } if (k === 'lights') { R.buy(P, { k }); D.draw(P); snd('chorus', 1); for (const x of [-12, 0, 12]) burst('spark', at3(x, 5, -9), 14, { wide: 6 }); c.toast(L('lit') + ' ' + L('night'), 6000); c.save(); c.hud(); c.check(); return tray(); } const o = R.spot(P, k); if (!o) { snd('back'); return c.toast(L('noroom')); } hold(o); snd('pop', 3); c.toast(L('tip')); tray(); }
function hold(o) { ghost = { ...o }; ghost.o = D.make(o.k); D.root.add(ghost.o.g); $('pk').classList.add('hld'); show('pkGh', true); D.draw(P, ghost.id); const [x, z] = R.mid(ghost); if (Math.abs(x - look.x) > look.w * .3 || Math.abs(z - look.z) > 5) { look.x = x; look.z = z; aim(400); } ghostDraw(); }
function drop() { if (!ghost) return; ghost.o.g.removeFromParent(); ghost = null; $('pk').classList.remove('hld'); show('pkGh', false); D.draw(P); if (mode === 'build') { paint(); tray(); } }
const lift = it => { snd('pop', 2); hold(it); };
function ghostDraw() { D.put(ghost.o, ghost); ghost.o.g.position.y = .25; ghost.o.tick?.(T0, 1, 0); ghost.bad = R.fits(P, ghost); $('ghOk').classList.toggle('dim', !!ghost.bad); paint(); }
function to(x, z) { const [w, d] = R.dims(ghost.k, ghost.r), i = Math.max(0, Math.min(R.W - w, Math.round((x + R.W - w) / 2))), k = Math.max(0, Math.min(R.D - d, Math.round((z + R.D + 1 - d) / 2))); if (i === ghost.i && k === ghost.z) return; ghost.i = i; ghost.z = k; snd('pop', 0); ghostDraw(); }
function turn() { snd('whoosh'); const [x, z] = R.mid(ghost); ghost.r = (ghost.r + 1) % 4; ghost.i = NaN; to(x, z); }
function settle() { const g = ghost; if (g.bad) { snd('back'); return c.toast(L(g.bad)); } const [x, z] = R.mid(g); if (g.id) { const it = P.pr.items.find(i => i.id === g.id); it.i = g.i; it.z = g.z; it.r = g.r; snd('knock'); } else { if (!R.buy(P, g)) return; snd('coin', 3); c.xp(12); } burst('dust', at3(x, .4, z), 14, { wide: R.THINGS[g.k].w * .8 }); if (!g.id) burst('spark', at3(x, 2.5, z), 12, { wide: 3 }); drop(); c.save(); c.hud(); c.check(); }
function paint() { const l = [], no = new Set(); for (const o of P.pr.items) if (o.id !== ghost?.id) for (const q of R.cells(o)) no.add(q.join()); const g = ghost ? new Set(R.cells(ghost).map(q => q.join())) : new Set(), dr = ghost && !R.THINGS[ghost.k].joy ? R.door(ghost).join() : ''; for (let a = 0; a < R.W; a++) for (let b = 0; b < R.D; b++) { const k = a + ',' + b; if (g.has(k)) l.push([a, b, ghost.bad ? 3 : 2]); else if (!no.has(k)) l.push([a, b, k === dr ? 1 : 0]); } D.squares(l); }
// ---- a ticket, who runs it, and its upgrade
const starsOf = it => `<span class="pst">${[1, 2, 3].map(n => starPic(n <= it.lv)).join('')}</span>`;
const priceRow = it => { const [a, b] = R.lims(it); return `<div class="ptk"><span>${L(R.THINGS[it.k].tab === 'food' ? 'food' : 'ticket')}</span><button class="btn cream" data-d="-1" aria-label="−" ${it.p <= a ? 'disabled' : ''}>−</button><b>${peso(it.p)}</b><button class="btn cream" data-d="1" aria-label="+" ${it.p >= b ? 'disabled' : ''}>+</button></div>`; };
function card(it, y = 0) {
  const d = P.pr.day.by[it.id] || [0, 0], u = R.upCost(it), e = c.panel(`<div class="prw"><div><div class="tm prh"><img alt="" src="${D.pic(it.k)}"><div><h3>${nm(it.k)}</h3>${starsOf(it)}<p>${L('today')}: ${L('guests', { n: num(d[0]) })}, ${L('made', { p: peso(d[1]) })}</p></div></div>${priceRow(it)}<p class="pfl f${R.feel(it)}">${L('p' + R.feel(it))}</p></div><div><h3>${L('who')}</h3><div class="stb sl pw">${['', ...Object.keys(R.FOLK)].map(k => { const o = k && R.where(P, k), mine = (it.by || '') === k, best = k && R.FOLK[k].likes.includes(it.k); return `<button data-w="${k}" aria-pressed="${mine}"><img alt="" src="${k ? face(k) : face('n4')}"><b>${k ? who(k) : L('helper')}</b><small${best ? ' class="gd"' : ''}>${best ? '★ ' + L('best') : o && !mine ? L('busyAt', { x: nm(o.k) }) : peso(R.wage(k))}</small></button>`; }).join('')}</div><button class="btn cream wide" id="prU" ${!u || P.money < u ? 'disabled' : ''}>${u ? L('up', { p: peso(u) }) + `<small>${L('upP')}</small>` : L('upMax')}</button></div></div><div class="two"><button class="btn cream" id="prM">${L('move')}</button><button class="btn mango" data-x>${L('done')}</button></div>`, 'prx'); e.scrollTop = y;
  const again = () => { D.draw(P); c.save(); c.hud(); card(it, e.scrollTop); }; e.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { R.charge(it, +b.dataset.d); snd('pop', it.p / 5); again(); }); e.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { R.assign(P, it, b.dataset.w); snd('tap'); again(); c.check(); });
  $('prU').onclick = () => { if (!R.upgrade(P, it)) return; const [x, z] = R.mid(it); burst('spark', at3(x, 4, z), 24, { wide: 4 }); snd('chorus', 1); again(); c.check(); }; $('prM').onclick = () => { ui.closeSheet(); build(true); lift(it); };
}
export function list(y = 0) {
  snd('tap'); const j = R.joy(P), e = c.panel(`<h2>${L('name')}</h2><p class="pfl">${L('w' + j.wish)}</p>${R.sells(P).map(it => { const d = P.pr.day.by[it.id] || [0, 0]; return `<div class="tm prl" data-i="${it.id}"><button data-o><img alt="" src="${D.pic(it.k)}"></button><div><h3>${nm(it.k)}</h3><p>${L('guests', { n: num(d[0]) })}, ${peso(d[1])}</p></div>${priceRow(it)}</div>`; }).join('')}<button class="btn cream wide" data-x>${L('done')}</button>`); e.scrollTop = y;
  e.querySelectorAll('[data-i]').forEach(r => { const it = P.pr.items.find(o => o.id === +r.dataset.i); r.querySelector('[data-o]').onclick = () => { snd('tap'); card(it); }; r.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { R.charge(it, +b.dataset.d); c.save(); c.hud(); list(e.scrollTop); }); });
}
export function team() {
  snd('tap'); const e = c.panel(`<h2>${L('bTeam')}</h2><p>${L('teamP')}</p>${Object.keys(R.FOLK).map(k => { const o = R.where(P, k); return `<div class="tm"><img alt="" src="${face(k)}"><div><h3>${who(k)}</h3><p>${say(R.FOLK[k].x)}. ${L('best')}: ${R.FOLK[k].likes.map(nm).join(', ')}</p></div><button class="btn ${o ? 'cream' : 'mango'}" data-f="${k}">${o ? nm(o.k) : L('free')}</button></div>`; }).join('')}<button class="btn cream wide" data-x>${L('done')}</button>`);
  e.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { snd('tap'); const k = b.dataset.f, now = R.where(P, k), q = c.panel(`<div class="tm"><img alt="" src="${face(k)}"><div><h3>${who(k)}</h3><p>${L('pay', { p: peso(R.wage(k)) })}</p></div></div><div class="stb big pw">${R.sells(P).map(it => `<button data-g="${it.id}" aria-pressed="${it === now}"><img alt="" src="${D.pic(it.k)}"><b>${nm(it.k)}</b><small${R.FOLK[k].likes.includes(it.k) ? ' class="gd"' : ''}>${R.FOLK[k].likes.includes(it.k) ? '★ ' + L('best') : it.by ? who(it.by) : L('helper')}</small></button>`).join('')}<button data-g="0" aria-pressed="${!now}"><b>${L('free')}</b></button></div><button class="btn cream wide" id="prB">${L('done')}</button>`); $('prB').onclick = team; q.querySelectorAll('[data-g]').forEach(x => x.onclick = () => { const it = P.pr.items.find(o => o.id === +x.dataset.g); if (it) R.assign(P, it, k); else if (now) now.by = null; D.draw(P); c.save(); c.check(); team(); }); });
}
// ---- the map row and the evening
export const row = () => { const w = R.can(P); return `<div class="tm${w === 'need' ? ' lk' : ''}"><i class="ar" style="--c:#f58a74">${pc('ride')}</i><div><h3>${L('row')}</h3><p>${L('sub')}</p></div>${w === 'open' ? `<button class="btn mango" id="prGo">${L('go')}</button>` : w === 'need' ? `<b class="in">${L('need')}</b>` : `<button class="btn mango" id="prGo" ${w ? 'disabled' : ''}>${peso(R.COST)}</button>`}</div>`; };
export const bind = () => { const b = $('prGo'); if (!b) return; b.onclick = async () => { const had = !!P.pr; if (!had && !R.open(P)) return; snd('whoosh'); c.save(); if (!had) { snd('chorus', 1); c.unveil(); } await enter(); if (!had && on) { c.xp(60); for (const x of [-8, 0, 8]) burst('spark', at3(x, 5, 6), 20, { wide: 6 }); c.check(); } }; };
export const receipt = (d, r) => d.pr ? r(L('row') + ` <small>(${L('guests', { n: num(d.pr.g) })})</small>`, peso(d.pr.s)) + r(L('rowT'), '−' + peso(d.pr.c), 'minus') : '';
export const report = () => P.pr ? `<p><b>${L('row')}:</b> ${L('w' + R.joy(P).wish)}</p>` : '';
export const wish = () => { snd('tap'); c.toast(L('w' + R.joy(P).wish), 4500); };
export const sky = () => R.SKY[W.sky(P)] || 1;
// ---- money while the day goes by, here or in the palengke
export function earn(mins) { if (!P?.pr) return; R.tick(P, mins, sky(), on ? (it, n, v) => { pay[it.id] = (pay[it.id] || 0) + v; } : null); }
function finish() { pay = {}; }
function tell() { const l = R.news(P); if (l.length) { snd('chorus', 1); c.toast(l.length > 3 ? L('unls') : L('unl', { x: l.map(nm).join(', ') }), 6000); c.save(); told = 1; if (mode === 'build') tray(); } }
export function hud(h) {
  const n = R.nextUp(P), at = n && R.THINGS[n].at, k = P.min >= 1080; h.set('pkHap', pc('heart') + Math.round(R.joy(P).v * 100) + '%'); h.set('pkGoal', pc('goal') + (n ? `${num(P.pr.e)}<small>/${num(at)}</small><em>${L('next', { x: nm(n) })}</em>` : num(P.pr.e))); $('pkGoal').style.display = '';
  const btn = (id, i, x, q) => h.set(id, pc(i) + `<span>${x}</span>${q ? '<q></q>' : ''}`), b = mode === 'build'; for (const x of ['pkEnd', 'pkSell', 'pkNear', 'pkBook', 'pkFar', 'pkOut']) show(x, false); for (const x of ['pkMap', 'pkBuild', 'pkUps', 'pkTeam', 'pkGate']) show(x, true);
  btn('pkMap', 'market', L('back')); b ? h.set('pkBuild', `<span>${L('done')}</span>`) : btn('pkBuild', 'build', L('bBuild'), Object.keys(R.THINGS).some(x => !R.THINGS[x].max && !R.canBuy(P, x))); btn('pkUps', 'ticket', L('bList')); btn('pkTeam', 'team', L('bTeam')); ['pkMap', 'pkBuild', 'pkUps', 'pkTeam'].forEach((x, i) => $(x).style.setProperty('--n', i));
  const s = P.done ? '' : P.gate ? '' : k ? P.pr.lights && P.min < R.NIGHT ? 'end' : 'end' : c.unplanned() ? 'plan' : 'open'; show('pkGate', !!s && !b); if (s === 'end') h.sq('pkGate', 'moon', L('bEnd')); else if (s) h.sgn('pkGate', L(s === 'plan' ? 'bPlan' : 'bOpen')); if (s) $('pkGate').style.setProperty('--n', 0);
}
export async function gate() { if (P.done || mode === 'build') return; snd('tap'); if (P.min >= 1080) return c.evening(); if (c.unplanned()) { await out(); return c.plan(); } if (!P.gate) { c.openGate(); c.toast(L('both'), 3500); c.hud(); } }
// ---- families
const ADULT = ['n1', 'n2', 'n4', 'n5', 'n7', 'n8', 'n10', 'n11', 'n12', 'n13', 'n14', 'mama', 'weng', 'jun', 'luz', 'bebang'].slice(0, 13), KID = ['mika', 'tonton', 'ton2', 'n3', 'n9'], cap = () => [32, 24, 16, 10][quality.tier];
const fieldOf = k => fields[k] ||= k === 'gate' ? R.field(P.pr.items, R.FRONT) : R.field(P.pr.items, R.door(P.pr.items.find(i => i.id === k)));
function spawn(cell) {
  const n = 1 + (rnd() < .75) + (rnd() < .35), used = new Set(groups.flatMap(g => g.m.map(q => q.id))), pick = l => { const f = l.filter(x => !used.has(x) && !R.where(P, x)); const x = any(f.length ? f : l); used.add(x); return x; }, at = cell || R.FRONT, [x, z] = R.centre(at), g = { x, z: cell ? z : z + 3.4, at, st: 'pick', t: 0, left: 2 + (rnd() * 3 | 0), m: [] };
  for (let i = 0; i < n; i++) { const id = pick(i ? KID : ADULT), o = D.body(id, i ? .78 : 1); o.position.set(g.x - i * .7, 0, g.z + i * .5); D.root.add(o); g.m.push({ id, o, n: groups.length * 3 + i, ox: (i % 2 ? .75 : -.75) * (i ? 1 : 0), oz: i ? .55 : 0 }); } groups.push(g);
}
function fill() { if (!R.running(P)) return; const f = [...fieldOf('gate').keys()]; for (let i = 0; i < 8; i++) { const k = any(f); spawn([Math.floor(k / 100), k % 100]); } }
export function replan() { fields = {}; const f = fieldOf('gate'); for (const g of groups) { if (g.st === 'sit' || g.st === 'at') { g.st = 'pick'; for (const m of g.m) m.o.visible = true; } g.go = null; if (!f.has(g.at[0] * 100 + g.at[1])) { g.at = R.FRONT; [g.x, g.z] = R.centre(R.FRONT); for (const m of g.m) m.o.position.set(g.x, 0, g.z); } if (g.st === 'walk') g.st = 'pick'; } }
function next(g) {
  if (g.left-- <= 0 || !R.running(P)) { g.goal = 'gate'; g.st = 'walk'; return; } const l = P.pr.items.filter(i => i.id !== g.goal && (R.THINGS[i.k].pop || i.k === 'table' && !groups.some(q => q !== g && q.goal === i.id))); if (!l.length) { g.goal = 'gate'; g.st = 'walk'; return; }
  const w = l.map(i => i.k === 'table' ? .5 : R.rate(P, i) * 16), s = w.reduce((a, b) => a + b, 0); let r = rnd() * s, i = 0; while (i < l.length - 1 && (r -= w[i]) > 0) i++; g.goal = l[i].id; g.st = 'walk'; g.go = null;
}
function walk(dt, t) {
  const wetN = W.raining(P); for (const it of P.pr.items) { const q = D.have.get(it.id); if (q?.man && !q.sy) cover(q.man, wetN && R.THINGS[it.k].tab !== 'food', dt, it.id); }
  const sum = R.running(P) ? R.sells(P).reduce((a, i) => a + R.rate(P, i), 0) : 0, want = sum ? Math.min(cap(), 5 + cap() * sum / 1.15) : 0, n = groups.reduce((a, g) => a + g.m.length, 0); if ((spawnT -= dt) < 0 && n < want) { spawnT = .7 + rnd(); spawn(); }
  for (let q = groups.length; q--;) { const g = groups[q]; if (g.st === 'pick') next(g); const it = g.goal === 'gate' ? null : P.pr.items.find(i => i.id === g.goal);
    if (g.st === 'walk') {
      if (!it && g.goal !== 'gate') { g.st = 'pick'; continue; } if (!g.go) { const f = fieldOf(g.goal), o = R.down(f, ...g.at); if (o?.length) { g.to = any(o); const [x, z] = R.centre(g.to); g.go = [x + (rnd() - .5) * .9, z + (rnd() - .5) * .7]; } else if (g.goal === 'gate') { g.go = [g.x, g.z + 4.5]; g.bye = 1; } else if (f.has(g.at[0] * 100 + g.at[1])) { g.st = it.k === 'table' ? 'sit' : 'at'; g.t = it.k === 'table' ? 7 + rnd() * 5 : R.THINGS[it.k].tab === 'food' ? 3.5 + rnd() * 3 : 6 + rnd() * 5; g.slot = groups.filter(x => x !== g && x.goal === g.goal && x.st === 'at').length % 3; } else { g.st = 'pick'; g.left--; } }
      if (g.go) { const dx = g.go[0] - g.x, dz = g.go[1] - g.z, d = Math.hypot(dx, dz), v = 1.75 * dt; if (d <= v) { g.x = g.go[0]; g.z = g.go[1]; if (g.bye) { for (const m of g.m) m.o.removeFromParent(); groups.splice(q, 1); continue; } g.at = g.to; g.go = null; } else { g.x += dx / d * v; g.z += dz / d * v; g.r = Math.atan2(dx, dz); } }
    } else if ((g.t -= dt) < 0) { if (it && R.THINGS[it.k].pop && R.joy(P).v > .6 && rnd() < .35 && on) burst('heart', at3(g.x, 2.3, g.z), 2, { wide: .5 }); for (const m of g.m) m.o.visible = true; g.st = 'pick'; }
    const face = it ? Math.atan2(R.mid(it)[0] - g.x, R.mid(it)[1] - g.z) : 0, ride = it && g.st === 'at' && D.have.get(it.id)?.seats && it.k !== 'stage';
    g.m.forEach((m, i) => { const o = m.o, p = o.position; let x, z, r = g.r || 0; if (g.st === 'sit' && it) { const [a, b] = R.mid(it), e = i * Math.PI / 2 + .78 + (i > 1 ? Math.PI / 2 : 0); x = a + Math.sin(e) * 1.45; z = b + Math.cos(e) * 1.45; r = e + Math.PI; } else { const c1 = Math.cos(r), s1 = Math.sin(r), k = g.st === 'at' ? 0 : 1; if (g.st === 'at') { r = face; const c2 = Math.cos(face), s2 = Math.sin(face), sx = m.ox + (g.slot - 1) * .9, sz = m.oz * .5 + g.slot * .55; x = g.x + sx * c2 - sz * s2; z = g.z - sx * s2 - sz * c2; } else { x = g.x + m.ox * c1 - m.oz * k * s1; z = g.z - m.ox * s1 - m.oz * k * c1; } }
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), v = 2.6 * dt; if (d > .05) { const f = Math.min(1, v / d); p.x += dx * f; p.z += dz * f; if (g.st !== 'sit' || d > .5) stepping(o, t, m.n); if (d > .4) r = Math.atan2(dx, dz); } else o.rotation.z = 0; if (d <= .05 || g.st === 'sit') p.y = g.st === 'sit' && d < .4 ? .28 : d <= .05 ? 0 : p.y; let q2 = r - o.rotation.y; q2 = Math.atan2(Math.sin(q2), Math.cos(q2)); o.rotation.y += q2 * Math.min(1, dt * 9); if (ride && d < .5) o.visible = false; cover(o, wetN && !(g.st === 'sit' && d < .4), dt, m.n); });
  }
}
// Nobody is in the picture while you build
const hid = new Set(); function veil(b) { if (b) { for (const o of [...groups.flatMap(g => g.m.map(m => m.o)), ...[...D.have.values()].map(o => o.man)]) if (o?.visible) { o.visible = false; hid.add(o); } } else if (hid.size) { for (const o of hid) o.visible = true; hid.clear(); } }
export function frameTick(dt, still) {
  veil(mode === 'build'); if (!P?.pr || !on && !seen) return; if (first) { first = 0; fields = {}; fill(); } T0 += dt; const q = still ? 0 : dt; if (mode === 'build') { ghost?.o.tick?.(T0, 1, dt); } else if (!still) walk(Math.min(.1, q * c.speed()), T0); D.move(T0, dt); const run = R.running(P) && mode !== 'build'; if (P.pr.parking) F.cars(Math.min(.1, q * c.speed()), run ? Math.min(quality.tier > 1 ? 5 : F.SLOTS, 3 + groups.length) : 0);
  for (const it of P.pr.items) if (R.THINGS[it.k].pop) { const o = D.have.get(it.id), n = o?.seats?.length; if (n) D.ride(it, run ? Math.max(1, Math.min(n, Math.round(n * Math.min(1, R.rate(P, it) / (R.THINGS[it.k].pop / 720 * 1.35))))) : 0); }
  D.night(P.min > 1040 || P.done ? 1 : 0, dt, on); D.steps(groups.flatMap(g => g.m.filter(m => m.o.visible).map(m => [m.o.position.x, m.o.position.z, 1.5, 1.35])));
  if ((payT -= dt) < 0) { payT = .55; const k = Object.keys(pay).sort((a, b) => pay[b] - pay[a])[0]; if (k) { const it = P.pr.items.find(i => i.id === +k); if (it && $('sheet').classList.contains('off') && mode !== 'build') { const [x, z] = R.mid(it), h = Math.min(5, D.have.get(it.id)?.h || 3), [a, b] = toScreen(at3(x, h, z)); if (a > 30 && a < innerWidth - 30 && b > 60 && b < innerHeight - 40) ui.float('+' + peso(pay[k]), a, b, 'pay sm'); if (rnd() < .3) snd('coin', 3); } delete pay[k]; } }
  if (on && (chk -= dt) < 0) { chk = .6; tell(); }
}
