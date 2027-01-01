// The fair's own small island: the bridge that leads there, the road and the parking area.
import * as T from '../core/three.js';
import { bake, glow, clay, FONT } from '../core/bag.js';
import * as K from '../toy/kit.js';
import { S } from '../core/state.js';
const PI = Math.PI, C = { cream: '#FFF6E6', stone: '#F3E3CC', stoneD: '#D9C3A6', coral: '#F58A74', blue: '#4A90E2', teal: '#5DB8AE', wood: '#D39A62', woodD: '#A86F45', butter: '#FFD169', ink: '#5A4048', leaf: '#74C07E', road: '#C9BDB8', pink: '#F3A6B8' }, cs = [C.coral, C.butter, C.teal, C.blue, C.leaf, C.pink];
export const A = 49, E = 83.2, Z = 8, RISE = 2.3, LOT = [107, 14.9], SLOTS = 10;
export const deck = x => { const k = Math.max(0, Math.min(1, (x - A) / (E - A))); return Math.sin(k * PI) * RISE; };
const text = (w, h, s, col) => { const c = document.createElement('canvas'); c.width = w * 100; c.height = h * 100; const g = c.getContext('2d'); g.fillStyle = col; g.beginPath(); g.roundRect(0, 0, c.width, c.height, c.height * .28); g.fill(); g.fillStyle = '#fff3d9'; g.beginPath(); g.roundRect(8, 8, c.width - 16, c.height - 16, c.height * .22); g.fill(); g.fillStyle = C.ink; g.font = `800 ${c.height * .56}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, c.width / 2, c.height * .54); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t, transparent: true })); };
function car(b, c, top) { b.box(3, .62, 1.56, .26, c, [0, .66, 0]); b.box(1.75, .62, 1.36, .25, '#D6F0F3', [-.15, 1.18, 0]); b.box(1.6, .16, 1.38, .07, top, [-.15, 1.52, 0]); for (const s of [-1, 1]) { for (const x of [-.92, .92]) { b.tube(.34, .34, .24, C.ink, [x, .34, s * .7], [PI / 2, 0, 0], undefined, 10); b.tube(.15, .15, .27, C.cream, [x, .34, s * .7], [PI / 2, 0, 0], undefined, 8); } b.ball(.13, '#FFF3C4', [1.48, .72, s * .5], [.5, 1, 1], undefined, 7); } }
function bridge(b) {
  const n = 36, w = (E - A) / n;
  for (let i = 0; i < n; i++) { const x = A + (i + .5) * w, y = deck(x), r = Math.atan2(deck(x + .5) - deck(x - .5), 1); b.box(w * 1.04, .22, 4.4, .05, C.road, [x, y + .02, Z], [0, 0, r]); for (const s of [-1, 1]) { b.box(w * .93, .26, 1.3, .06, i % 2 ? C.wood : '#DDA871', [x, y + .1, Z + s * 2.85], [0, 0, r]); } if (i % 3 === 1) b.box(w * .7, .02, .18, .01, C.cream, [x, y + .14, Z], [0, 0, r]); }
  for (const s of [-1, 1]) {
    const line = h => [...Array(13)].map((_, i) => { const x = A + (E - A) * i / 12; return [x, deck(x) + h, Z + s * 3.45]; });
    b.pipe(line(-.12), .3, C.teal, 30); b.pipe(line(1.22), .13, C.cream, 30); b.pipe(line(.72), .07, C.cream, 30);
    for (let i = 0; i <= 18; i++) { const x = A + (E - A) * i / 18, y = deck(x); b.box(.2, 1.2, .2, .07, C.cream, [x, y + .64, Z + s * 3.45]); b.ball(.15, cs[i % 6], [x, y + 1.38, Z + s * 3.45], undefined, undefined, 8); }
    for (const k of [.18, .5, .82]) { const x = A + (E - A) * k, y = deck(x); b.tube(.07, .09, 2.9, C.woodD, [x, y + 1.9, Z + s * 3.5], undefined, undefined, 7); b.star(.5, .16, k === .5 ? C.coral : C.butter, [x, y + 3.5, Z + s * 3.5]); }
  }
  for (const k of [.2, .4, .6, .8]) { const x = A + (E - A) * k, y = deck(x); b.box(1.5, y + 1.5, 5.6, .35, C.stone, [x, (y - 1.7) / 2, Z]); b.box(2, .5, 6.3, .2, C.stoneD, [x, -.72, Z]); b.box(1.8, .3, 6.1, .12, C.stoneD, [x, y - .28, Z]); }
  for (const x of [A - .3, E + .3]) for (const s of [-1, 1]) { b.box(1.3, 2, 1.3, .22, C.stone, [x, .9, Z + s * 3.9]); b.box(1.55, .28, 1.55, .1, C.coral, [x, 1.98, Z + s * 3.9]); b.lathe([[.3, 0], [.55, .5], [.5, .55], [0, .5]], C.teal, [x, 2.1, Z + s * 3.9], undefined, undefined, 10); for (let i = 0; i < 5; i++) b.ball(.24, i % 2 ? C.leaf : cs[i], [x + Math.cos(i * 1.3) * .3, 2.75, Z + s * 3.9 + Math.sin(i * 1.3) * .3], undefined, undefined, 7); }
}
function arch(b) { for (const s of [-1, 1]) b.tube(.2, .26, 5.6, C.cream, [A - .3, 2.9, Z + s * 3.9], undefined, undefined, 10); b.box(.5, 1.5, 8.6, .22, C.wood, [A - .3, 5.9, Z]); for (let i = 0; i < 9; i++) b.ball(.2, cs[i % 6], [A - .3, 6.75, Z - 3.8 + i * .95], undefined, undefined, 8); }
const X = i => LOT[0] - 15.2 + i * 3.38;
function lot(b) {
  const [x, z] = LOT; b.box(35.4, .3, 8.2, .12, C.stone, [x, .0, z]); b.box(34.8, .1, 7.6, .04, '#B9B3BA', [x, .14, z]); b.box(6, .1, 2.2, .03, '#B9B3BA', [x - 12, .14, z - 4.6]); b.box(6, .1, 2.2, .03, '#B9B3BA', [x + 12, .14, z - 4.6]);
  for (let i = 0; i <= SLOTS; i++) b.box(.15, .03, 4, .01, '#fff', [X(i) - 1.69, .2, z + 1.6]); for (let i = 0; i < SLOTS; i++) b.box(1.9, .24, .34, .1, C.butter, [X(i), .3, z + 3.5]);
  for (const s of [-1, 1]) b.at([x + s * 3.2, .2, z - 2.2], undefined, undefined, () => { b.box(1.6, .02, .2, .01, '#fff', [0, 0, 0]); b.cone(.32, .7, 3, '#fff', [1, 0, 0], [0, 0, -PI / 2], [1, 1, .05]); });
  for (let i = 0; i < 12; i++) { const u = x - 16.8 + i * 3.05; if (Math.abs(Math.abs(u - x) - 12) > 3.3) { b.ball(.62, i % 2 ? C.leaf : '#8ccf90', [u, .35, z - 4.5], [1.3, .8, .8], undefined, 8); b.ball(.13, cs[i % 6], [u + .2, .8, z - 4.2], undefined, undefined, 6); } }
  b.tube(.1, .12, 3.4, C.cream, [x - 16.4, 1.7, z - 3.4], undefined, undefined, 8); b.box(1.7, 1.7, .22, .25, C.blue, [x - 16.4, 3.9, z - 3.4]);
}
let all, park, signs = [], lang = '', fleet = [];
const bag = fn => bake(fn, clay, true, true);
export function fairIsle() {
  if (all) return all; all = new T.Group(); park = new T.Group(); park.visible = false; all.add(bag(bridge), bag(arch), park); park.add(bag(lot));
  const p = text(1.3, 1.3, 'P', '#4A90E2'); p.position.set(LOT[0] - 16.4, 3.9, LOT[1] - 3.27); park.add(p);
  const look = [C.coral, 'jeep', C.butter, C.blue, 'trike', C.leaf, 'jeep', C.pink, '#fffaf0', C.teal], spot = [4, 1, 6, 8, 3, 0, 7, 2, 9, 5];
  look.forEach((c, i) => { const m = c[0] === '#' ? bag(b => b.at([0, 0, 0], [0, PI, 0], undefined, () => car(b, c, c === '#fffaf0' ? C.blue : C.cream))) : K.piece(c), g = new T.Group(); g.add(m); m.scale.setScalar(c === 'jeep' ? .98 : c === 'trike' ? 1.25 : 1); m.rotation.y = c[0] === '#' ? PI : 0; g.visible = false; park.add(g); fleet.push({ g, i, x: X(spot[i]), k: 0, on: false, r: 0 }); });
  for (const [k, l] of [['palm', [[82.5, -20, 0], [84, 17, 1], [131, 17, 2], [132.5, 2, 3], [95, 21, 1.5], [119, 21, 4], [107, 21.5, .7], [132, -20, 2.4]]], ['lamp', [[86, 12], [128, 12], [46, 12.4], [46, 3.6]]], ['parasol', [[90, 20.4, 0], [113, 20.6, 1], [125, 20, 2]]]]) all.add(K.many(k, l.map(([x, z, r = 0]) => [x, z, r, k === 'lamp' ? .1 : 0, k === 'palm' ? 1.5 : 1.35])));
  words(); return all;
}
function words() { if (lang === S.lang) return; lang = S.lang; for (const s of signs) { s.removeFromParent(); s.material.map.dispose(); } signs = [-.58, -.02].map((d, i) => { const m = text(8, 1.15, S.lang === 'tl' ? 'PERYA SA BAYBAYIN' : 'SEASIDE FUN FAIR', '#c9553f'); m.position.set(A - .3 + (i ? .28 : -.28), 5.9, Z); m.rotation.y = i ? PI / 2 : -PI / 2; all.add(m); return m; }); }
// What the player has bought so far
export function dress(parking) { fairIsle(); words(); park.visible = parking; }
export function sample() { const g = new T.Group(); g.add(bag(b => { b.box(4.4, .12, 3, .05, '#B9B3BA', [0, .06, 0]); for (const s of [-1, 1]) b.box(3.4, .03, .14, .01, '#fff', [0, .13, s * 1.2]); b.at([.3, .12, 0], undefined, undefined, () => car(b, C.coral, C.cream)); b.tube(.08, .1, 2.2, C.cream, [-1.7, 1.2, -1], undefined, undefined, 8); b.box(1.1, 1.1, .16, .2, C.blue, [-1.7, 2.5, -1]); })); const p = text(.9, .9, 'P', '#4A90E2'); p.position.set(-1.7, 2.5, -.9); g.add(p); return g; }
// n cars want a place. They come over the bridge, park, and drive home the same way
const way = [[c => 40, 8.95], [c => LOT[0] - 12, 8.95], [c => LOT[0] - 12, 12.7], [c => c.x, 12.7], [c => c.x, 16.3]], back = [[c => 40, 7.05], [c => LOT[0] - 12, 7.05], ...way.slice(2)];
let warm = 0, gap = 0; export const fresh = () => { warm = 1; }; // just opened: everybody still has to come
export function cars(dt, n) {
  if (!warm) { warm = 1; for (const c of fleet) if (c.i < n) { c.k = 1; c.on = true; c.r = -PI / 2; } } gap -= dt;
  for (const c of fleet) {
    const want = c.i < n; if (c.on !== want && (c.k <= 0 || c.k >= 1)) { if (gap <= 0) { c.on = want; gap = 1.9; } } c.k = Math.max(0, Math.min(1, c.k + (c.on ? dt : -dt) / 14)); c.g.visible = c.k > 0; if (!c.g.visible) continue;
    const P = (c.on ? way : back).map(([f, z]) => [f(c), z]); let L = 0; const l = P.slice(1).map((p, i) => { const q = Math.hypot(p[0] - P[i][0], p[1] - P[i][1]); L += q; return q; }); let s = c.k * L, i = 0; while (i < 3 && s > l[i]) s -= l[i++];
    const a = P[i], e = P[i + 1], k = l[i] ? Math.min(1, s / l[i]) : 1, x = a[0] + (e[0] - a[0]) * k, home = !c.on && i < 3 ? PI : 0, r = Math.atan2(e[0] - a[0], e[1] - a[1]) - PI / 2 + home, d = Math.atan2(Math.sin(r - c.r), Math.cos(r - c.r)); c.r = c.k < .01 ? r : c.r + d * Math.min(1, dt * 6);
    c.g.position.set(x, x > 84 ? .2 : x < 48 ? -.02 : deck(x) + .14, a[1] + (e[1] - a[1]) * k); c.g.rotation.set(0, c.r, 0); if (x > A && x < E) c.g.rotation.z = Math.atan2(deck(x + .5) - deck(x - .5), 1) * (home ? -1 : 1);
  }
}
