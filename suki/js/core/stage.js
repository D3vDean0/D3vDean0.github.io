// Renderer, light, sky, camera shots, tweens and automatic graphics quality.
import * as T from './three.js';
import { platform } from './platform.js';
import { input } from './input.js';
const PI = Math.PI, lerp = (a, b, k) => a + (b - a) * k;
export const V = (x, y, z) => new T.Vector3(x, y, z);
export const scene = new T.Scene();
export const cam = new T.PerspectiveCamera(30, 1, .1, 90);
let ren, hemi, sun, W = 1, H = 1, sky, skyTex, clock = 0;
export const size = () => [W, H];
export const calm = platform.calm();

// ---------- Tweens
const E = { out: t => 1 - (1 - t) ** 3, in: t => t * t, io: t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2, back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, lin: t => t };
let tweens = new Set(), ticks = new Set();
export const speed = { v: 1 };
export function tween(o, to, ms = 300, ease = 'io', on) {
  for (const w of tweens) if (w.o === o) for (const k in to) delete w.to[k];
  return new Promise(done => { const from = {}; for (const k in to) from[k] = o[k]; tweens.add({ o, from, to: { ...to }, ms: Math.max(1, ms), t: 0, e: E[ease], on, done }); });
}
export const wait = ms => tween({}, {}, ms);
export function hop(o, p, ms = 420, high = .6, ease = 'io') {
  const y0 = o.position.y, a = { k: 0 }, from = o.position.clone();
  return tween(a, { k: 1 }, ms, ease, () => { o.position.lerpVectors(from, p, a.k); o.position.y = lerp(y0, p.y, a.k) + Math.sin(PI * a.k) * high; });
}
export const grow = (o, s = 1, ms = 320) => { const a = { s: o.scale.x }; return tween(a, { s }, ms, s ? 'back' : 'in', () => o.scale.setScalar(Math.max(.0001, a.s))); };
export async function squash(o, amt = .18) { const s = o.scale.x, a = { k: 0 }; await tween(a, { k: 1 }, 320, 'lin', () => { const q = Math.sin(a.k * PI * 3) * (1 - a.k) * amt; o.scale.set(s * (1 + q), s * (1 - q), s * (1 + q)); }); o.scale.setScalar(s); }
export const turn = (o, r, ms = 350, ease = 'io') => tween(o.rotation, r, ms, ease);
export const every = fn => { ticks.add(fn); return () => ticks.delete(fn); };
// Drop everything in motion: used when a phase is left half way
export function still() { tweens = new Set(); }

// The phone is held sideways. Shots made for a tall screen then need enough height to keep heads in the picture
export const haze = { k: 1 }; // higher shows farther, for the island
export const wide = () => innerWidth > innerHeight * 1.15;
// Sideways, a panel covers the right side or the bottom, so the picture slides away from it
const lean = { x: 0, y: 0, tx: 0, ty: 0 };
export function slide(x = 0, y = 0) { lean.tx = x; lean.ty = y; }
function leaning() { if (!wide()) lean.tx = lean.ty = 0; lean.x += (lean.tx - lean.x) * .16; lean.y += (lean.ty - lean.y) * .16; if (Math.abs(lean.x) + Math.abs(lean.y) < .002) { if (cam.view?.enabled) cam.clearViewOffset(); } else cam.setViewOffset(W, H, lean.x * W, lean.y * H, W, H); }
// ---------- Camera shots: look at a point from az/el, always showing at least w by h of the world
const shot = { x: 0, y: 1, z: 0, az: 0, el: .3, w: 4, h: 5, up: 0 };
export function frame(s, ms = 900) { const to = { up: 0, h: 1, ...s }; if (s.at) { [to.x, to.y, to.z] = s.at; delete to.at; } if (!ms) { for (const w of tweens) if (w.o === shot) { tweens.delete(w); w.done(); } /* a finger takes over from a moving camera */ Object.assign(shot, to); place(); return Promise.resolve(); } return tween(shot, to, calm ? ms * .5 : ms, 'io'); }
function place() {
  const half = Math.tan(cam.fov * PI / 360), tall = wide() ? Math.max(shot.h > 1 ? Math.min(shot.h, shot.w * 1.05) : 0, shot.w * .8) : shot.h, d = Math.max(shot.w / 2 / half / cam.aspect, tall / 2 / half), sway = calm ? 0 : Math.sin(clock * .5) * .008;
  const az = shot.az + sway, el = shot.el, dir = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const side = V(Math.cos(az), 0, -Math.sin(az)), up = dir.clone().cross(side), at = V(shot.x, shot.y, shot.z).addScaledVector(up, -shot.up * 2 * d * half);
  cam.position.copy(at).addScaledVector(dir, d); cam.lookAt(at); cam.updateMatrixWorld(); scene.fog.near = d + 6 * haze.k; scene.fog.far = d + 30 * haze.k;
}
export const toScreen = p => { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const ray = new T.Raycaster();
export function toPlane(p, y) { ray.setFromCamera(new T.Vector2(p.x / W * 2 - 1, 1 - p.y / H * 2), cam); return ray.ray.intersectPlane(new T.Plane(V(0, 1, 0), -y), V(0, 0, 0)); }
// Pinching: the place between the two fingers stays between them, also when both fingers move. at(): the place looked at, {x, z, w}
export function pinching(at, aim) {
  let G = null; return (g, m, once) => { if (!g) { G = null; return; } const L = at(); if (!G && m) G = toPlane(m, 0); L.w /= g; aim(); if (!G || !m) return; const q = toPlane(m, 0); if (q && Math.hypot(G.x - q.x, G.z - q.z) < L.w) { const l = at(); l.x += G.x - q.x; l.z += G.z - q.z; aim(); } if (once) G = null; };
}
// A plane facing the camera, through a point
export function toFace(p, at) { ray.setFromCamera(new T.Vector2(p.x / W * 2 - 1, 1 - p.y / H * 2), cam); const n = cam.getWorldDirection(V(0, 0, 0)); return ray.ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(n, at), V(0, 0, 0)); }

// ---------- Light through the day
const MOODS = {
  title: ['#86cfe0', '#ffe9c9', '#ffd2a6', '#fff4e6', '#eebd98', 2.1, '#ffdca6', 2.5, -5, 8, -6],
  dawn: ['#6f74b5', '#f4a9a4', '#ffd3a1', '#d9ccff', '#d99a86', 1.9, '#ffbd8c', 2.1, -7, 6, 6],
  rain: ['#7d8fae', '#c9bfcf', '#e8cdbd', '#dfe3f5', '#b99f9a', 2.2, '#ffe0c8', 1.3, -5, 8, 6],
  wet: ['#8ea6bf', '#cfdbe4', '#dfe3e2', '#dbe6f5', '#a9a7a4', 1.65, '#e9e6e6', .85, -5, 9, 6],
  hot: ['#62c0ea', '#fff0d0', '#ffdfb0', '#fff6ea', '#efc79a', 2.2, '#ffe9bd', 2.55, -3, 12, 4],
  windy: ['#9cc4d8', '#e6ede8', '#f3e3cb', '#f1f5fa', '#dcc3a6', 2.3, '#fff0da', 1.95, -6, 9, 5],
  morning: ['#9fdcec', '#fff0d2', '#ffdcb2', '#fff7ec', '#efc6a0', 2.2, '#ffe0a8', 2.4, -6, 9, 5],
  day: ['#8fd4e8', '#f6f2dc', '#ffe3bd', '#fffaf0', '#f0cba6', 2.35, '#fff0cf', 2.4, -4, 11, 5],
  hall: ['#a5deea', '#f5f3e2', '#ffe9cf', '#fffaf4', '#ecc9ae', 2.45, '#ffebca', 1.95, 6, 10, 6],
  hallE: ['#7f7cc0', '#ffbfa0', '#ffdcb0', '#ffe9dc', '#d9a394', 2.15, '#ffb983', 1.9, 6, 7, 6],
  gold: ['#8fb9d6', '#ffd9a0', '#ffb58a', '#ffeeda', '#e8ab86', 2, '#ffc27a', 2.6, 7, 7, 5],
  sunset: ['#6a68b0', '#ffb08c', '#ffd9a0', '#ffe0d2', '#d99a86', 2, '#ffb074', 2.2, 5, 6, 6],
  night: ['#2b2d6b', '#5a5296', '#a77fa6', '#cbbcf0', '#c98f7a', 1.95, '#ffd09a', 1.7, 3, 7, 7],
  dusk: ['#4d4a92', '#d98aa0', '#ffbe8c', '#c9bdf5', '#c98a86', 1.75, '#ffb084', 1.5, 6, 6, -6],
};
const cols = m => ({ c: [m[0], m[1], m[2], m[3], m[4], m[6]].map(c => new T.Color(c)), n: [m[5], m[7], m[8], m[9], m[10]] });
let now = cols(MOODS.title);
function light() {
  const [a, b, c, s, g, d] = now.c, [hi, di, x, y, z] = now.n;
  hemi.color.copy(s); hemi.groundColor.copy(g); hemi.intensity = hi; sun.color.copy(d); sun.intensity = di; sun.off = [x, y, z]; scene.fog.color.copy(b).lerp(c, .4);
  const q = sky.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#' + a.getHexString()); q.addColorStop(.5, '#' + b.getHexString()); q.addColorStop(1, '#' + c.getHexString()); sky.fillStyle = q; sky.fillRect(0, 0, 4, 128); skyTex.needsUpdate = true;
}
export function mood(name, ms = 1200) {
  const to = cols(MOODS[name]); if (!ms) { now = to; light(); return; }
  const from = { c: now.c.map(c => c.clone()), n: [...now.n] }, a = { k: 0 };
  return tween(a, { k: 1 }, ms, 'io', () => { now.c.forEach((c, i) => c.lerpColors(from.c[i], to.c[i], a.k)); now.n = to.n.map((n, i) => lerp(from.n[i], n, a.k)); light(); });
}
export const sunAt = (x, z) => { sun.cx = x; sun.cz = z; };
export const sunFrom = az => { sun.az = az; }; // null: where the hour of the day puts it. A number keeps faces bright from that side

// ---------- Quality: 0 best, 3 lightest. Drops by itself when frames are slow
export const quality = { tier: 0, mode: 'auto', on: [], hold: false }; // hold: a steady 30 pictures a second, when 60 is too much
const DPR = [2, 1.5, 1.15, .85];
export function setTier(n) {
  quality.tier = n; ren.setPixelRatio(Math.min(DPR[n], (devicePixelRatio || 1) * (n > 2 ? .85 : 1))); ren.setSize(W, H, false);
  sun.castShadow = n < 2; quality.on.forEach(f => f(n));
}
export function setMode(m, fresh) {
  quality.mode = m; quality.hold = false; J = judge(); const k = m === 'auto' && !fresh ? found() : null; if (fresh) try { localStorage.removeItem(FOUND); } catch {}
  setTier(m === 'low' ? 3 : m === 'mid' ? 1 : m === 'high' ? 0 : k ? k.t : platform.weak() && !/iPhone|iPad|Macintosh/.test(navigator.userAgent) /* these never tell how many cores they have */ ? 1 : 0); if (k) { quality.hold = !!k.h; J.mid = 99; }
}
// What this phone can do. Two slow stretches in a row: first medium, then light. If light does not reach 60 either, the better looking one stays, at a steady 30
const SLOW = 21, FOUND = 'suki.gfx', WIN = 60, judge = () => ({ n: 0, t: 0, slow: 0, rest: 3000, jam: 0, mid: 0, held: 0, probe: 60000 });
let J = judge();
const found = () => { try { const k = JSON.parse(localStorage.getItem(FOUND)); return k && k.t >= 0 && k.t < 4 && Date.now() - k.d < 3 * 864e5 ? k : null; } catch { return null; } };
const note = () => { if (quality.mode === 'auto') try { localStorage.setItem(FOUND, JSON.stringify({ t: quality.tier, h: +quality.hold, d: Date.now() })); } catch {} };
function pace(tier, hold) { if (tier !== quality.tier) setTier(tier); quality.hold = hold; J.held = 0; J.slow = 0; J.rest = 1500; note(); }
function weigh(gap) {
  if (J.rest > 0) { J.rest -= gap; J.n = J.t = 0; return; } if (gap > 120 && ++J.jam < 4) return; if (gap <= 120) J.jam = 0; // loading something is not the phone being slow
  J.t += gap; J.held += gap; if (++J.n < WIN) return; const ms = stats.ms = J.t / J.n, auto = quality.mode === 'auto', q = quality.tier; J.n = J.t = 0; if (input.down()) return;
  if (quality.hold) {
    if (ms > 38 && auto && q < 3) { if (++J.slow > 1) pace(q + 1, true); return; } J.slow = 0;
    if (J.held > J.probe) { quality.hold = false; J.probe *= 2; J.held = 0; J.rest = 300; J.try = 1; } return; // now and then it looks if 60 is possible after all
  }
  if (ms <= SLOW) { J.slow = 0; if (J.try) { J.try = 0; note(); } return; }
  if (++J.slow < 2) return;
  if (!auto || J.try) { J.try = 0; return pace(q, true); }
  if (q === 0) return pace(1, false); if (q === 1) { if (J.mid) return pace(1, true); J.mid = ms; return pace(2, false); }
  if (J.mid && J.mid <= 36) return pace(1, true); if (ms > 36 && q < 3) return pace(3, false); pace(q, true);
}

export function init(canvas) {
  ren = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  hemi = new T.HemisphereLight('#fff', '#fff', 2); sun = new T.DirectionalLight('#fff', 2); sun.cx = sun.cz = 0;
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 6, bottom: -5, near: 1, far: 30 }); sun.shadow.bias = -.001; sun.shadow.normalBias = .035; sun.shadow.radius = 4;
  scene.add(hemi, sun, sun.target);
  const c = document.createElement('canvas'); c.width = 4; c.height = 128; sky = c.getContext('2d'); skyTex = new T.CanvasTexture(c); skyTex.colorSpace = T.SRGBColorSpace; scene.fog = new T.Fog('#fff', 20, 50);
  light(); resize(); addEventListener('resize', resize);
}
function resize() { W = innerWidth; H = innerHeight; cam.aspect = W / H; cam.updateProjectionMatrix(); setTier(quality.tier); place(); }
// Small pictures of 3D things for cards and buttons, taken once before the game shows
export function photo(o, { w = 1.4, at = [0, 0, 0], az = .35, el = .3, px = 200 } = {}) {
  const s = new T.Scene(), c = new T.PerspectiveCamera(20, 1, .1, 50), d = w / 2 / Math.tan(PI / 18), h = new T.HemisphereLight('#fffaf0', '#f0cba6', 2.4), l = new T.DirectionalLight('#fff0cf', 2.2);
  l.position.set(-2, 4, 4); const par = o.parent, p = o.position.clone(), r = o.rotation.clone(); o.position.set(0, 0, 0); s.add(h, l, o);
  c.position.set(at[0] + Math.sin(az) * Math.cos(el) * d, at[1] + Math.sin(el) * d, at[2] + Math.cos(az) * Math.cos(el) * d); c.lookAt(...at);
  ren.setPixelRatio(1); ren.setSize(px, px, false); ren.setClearColor(0, 0); ren.render(s, c);
  const k = document.createElement('canvas'); k.width = k.height = px; k.getContext('2d').drawImage(ren.domElement, 0, 0); o.position.copy(p); o.rotation.copy(r); s.remove(o); par?.add(o);
  setTier(quality.tier); return k.toDataURL('image/png');
}
// The light moves in whole steps of its shadow picture, so the edges of shadows stay calm while the camera moves
const sd = new T.Vector3(), sr = new T.Vector3(), su = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
function still2() { if (!sun.castShadow) return; const c = sun.shadow.camera, q = (c.right - c.left) / sun.shadow.mapSize.x; sd.copy(sun.position).sub(sun.target.position).normalize(); sr.crossVectors(UP, sd).normalize(); su.crossVectors(sd, sr); for (const a of [sr, su]) { const k = sun.target.position.dot(a), d = Math.round(k / q) * q - k; sun.position.addScaledVector(a, d); sun.target.position.addScaledVector(a, d); } sun.target.updateMatrixWorld(); }
let beat = 0, last = 0; export const stats = { ms: 16, info: () => ren.info.render };
export function start() { scene.background = skyTex; requestAnimationFrame(loop); }
function loop(t) {
  requestAnimationFrame(loop);
  if (quality.hold && t - last < 31) return; const gap = t - last; last = t; if (gap > 1000) return; weigh(gap);
  const dt = Math.min(50, gap) * speed.v; clock += dt / 1000;
  for (const w of [...tweens]) { w.t += dt; const k = Math.min(1, w.t / w.ms), e = w.e(k); for (const p in w.to) w.o[p] = lerp(w.from[p], w.to[p], e); w.on?.(); if (k === 1) { tweens.delete(w); w.done(); } }
  for (const f of ticks) f(dt / 1000, clock);
  leaning(); place(); { const o = sun.off, r = Math.hypot(o[0], o[2]), a = sun.az; sun.position.set(sun.cx + (a == null ? o[0] : Math.sin(a) * r), o[1], sun.cz + (a == null ? o[2] : Math.cos(a) * r)); } sun.target.position.set(sun.cx, .5, sun.cz); still2();
  // Below the best setting only things that stand still throw a shadow, so it is drawn again every fourth picture
  ren.shadowMap.autoUpdate = !quality.tier; if (quality.tier && (!(++beat & (quality.hold ? 1 : 3)) || input.down())) ren.shadowMap.needsUpdate = true;
  ren.render(scene, cam);
}
