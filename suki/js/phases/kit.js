// Shared pieces for the day: world reset, tapping things, speaking characters.
import * as T from '../core/three.js';
import { scene, V, toScreen, tween, hop, wait, frame, mood, sunAt, every, grow, squash } from '../core/stage.js';
import { input } from '../core/input.js';
import { ui, $ } from '../core/ui.js';
import { snd, audio } from '../core/audio.js';
import { burst } from '../core/fx.js';
import { S } from '../core/state.js';
import { t } from '../data/text.js';
import { FISH } from '../data/fish.js';
import { platform } from '../core/platform.js';
import { W, BX, SLOTS, SCALE } from '../world/market.js';
import { fishMesh, daing } from '../world/fish.js';
import { person } from '../world/people.js';
import { LEAF } from '../world/road.js';
import { closeSet } from '../world/sets.js';
import { growth } from '../world/grow.js';
import { one } from '../world/goods.js';
import { photo } from '../core/stage.js';
import { LEVELS } from '../data/grow.js';
import { PIC } from '../core/ui.js';
export { T, scene, V, toScreen, tween, hop, wait, frame, mood, sunAt, every, grow, squash, input, ui, $, snd, audio, burst, S, t, FISH, platform, W, BX, SLOTS, fishMesh, person };
export const LIE = -Math.PI / 2;
let temps = [], offs = [];
export const temp = (o, par = scene) => { par.add(o); temps.push(o); return o; };
export const during = fn => { const f = every(fn); offs.push(f); return f; };
export const NAME = { teroy: ['teroyN', '#2f7f8a'], lola: ['lolaN', '#8a5fb0'], tonton: ['tontonN', '#c98a16'], dindo: ['dindoN', '#4c8a4a'], weng: ['wengN', '#1f8a8c'], bebang: ['bebangN', '#d0533f'], ising: ['isingN', '#c0563c'], joy: ['joyN', '#3f78b8'], boyet: ['boyetN', '#b5701c'], nita: ['nitaN', '#b8507a'], gino: ['ginoN', '#3f5f94'], caloy: ['caloyN', '#b0567a'], luz: ['luzN', '#5f8a34'], mama: ['mamaN', '#3f78b8'], jun: ['junN', '#1f8a8c'], gil: ['gilN', '#6a5f78'], mika: ['mikaN', '#c27a12'], kardo: ['kardoN', '#3f6fa5'], fish2: ['kardoN', '#3f6fa5'], bong: ['bongN', '#c9661a'], tess: ['tessN', '#7a5fb0'], cora: ['coraN', '#3f78b8'], paeng: ['paengN', '#4c8a4a'], ador: ['adorN', '#4a6f9a'], newb: ['newbN', '#8a6ab0'], player: ['meN', '#e2604f'], cat: ['catN', '#b87a4b'] };
export const people = {};
// Friends grow up, so the same person can look different in later chapters
const look = id => id === 'tonton' ? S.ch > 7 ? 'ton3' : S.ch > 4 ? 'ton2' : id : id === 'player' ? S.ch > 7 ? 'me8' : S.ch > 6 ? 'me7' : S.ch > 4 ? 'me5' : id : id === 'weng' ? S.ch > 4 || S.look.weng ? 'weng2' : id : id;
export const curtain = on => { $('curtain').classList.toggle('on', on); return wait(on ? 330 : 60); };
export const pic = k => PIC[k] ||= (() => { const o = one(k), u = photo(o, { w: 1.02, at: [0, .24, 0], az: .3, el: .5 }); return u; })();
export function bring(id) { const p = person(look(id)); p.id = id; people[id] = p; temp(p.g); return p; }
export async function say(p, key, v, eye = 'open', mouth = 'smile') { const [n, c] = NAME[p.id]; p.face(eye, mouth); ui.talking = on => p.say(on); ui.voice = () => snd('voice', p.pitch); await ui.say(t(n), t(key, v), c); p.say(false); ui.talking = ui.voice = null; }
export const at = (o, dy = 0) => { const p = new T.Vector3(); o.getWorldPosition(p); p.y += dy; return p; };
export const spot = (o, dy = 0) => toScreen(at(o, dy));
// Wait for a tap on one of these things. Nearest one within reach of a thumb wins.
export function pick(list, { r = 78, guide = 0, dy = 0 } = {}) {
  return new Promise(done => {
    ui.guide(list[guide] && { kind: 'tap', at: () => spot(list[guide], dy) });
    input.set({ down(p) { ui.touch(); let best = null, d = r; for (const o of list) { const [x, y] = spot(o, dy), q = Math.hypot(x - p.x, y - p.y); if (q < d) { d = q; best = o; } } if (best) { input.clear(); ui.guide(null); platform.buzz(8); done(best); } } });
  });
}
// A tool that follows the thumb until check() says the job is done
export function rub(tool, { y, lift = 0, guide, onMove, r = 0 }) {
  return new Promise(done => { let last = null; ui.guide({ kind: 'swipe', at: guide }); const go = p => { ui.touch(); const q = r === 'face' ? null : planeAt(p, y); if (q && tool) { tool.visible = true; tool.position.set(q.x, y + lift, q.z); } const v = last ? Math.hypot(p.x - last.x, p.y - last.y) : 0, dx = last ? p.x - last.x : 0; last = p; if (onMove(p, q, v, dx)) { input.clear(); ui.guide(null); done(); } };
    input.set({ down: p => { last = null; go(p); }, move: go, up: () => { last = null; } }); });
}
import { toPlane } from '../core/stage.js';
export const planeAt = (p, y) => toPlane(p, y);
export const slots = () => S.ch === 1 ? LEAF : SLOTS; // where fish lie: the banana leaf, or the ice
export function sitFish(f, slot) { const m = temp(fishMesh(f.sp, f.tired)); const s = slots()[slot]; m.position.copy(s); m.rotation.set(LIE + (S.ch === 1 ? .16 : .42), 0, 0); m.f = f; Object.defineProperty(f, 'm', { value: m, writable: true, configurable: true }); return m; }
// Put the whole market back to a known state before a phase begins
export function stageReset(title) {
  const road = S.ch === 1 && !title; closeSet();
  input.clear(); ui.clear(); temps.forEach(o => o.removeFromParent()); temps = []; offs.forEach(f => f()); offs = []; for (const k in people) { people[k].off(); delete people[k]; }
  W.bags.visible = W.rain.visible = W.bilao.visible = false; W.stall.visible = W.floor.visible = W.across.visible = W.props.visible = true; W.eight.visible = W.road.visible = false; backView(false); if (road) { W.road.visible = true; W.stall.visible = W.floor.visible = W.across.visible = false; } W.rain.position.x = road ? 0 : BX; W.scale.position.copy(SCALE); W.scale.scale.setScalar(.9); W.cat.home(); W.tub.visible = W.board.visible = W.tabo.visible = false; W.scale.visible = W.can.visible = true; W.ice.visible = W.tray.visible = S.ch < 4 || !!title; W.needle.rotation.z = 0; W.pan.position.y = .96; W.sign.rotation.y = 0;
  W.tags.clear(); for (const k in W.decor) W.decor[k].visible = S.decor.includes(k); sunAt(0, 0); W.cat.happy(false); W.cat.g.rotation.y = .1; W.cat.g.visible = !road || S.cd > 1; if (road) W.scale.visible = false;
}
export function backView(on) { W.crowd.floor = false; for (const k of ['town', 'lots', 'spot']) if (W[k]) W[k].visible = false; W.crowd.gap = 1; W.crowd.z = 0; W.hills.visible = true; W.crowd.busy = S.ch > 2 ? Math.min(10, 4 + LEVELS.filter(x => S.biz.fame >= x).length) : 6; growth(S, on); if (W.road.visible) return; W.across.visible = !on; W.back.visible = W.awn.visible = W.sign.visible = on; W.iceTilt.rotation.x = on ? -.13 : .16; W.tags.visible = !on; }
export { daing };
