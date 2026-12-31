// Closed places in the marketplace: a dusty cover with a sign that says what is under it and what opens it.
import * as T from '../core/three.js';
import { bake, clay, sign } from '../core/bag.js';
import { scene, tween, wait } from '../core/stage.js';
import { roadside } from './road.js';
import { LOTS, SHUT, BILAO, closed } from '../data/lots.js';
import { num, peso } from '../data/goals.js';
const PI = Math.PI, DUST = ['#d3c3af', '#c6b49f'], ROPE = '#a9744f';
const cover = (w, d, h) => bake(b => {
  b.box(w, h, d, .28, DUST[0], [0, h / 2, 0]); b.box(w * .5, .22, d * .6, .1, DUST[0], [w * .1, h + .05, 0]);
  const side = (n, len, f) => { for (let i = 0; i < n; i++) b.box(...f(-len / 2 + len * (i + .5) / n, len / n, i)); };
  side(Math.round(w / .5), w - .3, (x, s, i) => [s * .55, h * .86, .1, .05, DUST[i % 2], [x, h * .43, d / 2 + .02]]); side(Math.round(w / .5), w - .3, (x, s, i) => [s * .55, h * .86, .1, .05, DUST[i % 2], [x, h * .43, -d / 2 - .02]]);
  side(Math.round(d / .5), d - .3, (z, s, i) => [.1, h * .86, s * .55, .05, DUST[i % 2], [-w / 2 - .02, h * .43, z]]); side(Math.round(d / .5), d - .3, (z, s, i) => [.1, h * .86, s * .55, .05, DUST[i % 2], [w / 2 + .02, h * .43, z]]);
  b.box(w + .22, .08, d + .22, .03, ROPE, [0, h * .62, 0]); b.box(.8, .03, .7, .02, '#e7b98f', [-w * .22, h + .02, d * .2], [0, .4, 0]); b.box(.6, .03, .6, .02, '#9fc3bd', [w * .3, h + .02, -d * .24], [0, -.3, 0]);
}, clay);
const post = (l, k) => { const g = new T.Group(); g.add(bake(b => { b.box(2.1, 1.02, .08, .1, '#fff3df', [0, .5, 0]); b.box(2.22, 1.14, .05, .12, ROPE, [0, .5, -.03]); }, clay, false)); const a = sign(1.95, .48, l.sign, '#8a5a44', null, 96), p = sign(1.7, .44, l.at > 9e5 ? peso(l.at) : '₱' + num(l.at), '#fff', '#e2604f', 92); a.position.set(0, .74, .05); p.position.set(0, .27, .05); g.add(a, p); return g; };
let lots, shutters = [], spot;
function build() {
  lots = new T.Group(); lots.at = {};
  for (const k in LOTS) { const l = LOTS[k]; if (!l.w) continue; const g = new T.Group(), s = post(l, k); g.add(cover(l.w, l.d, l.h)); s.position.set(0, l.h + .1, 0); g.add(s); g.board = s; g.position.set(l.x, 0, l.z); lots.add(g); lots.at[k] = g; }
  const one = bake(b => { for (let i = 0; i < 7; i++) b.box(3.3, .24, .1, .04, i % 2 ? '#bfae9c' : '#cfbfac', [0, 1 + i * .23, 0]); b.box(.5, .1, .14, .03, ROPE, [0, 1.05, .04]); b.box(3.36, .1, 1.5, .03, '#cfbfac', [0, 1, -.72]); }, clay, false);
  shutters = SHUT.map(([x, z]) => { const m = one.clone(); m.position.set(x, 0, z + .9); lots.add(m); return m; });
  scene.add(lots);
}
// az: where the camera looks from, so the signs face the player
export function openLots(W, S, az = -.8) {
  if (!lots) { build(); W.lots = lots; } lots.visible = true;
  for (const k in lots.at) { const g = lots.at[k]; g.visible = !LOTS[k].open(S); g.scale.setScalar(1); g.position.y = 0; g.rotation.z = 0; g.board.rotation.y = az; }
  const n = closed(S); shutters.forEach((m, i) => { m.visible = i < n; }); for (const m of W.town?.keep || []) m.shut = SHUT.slice(0, n).some(([x, z]) => Math.abs(m.position.x - x) < 1.2 && Math.abs(m.position.z - z) < 1.5);
}
// The cover comes off. Resolves when the place can be seen
export async function lift(k) { const g = lots.at[k]; g.visible = true; await tween(g.scale, { y: 1.08 }, 220, 'out'); tween(g.rotation, { z: .5 }, 800, 'in'); tween(g.scale, { x: .5, y: .3, z: .5 }, 800, 'in'); await tween(g.position, { y: 7 }, 800, 'in'); g.visible = false; await wait(60); }
// The bilao outside the gate, for Chapter 1
export function openSpot(W) {
  if (!spot) {
    spot = new T.Group(); spot.add(bake(b => {
      roadside(b); b.box(9.5, .05, 7.4, .02, '#ecd2ae', [-.2, -.03, .8]); b.box(.4, .3, 19, .06, '#f8ead0', [6.2, .05, 6]); b.box(4.2, .05, 60, .01, '#a79bb0', [8.6, -.05, 6]); for (let i = 0; i < 14; i++) b.box(.16, .03, 1.2, .01, '#fff3df', [8.6, -.02, -20 + i * 4]);
      b.box(.4, .8, 60, .1, '#f3dcc0', [11, .1, 6]); b.box(30, .06, 70, .01, '#7fc4d6', [26.3, -.05, 6]); for (let i = 0; i < 18; i++) b.box(.1, .02, 1.4, .01, '#d8f1f2', [12 + i * 2.3 % 9, 0, -16 + i * 2.7]);
    }, clay)); spot.position.set(...BILAO); scene.add(spot); W.spot = spot;
  }
  spot.visible = true;
}
