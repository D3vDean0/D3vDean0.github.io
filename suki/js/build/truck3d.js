// The delivery truck and its crates. 4 by 2 on the grid, the front looks toward -x. Everything shares the one matte paint.
import * as T from '../core/three.js';
import * as K from '../toy/kit.js';
import { one } from '../world/goods.js';
const { C, box, ball, bead, post, round, plate, mesh } = K, PI = Math.PI;
const GLASS = '#8FD3E8', FISH = ['bangus', 'tilapia', 'galunggong', 'hito', 'pompano', 'lapulapu', 'tuna', 'hipon', 'pusit', 'tahong', 'alimango'];
const body = b => { const HQ = K.isRich();
  box(b, 1.15, .95, 1.66, .28, C.coral, [-1.3, .86, 0]); box(b, .98, .82, 1.5, .26, C.cream, [-1.2, 1.56, 0]); box(b, 1.16, .2, 1.62, .1, C.coral, [-1.2, 2, 0]);
  plate(b, 1.14, .46, GLASS, [-1.7, 1.56, 0], [0, -PI / 2, 0]); for (const s of [-1, 1]) plate(b, .58, .44, GLASS, [-1.2, 1.56, s * .756], [0, s < 0 ? PI : 0, 0]);
  box(b, .24, .2, 1.74, .09, C.butter, [-1.85, .44, 0]); for (const s of [-1, 1]) bead(b, .15, '#FFE58F', [-1.87, .95, s * .6], [.6, 1, 1]); if (HQ) box(b, .14, .26, .8, .06, C.cream, [-1.88, .72, 0]);
  box(b, 2.6, .22, 1.7, .09, C.wood2, [.62, .62, 0]); for (const s of [-1, 1]) { box(b, 2.6, .5, .14, .06, C.blue, [.62, .96, s * .8]); if (HQ) box(b, 2.64, .1, .18, .04, C.cream, [.62, 1.22, s * .8]); } box(b, .14, 1.5, 1.7, .06, C.blue, [-.62, 1.42, 0]);
  for (const s of [-1, 1]) for (const x of [-.5, 1.8]) post(b, .06, 1.1, C.cream, [x, 1.75, s * .78], undefined, 5);
  for (let i = 0; i < 6; i++) box(b, .46, .16, 1.92, .07, i % 2 ? C.cream : C.coral, [-.53 + i * .46, 2.34 + Math.sin((i + .5) / 6 * PI) * .14, 0]);
  for (const x of [-1.22, 1.15]) for (const s of [-1, 1]) { b.add(new T.CylinderGeometry(.42, .42, .32, HQ ? 18 : 10), C.ink, [x, .42, s * .72], [PI / 2, 0, 0]); round(b, .22, C.cream, [x, .42, s * .885], 8, [0, s < 0 ? PI : 0, 0]); if (HQ) bead(b, .08, C.coral, [x, .42, s * .89], [1, 1, .5]); }
};
// An open crate: ice for the fish, straw for the rest. The light one has simple goods in it
const COL = { kangkong: C.leaf2, talong: '#7a4aa8', kamatis: C.coral, kalabasa: C.butter, sibuyas: '#b0507a', bawang: C.cream, suka: C.cream, bagoong: '#a8486a', mangga: C.butter, saging: C.butter, dalanghita: '#ff9a4a', santol: '#e9b04c', okra: '#7fbf4f', sayote: '#a9d977', dilaw: '#e59a35', sitaw: '#5fa850', repolyo: '#a9dc8c', ube: '#8a5cb0', sili: C.coral, kalamansi: '#8fc94f', paminta: '#4d3d3a' };
const crateB = (k, rich) => b => { const ice = FISH.includes(k), W2 = '#E3AE74';
  for (const s of [-1, 1]) { box(b, 1.06, .44, .12, .05, C.wood, [0, .28, s * .35]); box(b, .12, .44, .74, .05, W2, [s * .48, .28, 0]); } if (rich) for (const s of [-1, 1]) box(b, 1.1, .13, .15, .05, W2, [0, .47, s * .35]);
  plate(b, .86, .6, ice ? '#DDF6FA' : C.straw, [0, .4, 0], [-PI / 2, 0, 0]);
  if (!rich || ice) for (const x of rich ? [-.3, .32] : [-.24, .05, .3]) bead(b, ice ? .15 : .17, ice ? '#7fa9c9' : COL[k] || C.coral, [x, .48, x > 0 && x < .1 ? .08 : -.03], ice ? [.7, .6, 1.7] : [1, .9, 1]);
};
const bank = {}, geo = (k, fn) => bank[k + K.level()] ||= fn();
export const truck = () => geo('truck', () => mesh(body)).clone();
export function crate(k) { const rich = K.isRich(), g = new T.Group(); g.add(geo('c' + k, () => mesh(crateB(k, rich))).clone()); if (rich) { const fish = FISH.slice(0, 7).includes(k), good = geo('g' + k, () => one(k)); for (const x of fish ? [0] : [-.25, .22]) { const o = good.clone(); o.position.set(fish ? 0 : x, .4, fish ? x * .8 : 0); o.scale.setScalar(fish ? 1.05 : .82); o.rotation.y = fish ? 0 : x; g.add(o); } } return g; }
export const tris = o => { let n = 0; o.traverse(m => { if (m.isMesh) n += (m.geometry.index?.count || m.geometry.attributes.position.count) / 3; }); return Math.round(n); };
