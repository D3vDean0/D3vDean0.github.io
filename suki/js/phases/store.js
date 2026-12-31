// The marketplace seen from above, from the bilao outside the gate to the gulay corner: suki line up with their orders, fish lie on the ice, and the rest waits in the tray below.
// The team works on its own. The player can join in at any time, and nothing is lost by only watching.
import { S, ui, $, t, V, T, W, frame, mood, temp, hop, wait, tween, snd, burst, at, spot, LIE, audio, during, platform, squash, toScreen, bring, pic as kpic, fishMesh, daing, backView, curtain, stageReset, input, people } from './kit.js';
import { quality, wide, toPlane, photo } from '../core/stage.js';
import { openTown } from '../world/town.js';
import { save, heart } from '../core/state.js';
import { ICON, PIC } from '../core/ui.js';
import { num } from '../data/goals.js';
import { GOODS } from '../data/goods.js';
import { VAL, PRICE, part } from '../data/grow.js';
import { FISH } from '../data/fish.js';
import { priceTag } from '../world/market.js';
import { bake } from '../core/bag.js';
import { growth } from '../world/grow.js';
import { folk, stepping } from '../world/crowd.js';
const PI = Math.PI;
import { sell, dayList } from './sell.js';
import { list as shopList } from './shop.js';
import { tags } from './morning.js';
import { DISH } from '../data/goods.js';
import { PIECE } from '../data/story.js';
import { LOTS, BILAO } from '../data/lots.js';
import { openLots, openSpot, lift } from '../world/lots.js';
import { one } from '../world/goods.js';
import { slots as spots, sunAt } from './kit.js';
import { left, script } from '../core/state.js';
import { CATSPOT } from '../world/market.js';
import { peso } from '../data/goals.js';
import { ISING } from '../world/road.js';
import { goods, wants, up, count, board, unveil, cheerGoals, prefill } from './grow.js';
import { tasks, DO, holder, level, team, street, jobs } from './boss.js';
// Looking around: drag moves the view over the market, two fingers (or the wheel) zoom. x and z are how far from the stall
const look = { x: 0, z: 0, k: 1, base: null, away: () => Math.hypot(look.x, look.z) > 2.6 || look.k > 1.35 || look.k < .72,
  go(ms) { const b = look.base, lim = (v, a, c) => Math.max(a, Math.min(c, v)); look.x = lim(look.x, -17 - b.at[0], 29 - b.at[0]); look.z = lim(look.z, -14 - b.at[2], 7 - b.at[2]); look.k = lim(look.k, .55, 1.9); const f = 1 - Math.min(1, Math.hypot(look.x, look.z) / 6); return frame({ ...b, at: [b.at[0] + look.x, b.at[1], b.at[2] + look.z], w: b.w * look.k, h: b.h * look.k, up: b.up * f }, ms); },
  home() { look.x = look.z = 0; look.k = 1; return look.go(700); } };
const PIECES = 3, X = i => (i - 2) * .79, LINE = () => wide() ? [-1.75, .08, 1.9] : [-1.4, .05, 1.5], WALK = ['w1', 'joy', 'w2', 'gino', 'nita', 'w3', 'n11', 'n13', 'boyet', 'n14', 'n2', 'n12', 'n5', 'n8', 'n7', 'n1', 'n9'];
const HOME = { stock: [5.75, 0, 3.5, -.8], cash: [3.8, 0, .5, -.8], help: [-1.9, 0, 3.6, 2.8], sell: [-2.75, .1, .55, .55], clean: [4.75, .1, 2.1, -.7], drive: [3.1, 0, 3.1, -2.6], gulay: [LOTS.gulay.x + .5, 0, 2.15, PI] };
const TUBS = ['#4b9fd6', '#f2a65c', '#76b96f', '#f27d6b', '#c98ad0'], tub = c => bake(b => { b.lathe([[0, 0], [.3, 0], [.37, .26], [.4, .27], [.36, .27], [.29, .05], [0, .05]], c); b.tube(.33, .3, .02, '#e2f5fa', [0, .18, 0]); });
const alone = () => S.ch < 3; // Chapters 1 and 2: no team yet, and every fish is counted
const O = () => S.ch === 1 ? BILAO : [0, 0, 0], P = (x, y, z) => { const o = O(); return V(x + o[0], y + o[1], z + o[2]); };
// How the camera sees the business. It opens wider with every step
export function base() {
  const flat = wide(), n = S.biz.size, z = S.ch < 3 ? 0 : [0, 0, .5, 1, 1, 1, 1][n];
  if (S.ch === 1) return flat ? { at: [BILAO[0] - 1.7, 1, BILAO[2] - .2], az: 1.02, el: .4, w: 9.6, h: 7.4, up: -.05 } : { at: [BILAO[0], .95, BILAO[2] + .1], az: .36, el: .66, w: 6.2, h: 7.6, up: .005 };
  if (S.ch === 4 && n > 4) return flat ? { at: [n > 5 ? -6.6 : -4.4, .9, n > 5 ? 1.2 : 1], az: n > 5 ? -.62 : -.7, el: .66, w: n > 5 ? 14.6 : 12.4, h: n > 5 ? 10.4 : 9.2, up: -.09 } : { at: [n > 5 ? -4.3 : -2.5, .95, .3], az: .14, el: .74, w: n > 5 ? 15 : 11, h: 9, up: .03 };
  return flat ? { at: [-1.5 + z * .9, .9, .35 - z * .3], az: -.9, el: .6, w: 8.5 + z * 2.6, h: 7 + z * 1.6, up: -.09 } : { at: [z * .8, .95, .15], az: .36, el: .66, w: 5.9 + z * 1.6, h: 7.4 + z, up: .005 };
}
// The one marketplace of the whole story: our places, the neighbors, and what is still under a cover
export function topStage() {
  const one = S.ch === 1; backView(false); growth(S, true, true); openTown(W); openLots(W, S, one ? 1 : -.8); W.crowd.floor = true; W.crowd.edge = S.ch < 3 ? 8.6 : 7.9; W.crowd.gap = .4; W.scale.visible = false; W.can.visible = true;
  if (one) { W.road.visible = W.stall.visible = W.props.visible = W.hills.visible = false; W.floor.visible = W.across.visible = true; openSpot(W); W.crowd.edge = BILAO[0] + 3.2; W.crowd.gap = .5; W.crowd.z = -6; sunAt(BILAO[0], BILAO[2]); W.cat.g.position.set(BILAO[0] + CATSPOT.x, CATSPOT.y, BILAO[2] + CATSPOT.z); }
  else { W.ice.visible = W.tray.visible = true; }
}
const atRekado = () => { const p = bring('ising'); p.g.position.set(LOTS.rekado.x + .5, 0, 2.15); p.g.rotation.y = PI; };
// Everyone at their place
export function stand() {
  const crew = {}; if (!alone()) for (const id of team()) { const j = S.biz.jobs[id], [x, y, z, r] = j === 'sell' && wide() ? [-.75, 0, 3.75, 3] : HOME[j] || HOME.drive, p = crew[id] = bring(id); p.g.position.set(x, y, z); p.g.rotation.y = r; }
  const me = bring('player'); me.g.position.copy(P(wide() ? .95 : .75, 0, 3.75)); me.g.rotation.y = PI - .15; if (S.ch === 1) { const p = bring('ising'); p.g.position.copy(P(ISING.x, .12, ISING.z)); p.g.rotation.y = 2.6; }
  if (S.ch === 4 && S.biz.size > 4) atRekado(); return { crew, me };
}
const kinds = () => alone() ? [...(S.stock.length ? new Set(S.stock.map(f => f.sp)) : ['tilapia']), ...(S.today.dry ? ['daing'] : [])] : goods();
const room = k => 4 + Math.min(2, up('ice')), unit = k => k === 'daing' ? S.today.dry * 60 : S.ch === 1 ? PIECE : alone() ? Math.round(((FISH[k].kg[0] + FISH[k].kg[1]) / 2) * FISH[k].sell) : Math.round(VAL[k] / PIECES * PRICE[S.today.price || 'fair'].val / 5) * 5; // goods of one kind that fit on the counter, and the price of one order of it
const mine = k => S.stock.filter(f => !f.gone && f.sp === k), cost1 = f => S.ch === 1 ? PIECE : Math.round(f.kg * FISH[f.sp].sell * (f.tired ? .7 : 1)); // one real fish, and its price
export const custs = () => S.ch > 3 ? shopList() : dayList();
// Who comes today and what they ask for. Made once from what people want, then remembered
function line() {
  const d = S.today, cs = custs(); if (alone()) return soloLine(d, cs);
  const ask = c => { if (S.ch > 3) { const ks = (c.need || DISH[c.dish].need).filter(k => goods().includes(k)).slice(0, 4); return Object.fromEntries((ks.length ? ks : [goods()[0]]).map(k => [k, 1])); } const k = Array.isArray(c.want) ? c.want[0] : c.want; return { [goods().includes(k) ? k : 'bangus']: c.n || 1 }; };
  if (d.q) { for (const c of d.q) { if (c.x && !c.done) { delete c.x; delete c.got; } if (c.story && !c.o) c.o = ask(cs.find(z => z.id === c.id) || {}); } return d.q; } // c.x: was being served on the side when the player left
  const story = cs.map(c => c.id), walk = WALK.filter(id => !story.includes(id)), need = Object.fromEntries(goods().map(k => [k, wants(k, level('sell')) * PIECES])), q = []; let n = S.day;
  for (let guard = 0; guard < 60; guard++) {
    const ks = Object.keys(need).filter(k => need[k] > 0).sort((a, b) => need[b] - need[a]); if (!ks.length) break; const o = {}, take = (k, m) => { if (!k) return; o[k] = Math.min(need[k], m); need[k] -= o[k]; };
    if (S.ch > 3) { const seen = new Set; for (const k of ks) { if (seen.size > n % 3 || seen.has(part(k))) continue; seen.add(part(k)); take(k, 1 + (n + seen.size) % 2); } } // one basket from several parts of the market
    else { take(ks[0], 1 + n % 2); if (n % 3) take(ks[1 + n % 2] || ks[1], 1 + (n >> 1) % 2); }
    q.push({ id: walk[n % walk.length], o }); n++;
  }
  cs.slice(S.at).forEach((c, i) => q.splice(Math.min(q.length, 1 + i * 3), 0, { id: c.id, story: 1, o: ask(c) })); d.q = q; d.disp = {}; save(); return q;
}
// Selling alone: the people of the story, and passersby who take what would be left. A few fish stay for daing
function soloLine(d, cs) {
  if (d.q) return d.q; const have = {}; for (const f of S.stock) if (!f.gone) have[f.sp] = (have[f.sp] || 0) + 1; const most = ks => ks.filter(k => have[k] > 0).sort((a, b) => have[b] - have[a])[0], any = () => most(Object.keys(have).filter(k => k !== 'mayamaya')); d.dry = cs.some(c => c.daing) ? S.daing : 0;
  const q = cs.slice(S.at).map(c => { if (c.daing && d.dry) return { id: c.id, story: 1, o: { daing: 1 } }; let k = S.ch === 1 ? 'tilapia' : c.open ? most(c.open) : typeof c.want === 'function' ? c.want() : Array.isArray(c.want) ? most(c.want) : c.want; if (!have[k]) k = any(); if (!k) k = 'bangus'; const n = Math.max(1, Math.min(c.n || 1, have[k] || 1)); have[k] = Math.max(0, (have[k] || 0) - n); return { id: c.id, story: 1, o: { [k]: n } }; });
  if (S.ch === 2) { const ids = WALK.filter(id => !cs.some(c => c.id === id)); let n = S.day; while (Object.values(have).reduce((a, x) => a + x, 0) > 1 && q.length < 9) { const k = any(); have[k]--; q.splice(Math.min(q.length, 2 + (n - S.day) * 2), 0, { id: ids[n % ids.length], o: { [k]: 1 } }); n++; } }
  d.q = q; save(); return q;
}
const used = k => S.today.q.reduce((a, c) => a + (c.got?.[k] || 0), 0);
const have = k => alone() ? k === 'daing' ? +(S.daing > 0) : left(k) : (S.today.crates[k] || 0) * PIECES - used(k), shown = k => alone() ? have(k) : Math.min(S.today.disp[k] || 0, have(k)), tray = k => alone() ? 0 : have(k) - shown(k);
const lacks = c => Object.keys(c.o || {}).filter(k => (c.got?.[k] || 0) < c.o[k]), stuck = c => { const l = lacks(c); return l.length > 0 && l.every(k => have(k) <= 0); };
const worth = c => alone() ? c.pay || 0 : Object.entries(c.got || {}).reduce((a, [k, n]) => a + n * unit(k), 0);
const total = () => S.today.sales + (alone() ? 0 : S.today.q.filter(c => c.done).reduce((a, c) => a + worth(c), 0));
// All the places of the story and what opens them
export function map() {
  return new Promise(done => {
    const next = Object.keys(LOTS).find(k => !LOTS[k].open(S)), rows = Object.entries(LOTS).map(([k, l]) => { const ok = l.open(S); return `<div class="gl${ok ? ' ok' : ''}"><span>${ok ? '✓' : ICON.stall}</span><div><p><strong>${t(l.n)}</strong></p>${ok ? '' : `<p>${t('exAt', { p: l.at > 9e5 ? peso(l.at).slice(1) : num(l.at) })}</p>${k === next ? `<i class="pb"><u style="width:${Math.max(4, Math.min(1, S.earned / l.at) * 100)}%"></u></i>` : ''}`}</div></div>`; });
    ui.sheet(`<h2>${t('lotH')}</h2><p>${t('lotS', { p: num(S.earned) })}</p>${rows.join('')}<button class="btn mango wide stick" id="ltX">${t('backB')}</button>`, 'sim'); $('ltX').onclick = () => { snd('back'); ui.closeSheet(); done(); };
  });
}
// After paying for a new place at the end of a chapter: the cover comes off
export async function opening(k) {
  await curtain(true); stageReset(true); const keep = S.ch, l = LOTS[k]; S.ch = k === 'fish' ? 2 : 3; topStage(); const v = base(); S.ch = keep; for (const q of [k]) W.lots.at[q].visible = true; W.tags.clear(); mood('morning', 0); audio.mood('day'); frame({ at: [l.x, 1.3, l.z], az: -.75, el: .42, w: 6.8, h: 5.6 }, 0); await curtain(false); await wait(900);
  snd('whoosh'); burst('dust', V(l.x, 1.8, l.z), 20, { wide: 3.4 }); await lift(k); snd('win'); platform.buzz([12, 30, 12, 30, 20]); burst('spark', V(l.x, 1.6, l.z), 26, { wide: 3 }); burst('heart', V(l.x, 1.8, l.z), 8, { wide: 2 }); ui.float(t(l.n), innerWidth / 2, innerHeight * .3, 'wide'); await wait(1100); await frame(v, 1700); await wait(1000);
}

export async function store() {
  await curtain(true); if (!alone()) { prefill(); if (S.stock.length) S.stock = []; } let first = !S.today.seen; const rain = script()?.rain;
  for (;;) {
    ui.loud = 0; const todo = alone() ? [] : tasks(), q = line(), ks = kinds(); stageReset(); topStage(); audio.mood('day'); mood(rain ? 'rain' : q.filter(c => !c.done).length < 3 ? 'gold' : 'day', 0); if (rain) { W.rain.visible = true; W.rain.position.x = O()[0]; W.rain.position.z = O()[2]; } else W.rain.position.z = 0;
    const { crew, me } = stand(), cell = cells(ks);
    if (!alone()) ks.forEach(k => { const g = priceTag('₱' + unit(k), FISH[k]?.tag || (part(k) === 'rek' ? '#c0563c' : '#4c8a4a')), c = cell[k]; g.scale.setScalar(.82); g.position.set(c.x, .93, c.fish ? 1.03 : 1.36); W.tags.add(g); });
    look.base = base(); look.go(0);
    const r = await run({ todo, q, ks, crew, me, first, cell }); first = false; S.today.seen = 1; save();
    if (r.k === 'close') { W.rain.position.z = 0; return; } await curtain(true); W.rain.position.z = 0; if (r.k === 'turn') continue;
    if (r.k !== 'grow') ui.loud = 1; // tapping Chat or a bubble is asking for the talk
    if (r.k === 'story') { r.c.got = {}; S.at = Math.max(0, custs().findIndex(c => c.id === r.c.id)); stageReset(); if (S.ch === 3) lay(); await curtain(false); await sell(async () => 0); r.c.done = 1; r.c.mine = 1; }
    else if (r.k === 'grow') { stageReset(); topStage(); stand(); frame(base(), 0); await curtain(false); await cheerGoals(); const got = await board(); if (got) await unveil(got, true); }
    else { street(); await curtain(false); await DO[r.k](r.q, people[r.q.id]); todo.splice(todo.indexOf(r.q), 1); if (r.k !== 'treat') count('visit'); await cheerGoals(); }
    save(); await curtain(true);
  }
}
// Where each kind of goods lies: fish on the ice, the rest on the counter of its own corner
function cells(ks) {
  const by = {}, c = {}; for (const k of ks) (by[S.ch === 4 ? part(k) : 'fish'] ||= []).push(k);
  for (const p in by) by[p].forEach((k, i) => { const n = by[p].length, m = i - (n - 1) / 2; c[k] = p === 'fish' ? { fish: 1, x: S.ch === 3 ? X(i) : m * (n > 3 ? .95 : 1.2) } : { x: LOTS[p === 'rek' ? 'rekado' : 'gulay'].x + m * .98 }; }); return c;
}
// A suki who was served quickly still remembers what their story of the day would have left behind
const learned = (x, id) => { if (!x || typeof x !== 'object') return; if (typeof x.do === 'string' && x.do.startsWith('mem:')) { const w = S.suki[x.who || id]; if (w) w.mem[x.do.slice(4)] = 1; } for (const k in x) learned(x[k], id); };
const proto = {}, item = (k, tired) => k === 'daing' ? daing() : FISH[k] ? fishMesh(k, tired) : (proto[k] ||= one(k)).clone();
function lay() { // the close-up needs whole fish on the ice for the suki who came to chat
  const want = dayList().slice(S.at).flatMap(c => Array(c.n || 1).fill(Array.isArray(c.want) ? c.want[0] : c.want)); for (let i = 0; want.length < 9; i++) want.push(goods()[i % 5]); S.stock = want.slice(0, 9).map((sp, i) => ({ sp, kg: +((FISH[sp].kg[0] + FISH[sp].kg[1]) / 2 + (i % 2) * .1).toFixed(1), slot: (i * 4) % 9 }));
}
function run({ todo, q, ks, crew, me, first, cell }) {
  return new Promise(done => {
    let live = true, on = 0, sold = 0, clock = [0, 0, 0]; const d = S.today, box = $('stO'), slots = [null, null, null], piles = {}, solo = alone(), seller = !solo && holder('sell'), cleaner = !solo && holder('clean'), keeper = k => solo ? null : part(k) === 'rek' ? people.ising || crew[cleaner] : part(k) === 'gulay' && S.ch === 4 ? crew[holder('gulay')] : crew[cleaner]; // keeper: who lays out this kind of goods
    box.innerHTML = ''; const dead = () => !live || $('store').classList.contains('off'); // also true after going home or changing the view
    const flat = wide(), turn = () => { if (dead()) { if (!live) removeEventListener('resize', turn); } else if (wide() !== flat && !busy) end({ k: 'turn' }); }; addEventListener('resize', turn); // the phone was turned: set the stall up again for the new shape
    const end = v => { if (!live) return; live = false; removeEventListener('resize', turn); input.clear(); ui.tip(''); $('store').classList.add('off'); box.innerHTML = ''; save(); done(v); };
    // ---------- fish on the ice
    const tubAt = k => cell[k].fish ? V(cell[k].x * 1.06, .94, 2.25) : V(cell[k].x, .02, 3), put = (k, i) => cell[k].fish ? V(cell[k].x, 1.38 - i * .036, -.62 + i * .235) : V(cell[k].x + (i % 2 ? .2 : -.2), .95, .42 + (i >> 1) * .36), lie = (m, k) => { m.rotation.order = 'YXZ'; if (cell[k].fish) { m.rotation.set(LIE + .4, 0, 0); m.scale.setScalar(.6); } else { m.rotation.set(0, .6, 0); m.scale.setScalar(.78); } };
    if (solo) { for (const k of ks) piles[k] = k === 'daing' ? Array.from({ length: Math.min(4, S.daing) }, (_, i) => { const m = temp(daing()); m.position.copy(P(-1.2 + i * .5, 1.02, 2)); m.rotation.set(LIE, 0, .3); return m; }) : mine(k).map((f, i) => { const m = temp(fishMesh(k, f.tired)), s = spots()[f.slot >= 0 ? f.slot : f.slot = S.stock.indexOf(f) % spots().length]; m.position.copy(P(s.x, s.y, s.z)); m.rotation.set(LIE + (S.ch === 1 ? .16 : .42), 0, 0); m.f = f; return m; }); if (S.ch === 2) tags(); }
    else for (const k of ks) { piles[k] = []; for (let i = 0; i < shown(k); i++) { const m = temp(item(k)); lie(m, k); m.position.copy(put(k, i)); piles[k].push(m); } }
    const heap = {}, stack = () => solo || ks.forEach(k => { heap[k] ||= [0, 1, 2].map(j => { const m = temp(item(k)); if (cell[k].fish) m.rotation.set(LIE + .5, 0, (j - 1) * .5 + .3); m.scale.setScalar(cell[k].fish ? .42 : .55); m.position.copy(tubAt(k)).add(V((j - 1) * .1, .25 + j * .05, .06)); return m; }); heap[k].forEach((m, j) => { m.visible = tray(k) > j * 3; }); }); if (!solo) ks.forEach((k, i) => temp(tub(TUBS[i % 5])).position.copy(tubAt(k)));
    const fill = (k, quiet) => { const n = Math.min(room(k) - shown(k), tray(k)); if (n <= 0) return 0; for (let j = 0; j < n; j++) { const i = piles[k].length, m = temp(item(k)); lie(m, k); m.position.copy(tubAt(k)); piles[k].push(m); setTimeout(() => hop(m, put(k, i), 420, .8).then(() => { if (!live) return; snd(quiet || !cell[k].fish ? 'soft' : 'slap'); burst(cell[k].fish ? 'ice' : 'dust', put(k, i), 4, { wide: .4 }); }), j * 70); } d.disp[k] = shown(k) + n; paint(); return n; };
    // ---------- the line
    const next = () => { const free = q.filter(c => !c.done && !slots.some(s => s?.c === c)), chat = slots.filter(s => s?.c?.story).length; return (chat > 1 && free.find(c => !c.story)) || free[0]; }; // suki who came to talk never fill the whole line
    const seat = i => { if (slots[i]) return; const c = next(); if (!c || dead()) return; const p = bring(c.id), s = slots[i] = { c, p, i, ready: 0 }, side = i === 0 ? -1 : 1; s.p.g.position.copy(P(side * 5, 0, -2.5)); s.el = document.createElement('div'); s.el.className = 'ord off'; box.append(s.el); const y = c.id === 'tonton' ? .55 : .25; p.walk(P(LINE()[i], y, -1.72), first ? 700 : 1300).then(() => { if (dead()) return; tween(p.g.rotation, { y: 0 }, 200); p.face('open', 'smile'); s.ready = 1; if (!slots[on]?.ready) on = i; snd('soft'); paint(); }); };
    const leave = async s => { const { p, i } = s; s.ready = 0; slots[i] = { going: 1 }; s.el.remove(); paint(); p.face('happy', 'open'); p.jump(.22); await wait(420); await p.walk(P((i === 0 ? -1 : 1) * 5.4, 0, -2.6), 1300); if (dead()) return; p.gone(); if (people[p.id] === p) delete people[p.id]; if (S.ch === 4 && p.id === 'ising') atRekado(); slots[i] = null; if (S.ch === 1) setTimeout(() => seat(i), 2200); else seat(i); if (!q.some(c => !c.done)) { paint(); ui.tip(t('rdAll')); } };
    const give = (s, k, hand) => { // everything of one kind goes over the counter in one tap
      const c = s.c, n = Math.min(c.o[k] - (c.got?.[k] || 0), shown(k)); if (n <= 0) return 0; if (solo) return hand1(s, k, n); if (hand) s.hand = 1; c.got ||= {}; for (let j = 0; j < n; j++) { const m = piles[k].pop(); if (m) setTimeout(() => hop(m, at(s.p.g, .95).add(V(0, 0, .3)), cell[k].fish ? 380 : 620, cell[k].fish ? .9 : 1.6).then(() => { m.visible = false; }), j * 80); } c.got[k] = (c.got[k] || 0) + n; d.disp[k] = Math.max(0, (d.disp[k] || 0) - n); snd('pop', 2 + Object.keys(c.got).length); platform.buzz(8); if (!lacks(c).length || stuck(c) && !hand) bill(s); else paint(); return n;
    };
    // Selling alone: each fish is a real one from the counter, and the coins go straight into the can
    const hand1 = (s, k, n) => {
      const c = s.c, ms = k === 'daing' ? piles[k].splice(0) : piles[k].splice(-n); let pay = 0; if (k === 'daing') { pay = S.daing * 60; d.sold += S.daing; S.daing = 0; } else { for (const m of ms) { m.f.gone = 1; pay += cost1(m.f); } d.sold += n; } ms.forEach((m, j) => setTimeout(() => hop(m, at(s.p.g, .95).add(V(0, 0, .3)), 380, .9).then(() => { m.visible = false; }), j * 80));
      c.got = { ...c.got, [k]: c.o[k] }; c.pay = (c.pay || 0) + pay; if (S.ch === 2) { tags(); const w = S.suki[c.id]?.mem; if (c.id === 'lola') { w.fish ||= k === 'daing' ? 'bangus' : k; w.sour ||= 'sampalok'; } if (S.cd === 2 && (c.id === 'lola' || c.id === 'tonton')) w.met2 = 1; learned(custs().find(z => z.id === c.id)?.tale, c.id); if (S.suki.tonton.mem.met2) W.drawing.visible = true; }
      snd('pop', 3); platform.buzz(8); c.done = 1; s.ready = 0; const a = S.wallet; S.wallet += pay; S.earned += pay; d.sales += pay; ui.cash(a, S.wallet); ui.goal(); heart(c.id); const [x, y] = spot(s.p.g, 2); snd('coin', s.i); setTimeout(() => dead() || burst('coin', at(s.p.g, 1.5), 7, { v: 1.8 }), 350); ui.float('₱' + num(pay), x, y, 'money'); burst('heart', at(s.p.g, 2), 5, { wide: .5 }); me.jump(.2); save(); leave(s); const i = slots.findIndex(z => z?.ready); if (i >= 0) on = i; paint(); return n;
    };
    const bill = s => { const c = s.c, sum = worth(c), [x, y] = spot(s.p.g, 2); c.done = 1; s.ready = 0; if (sum) { snd('coin', s.i); setTimeout(() => dead() || burst('coin', at(s.p.g, 1.5), 7, { v: 1.8 }), 350); ui.float('₱' + num(sum), x, y, 'money'); } else snd('soft');
      if (s.hand && sum) { const tip = Math.max(5, Math.round(sum * .05 / 5) * 5); d.sold++; d.sales += tip; S.earned += tip; const w = S.wallet; S.wallet += tip; S.biz.fame++; heart(c.id); burst('heart', at(s.p.g, 2), 6, { wide: .5 }); ui.cash(w, S.wallet); if (me) me.jump(.2); } save(); leave(s); const i = slots.findIndex(z => z?.ready); if (i >= 0) on = i; paint(); };
    // ---------- cards, tray and bar
    const who = c => flat ? `<q><img alt="" src="${ui.face(c.id)}"></q>` : '';
    const nm = k => k === 'daing' ? 'daing' : k === 'mayamaya' ? 'maya-maya' : t(GOODS[k].n), pic = k => k === 'daing' ? PIC.daing ||= shotOf() : kpic(k), few = 'repeat(' + (ks.length + !solo) + ',minmax(0,' + (solo ? 130 : 110) + 'px))'; $('stT').style.gridTemplateColumns = !flat && ks.length > 5 ? 'repeat(5,minmax(0,1fr))' : few; $('store').classList.toggle('many', ks.length > 6);
    const paint = () => { if (!live) return;
      if (!slots[on]?.ready) { const i = slots.findIndex(z => z?.ready); if (i >= 0) on = i; }
      slots.forEach((s, i) => { if (!s?.ready) return s?.el?.classList.add('off'); const c = s.c; if (solo && !c.got && stuck(c)) { const k = ks.filter(g => g !== 'daing' && g !== 'mayamaya' && have(g) > 0).sort((a, b) => have(b) - have(a))[0]; if (k) c.o = { [k]: 1 }; } /* what they wanted is gone, so they take something else */ s.el.className = 'ord' + (i === on ? ' on' : '') + (c.story ? ' suki' : ''); s.el.dataset.i = i; s.el.innerHTML = `<button data-pick="${i}">${who(c)}${Object.keys(c.o).map(k => { const n = c.o[k] - (c.got?.[k] || 0); return `<i class="${n ? have(k) > 0 ? '' : 'no' : 'ok'}"><img alt="${nm(k)}" src="${pic(k)}"><u>${n ? '×' + n : '✓'}</u></i>`; }).join('')}${flat ? `<s>₱${num(Object.entries(c.o).reduce((a, [k, n]) => a + n * unit(k), 0))}</s>` : ''}</button>${c.story ? `<button class="chat" data-story="${i}">${ICON.story}<b>${t('chatB')}</b></button>` : ''}${stuck(c) ? `<button class="sorry" data-sorry="${i}">${t('stNone')}</button>` : ''}`; });
      const hot = slots[on]?.ready && slots[on].c.o ? lacks(slots[on].c) : [];
      $('stT').innerHTML = (solo ? '' : `<button class="all" data-all="1" ${ks.some(k => tray(k) > 0 && shown(k) < room(k)) ? '' : 'disabled'}>${t('stAll')}</button>`) + ks.map(k => `<button data-t="${k}" class="${hot.includes(k) ? 'hot' : ''}${have(k) <= 0 ? ' none' : ''}" aria-label="${nm(k)} ${solo ? have(k) : tray(k)}"><img alt="" src="${pic(k)}"><b>${nm(k)}</b><em>${solo ? k === 'daing' ? S.daing : have(k) : have(k) <= 0 && !d.re ? '+' : tray(k)}</em></button>`).join('');
      stack(); $('stS').textContent = '₱' + num(total()); $('stL').textContent = t('stLeft', { n: q.filter(c => !c.done).length }); $('stC').classList.toggle('mango', !q.some(c => !c.done)); $('stC').classList.toggle('cream', q.some(c => !c.done));
    };
    const tapFish = k => { ui.touch(); const s = slots[on]; if (!s?.ready) return; if (!lacks(s.c).includes(k)) { snd('soft'); squash(piles[k][0] || W.ice, .06); return ui.tip(t('stNot')); } ui.tip(''); if (!shown(k)) { if (tray(k)) { fill(k); return; } snd('soft'); return; } give(s, k, 1); };
    box.onclick = e => { const b = e.target.closest('button'); if (!b || !live) return; const x = b.dataset; if (x.story) { snd('heart'); return end({ k: 'story', c: slots[x.story].c }); } if (x.sorry) { const s = slots[x.sorry]; snd('soft'); s.p.wave(1); const [px, py] = spot(s.p.g, 2.3); ui.float(t('stBye'), px, py, 'sm'); return bill(s); } if (x.pick) { on = +x.pick; snd('tap'); paint(); } };
    $('stT').onclick = async e => { const b = e.target.closest('button'); if (!b || !live) return; const k = b.dataset.t; if (b.dataset.all) { snd('ice'); let n = 0; for (const g of ks) n += fill(g); if (n) { me.jump(.2); platform.buzz(12); } return; } if (have(k) <= 0) { if (d.re || busy || solo) return snd('soft'); busy = 1; const y = await ui.ask(t('stMore', { f: t(GOODS[k].n) }), [{ t: t('moreGY', { n: 2 }), v: 1 }, { t: t('moreGN'), v: 0 }]); busy = 0; if (!live) return; if (y) { d.re = 1; d.crates[k] += 2; const w = S.wallet; S.wallet = Math.max(0, w - 60); ui.cash(w, S.wallet); snd('whoosh'); fill(k); ui.float(t('moreGo'), innerWidth / 2, innerHeight * .3, 'wide'); save(); } return paint(); }
      if (shown(k) < room(k) && tray(k)) fill(k); else tapFish(k); };
    let busy = 0; const lots = async () => { if (busy) return; busy = 1; snd('tap'); await map(); busy = 0; };
    $('stG').innerHTML = S.ch === 1 ? `<b>${t('shout')}</b>` : ICON.stall; $('stG').classList.toggle('say', S.ch === 1); $('stG').setAttribute('aria-label', t(S.ch === 1 ? 'shout' : solo ? 'lotH' : 'mkH'));
    $('stG').onclick = () => { if (S.ch === 1) { ui.touch(); snd('call'); platform.buzz([12, 40, 12]); me.jump(.3); me.face('happy', 'open'); burst('spark', at(me.g, 2.2), 10, { wide: 1.4 }); const [x, y] = spot(me.g, 2.6); ui.float(t('shout'), x, y, 'wide'); const i = [1, 0, 2].find(z => !slots[z]); if (i !== undefined) seat(i); return; } if (solo) return lots(); snd('tap'); end({ k: 'grow' }); }; $('stC').textContent = t('stClose'); $('stC').onclick = () => { snd('tap'); end({ k: 'close' }); };
    const tapAt = p => { let b = null, z = 60; for (const k of ks) for (const v of solo ? piles[k].map(m => m.position) : [0, 2, 4].map(i => put(k, i))) { const [x, y] = toScreen(v), r = Math.hypot(x - p.x, (y - p.y) * .8); if (r < z) { z = r; b = k; } } if (b) return tapFish(b); for (const g in W.lots.at) { const l = LOTS[g]; if (!W.lots.at[g].visible) continue; const [x, y] = toScreen(V(l.x, l.h * .7, l.z)); if (Math.hypot(x - p.x, y - p.y) < 85) { squash(W.lots.at[g], .05); return lots(); } } };
    let from = null, last = null, moved = 0, slip = null; const homeB = $('stH'), showHome = () => { homeB.classList.toggle('off', !look.away()); box.classList.toggle('away', look.away()); }; homeB.innerHTML = ICON.stall + `<b>${t('homeB')}</b>`; homeB.onclick = () => { snd('whoosh'); slip = null; homeB.classList.add('off'); box.classList.remove('away'); look.home(); }; showHome();
    input.set({
      down(p) { from = last = p; moved = 0; slip = null; ui.touch(); },
      move(p) { if (!last) return; if (!moved && Math.hypot(p.x - from.x, p.y - from.y) < 9) return; if (!moved) { moved = 1; last = p; S.look.pan = 1; return; } const a = toPlane(last, 0), b = toPlane(p, 0); if (a && b) { const dx = a.x - b.x, dz = a.z - b.z, dt = Math.max(8, p.t - last.t); look.x += dx; look.z += dz; slip = { x: dx / dt * 16, z: dz / dt * 16, t: p.t }; look.go(0); showHome(); } last = p; },
      up(p) { if (last && !moved) tapAt(p); if (slip && p.t - slip.t > 80) slip = null; last = null; if (slip) slip.on = 1; },
      pinch(q) { last = null; moved = 1; slip = null; if (q) { look.k /= q; look.go(0); showHome(); } },
    });
    const seen2 = (x, y) => x > -40 && y > 20 && x < innerWidth + 40 && y < innerHeight - 40;
    // ---------- bubbles over the team
    const bubs = [], seen = new Set; for (const x of todo) { const who = x.id || 'player'; if (seen.has(who)) continue; seen.add(who); const b = document.createElement('button'); b.className = 'bub mini'; b.dataset.b = x.k; b.setAttribute('aria-label', t('rd' + x.k[0].toUpperCase() + x.k.slice(1), { n: x.id ? t(x.id + 'N') : '' })); b.innerHTML = x.k === 'treat' ? `<img alt="" src="${kpic('saging')}">` : ICON[{ teach: 'star', chat: 'story', ask: 'ask' }[x.k]]; b.onclick = e => { e.stopPropagation(); snd('tap'); end({ k: x.k, q: x }); }; box.append(b); bubs.push([b, x.id ? crew[x.id] : me]); }
    ui.guide({ kind: 'tap', slow: 5, at: () => { const s = slots[on]; if (!s?.ready || busy || look.away()) return; const k = lacks(s.c).find(g => have(g) > 0); if (!k) return; if (shown(k)) return toScreen(piles[k].at(-1)?.position || put(k, 1)); const e = $('stT').querySelector(`[data-t="${k}"]`)?.getBoundingClientRect(); return e && [e.left + e.width / 2, e.top + e.height / 2]; } });
    // ---------- shoppers who buy at the end of the counter. The team takes care of them from the tray, and the money counts like any other sale
    const four = S.ch === 4, SPOT = solo ? [] : [[2.95, -1.35], ...(four && S.biz.size > 4 ? [[-5.4, -.55]] : []), ...(four && S.biz.size > 5 ? [[-9.6, -.55]] : []), ...(S.biz.size > 1 ? [[4.75, -.55], [5.75, -.5]] : [])].slice(0, quality.tier > 2 ? 1 : four ? 4 : 3), lanes = SPOT.map((p, i) => ({ p, i, t: -1.5 - i * 2.4 }));
    const side = (dt, now) => { for (const l of lanes) {
      l.t += dt; if (l.t < 0) continue;
      if (!l.c) { const wait4 = q.filter(c => !c.done && !c.x && !slots.some(s => s?.c === c)), c = wait4.length > 3 && wait4.reverse().find(c => !c.story && !c.got && !lanes.some(z => z.c?.id === c.id) && Object.keys(c.o).every(k => tray(k) >= c.o[k])); if (!c) { l.t = -2; continue; } l.c = c; c.x = 1; c.got = { ...c.o }; l.m = temp(folk(c.id)); l.m.visible = true; l.t = 0; l.paid = 0; paint(); }
      const [x, z] = l.p, m = l.m, k = l.t, west = x < -4 ? -1 : 1, far = west > 0 ? 9.5 : x - 8, walk = 3.6, stay = 6.4; // in, look and pay, and off again with a full bag
      if (k < walk) { const u = k / walk; m.position.set(far + (x - far) * u, 0, z - 2.2 * (1 - u)); m.rotation.y = -west * PI / 2; stepping(m, now, l.i); }
      else if (k < stay) { m.position.set(x, 0, z); m.rotation.set(0, 0, 0); if (!l.paid && k > 5.2) { l.paid = 1; l.c.done = 1; const [a, b] = toScreen(V(x, 2.6, z)), who = crew[holder('cash')] || crew[seller] || me; if (seen2(a, b)) ui.float('₱' + num(worth(l.c)), a, b, 'sm pay'); snd('coin', l.i); burst('coin', V(x, 1.5, z + .5), 5, { v: 1.4 }); who?.jump(.14); save(); paint(); if (!q.some(c => !c.done)) ui.tip(t('rdAll')); } }
      else if (k < stay + 3.4) { const u = (k - stay) / 3.4; m.position.set(x + (far - x) * u, 0, z - 2.2 * u); m.rotation.y = west * PI / 2; stepping(m, now, l.i); }
      else { m.visible = false; l.c = null; l.t = -1 - l.i * .7; }
    } };
    // ---------- the team at work
    during((dt, c) => {
      if (!live) return; const full = innerWidth; if (slip?.on) { look.x += slip.x; look.z += slip.z; slip.x *= .9; slip.z *= .9; look.go(0); showHome(); if (Math.hypot(slip.x, slip.z) < .004) slip = null; }
      slots.forEach(s => { if (!s?.ready) return; const [x, y] = spot(s.p.g, s.c.id === 'tonton' ? 1.75 : 2.15), w = s.el.offsetWidth, l = s.i * full / 3 + 4, r = (s.i + 1) * full / 3 - w - 4; if (flat) { const p = [60, 34, 0][s.i]; s.el.style.transform = `translate(${Math.min(p, Math.max(0, full * .36 - w))}px,${(2 - s.i) * 68}px)`; return; } s.el.style.transform = `translate(${Math.max(Math.min(l, r), Math.min(r, x - w / 2))}px,${Math.max(148, y - s.el.offsetHeight - 6)}px)`; });
      bubs.forEach(([b, p], i) => { const [x, y] = spot(p.g, 2.2); b.classList.toggle('off', !seen2(x, y)); b.style.transform = `translate(${Math.max(4, Math.min(full - 58, x - 27))}px,${Math.max(flat ? 62 : 150, Math.min(innerHeight - (flat ? 150 : 250), y - 52)) + Math.sin(c * 2 + i) * 2}px)`; });
      if (busy || $('store').classList.contains('off')) return; clock[0] += dt; clock[1] += dt; slots.forEach(z => { if (z?.ready) z.age = (z.age || 0) + dt; }); side(dt, c);
      if (!solo && clock[0] > (S.ch > 3 ? 4.6 : 7.5) - (S.ch > 3 ? .4 : 1) * level('clean')) { const k = ks.filter(g => keeper(g) && tray(g) > 0 && shown(g) < room(g) - 1).sort((a, b) => shown(a) - shown(b))[0]; if (k) { clock[0] = 0; fill(k, 1); keeper(k)?.jump(.14); } }
      if (seller && clock[1] > 7.2 - level('sell')) { const s = [...slots].reverse().find(z => z?.ready && !z.hand && (!z.c.story || z.age > 16) && (z.i !== on || slots.filter(y => y?.ready).length < 2 || z.age > 24)); if (s) { const k = lacks(s.c).find(g => shown(g) > 0); if (k) { clock[1] = S.ch > 3 ? 4.6 : 3; give(s, k); crew[seller]?.jump(.14); crew[seller]?.face('happy', 'open'); } else if (stuck(s.c)) { clock[1] = 0; bill(s); } else { const g = lacks(s.c).find(z => tray(z) > 0); clock[1] = S.ch > 3 ? 4 : 2; if (g && !keeper(g)) fill(g, 1); } } }
    });
    [0, 1, 2].forEach(i => setTimeout(() => dead() || seat(i), i * (S.ch === 1 && first ? 3200 : 260))); $('store').classList.remove('off'); paint(); if (first) { ui.tip(t(!flat ? 'stTurn' : solo ? 'stSolo' : 'stTip')); setTimeout(() => { if (dead()) return; ui.tip(S.look.pan ? '' : t('panTip')); if (!S.look.pan) setTimeout(() => dead() || ui.tip(''), 5000); }, 5000); } curtain(false); if (!q.some(c => !c.done)) ui.tip(t('rdAll'));
  });
}
// A small picture of daing for the cards
const shotOf = () => { const o = daing(); return photo(o, { w: 1.3, at: [0, 0, 0], az: .2, el: .2 }); };
