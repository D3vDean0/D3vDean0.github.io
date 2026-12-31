// Chapter 1, by the road: morning with Nanay Ising, calling out to people, and the evening talk under the tree.
import { S, ui, t, V, T, W, frame, mood, temp, wait, tween, snd, burst, at, audio, bring, say, people, pick, platform, squash, grow, during, toScreen } from './kit.js';
import { save, script, ready, heart } from '../core/state.js';
import { ROAD_FREE, FREE_BYE, FREE_EVE, FIN1, GOAL, PIECE_COST } from '../data/story.js';
import { ISING, PAIL } from '../world/road.js';
import { beats, line, silent } from './beats.js';
import { arrange } from './morning.js';
import { fishMesh } from '../world/fish.js';
export const TREE = { at: [-2.25, 1.25, .35], az: .1, el: .22, w: 4.4, h: 5.4, up: .03 }, LEAFV = { at: [0, 1.0, .75], az: 0, el: .74, w: 4.3, h: 5, up: -.1 }, STREET = { at: [0, 1.4, -2.4], az: 0, el: .2, w: 5.6, h: 6, up: -.02 };
export function ising() { const p = people.ising || bring('ising'); p.g.position.copy(ISING); p.g.position.y = .12; p.g.rotation.y = .45; return p; }
const day = () => script() || free();
// After the five story days, easy days go on for as long as the player likes
function free() {
  const ids = ['gino', 'joy', 'boyet', 'nita'], n = S.cd; return { fish: 6, rain: n % 5 === 3, open: null, list: ids.map((_, i) => { const id = ids[(i + n) % 4]; return { id, n: i < 2 ? 2 : 1, hello: ROAD_FREE[id][(n + i) % 2], haggle: i % 2 ? ['Discount, my friend?', 'Tawad po, suki?'] : 0, bye: FREE_BYE[(n + i) % 3] }; }) };
}
export const roadList = () => day().list;
export async function roadOpen() {
  const d = day(); W.can.visible = true; mood(d.rain ? 'rain' : 'morning', 0); audio.mood('dawn'); W.rain.visible = !!d.rain; W.cat.g.visible = S.cd > 2; W.cat.home();
  frame({ at: [0, 1.6, -2], az: S.cd === 1 ? 2.75 : .3, el: .16, w: 8, h: 9, up: .02 }, 0); let p;
  if (ui.quiet) { p = ising(); d.open?.forEach(b => silent(b, p)); await wait(300); }
  else if (d.open) for (const b of d.open) { if (b.do === 'ising') { p = ising(); frame(TREE, 1500); await wait(900); p.wave(2); } else { if (b.do === 'cat') frame({ at: [1.6, .9, -.1], az: -.1, el: .24, w: 3.8, h: 4.4 }, 700); await beats(p || W.cat, [b]); if (b.do === 'cat') { await wait(400); frame(TREE, 700); } } }
  else { p = ising(); frame(TREE, 1100); await wait(1000); await line(p, FREE_EVE[S.cd % 2]); }
  audio.mood('day'); frame(LEAFV, 1000); if (S.stock.length !== d.fish || S.stock.some(f => f.gone)) S.stock = Array.from({ length: d.fish }, () => ({ sp: 'tilapia', kg: .4 }));
  W.tub.visible = false; const ms = S.stock.map((f, i) => { const m = temp(fishMesh('tilapia')); m.f = f; f.slot = -1; m.home = V(PAIL.x + ((i % 3) - 1) * .72, PAIL.y + .12 + (i > 2 ? .13 : 0), PAIL.z + (i > 2 ? .3 : -.1)); m.position.copy(m.home); m.rotation.set(-Math.PI / 2, 0, (i * 1.7 % 1) - .5); m.scale.setScalar(.8); return m; });
  await arrange(ms, S.cd > 2 || ui.quiet); if (d.teach && !ui.quiet) { p = ising(); frame(TREE, 900); await line(p, d.teach); } save(); await ui.act(t('open'));
}
// Call out; people on the street turn, and one of them stops
export async function callOut(c) {
  const p = bring(c.id), twin = { joy: 'w1', boyet: 'w2', nita: 'w3' }[c.id] || 'w' + (1 + S.at % 3), others = ['w1', 'w2', 'w3'].filter(id => id !== twin).map(id => bring(id)), all = [p, ...others]; frame(STREET, 900); const dir = S.at % 2 ? 1 : -1;
  all.forEach((q, i) => { q.g.position.set(-dir * (1.5 - i * 1.5), 0, [-3.05, -3.75, -4.35][i]); q.dir = i === 2 ? -dir : dir; q.g.rotation.y = q.dir * Math.PI / 2; });
  let stop = false; const off = during((dt, clock) => { all.forEach((q, i) => { if (stop && i === 0 || q.done) return; q.g.position.x += q.dir * dt * (.55 + i * .1); if (Math.abs(q.g.position.x) > 2.6) { q.dir *= -1; q.g.rotation.y = q.dir * Math.PI / 2; } q.inn.position.y = Math.abs(Math.sin(clock * 5 + i)) * .04; }); });
  if (S.cd === 1 && S.at === 0) ui.tip(t('callTip')); const twice = (S.at + S.cd) % 3 === 2;
  for (let k = twice ? 0 : 1; k < 2; k++) { await ui.act(t('shout')); ui.tip(''); snd('call'); platform.buzz([12, 40, 12]); burst('spark', V(0, 1.5, .2), 8, { wide: 1.5 }); ui.float(t('shout'), innerWidth / 2, innerHeight * .62, 'wide'); await wait(900); const o = others[k % 2]; o.face('happy', 'open'); const v = at(o.g, 2.3), [x, y] = toScreen(v); ui.float(t(['later1', 'later2', 'later3'][(S.at + S.cd + k) % 3]), x, y); if (!k) { await wait(700); ui.tip(t('again3')); } }
  stop = true; p.inn.position.y = 0; tween(p.g.rotation, { y: 0 }, 260); p.face('happy', 'open'); p.jump(.3); snd('pop', 5); burst('heart', at(p.g, 2.1), 4); await wait(250); ui.tip(t('callTap')); await pick([p.g], { r: 130, dy: 1.3 }); ui.tip(''); snd('tap'); p.wave(1);
  others.forEach((q, i) => { q.done = 1; q.walk(V((i ? -1 : 1) * 6, 0, -3.6), 2200).then(() => { q.gone(); delete people[q.id]; }); }); return p;
}
// Dusk: the fish are paid for, then a talk
export async function roadEvening() {
  const d = day(), cost = d.fish * PIECE_COST; mood('gold', 0); audio.mood('day'); W.can.visible = true; const p = ising(); frame(TREE, 0); if (S.cd > 1) W.cat.g.visible = true;
  if (!S.today.cost) { await wait(500); const a = S.wallet; S.wallet -= cost; S.today.cost = cost; save(); snd('coin'); ui.cash(a, S.wallet); ui.float(t('payIsing', { p: cost }), innerWidth / 2, innerHeight * .32, 'wide'); await wait(1300); }
  mood('dusk', 4000); audio.mood('night'); await beats(p, d.eve || [FREE_EVE[(S.cd + 1) % 2]]); if (S.cd === 3) S.suki.ising.mem.nena = 1; heart('ising'); burst('heart', at(p.g, 1.9), 5); snd('heart'); save(); await wait(600);
}
export async function finale1() {
  if (ui.quiet) return;
  mood('dusk', 0); audio.mood('night'); const p = ising(); frame(TREE, 0); await wait(400); snd('win');
  for (const b of FIN1) { if (b.do === 'scale') { W.scale.visible = true; const h = W.scale.position.clone(); W.scale.position.set(-1.35, .98, .9); W.scale.scale.setScalar(.01); snd('whoosh'); await grow(W.scale, .95, 600); burst('spark', at(W.scale, .6), 16, { wide: 1 }); snd('win'); await wait(900); W.scale.keep = h; } else await beats(p, [b]); }
  if (W.scale.keep) W.scale.position.copy(W.scale.keep); W.scale.scale.setScalar(.9);
}
