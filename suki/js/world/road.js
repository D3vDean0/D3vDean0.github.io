// Outside the market: the roadside place of Chapter 1, and the closed Stall 8 that opens at the end of Chapter 2.
import * as T from '../core/three.js';
import { Bag, bake, clay, wet, glow, sign } from '../core/bag.js';
import { scene, cam, V, every, calm } from '../core/stage.js';
const PI = Math.PI, TEAL = '#2f9a98', CORAL = '#f27d6b', CREAM = '#fff3df', WOOD = '#d79a63', WOOD2 = '#b87a4b', BUTTER = '#ffcf5e';
export const EX = -40; // Stall 8 sits far to the other side
// Six places on the banana leaf
export const LEAF = []; for (const z of [-.34, .4]) for (const x of [-.82, 0, .82]) LEAF.push(V(x, 1.1, z));
export const PAIL = V(0, .98, 1.95), ISING = V(-3.15, 0, .55), PLACE = V(0, 0, 0);

// Our place by the road and Nanay Ising's corner. Also used in the marketplace view
export function roadside(b) {
    // our place: two crates, a bilao, a banana leaf
    b.box(2.5, .8, 1.7, .05, WOOD, [0, .42, 0]); for (let i = 0; i < 3; i++) for (const z of [-.87, .87]) b.box(2.5, .17, .04, .02, i % 2 ? '#e2ab75' : '#cf9058', [0, .18 + i * .26, z]);
    b.tube(1.42, 1.3, .1, '#efd097', [0, .9, 0], undefined, [1, 1, .78], 34); b.ring(1.42, .075, '#cf9a55', [0, .97, 0], [PI / 2, 0, 0], [1, .78, 1], PI * 2, 34); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; b.box(.09, .16, .05, .015, '#d63d3d', [Math.cos(a) * 1.42, .97, Math.sin(a) * 1.42 * .78], [0, -a + PI / 2, 0]); }
    b.shape([[-1.15, 0], [-.75, .5], [0, .66], [.8, .5], [1.18, .06], [.78, -.48], [0, -.64], [-.78, -.48]], .03, '#7fbf5e', [0, .97, 0], [-PI / 2, 0, 0], undefined, true); b.box(2.2, .02, .05, .01, '#a7d683', [0, 1.012, 0]); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) b.box(.02, .012, .42, .004, '#6cab4e', [-.85 + i * .24, 1.006, s * .26], [0, s * .35, 0]);
    // work crate behind it
    b.box(3.6, .12, 1.95, .05, WOOD, [0, .88, 2.32]); b.box(3.4, .8, 1.7, .05, '#cf9058', [0, .41, 2.3]); for (let i = 0; i < 9; i++) b.box(.3, .8, .05, .02, i % 2 ? '#e2ab75' : '#c98a55', [-1.5 + i * .375, .41, 3.17]);
    // Nanay Ising's corner: stool, bilao, big umbrella
    b.at([-3.15, 0, .3], null, null, () => { b.box(1.5, .5, 1.1, .05, '#c98a55', [.05, .25, -.75]); b.tube(.85, .78, .07, '#efd097', [.05, .55, -.75], undefined, [1, 1, .75], 26); b.ring(.85, .05, '#cf9a55', [.05, .6, -.75], [PI / 2, 0, 0], [1, .75, 1], PI * 2, 26); for (let i = 0; i < 5; i++) b.ball(.17, ['#8f9a86', '#cfd3bf'][i % 2], [-.42 + i * .24, .66, -.75 + (i % 2) * .16], [1.7, .6, .7], [0, i * .4, 0], 10); b.tube(.05, .05, 3.6, WOOD2, [-.95, 1.8, -.1]); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; b.shape([[0, 0], [1.75, -.545], [1.75, .545]], .03, [CORAL, CREAM][i % 2], [-.95, 3.62, -.1], [-PI / 2 + .0, .24, a]); } b.ball(.1, BUTTER, [-.95, 3.68, -.1]); });
    // Tagpi's mat
    b.box(.95, .05, .85, .02, '#f7a9b8', [2.75, .39, -.15]); b.box(.8, .36, .7, .04, WOOD, [2.75, .18, -.15]);
}
export function buildRoad(W) {
  const g = new T.Group();
  g.add(bake(b => {
    // pavement, road, sea wall, sea
    b.box(30, .2, 9.4, .02, '#ecd2ae', [0, -.1, 1.9]); for (let i = -7; i < 8; i++) for (let j = 0; j < 4; j++) if ((i * 5 + j * 3) % 4 === 0) b.box(1.5, .02, 1.5, .01, '#f3dfc0', [i * 1.7, .003, -1.8 + j * 1.8]);
    b.box(30, .22, .34, .06, '#f8ead0', [0, -.03, -2.85]); b.box(30, .1, 4.6, .01, '#a79bb0', [0, -.16, -5.2]); for (let i = -6; i < 7; i++) b.box(1.1, .02, .16, .01, '#fff3df', [i * 2.3, -.1, -5.2]);
    b.box(30, .75, .4, .1, '#f3dcc0', [0, .1, -7.8]); b.box(30, .12, .55, .05, CORAL, [0, .52, -7.8]); b.box(80, .1, 30, .01, '#7fc4d6', [0, -.4, -23]); for (let i = 0; i < 26; i++) b.box(1.2 + i % 3 * .7, .02, .08, .01, '#d8f1f2', [(i * 5.3 % 26) - 13, -.33, -9.5 - (i * 2.7 % 12)]);
    for (const [x, z, s, c] of [[-3.6, -11.5, 1.1, CORAL], [3.2, -14, 1.2, '#4b9fd6']]) b.at([x, -.25, z], [0, .3, 0], [s, s, s], () => { b.shape([[-1.9, .62], [-1.5, .05], [1.5, .05], [1.9, .62], [1.55, .45], [-1.55, .45]], .5, CREAM, [0, 0, -.25]); b.box(3.1, .1, .56, .04, c, [0, .42, 0]); for (const q of [-.9, .9]) b.pipe([[q, .5, -1.1], [q, .62, 0], [q, .5, 1.1]], .035, WOOD2); for (const q of [-1.1, 1.1]) b.pill(.05, 2.7, '#e9c78d', [0, .3, q], [0, 0, PI / 2]); b.tube(.03, .03, 1.5, WOOD2, [0, 1.1, 0]); b.shape([[0, 0], [.8, .1], [0, 1]], .02, BUTTER, [.02, .75, 0]); });
    for (let i = 0; i < 4; i++) b.ball(4, ['#a9d69b', '#bfe0ab', '#9fce96', '#b4d9a0'][i], [-14 + i * 9.5, -1.4, -32], [2, .8, .5], undefined, 16);
    // coconut palms by the sea wall
    for (const [x, h] of [[-5.4, 4.4], [5.2, 4.9], [8.6, 4.1]]) { b.pipe([[x, 0, -8.4], [x + .2, h * .5, -8.45], [x + .7, h, -8.5]], .13, '#c49a6c', 8); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; b.pipe([[x + .7, h, -8.5], [x + .7 + Math.cos(a) * .9, h + .35, -8.5 + Math.sin(a) * .7], [x + .7 + Math.cos(a) * 1.75, h - .45, -8.5 + Math.sin(a) * 1.3]], .13, i % 2 ? '#6fb566' : '#86c778', 6); } for (let i = 0; i < 3; i++) b.ball(.17, '#b98a4e', [x + .55 + i * .15, h - .2, -8.3], undefined, undefined, 8); }
    roadside(b);
  }, clay, false));
  // everything behind the player: shown only when the camera looks from the street
  const gate = new T.Group(); gate.add(bake(b => {
    // the tree that shades everyone
    b.pipe([[3.3, 0, 2.2], [3.2, 1.6, 2.15], [3.45, 3.2, 2.1]], .34, '#a9744c', 8); b.pipe([[3.3, 2.2, 2.15], [2.4, 3.4, 1.9]], .16, '#a9744c', 6); for (const [x, y, z, r, c] of [[3.4, 4.6, 2.2, 1.7, '#7fbf6b'], [2, 4.3, 1.9, 1.3, '#93cd7c'], [4.8, 4.3, 2.2, 1.3, '#6fb05e'], [3.1, 5.5, 2, 1.3, '#a4d88a']]) b.ball(r, c, [x, y, z], [1.15, .72, 1], undefined, 16); b.ring(.62, .1, '#f8ead0', [3.3, .08, 2.2], [PI / 2, 0, 0]);
    // the market wall and gate
    for (const s of [-1, 1]) { b.box(8.4, 2.9, .4, .08, '#ffe0c2', [s * 6.35, 1.45, 6]); b.box(8.4, .8, .46, .06, '#8ed2cb', [s * 6.35, .4, 6]); b.box(8.6, .2, .6, .06, CORAL, [s * 6.35, 2.95, 6]); b.box(.7, 3.7, .7, .1, CREAM, [s * 2.05, 1.85, 5.95]); b.ball(.34, BUTTER, [s * 2.05, 3.95, 5.95]); }
    b.box(5, 1, .4, .14, TEAL, [0, 4.15, 5.95]); b.box(4.7, .74, .44, .1, CREAM, [0, 4.15, 5.95]); b.box(4, 3.4, .1, .02, '#c99a86', [0, 1.7, 8.6]); for (let i = 0; i < 3; i++) { b.box(1, .8, .8, .05, ['#76b96f', CORAL, '#7aa8dc'][i], [-1.25 + i * 1.25, .4, 7.9]); for (let j = 0; j < 4; j++) b.ball(.16, ['#e95f4e', '#ffcf5e', '#9bd07a'][i], [-1.5 + i * 1.25 + j * .17, .9, 7.7 + (j % 2) * .15], undefined, undefined, 8); }
    const at = u => [-5.5 + 11 * u, 4.9 - 1.3 * u * (1 - u), 5]; b.pipe([0, .25, .5, .75, 1].map(at), .012, '#fff', 10); for (let i = 0; i < 18; i++) { const p = at((i + .5) / 18); b.shape([[-.13, 0], [.13, 0], [0, -.27]], .012, [CORAL, BUTTER, '#7cc6b8', '#f7a9b8', '#8db9ea'][i % 5], p); }
    for (let i = 0; i < 4; i++) b.ball(.09, '#fff0b5', [-1.5 + i, 3.5, 5.7], undefined, undefined, 8);
  }, clay, false)); g.add(gate); every(() => { gate.visible = cam.position.z < 1.5; });
  const s1 = sign(4.3, .62, 'PALENGKE NG STA. MARILAG', '#1f7f80', null, 72); s1.position.set(0, 4.17, 5.72); s1.rotation.y = PI; gate.add(s1);
  // a jeepney rolls by now and then
  const jeep = bake(b => { b.box(3.4, 1, 1.5, .16, '#e9564a', [0, 1, 0]); b.box(3, .75, 1.4, .1, '#fbeccb', [-.15, 1.75, 0]); b.box(3.5, .16, 1.6, .06, BUTTER, [-.1, 2.2, 0]); b.box(.9, .7, 1.3, .14, '#e9564a', [2, .85, 0]); b.box(3.42, .14, 1.54, .02, BUTTER, [0, 1.02, 0]); b.box(3.42, .1, 1.54, .02, TEAL, [0, .78, 0]); for (let i = 0; i < 4; i++) b.box(.52, .44, 1.44, .03, '#9fd6e2', [-1.25 + i * .66, 1.78, 0]); for (const x of [-1.05, 1.6]) for (const z of [-.72, .72]) { b.tube(.4, .4, .22, '#4a3a48', [x, .4, z], [PI / 2, 0, 0], undefined, 18); b.tube(.18, .18, .24, '#e8eef0', [x, .4, z], [PI / 2, 0, 0], undefined, 12); } b.ball(.13, '#fff6c8', [2.44, .95, .4]); b.ball(.13, '#fff6c8', [2.44, .95, -.4]); b.box(.1, .5, .9, .03, '#e8eef0', [2.44, .8, 0]); }, clay, false);
  jeep.position.set(-16, -.1, -5.1); g.add(jeep); W.jeep = jeep; let gap = 4; every((dt, t) => { if (!g.visible || calm) return; if (gap > 0) { gap -= dt; return; } jeep.position.x += dt * 3.2; jeep.position.y = -.1 + Math.abs(Math.sin(t * 9)) * .025; if (jeep.position.x > 17) { jeep.position.x = -17; gap = 9; } });
  g.visible = false; scene.add(g); W.road = g;
}

export function buildEight(W) {
  const g = new T.Group(), l = new Bag();
  g.add(bake(b => {
    b.box(16, .2, 14, .02, '#e6c3a0', [0, -.1, 1]); for (let i = -4; i < 5; i++) for (let j = -2; j < 4; j++) if ((i * 7 + j * 5) % 3 === 0) b.box(1.4, .02, 1.4, .01, '#eed0b0', [i * 1.5, .003, j * 1.5]);
    for (const s of [-1, 1]) { b.box(3, 4.4, .5, .08, s < 0 ? '#ffe8c8' : '#fbe3d6', [s * 3.9, 2.2, -1.6]); b.box(.4, 4, .6, .08, CREAM, [s * 2.35, 2, -1.5]); b.box(2.6, .9, 1, .05, s < 0 ? '#f2a65c' : '#86b7e6', [s * 3.9, .45, -.9]); }
    b.box(5.1, .75, .7, .1, TEAL, [0, 3.95, -1.5]); b.box(4.6, 3.6, .2, .03, '#f3cfa8', [0, 1.8, -3.6]); b.box(4.4, .16, 1.3, .06, WOOD, [0, .98, -2.6]); b.box(4.3, .9, 1.1, .05, '#7cc6c0', [0, .46, -2.6]); for (let i = 0; i < 12; i++) b.box(.32, .9, .05, .02, i % 2 ? '#6cb9b3' : '#8ed2cb', [-1.98 + i * .36, .46, -2.03]);
    b.box(2.4, .08, .4, .03, WOOD2, [0, 1.95, -3.35]); b.lathe([[0, 0], [.2, 0], [.24, .28], [.2, .3]], '#e8eef0', [-.8, 1.99, -3.35]); b.tube(.12, .12, .3, CORAL, [.7, 2.14, -3.35]); b.tube(.12, .12, .24, BUTTER, [1, 2.1, -3.35]);
    b.tube(.3, .3, .1, CREAM, [2.35, 2.9, -1.17], [PI / 2, 0, 0], undefined, 24); b.ring(.3, .04, CORAL, [2.35, 2.9, -1.12]);
    const at = u => [-5 + 10 * u, 4.9 - 1.1 * u * (1 - u), .4]; b.pipe([0, .25, .5, .75, 1].map(at), .012, '#fff', 10); for (let i = 0; i < 18; i++) { const p = at((i + .5) / 18); b.shape([[-.13, 0], [.13, 0], [0, -.27]], .012, [CORAL, BUTTER, '#7cc6b8', '#f7a9b8', '#8db9ea'][i % 5], p); }
    for (let i = 0; i < 6; i++) l.ball(.085, '#fff0b5', [-1.75 + i * .7, 3.42, -1.9], undefined, undefined, 8);
  }, clay, false), new T.Mesh(l.geo(), glow));
  const eight = sign(.5, .5, '8', '#c24a3c', null, 130); eight.position.set(2.35, 2.9, -1.1); g.add(eight);
  const plate = new T.Group(); plate.add(bake(b => { b.box(2.9, .72, .1, .1, CREAM); b.box(3.05, .86, .06, .1, CORAL, [0, 0, -.03]); for (const s of [-1, 1]) b.at([s * 1.2, 0, .06], [0, 0, 0], [s, 1, 1], () => { b.ball(.12, '#4b9fd6', [0, 0, 0], [1.4, .8, .3]); b.cone(.09, .14, 3, '#4b9fd6', [-.2, 0, 0], [0, 0, -PI / 2], [1, 1, .4]); }); })); const st = sign(2, .6, 'ALING NENA', '#1f7f80', null, 92); st.position.z = .058; plate.add(st); plate.position.set(0, 2.72, -3.3); g.add(plate); W.nena = plate;
  // the shutter: slats that slide up behind the teal box
  const sh = bake(b => { for (let i = 0; i < 17; i++) b.box(4.34, .19, .08, .03, i % 2 ? '#a9bcc4' : '#bccdd3', [0, .1 + i * .205, 0]); b.box(4.34, .14, .14, .04, '#8fa3ac', [0, .07, .03]); b.box(.6, .07, .12, .03, '#7a8d96', [0, .3, .08]); for (const [x, y] of [[-1.4, 1.2], [1.1, 2.1], [.2, .8], [-.6, 2.6]]) b.ball(.2, '#c9ab95', [x, y, .035], [1.3, .7, .08], undefined, 10); }, wet); sh.position.set(0, 0, -1.55); g.add(sh); W.shutter = sh;
  g.position.x = EX; g.visible = false; scene.add(g); W.eight = g;
}
// ---------- Small things that belong to one day
export const slipper = () => bake(b => { b.shape([[-.3, .02], [-.22, .14], [0, .13], [.2, .16], [.32, .06], [.3, -.1], [.1, -.13], [-.2, -.13]], .06, '#4b9fd6', [0, 0, 0], [-PI / 2, 0, 0], undefined, true); b.pipe([[.2, .06, 0], [.08, .16, .05], [-.06, .07, .13]], .022, BUTTER, 8); b.pipe([[.2, .06, 0], [.08, .16, -.05], [-.06, .07, -.13]], .022, BUTTER, 8); });
export const soup = () => bake(b => { b.lathe([[0, 0], [.24, 0], [.46, .28], [.49, .3], [.43, .3], [.22, .05], [0, .05]], CREAM, undefined, undefined, undefined, 24); b.ring(.47, .025, TEAL, [0, .29, 0], [PI / 2, 0, 0], undefined, PI * 2, 24); b.tube(.42, .4, .02, '#f0d9a0', [0, .25, 0], undefined, undefined, 24); for (let i = 0; i < 6; i++) b.ball(.08, ['#7fbf5e', '#e95f4e', '#fff6e6'][i % 3], [Math.cos(i * 1.1) * .22, .27, Math.sin(i * 1.1) * .22], [1.3, .5, .8], undefined, 8); b.ball(.14, '#cfe6f0', [0, .28, .02], [1.6, .5, .8]); });
export const taho = () => bake(b => { b.tube(.17, .13, .42, '#ffffff', [0, .21, 0]); b.tube(.175, .16, .12, '#c9782f', [0, .4, 0]); for (let i = 0; i < 6; i++) b.ball(.04, '#fff6e6', [Math.cos(i) * .09, .47, Math.sin(i) * .09], undefined, undefined, 8); b.box(.04, .4, .03, .01, CORAL, [.08, .55, 0], [0, 0, -.25]); });
export const letter = () => bake(b => { b.box(.7, .02, .5, .008, '#fffdf4'); for (let i = 0; i < 4; i++) b.box(.5 - (i % 2) * .12, .01, .025, .003, '#9d8a94', [-.04, .014, -.15 + i * .09]); b.star(.05, .01, CORAL, [.25, .012, .17], [-PI / 2, 0, 0]); });
export const kalamansi = () => bake(b => { for (const [x, z] of [[-.13, 0], [.02, .1], [.14, -.03], [0, -.12]]) b.ball(.09, '#8fcf4f', [x, .08, z], undefined, undefined, 10); b.ball(.05, '#6fb04a', [.02, .17, 0], [1.8, .3, 1], undefined, 8); });
export const kamatis = () => bake(b => { for (const x of [-.12, .12]) { b.ball(.13, '#e95f4e', [x, .11, 0], [1, .85, 1]); b.star(.07, .015, '#5aa85c', [x, .22, 0], [-PI / 2, 0, 0]); } });
export function rainbow() { const g = new T.Group(); ['#f58a76', '#ffc06a', '#ffe58a', '#a8dc9a', '#8fc6ee', '#c3a5e2'].forEach((c, i) => { const m = new T.Mesh(new T.TorusGeometry(9 - i * .42, .22, 6, 40, PI), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .75, fog: false })); g.add(m); }); return g; }
