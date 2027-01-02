// The softer look of the Indoor Palengke: painted floor, woven walls, soft shadows under things, a thin line around people.
import * as T from '../core/three.js';
import { quality } from '../core/stage.js';
const PI = Math.PI, cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
// Calmer colors for the pieces of the older kit
export function soft(m, a = .8, l = .16) { const k = m.geometry.attributes.color; if (!k) return m; const c = new T.Color(), h = {}; for (let i = 0; i < k.count; i++) { c.fromBufferAttribute(k, i).getHSL(h); c.setHSL(h.h, h.s * a, h.l + (.82 - h.l) * l); k.setXYZ(i, c.r, c.g, c.b); } return m; }
// ---- walls
let weave; const sawali = () => weave ||= Object.assign(cv(256, 128, (g, w, h) => { g.fillStyle = '#c99c5a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const o = (i + j) % 2; g.fillStyle = o ? '#edd09a' : '#deb878'; g.beginPath(); g.roundRect(i * 32 + 1, j * 32 + 1, 30, 30, 5); g.fill(); g.fillStyle = '#ffffff38'; for (let k = 0; k < 3; k++) o ? g.fillRect(i * 32 + 3, j * 32 + 6 + k * 9, 26, 3) : g.fillRect(i * 32 + 6 + k * 9, j * 32 + 3, 3, 26); } }), { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });
export function woven(w, h, x, y, z) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: sawali(), side: T.DoubleSide })), u = m.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.round(w / 2), u.getY(i) * h); m.position.set(x, y, z); m.receiveShadow = true; return m; }
// ---- the floor: small tiles, a tint for every section, light from the windows
const TINT = { isda: ['#ffffff', '#c3e4e8'], gulay: ['#f6fbea', '#d3e6bf'], rekado: ['#fdeee0', '#f3d3bd'], prutas: ['#fff7da', '#fbe3a4'], karinderya: ['#fff1ea', '#f5cdbd'], '': ['#fff7ea', '#dcebe2'] };
// the mall: large pale tiles
const MALL = { '': ['#f4f6f4', '#dde9ec'], isda: ['#f2fafc', '#d9eef4'], gulay: ['#f6fbf1', '#e1f0d8'], rekado: ['#fdf5ef', '#f8e6da'], prutas: ['#fffbee', '#fcefc8'], karinderya: ['#fff6f2', '#fbe3da'], bake: ['#fff6ee', '#fde6d2'], flor: ['#fef5f9', '#fbe0ea'], damit: ['#f4fafd', '#d8eaf6'], laru: ['#fffaea', '#ffeebb'], deck: ['#efd0a6', '#e6c293'], play: ['#eaf9f0', '#c3ead6'] };
const OUT = { ...TINT, '': ['#fdeed6', '#f3dcbd'] }; // the open market: warm stone
let plan = null; export const wearFloor = s => { plan = s; };
export function floor({ w, d, cx, cz, out, mall }) {
  const TINT_ = out ? OUT : mall ? MALL : TINT, big = mall ? 1 : 0;
  const u = quality.tier < 2 ? 64 : 32, W = Math.min(2048, w * u), k = W / w, H = Math.round(d * k), c = document.createElement('canvas'); c.width = W; c.height = H; const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshLambertMaterial({ map })); m.rotation.x = -PI / 2; m.position.set(cx, .004, cz); m.receiveShadow = true;
  m.paint = near => {
    const g = c.getContext('2d'), n = Math.round(w), q = Math.round(d), sec = []; for (let i = 0; i < n / 2; i++) for (let j = 0; j < q / 2; j++) sec[i * 100 + j] = near(i, j) || ''; const st = out ? null : plan, key = sec.join() + (st ? st.s.join() : ''); if (key === m.key) return; m.key = key; g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < n; i++) for (let j = 0; j < q; j++) { g.fillStyle = st?.plank ? ['#f1d0a2', '#e8c08d', '#eecb9b', '#e3b780'][(((i + (j % 2) * 2) >> 2) * 3 + j * 5) % 4] : (st?.s || TINT_[sec[(i >> 1) * 100 + (j >> 1)]] || TINT_[''])[((i >> big) + (j >> big)) % 2]; g.fillRect(i * k, j * k, k + 1, k + 1); g.fillStyle = `rgba(140,96,80,${(Math.sin(i * 91.7 + j * 47.3) * .5 + .5) * .045})`; g.fillRect(i * k, j * k, k, k); }
    g.strokeStyle = 'rgba(150,110,100,.17)'; g.lineWidth = Math.max(1, k / 36); g.beginPath(); if (st?.plank) for (let j = 0; j < q; j++) for (let i = j % 2 * 2; i <= n; i += 4) { g.moveTo(i * k, j * k); g.lineTo(i * k, j * k + k); } else for (let i = 0; i <= n; i += 1 + big) { g.moveTo(i * k, 0); g.lineTo(i * k, H); } for (let j = 0; j <= q; j += 1 + big) { g.moveTo(0, j * k); g.lineTo(W, j * k); } g.stroke();
    if (!out) for (const [x, y] of [[.2, .42], [.46, .62], [.7, .36], [.84, .7]]) { g.save(); g.translate(x * W, y * H); g.transform(1, .12, -.5, 1, 0, 0); for (const [e, a] of [[.12, .12], [.06, .16], [0, .22]]) { g.fillStyle = `rgba(255,249,214,${a})`; for (const p of [0, 1.35]) for (const r of [0, 1.25]) g.fillRect((p - e) * k, (r - e) * k, (1.18 + e * 2) * k, (1.08 + e * 2) * k); } g.restore(); }
    const edge = (a, b, x, y, v) => { const f = g.createLinearGradient(a, b, x, y); f.addColorStop(0, `rgba(122,82,96,${v})`); f.addColorStop(1, 'rgba(122,82,96,0)'); g.fillStyle = f; g.fillRect(0, 0, W, H); }; if (!out) { edge(0, 0, 0, 2.2 * k, .4); edge(0, 0, 1.8 * k, 0, .34); edge(W, 0, W - 1.8 * k, 0, .34); } map.needsUpdate = true;
  }; return m;
}
// ---- soft dark under things. One draw for everything that stands, one for everyone who walks
// Soft shadows are compared as if they lay a little closer to the camera (same place in the picture), so no floor, tile or path under them can show through in stripes
export const nearer = (m, k = .12) => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
{ vec4 q = projectionMatrix * vec4(mvPosition.xyz * (1. - ${k.toFixed(2)} / max(length(mvPosition.xyz), 1.)), 1.); gl_Position.z = q.z / q.w * gl_Position.w; }`); }; m.customProgramCacheKey = () => 'nearer' + k; return m; };
let dot; const dots = n => { dot ||= cv(64, 64, g => { const q = g.createRadialGradient(32, 32, 3, 32, 32, 32); q.addColorStop(0, 'rgba(96,52,60,.5)'); q.addColorStop(.6, 'rgba(96,52,60,.24)'); q.addColorStop(1, 'rgba(96,52,60,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }); const m = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), nearer(new T.MeshBasicMaterial({ map: dot, transparent: true, depthWrite: false })), n); m.frustumCulled = false; m.count = 0; m.renderOrder = 1; return m; };
const o = new T.Object3D(); export function shades(n, y) { const m = dots(n); m.lay = l => { m.count = Math.min(n, l.length); for (let i = 0; i < m.count; i++) { const [x, z, w, d, h] = l[i]; o.position.set(x, h ?? y, z); o.scale.set(w, 1, d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }; return m; }
// ---- the line around people: the same shape, a little fatter, seen from the inside
const line = new T.MeshBasicMaterial({ color: '#6b4043', side: T.BackSide }); line.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * .015;'); };
quality.on.push(n => { line.visible = n < 1; }); // the medium setting draws people once, without the line
export function outline(g) { if (quality.tier > 0) return g; if (quality.tier > 0 && !g.children?.length || quality.tier > 1 || g.lined) return g; g.lined = 1; const l = []; g.traverse(m => { if (m.isMesh && m.castShadow && !m.isLine2) l.push(m); }); for (const m of l) { const q = new T.Mesh(m.geometry, line); q.isLine2 = 1; q.renderOrder = -1; m.add(q); } return g; }
