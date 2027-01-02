// Fish models. Built nose to +x, back to +y, the side we look at to +z.
import * as T from '../core/three.js';
import { Bag, bake, wet, clay } from '../core/bag.js';
import { FISH } from '../data/fish.js';
import { ONE } from './goods.js';
const PI = Math.PI, mix = (a, b, k) => a.clone().lerp(b, k);

function shapeOf(sp) {
  const f = FISH[sp], p = f.prof, n = p.length - 1;
  const r = u => { if (u <= 0 || u >= 1) return u <= 0 ? p[0] * .45 : p[n]; const q = u * n, i = Math.floor(q), k = q - i, s = k * k * (3 - 2 * k); return (p[i] + (p[i + 1] - p[i]) * s); };
  return { f, h: u => f.H * r(u), x: u => f.L * (.5 - u) };
}
// Point on the visible side at body position u (0 nose, 1 tail) and height v (-1 belly, 1 back)
export function skin(sp, u, v) { const s = shapeOf(sp), h = s.h(u); return [s.x(u), v * h, h * s.f.fat * Math.sqrt(Math.max(0, 1 - v * v))]; }

function body(sp, tired) {
  const { f, h, x } = shapeOf(sp), N = 20, M = 14, P = [], C = [], I = [], gray = new T.Color('#b9b0a4');
  const c = k => { const q = new T.Color(f[k]); return tired ? q.lerp(gray, .42) : q; }, back = c('back'), side = c('side'), belly = c('belly');
  for (let i = 0; i <= N; i++) { const u = i / N; for (let j = 0; j <= M; j++) { const a = j / M * PI * 2, v = Math.sin(a), r = h(u) * (i === 0 ? .5 : 1);
    P.push(x(u) + (i === 0 ? .01 : 0), v * r, Math.cos(a) * r * f.fat);
    let q = v > .05 ? mix(side, back, Math.min(1, (v - .05) / .55)) : mix(side, belly, Math.min(1, -(v - .05) / .6));
    if (f.bars && u > .3 && u < .92 && Math.sin(u * 46) > .25) q = mix(q, back, .45);
    if (f.dots && v > -.35 && u > .12 && Math.sin(u * 40 + 1) * Math.sin(a * 5 + (i % 2)) > .55) q = mix(q, new T.Color('#fff0e0'), .6);
    if (f.line && Math.abs(v - .12) < .16 && u > .28) q = mix(q, c('line'), .75);
    C.push(q.r, q.g, q.b); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const n = P.length / 3; P.push(x(0) + f.H * .1, 0, 0); C.push(side.r, side.g, side.b); for (let j = 0; j < M; j++) I.push(n, j, j + 1);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function details(b, sp, tired) {
  const f = FISH[sp], L = f.L, H = f.H, fin = tired ? '#b3aa98' : f.fin, t = -L / 2;
  if (f.tail === 'fork') b.shape([[.05, .035], [-.1, .1], [-.3, .25], [-.2, .02], [-.3, -.23], [-.1, -.09], [.05, -.035]], .025, fin, [t, 0, -.012]);
  else b.shape([[.06, .07], [-.08, .15], [-.23, .19], [-.27, 0], [-.23, -.19], [-.08, -.15], [.06, -.07]], .03, fin, [t, 0, -.015], undefined, undefined, true);
  if (sp === 'hito') for (const z of [1, -1]) for (const [y, e] of [[.02, .2], [-.05, -.02]]) { const w = skin(sp, .03, y < 0 ? -.4 : .2); b.pipe([[w[0], w[1], z * w[2]], [w[0] + .1, w[1] + e * .5, z * (w[2] + .1)], [w[0] + .15, w[1] + e - .08, z * (w[2] + .18)]], .011, fin, 5); } // whiskers
  if (sp === 'tilapia' || sp === 'lapulapu' || sp === 'hito') b.shape([[.3, 0], [.22, .13], [-.05, .17], [-.32, .15], [-.4, .02], [-.3, -.06]], .025, fin, [0, H * .84, -.012]);
  else b.shape([[.1, 0], [.02, .13], [-.06, .1], [-.13, 0]], .02, fin, [0, H * .9, -.01]);
  b.shape([[.08, 0], [-.04, -.1], [-.12, -.08], [-.1, 0]], .02, fin, [-.06, -H * .85, -.01]);
  const pf = skin(sp, .36, -.25); b.ball(.1, fin, [pf[0] - .05, pf[1], pf[2] + .015], [1.1, .5, .18], [0, -.35, .45], 8);
  // face
  for (const z of [1, -1]) {
    const e = skin(sp, .13, .3), r = sp === 'galunggong' ? .062 : .075;
    b.ball(r, tired ? '#d8d2c6' : '#ffffff', [e[0], e[1], z * (e[2] + .005)], [1, 1, .5], undefined, 12);
    b.ball(r * .68, tired ? '#a8a29a' : '#22303c', [e[0] + .006, e[1], z * (e[2] + r * .32)], [1, 1, .45], undefined, 12);
    if (!tired) b.ball(r * .24, '#ffffff', [e[0] + .024, e[1] + r * .3, z * (e[2] + r * .62)], [1, 1, .5], undefined, 8);
    else b.ball(r * 1.06, '#a59f92', [e[0], e[1] + r * .55, z * (e[2] + .012)], [1, .55, .52], undefined, 10);
    const k = skin(sp, .2, -.35); if (!tired) b.ball(.04, '#ffb7a8', [k[0], k[1], z * k[2]], [1, .7, .25], undefined, 8);
    const g = skin(sp, .275, 0); const gr = Math.min(.21, H * .72); b.ring(gr, .011, tired ? '#978e80' : f.back, [g[0] + gr * .7, 0, z * (g[2] * .93)], [0, z * .18, -PI / 2.6], [.9, 1, 1], PI * .76, 10);
  }
  const m = skin(sp, .035, -.25); b.ring(.045, .011, '#7a4a50', [m[0] + .005, m[1] + .02, m[2] * .55], [0, .7, PI + .3], [1, 1, 1], PI * .8, 8);
}
const bank = {};
// A plain fish: one mesh, used on tables and ice
export function fishMesh(sp, tired) {
  if (FISH[sp].mesh) { const g = new T.Group(), m = bake(b => { for (const [x, z] of sp === 'hipon' ? [[-.22, -.1], [.2, -.14], [0, .14]] : sp === 'pusit' ? [[-.2, 0], [.2, .04]] : [[0, 0]]) b.at([x, 0, z], [0, x * 2, 0], null, () => ONE[sp](b)); }, wet); m.rotation.x = PI / 2; g.add(m); return g; } // shrimp and squid lie in a small heap
  const k = sp + !!tired; if (!bank[k]) { const b = new Bag(); b.add(body(sp, tired), null); details(b, sp, tired); bank[k] = b.geo(); }
  const m = new T.Mesh(bank[k], wet); m.castShadow = true; return m;
}
// A fish to look at closely: its gill cover opens to show red or pale gills
export function fishClose(sp, eyesTired, gillsPale) {
  const g = new T.Group(), f = FISH[sp], H = f.H; g.add(fishMesh(sp, eyesTired));
  const p = skin(sp, .265, -.05), q = skin(sp, .2, 0);
  const inside = bake(b => { b.ball(H * .56, gillsPale ? '#8f7f72' : '#8e2231', [p[0] + .03, p[1], p[2] * .92], [.62, 1, .22]); for (let i = 0; i < 5; i++) b.ring(H * .42, .013, gillsPale ? ['#c9b9a6', '#b5a494'][i % 2] : ['#ff5a5f', '#e23848'][i % 2], [p[0] + .075 - i * .034, p[1], p[2] * .92 + H * .13], [0, 0, PI / 2 + PI * .14], [1.05, .45, .8], PI * .72, 8); }, wet, false);
  const flap = new T.Group(), c = new T.Color(f.side); if (eyesTired) c.lerp(new T.Color('#b9b0a4'), .42);
  flap.add(bake(b => { b.ball(H * .62, '#' + c.getHexString(), [-H * .36, 0, 0], [.66, 1, .17], undefined, 16); b.ball(H * .5, f.back, [-H * .34, H * .22, .006], [.58, .7, .17], undefined, 12); }, wet, false));
  flap.position.set(p[0] + H * .42, p[1], p[2] * .9 + H * .16); inside.visible = false;
  g.add(inside, flap); g.flap = flap; g.inside = inside; return g;
}
export const daing = () => bake(b => {
  for (const s of [1, -1]) b.shape([[.46, 0], [.36, .13], [.1, .22], [-.25, .17], [-.46, .04], [-.46, 0]], .035, '#e9b46a', [0, 0, 0], undefined, [1, s, 1], true);
  b.box(.86, .03, .02, .01, '#c98a45', [0, 0, .045]); for (let i = 0; i < 6; i++) for (const s of [1, -1]) b.pill(.007, .1, '#d79a52', [.24 - i * .1, s * .08, .042], [0, 0, s * .5]);
  b.shape([[0, .04], [-.17, .17], [-.12, 0], [-.17, -.17], [0, -.04]], .03, '#d79a52', [-.42, 0, 0]);
  for (const s of [1, -1]) { b.ball(.028, '#fff3dc', [.33, s * .06, .04]); b.ball(.014, '#5a3a28', [.335, s * .06, .062]); }
}, clay);
