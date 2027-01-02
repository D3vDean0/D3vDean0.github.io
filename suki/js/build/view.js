// What the palengke you build looks like: the land, the stalls, everything you can place, and the pictures on the cards.
import * as T from '../core/three.js';
import { bake, clay, wet, glow, sign } from '../core/bag.js';
import { scene, photo, quality, haze, cam, every } from '../core/stage.js';
import { fishMesh } from '../world/fish.js';
import { island } from './island.js';
import { build as buildResto } from './resto3d.js';
import * as hall from './hall3d.js';
import * as GL from './gloss3d.js';
import * as M3 from './mall3d.js';
import * as SY from './style.js';
export const outline = GL.outline;
export const { traffic, PARKING, PARK, extra, cake } = hall;
// The hall and the mall answer to the same calls
let mall = null, out = 0, level3 = 1; export const isMall = () => !!mall, isOut = () => !!out, look = p => mall ? M3.look(p) : hall.look(p);
export function outside(on) { out = on ? 1 : 0; mall ? M3.view(on ? 0 : level3) : hall.outside(on); }
// The floor of the mall the player is on: 1, 2, 3 or 'P'
export function storey(f) { level3 = f; if (!mall) return; const d = M3.view(f); if (f === 'P') { if (!d.parent) root.add(d); d.visible = true; } else if (mall.deep) mall.deep.visible = false; }
let fest = null, fk = '', worn = SY.on({});
// The chosen floor, walls, signs and decor. Gives back 1 when the counters need new signs
export function dress(P) { const w = SY.on(P), was = worn; worn = w; hall.dress(w); GL.wearFloor(w.floor === SY.first('floor') ? null : SY.STYLE.floor.o[w.floor]); if (w.sign !== was.sign) for (const k in pics) delete pics[k]; if (ground?.hall && !mall && w.wall !== was.wall) { const o = ground.hall; o.removeFromParent(); o.traverse(m => m.isMesh && m.geometry.dispose()); ground.add(ground.hall = hall.hall(ground.size, GATE * 2)); } return w.sign !== was.sign; }
export function festive(kind, bday) { const k = (kind || '') + (bday ? '+' : '') + K.level() + (indoor ? 1 : 0) + worn.decor; if (k === fk) return; fk = k; if (fest) { fest.removeFromParent(); fest.traverse(o => o.isMesh && o.geometry.dispose()); fest = null; } if (indoor && (kind || bday || worn.decor !== 'none')) { fest = hall.festoon(kind, bday, ground.size, GATE * 2); root.add(fest); } }
export const partyless = on => { if (fest) fest.visible = !on; if (ground?.sh) ground.sh.visible = !on; }; // flags and balloons step aside while people talk
import * as K from '../toy/kit.js';
export { drift, graze, clear, SPOT, height, aside } from './island.js';
import { cat } from '../world/people.js';
import { ONE } from '../world/goods.js';
import { LAND, ITEMS, GATE } from './data.js';
import { mid, dims, def } from './sim.js';
const PI = Math.PI, TEAL = '#2f9a98', CORAL = '#f27d6b', CREAM = '#fff3df', WOOD = '#d79a63', WOOD2 = '#b87a4b', BUTTER = '#ffcf5e';
export const root = new T.Group(); root.visible = false; scene.add(root);
const geo = {}; // each kind is made once, copies share the shape
const grilled = wet.clone(); grilled.color.set('#e0913f');
const fish = (b, f, x, y, z, s, r) => { const m = fishMesh(f); b.add(m.geometry.clone(), null, [x, y, z], r, [s, s, s]); };
const MAKE = {
  tub: () => [bake(b => { b.lathe([[0, 0], [.4, 0], [.5, .4], [.44, .4], [.38, .1], [0, .1]], '#4a90e2', [0, 0, 0]); b.lathe([[0, 0], [.42, 0]], '#bff1f3', [0, .3, 0]); }), bake(b => fish(b, 'tilapia', 0, .4, 0, .6, [-PI / 2 + .2, 0, PI / 2]), wet)],
  desk: () => [bake(b => { b.box(3.7, .16, .95, .06, WOOD, [0, .7, 0]); b.box(3.5, .66, .7, .08, '#4a90e2', [0, .33, .05]); b.box(.5, .1, .5, .04, CREAM, [1.3, .83, 0]); b.tube(.06, .06, .3, '#8a9aa5', [1.3, 1, 0]); b.lathe([[0, 0], [.3, .02], [.36, .1], [.32, .1], [0, .06]], '#e8edf0', [1.3, 1.13, 0]); for (const x of [-1.95, 1.95]) b.tube(.07, .07, 3.1, WOOD2, [x, 1.55, .3]); for (let i = 0; i < 9; i++) b.box(.47, .5, .12, .05, i % 2 ? CREAM : '#4a90e2', [-1.88 + i * .47, 3.02, .32]); })],
  deskB: () => MAKE.deskH('bilao', '#d9a468'), deskS: () => MAKE.deskH('sea', '#d9a468'), deskH_rekado: () => MAKE.deskH('rekado', '#e9a58c'), deskH_karinderya: () => MAKE.deskH('karinderya', '#f0a090'), deskH_gulay: () => MAKE.deskH('gulay', '#93c98a'), deskH_prutas: () => MAKE.deskH('prutas', '#f3c25e'),
  deskH: (kind = 'isda', teal = '#6fbfb2') => [bake(b => { b.box(9, .14, 1.15, .05, '#fbefe0', [0, .71, 0]); b.box(8.8, .64, .9, .05, teal, [0, .32, .05]); for (let i = 0; i < 21; i++) b.box(.38, .5, .07, .025, teal, [-4.2 + i * .42, .33, -.42]); b.box(9, .1, .08, .03, WOOD2, [0, .6, -.5]);
    if (!['rekado', 'karinderya', 'sea'].includes(kind)) b.at([1.2, .78, .1], null, null, () => { b.lathe([[.3, 0], [.28, .1], [0, .1]], WOOD2, [0, 0, 0]); b.tube(.045, .05, 1.62, '#9aa5ae', [0, .85, .12]); b.box(.09, .09, .34, .03, '#9aa5ae', [0, 1.64, 0]); b.tube(.33, .33, .13, '#f58a74', [0, 1.3, -.1], [PI / 2, 0, 0]); b.tube(.275, .275, .02, '#fffaf0', [0, 1.3, -.175], [PI / 2, 0, 0]); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; b.box(.022, i % 3 ? .04 : .07, .012, .004, '#5a4048', [Math.sin(a) * .23, 1.3 + Math.cos(a) * .23, -.188], [0, 0, -a]); } b.box(.03, .22, .014, .005, '#d9483b', [-.05, 1.37, -.192], [0, 0, .6]); b.ball(.035, '#5a4048', [0, 1.3, -.19]); for (const x of [-1, 1]) b.pipe([[0, .98, -.1], [x * .2, .74, -.1], [x * .34, .46, -.1]], .011, '#9aa5ae', 6); b.lathe([[0, .34], [.27, .36], [.41, .47], [.395, .485], [.25, .39], [0, .375]], '#e3eaee', [0, 0, -.1]); });
    if (kind === 'rekado') { b.at([1.35, .78, .05], null, null, () => { b.lathe([[0, 0], [.3, 0], [.34, .12], [.34, .5], [.2, .66], [.2, .74], [0, .74]], '#e8f3f1', [0, 0, 0]); b.tube(.23, .23, .1, '#f58a74', [0, .8, 0]); }); b.at([1.95, .78, .12], null, null, () => { b.lathe([[0, 0], [.2, 0], [.23, .08], [.23, .34], [.14, .45], [.14, .5], [0, .5]], '#e8f3f1', [0, 0, 0]); b.tube(.16, .16, .08, '#ffd169', [0, .54, 0]); }); b.at([.78, .78, -.12], null, null, () => { b.lathe([[0, 0], [.17, 0], [.2, .2], [.17, .2], [.15, .04], [0, .04]], '#dca56c', [0, 0, 0]); b.pipe([[.1, .06, 0], [.02, .3, .02], [-.08, .46, .04]], .025, '#b9794a', 6); }); }
    if (kind === 'karinderya') { b.at([1.5, .78, .05], null, null, () => { b.lathe([[0, 0], [.42, 0], [.47, .1], [.47, .5], [.5, .53], [.44, .53], [.42, .4], [0, .4]], '#b9c3cc', [0, 0, 0]); b.lathe([[0, .44], [.3, .47], [.43, .42]], '#fffaf0', [0, 0, 0]); for (const x of [-1, 1]) b.box(.16, .07, .16, .03, '#8a96a0', [x * .53, .4, 0]); b.pipe([[.05, .44, -.05], [.2, .78, -.08], [.34, 1, -.1]], .03, '#dca56c', 6); }); for (let i = 0; i < 4; i++) b.lathe([[0, 0], [.2, 0], [.3, .05], [.28, .06], [0, .03]], i % 2 ? '#fffaf0' : '#9fd3d8', [2.45, .78 + i * .055, 0]); }
    if (kind === 'isda' || kind === 'gulay') b.at([2.65, .78, 0], null, null, () => { b.lathe([[0, 0], [.3, 0], [.42, .26], [.45, .28], [.4, .28], [.28, .05], [0, .05]], '#7db3e3', [0, 0, 0]); b.lathe([[.36, .2], [0, .21]], '#c9f1f2', [0, 0, 0]); }); if (kind === 'isda') b.at([-2.6, .78, 0], null, null, () => { b.box(1.4, .1, .8, .04, '#dca56c', [0, .05, 0]); b.box(.55, .025, .18, .01, '#e9eff3', [-.1, .12, -.2]); b.box(.32, .06, .09, .03, '#f58a74', [.32, .13, -.2]); });
  })],
  goods_isda: () => [bake(b => b.box(2, .12, .72, .05, '#dff4f8', [-.45, 0.81, 0])), bake(b => { ['galunggong', 'tilapia', 'bangus'].forEach((f, j) => { for (let q = 0; q < 2; q++) fish(b, f, -1.18 + j * .72, .91, -.19 + q * .36, f === 'galunggong' ? .46 : f === 'tilapia' ? .4 : .36, [-PI / 2 - .35, 0, PI + .12]); }); }, wet)],
  goods_gulay: () => [bake(b => { b.box(2.1, .1, .74, .05, '#6fb566', [-.45, 0.81, 0]); for (let i = 0; i < 12; i++) { const x = -1.35 + i % 6 * .36, z = i < 6 ? -.18 : .18, k = i % 6; if (k < 2) b.lathe([[0, 0], [.1, .05], [.16, .2], [0, .26]], '#4fae5c', [x, .85, z]); else if (k < 4) b.lathe([[0, 0], [.13, .06], [.13, .16], [0, .22]], '#f0604c', [x, .85, z]); else b.lathe([[0, 0], [.17, .06], [.17, .17], [0, .22]], '#f0a040', [x, .85, z]); } })],
  goods_rekado: () => [bake(b => { b.box(2.1, .1, .74, .05, WOOD2, [-.45, 0.81, 0]); for (let i = 0; i < 5; i++) { const x = -1.25 + i * .4, c = ['#e9d9a6', '#a8506a', '#fff3df', '#c987b5', '#e9d9a6'][i]; b.lathe([[0, 0], [.15, .01], [.16, .3], [.1, .38], [.1, .44], [0, .44]], c, [x, .85, 0]); b.tube(.11, .11, .07, CORAL, [x, 1.32, 0]); } })],
  goods_prutas: () => [bake(b => { b.box(2.1, .1, .74, .05, '#f7b8a0', [-.45, 0.81, 0]); for (let i = 0; i < 12; i++) { const x = -1.35 + i % 6 * .36, z = i < 6 ? -.18 : .18, k = i % 6, [c, h, w] = k < 2 ? ['#ffc93c', .24, .16] : k < 4 ? ['#ff9a4a', .22, .15] : ['#e9b04c', .24, .16]; b.lathe([[0, 0], [w * .8, .04], [w, h * .55], [w * .6, h * .92], [0, h]], c, [x, .85, z]); } })],
  goods_karinderya: () => [bake(b => { b.box(2.1, .1, .74, .05, '#c9ced6', [-.45, 0.81, 0]); ['#e9c47c', '#8fbf5a', '#d0924a', '#fbeecb'].forEach((c, i) => { const x = -1.2 + i * .5; b.lathe([[0, 0], [.2, 0], [.23, .26], [.2, .26], [.18, .2], [0, .2]], '#e8edf0', [x, .85, 0]); b.lathe([[0, 0], [.18, .01], [0, .05]], c, [x, 1.05, 0]); }); })],
  goods_grill: () => [bake(b => { b.box(2.1, .16, .74, .05, '#5b4a55', [-.45, .84, 0]); for (let i = 0; i < 8; i++) b.lathe([[0, 0], [.09, .02], [0, .06]], i % 2 ? '#ff8a4a' : '#ffb04a', [-1.3 + i * .24, .92, i % 2 * .2 - .1]); for (let i = 0; i < 9; i++) b.box(.04, .04, .7, .015, '#c9c3c8', [-1.35 + i * .225, .99, 0]); }), bake(b => { for (let q = 0; q < 3; q++) fish(b, 'tilapia', -1.1 + q * .62, 1.08, 0, .52, [-PI / 2 - .35, 0, PI + .12]); }, grilled)],
  step: () => [bake(b => { b.box(1, .3, .8, .07, WOOD, [0, -.15, 0]); })],
  crate: () => [bake(b => { b.box(.62, .36, .46, .06, WOOD, [0, .18, 0]); b.box(.52, .06, .36, .03, '#6fb566', [0, .37, 0]); })],
  bilao: () => [bake(b => { b.box(1.3, .62, .9, .07, WOOD2, [0, .31, .5]); b.box(1.32, .06, .1, .02, WOOD, [0, .5, .96]); b.lathe([[0, 0], [.84, 0], [.96, .15], [.88, .15], [.8, .06], [0, .06]], '#dba765', [0, .62, .5]); b.box(1.1, .03, .78, .02, '#6fb566', [0, .7, .5]); }), bake(b => { for (let q = 0; q < 4; q++) fish(b, 'tilapia', -.36 + q * .24, .79, .5, .52, [-PI / 2 + .2, 0, PI / 2]); }, wet)],
  parol: () => [bake(b => { b.tube(.2, .26, .16, WOOD2, [0, .08, 0]); b.tube(.05, .06, 2.4, WOOD2, [0, 1.2, 0]); b.ring(.62, .05, BUTTER, [0, 2.75, 0]); b.star(.56, .16, CORAL, [0, 2.75, -.08]); for (const x of [-.3, .3]) b.box(.1, .5, .04, .02, BUTTER, [x, 1.98, 0]); }), bake(b => b.star(.3, .2, '#fff0b8', [0, 2.75, -.1]), glow, false, false)],
  path: () => [bake(b => { for (const [x, z, c] of [[-.47, -.47, '#e9b99a'], [.47, -.47, '#f6d9bd'], [-.47, .47, '#f6d9bd'], [.47, .47, '#e9b99a']]) b.box(.88, .05, .88, .04, c, [x, .02, z]); }, clay, false)],
};
// Pieces from the new kit, stretched to the squares they stand on
const KITS = { isda: ['stallFish', 1.75, 1.45], rekado: ['stallRekado', 1.75, 1.45], gulay: ['stallGulay', 1.75, 1.45], table: ['table', 1.42, 1.42], bench: ['bench', .95, .95], plant: ['planter', 1.25, 1.25], tree: ['tree', 1, 1.05], lamp: ['lamp', 1.35, 1.35] };
const want = () => [2, 1, 0, 0][quality.tier]; export const stale = () => want() !== K.level();
export const rich = () => { const r = want(); if (r === K.level()) return 0; K.rich(r); for (const k in pics) delete pics[k]; return 1; };
const calm = {}; let indoor = 0; export const inHall = () => indoor;
// The chosen goods on the counter where you sell, two of each kind
const TRAY = { isda: '#dff4f8', gulay: '#6fb566', rekado: WOOD2 }, mixed = (k, l) => geo[k + ':' + l] ||= [bake(b => b.box(2.1, .12, .74, .05, TRAY[k], [-.45, .81, 0])), bake(b => l.forEach((g, j) => { const x = -1.45 + (j + .5) * 2 / l.length; for (let q = 0; q < 2; q++) { const z = -.18 + q * .36; if (ONE[g]) b.at([x, .86, z], [0, PI, 0], [.62, .62, .62], () => ONE[g](b)); else fish(b, g, x, .91, z, l.length > 3 ? .31 : .36, [-PI / 2 - .35, 0, PI + .12]); } }), k === 'isda' ? wet : clay)];
export function make(k, l) { if (l && TRAY[k.slice(6)]) { const g = new T.Group(); for (const m of mixed(k.slice(6), l)) g.add(m.clone()); return g; } if (indoor && k === 'table' || hall.fixed(k)) return hall.fix(k); if (hall.has(k) && (indoor || !KITS[k])) return hall.counter(k); if (KITS[k]) { const [n, s, h] = KITS[k], g = new T.Group(), m = K.piece(n); if (/^stall/.test(n)) m.geometry = calm[n + K.level()] ||= GL.soft({ geometry: m.geometry.clone() }).geometry; m.scale.set(s, h, s); g.add(m); return g; } const list = geo[k] ||= MAKE[k](), g = new T.Group(); for (const m of list) g.add(m.clone()); return g; }
export function put(m, it) { const [x, z] = mid(it); m.position.set(x, 0, z); m.rotation.y = it.r * PI / 2; return m; }
const PHOTO = { bilao: [2.4, .5], isda: [5, 1.6], rekado: [5, 1.6], gulay: [5, 1.6], prutas: [5, 1.6], karinderya: [5, 1.6], kahera: [4.6, 1.5], table: [4, 1.4], bench: [2.2, .5], plant: [1.7, .5], tree: [3.8, 1.5], lamp: [3.6, 1.5], parol: [3.9, 1.7], path: [2.6, 0], shelf: [4.6, 1.2], shelf2: [4.6, 1.2], fridge: [4.8, 1.6], tank: [4.2, 1.1], trolley: [3.4, .6], pillar: [4.6, 1.9], palm: [3.4, 1.35], fan: [3, 1.2] };
const pics = {}; export const pic = k => pics[k] ||= photo(make(k), { w: PHOTO[k][0], at: [0, PHOTO[k][1], 0], az: -.4, el: k === 'path' ? 1 : .3 });
// ---- the land
let ground, gate, arch; export const archway = () => arch;
let resto = null; export const lamps = on => { if (resto?.lamps) resto.lamps.visible = on; }; export const kitchen = on => { if (resto) resto.kit.visible = on; };
export function drawLand(n, areas = {}, rl = 1, hl = 0, P = null) { const ml = hl && P?.ml ? P : null; out = 0; if (!hl !== !indoor) { indoor = hl; for (const k in pics) delete pics[k]; }
  const l = LAND[n], x0 = l.i0 * 2 - 1, x1 = l.i1 * 2 + 1, z0 = l.k0 * 2 - 1, z1 = l.k1 * 2 + 1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, G = GATE * 2;
  M3.none(); mall = null; if (ground) { ground.removeFromParent(); ground.traverse(o => o.geometry?.dispose()); } ground = new T.Group(); root.add(ground);
  ground.add(bake(b => {
    b.box(w, .1, d, .03, '#f3dcbc', [cx, -.095, cz]);
  }, clay, false));
  const tile = new T.InstancedMesh(new T.BoxGeometry(1.9, .04, 1.9), new T.MeshLambertMaterial(), (l.i1 - l.i0 + 1) * (l.k1 - l.k0 + 1)), o = new T.Object3D(), c = new T.Color(); let q = 0; tile.receiveShadow = true;
  for (let i = l.i0; i <= l.i1; i++) for (let k = l.k0; k <= l.k1; k++) { o.position.set(i * 2, -.02, k * 2); o.updateMatrix(); tile.setMatrixAt(q, o.matrix); tile.setColorAt(q++, c.set((i + k) & 1 ? '#f9e8cd' : '#f0d3ae')); } ground.add(tile); ground.tile = tile; tile.visible = false; { ground.add(ground.fl = GL.floor({ w, d, cx, cz, out: !hl, mall: ml ? 1 : 0 }), ground.sh = GL.shades(120, .05), ground.sp = GL.shades(90, .075)); } ground.l = l;
  hall.none(); if (hl) { ground.add(ground.hall = ml ? mall = M3.hall(ml) : hall.hall({ cx, cz, w, d }, G), hall.yard(hl, G, ml && M3.lot, ml?.ml.park)); if (ml) storey(level3); } else ground.add(bake(b => {
    const wall = (x, z, a, e) => { b.box(a, .7, e, .08, '#fbead2', [x, .35, z]); b.box(a + .1, .13, e + .1, .05, '#c98d5c', [x, .74, z]); b.box(a + .06, .12, e + .06, .04, '#b9794a', [x, .06, z]); };
    wall(cx, z0 - .2, w + .8, .35); wall(x0 - .2, cz, .35, d); wall(x1 + .2, cz, .35, d); const a = G - 1.9, e = G + 1.9; wall((x0 - .4 + a) / 2, z1 + .2, a - x0 + .4, .35); if (x1 + .4 - e > .2) wall((x1 + .4 + e) / 2, z1 + .2, x1 + .4 - e, .35);
  }));
  arch = new T.Group(); ground.add(arch); arch.at = [G, z1 + .2]; arch.add(bake(b => {
    for (const s of [-1, 1]) { b.box(.5, 2.9, .5, .1, CREAM, [G + s * 1.9, 1.45, z1 + .2]); b.box(.66, .2, .66, .06, CORAL, [G + s * 1.9, 2.95, z1 + .2]); } b.box(4.3, .7, .3, .12, TEAL, [G, 3.3, z1 + .2]); b.star(.3, .12, BUTTER, [G, 3.92, z1 + .15]);
  }));
  const s = sign(4, .56, 'PALENGKE NG STA. MARILAG', '#fff', null, 100); s.position.set(G, 3.3, z1 + .37); arch.add(s); arch.visible = !ml;
  island(root, { x0, x1, z0, z1 }, areas); if (hl) root.traverse(m => { if (m.isInstancedMesh && m.count * m.geometry.attributes.position.count > 180000) m.castShadow = false; }); if (resto) { resto.removeFromParent(); resto.traverse(o => { if (!o.isMesh) return; o.geometry.userData.kept || o.geometry.dispose(); }); } resto = buildResto(rl); root.add(resto);
  gate = ['a', 'b'].map((_, i) => { const m = bake(b => { b.box(1.6, .1, .08, .03, TEAL, [.8, .3, 0]); b.box(1.6, .1, .08, .03, TEAL, [.8, 1.15, 0]); for (let j = 0; j < 5; j++) b.box(.1, 1.3, .07, .03, TEAL, [.1 + j * .35, .72, 0]); }); m.position.set(G + (i ? 1.65 : -1.65), 0, z1 + .2); m.rotation.y = i ? PI : 0; arch.add(m); return m; }); ground.size = { cx, cz, w, d, z1 };
}
// Indoors the floor around each counter has its own color
export function floor(near) { const { tile, l } = ground; if (ground.fl) return ground.fl.paint((i, k) => near(l.i0 + i, l.k0 + k)); const c = new T.Color(); let q = 0; for (let i = l.i0; i <= l.i1; i++) for (let k = l.k0; k <= l.k1; k++) { const s = near(i, k), [a, b] = { isda: ['#ffffff', '#a9dde8'], gulay: ['#eaf6dc', '#c4e3b0'], rekado: ['#fbe3cf', '#f3c3a8'], prutas: ['#fff3c9', '#ffdf8f'], karinderya: ['#ffe6dc', '#f5b9a6'] }[s] || ['#fff6e4', '#f0d9b8']; tile.setColorAt(q++, c.set((i + k) & 1 ? a : b)); } tile.instanceColor.needsUpdate = true; }
// Under the desk, where the floor in front of the camera is cut away on tall screens
let deep; export function under(on) { deep ||= new T.Mesh(new T.PlaneGeometry(24, 9), new T.MeshBasicMaterial({ color: '#f1dcb8' })); if (!on) { deep.removeFromParent(); return; } if (!deep.parent) root.add(deep); const d = cam.getWorldDirection(new T.Vector3()), u = new T.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), c = cam.position.clone().addScaledVector(d, cam.near + .004); deep.quaternion.copy(cam.quaternion); deep.position.copy(c).addScaledVector(u, (-.02 - c.y) / u.y - 4.5); }
export const under2 = l => ground?.sh?.lay(l), steps = l => ground?.sp?.lay(l);
export const group = () => new T.Group();
export const size = () => ground.size;
let ajar = 0; export const doors = (k = ajar) => { ajar = k; const e = k * k * (3 - 2 * k); gate[0].rotation.y = e * 1.7; gate[1].rotation.y = PI - e * 1.7; };
// Called for every picture: the gate swings to open or closed, whoever needs it
export const swing = (open, dt) => { const k = open ? Math.min(1, ajar + dt * 2.2) : Math.max(0, ajar - dt * 1.6); if (k !== ajar) doors(k); };
// ---- squares shown while building
const flat = new T.InstancedMesh(new T.BoxGeometry(1.8, .05, 1.8), new T.MeshBasicMaterial({ transparent: true, opacity: .62, depthWrite: false }), 160); flat.frustumCulled = false; flat.visible = false; root.add(flat);
export function squares(list) { flat.visible = !!list; if (!list) return; const o = new T.Object3D(), c = new T.Color(); flat.count = Math.min(160, list.length); list.forEach(([i, k, col], n) => { if (n > 159) return; o.position.set(i * 2, .05 + (col === 1 ? 0 : .03), k * 2); o.updateMatrix(); flat.setMatrixAt(n, o.matrix); flat.setColorAt(n, c.set(['#58c46e', '#cdeebb', '#f08a78', '#ffe08a', '#5fb4ee'][col])); }); flat.instanceMatrix.needsUpdate = true; if (flat.instanceColor) flat.instanceColor.needsUpdate = true; }
export const isRich = K.isRich, level = K.level;
export const bend = d => { K.U.d0.value = d + 20; };
export const tagpi = () => { const c = cat(); return c; };
let kept = null;
export function sunny(on) { haze.k = on ? 5 : 1; cam.far = on ? 260 : 90; cam.updateProjectionMatrix(); // the shadow has to cover the whole market
  scene.traverse(o => { if (!o.isDirectionalLight) return; const c = o.shadow.camera; kept ||= { left: c.left, right: c.right, top: c.top, bottom: c.bottom, far: c.far, n: o.shadow.mapSize.x }; const r = on ? 22 : 0; Object.assign(c, on ? { left: -r, right: r, top: r, bottom: -r, near: -30, far: 70 } : { left: kept.left, right: kept.right, top: kept.top, bottom: kept.bottom, near: 1, far: kept.far }); const n = on ? 2048 : kept.n; if (o.shadow.mapSize.x !== n) { o.shadow.mapSize.set(n, n); o.shadow.map?.dispose(); o.shadow.map = null; } o.shadow.normalBias = on ? .06 : .035; c.updateProjectionMatrix(); });
}

every(() => K.lod(cam.position));
// ---- the upper floors of the mall
export const walk = (dt, t) => { if (mall) { M3.move(Math.min(.1, dt), t); if (level3 !== 1 && level3 !== 'P') ground.sp.lay(M3.FEET().map(([x, z]) => [x, z, 1.5, 1.35, M3.F * (level3 - 1) + .06])); } };
export const isDeep = m => m === mall?.deep, outer = () => scene.children.filter(o => o !== root && (o.isGroup || o.isMesh || o.isPoints)); // what else the island is made of
export const under3 = hide => { hide(fest); hide(ground.fl); hide(ground.sh); };
