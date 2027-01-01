// The village on the screen: walking and riding there, handing over an order, sitting in a home, and fixing things up.
import { V, toScreen, toPlane, frame, sunAt, sunFrom, tween, wait, quality, wide, pinching } from '../core/stage.js';
import { input } from '../core/input.js';
import { ui, $, PIC, show } from '../core/ui.js';
import { snd } from '../core/audio.js';
import { burst } from '../core/fx.js';
import { t as say } from '../data/text.js';
import { num } from '../data/goals.js';
import { person } from '../world/people.js';
import { folk, stepping } from '../world/crowd.js';
import { pic as goodPic } from '../phases/kit.js';
import { GOOD, CHATS } from './data.js';
import { i as pc } from './icons.js';
import * as view from './view.js';
import * as sim from './sim.js';
import * as VL from './village.js';
import * as D from './village3d.js';
const PI = Math.PI, L = (k, v) => say(VL.VT[k], v), peso = n => '₱' + num(n), HX = 200, AZ = .18;
const G = '<g stroke="#5e3f45" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round">', IC = {
  bike: `<g fill="none" stroke="#5e3f45" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="31" r="8.500" fill="#fffaf0"/><circle cx="36" cy="31" r="8.500" fill="#fffaf0"/><path d="M12 31l7-14h13l4 14M19 17l5 14 8-14M12 31h12M15 17h8" stroke="#e2695a" stroke-width="3.400"/><path d="M32 17l-2-6h6"/></g><path d="M34 8h11l-1.500 8h-8z" fill="#f2d096" stroke="#5e3f45" stroke-width="2.200" stroke-linejoin="round"/>`,
  walk: `${G}<path d="M9 17c0-7 10-8 11-1 1 6-2 8-2 13h-7c0-5-2-7-2-12z" fill="#fb9c86"/><path d="M11 32h7v4c0 5-7 5-7 0z" fill="#fb9c86"/><path d="M28 13c1-7 11-6 11 1 0 5-2 7-2 12h-7c0-5-3-7-2-13z" fill="#7dbddb"/><path d="M30 29h7v4c0 5-7 5-7 0z" fill="#7dbddb"/></g>`,
  flower: `${G}<path d="M24 26v17M24 38c-8 0-10-5-10-8 6 0 10 3 10 8zM24 41c7 0 9-4 9-7-5 0-9 2-9 7z" fill="#8fcb8f"/><g fill="#fb9c86"><circle cx="24" cy="9" r="5.500"/><circle cx="32" cy="15" r="5.500"/><circle cx="29" cy="24" r="5.500"/><circle cx="19" cy="24" r="5.500"/><circle cx="16" cy="15" r="5.500"/></g><circle cx="24" cy="17.500" r="4.500" fill="#ffd968"/></g>`,
  lamp: `${G}<path d="M22 22h4v18h5v4H17v-4h5z" fill="#6fa6b6"/><circle cx="24" cy="16" r="8" fill="#ffe383"/><path d="M13 12L18 5h12l5 7z" fill="#e2695a"/></g>`,
  ball: '<circle cx="24" cy="24" r="18.500" fill="#f0964c" stroke="#5e3f45" stroke-width="2.400"/><path d="M24 5.500v37M5.500 24h37M11 11c9 7 9 19 0 26M37 11c-9 7-9 19 0 26" fill="none" stroke="#5e3f45" stroke-width="2"/>',
  plaza: `${G}<path d="M24 12c-3-7-11-6-12 2M24 12c3-7 11-6 12 2M24 8v12" fill="none" stroke="#5bb8d0" stroke-width="3"/><path d="M13 20h22c0 6-4 8-9 8v6h-4v-6c-5 0-9-2-9-8z" fill="#fffaf0"/><path d="M5 33h38l-3 10H8z" fill="#b9e6ef"/></g>`,
};
export const pic = k => IC[k] ? `<svg viewBox="0 0 48 48">${IC[k]}</svg>` : pc(k);
let c, P, on = 0, inn = null, el, me = null, mover, riding = 1, pos = { x: 0, z: 0 }, face = -PI / 2, route = [], goal = null, look = { x: 0, z: 0, w: 15 }, auto = 1, load = 0, folks = [], opened = null, guest = null, trail = null, T = 0, mark = null, tagE = {}, stop = null, H3 = null, far = 0;
export const open = x => { c = x; P = x.P; };
export const here = () => !!on, roam = () => !!on && !inn && !talking && !c.busyNow(), indoors = () => !!inn;
let talking = 0;
export const eye = () => inn ? { x: HX, z: 0, w: 10 } : look;
export const dbg = { VL, D, get pos() { return pos; }, get route() { return route; }, get inn() { return inn; }, tap: id => toHome(id), to: (x, z) => walkTo(x, z), act: k => el?.querySelector(`[data-a="${k}"]`)?.click(), near: () => near() };
// ---- where you can walk: a grid of one step squares, and everything that stands on it
const X0 = -50, Z0 = -14, NX = 40, NZ = 33;
const edge = () => { const s = view.size(); return { x0: s.cx - s.w / 2, z1: s.z1 }; };
let grid = null;
function plan() {
  const f = P.vil.fix, box = [], ring = []; for (const id in VL.HOMES) { const h = VL.HOMES[id]; box.push([...h.at, h.r, h.h ? 2.5 : 2.85, h.h ? 2.2 : 2.6]); }
  for (const [x, z] of [[-39, -14], [-31, -14], [-23, -13], [-47, -5], [-38, 4], [-47, 5], [-35, 12.5], ...(f.plaza ? [] : [[-21, -6]]), ...(f.ball ? [] : [[-25, 13], [-22, 14]])]) ring.push([x, z, 1]); ring.push([-34, 8.9, 1.9]); if (!f.plaza) ring.push([-23.5, -1, 1.7]); else { ring.push([D.PLAZA[0], D.PLAZA[1], 1.7]); for (const [x, z] of [[-4.7, -.6], [0, -4.6], [4.5, .4]]) ring.push([D.PLAZA[0] + x, D.PLAZA[1] + z, .8]); }
  if (f.flower) for (const [x, z, r, w] of D.BEDS) box.push([x, z, r, w / 2 + .25, .7]); if (f.lamp) for (const [x, z] of D.LAMPS) ring.push([x, z, .5]); const lot = edge();
  grid = (x, z) => { const h = view.height(x, z); if (h === null || h < -.1 && view.height(x - 1, z) === null || x < X0 || z < Z0 || x > -11 || z > 18 || x > lot.x0 - 1.2 && z < lot.z1 + 1 || P.hl > 1 && x > -20 && z > 10.4) return false; for (const [a, b, r] of ring) if (Math.hypot(a - x, b - z) < r) return false; for (const [a, b, r, w, d] of box) { const u = (x - a) * Math.cos(r) - (z - b) * Math.sin(r), v = (x - a) * Math.sin(r) + (z - b) * Math.cos(r); if (Math.abs(u) < w && Math.abs(v) < d) return false; } return true; };
}
const sight = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .35); for (let i = 1; i < n; i++) if (!grid(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
function find(from, to) {
  const K = (x, z) => [Math.max(0, Math.min(NX - 1, Math.round(x - X0))), Math.max(0, Math.min(NZ - 1, Math.round(z - Z0)))], free = new Uint8Array(NX * NZ), prev = new Int32Array(NX * NZ).fill(-2), XY = n => [X0 + n % NX, Z0 + (n / NX | 0)]; for (let n = 0; n < NX * NZ; n++) free[n] = grid(...XY(n)) ? 1 : 0;
  const nearest = (x, z) => { let b = -1, v = 1e9; for (let n = 0; n < NX * NZ; n++) if (free[n]) { const [a, d] = XY(n), q = Math.hypot(a - x, d - z); if (q < v) { v = q; b = n; } } return b; }, s = nearest(...from), e0 = nearest(...to); if (s < 0) return [];
  const q = [s]; prev[s] = -1; for (let i = 0; i < q.length && prev[e0] === -2; i++) { const n = q[i], x = n % NX, z = n / NX | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const u = x + a, v = z + b, m = v * NX + u; if (u < 0 || v < 0 || u >= NX || v >= NZ || !free[m] || prev[m] !== -2 || a && b && !(free[z * NX + u] && free[v * NX + x])) continue; prev[m] = n; q.push(m); } }
  let e = e0; if (prev[e] === -2) { let v = 1e9; for (const n of q) { const [a, d] = XY(n), w = Math.hypot(a - to[0], d - to[1]); if (w < v) { v = w; e = n; } } } const pts = grid(...to) && e === e0 ? [to] : []; for (let n = e; n >= 0; n = prev[n]) pts.unshift(XY(n)); pts[0] = from; const out = []; let i = 0; while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !sight(pts[i], pts[j])) j--; out.push(pts[j]); i = j; } return out;
}
function walkTo(x, z, then) { route = find([pos.x, pos.z], [x, z]); goal = then || null; auto = 1; const e = route.at(-1); mark ||= D.ring3(); view.root.add(mark); mark.visible = !!e; if (e) mark.position.set(e[0], view.height(...e) + .02, e[1]); dotsTo(); if (!route.length) arrive(); }
function dotsTo() { clearDots(); const l = []; let [x, z] = [pos.x, pos.z], left = 1.4; for (const [a, b] of route) { const d = Math.hypot(a - x, b - z); while (left < d) { const k = left / d, u = x + (a - x) * k, v = z + (b - z) * k; l.push([u, v, view.height(u, v) ?? 0]); left += 1; } left -= d; x = a; z = b; } if (l.length > 1) view.root.add(trail = D.dots(l.slice(0, 40))); }
function clearDots() { if (trail) { trail.removeFromParent(); trail.geometry.dispose(); trail = null; } }
function arrive() { route = []; clearDots(); if (mark) mark.visible = false; const g = goal; goal = null; g?.(); }
function toHome(id) { if (!roam()) return; snd('tap'); const [x, z] = VL.step(id); walkTo(x, z, () => { turnTo(VL.door(id)); if (P.ord && load && P.ord.who === id) give(id); else knock(id); }); }
const turnTo = ([x, z]) => { face = Math.atan2(x - pos.x, z - pos.z); };
const near = () => { let b = null; for (const id in VL.HOMES) { const [x, z] = VL.step(id), d = Math.hypot(x - pos.x, z - pos.z); if (d < 2.2 && (!b || d < b[1])) b = [id, d]; } return b?.[0]; };
// ---- going there and back
export async function enter(job, now) {
  if (on || !VL.open(P)) return; VL.of(P); ui.closeSheet(); c.away(); on = 1; inn = null; talking = 0; load = job && P.ord ? 1 : 0; snd('whoosh'); $('pk').classList.add('vil'); plan(); const f = c.folk('player'); if (f) f.g.visible = false;
  pos = { x: -21.5, z: 7.4 }; face = -PI / 2; me = person('player'); view.outline(me.g); mover = view.group(); view.root.add(mover); mover.add(me.g); ride(riding); neighbors(); dom(); hands(); auto = 1; look = { x: pos.x - 3, z: pos.z - 3, w: wide() ? 17 : 12 }; place(); paint(); c.hud(); c.toast(load ? L('howO', { who: c.name(P.ord.who) }) : L('how'), 4500); await aim(now ? 0 : 1200);
}
export function out(now) {
  if (!on) return; if (!now) snd('whoosh'); on = 0; inn = null; talking = 0; route = []; goal = null; load = 0; clearDots(); mark?.removeFromParent(); shut(); H3?.removeFromParent(); H3 = null; for (const f of folks) f.m.removeFromParent(); folks = []; me?.gone(); mover?.removeFromParent(); mover = me = null; for (const q of [host3?.me, host3]) q?.gone(); host3 = null; el?.remove(); el = null; tagE = {}; $('pk').classList.remove('vil', 'vin'); const f = c.folk('player'); if (f) f.g.visible = true; sunFrom(null); c.reveal(); c.back(now ? 0 : 1000); c.hud(); c.save();
}
export const clear = () => out(true);
export const cover = (fn, r, dt) => { if (!on) return; if (me && !inn) fn(me.g, r, dt, 1); if (guest) fn(guest.g, r, dt, 3); for (const f of folks) fn(f.m, r, dt, f.n + 4); };
export function relabel() { if (on) paint(); }
export function redraw() { if (!on) return; D.draw(P); plan(); ride(riding); if (inn) { H3?.removeFromParent(); H3 = D.home(inn); H3.position.set(HX, 0, 0); view.root.add(H3); } }
function ride(v) { riding = v; if (!mover) return; const b = D.bike(), g = D.bag(); for (const o of [...mover.children]) if (o !== me.g) o.removeFromParent(); g.removeFromParent(); g.rotation.set(0, 0, 0); me.g.position.set(0, v ? .98 : 0, v ? -.42 : 0); me.armL.rotation.x = me.armR.rotation.x = v ? -1.25 : load ? -1.1 : 0; me.g.rotation.set(0, 0, 0); if (v) { b.scale.setScalar(1.12); mover.add(b); } if (load) { g.scale.setScalar(.78); g.position.set(0, v ? 1.26 : .78, v ? 1.3 : .78); mover.add(g); } }
// A few neighbors are out, more when the village has places to be
function neighbors() {
  for (const f of folks) f.m.removeFromParent(); folks = []; const f = P.vil.fix, l = [['n4', -33.5, -3.6, .6], ['n9', -37.6, 7.1, 1.2], ['n5', -25.6, 6.9, -.8]]; if (f.flower) l.push(['n12', -32.8, -5.4, PI]); if (f.ball) l.push(['n1', -25.5, 13.6, 1.2, 1], ['n8', -22.4, 14.8, -1.3, 1], ['n6', -23.9, 13, .2, 1]); if (f.plaza) l.push(['n7', -24.6, .4, .9], ['n2', -20.3, .5, -.8], ['n11', -20.1, -3.4, -2.2]);
  for (const [k, x, z, r, hop] of l.slice(0, [9, 9, 6, 4][quality.tier])) { const m = folk(k).clone(), y = view.height(x, z) + (hop || Math.hypot(x - D.PLAZA[0], z - D.PLAZA[1]) < 3.9 && f.plaza ? .1 : 0); m.visible = true; m.position.set(x, y, z); m.rotation.y = r; m.castShadow = quality.tier < 2; view.outline(m); view.root.add(m); folks.push({ m, y, hop, n: folks.length }); }
}
// ---- the camera follows you
export function aim(ms = 0) { look.w = Math.max(wide() ? 9 : 7, Math.min(wide() ? 34 : 22, look.w)); if (inn) { sunAt(HX, 0); sunFrom(.5); return frame({ at: [HX + .2, wide() ? 2.05 : 2.3, .1], az: 0, el: .2, w: wide() ? 10.8 : 7.2, h: 1, up: wide() ? 0 : .04 }, ms); } sunAt(Math.round(look.x / 2) * 2, Math.round((look.z - 2) / 2) * 2); return frame({ at: [look.x, 1.1, look.z], az: AZ, el: wide() ? .58 : .64, w: look.w, h: 1, up: wide() ? -.04 : 0 }, ms); }
function hands() {
  let last, from; const zoom = pinching(() => look, () => aim()); input.set({ down(p) { from = last = p; far = 0; }, move(p) { if (!roam()) return; if (!last) { last = p; from ||= p; far ??= 0; return; } far = Math.max(far, Math.hypot(p.x - from.x, p.y - from.y)); const a = toPlane(last, 0), b = toPlane(p, 0); last = p; if (!a || !b || far < 7) return; auto = 0; look.x = Math.max(-46, Math.min(-14, look.x + a.x - b.x)); look.z = Math.max(-12, Math.min(16, look.z + a.z - b.z)); aim(); }, pinch(g, m, one) { far = 99; if (!g) last = null; if (roam()) { if (g) auto = 0; zoom(g, m, one); look.x = Math.max(-46, Math.min(-14, look.x)); look.z = Math.max(-12, Math.min(16, look.z)); } },
    up(p) { if (far > 9 || !roam() || !$('sheet').classList.contains('off')) return; for (const y of [2.2, 1]) { const q = toPlane(p, y); if (q) for (const id in VL.HOMES) { const h = VL.HOMES[id]; if (Math.hypot(q.x - h.at[0], q.z - h.at[1]) < 2.5) return toHome(id); } } const q = toPlane(p, 0); if (q) { snd('pop', 1); walkTo(q.x, q.z); } } });
}
const place = () => { const h = view.height(pos.x, pos.z) ?? -.3, y = P.vil.fix.plaza && Math.hypot(pos.x - D.PLAZA[0], pos.z - D.PLAZA[1]) < 3.9 || P.vil.fix.ball && Math.abs(pos.x - D.COURT[0]) < 4.1 && Math.abs(pos.z - D.COURT[1]) < 2.8 ? .05 : h; mover.position.x = pos.x; mover.position.z = pos.z; mover.position.y += (y - mover.position.y) * .35; };
export function tick(dt, paused) {
  if (!on || paused) return; T += dt; for (const f of folks) if (f.hop) f.m.position.y = f.y + Math.abs(Math.sin(T * 3.4 + f.n * 1.3)) * .32; else stepping(f.m, T * .35, f.n), f.m.position.y = f.y;
  if (inn || !me) return; let left = roam() ? dt * (riding ? 7.2 : 4) : 0, went = 0; while (route.length && left > 0) { const [x, z] = route[0], dx = x - pos.x, dz = z - pos.z, d = Math.hypot(dx, dz); if (d > .05) face = Math.atan2(dx, dz); const m = Math.min(left, d); if (d > .001) { pos.x += dx / d * m; pos.z += dz / d * m; } went += m; left -= m; if (d - m < .02) { route.shift(); if (!route.length) { arrive(); break; } } }
  if (!mover) return; const a = Math.atan2(Math.sin(face - mover.rotation.y), Math.cos(face - mover.rotation.y)); mover.rotation.y += a * Math.min(1, dt * 9); place(); if (went) { if (riding) for (const w of D.bike().wheels) w.rotation.x += went / .6; else { me.inn.position.y = Math.abs(Math.sin(T * 9)) * .07; me.inn.rotation.z = Math.sin(T * 9) * .05; } if (T - (stop || 0) > (riding ? .9 : .38)) { stop = T; snd('soft'); } } else if (!riding) me.inn.position.y = me.inn.rotation.z = 0;
  if (auto && !talking) { const k = Math.min(1, dt * 3.2), tx = pos.x - (wide() ? 0 : 0), tz = pos.z - 1.2; if (Math.hypot(tx - look.x, tz - look.z) > .02) { look.x += (tx - look.x) * k; look.z += (tz - look.z) * k; aim(); } } tags();
}
// ---- what floats and the buttons
function dom() { el = document.createElement('div'); el.id = 'vg'; $('pk').append(el); el.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const k = b.dataset.a; ({ walk: () => swap(0), bike: () => swap(1), out: () => { if (roam()) out(); }, fix: () => { snd('tap'); panel(); }, tale: story, cook, chat, bye })[k]?.(); }; }
function swap(v) { if (!roam() || v === riding) return; snd(v ? 'pop' : 'tap', 3); ride(v); burst('dust', V(pos.x, .5, pos.z), 6, { wide: .8 }); paint(); }
const hearts = n => `<span class="vhh">${[0, 1, 2, 3, 4].map(k => `<span class="${k < Math.min(5, n) ? '' : 'no'}">${pc('heart')}</span>`).join('')}<b>${n}</b></span>`;
function paint() {
  if (!el) return; tagE = {}; $('pk').classList.toggle('vin', !!inn); if (inn) {
    const id = inn, n = VL.hearts(P, id), st = VL.stories(P, id), all = VL.ALL(id), x = VL.story(P, id), h = VL.at(P, id), w = VL.wait(P, id);
    el.innerHTML = `<div class="vcard fr"><small>${L('friend')}</small><h4>${c.name(id)}</h4><div class="r">${hearts(n)}</div><div class="r">${pc('story')}<span>${L('sN', { n: Math.min(all, st + 1), m: all })}<small>${x ? L('sR') : w ? L('sW', { n: w }) : L('sA')}</small></span></div><div class="r">${pc('ladle')}<span>${L(h.r ? 'rH' : 'rN')}<small>${say(VL.COOK[id].n)}</small></span></div></div><div class="vbtns">${x ? `<button data-a="tale" class="g">${pc('story')}<b>${L('tale')}</b></button>` : ''}${h.r ? '' : `<button data-a="cook" class="${x ? '' : 'g'}">${pc('ladle')}<b>${L('cook')}</b></button>`}${x ? '' : `<button data-a="chat">${pc('people')}<b>${L('chat')}</b></button>`}<button data-a="bye">${pc('home')}<b>${L('bye')}</b></button></div>`; return;
  }
  const o = load && P.ord, g = o && { isda: 'gFish', rekado: 'gRek', gulay: 'gGul', prutas: 'gFru' }[o.k]; el.innerHTML = `<div id="vgT"></div>${o ? `<div class="vcard job"><small>${L('card')}</small><h4>${L('forW', { who: c.name(o.who) })}</h4><div class="r">${pc({ isda: 'fish', rekado: 'jar', gulay: 'leaf', prutas: 'mango' }[o.k])}<span>${o.n} ${c.L(g)}</span></div><div class="r">${pc('coin')}<span>${L('get')}</span><b>${peso(o.r)} + ${L('tip')}</b></div></div><div class="vsteps">${[['bayong', 'pack', 'ok'], [riding ? 'bike' : 'walk', 'ride', 'on'], ['home', 'handS', '']].map(([k, a, q]) => `<span class="${q}">${pic(k)}${L(a)}</span>`).join('')}</div>` : ''}<button class="vq x" data-a="out">${pc('market')}<span>${L('out')}</span></button><button class="vq f" data-a="fix">${pic(VL.next(P) || 'plaza')}<span>${L('fixB')}</span></button><button class="vq w${riding ? '' : ' on'}" data-a="walk" aria-pressed="${!riding}">${pic('walk')}<span>${L('walk')}</span></button><button class="vq b${riding ? ' on' : ''}" data-a="bike" aria-pressed="${!!riding}">${pic('bike')}<span>${L('bike')}</span></button>`;
}
// A name over every home. The home that waits for an order is golden, and a story that is ready shows a book
function tags() {
  const box = $('vgT'); if (!box) return; const hide = !roam(); box.style.visibility = hide ? 'hidden' : ''; if (hide) return; const taken = [...el.querySelectorAll('.vcard,.vq')].map(e => e.getBoundingClientRect());
  for (const id in VL.HOMES) { const o = load && P.ord?.who === id, know = VL.home(P, id), x = know && VL.story(P, id), key = [o, know, !!x, c.name(id)].join(); let e = tagE[id]; if (!e || e.k !== key) { e?.remove(); e = tagE[id] = document.createElement('button'); e.k = key; e.className = 'vtag' + (o ? ' on' : x ? ' st' : ''); e.dataset.h = id; e.innerHTML = know ? `${o ? pic('bayong') : x ? pc('story') : `<img alt="" src="${PIC[id]}">`}<b>${c.name(id)}</b>` : `${pc('home')}<b>?</b>`; e.onclick = () => toHome(id); box.append(e); e.w = e.offsetWidth; e.hh = e.offsetHeight; }
    const [hx, hz] = VL.HOMES[id].at, [a, b] = toScreen(V(hx, 5.6, hz)); let X = a, Y = Math.max(b, wide() ? 88 : 132), ok = a > -30 && a < innerWidth + 30 && b > -60 && b < innerHeight - 20; X = Math.max(e.w / 2 + 6, Math.min(innerWidth - e.w / 2 - 6, X)); if (o) { ok = 1; Y = Math.min(Y, innerHeight - 90); } const r = [X - e.w / 2, Y - e.hh, X + e.w / 2, Y]; if (ok && taken.some(q => r[0] < q.right && r[2] > q.left && r[1] < q.bottom && r[3] > q.top)) { if (o) { const q = taken[0]; if (X < innerWidth / 2) X = Math.max(X, q.right + e.w / 2 + 8); Y = Math.max(Y, 90); } else ok = 0; } e.style.visibility = ok ? '' : 'hidden'; if (ok) { taken.push({ left: r[0], right: r[2], top: r[1], bottom: r[3] }); e.style.transform = `translate(-50%,-100%) translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; } }
}
// ---- at the door
function shut() { view.aside(); for (const f of folks) f.m.visible = true; if (!inn) sunFrom(null); opened?.removeFromParent(); opened = null; if (guest) { guest.gone(); guest = null; } }
function answer(id) { shut(); const [x, z, y, s] = VL.door(id), r = VL.HOMES[id].r; opened = D.open(VL.HOMES[id].c); opened.position.set(x + Math.sin(r) * .1, y, z + Math.cos(r) * .1); opened.rotation.y = r; opened.scale.set(1.0 * s, .95 * s, 1); view.root.add(opened); guest = person(id); view.outline(guest.g); const [a, b] = VL.host(id); guest.g.position.set(a, G0y(id), b); guest.g.rotation.y = Math.atan2(pos.x - a, pos.z - b); view.root.add(guest.g); guest.face('happy', 'open'); snd('creak'); return guest; }
const G0y = id => view.height(...VL.host(id)) ?? 0;
// Close to the two of you, seen from the side where no wall stands in the way
function closeUp(id, ms = 700) { const [a, b] = VL.host(id), x = (a + pos.x) / 2, z = (b + pos.z) / 2, h = VL.HOMES[id], az = h.r + (h.r < 0 ? -.2 : .3); sunAt(Math.round(x), Math.round(z)); sunFrom(az + .5); view.aside(x, z, az, h.at); for (const f of folks) f.m.visible = (f.m.position.x - x) * Math.sin(az) + (f.m.position.z - z) * Math.cos(az) < 0; return frame({ at: [x, 1.6, z], az, el: .2, w: wide() ? 7.4 : 5.4, h: 1, up: wide() ? .03 : .1 }, ms); }
async function scene(fn) { const my = c; talking = 1; c.hold(1); el.classList.add('quiet'); ui.loud = 1; ui.skip = false; try { await fn(() => my.live() && on); } finally { if (my.live()) { c.hold(-1); ui.skip = false; ui.loud = 0; talking = 0; if (on) { el.classList.remove('quiet'); paint(); } } } }
function spread(id) { [pos.x, pos.z] = VL.beside(id); }
async function give(id) {
  await scene(async ok => {
    if (riding) ride(0); spread(id); const p = answer(id); turnTo([p.g.position.x, p.g.position.z]); mover.rotation.y = face; place(); auto = 1; await closeUp(id); if (!ok()) return; p.jump(.2);
    const n = P.vil.by, r = VL.bring(P); if (!r) { c.toast(c.L('noFish')); load = 0; ride(1); return; } const g = D.bag(), at = p.g.position; snd('pop', 3); p.armL.rotation.x = p.armR.rotation.x = -1.15; g.removeFromParent(); p.g.add(g); g.position.set(0, .5, .6); g.scale.setScalar(.55); load = 0; me.armL.rotation.x = me.armR.rotation.x = 0;
    c.save(); c.hud(); const s = VL.THANKS[id]; await c.lines(s[n % s.length], { [id]: p }); if (!ok()) return; const q = D.gift(); q.scale.setScalar(.8); q.position.set(0, .62, .62); me.g.add(q); me.armL.rotation.x = me.armR.rotation.x = -1.1; me.face('happy', 'open'); me.jump(.3);
    const [a, b] = toScreen(V(pos.x, 3.1, pos.z)); snd('coin'); ui.float('+' + peso(r.r), a, b, 'pay'); burst('coin', V(pos.x, 1.8, pos.z), 8); await wait(650); if (!ok()) return; snd('win'); ui.float(L('tipG', { n: num(r.t) }), a, b + 34, 'pay sm'); burst('heart', V(at.x, 2.6, at.z), 12, { wide: 1.2 }); c.up(sim.gainXp(P, 30 + Math.round(r.r / 20))); c.check(); c.save(); c.hud(); await wait(1300); if (!ok()) return; q.removeFromParent();
  }); if (!on) return; away();
}
function away() { shut(); ride(1); auto = 1; aim(600); paint(); }
async function knock(id) {
  if (!VL.home(P, id)) { snd('tok', 1); c.toast(L('empty'), 3000); return; }
  await scene(async ok => { snd('tok', 1); if (riding) ride(0); spread(id); const p = answer(id); turnTo([p.g.position.x, p.g.position.z]); mover.rotation.y = face; place(); await closeUp(id, 600); if (!ok()) return; p.wave(2); await wait(700); if (!ok()) return; await c.curtain(true); if (!ok()) return; indoor(id); c.curtain(false); });
}
// ---- inside
let host3 = null;
function indoor(id) {
  shut(); inn = id; H3 = D.home(id); H3.position.set(HX, 0, 0); view.root.add(H3); mover.visible = false; const p = host3 = person(id), q = person('player'); for (const [o, x, z, r] of [[p, -1.85, .95, .7], [q, 2.25, .9, -.7]]) { o.g.position.set(HX + x, .05, z); o.g.rotation.y = r; o.face('happy', 'smile'); view.outline(o.g); view.root.add(o.g); } p.me = q; const first = VL.visit(P, id); aim(0); paint(); c.hud(); c.save(); if (first) setTimeout(() => { if (inn === id) { snd('heart'); burst('heart', V(HX - 1.85, 2.5, 1.2), 12, { wide: 1 }); c.xp(20); c.check(); } }, 700);
}
async function bye() { if (talking || !inn) return; snd('back'); await scene(async ok => { await c.curtain(true); if (!ok()) return; host3.me.gone(); host3.gone(); host3 = null; H3.removeFromParent(); H3 = null; inn = null; mover.visible = true; sunFrom(null); ride(1); auto = 1; look.x = pos.x; look.z = pos.z - 1.2; aim(0); c.curtain(false); }); }
const cast = () => ({ [inn]: host3, player: host3.me }), close = ms => frame({ at: [HX + .2, wide() ? 1.5 : 1.35, .9], az: 0, el: .16, w: wide() ? 7.6 : 5.6, h: 1, up: wide() ? .03 : .12 }, ms);
async function story() { const id = inn, x = VL.story(P, id); if (!x || talking) return; snd('tap'); await scene(async ok => { await close(500); await c.lines(x.l, cast()); if (!ok()) return; VL.heard(P, id); snd('heart'); burst('heart', V(HX - 1.85, 2.5, 1.2), 16, { wide: 1.2 }); sim.addFeel(P, 'fresh', 3); c.xp(40); c.check(); c.save(); c.hud(); aim(500); }); }
async function chat() { if (talking) return; snd('tap'); const id = inn, l = CHATS[id], b = P.sk[id]; await scene(async ok => { await close(450); await c.lines(l[b.c++ % l.length], cast()); if (!ok()) return; c.save(); aim(450); }); }
async function cook() {
  if (talking) return; snd('tap'); const id = inn, d = VL.COOK[id]; talking = 1; let n = 0; const turn = d.g.map((g, i) => [g, (i * 7 + id.length * 3) % 5]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  const draw = msg => { const e = c.panel(`<h2>${say(d.n)}</h2><div class="tm"><img alt="" src="${PIC[id]}"><div><h3>${c.name(id)}</h3><p>${msg || L(['first', 'then', 'last'][n])}</p></div></div><div class="vck">${turn.map(g => { const k = d.g.indexOf(g); return `<button data-g="${g}" ${k < n ? 'disabled' : ''}><img alt="" src="${goodPic(g)}"><b>${say(GOOD[g][2])}</b>${k < n ? `<i>${k + 1}</i>` : ''}</button>`; }).join('')}</div>`, 'low'); e.querySelectorAll('[data-g]').forEach(b => b.onclick = () => pick(b.dataset.g)); };
  const pick = async g => { if (g !== d.g[n]) { snd('pop', 0); return draw(L('notyet')); } n++; snd('pour'); burst('dust', V(HX + 4.2, 2.9, -2.9), 8, { wide: .8 }); if (n < 3) return draw(); ui.closeSheet(); const q = cast(); snd('win'); snd('heart'); q.player.jump(.3); q[id].jump(.25); burst('spark', V(HX + 4.2, 3, -2.8), 16, { wide: 1.4 }); burst('heart', V(HX, 2.6, 1), 10, { wide: 2 }); VL.learn(P, id); c.xp(40); c.toast(L('got', { n: say(d.n) }), 4000); talking = 0; c.check(); c.save(); c.hud(); paint(); }; draw();
}
// ---- fixing up
export function panel() {
  VL.of(P); const v = P.vil, all = !VL.next(P), e = c.panel(`<h2>${L(all ? 'all' : 'fixT')}</h2><p>${all ? L('sum', { a: VL.recipes(P), b: v.by }) : L('fixP')}</p>${Object.keys(VL.FIX).map(k => { const done = v.fix[k], p = VL.price(P, k); return `<div class="tm vfx"><i>${pic(k)}</i><div><h3>${L(k)}</h3><p>${done ? L(k + 'P') : L('more')}</p></div>${done ? `<span class="vok">${pc('ok')}</span>` : `<button class="btn mango" data-f="${k}" ${P.money < p ? 'disabled' : ''}>${p < VL.FIX[k].cost ? `<s>${num(VL.FIX[k].cost)}</s> ` : ''}${peso(p)}</button>`}</div>`; }).join('')}${all ? '' : `<p class="vpot">${v.pot ? L('pot', { p: peso(v.pot) }) : L('pot0')}</p>`}<button class="btn cream wide" data-x>${c.L('back')}</button>`); e.querySelectorAll('[data-f]').forEach(b => b.onclick = () => fix(b.dataset.f));
}
async function fix(k) {
  if (!VL.fix(P, k)) { snd('back'); return c.toast(L('poor')); } ui.closeSheet(); const at = { flower: [-31, -3, 20], lamp: [-28, 1, 22], ball: [D.COURT[0], D.COURT[1], 14], plaza: [D.PLAZA[0], D.PLAZA[1], 14] }[k]; snd('coin'); c.save(); c.hud();
  if (!on) await enter(0, 1); await scene(async ok => { auto = 1; look = { x: at[0], z: at[1], w: wide() ? at[2] : at[2] * .8 }; await aim(900); if (!ok()) return; burst('dust', V(at[0], .6, at[1]), 24, { wide: at[2] * .35 }); snd('slap'); D.draw(P); const o = D.draw(P)[k], a = { s: .01 }; await tween(a, { s: 1 }, 620, 'back', () => { o.scale.y = a.s; o.position.y = -a.s; }); if (!ok()) return; o.scale.y = 1; o.position.y = -1; plan(); if (!grid(pos.x, pos.z)) { const e = find([pos.x, pos.z], [pos.x, pos.z + 1])[0]; if (e) { pos.x = e[0]; pos.z = e[1]; } } neighbors(); snd('chorus', 1); burst('spark', V(at[0], 3, at[1]), 30, { wide: at[2] * .4 }); c.toast(L('isOk', { n: L(k) }), 4200); c.up(sim.gainXp(P, 20 + VL.FIX[k].cost / 25)); c.check(); c.save(); await wait(2000); }); if (on) aim(700);
}
