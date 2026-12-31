// The palengke: our stall, the stalls across the aisle, the street-side back view, and the bagsakan by the water.
import * as T from '../core/three.js';
import { Bag, bake, clay, wet, glow, sign, paint, lettered, follow, word, FONT } from '../core/bag.js';
import { scene, V, every, quality, calm } from '../core/stage.js';
import { buildCrowd } from './crowd.js';
import { buildRoad, buildEight } from './road.js';
const PI = Math.PI, TEAL = '#2f9a98', CORAL = '#f27d6b', CREAM = '#fff3df', WOOD = '#d79a63', WOOD2 = '#b87a4b', BUTTER = '#ffcf5e';
export const BX = 40; // the bagsakan sits far to the side of the market
// Places on the counter where fish lie, on the ice
export const SLOTS = []; for (const [y, z] of [[1.36, -.46], [1.27, .06], [1.18, .58]]) for (const x of [-1.22, 0, 1.22]) SLOTS.push(V(x, y, z));
export const TUB = V(0, .98, 1.95), BOARD = V(0, 1.02, 1.95), SCALE = V(-1.62, .94, 2.5), CATSPOT = V(2.75, .42, -.15), STAND = V(0, 0, -1.75);

export function awning(b, w, y, z, d, a, c, drop = .5) { // striped cloth sloping towards +d with a scalloped edge
  const n = Math.round(w / .34), s = w / n, len = Math.hypot(d, drop), ang = Math.atan2(drop, Math.abs(d)) * Math.sign(d);
  for (let i = 0; i < n; i++) { const x = -w / 2 + s * (i + .5), col = i % 2 ? c : a; b.box(s * 1.01, .05, len, .015, col, [x, y - drop / 2, z + d / 2], [ang, 0, 0]); b.tube(s / 2, s / 2, .05, col, [x, y - drop - .1, z + d], [PI / 2, 0, 0], undefined, 12); b.box(s * 1.01, .14, .05, .01, col, [x, y - drop - .04, z + d]); }
}
export const pile = (b, x, y, z, w, d, r, cols, n) => { for (let i = 0; i < n; i++) { const k = i / n, a = i * 2.4, q = Math.sqrt(1 - k); b.ball(r, cols[i % cols.length], [x + Math.cos(a) * w * q * .8, y + k * r * 3.4, z + Math.sin(a) * d * q * .8], undefined, undefined, 8); } };
function bulbs(b, l, x0, x1, y, z, n) { const at = u => [x0 + (x1 - x0) * u, y - .7 * u * (1 - u), z]; b.pipe(Array.from({ length: 7 }, (_, i) => at(i / 6)), .014, '#6b4a55', 12); for (let i = 0; i < n; i++) { const p = at((i + .5) / n); b.tube(.03, .035, .07, '#6b4a55', [p[0], p[1] - .04, z], undefined, undefined, 6); l.ball(.075, '#fff0b5', [p[0], p[1] - .13, z], [1, 1.2, 1], undefined, 8); } }
export function banderitas(b, x0, x1, y, z, n) { const c = [CORAL, BUTTER, '#7cc6b8', '#f7a9b8', '#8db9ea']; const at = u => [x0 + (x1 - x0) * u, y - 1.1 * u * (1 - u), z]; b.pipe([0, .25, .5, .75, 1].map(at), .012, '#fff', 10); for (let i = 0; i < n; i++) { const p = at((i + .5) / n); b.shape([[-.13, 0], [.13, 0], [0, -.27]], .012, c[i % 5], p); } }

export const W = {};
export function build() {
  // floor, same for all market views
  const floor = bake(b => { b.box(26, .2, 24, .02, '#e6c3a0', [0, -.1, -2]); for (let i = -6; i < 7; i++) for (let j = -6; j < 4; j++) if ((i * 7 + j * 5) % 3 === 0) b.box(1.4, .02, 1.4, .01, '#eed0b0', [i * 1.5 + (j % 2) * .7, .003, j * 1.5]); b.box(26, .03, .5, .01, '#cfe4e0', [0, .005, -1.05]); }, clay, false);
  const props = W.props = new T.Group(); scene.add(props); // tools used both at the roadside and in the stall
  // ---------- our stall
  const stall = new T.Group(), L = new Bag();
  const main = bake(b => {
    b.box(4.5, .16, 2, .07, WOOD, [0, .9, 0]); b.box(4.3, .82, 1.8, .06, '#7cc6c0', [0, .43, 0]); for (let i = 0; i < 12; i++) b.box(.32, .82, .05, .02, i % 2 ? '#6cb9b3' : '#8ed2cb', [-1.98 + i * .36, .43, -.92]);
    b.box(4.5, .1, .1, .04, CORAL, [0, .96, -1]);
    for (const x of [-2.2, 2.2]) { b.tube(.055, .065, 3.3, WOOD2, [x, 1.65, -.95]); b.tube(.055, .065, 3.55, WOOD2, [x, 1.78, 1.05]); }
    bulbs(b, L, -2.15, 2.15, 3.05, -.9, 6);
    // work table behind the counter
    b.box(4.5, .12, 1.95, .05, WOOD, [0, .88, 2.32]); b.box(4.3, .8, 1.7, .05, '#7cc6c0', [0, .41, 2.3]); for (let i = 0; i < 12; i++) b.box(.32, .8, .05, .02, i % 2 ? '#6cb9b3' : '#8ed2cb', [-1.98 + i * .36, .41, 3.17]); b.box(4.5, .1, .1, .04, CORAL, [0, .93, 3.29]);
  });
  W.awn = bake(b => { awning(b, 4.9, 3.75, .95, -2.5, TEAL, CREAM, .62);b.box(4.6, .09, .09, .03, WOOD2, [0, 3.3, -.95]); b.box(4.6, .09, .09, .03, WOOD2, [0, 3.52, 1.05]); }); stall.add(main, W.awn, new T.Mesh(L.geo(), glow));
  const sg = new T.Group(); sg.add(bake(b => { b.box(2.7, .58, .1, .08, CREAM, [0, 0, 0]); b.box(2.82, .7, .06, .1, CORAL, [0, 0, .03]); for (const x of [-1.1, 1.1]) b.tube(.012, .012, .42, '#6b4a55', [x, .5, 0]); }));
  const st = W.signText = sign(2.5, .5, 'SARIWANG ISDA', '#c24a3c', null, 92); st.position.z = -.056; st.rotation.y = PI; sg.add(st); sg.position.set(0, 2.68, -1.5); stall.add(sg); W.sign = sg;
  // ice bed
  W.ice = bake(b => { b.box(3.95, .2, 1.72, .08, '#cfeef7', [0, 1.02, .05]); for (let i = 0; i < 95; i++) { const x = (i * 1.37 % 3.7) - 1.85, z = (i * .83 % 1.55) - .74; b.box(.2, .09, .17, .02, ['#ffffff', '#e6f8fd', '#d3f1f9'][i % 3], [x, 1.1 + (i % 3) * .008, z], [(i % 5 - 2) * .12, i * 2.1, (i % 3 - 1) * .15]); } }, wet, false); W.iceTilt = new T.Group(); W.iceTilt.position.set(0, 1.02, .05); W.ice.position.set(0, -1.02, -.05); W.iceTilt.add(W.ice); stall.add(W.iceTilt);
  W.tray = bake(b => { b.box(4.05, .16, .07, .03, '#f4f8f8', [0, 1.04, -.86]); b.box(4.05, .16, .07, .03, '#f4f8f8', [0, 1.04, .96]); for (const x of [-2, 2]) b.box(.07, .16, 1.85, .03, '#f4f8f8', [x, 1.04, .05]); }); stall.add(W.tray);
  // price tags on sticks
  W.tags = new T.Group(); stall.add(W.tags);
  // the blue tub fish arrive in
  W.tub = bake(b => { b.lathe([[0, 0], [1.02, 0], [1.2, .34], [1.27, .36], [1.24, .4], [1.14, .36], [.98, .06], [0, .06]], '#4b9fd6', undefined, undefined, [1.2, 1, .46], 26); b.lathe([[0, .1], [1.06, .1]], '#bfe9f4', undefined, undefined, [1.18, 1, .43], 22); for (const x of [-1, 1]) b.ring(.15, .035, '#2f7fb8', [x * 1.5, .3, 0], [0, 0, 0]); }); W.tub.position.copy(TUB); stall.add(W.tub);
  // chopping board, water dipper and brush
  W.board = new T.Group(); W.board.add(bake(b => { b.box(2.9, .1, 1.02, .05, '#f2cf9c', [0, 0, 0]); for (let i = 0; i < 4; i++) b.box(2.7, .012, .015, .004, '#dfb47c', [0, .052, -.36 + i * .24]); b.tube(.05, .05, .12, '#c58d58', [1.32, 0, -.38], undefined, undefined, 10); })); W.board.position.copy(BOARD); props.add(W.board);
  W.tabo = bake(b => { b.lathe([[0, 0], [.17, 0], [.21, .3], [.23, .31], [.19, .31], [.155, .03], [0, .03]], CORAL); b.lathe([[0, .24], [.18, .24]], '#aee4f2'); b.box(.34, .06, .08, .03, CORAL, [.36, .25, 0]); }, wet); W.tabo.position.set(1.05, .94, 2.82); props.add(W.tabo);
  // the scale: a round dial with a pan on top
  W.scale = new T.Group(); W.scale.add(bake(b => { b.box(.62, .1, .5, .05, '#c9553f', [0, .05, 0]); b.box(.56, .74, .3, .12, '#ee7763', [0, .45, 0]); b.tube(.315, .315, .06, '#ffe9cf', [0, .5, .16], [PI / 2, 0, 0], undefined, 26); b.tube(.05, .05, .16, '#b9c4c8', [0, .88, 0]); }));
  const dial = new T.Mesh(new T.CircleGeometry(.285, 30), new T.MeshLambertMaterial({ map: paint(256, 256, x => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 256, 256); x.translate(128, 128); x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI, big = i % 4 === 0; x.save(); x.rotate(a); x.fillStyle = big ? '#4a2c3a' : '#b79f99'; x.fillRect(-2, -122, big ? 5 : 3, big ? 20 : 12); if (i % 8 === 0) { x.translate(0, -84); x.rotate(-a); x.font = `800 34px ${FONT}`; x.fillText((i / 20).toFixed(1).replace('.0', ''), 0, 4); } x.restore(); } x.font = `700 24px ${FONT}`; x.fillStyle = '#c24a3c'; x.fillText('kilo', 0, 46); }) })); dial.position.set(0, .5, .195); W.scale.add(dial);
  W.needle = new T.Group(); W.needle.add(bake(b => { b.shape([[-.018, -.05], [.018, -.05], [.006, .23], [-.006, .23]], .012, '#d63d3d'); b.tube(.035, .035, .03, '#4a2c3a', [0, 0, .01], [PI / 2, 0, 0], undefined, 12); }, clay, false)); W.needle.position.set(0, .5, .205); W.scale.add(W.needle);
  W.pan = new T.Group(); W.pan.add(bake(b => b.lathe([[0, 0], [.34, .01], [.6, .1], [.62, .1], [.35, -.02], [0, -.03]], '#e3ecee', undefined, undefined, [1.1, 1, .72], 24), wet)); W.pan.position.y = .96; W.scale.add(W.pan); W.scale.position.copy(SCALE); W.scale.scale.setScalar(.9); props.add(W.scale);
  // money can
  W.can = bake(b => { b.tube(.17, .17, .34, '#ffcf5e', [0, .17, 0]); b.tube(.175, .175, .13, CORAL, [0, .17, 0]); for (const y of [.01, .34]) b.ring(.17, .018, '#e8eef0', [0, y, 0], [PI / 2, 0, 0]); b.tube(.15, .15, .02, '#8a5a2c', [0, .325, 0]); }); W.can.position.set(1.98, .98, 1.02); props.add(W.can);
  // daing rack
  W.bilao = new T.Group(); W.bilao.add(bake(b => { b.tube(.95, .95, .05, '#efd097', [0, 0, 0], undefined, undefined, 28); b.ring(.95, .06, '#cf9a55', [0, .03, 0], [PI / 2, 0, 0], undefined, PI * 2, 26); for (let i = 0; i < 9; i++) { const x = -.8 + i * .2, l = 2 * Math.sqrt(.86 - x * x); b.box(.05, .012, l, .004, '#ddb574', [x, .028, 0]); b.box(l, .012, .05, .004, '#ddb574', [0, .032, x]); } })); W.bilao.position.set(0, 1.0, 1.95); W.bilao.visible = false; props.add(W.bilao);
  // cat crate and bowl
  stall.add(bake(b => { for (let i = 0; i < 3; i++) for (const z of [-.33, .33]) b.box(.84, .1, .05, .02, WOOD, [CATSPOT.x, .08 + i * .14, CATSPOT.z + z]); for (const x of [-.38, .38]) b.box(.07, .4, .72, .02, WOOD2, [CATSPOT.x + x, .2, CATSPOT.z]); b.box(.8, .05, .74, .02, '#f7a9b8', [CATSPOT.x, .4, CATSPOT.z]); }));
  W.bowl = bake(b => b.lathe([[0, 0], [.2, 0], [.25, .11], [.22, .11], [.16, .03], [0, .03]], TEAL)); W.bowl.position.set(CATSPOT.x - .05, .43, CATSPOT.z + .5); props.add(W.bowl);
  scene.add(floor, stall); W.stall = stall; W.floor = floor;

  // ---------- across the aisle (seen while selling)
  const ac = new T.Group(), l2 = new Bag();
  ac.add(bake(b => {
    const shop = (x, a, wall, fill) => { b.at([x, 0, -7], null, null, () => { b.box(3.4, 2.9, .2, .05, wall, [0, 1.45, -.9]); b.box(3.3, .85, 1.3, .06, a, [0, .42, .1]); b.box(3.4, .1, 1.45, .04, WOOD, [0, .9, .1]); awning(b, 3.5, 2.85, -.7, 1.7, a, CREAM, .5); for (const q of [-1.65, 1.65]) b.tube(.05, .05, 2.4, WOOD2, [q, 1.2, .85]); fill(); }); };
    shop(-3.7, '#76b96f', '#fbe3b8', () => { pile(b, -1.1, 1.02, .2, .38, .4, .15, ['#e95f4e', '#f27d6b'], 13); pile(b, -.1, 1.02, .2, .4, .4, .14, ['#8a5fb0', '#9d72c2'], 12); pile(b, .95, 1.02, .2, .4, .4, .16, ['#7fbf5e', '#9bd07a'], 11); for (let i = 0; i < 5; i++) b.pill(.06, .3, '#f7a14c', [-.6 + i * .3, 1.02, .68], [PI / 2, 0, .1 * i]); });
    shop(0, CORAL, '#ffe3cf', () => { pile(b, -1.05, 1.02, .2, .42, .4, .17, ['#ffb93f', '#ffcf5e'], 11); pile(b, 0, 1.02, .2, .42, .4, .15, ['#ff9a4a', '#ffad5c'], 13); pile(b, 1.05, 1.02, .2, .4, .4, .16, ['#8fc95e', '#ffd45e'], 11); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) b.pill(.05, .2, '#ffd84f', [-1.1 + i * .75 + j * .07 - .1, 1.92 - (j % 2) * .06, .72], [.2, 0, -.5 + j * .3]); });
    shop(3.7, '#7aa8dc', '#fbe9c9', () => { for (let i = 0; i < 4; i++) { b.lathe([[0, 0], [.33, 0], [.36, .28], [.3, .36], [0, .4]], ['#f0dfbe', '#e3cda2'][i % 2], [-1.15 + i * .77, .95, .2]); b.ball(.27, '#fffdf4', [-1.15 + i * .77, 1.27, .2], [1, .42, 1]); } });
    b.box(16, .16, .16, .05, WOOD2, [0, 3.75, -6]); b.box(16, .16, .16, .05, WOOD2, [0, 4.3, -2.7]); for (const x of [-5.6, 5.6]) b.tube(.12, .14, 5, '#f3dcc0', [x, 2.5, -4.6]);
    banderitas(b, -6, 6, 4.55, -4.4, 22); bulbs(b, l2, -5.5, 5.5, 3.95, -5.5, 12);
  }, clay, false), new T.Mesh(l2.geo(), glow));
  for (const [t, x, c] of [['GULAY', -3.7, '#4c8a4a'], ['PRUTAS', 0, '#c24a3c'], ['BIGASAN', 3.7, '#3f6fa5']]) { const q = sign(1.9, .46, t, c, '#fff8ea', 96); q.position.set(x, 3.15, -6); ac.add(q); }
  ac.add(W.hills = bake(b => { // roof line and sky glow behind
    b.box(18, .5, .3, .1, '#f2b99a', [0, 3.35, -8]); for (let i = 0; i < 3; i++) b.ball(2.3, ['#a9d69b', '#bfe0ab', '#9fce96'][i], [-6 + i * 6, 2.2, -12], [1.6, .9, .6], undefined, 16);
  }, clay, false)); scene.add(ac); W.across = ac;
  // ---------- behind our stall (seen in the title and at dusk)
  const bk = new T.Group(), l3 = new Bag();
  bk.add(bake(b => {
    b.box(5.4, 3.1, .2, .06, '#ffe0c2', [0, 1.55, 3.6]); b.box(5.4, .9, .24, .05, '#8ed2cb', [0, .45, 3.58]); b.box(2.6, .08, .4, .03, WOOD, [-.9, 1.95, 3.35]); for (let i = 0; i < 6; i++) b.tube(.12, .12, .3, [CORAL, BUTTER, TEAL][i % 3], [-1.9 + i * .38, 2.14, 3.35]);
    b.ring(.3, .05, '#fff', [1.5, 2.1, 3.46]); b.tube(.29, .29, .03, '#fffdf4', [1.5, 2.1, 3.47], [PI / 2, 0, 0]); b.box(.03, .2, .03, .01, '#4a2c3a', [1.5, 2.19, 3.44]); b.box(.15, .03, .03, .01, '#4a2c3a', [1.43, 2.1, 3.44]);
    const nb = (x, a, w) => b.at([x, 0, 0], null, null, () => { b.box(3.6, .9, 1.7, .06, a, [0, .45, .2]); b.box(3.8, .12, 1.9, .05, WOOD, [0, .95, .2]); awning(b, 4, 3.4, 1.1, -2.2, a, CREAM, .55); b.box(4, 3, .2, .05, w, [0, 1.5, 3.4]); for (const q of [-1.8, 1.8]) b.tube(.05, .06, 3, WOOD2, [q, 1.5, -.7]); });
    nb(-5.6, '#f2a65c', '#ffe8c8'); nb(6.4, '#86b7e6', '#fbe3d6'); pile(b, -6.6, 1.1, 0, .5, .45, .19, ['#76b96f', '#92cc82'], 11); pile(b, -5.4, 1.1, 0, .5, .45, .18, ['#e95f4e', '#ffb93f'], 12); pile(b, 6, 1.1, 0, .5, .45, .17, ['#ffcf5e', '#ff9a4a'], 12); pile(b, 7.2, 1.1, 0, .5, .45, .19, ['#c98ad0', '#f7a9b8'], 11);
    for (let i = 0; i < 4; i++) b.ball(2.8, ['#a9d69b', '#bfe0ab', '#9fce96', '#b4d9a0'][i], [-9 + i * 6, 2.6, 9], [1.5, 1, .6], undefined, 16);
    banderitas(b, -7, 7, 4.9, -1.9, 26);
  }, clay, false)); scene.add(bk); W.back = bk;
  buildCrowd(W, ac);
  buildBagsakan(); decorBuild(); buildRoad(W); buildEight(W);
}
function buildBagsakan() {
  const g = new T.Group(), l = new Bag(), tub = (b, x, y, z, c) => b.at([x, y, z], null, null, () => { b.lathe([[0, 0], [.52, 0], [.62, .32], [.66, .33], [.6, .33], [.5, .05], [0, .05]], c); b.ball(.5, '#d9f1f8', [0, .27, 0], [1.1, .22, 1.1], undefined, 12); for (let i = 0; i < 5; i++) b.ball(.17, ['#7fb0cc', '#cfe6f0', '#8f9f92'][i % 3], [Math.cos(i * 1.3) * .28, .33, Math.sin(i * 1.3) * .28], [1.5, .5, .7], [0, i, 0], 8); });
  g.add(bake(b => {
    b.box(18, .2, 9, .02, '#b79cab', [0, -.1, 0]); b.box(18, .4, .3, .08, '#d9c0c2', [0, .05, -3.6]); b.box(60, .1, 30, .02, '#7fa9d0', [0, -.35, -19]); for (let i = 0; i < 22; i++) b.box(1.2 + i % 3 * .6, .02, .07, .01, '#ffe1c0', [(i * 5.3 % 18) - 9, -.28, -5 - (i * 2.7 % 9)]);
    b.box(4.3, .16, 1.75, .06, '#c98f63', [0, .92, .1]); b.box(4.1, .85, 1.5, .05, '#a5768a', [0, .42, .1]); b.box(4.1, .05, 1.55, .02, '#d5eff7', [0, 1.01, .1]);
    tub(b, -3.1, 0, -.4, '#4b9fd6'); tub(b, -3.0, .36, -.45, '#f2a65c'); tub(b, 3.1, 0, -.5, '#f27d6b'); tub(b, 3.05, .36, -.5, '#4b9fd6'); tub(b, 3.0, .72, -.5, '#76b96f'); tub(b, -2.2, 0, -2.5, '#f27d6b'); tub(b, 2.3, 0, -2.6, '#4b9fd6'); for (let i = 0; i < 12; i++) b.box(.32, .85, .05, .02, i % 2 ? '#94667c' : '#b58499', [-1.98 + i * .36, .42, .88]); b.at([0, 0, 2.1], null, [2.1, 1.25, 1.25], () => { b.lathe([[0, 0], [.52, 0], [.62, .32], [.66, .33], [.6, .33], [.5, .05], [0, .05]], '#4b9fd6'); b.tube(.56, .5, .02, '#d9f1f8', [0, .22, 0]); }); tub(b, -2.1, 0, 2.7, '#f27d6b'); tub(b, 2.1, 0, 2.8, '#f2a65c'); tub(b, -1.6, 0, 4, '#76b96f'); tub(b, 1.5, 0, 4.1, '#4b9fd6'); tub(b, 0, 0, 5, '#f2a65c'); for (let i = 0; i < 7; i++) b.ball(.7, '#c5adba', [(i * 1.9 % 5) - 2.5, 0, 1.6 + i * .8], [1.3, .02, .5], undefined, 12);
    for (const x of [-2.6, 2.6]) b.tube(.05, .06, 3.6, '#8a6070', [x, 1.8, -1.2]); bulbs(b, l, -2.6, 2.6, 3.5, -1.2, 7);
    // a bangka resting on the water
    for (const [x, z, s, c] of [[-2.7, -6.6, 1, '#f27d6b'], [3.4, -8.6, 1.1, '#2f9a98']]) b.at([x, -.2, z], [0, .25, 0], [s, s, s], () => { b.shape([[-1.9, .62], [-1.5, .05], [1.5, .05], [1.9, .62], [1.55, .45], [-1.55, .45]], .5, CREAM, [0, 0, -.25]); b.box(3.1, .1, .56, .04, c, [0, .42, 0]); for (const q of [-.9, .9]) b.pipe([[q, .5, -1.1], [q, .62, 0], [q, .5, 1.1]], .035, WOOD2); for (const q of [-1.1, 1.1]) b.pill(.05, 2.7, '#e9c78d', [0, .3, q], [0, 0, PI / 2]); b.tube(.03, .03, 1.3, WOOD2, [0, 1, 0]); b.shape([[0, 0], [.7, .1], [0, .9]], .02, BUTTER, [.02, .7, 0]); });
    for (let i = 0; i < 3; i++) b.ball(4, ['#a08fc0', '#b39cc7', '#977fb5'][i], [-9 + i * 9, -1.6, -26], [1.8, .8, .5], undefined, 16);
  }, clay, false), new T.Mesh(l.geo(), glow));
  const sunny = new T.Mesh(new T.CircleGeometry(1.5, 32), new T.MeshBasicMaterial({ color: '#ffe3a8', fog: false })); sunny.position.set(1.6, 2.5, -28); g.add(sunny); W.sunny = sunny;
  const s = sign(1.9, .42, 'BAGSAKAN', '#fff8ea', '#2f7f8a', 88); s.position.set(0, 3.05, -1.25); g.add(s);
  g.position.x = BX; g.visible = false; scene.add(g); W.bags = g;
  // soft rain for day 2
  const n = 80, P = []; for (let i = 0; i < n; i++) { const x = (i * 3.7 % 9) - 4.5, y = i * 1.3 % 6, z = (i * 2.3 % 7) - 5; P.push(x, y, z, x - .02, y - .2, z); }
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); W.rain = new T.Group(); for (const y of [0, 6]) { const r = new T.LineSegments(rg, new T.LineBasicMaterial({ color: '#f3f7ff', transparent: true, opacity: .55 })); r.position.y = y; W.rain.add(r); } W.rain.position.x = BX; W.rain.visible = false; scene.add(W.rain); every(dt => { if (W.rain.visible) { W.rain.position.y -= dt * 5; if (W.rain.position.y < -6) W.rain.position.y += 6; } });
}
// ---------- Things you can buy for the stall
export const DECOR = { santan: { cost: 60 }, parol: { cost: 90 }, chimes: { cost: 120 }, radio: { cost: 150 }, flags: { cost: 180 }, bowl: { cost: 240 }, lamp: { cost: 300 }, pillow: { cost: 360 } };
function decorBuild() {
  const D = W.decor = {};
  D.santan = bake(b => { b.tube(.16, .15, .3, '#e8eef0', [0, .15, 0]); b.tube(.163, .158, .15, TEAL, [0, .15, 0]); for (let i = 0; i < 7; i++) b.ball(.12, i % 2 ? '#6fb566' : '#86c778', [Math.cos(i * .9) * .13, .4 + (i % 3) * .07, Math.sin(i * .9) * .13], undefined, undefined, 8); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) b.ball(.035, i % 2 ? '#ff6f6f' : '#ff9a5c', [Math.cos(i * 1.3) * .15 + Math.cos(j * 1.26) * .045, .57 + (i % 2) * .08, Math.sin(i * 1.3) * .15 + Math.sin(j * 1.26) * .045], undefined, undefined, 6); });
  D.santan.position.set(1.98, .98, -.72); D.santan.scale.setScalar(1.15);
  D.parol = bake(b => { for (const z of [-.09, .02]) b.star(.36, .07, '#ffcf5e', [0, 0, z]); b.star(.24, .24, '#ff8a6b', [0, 0, -.12]); b.ball(.09, '#fff6c8', [0, 0, 0], [1, 1, 1.9]); for (const x of [-1, 1]) { b.cone(.05, .1, 6, '#7cc6b8', [x * .2, -.34, 0], [PI, 0, 0]); for (let i = -1; i < 2; i++) b.box(.02, .28, .012, .003, ['#ff8fa8', '#ffcf5e', '#7cc6b8'][i + 1], [x * .2 + i * .035, -.52, 0], [0, 0, i * .12]); } b.tube(.01, .01, .3, '#6b4a55', [0, .48, 0]); }, glow, false); D.parol.position.set(-1.55, 2.62, -1.02);
  D.chimes = bake(b => { b.tube(.2, .2, .035, WOOD, [0, 0, 0]); b.tube(.01, .01, .3, '#6b4a55', [0, .15, 0]); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const a = i * PI / 3; b.tube(.058, .058, .014, ['#fff4e6', '#ffe0ea', '#e2f3f7'][(i + j) % 3], [Math.cos(a) * .16, -.12 - j * .125, Math.sin(a) * .16], [PI / 2, 0, a], undefined, 10); } }, wet, false); D.chimes.position.set(1.5, 2.85, -1.02);
  D.radio = bake(b => { b.box(.56, .36, .2, .06, '#f2a65c', [0, .2, 0]); b.box(.5, .13, .02, .01, '#fff3df', [0, .29, .1]); b.box(.5, .13, .02, .01, '#fff3df', [0, .29, -.1]); for (const z of [.1, -.1]) { for (const x of [-.14, .14]) { b.tube(.075, .075, .03, '#6b4a55', [x, .13, z], [PI / 2, 0, 0]); b.tube(.03, .03, .04, '#ffcf5e', [x, .13, z], [PI / 2, 0, 0], undefined, 8); } b.box(.02, .1, .03, .005, CORAL, [.06, .29, z]); } b.tube(.008, .008, .4, '#b9c4c8', [.22, .55, 0], [0, 0, -.4]); b.ball(.02, '#b9c4c8', [.3, .74, 0]); }); D.radio.position.set(-1.98, .98, -.72);
  D.flags = bake(b => { const at = u => [-2.1 + 4.2 * u, -.7 * u * (1 - u), 0]; b.pipe([0, .25, .5, .75, 1].map(at), .012, '#fff', 10); for (let i = 0; i < 13; i++) { const p = at((i + .5) / 13); b.shape([[-.13, 0], [.13, 0], [.13, -.22], [0, -.14], [-.13, -.22]], .012, [CORAL, BUTTER, '#7cc6b8', '#f7a9b8', '#8db9ea'][i % 5], p); } }, clay, false); D.flags.position.set(0, 3.42, -1.12);
  D.bowl = new T.Group(); D.bowl.add(bake(b => { b.tube(.17, .2, .05, TEAL, [0, .03, 0]); for (let i = 0; i < 7; i++) b.ball(.04, ['#f7a9b8', '#8db9ea', BUTTER][i % 3], [Math.cos(i) * .1, .1, Math.sin(i) * .1], undefined, undefined, 6); b.pipe([[-.1, .1, 0], [-.13, .22, .02], [-.08, .33, 0]], .015, '#6fb566', 6); })); const gl = new T.Mesh(new T.SphereGeometry(.25, 18, 12), new T.MeshPhongMaterial({ color: '#bfe9f4', transparent: true, opacity: .34, shininess: 90, depthWrite: false })); gl.position.y = .28; const gf = bake(b => { b.ball(.06, '#ff9a3c', [0, 0, 0], [1.4, 1, .7]); b.cone(.05, .09, 3, '#ffb84f', [-.11, 0, 0], [0, 0, -PI / 2], [1, 1, .4]); b.ball(.013, '#3a2430', [.05, .02, .035]); }); D.bowl.add(gf, gl); D.bowl.position.set(-1.98, .98, .1);
  D.lamp = new T.Group(); D.lamp.add(bake(b => { b.tube(.01, .01, .5, '#6b4a55', [0, .45, 0]); b.ring(.2, .02, WOOD2, [0, .2, 0], [PI / 2, 0, 0]); b.ring(.2, .02, WOOD2, [0, -.2, 0], [PI / 2, 0, 0]); for (let i = 0; i < 8; i++) { const a = i * PI / 4; b.box(.02, .4, .02, .005, WOOD2, [Math.cos(a) * .2, 0, Math.sin(a) * .2]); } }), new T.Mesh(new T.SphereGeometry(.21, 14, 10), new T.MeshBasicMaterial({ color: '#ffedbd' }))); D.lamp.position.set(.75, 2.75, -1.0);
  D.pillow = bake(b => { b.lathe([[0, -.62], [.1, -.55], [.2, -.25], [.23, .1], [.17, .42], [0, .6]], '#8db9ea', [0, .24, 0], [0, 0, -PI / 2], [1, 1, .8]); b.shape([[0, .05], [-.3, .24], [-.2, 0], [-.3, -.24], [0, -.05]], .08, '#5f93c9', [-.55, .24, -.04]); for (const z of [-1, 1]) { b.ball(.05, '#fff', [.4, .3, z * .1]); b.ball(.03, '#3a2430', [.42, .3, z * .135]); b.ring(.045, .012, CORAL, [.5, .2, z * .06], [0, 0, PI], undefined, PI, 6); } }); D.pillow.position.set(1.98, .98, .2); D.pillow.rotation.y = -1.25; D.pillow.scale.setScalar(.72);
  for (const k in D) { D[k].visible = false; W.stall.add(D[k]); }
  every((dt, t) => { gf.position.set(Math.cos(t * .9) * .11, .27 + Math.sin(t * 1.3) * .04, Math.sin(t * .9) * .11); gf.rotation.y = -t * .9 - PI / 2; if (calm) return; D.parol.rotation.y = Math.sin(t * .9) * .35; D.chimes.rotation.y = t * .3; D.chimes.rotation.z = Math.sin(t * 1.3) * .06; });
}
// Small tools held by the thumb
export function fan() { // paper strips on a stick, for flies
  const g = new T.Group(), a = new T.Group(), b = new T.Group(), c = [CORAL, BUTTER, '#7cc6b8', '#f7a9b8', '#8db9ea'];
  g.add(bake(q => { q.tube(.025, .03, 1.1, '#e3bb7a', [0, -.5, 0]); q.ball(.05, CORAL, [0, .06, 0]); }));
  for (const [grp, z, o] of [[a, .02, 0], [b, -.02, .5]]) { grp.add(bake(q => { for (let i = 0; i < 7; i++) { const w = (i - 3 + o) * .27; q.pipe([[0, .05, z], [Math.sin(w) * .25, .05 + Math.cos(w) * .3, z], [Math.sin(w) * .62, .05 + Math.cos(w) * .5, z + .02], [Math.sin(w * 1.15) * .85, .02 + Math.cos(w * 1.15) * .52, z]], .034, c[(i + (o ? 2 : 0)) % 5], 8); } })); g.add(grp); }
  g.sway = v => { a.rotation.z = v; b.rotation.z = v * .6; }; return g;
}
export const fly = () => { const g = new T.Group(); g.add(bake(b => { b.ball(.075, '#5a4a6a', [0, 0, 0], [1.25, 1, 1], undefined, 10); b.ball(.055, '#6d5a80', [.09, .02, 0], undefined, undefined, 8); for (const z of [-1, 1]) { b.ball(.028, '#fff', [.125, .045, z * .032], undefined, undefined, 6); b.ball(.014, '#3a2430', [.148, .048, z * .034], undefined, undefined, 6); } }, clay, false)); g.w = [-1, 1].map(z => { const m = bake(b => b.ball(.075, '#eaf6fb', [-.02, .03, z * .075], [1.1, .16, .7], undefined, 8), clay, false); g.add(m); return m; }); return g; };
export const brush = () => bake(b => { b.box(.5, .1, .24, .05, WOOD, [0, .14, 0]); b.box(.44, .12, .19, .03, '#fff3df', [0, .05, 0]); b.box(.3, .1, .09, .04, TEAL, [0, .22, 0]); });
export const sponge = () => bake(b => { b.box(.52, .2, .36, .08, '#ffd45e', [0, .1, 0]); b.box(.52, .07, .36, .03, '#76b96f', [0, .02, 0]); for (let i = 0; i < 6; i++) b.ball(.03, '#efb93c', [-.17 + i * .07, .2, (i % 3 - 1) * .1], [1, .3, 1], undefined, 6); });
export const chili = () => bake(b => { for (let i = 0; i < 4; i++) { b.pill(.045, .22, i % 2 ? '#7fbf5e' : '#5aa85c', [-.1 + i * .07, .05, 0], [PI / 2, 0, -.3 + i * .2]); b.tube(.012, .012, .08, '#4c8a4a', [-.1 + i * .07, .07, -.17], [PI / 2, 0, 0], undefined, 6); } for (let i = 0; i < 3; i++) b.ball(.085, '#8fcf6b', [.24, .07, -.1 + i * .12], [1, .9, 1.1], undefined, 8); });
const news = lettered(256, 256, x => { x.fillStyle = '#f4ecdc'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#6d6470'; x.font = `800 30px ${FONT}`; x.fillText(word('BALITANG PALENGKE'), 6, 32, 244); x.fillStyle = '#b9afae'; for (let c = 0; c < 3; c++) for (let i = 0; i < 24; i++) if (!(c === 1 && i < 9)) x.fillRect(8 + c * 82, 46 + i * 9, 66 + (i * 7 % 9), 4); x.fillStyle = '#d9c6b4'; x.fillRect(90, 46, 74, 74); });
export function wrapper() { // newspaper with two flaps, then a tidy bundle
  const g = new T.Group(), mat = Object.assign(new T.MeshLambertMaterial({ map: news.map, side: T.DoubleSide }), { userData: { again: news.again } }), sheet = (w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.rotation.x = -PI / 2; m.receiveShadow = m.castShadow = true; return m; };
  g.add(sheet(1.7, 1.5)); g.flaps = [-1, 1].map(s => { const f = new T.Group(), m = sheet(.95, 1.5); f.position.set(s * .85, .004, 0); m.position.x = s * .475; f.add(m); g.add(f); return f; });
  g.pack = new T.Group(); const body = new T.Mesh(new T.SphereGeometry(.5, 18, 10), mat); body.scale.set(1.75, .52, .72); body.castShadow = true; g.pack.add(body, bake(b => { b.ring(.375, .018, CORAL, [0, 0, 0], [0, PI / 2, 0], [1, .74, 1]); b.ring(.88, .018, CORAL, [0, 0, 0], [0, 0, 0], [1, .3, 1]); for (const s of [-1, 1]) b.ring(.09, .018, CORAL, [s * .09, .29, 0], [PI / 2.4, 0, 0], [1.2, .8, 1]); })); g.pack.position.y = .26; g.pack.visible = false; g.add(g.pack); return g;
}
export const grime = i => bake(b => { const c = ['#a9cfd8', '#c9b9a0', '#b5d3c4'][i % 3]; b.ball(.2, c, [0, 0, 0], [1.2, .07, .9], undefined, 12); b.ball(.12, c, [.2, 0, .08], [1.1, .08, 1]); b.ball(.08, c, [-.22, 0, -.06], [1, .1, 1]); for (let q = 0; q < 5; q++) b.tube(.03, .03, .012, '#f0fbff', [Math.cos(q * 1.9) * .13, .02, Math.sin(q * 1.9) * .1], undefined, undefined, 8); }, wet, false);
export function priceTag(text, col) { const g = new T.Group(); g.add(bake(b => { b.box(.56, .3, .03, .03, col, [0, .42, 0]); b.tube(.012, .012, .34, WOOD2, [0, .15, 0], undefined, undefined, 6); }, clay, false)); const q = sign(.52, .26, text, '#fff', null, 104); q.position.set(0, .42, .018); g.add(q); return g; }
