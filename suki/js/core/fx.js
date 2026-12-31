// Little bits that fly: sparkles, water drops, ice, scales and hearts. Two instanced pools, two draw calls.
import * as T from './three.js';
import { Bag } from './bag.js';
import { scene, every } from './stage.js';
const N = 90, d = new T.Object3D(), col = new T.Color(), pools = {};
function pool(geo, n) { const m = new T.InstancedMesh(geo, new T.MeshBasicMaterial(), n); m.frustumCulled = false; d.scale.setScalar(0); d.updateMatrix(); m.visible = false; for (let i = 0; i < n; i++) { m.setColorAt(i, col.set('#fff')); m.setMatrixAt(i, d.matrix); } m.bits = Array.from({ length: n }, () => ({ life: 0 })); m.next = 0; scene.add(m); return m; }
const KIND = {
  spark: { pool: 'star', c: ['#ffd45e', '#fff3c2', '#ffb35c'], s: .11, v: 1.7, g: -2, life: .8 },
  drop: { pool: 'ball', c: ['#9fdcf0', '#d3f3fb', '#ffffff'], s: .05, v: 1.9, g: -7, life: .65 },
  ice: { pool: 'ball', c: ['#ffffff', '#dff5fb', '#bfe9f4'], s: .055, v: 1.5, g: -7, life: .6 },
  scale: { pool: 'ball', c: ['#eaf6fb', '#c9e4ee', '#fff6d6'], s: .06, v: 2.4, g: -5, life: .75 },
  bubble: { pool: 'ball', c: ['#ffffff', '#e2f6ff', '#fbe6ff'], s: .085, v: .55, g: .7, life: 1.2 },
  heart: { pool: 'heart', c: ['#ff6f7d', '#ff9aa2', '#ffc0a8'], s: .15, v: .7, g: .9, life: 1.5 },
  coin: { pool: 'ball', c: ['#ffcf4d', '#ffe08a', '#e9b23a'], s: .07, v: 2, g: -7, life: .7 },
  dust: { pool: 'ball', c: ['#fff4e0', '#ffe7c4'], s: .1, v: .9, g: .3, life: .6 },
};
export function initFx() {
  const heart = [[0, -.9], [-.95, .15], [-.85, .75], [-.42, .85], [0, .45], [.42, .85], [.85, .75], [.95, .15]];
  pools.ball = pool(new T.IcosahedronGeometry(1, 1), N); pools.star = pool(new Bag().star(1, .3, '#fff', [0, 0, -.15], undefined, 4, .32).geo(), 40); pools.heart = pool(new Bag().shape(heart, .4, '#fff', [0, 0, -.2], undefined, undefined, true).geo(), 24);
  every(dt => { for (const k in pools) { const m = pools[k]; let any = 0; m.bits.forEach((b, i) => { if (b.life <= 0) return; any = 1; b.life -= dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const q = Math.max(0, b.life / b.full); d.position.set(b.x, b.y, b.z); d.rotation.set(0, 0, k === 'heart' ? Math.sin(b.life * 6) * .3 : b.life * 4); d.scale.setScalar(b.life <= 0 ? 0 : b.s * Math.min(1, q * 2.2)); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.visible = !!any; if (any) m.instanceMatrix.needsUpdate = true; } });
}
export function burst(kind, p, n = 8, o = {}) {
  const k = { ...KIND[kind], ...o }, m = pools[k.pool];
  for (let i = 0; i < n; i++) { const j = m.next = (m.next + 1) % m.bits.length, a = Math.random() * 6.28, u = .35 + Math.random() * .65, b = m.bits[j];
    Object.assign(b, { x: p.x + (Math.random() - .5) * (o.wide || .15), y: p.y, z: p.z + (Math.random() - .5) * (o.deep || o.wide || .15), vx: Math.cos(a) * k.v * u * .6, vy: k.v * u, vz: Math.sin(a) * k.v * u * .6, g: k.g, s: k.s * (.6 + Math.random() * .6), full: k.life, life: k.life * (.7 + Math.random() * .3) });
    m.setColorAt(j, col.set(k.c[i % k.c.length])); }
  m.instanceColor.needsUpdate = true;
}
