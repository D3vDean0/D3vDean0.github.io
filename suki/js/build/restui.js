// Guests of the restaurant, cooking by hand in the close view, and the kitchen's screens.
import { cover } from './weather3d.js';
import { raining } from './sky.js';
import * as T from '../core/three.js';
import { V, toScreen, wait, photo, quality } from '../core/stage.js';
import { ui, $, PIC } from '../core/ui.js';
import { snd } from '../core/audio.js';
import { burst } from '../core/fx.js';
import { t } from '../data/text.js';
import { num } from '../data/goals.js';
import { pic as goodPic } from '../phases/kit.js';
import { folk, stepping } from '../world/crowd.js';
import { person } from '../world/people.js';
import { GOOD } from './data.js';
import * as R from './rest.js';
import * as B from './boss.js';
import * as sim from './sim.js';
import * as crowd from './shoppers.js';
import * as view from './view.js';
import { AT, DECK, TABLES, SEATS, COOK, WAIT, dish as dish3d } from './resto3d.js';
const rnd = Math.random, PI = Math.PI, peso = n => '₱' + num(Math.round(n)), gp = g => PIC[g] || goodPic(g), gn = g => t(GOOD[g][2]), dn = d => t(R.DISH[d].n);
export const RT = {
  title: ['Your restaurant', 'Restawran mo'], left: ['{n} plates ready', '{n} platong handa'], left0: ['Nothing planned yet', 'Wala pang nakahanda'], cookI: ['Be the cook', 'Ako ang magluluto'], cookP: ['You stand behind the counter and cook for each guest. Good timing earns tips.', 'Tatayo ka sa counter at magluluto para sa bawat bisita. May tip pag tama ang oras.'], prep: ['Plan the dishes', 'Planuhin ang mga putahe'], grow: ['Grow into: {n}', 'Palaguin: {n}'], needG: ['{a} of {n} grilled fish sold', '{a} sa {n} inihaw ang nabenta'], needD: ['{a} of {n} dishes served', '{a} sa {n} putahe ang na-serve'], top: ['Your restaurant is complete!', 'Kumpleto na ang restawran mo!'],
  d2: ['Four tables, a palm leaf roof and new dishes. Auntie Rosa cooks and Jun serves.', 'Apat na mesa, bubong na nipa at bagong putahe. Si Aling Rosa ang magluluto at si Jun ang maghahatid.'], d3: ['Six tables, your own menu, open until 8:30 in the evening, and special nights for your regulars.', 'Anim na mesa, sarili mong menu, bukas hanggang 8:30 ng gabi, at espesyal na gabi para sa suki.'],
  kit: ['What will the kitchen cook?', 'Ano ang lulutuin ng kusina?'], kitP: ['Dishes use the goods in your stalls. Everything else is sold fresh.', 'Galing sa mga puwesto mo ang sangkap. Ang iba ay ibebenta nang sariwa.'], adv: ['Ask Auntie Rosa', 'Tanungin si Aling Rosa'], adv1: ['Fill the grill', 'Punuin ang ihawan'], places: ['{n} of {m} plates', '{n} sa {m} plato'], ok: ['Ready to cook', 'Handa nang magluto'], sells: ['Sells for {p}', 'Benta {p}'], menu: ['Change the menu', 'Palitan ang menu'], menuH: ['Your menu', 'Menu mo'], menuP: ['Choose up to {n} dishes. A regular shares a family recipe at 3 hearts.', 'Pumili ng hanggang {n} putahe. Ibinabahagi ng suki ang resipe sa 3 puso.'], locked: ['{h} hearts with {n}', '{h} puso kay {n}'], menuD: ['Done', 'Tapos na'], noG: ['The stalls have no goods for this', 'Walang sangkap sa mga puwesto'],
  nt: ['{n} wants to bring the family tonight', 'Gustong isama ni {n} ang pamilya mamayang gabi'], ntP: ['Keep 6 plates for them. They pay half more and give 2 hearts.', 'Magtabi ng 6 na plato. Dagdag na kalahati ang bayad at may 2 puso.'], ntY: ['Welcome them', 'Tanggapin'], ntOn: ['6 plates are kept for tonight', '6 na plato ang nakatabi'], ntDone: ['{n} and the family loved it! +{p}', 'Tuwang-tuwa si {n} at ang pamilya! +{p}'],
  ask: ['One {d}, please.', 'Isang {d} nga.'], hot: ['{d}, please. The smell brought me here.', '{d} po. Amoy pa lang, busog na.'], pick: ['Choose the dish they asked for', 'Piliin ang putaheng hiningi nila'], wrong: ['It looks good, but I asked for {d}.', 'Mukhang masarap, pero {d} ang gusto ko.'], turn: ['Turn it', 'Baligtarin'], off: ['Take it off', 'Hanguin'], gr1: ['Tap when the needle is on gold', 'I-tap pag nasa ginto ang karayom'], gr2: ['Nicely turned! Now the other side', 'Ang galing! Kabilang side naman'], gr3: ['Now the other side', 'Kabilang side naman'], pale: ['A little pale, but still good', 'Medyo maputla, pero masarap pa rin'], toast: ['Extra toasted. Some like it that way!', 'Medyo tostado. May gusto rin ng ganyan!'], gold: ['Golden!', 'Ginintuan!'],
  add: ['Tap what goes in: {n} more', 'I-tap ang sangkap: {n} pa'], notin: ['Not in this dish', 'Wala sa putaheng ito'], stir: ['Swipe around to stir', 'Haluin paikot'], stirB: ['Serve it now', 'Ihain na'], smell: ['It smells wonderful!', 'Ang bango!'], serve: ['Serve', 'Ihain'], t1: ['So good!', 'Ang sarap!'], t2: ['Perfect! Thank you!', 'Panalo! Salamat!'], beach: ['Beach grill', 'Ihawan'], out: ['See the island', 'Tingnan ang isla'], ulam: ['{n} plates left. Your neighbors took them home as dinner for {p}.', 'May natirang {n} plato. Iniuwi ng mga kapitbahay bilang ulam, {p}.'], rep: ['Restaurant: {n} dishes, {p}', 'Restawran: {n} putahe, {p}'], isUp: ['{n} is open!', 'Bukas na ang {n}!'],
};
let c, P, next = 2, seq = 0, tick0 = 0, cookT = 0, jun = null, cur = null, today = new Set(); export const list = [], SEA = { id: -9, k: 'grill', r: 0, at: AT };
const L = (k, v) => t(RT[k], v), pics = {}; export const pic = d => pics[d] ||= photo(dish3d(d), { w: .82, at: [0, .12, 0], az: .25, el: .62 });
const name = id => c.name(id);
export function open(ctx) { c = ctx; P = c.P; clear(); if (R.on(P)) R.start(P); }
export function clear() { for (const s of list) gone(s); list.length = 0; next = 2; cookT = 0; jun = null; cur = null; today = new Set(); }
const gone = s => { s.food?.removeFromParent(); if (s.p) s.p.gone(); else s.m.removeFromParent(); };
export const busy = () => R.on(P) && (list.some(s => !s.home) || P.min >= sim.CLOSE && P.gate0 && P.min < R.NIGHT - 25 && R.lv(P) > 2 && R.plates(P) > 0 && (R.free(P) > 0 || !P.rs.nt?.done)); // guests are here, or the evening goes on
// ---- guests
const line = n => [AT[0] - .75, AT[1] + 2.4 + n * 1.15], queue = () => list.filter(s => s.slot !== undefined).sort((a, b) => a.slot - b.slot);
export const head = () => { const s = list.find(x => x.slot === 0); return s?.st === 'line' ? s : null; };
const floor = (x, z) => { const d = DECK[R.lv(P)]; return x > d[0] - .3 && x < d[1] + .3 && z > d[2] && z < d[3] + .4 ? 0 : z > 5.8 ? -.05 : -.3; };
const LOOKS = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n10', 'n11', 'n12', 'n13', 'n14', 'w1', 'w2', 'w3'];
function come() {
  const lv = R.lv(P), inn = Object.keys(crowd.SUKI).filter(k => P.lvl >= crowd.SUKI[k] && !today.has(k) && !P.crew.includes(k) && !crowd.list.some(s => s.id === k)), id = lv > 1 && inn.length && rnd() < .22 ? inn[rnd() * inn.length | 0] : null, z1 = DECK[lv][3], s = { n: seq++, id, x: 33, z: 6.7, sp: 1.9 + rnd() * .4, st: 'walk', slot: queue().length, face: 0, side: (rnd() - .5) * .5 };
  if (id) { today.add(id); s.p = person(id); s.m = s.p.g; } else { const free = LOOKS.filter(k => !list.some(x => x.look === k)); s.look = free[rnd() * free.length | 0] || 'n1'; s.m = folk(s.look).clone(); s.m.visible = true; s.m.castShadow = quality.tier < 2; }
  s.want = null; s.route = [[AT[0] - .75 + s.side, Math.max(5.2, z1 + 1)], [AT[0] - .75, z1 - .2], line(s.slot)]; s.then = () => { s.st = 'line'; s.face = PI; s.want ||= R.order(P); }; view.root.add(s.m); list.push(s); s.m.position.set(s.x, floor(s.x, s.z), s.z);
}
function shuffle() { queue().forEach((s, n) => { if (s.slot === n) return; s.slot = n; if (s.st === 'line') { s.route = [line(n)]; s.st = 'walk'; s.then = () => { s.st = 'line'; s.face = PI; }; } else s.route[s.route.length - 1] = line(n); }); }
function home(s) { s.home = 1; s.st = 'walk'; s.food?.removeFromParent(); s.food = null; s.seat = null; const z = DECK[R.lv(P)][3]; s.route = [[AT[0] + .9 + s.side, Math.min(z - .4, s.z + .8)], [AT[0] + .9, z + 1.2], [38 + s.side * 4, 8.6], [30, 8.4]]; s.then = () => { s.dead = 1; }; }
// The guest has ordered: sits down when there is a table, and Jun brings the plate
function served(s, d) {
  s.slot = undefined; shuffle(); s.want = null; s.dish = d; const tb = TABLES[R.lv(P)], used = new Set(list.map(x => x.seat)); let at = null; for (let k = 0; k < tb.length * 4; k++) { const i = k % tb.length, j = (i + (k / tb.length | 0)) % 4; if (!used.has(i + ':' + j)) { at = [i, j]; break; } }
  if (!at) { s.food = dish3d(d); s.food.position.set(0, .95, .5); s.food.scale.setScalar(.7); s.m.add(s.food); return home(s); }
  s.seat = at.join(':'); const [x, z] = tb[at[0]], [a, b, r] = SEATS[at[1]]; s.tb = [x + a * .42, z + b * .42]; const mid = AT[0] + (x < AT[0] ? -1.4 : 1.2); s.route = [[mid, Math.max(-4.6, s.z)], [mid, z + b], [x + a, z + b]]; s.st = 'walk'; s.then = () => { s.st = 'sit'; s.face = r; s.eat = 0; }; s.wantFood = 1;
}
function money(s, v, tip) { const [a, b] = toScreen(V(s.x, 2.6, s.z)); if (a > 0 && a < innerWidth && b > 50 && b < innerHeight) ui.float('+' + peso(v) + (tip ? ` (+${tip})` : ''), a, Math.max(90, b), 'pay' + (tip === undefined ? ' sm' : '')); }
export const people = () => list.map(s => s.m);
export function tick(dt, clock, soft) {
  if (!R.on(P)) return; tick0 = clock; const lv = R.lv(P), open = P.gate || lv > 2 && P.gate0 && P.min >= sim.CLOSE && P.min < R.NIGHT - 30; if (P.gate) P.gate0 = 1;
  if ((next -= dt) < 0 && open && queue().length < 3 && list.length < [0, 5, 11, 16][lv] && queue().filter(s => !s.want).length < R.free(P) - queue().filter(s => s.want).length) { next = R.gap(P) * (.7 + rnd() * .6); come(); }
  const s0 = soft ? null : head(); if (soft); else if (s0) { if (!s0.want || !P.rs.pl[s0.want]) s0.want = R.order(P); if (!s0.want) { s0.slot = undefined; shuffle(); home(s0); } else if (!c.atSea()) { if ((cookT += dt) >= R.speed(P)) { cookT = 0; const d = s0.want, v = R.serve(P, d, lv > 1 ? 'mama' : null); money(s0, v); snd('coin', 3); if (lv > 1) c.worked('mama', 1.5); served(s0, d); c.xp(6 + Math.round(v / 40)); c.after(); } else if (lv > 1) c.worked('mama', .4); } else cookT = 0; } else cookT = 0;
  walkJun(dt);
  for (let i = list.length; i--;) {
    const s = list[i]; if (s.dead) { gone(s); list.splice(i, 1); continue; }
    if (s.st === 'walk') { const to = s.route[0]; if (!to) { s.then(); continue; } const dx = to[0] - s.x, dz = to[1] - s.z, d = Math.hypot(dx, dz), m = s.sp * dt; if (d <= m) { s.x = to[0]; s.z = to[1]; s.route.shift(); if (!s.route.length) { s.m.rotation.z = 0; s.then(); } } else { s.x += dx / d * m; s.z += dz / d * m; s.face = Math.atan2(dx, dz); } }
    if (s.st === 'sit' && s.food && (s.eat += dt) > 9) { snd('pop', 1); if (rnd() < .5) { burst('heart', V(s.x, 2.2, s.z), 3, { wide: .4 }); } home(s); }
    const f = floor(s.x, s.z); s.y = (s.y ?? f) + (f - (s.y ?? f)) * Math.min(1, dt * 9); s.m.position.set(s.x, 0, s.z); if (s.st === 'walk') stepping(s.m, clock, s.n); s.m.position.y += s.y + (s.st === 'sit' ? .34 : 0); const d = Math.atan2(Math.sin(s.face - s.m.rotation.y), Math.cos(s.face - s.m.rotation.y)); s.m.rotation.y += d * Math.min(1, dt * 8); cover(s.m, raining(P) && s.st !== 'sit' && (lv < 2 || s.z > DECK[lv][3]), dt, s.n);
  }
  if (P.rs.nt?.on && !P.rs.nt.done && P.min > 1130 && !soft) host();
}
function put(s) { s.wantFood = 0; s.food = dish3d(s.dish); s.food.position.set(s.tb[0], 1.12, s.tb[1]); s.food.scale.setScalar(.8); view.root.add(s.food); snd('pop', 3); c.worked('jun', .6); }
// Jun carries one plate at a time from the counter to the table
function walkJun(dt) {
  const f = c.folk('jun'), s = list.find(x => x.wantFood && x.st === 'sit'); if (!f) { for (const x of list) if (x.wantFood && x.st === 'sit') put(x); return; }
  if (!jun && s) { jun = { s, back: 0, m: dish3d(s.dish) }; jun.m.position.set(0, 1.0, .62); jun.m.scale.setScalar(.75); f.g.add(jun.m); } if (!jun) return; const to = jun.back ? WAIT : [jun.s.tb[0] + (jun.s.tb[0] < AT[0] ? 1.5 : -1.5), jun.s.tb[1]], g = f.g.position, dx = to[0] - g.x, dz = to[1] - g.z, d = Math.hypot(dx, dz), m = dt * 3.1 * (1 + B.rank(P, 'jun') * .2); c.worked('jun', .3);
  if (d > m) { g.x += dx / d * m; g.z += dz / d * m; g.y = Math.abs(Math.sin(tick0 * 9)) * .06; f.g.rotation.y = Math.atan2(dx, dz); return; } g.x = to[0]; g.z = to[1]; g.y = 0; if (jun.back) { jun = null; f.g.rotation.y = WAIT[2]; return; } jun.m.removeFromParent(); if (list.includes(jun.s) && jun.s.st === 'sit') put(jun.s); jun.back = 1;
}
export const junAway = () => !!jun;
// The family of a special night comes in together and takes the free tables
function family(who, ds) {
  const lv = R.lv(P), tb = TABLES[lv], used = new Set(list.map(x => x.seat)), z1 = DECK[lv][3];
  ds.forEach((d, n) => { let at = null; for (let i = tb.length - 1; i >= 0 && !at; i--) for (let j = 0; j < 4 && !at; j++) if (!used.has(i + ':' + j)) at = [i, j]; if (!at) return; used.add(at.join(':')); const id = n || crowd.list.some(s => s.id === who) || list.some(s => s.id === who) ? null : who, s = { n: seq++, id, x: 32 - n * 1.1, z: 6.7, sp: 2.4, st: 'walk', face: 0, side: 0, dish: d, wantFood: 1, seat: at.join(':') };
    if (id) { today.add(id); s.p = person(id); s.m = s.p.g; } else { s.look = LOOKS[(n * 3 + P.day) % LOOKS.length]; s.m = folk(s.look).clone(); s.m.visible = true; }
    const [x, z] = tb[at[0]], [a, b, r] = SEATS[at[1]], mid = AT[0] + (x < AT[0] ? -1.4 : 1.2); s.tb = [x + a * .42, z + b * .42]; s.route = [[mid, Math.max(5.2, z1 + 1)], [mid, z + b], [x + a, z + b]]; s.then = () => { s.st = 'sit'; s.face = r; s.eat = 0; }; view.root.add(s.m); list.push(s); s.m.position.set(s.x, floor(s.x, s.z), s.z); });
}
function host() { const who = P.rs.nt.who, was = { ...P.rs.pl }, v = R.party(P); if (!v) return; family(who, Object.keys(was).flatMap(d => Array(was[d] - (P.rs.pl[d] || 0)).fill(d))); snd('chorus', 1); snd('win'); const [x0, x1, z0, z1] = DECK[R.lv(P)]; burst('heart', V((x0 + x1) / 2, 2.5, (z0 + z1) / 2 + 2), 18, { wide: 5 }); burst('spark', V((x0 + x1) / 2, 3.5, (z0 + z1) / 2 + 2), 16, { wide: 6 }); c.toast(L('ntDone', { n: name(who), p: peso(v) }), 5000); sim.addFeel(P, 'rest', 3); c.after(); c.save(); }
// ---- where the cook and the server stand, for the game to place them
export const posts = () => R.lv(P) > 1 ? { mama: COOK[R.lv(P)], jun: WAIT } : {};
// ---- the panel at the beach
export function info() {
  if (c.busy()) return; snd('tap'); const lv = R.lv(P), n = R.plates(P), nx = R.LV[lv + 1], w = R.canGrow(P), e = c.panel(`<h2>${t(R.LV[lv].n)}</h2><div class="rw"><p>${n ? L('left', { n }) : L('left0')}<b>${n} / ${R.cap(P)}</b></p><i class="pb"><u style="width:${Math.max(3, n / R.cap(P) * 100)}%"></u></i></div>${n ? `<div class="plts">${Object.keys(P.rs.pl).filter(d => P.rs.pl[d]).map(d => `<span><img alt="" src="${pic(d)}">${P.rs.pl[d]}</span>`).join('')}</div>` : ''}
<div class="two"><button class="btn ${n ? 'cream' : 'mango'}" id="rsP" ${P.done || !P.planned ? 'disabled' : ''}>${L('prep')}</button><button class="btn mango" id="rsC" ${n && !P.done && (P.gate || lv > 2 && P.gate0 && P.min >= sim.CLOSE) ? '' : 'disabled'}>${L('cookI')}</button></div><p class="cmt">${L('cookP')}</p>
${nx ? `<div class="grw"><div><h3>${L('grow', { n: t(nx.n) })}</h3><p>${L('d' + (lv + 1))}</p>${w === 'need' ? `<p><b>${L(lv < 2 ? 'needG' : 'needD', { a: R.done(P), n: nx.need })}</b></p>` : ''}</div><button class="btn mango wide" id="rsG" ${w ? 'disabled' : ''}>${w === 'level' ? c.L('level', { n: nx.lvl }) : peso(nx.cost)}</button></div>` : `<p><b>${L('top')}</b></p>`}<button class="btn cream wide" data-x>${c.L('back')}</button>`);
  $('rsP').onclick = () => { snd('tap'); kitchen(() => c.save()); }; $('rsC').onclick = () => { snd('tap'); c.seaIn(); }; if ($('rsG')) $('rsG').onclick = () => c.growRest();
}
// ---- planning the dishes. Nothing is cooked before a guest asks, so a plate can go back
export function kitchen(then) {
  R.start(P); const lv = R.lv(P), s = P.rs, l = [...new Set([...s.menu, ...Object.keys(s.pl).filter(d => s.pl[d])])], nt = s.nt && !s.nt.done ? s.nt : null, sc = $('card').querySelector?.('.kitc') ? $('card').scrollTop : 0;
  const e = c.panel(`<div class="bplan kitc"><h2>${L('kit')}</h2><p class="cmt">${L('kitP')} <b>${L('places', { n: R.plates(P), m: R.cap(P) })}</b></p>${nt ? `<div class="evt"><img alt="" src="${PIC[nt.who]}"><div><b>${L('nt', { n: name(nt.who) })}</b><p>${nt.on ? L('ntOn') : L('ntP')}</p></div>${nt.on ? '' : `<button class="btn mango" id="kcN" ${R.plates(P) + 0 >= R.PARTY ? '' : 'disabled'}>${L('ntY')}</button>`}</div>` : ''}
<div class="quick"><button id="kcA">${L(lv > 1 ? 'adv' : 'adv1')}</button>${lv > 2 ? `<button id="kcM">${L('menu')}</button>` : ''}</div>
<div class="buys">${l.map(d => `<div class="byr"><img alt="" src="${pic(d)}"><div><h3>${dn(d)}</h3><p>${L('sells', { p: peso(R.DISH[d].p) })}</p><p class="ings">${Object.entries(R.DISH[d].r).map(([g, n]) => `<span class="${R.have(P, g) >= n ? '' : 'no'}"><img alt="${gn(g)}" src="${gp(g)}">${n > 1 ? '×' + n : ''}</span>`).join('')}</p></div><div class="stp"><button data-m="${d}" aria-label="−" ${s.pl[d] ? '' : 'disabled'}>−</button><output>${s.pl[d] || 0}</output><button data-p="${d}" aria-label="+" ${R.room(P, d) ? '' : 'disabled'}>+</button></div></div>`).join('')}</div></div><div class="two"><button class="btn mango" id="kcO">${L('ok')}</button></div>`, 'buyc bpl');
  e.scrollTop = sc; const again = () => kitchen(then); e.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { R.cook(P, b.dataset.p); snd('slap'); again(); }); e.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { R.back(P, b.dataset.m); if (s.nt?.on && R.plates(P) < R.PARTY) s.nt.on = 0; snd('pop', 1); again(); });
  $('kcA').onclick = () => { const n = lv > 1 ? R.advise(P) : R.cook(P, 'ihaw', 12); if (n) snd('paper'); else { snd('back'); c.toast(L('noG')); } again(); }; if ($('kcM')) $('kcM').onclick = () => { snd('tap'); menu(again); }; if ($('kcN')) $('kcN').onclick = () => { s.nt.on = 1; snd('heart'); again(); }; $('kcO').onclick = () => { snd('win'); ui.closeSheet(); c.hud(); c.save(); then?.(); };
}
function menu(then) {
  const m = P.rs.menu, e = c.panel(`<h2>${L('menuH')}</h2><p>${L('menuP', { n: R.LV[3].menu })} <b>${m.length} / ${R.LV[3].menu}</b></p><div class="mnu">${Object.keys(R.DISH).map(d => { const k = R.known(P, d), h = R.DISH[d].h; return `<button data-d="${d}" aria-pressed="${m.includes(d)}" ${k ? '' : 'disabled'}><img alt="" src="${pic(d)}"><b>${dn(d)}</b><small>${k ? peso(R.DISH[d].p) : L('locked', { h: h[1], n: name(h[0]) })}</small></button>`; }).join('')}</div><button class="btn mango wide" id="mnD">${L('menuD')}</button>`);
  e.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const y = $('card').scrollTop; snd(R.setMenu(P, b.dataset.d) ? 'pop' : 'back', 3); menu(then); $('card').scrollTop = y; }); $('mnD').onclick = () => { snd('win'); then(); };
}
// ---- cooking by hand, one guest at a time. There is no rush, and every plate can be served
const say = () => `<div class="cust">${cur.s.id ? `<img alt="" src="${PIC[cur.s.id]}">` : ''}<div>${cur.s.id ? `<b>${name(cur.s.id)}</b>` : ''}<p>“${cur.say}”</p></div></div>`, st = (x, ok) => `<p class="st2${ok ? ' ok' : ''}" id="dkS">${x}</p>`, note = (x, ok) => { $('dkS').innerHTML = x; $('dkS').classList.toggle('ok', !!ok); };
export const cooking = () => !!cur;
export const serving = () => !!cur;
export const stop = () => { if (!cur) return; const d = cur.done; cur.raf && cancelAnimationFrame(cur.raf); cur = null; ui.closeSheet(); d(); };
export function cook(s) { if (!s.want || c.busy()) return 0; snd('tap'); cur = { s, d: s.want, tip: 0, k: null, say: L(rnd() < .5 ? 'ask' : 'hot', { d: dn(s.want) }) }; cur.ask = cur.say; c.close(s, () => new Promise(done => { cur.done = done; choose(); }), 1).then(() => c.after()); return 1; }
function choose() {
  const l = Object.keys(P.rs.pl).filter(d => P.rs.pl[d]), e = c.panel(`${say()}<div class="mnu few">${l.map(d => `<button data-d="${d}"><img alt="" src="${pic(d)}"><b>${dn(d)}</b></button>`).join('')}</div>${st(L('pick'))}`, 'low srv');
  if (l.length < 2) return begin(); e.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { if (!cur) return; if (b.dataset.d !== cur.d) { snd('back'); cur.s.p?.face('shy', 'oh'); cur.say = L('wrong', { d: dn(cur.d) }); return choose(); } snd('pop', 4); begin(); });
}
const begin = () => { cur.say = cur.ask; R.DISH[cur.d].k === 'grill' ? grill(1) : mix(); };
// The needle moves slowly over the coals. Gold is best, but pale and toasted are fine too
function grill(side) {
  const G0 = .52, G1 = .76; let v = 0, last = performance.now(), dead = 0; const me = cur, look = x => `hsl(${34 - x * 12},${45 + x * 25}%,${78 - x * 44}%)`;
  c.panel(`${say()}<div class="grl"><svg viewBox="0 0 220 96"><rect x="6" y="14" width="208" height="70" rx="20" fill="#5b4a55"/><g id="glC">${[30, 66, 102, 138, 174, 48, 84, 120, 156].map((x, i) => `<circle cx="${x}" cy="${i > 4 ? 66 : 44}" r="11" fill="${i % 2 ? '#ff8a4a' : '#ffb04a'}"/>`).join('')}</g>${[34, 62, 90, 118, 146, 174].map(x => `<path d="M${x} 16v66" stroke="#c9c3c8" stroke-width="4" stroke-linecap="round"/>`).join('')}<g id="glF"><path d="M44 50c20-30 78-34 108-6l24-16v44l-24-16c-30 28-88 24-108-6z" fill="${look(0)}" stroke="#6a4a3c" stroke-width="3" stroke-linejoin="round"/><circle cx="66" cy="46" r="3.500" fill="#5b4a55"/><path d="M92 36l10 24M112 34l10 26M132 38l7 18" stroke="#6a4a3c" stroke-width="3" stroke-linecap="round" opacity=".55"/></g></svg><div class="mtr"><s style="left:${G0 * 100}%;width:${(G1 - G0) * 100}%"></s><i id="glN"></i></div></div>${st(side === 1 ? L('gr1') : me.g1 ? L('gr2') : L('gr3'), side > 1 && me.g1)}<button class="btn mango wide" id="glB">${L(side === 1 ? 'turn' : 'off')}</button>`, 'low srv');
  const F = $('glF'), body = F.firstChild; if (side > 1) F.setAttribute('transform', 'translate(0 100) scale(1 -1)'); snd('pour');
  const run = now => { if (dead || cur !== me || !$('glN')) return; v = Math.min(1, v + Math.min(.05, (now - last) / 1000) * .2); last = now; $('glN').style.left = v * 100 + '%'; body.setAttribute('fill', look(v)); $('glC').style.opacity = .75 + Math.sin(now / 160) * .25; me.raf = requestAnimationFrame(run); }; me.raf = requestAnimationFrame(run);
  $('glB').onclick = async () => { if (dead || cur !== me) return; dead = 1; cancelAnimationFrame(me.raf); const ok = v >= G0 - .02 && v <= G1 + .02; me['g' + side] = ok; if (ok) me.tip += 10; $('glB').disabled = true; snd(ok ? 'win' : 'slap'); note(ok ? L('gold') : L(v < G0 ? 'pale' : 'toast'), ok); burst('dust', V(AT[0], 1.6, AT[1] + 1.4), 6, { wide: .8 }); await wait(850); if (cur !== me) return; side === 1 ? grill(2) : finish(); };
}
// What goes in, then a good stir
function mix() {
  const me = cur, need = Object.keys(R.DISH[me.d].r), extra = ['suka', 'talong', 'kangkong', 'kamatis', 'bawang', 'kalabasa', 'sibuyas', 'bangus'].filter(g => !need.includes(g)).sort(() => rnd() - .5).slice(0, 2), l = [...need, ...extra].sort(() => rnd() - .5), pot = R.DISH[me.d].k === 'pot', col = pot ? C1[me.d] || '#f3d9a0' : '#fff3e6'; let left = need.length, turn = 0, done = 0, last = null, sum = 0;
  c.panel(`${say()}<div class="pot"><svg viewBox="0 0 150 110" id="ptS"><ellipse cx="75" cy="58" rx="66" ry="44" fill="${pot ? '#ff7f6b' : '#d9a066'}"/><ellipse cx="75" cy="52" rx="56" ry="35" fill="${col}"/><g id="ptG"></g><g id="ptL"><path d="M75 52 104 8" stroke="#8a6b58" stroke-width="8" stroke-linecap="round"/><ellipse cx="75" cy="54" rx="13" ry="9" fill="#b97f4e"/></g></svg><div class="ing">${l.map(g => `<button data-g="${g}"><img alt="" src="${gp(g)}"><b>${gn(g)}</b></button>`).join('')}</div></div>${st(L('add', { n: left }))}<button class="btn cream wide" id="ptB" disabled>${L('stirB')}</button>`, 'low srv');
  const sv = $('ptS'), G = $('ptG'); $('card').querySelectorAll('[data-g]').forEach(b => b.onclick = () => { if (cur !== me) return; const g = b.dataset.g; if (!need.includes(g)) { snd('back'); b.classList.add('nah'); return note(L('notin')); } if (b.disabled) return; b.disabled = true; snd('splash'); left--; const a = left * 2.1; G.insertAdjacentHTML('beforeend', `<image href="${gp(g)}" x="${54 + Math.cos(a) * 26}" y="${32 + Math.sin(a) * 14}" width="42" height="42"/>`); note(left ? L('add', { n: left }) : L('stir'), !left); if (!left) { $('ptB').disabled = false; sv.classList.add('go'); } });
  const move = ev => { if (left || done || cur !== me) return; const r = sv.getBoundingClientRect(), a = Math.atan2(ev.clientY - r.top - r.height / 2, ev.clientX - r.left - r.width / 2); if (last !== null) { const q = Math.atan2(Math.sin(a - last), Math.cos(a - last)); sum += Math.abs(q); turn += q; G.setAttribute('transform', `rotate(${turn * 40} 75 52)`); $('ptL').setAttribute('transform', `translate(${Math.cos(a) * 24} ${Math.sin(a) * 14})`); if ((sum % 2.2) < Math.abs(q)) snd('scrub'); } last = a; if (sum > 13) { done = 1; me.tip += 20; me.g1 = me.g2 = 1; note(L('smell'), 1); snd('win'); $('ptB').className = 'btn mango wide'; $('ptB').textContent = L('serve'); me.s.p?.face('happy', 'open'); } };
  sv.onpointerdown = ev => { sv.setPointerCapture?.(ev.pointerId); last = null; move(ev); }; sv.onpointermove = ev => { if (ev.buttons || ev.pointerType === 'touch') move(ev); }; $('ptB').onclick = () => { if (cur !== me || left) return; snd('tap'); finish(); };
}
const C1 = { sini: '#f3e2b0', kala: '#f7c56a', paks: '#e2c08a', pina: '#c9a05a' };
async function finish() {
  const { s, d, tip, done, g1, g2 } = cur; cur = null; ui.closeSheet(); const v = R.serve(P, d, 'me', tip), best = g1 && g2; if (v) { snd('coin'); money(s, v - tip, tip); burst('coin', V(s.x, 1.6, s.z), 6); s.p?.face('happy', 'open'); s.p?.jump(.2); if (s.id && best) { const b = (P.sk ||= {})[s.id] ||= { hearts: 0, knows: {}, c: 0 }; b.hearts++; snd('heart'); burst('heart', V(s.x, 2.4, s.z), 8, { wide: .8 }); } sim.addFeel(P, 'fresh', best ? 2 : 1); c.xp(8 + Math.round(v / 30)); }
  const x = L(best ? 't2' : 't1'); c.toast(x, 1800); c.say(s, x); await wait(600); served(s, d); cookT = 0; c.save(); done();
}
export const report = () => { const D = P.today; return `${D.dish ? `<p>${L('rep', { n: D.dish, p: peso(D.by.dish) })}</p>` : ''}${D.ulam?.[0] ? `<p>${L('ulam', { n: D.ulam[0], p: peso(D.ulam[1]) })}</p>` : ''}${P.rs?.nt?.done ? `<p>${L('ntDone', { n: name(P.rs.nt.who), p: peso(P.rs.nt.done) })}</p>` : ''}`; };
export const label = k => L(k);
export const opened = lv => L('isUp', { n: t(R.LV[lv].n) });
