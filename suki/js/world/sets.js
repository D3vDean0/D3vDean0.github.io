// The places outside the stall in Chapters 3 to 8. Each one is built when a scene opens and thrown away when it closes.
import * as T from '../core/three.js';
import { glow } from '../core/bag.js';
import { scene } from '../core/stage.js';
import { W, BX, awning, pile } from './market.js';
import { into, put, S, F, ground, crate, VEG, sinigang, table, chair, palm, boat, sea, hills, trike, parol, house, market, cart, lights, fine, deck, bulbsOnly, banderitas, PI, TEAL, CORAL, CREAM, WOOD, WOOD2, BUTTER, RED } from './props.js';
// Where people stand: [x, z, turn, height]. view is the camera, keep lists parts of the market that stay visible.
const { PI: P } = Math;
export const SETS = {
  aisle: { mood: 'day', keep: ['floor', 'across'], view: { at: [0, 1.6, -2.1], az: 0, el: .15, w: 4.7, up: -.02 }, spots: { player: [1.05, -1.9, -.5], tonton: [-1.1, -1.7, .5], weng: [-.3, -1.6, .2], bong: [-1.4, -1.9, .5], tess: [-.75, -2.9, .2], paeng: [.5, -3, 0], ador: [.35, -2.8, -.1], cora: [-.2, -2.4, .1], lola: [-1.1, -1.8, .5], dindo: [-1.15, -2, .5], boyet: [-.4, -2.1, .2] } },
  carinderia: { mood: 'day', view: { at: [.1, 1.6, -.8], az: .06, el: .16, w: 4.7, up: -.02 }, spots: { bebang: [-1.05, -.4, .55], player: [1.25, -.35, -.55], tonton: [.35, -1.2, 0], gino: [-1.7, -1.5, .3], joy: [1.75, -1.5, -.4], nita: [.3, -1.6, 0], bong: [-1.75, -1.35, .4], tess: [.2, -1.3, 0], paeng: [1.75, -1.5, -.4], ador: [.95, -1.7, -.1], cora: [-.45, -1.7, .1] } },
  farm: { mood: 'morning', view: { at: [0, 1.6, .2], az: .05, el: .19, w: 5, up: -.02 }, spots: { luz: [-1.35, 1.3, .5], player: [1.35, 1.3, -.5], weng: [0, .6, 0], mika: [0, .6, 0] } },
  terminal: { mood: 'dusk', view: { at: [-.2, 1.7, -.4], az: 0, el: .12, w: 4.7, up: -.02 }, spots: { dindo: [-1.25, -.5, .3, .1], player: [1.35, .6, -.65], boyet: [.2, -.7, 0] } },
  trike: { mood: 'morning', view: { at: [0, 1.6, -.2], az: 0, el: .13, w: 5.4, up: -.02 }, spots: { dindo: [-1.75, 1.3, .5], player: [1.85, 1.45, -.5], tonton: [.75, .7, -.2], weng: [.2, 1.8, 0] } },
  boats: { mood: 'dawn', keep: ['bags'], view: { at: [0, 1.5, -.6], az: 0, el: .2, w: 5, up: -.02 }, spots: { teroy: [0, -1.35, 0], kardo: [-1.45, -1.5, .3], fish2: [1.55, -1.5, -.3], player: [-1.55, 1.3, 2.5], luz: [1.75, 1.2, -2.6] } },
  notebook: { mood: 'gold', keep: ['bags'], view: { at: [0, 1.55, 2.7], az: 0, el: .2, w: 3.7, up: -.05 }, spots: { teroy: [-.95, 2.2, .6], player: [.95, 2.3, -.6] } },
  resto: { mood: 'sunset', view: { at: [0, 2, -.2], az: .06, el: .1, w: 5.4, up: -.02 }, spots: { player: [.1, 2, 0], mama: [-1.35, 1.95, .15], tonton: [1.5, 2, -.2], lola: [-1.95, 1.3, .3], ising: [2.05, 1.3, -.3] } },
  kitchen: { mood: 'gold', view: { at: [0, 1.6, .1], az: 0, el: .22, w: 4.6, up: -.02 }, spots: { mama: [-.95, -.25, .35, .2], player: [.95, -.2, -.35, .2], tonton: [0, -.9, 0, .2] } },
  dinner: { mood: 'sunset', view: { at: [0, 1.7, -.6], az: 0, el: .16, w: 5, up: -.02 }, spots: { ising: [-1.65, 0, P / 2 - .6, .3], lola: [1.65, 0, -P / 2 + .6, .3], player: [.1, -1.5, 0], mama: [-1.1, -1.6, .2], luz: [1.65, 0, -P / 2 + .6, .3], weng: [-1.65, 0, P / 2 - .6, .3], dindo: [1.65, 0, -P / 2 + .6, .3], teroy: [-1.65, 0, P / 2 - .6, .3], gil: [1.65, 0, -P / 2 + .6, .3], mika: [-1.65, 0, P / 2 - .6, .3], bebang: [-1.65, 0, P / 2 - .6, .3] } },
  oldmarket: { mood: 'rain', rain: 1, view: { at: [.3, 1.95, -.8], az: 0, el: .1, w: 5.6, up: -.02 }, spots: { gil: [1.2, .25, -.4], player: [-.15, .5, .3], mika: [-1.45, .2, .6], lola: [-1.2, -.7, .4], ising: [.3, -.8, 0] } },
  rebuild: { mood: 'day', scale: .62, view: { at: [0, .7, -.2], az: .5, el: .72, w: 8.6, up: -.02 }, spots: { mika: [-1.9, 2.3, .5], player: [-.8, 2.5, .3], tonton: [.2, 2.7, 0] } },
  lightson: { mood: 'night', view: { at: [0, 2.05, -.8], az: 0, el: .1, w: 5.6, up: -.02 }, spots: { caloy: [-1.75, -.4, .15, .35], tonton: [-.55, 1.5, -.7], gil: [-.1, 1.3, -.3], player: [1, 0, -.3], mika: [2.35, 0, -.6], lola: [1.75, 1.5, -.6] } },
  foodhall: { mood: 'gold', view: { at: [0, 1.75, -1], az: 0, el: .15, w: 5.6, up: -.02 }, spots: { bebang: [-1.1, .5, .3], tonton: [.35, .6, -.1], player: [1.6, .5, -.4], gino: [-2.6, -1.8, .4], joy: [-1.8, -1.9, 0], boyet: [2.5, -1.9, -.4], nita: [1.6, -2, 0], caloy: [0, -2.3, 0] } },
  home: { mood: 'sunset', view: { at: [.4, 1.8, -.8], az: .06, el: .12, w: 6, up: -.02 }, spots: { player: [.35, .8, .15], lola: [1.7, .6, -.4], ising: [2.5, .5, -.5], tonton: [-.9, 1, .4] } },
  fiesta: { mood: 'night', view: { at: [0, 2, -1.2], az: 0, el: .1, w: 6, up: -.02 }, spots: { teroy: [-2.2, -1.7, .2, 1.25], lola: [-.45, -1.7, 0, 1.25], player: [.5, -1.7, 0, 1.25], mama: [1.4, -1.7, -.1, 1.25], dindo: [2.25, -1.7, -.2, 1.25], weng: [-1.35, -1.7, .1, 1.25], ising: [-2.4, .15, .5], gil: [-1.5, .1, .4], luz: [-.6, .15, .2], tonton: [.45, .15, -.2], mika: [1.4, .1, -.4], bebang: [2.35, .15, -.5] } },
  gate: { mood: 'morning', keep: ['road'], view: { at: [-2.35, 1.75, .3], az: P - .32, el: .16, w: 4.8, up: -.02 }, spots: { player: [-3.2, .95, P - .55], newb: [-1.4, .35, P + .55], tonton: [-3.9, -.2, P - .3] } },
  signshop: { mood: 'day', view: { at: [0, 2.05, 0], az: 0, el: .06, w: 3.9, up: -.02 }, spots: { player: [1.05, .55, -.4], tonton: [-1.1, .6, .4] } },
};
let cur = null;
export const inSet = () => cur?.name;
export function openSet(name) {
  closeSet(); const s = SETS[name], g = into(new T.Group()); for (const k of ['stall', 'floor', 'across', 'back', 'props', 'bags', 'road', 'eight']) W[k].visible = !!s.keep?.includes(k); W.bags.position.x = 0; W.cat.g.visible = false; W.rain.visible = !!s.rain; W.rain.position.x = 0; BUILD[name]?.(); scene.add(g); cur = { name, g, s }; return s;
}
export function closeSet() { if (!cur) return; cur.g.removeFromParent(); cur.g.traverse(o => { o.geometry?.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } }); cur = null; W.bags.position.x = BX; }
export const setGroup = () => cur?.g;
const far = () => new T.MeshBasicMaterial({ vertexColors: true, fog: false });
const BUILD = {
  carinderia() {
    put(b => { ground(b, '#e9c7a6', '#f2d8ba'); b.box(9, 4, .2, .05, '#ffe3cf', [0, 2, -3]); b.box(9, 1, .26, .05, CORAL, [0, .5, -2.98]); b.box(3, .9, .9, .06, '#f2a65c', [-2.2, .45, -2.2]); b.box(3.1, .1, 1, .04, WOOD, [-2.2, .93, -2.2]); for (let i = 0; i < 3; i++) { b.lathe([[0, 0], [.28, 0], [.34, .3], [.36, .3]], '#c3cdd2', [-3.1 + i * .9, .98, -2.2]); b.dome(.33, 1.4, '#dfe7ea', [-3.1 + i * .9, 1.24, -2.2]); } for (const [x, z] of [[.2, .1], [3, -.9], [-3, .5]]) { table(b, x, z, BUTTER, .8); } chair(b, 3.05, -1.9, 0, TEAL); chair(b, 4.1, -.9, -PI / 2, TEAL); chair(b, -3, -.55, 0, TEAL); chair(b, -4, .5, PI / 2, TEAL); for (const x of [.2]) { b.box(.55, .02, .7, .01, '#fffdf4', [x, .91, .15], [0, .2, 0]); for (let i = 0; i < 4; i++) b.box(.36, .01, .04, .004, CORAL, [x, .925, -.05 + i * .13], [0, .2, 0]); } b.box(2.6, 1.4, .08, .05, '#3f6f5f', [1.35, 2.5, -2.86]); b.box(2.75, .08, .12, .03, WOOD, [1.35, 3.2, -2.86]); b.box(2.75, .08, .12, .03, WOOD, [1.35, 1.8, -2.86]); });
    S(2.4, .4, 'MENU NGAYON', '#fff6e6', null, 80, [1.35, 2.92, -2.8]);
    S(2.3, .34, 'isda + gulay + kanin', '#ffe08a', null, 70, [1.35, 2.5, -2.8]);
    S(2.3, .34, '? ? ?', '#fff6e6', null, 80, [1.35, 2.13, -2.8]);
    sinigang(-.2, .9, .42, .55);
  },
  farm() {
    put(b => { b.box(40, .2, 26, .02, '#a9d07a', [0, -.12, -6]); for (let r = 0; r < 6; r++) { b.box(18, .22, .75, .1, '#a8744c', [0, 0, .4 - r * 1.5]); for (let i = 0; i < 17; i++) { const x = -7.6 + i * .95 + (r % 2) * .3, z = .4 - r * 1.5, k = r % 3; if (k === 0) for (let q = 0; q < 6; q++) b.ball(.17, q % 2 ? '#66b85c' : '#8ad06f', [x + Math.cos(q) * .16, .25 + (q === 5 ? .1 : 0), z + Math.sin(q) * .16], [1, .8, 1], undefined, 7); else if (k === 1) { b.pipe([[x, .1, z], [x, .8, z]], .03, WOOD2, 2); for (let q = 0; q < 5; q++) b.ball(.14, '#5fa850', [x + Math.cos(q * 2) * .16, .35 + q * .12, z + Math.sin(q * 2) * .12], undefined, undefined, 7); for (let q = 0; q < 3; q++) b.ball(.08, RED, [x + Math.cos(q * 2.2) * .2, .35 + q * .15, z + .15], undefined, undefined, 7); } else { for (let q = 0; q < 4; q++) b.ball(.16, '#5fa850', [x + Math.cos(q * 1.6) * .18, .35, z + Math.sin(q * 1.6) * .15], [1, .6, 1], undefined, 7); b.pill(.06, .16, '#7a4aa8', [x + .1, .22, z + .22]); } } }
      hills(b, -17, ['#8cc67c', '#a4d690', '#7fbb74', '#9acf86'], -.6); hills(b, -27, ['#9fcfc0', '#b3dccb', '#92c5b8', '#a9d6c4'], 1.6); b.at([-4.8, 0, -9], null, null, () => { b.box(2.4, 1.3, 1.8, .05, '#e0b47c', [0, 1, 0]); b.cone(2.2, 1.5, 4, '#b98a4e', [0, 2.3, 0], [0, PI / 4, 0]); b.box(.6, .9, .1, .03, WOOD2, [0, .8, .92]); }); });
  },
  terminal() {
    put(b => { ground(b); b.box(34, .1, 3, .02, '#a79bb0', [0, 0, -4]); for (let i = -5; i < 6; i++) b.box(1, .02, .14, .01, CREAM, [i * 2.2, .06, -4]); house(b, -5, -7, '#ffd9b8', CORAL); house(b, 4.8, -7, '#cfe6d8', TEAL); hills(b, -16, ['#8a86b8', '#9a92c0', '#7f7bb0', '#948cbc']); b.box(1.9, .5, .75, .05, '#5a4a55', [-1.3, .95, .4]); for (const x of [-2.1, -.5]) b.tube(.04, .04, .8, '#4a3a48', [x, .4, .4]); b.box(1.75, .06, .62, .02, '#ff8a3c', [-1.3, 1.2, .4]); for (let i = 0; i < 9; i++) b.box(.03, .03, .7, .01, '#3a3038', [-2.1 + i * .2, 1.26, .4]); });
    F('galunggong', -1.75, 1.36, .4, .55, [-PI / 2, 0, .2]);
    F('galunggong', -.95, 1.36, .4, .55, [-PI / 2, 0, -.1]);
    for (const x of [-2.35, -.35]) put(b => b.pipe([[0, 0, 0], [.1, .25, 0], [-.06, .5, 0], [.05, .75, 0]], .03, '#d9cfe0', 10), [x, 1.55, .2], [0, 0, 0], 1, glow);
  },
  trike() {
    put(b => { ground(b); b.box(34, .1, 3.4, .02, '#a79bb0', [0, 0, -3.8]); house(b, -5.4, -7, '#ffe0c2', TEAL); house(b, 0, -7.4, '#fbe3d6', CORAL); house(b, 5.4, -7, '#d8ead0', '#f2a65c'); hills(b, -16); banderitas(b, -7, 7, 4.6, -4.6, 24); palm(b, -3, -5.8, 4); });
  },
  boats() {
    put(b => { boat(b, -1.2, -.15, -4.3, .12, CORAL, 1.5); for (const [x, y, c] of [[-1.75, 1.0, '#e2ab75'], [0, 1.0, WOOD], [1.55, 1.0, '#e2ab75']]) { crate(b, x, y, .1, c, 1.25, .95); b.box(1.15, .16, .85, .02, '#dff3f9', [x, y + .22, .1]); } });
    for (let i = 0; i < 4; i++) { F('bangus', -1.75, 1.36 + (i % 2) * .08, -.25 + i * .22, .7); F('galunggong', 1.55, 1.36 + (i % 2) * .05, -.25 + i * .22, .75); F('tilapia', 0, 1.38 + (i % 2) * .06, -.25 + i * .22, .75); }
    S(.9, .36, '✓', '#fff', '#4c8a4a', 130, [0, 1.3, .62]);
  },
  notebook() {
    put(b => { b.box(1.5, .06, 1.02, .03, '#8a4a3c', [0, 0, 0]); for (const s of [-1, 1]) b.box(.7, .06, .94, .02, '#fff4d8', [s * .355, .045, 0], [0, 0, s * .03]); b.box(.03, .09, .98, .01, '#d8c49a', [0, .05, 0]); for (let i = 0; i < 6; i++) b.box(.5, .01, .02, .003, '#c0a98a', [.36, .095, -.3 + i * .12]); }, [0, 1.35, 3.35], [.95, 0, 0], 1.15);
    const n = S(.66, .3, 'Nena', '#1f7f80', null, 120, [-.42, 1.45, 3.45]);
    n.rotation.set(-.62, 0, 0);
    n.rotation.order = 'YXZ';
    const n2 = S(.66, .2, 'pahina 1', '#a08a78', null, 110, [-.42, 1.24, 3.62]);
    n2.rotation.x = -.62;
  },
  resto() {
    put(b => { b.box(34, .2, 7, .02, '#f3dcb0', [0, -.12, 2]); sea(b, -1.2, '#7f86c4', '#ffd9b0'); hills(b, -30, ['#8a78b4', '#9a86bc', '#7f70ac', '#9080b8']); b.at([0, .12, -.6], null, null, () => { deck(b, 6.6, 3.6, 0); for (const x of [-2.9, 2.9]) for (const z of [-1.5, 1.5]) b.tube(.08, .09, 3, '#8a5a3c', [x, 1.5, z]); b.box(6.2, 2.4, .12, .04, '#ffe6bd', [0, 1.3, -1.5]); for (let i = 0; i < 4; i++) { b.box(1.05, 1.5, .06, .02, '#fff3cf', [-2.2 + i * 1.46, 1.4, -1.4]); for (let k = 1; k < 4; k++) { b.box(.03, 1.5, .04, .005, '#a4704a', [-2.72 + i * 1.46 + k * .26, 1.4, -1.35]); b.box(1.05, .03, .04, .005, '#a4704a', [-2.2 + i * 1.46, .65 + k * .37, -1.35]); } }
      for (const s of [-1, 1]) b.shape([[0, 0], [3.9, -1.5], [3.9, -1.75], [0, -.25]], 4.4, '#c98a4e', [0, 4.55, -2.2], undefined, [s, 1, 1]); for (let r = 0; r < 5; r++) for (const s of [-1, 1]) b.box(.74, .08, 4.5, .03, r % 2 ? '#d99a5c' : '#b9783f', [s * (.5 + r * .74), 4.42 - r * .285, 0], [0, 0, -s * .37]); b.box(2.6, .62, .12, .1, '#8a4a3c', [0, 2.88, 1.72]); b.box(2.44, .48, .14, .08, '#fff0cc', [0, 2.88, 1.73]); b.ball(.16, TEAL, [0, 2.88, 1.82], [1.6, .8, .2]); b.cone(.12, .2, 3, TEAL, [-.32, 2.88, 1.82], [0, 0, -PI / 2], [1, 1, .3]); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.pipe([[s * .6, 2.8 + i * .06, 1.83], [s * .8, 2.88 + i * .02, 1.83], [s * 1.02, 2.84 + i * .05, 1.83]], .015, '#c98a16', 6); table(b, -1.6, .1, '#fff', .5, .82); chair(b, -2.3, .1, PI / 2, '#8a5a3c'); chair(b, -.9, .1, -PI / 2, '#8a5a3c'); }); palm(b, 3.9, -1.6, 4.4); palm(b, -5, -1.2, 3.7); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) b.ball(.13, '#e8d4b4', [s * (.75 + i * .08), 0, 1.4 + i * .5], [1.2, .5, 1], undefined, 8); });
    put(b => { for (const x of [-2.4, -1.2, 1.2, 2.4]) parol(b, x, 2.6, 1.3, .7); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) b.ball(.09, '#ffe9a0', [s * (.95 + i * .1), .16, 1.4 + i * .5]); b.tube(.035, .035, .2, '#fff', [-1.6, 1.1, -.5]); b.ball(.05, '#ffd05a', [-1.6, 1.26, -.5], [.8, 1.4, .8]); }, [0, 0, 0], [0, 0, 0], 1, glow);
    put(b => b.ball(1.5, '#fff0b0', [0, 0, 0], [1, 1, .1], undefined, 30), [-3.4, 1.2, -26], [0, 0, 0], 1, far());
  },
  kitchen() {
    put(b => { b.box(20, .2, 12, .02, '#e9c7a6', [0, -.1, 0]); b.box(12, 4.4, .2, .05, '#fff0d6', [0, 2.2, -2.4]); for (let i = 0; i < 20; i++) for (let j = 0; j < 3; j++) b.box(.46, .32, .06, .03, (i + j) % 2 ? '#8ed2cb' : '#cfeae4', [-4.8 + i * .5, 1.2 + j * .36, -2.28]); b.box(9, .9, .9, .05, TEAL, [0, .45, -1.9]); b.box(9.1, .1, 1, .03, CREAM, [0, .95, -1.9]); b.box(4, .09, .45, .03, WOOD, [-2, 2.75, -2.1]); for (let i = 0; i < 7; i++) b.tube(.12, .12, .3, [CORAL, BUTTER, '#7cc6b8', '#fff'][i % 4], [-3.6 + i * .5, 2.95, -2.1]); b.tube(.45, .42, .42, '#b9c4c8', [-1.7, 1.24, -1.85]); b.box(4.9, .16, 1.5, .06, WOOD, [0, .92, .9]); b.box(4.7, .84, 1.3, .05, '#a4623f', [0, .43, .9]); for (let i = 0; i < 6; i++) b.box(.66, .6, .05, .03, '#b87a4b', [-1.95 + i * .78, .45, 1.57]); for (const x of [2.1, 2.9, 3.7]) { b.tube(.01, .01, .3, '#6b4a55', [x, 2.65, -2.1]); b.tube(.22, .2, .06, '#5a4a55', [x, 2.4, -2.15], [PI / 2, 0, 0]); } b.box(2.4, .05, .06, .02, WOOD2, [2.9, 2.8, -2.1]); });
  },
  dinner() {
    put(b => { deck(b, 16, 7, .6); sea(b, -2.9, '#7f86c4', '#ffd9b0'); hills(b, -30, ['#8a78b4', '#9a86bc', '#7f70ac', '#9080b8']); b.box(16, .1, .12, .04, CREAM, [0, 1.05, -2.7]); for (let i = 0; i < 20; i++) b.tube(.035, .035, 1, CREAM, [-7.6 + i * .8, .5, -2.7]); for (const x of [-3.6, 3.6]) b.tube(.08, .1, 3.9, '#8a5a3c', [x, 1.95, -2.4]); b.tube(1.15, 1.15, .06, '#fffaf0', [0, .86, 0], undefined, undefined, 34); b.tube(1.15, 1.24, .42, '#fff3df', [0, .64, 0], undefined, undefined, 34); b.tube(.12, .3, .8, WOOD2, [0, .4, 0]); chair(b, -1.75, -.1, PI / 2 - .2, '#a4623f'); chair(b, 1.75, -.1, -PI / 2 + .2, '#a4623f'); fine(b, -.65, .91, .1); fine(b, .65, .91, .1); for (const x of [-.65, .65]) for (const s of [-1, 1]) b.box(.03, .015, .34, .005, '#e2b34a', [x + s * .38, .9, .12]); b.tube(.1, .08, .2, '#bfe9f4', [-.6, 1, -.5]); for (let i = 0; i < 7; i++) b.ball(.09, i % 2 ? '#fff' : '#fff0b0', [-.6 + Math.cos(i) * .12, 1.22 + i % 2 * .08, -.5 + Math.sin(i) * .12], undefined, undefined, 8); });
    put(b => { b.tube(.04, .04, .3, '#fff', [.3, 1.05, -.35]); b.ball(.055, '#ffd05a', [.3, 1.27, -.35], [.8, 1.5, .8]); for (const x of [-2.4, 0, 2.4]) parol(b, x, 3.1, -2.2, .8); bulbsOnly(b, -3.6, 3.6, 3.95, -2.4, 14); }, [0, 0, 0], [0, 0, 0], 1, glow);
    put(b => b.ball(2, '#fff0b0', [0, 0, 0], [1, 1, .1], undefined, 30), [2.6, 1.4, -26], [0, 0, 0], 1, far());
  },
  oldmarket() {
    put((b) => { ground(b, '#d5c5ae', '#dfd1bc', 2); b.box(34, .2, 10, .02, '#cbb79e', [0, -.12, -6]); market(b, 0, { old: 1 }); hills(b, -14, ['#b3c4a8', '#c0cfb3', '#a9bba0', '#bac9ae'], 0); }, [0, 0, -3]);
    S(4.1, .5, 'PALENGKE NG STA. MARILAG', '#8a7a70', null, 76, [0, 1.3 + 3, -2.6]);
    put(b => { b.box(2.1, 1.5, .08, .06, '#3f6fa5'); b.box(1.95, 1.35, .1, .05, '#5b8fd6'); for (const x of [-.8, .8]) b.tube(.05, .05, 2, WOOD2, [x, -1.1, -.06]); }, [2.6, 1.95, -.7], [0, -.2, 0]);
    S(1, 1, 'P', '#fff', null, 150, [2.6, 2.12, -.6], -.2);
    S(1.8, .32, 'PARKING LOT?', '#fff', null, 92, [2.61, 1.5, -.6], -.2);
  },
  rebuild() {
    put(b => { ground(b, '#e9d0ae', '#f0dabb', 2); for (const [x, z] of [[-6, -5], [-6.4, 1], [-1, -6], [4, -6.4], [6.5, -1], [6, 4], [-5.4, 5]]) { b.ball(.8, '#93cd7c', [x, .3, z], [1.2, .8, 1], undefined, 9); b.ball(.6, '#7fbf5e', [x + .8, .2, z + .3], [1.1, .8, 1], undefined, 9); } b.box(8.6, .12, 6.6, .06, '#e6c3a0', [0, .04, 0]); for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) b.box(1, .02, 1, .01, '#eed0b0', [-3.5 + i, .11, -2.5 + j]); b.box(8.6, 1.5, .2, .05, '#ffe0c2', [0, .8, -3.3]); b.box(8.7, .16, .32, .04, CORAL, [0, 1.6, -3.3]); b.box(.2, 1.5, 6.6, .05, '#ffe8c8', [-4.3, .8, 0]); b.box(.32, .16, 6.7, .04, CORAL, [-4.3, 1.6, 0]);
      for (const [x, z] of [[-2.9, -2.2], [-.6, -2.2], [1.7, -2.2], [-2.9, .1], [-.6, .1], [1.7, .1]]) { b.box(2, .03, 1.5, .01, '#dcb48e', [x, .11, z]); for (const [i, j] of [[-1, -.75], [1, -.75], [-1, .75], [1, .75]]) b.tube(.05, .05, .35, BUTTER, [x + i, .28, z + j]); }
      b.box(2, .5, .1, .03, '#ffe0c2', [3.2, .35, 2.95]); for (let i = 0; i < 9; i++) b.box(.36, .16, .2, .02, i % 2 ? '#d9785c' : '#c9674c', [2.4 + (i % 4) * .4 + (i > 3 ? .2 : 0) + (i > 7 ? -.4 : 0), .18 + (i / 4 | 0) * .17, 2.4]); for (const x of [3.1, 4.1]) for (const z of [-3, -2.2]) b.tube(.04, .04, 2.4, WOOD2, [x, 1.2, z]); for (const y of [.9, 1.9]) b.box(1.3, .07, 1, .02, WOOD, [3.6, y, -2.6]); b.tube(.15, .13, .25, '#8ed2cb', [3.4, 2.06, -2.5]); });
  },
  lightson() {
    put(b => { ground(b, '#d9b9a4', '#e6c9b0', 2); b.box(34, .2, 10, .02, '#cba892', [0, -.12, -6]); market(b, 1); hills(b, -14, ['#5a5a94', '#6a669e', '#50508a', '#605e98'], 0); }, [0, 0, -3]);
    S(4.1, .5, 'PALENGKE NG STA. MARILAG', '#1f7f80', null, 76, [0, 4.3, -2.6]);
    lights(-7, 7, 5.6, -1.6, 24);
    put(b => { for (let i = 0; i < 26; i++) b.ball(.05, '#fff0b5', [-2.4 + (i % 13) * .4, i < 13 ? 4.9 : 3.7, -2.6], undefined, undefined, 6); parol(b, -1.95, 3.4, -2.45, 1); parol(b, 1.95, 3.4, -2.45, 1); for (let i = 0; i < 26; i++) b.ball(.045 + i % 3 * .02, '#fff', [(i * 5.7 % 26) - 13, 5 + (i * 3.1 % 6), -16], undefined, undefined, 5); }, [0, 0, 0], [0, 0, 0], 1, glow);
    put(b => cart(b), [-1.75, 0, .4], [0, .15, 0]);
    S(1.3, .3, 'FISHBALL', '#fff', null, 100, [-1.66, .87, .93], .15);
  },
  foodhall() {
    put(b => { ground(b, '#e9c7a6', '#f2d8ba', 0, 16); const sh = (x, a, w) => b.at([x, 0, -3.6], null, null, () => { b.box(3.3, 3.8, .2, .05, w, [0, 1.9, -.9]); b.box(3.2, .95, 1, .06, a, [0, .47, .1]); b.box(3.3, .1, 1.15, .04, WOOD, [0, 1, .1]); awning(b, 3.4, 3, -.6, 1.4, a, CREAM, .4); for (const q of [-1.6, 1.6]) b.tube(.05, .05, 2.6, WOOD2, [q, 1.3, .7]); }); sh(-3.5, CORAL, '#ffe3cf'); sh(0, '#76b96f', '#fbe9c9'); sh(3.5, '#5b8fd6', '#ffe8c8'); for (let i = 0; i < 3; i++) { b.tube(.33, .3, .3, '#b9c4c8', [-4.4 + i * .9, 1.2, -3.4]); b.ball(.28, ['#f2a03c', '#8ad06f', '#fff6e0'][i], [-4.4 + i * .9, 1.32, -3.4], [1, .4, 1]); } for (let i = 0; i < 3; i++) pile(b, -.9 + i * .9, 1.12, -3.35, .3, .25, .13, [[RED], ['#ffc93c'], ['#8a5fb0']][i], 10); for (let i = 0; i < 4; i++) { b.tube(.13, .1, .35, ['#ff8fa8', '#a672c4', '#fff', '#ffd45e'][i], [2.6 + i * .55, 1.23, -3.3]); b.ball(.13, '#fff', [2.6 + i * .55, 1.43, -3.3], undefined, undefined, 8); } banderitas(b, -7, 7, 5, -2.2, 26); for (const [x, z] of [[-2.7, -.6], [2.5, -.7]]) { table(b, x, z, BUTTER, .9); } fine(b, -2.95, .92, -.5); fine(b, 2.3, .92, -.6); });
    sinigang(-2.5, .9, -.75, .55);
    sinigang(2.75, .9, -.85, .55);
    lights(-7, 7, 4.8, -1.4, 20);
    for (const [t, x, c] of [['KAY BEBANG', -3.5, '#c24a3c'], ['SARIWA', 0, '#4c8a4a'], ['HALO-HALO', 3.5, '#3f6fa5']]) S(2, .44, t, c, '#fff8ea', 92, [x, 3.35, -4]);
  },
  home() {
    put(b => { b.box(34, .2, 9, .02, '#b9d98a', [0, -.12, .5]); b.box(34, .16, 2, .02, '#f3dcb0', [0, -.14, -4.6]); sea(b, -5.4, '#7f9ed0', '#ffe3c0'); hills(b, -32, ['#8a78b4', '#9a86bc', '#7f70ac', '#9080b8']); b.at([-1.1, 0, -2], null, null, () => { b.box(5, 2.3, 2.4, .08, '#fff3df', [0, 1.35, 0]); b.box(5.1, .3, 2.5, .06, '#c99a6a', [0, .15, 0]); for (const s of [-1, 1]) b.box(3.25, .16, 3.4, .06, CORAL, [s * 1.45, 3.1, .1], [0, 0, -s * .42]); b.shape([[-2.4, 0], [2.4, 0], [0, 1.1]], 2.2, '#fff3df', [0, 2.45, -1.1]); b.box(.95, 1.75, .1, .05, TEAL, [0, 1.15, 1.22]); b.ball(.05, BUTTER, [.32, 1.15, 1.3]); for (const x of [-1.6, 1.6]) { b.box(1.05, 1, .1, .04, '#ffe9a8', [x, 1.55, 1.2]); b.box(1.1, .06, .14, .02, WOOD2, [x, 1.55, 1.22]); b.box(.06, 1, .14, .02, WOOD2, [x, 1.55, 1.22]); b.box(1.2, .2, .3, .04, WOOD, [x, .95, 1.32]); for (let i = 0; i < 6; i++) b.ball(.1, ['#ff8fa8', BUTTER, '#fff'][i % 3], [x - .45 + i * .18, 1.1, 1.38], undefined, undefined, 7); } }); palm(b, 3.2, -4, 4.6); palm(b, -5.4, -3.4, 4); for (let i = 0; i < 12; i++) { b.box(.14, .6, .06, .03, '#fff', [-5 + i * .32, .3, 1.35]); } b.box(4, .07, .05, .02, '#fff', [-3.2, .4, 1.32]); for (let i = 0; i < 9; i++) b.ball(.24, i % 2 ? '#7fbf5e' : '#93cd7c', [-5 + i * .4, .15, 1.65], undefined, undefined, 9); for (let i = 0; i < 9; i++) b.ball(.08, i % 2 ? '#ff6f6f' : '#ffcf5e', [-5 + i * .4, .4, 1.78], undefined, undefined, 7); b.box(1.9, .1, .6, .04, WOOD, [2.75, .55, -.5]); b.box(1.9, .5, .08, .04, WOOD, [2.75, .95, -.78]); for (const x of [2, 3.5]) b.box(.1, .55, .5, .03, WOOD2, [x, .27, -.5]); });
    put(b => b.ball(1.7, '#fff0b0', [0, 0, 0], [1, 1, .1], undefined, 30), [5.4, 2, -26], [0, 0, 0], 1, far());
  },
  fiesta() {
    put(b => { ground(b, '#d9b9a4', '#e6c9b0', 2); b.box(34, .2, 10, .02, '#cba892', [0, -.12, -6]); market(b, 1); hills(b, -14, ['#5a5a94', '#6a669e', '#50508a', '#605e98'], 0); }, [0, 0, -4.4]);
    S(4.1, .5, 'PALENGKE NG STA. MARILAG', '#1f7f80', null, 76, [0, 4.3, -4]);
    put(b => { b.box(7.4, 1.16, 1.8, .06, '#a4623f', [0, .58, -1.8]); b.box(7.6, .1, 1.9, .03, WOOD, [0, 1.2, -1.8]); banderitas(b, -7, 7, 5.5, -2.6, 28); });
    lights(-7, 7, 5.9, -2, 24);
    put(b => { parol(b, -3, 3.6, -3, 1.4); parol(b, 3, 3.6, -3, 1.4, '#ff8fa8', BUTTER); for (let i = 0; i < 26; i++) b.ball(.045 + i % 3 * .02, '#fff', [(i * 5.7 % 26) - 13, 5 + (i * 3.1 % 6), -16], undefined, undefined, 5); }, [0, 0, 0], [0, 0, 0], 1, glow);
  },
  signshop() { put(b => { ground(b); hills(b, -16); banderitas(b, -7, 7, 4.4, -3, 22); house(b, -4, -7, '#ffe0c2', TEAL); house(b, 4.4, -7, '#d8ead0', CORAL); b.box(3.6, 1.24, .1, .1, CORAL, [0, 2.75, -.3]); b.box(3.4, 1.02, .14, .08, CREAM, [0, 2.75, -.3]); for (const x of [-1.5, 1.5]) b.box(.09, 2.3, .09, .02, WOOD2, [x, 1.15, -.38]); }); },
};
