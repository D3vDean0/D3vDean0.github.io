// The island: the palengke in the middle, a village to the west, the beach to the east and the pier to the north.
// Areas that are not open yet rest under soft clouds.
import * as T from '../core/three.js';
import { calm } from '../core/stage.js';
import * as K from '../toy/kit.js';
import { fairIsle } from './fairisle.js';
const { C, U, KIT, LOW, tile, fillet, ground: tiles, many, piece, mesh, cozy } = K, PI = Math.PI;
const MAP = ['~~~~~~~~~~~~~~~~sssss~~~~~~~~~~~~~~~sssssssss~~~~~', '~~~~~sssssss~~sssgggsss~~~~~~~~~~~~sssssssssss~~~~', '~~~sssggggggsssgggtggsss~~~~~~~~~~sssssssssssss~~~', '~~ssggggggggggggggtgggsss~~~~~~~~~sssssssssssss~~~', '~~sgggggggggggggggttggssss~~~~~~~~sssssssssssss~~~', '~ssgggggggggggggggttgggsss~~~~~~~~sssssssssssss~~~', '~sggttttggggggggggttttttss~~~~~~~~sssssssssssss~~~', '~sggtggtggggggggggttgggsss~~~~~~~~sssssssssssss~~~', '~ssgtggtggggggggggttggssss~~~~~~~~sssssssssssss~~~', '~ssrrrrrrrrrrrrrrrrrrrrrrr~~~~~~~~rrrrrrrrrrrrs~~~', '~~ssggttggggggggggggggssss~~~~~~~~sssssssssssss~~~', '~~sssggggggsssssggggsssss~~~~~~~~~~sssssssssss~~~~', '~~~ssssssssssssssssssssss~~~~~~~~~~~sssssssss~~~~~', '~~~~~ssssss~~~~~ssssss~~~~~~~~~~~~~~~~~~~~~~~~~~~~'];
const X = c => c * 4 - 52, Z = r => r * 4 - 28, get = (r, c) => MAP[r]?.[c] || '~', isLand = q => q !== '~', turf = q => 'gtp'.includes(q);
// The sidewalk in front of the market, and the two places to cross the road: at the gate and at the village
export const WALK = { x0: -42, x1: 36, z0: 5.24, z1: 7.7 }, CROSS = [4, -26];
export const SPOT = { village: [-31, -2, 24], beach: [37, -4, 25], pier: [21, -30, 24], fair: [108, -6, 38], grill: [42.4, -7.6], order: [-30, 3], boat: [25, -33] };
const PUFF = { village: [[-44, -8], [-36, -9], [-28, -9], [-42, -1], [-33, 0], [-25, 0], [-40, 13], [-30, 13], [-31, -5]], beach: [[33, -11], [41, -10], [32, -3], [40, -3], [46, -5], [34, 4], [42, 4], [40, 13], [33, 14]], fair: [[91, -15], [100, -16], [109, -16], [118, -15], [125, -12], [89, -6], [97, -5], [105, -6], [114, -5], [123, -3], [91, 4], [100, 5], [109, 5], [118, 5], [126, 3]], pier: [[13, -26], [20, -26], [28, -25], [21, -33], [20, -40], [27, -34], [33, -22]] };
let base, cache = {}, wood, clouds = {}, fleet = [], gulls = [];
function build() {
  const g = new T.Group(), rich = K.isRich(), put = (k, l) => { let m; for (const q of l.length > 6 ? [l.filter(a => a[0] < -19), l.filter(a => a[0] >= -19 && a[0] < 23), l.filter(a => a[0] >= 23)] : [l]) if (q.length) { m = (k === 'tree' ? K.forest : many)(k, q); m.all = q; g.add(m); } return m; }, G = .22; g.position.y = -LOW; g.fleet = []; g.clouds = {}; g.gulls = [];
  const each = (b, is, look, flat = is) => MAP.forEach((row, r) => [...row].forEach((q, c) => { const near = [[-1, 0], [0, 1], [1, 0], [0, -1]].map(([a, d]) => flat(get(r + a, c + d)) ? 0 : 1); if (is(q)) { const [top, h, c1, side] = look(r, c); tile(b, X(c), Z(r), near, top, h, c1, side || c1); } else if (isLand(q) || is === isLand) { const [top, h, , side] = look(r, c); if (h > .15 && q !== 'r' || h < .11) for (const sx of [-1, 1]) for (const sz of [-1, 1]) if (is(get(r + sz, c)) && is(get(r, c + sx))) fillet(b, X(c), Z(r), sx, sz, top, h, look(r + sz, c)[2], side); } }));
  g.add(tiles(b => {
    if (!rich) { const near = (n, r, q) => { for (let a = -n; a <= n; a++) for (let d = -n; d <= n; d++) if (Math.abs(a) + Math.abs(d) <= n + (n > 1 ? 1 : 0) && isLand(get(r + a, q + d))) return 1; return 0; }; for (const [n, y, c] of [[2, -.73, '#7FEAEC'], [1, -.64, '#A8F2F0']]) for (let r = -3; r < 18; r++) for (let q = -3; q < 53; q++) if (near(n, r, q)) tile(b, X(q), Z(r), [[-1, 0], [0, 1], [1, 0], [0, -1]].map(([a, d]) => near(n, r + a, q + d) ? 0 : 1), y, .04, c, c, 1.95); else for (const sx of [-1, 1]) for (const sz of [-1, 1]) if (near(n, r + sz, q) && near(n, r, q + sx)) fillet(b, X(q), Z(r), sx, sz, y, .04, c, c, 1.95); }
    each(b, isLand, (r, c) => [0, .8, (r + c) & 1 ? C.sand : '#F8EBCF', '#E6D0A3']); each(b, turf, (r, c) => [G, .3, (r + c) & 1 ? C.green : '#76D282', '#58B868'], q => turf(q) || q === 'r' /* flat up to the road: two sloped edges side by side left a thin line that flickered */); each(b, q => q === 'r', () => [.25, .27, '#C9BDB8', '#B9ABA6']); each(b, q => q === 't', () => [.3, .1, '#F6E3B4', '#F0D9A6']);
  }));
  const dash = mesh(b => { for (let i = 0; i < 28; i++) { const x = -39 + i * 2.9; if (!CROSS.some(c => Math.abs(c - x) < 2.6)) b.add(new T.PlaneGeometry(1.1, .16), C.cream, [x, .285, 8.85], [-PI / 2, 0, 0]); } for (const c of CROSS) for (let i = 0; i < 6; i++) b.add(new T.PlaneGeometry(.46, 2), C.cream, [c - 1.9 + i * .76, .287, 8.85], [-PI / 2, 0, 0]); }); dash.castShadow = false; g.add(dash);
  // the sidewalk: stone slabs with a pale curb on the side of the road
  const walk = mesh(b => { const n = Math.round((WALK.x1 - WALK.x0) / 2), w = WALK.z1 - WALK.z0; for (let i = 0; i < n; i++) b.add(new T.BoxGeometry(1.93, .3, w - .3), i & 1 ? '#F6E7D0' : '#EAD5B8', [WALK.x0 + 1 + i * 2, LOW - .15, WALK.z0 + w / 2 - .13]); b.add(new T.BoxGeometry(WALK.x1 - WALK.x0, .3, .26), '#FFFAF0', [(WALK.x0 + WALK.x1) / 2, LOW - .13, WALK.z1 - .13]); b.add(new T.BoxGeometry(WALK.x1 - WALK.x0 - .1, .2, w - .1), '#CDB898', [(WALK.x0 + WALK.x1) / 2, LOW - .13, (WALK.z0 + WALK.z1) / 2]); }); walk.castShadow = false; walk.position.y = .02; /* just over the sandy paths that end under it */ g.add(walk);
  g.add(rich ? richSea() : (() => { const m = new T.Mesh(new T.PlaneGeometry(520, 520), new T.MeshLambertMaterial({ color: C.sea })); m.rotation.x = -PI / 2; m.position.y = -.84; return m; })());
  // the village
  const s = 1.35; put('cottageBlue', [[-43, -9, .35, G, s], [-27, -10, 0, G, s]]); put('cottageCoral', [[-35, -11, .1, G, s], [-44, 0, .7, G, s]]); put('cottageGreen', [[-30, 1.2, .1, G, s]]); put('hut', [[-41, 14, .6, G, 1.2], [-31, 15, -.7, G, 1.2], [32, -13, -.4, G, 1.2]]); g.plaza = put('cart', [[-23.5, -1, .5, G, 1.4]]); put('jeep', [[-34, 8.9, 0, .25, 1.4]]); put('trike', [[30, 12, PI, G, 1.4]]);
  put('hill', [[-22, -21, 0, 0, 1.5], [-14, -20, 0, 0, 1.2], [-31, -20, 0, 0, 1.3], [6, -20, 0, 0, 1]]); put('terrace', [[-38, -19, 0, 0, 1.4]]); put('falls', [[-5, -18.5, 0, .1, 1.5]]);
  // the pier and the lighthouse
  put('lighthouse', [[32, -23, -.3, 0, 1.4]]); put('pier', [0, 1, 2, 3].map(i => [21, -31 - i * 4, 0, -.62])); put('crates', [[20, -29.5, .2, 0, 1.4], [22, -40, 0, .35, 1.3]]);
  // the beach
  put('parasol', [[41, 13], [35, 15], [12, 19], [-8, 20]].map(([x, z], i) => [x, z, i, 0, 1.4]));
  put('lamp', [[-38, 5.4], [-24, 5.4], [20, 5.4], [30, 5.4], [18, -17], [27, -6]].map(([x, z]) => [x, z, 0, G, 1.3])); put('bench', [[-34, -5.5, 0, G, 1.2], [24, 1.5, -PI / 2, G, 1.2], [25, -15, 0, G, 1.2]]);
  put('tree', [[-47, -5], [-39, -14], [-31, -14], [-23, -13], [-38, 4], [-47, 5], [-35, 12.5], [-24, -17], [-17, -16], [1, -17], [10, -17], [14, -21], [26, -19], [29, -10], [27, -1], [30, 3], [24, 13], [29, 14], [13, -15]].map(([x, z], i) => [x, z, i, G, 1.25 + i % 3 * .1]));
  g.plaza2 = put('tree', [[-21, -6, 18, G, 1.25]]); g.ball = put('tree', [[-25, 13, 14, G, 1.45], [-22, 14, 20, G, 1.45]]);
  put('palm', [[-49, -8], [-49, 2], [-46, 16], [-36, 20], [-25, 22], [-12, 18.5], [2, 20], [18, 21], [30, 21], [41, 18], [48, 9], [50, 0], [49.6, -12], [35, -17], [38, -19], [25, -27], [14, -28], [-16, -25], [-28, -25], [-40, -21], [-48, -13]].map(([x, z], i) => [x, z, i * 1.3, 0, 1.45])); put('rock', [[-47, 12], [-18, 21], [24, 22], [46, 12], [12, -27], [35, -20]].map(([x, z], i) => [x, z, i, 0, 1.4]));
  put('bush', [[-39, -5.5], [-31, -6.5], [-23, -7], [-26, 3.5], [-34, 3.6], [-46, -13], [29, -14], [17.5, -8], [17.5, 3], [23.5, 13]].map(([x, z]) => [x, z, 0, G, 1.3]));
  if (rich) meadow(g, G);
  for (const [k, x, z, r] of [['boatBlue', 25, -33, 1.4], ['boatCoral', 16.5, -36, 1.7], ['boatGreen', 27, -40, 1.5], ['vinta', -10, -34, .2], ['vinta', 66, -20, .4], ['vinta', -58, 6, 0], ['boatCoral', 65, 17, .5]]) { const m = piece(k); m.scale.setScalar(1.35); m.position.set(x, -.78, z); m.rotation.y = r; m.x = x; m.go = k === 'vinta' ? 4 : 0; g.add(m); g.fleet.push(m); }
  for (let i = 0; i < 4; i++) { const m = new T.Group(); m.wing = [-1, 1].map(q => { const w = mesh(b => K.box(b, .62, .06, .24, .03, '#ffffff', [q * .3, 0, 0])); m.add(w); return w; }); m.add(mesh(b => K.ball(b, .15, '#ffffff', [0, 0, 0], [.8, .8, 2]))); m.c = [[8, -20, 8], [22, -34, 6], [40, -2, 7], [-30, -16, 9]][i]; g.add(m); g.gulls.push(m); }
  for (const a in PUFF) { const m = many('cloud', PUFF[a].map(([x, z]) => [x, z])); m.castShadow = false; m.list = PUFF[a]; g.clouds[a] = m; g.add(m); }
  if (K.level() < 2) { const keep = [g.plaza, g.plaza2, g.ball], bands = [[], [], []]; for (const m of [...g.children]) if (m.isInstancedMesh && m.all && !keep.includes(m)) { const x = m.all.reduce((s, q) => s + q[0], 0) / m.all.length; bands[x < -19 ? 0 : x < 23 ? 1 : 2].push(m); m.removeFromParent(); } for (const l of bands) if (l.length) g.add(K.pack(l)); }
  return g;
}
// How far each bit of water is from the sand, for foam and clear shallow water
function richSea() {
  const S = .5, W = 432, H = 240, x0 = -64, z0 = -60, d = new Float32Array(W * H).fill(99);
  if (!U.shore.value) {
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = x0 + i * S, z = z0 + j * S, c = Math.round((x + 52) / 4), r = Math.round((z + 28) / 4); if (!isLand(get(r, c))) continue; const dx = x - X(c), dz = z - Z(r); if (!(!isLand(get(r, c + Math.sign(dx))) && !isLand(get(r + Math.sign(dz), c)) && Math.hypot(Math.max(0, Math.abs(dx) - .4), Math.max(0, Math.abs(dz) - .4)) > 1.6)) d[j * W + i] = 0; }
    for (const q of [1, -1]) for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) { const j = q > 0 ? b : H - 1 - b, i = q > 0 ? a : W - 1 - a; for (const [di, dj, w] of [[-q, 0, .5], [0, -q, .5], [-q, -q, .707], [q, -q, .707]]) { const u = i + di, v = j + dj; if (u >= 0 && v >= 0 && u < W && v < H) d[j * W + i] = Math.min(d[j * W + i], d[v * W + u] + w); } }
    const px = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) { px.fill(Math.min(255, d[i] * 20), i * 4, i * 4 + 3); px[i * 4 + 3] = 255; } const tx = new T.DataTexture(px, W, H); tx.magFilter = tx.minFilter = T.LinearFilter; tx.needsUpdate = true; U.shore.value = tx;
  }
  const m = new T.Mesh(new T.PlaneGeometry(520, 520, K.level() < 2 ? 48 : 80, K.level() < 2 ? 48 : 80), cozy(new T.MeshLambertMaterial(), `vec2 p = vW.xz; float d = texture2D(shore, (p - vec2(-64., -60.)) / vec2(216., 120.)).r * 12.75; if (p.x < -63. || p.x > 151. || abs(p.y) > 59.) d = 12.75; d += (ns(p * .7 + t * .2) - .5) * .8;
    vec3 c = mix(vec3(.42,.92,.84), vec3(.107,.753,.79), smoothstep(.6, 4.5, d)); c = mix(c, vec3(.035,.40,.62), smoothstep(5., 12.6, d) * .55);
    float wv = ns(p * vec2(.55, 1.6) + vec2(t * .3, t * .5)); c = mix(c, vec3(1.), smoothstep(.79, .82, wv) * .35 * smoothstep(1.5, 4., d)); c *= 1. - .07 * smoothstep(.2, .16, wv);
    float f1 = 1. - smoothstep(.45, .62, d + sin(t * .9) * .12), k2 = 1.7 + sin(t * .8 + p.x * .2) * .25, f2 = smoothstep(.16, .1, abs(d - k2)) * step(.35, ns(p * 1.1)); diffuseColor.rgb = mix(c, vec3(1.), max(f1 * .95, f2 * .8));`)); m.rotation.x = -PI / 2; m.position.y = -.6; m.receiveShadow = true; return m;
}
// Grass and flowers, away from the market lot and the paths
function meadow(g, G) {
  let a = 77; const R = () => (a = a * 16807 % 2147483647) / 2147483647, spots = n => { const o = []; for (let k = 0; o.length < n && k < n * 40; k++) { const x = -50 + R() * 98, z = -26 + R() * 46, c = Math.round((x + 52) / 4), r = Math.round((z + 28) / 4); if (get(r, c) === 'g' && !(x > -19 && x < 17 && z > -13 && z < 6) && Math.hypot(x + 22.3, z + 1.6) > 4.2 && !(Math.abs(x + 23.7) < 4.4 && Math.abs(z - 14.2) < 3.1) && Math.abs(x - X(c)) < 1.75 && Math.abs(z - Z(r)) < 1.75) o.push([x, G - .02, z, R() * 6, 1 + R() * .6]); } return o; };
  const inst = (fn, list) => { const m = new T.InstancedMesh(mesh(fn).geometry, K.mat(), list.length), o = new T.Object3D(); list.forEach(([x, y, z, r, s], i) => { o.position.set(x, y, z); o.rotation.y = r; o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.receiveShadow = true; m.frustumCulled = false; g.add(m); (g.meadow ||= []).push(m); };
  inst(b => { for (let i = 0; i < 4; i++) { const q = i * 1.57; b.add(new T.ConeGeometry(.07, .42, 4, 1, true), i % 2 ? '#7FD884' : '#58B868', [Math.cos(q) * .12, .2, Math.sin(q) * .12], [Math.sin(q) * .45, 0, -Math.cos(q) * .45]); } }, spots(320));
  for (const c of [C.coral, C.cream, C.butter]) inst(b => { for (const [x, z, h] of [[0, 0, .42], [.28, .12, .32], [-.16, .24, .3]]) { b.add(new T.CylinderGeometry(.022, .03, h, 4, 1, true), '#4FA95E', [x, h / 2, z]); if (K.level() === 1) { b.add(new T.SphereGeometry(.14, 7, 3), c, [x, h, z], undefined, [1, .4, 1]); b.add(new T.SphereGeometry(.055, 4, 2), c === C.butter ? C.wood2 : C.butter, [x, h + .05, z]); continue; } for (let i = 0; i < 5; i++) b.add(new T.SphereGeometry(.075, 5, 3), c, [x + Math.cos(i * 1.257) * .085, h, z + Math.sin(i * 1.257) * .085], undefined, [1, .5, 1]); b.add(new T.SphereGeometry(.055, 5, 3), c === C.butter ? C.wood2 : C.butter, [x, h + .03, z]); } }, spots(36));
}
// The trees and the cart make room for what the village builds
export function town(f) { if (!base) return; base.plaza.visible = base.plaza2.visible = !f.plaza; base.ball.visible = !f.ball; }
// Houses, trees and carts between the camera and the people step aside, one by one, and come back after
let gone = []; export function aside(x, z, az, own) {
  const o = new T.Object3D(), set = (m, i, k) => { const [a, b, r = 0, y = 0, s = 1] = m.all[i]; o.position.set(a, y, b); o.rotation.y = r; o.scale.setScalar(Math.max(.0001, s * k)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.instanceMatrix.needsUpdate = true; }; for (const [m, i] of gone) set(m, i, 1); gone = []; if (x === undefined || !base) return;
  const dx = Math.sin(az), dz = Math.cos(az); for (const m of base.children) if (m.all) m.all.forEach(([a, b], i) => { if (own && Math.hypot(a - own[0], b - own[1]) < .5) return; const p = (a - x) * dx + (b - z) * dz, q = Math.abs((a - x) * dz - (b - z) * dx); if (p > 1 && p < 22 && q < 5.6 - Math.min(2, p * .12)) { set(m, i, 0); gone.push([m, i]); } });
}
// What is under a point of the island: how high it is, or null for water
export function height(x, z) { const c = Math.round((x + 52) / 4), r = Math.round((z + 28) / 4), q = get(r, c); return q === '~' ? null : q === 'r' ? (x > WALK.x0 && x < WALK.x1 && z < WALK.z1 ? 0 : -.05) : q === 's' ? -LOW : q === 't' ? 0 : -.08; }
// Grass and flowers rest while you look at the fair, where they are out of the picture
export const graze = on => { for (const m of base?.meadow || []) m.visible = on; };
// Trees stand on the lot until the market needs the room
export function island(root, { x0, x1, z0, z1 }, open) {
  const id = ['l', 'm', 'r'][K.level()], now = cache[id] ||= build(); if (base !== now) { base?.removeFromParent(); base = now; } root.add(base); base.add(fairIsle()); { const soft = K.level() === 1; base.traverse(m => { if (!m.isMesh) return; m.userData.cast ??= m.castShadow; m.castShadow = soft ? false : m.userData.cast; }); } /* medium: shadows only where the market is */ fleet = base.fleet; gulls = base.gulls; clouds = base.clouds; for (const a in clouds) clouds[a].visible = !open[a];
  wood?.removeFromParent(); const free = (x, z, m) => x < x0 - m || x > x1 + m || z < z0 - m, L = [], B = []; for (const [i, [x, z]] of [[-17, -9], [-13, -10], [-8, -11], [-3, -10.5], [3, -11], [8, -10], [13, -9], [-17, -3], [-12, -5], [12, -4], [14, 1], [-16, 2], [-10, 0], [9.5, -6], [-7, -7.5], [6, -7.5], [10, 0]].entries()) free(x, z, 1.7) ? L.push([x, z, i, .22, 1.2 + i % 3 * .1]) : 0; for (const [x, z] of [[-14, -1], [-10, -3.5], [9, 2], [-9, 4], [11, 4], [-3, -8], [2, -8.6]]) if (free(x, z, 1)) B.push([x, z, 0, .22, 1.3]); wood = new T.Group(); wood.position.y = -LOW; if (L.length) wood.add(K.forest('tree', L)); if (B.length) wood.add(many('bush', B)); root.add(wood);
}
export async function clear(a, tween) { const m = clouds[a], o = new T.Object3D(), k = { v: 0 }; if (!m) return; await tween(k, { v: 1 }, 1500, 'io', () => { m.list.forEach(([x, z], i) => { const s = Math.max(.001, 1 - k.v); o.position.set(x + (i % 2 ? 1 : -1) * k.v * 7, k.v * 5, z); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }); m.visible = false; m.list.forEach(([x, z], i) => { o.position.set(x, 0, z); o.scale.setScalar(1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }
// Everything on the water moves slowly
export function drift(t) {
  if (!base) return; if (calm) t = 0; U.t.value = t;
  fleet.forEach((m, i) => { m.position.y = -.78 + Math.sin(t * 1.1 + i * 1.7) * .06; m.rotation.z = Math.sin(t * .9 + i * 1.7) * .035; m.position.x = m.x + (m.go ? Math.sin(t * .03 + i) * m.go : 0); }); for (const a in clouds) if (clouds[a].visible) clouds[a].position.x = Math.sin(t * .25) * .4;
  gulls.forEach((g, i) => { const w = t * .22 + i * 1.6, [x, z, r] = g.c; g.position.set(x + Math.cos(w) * r, 7 + i * .5 + Math.sin(t * .6 + i) * .3, z + Math.sin(w) * r * .6); g.rotation.y = -w; const q = Math.sin(t * 5 + i * 2) * .45; g.wing[0].rotation.z = -q; g.wing[1].rotation.z = q; });
}
