// Rain, leaves in the wind, the rainbow and umbrellas. One moving mesh for each, made when first needed.
import * as T from '../core/three.js';
import { cam, quality, V } from '../core/stage.js';
import { burst } from '../core/fx.js';
import { rainbow } from '../world/road.js';
import * as K from '../toy/kit.js';
import { root, size } from './view.js';
const R = Math.random, PI = Math.PI, N = { rain: 900, leaf: 150 }, U = { t: { value: 0 }, c: { value: new T.Vector2() }, b: { value: new T.Vector4() }, e: { value: new T.Vector3() }, r: { value: new T.Vector3(1, 0, 0) }, k: { value: 0 }, w: { value: 0 } };
const PLACE = { // where one drop or leaf is. Nothing falls inside the building or on the stall you stand at
  rain: 'vec2 z = mod(position.xz * 46. - c, 46.) - 23. + c; vec3 p = vec3(z.x, mod(position.y * 15. - t * (12. + position.x * 4.), 15.), z.y); vec3 o = p + r * q.x * .05 + vec3(-.07, 1., 0.) * (q.y + .5) * .8; vC = vec3(.93, .97, 1.);',
  leaf: 'vec2 z = mod(position.xz * 46. + vec2(t * (4. + position.y * 3.), t * .6) - c, 46.) - 23. + c; vec3 p = vec3(z.x, .5 + position.y * 3.6 + sin(t * 2. + position.x * 30.) * .5, z.y); float a = t * 3. + position.x * 40.; vec2 h = vec2(cos(a) * q.x - sin(a) * q.y * .5, sin(a) * q.x + cos(a) * q.y * .5) * .46; vec3 o = p + r * h.x + vec3(0., h.y, 0.); vC = mix(vec3(.16, .5, .16), vec3(.95, .55, .12), step(.55, position.z));',
};
function make(kind) {
  const n = N[kind], p = [], q = [], ix = []; for (let i = 0; i < n; i++) { const s = [R(), R(), R()]; for (const [x, y] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) { p.push(...s); q.push(x, y); } const a = i * 4; ix.push(a, a + 1, a + 2, a, a + 2, a + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('q', new T.Float32BufferAttribute(q, 2)); g.setIndex(ix);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...U, k: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `uniform float t; uniform vec2 c; uniform vec4 b; uniform vec3 e, r; attribute vec2 q; varying vec3 vC; void main() { ${PLACE[kind]} if (p.x > b.x && p.x < b.z && p.z > b.y && p.z < b.w || distance(p.xz, e.xy) < e.z) o = vec3(0., -999., 0.); gl_Position = projectionMatrix * viewMatrix * vec4(o, 1.); }`,
    fragmentShader: `uniform float k; varying vec3 vC; void main() { gl_FragColor = vec4(vC, k); \n#include <colorspace_fragment>\n }` })); m.frustumCulled = false; m.renderOrder = 5; m.visible = false; return m;
}
const got = {}; let bow, wet = 0, to3 = null;
const fade = (kind, to, dt) => { const m = got[kind] ||= to ? make(kind) : null; if (!m) return; if (m.parent !== (to3 || root)) (to3 || root).add(m); const u = m.material.uniforms.k; u.value += Math.sign(to - u.value) * Math.min(Math.abs(to - u.value), dt * .5); m.visible = u.value > .01; m.geometry.setDrawRange(0, Math.round(N[kind] * [1, .8, .55, .35][quality.tier]) * 6); };
// o: { rain, wind, bow, hall, look, desk }
export function tick(dt, o) { to3 = o.root;
  U.t.value = (U.t.value + dt) % 4000; U.c.value.set(o.look.x, o.look.z); const s = size(); o.hall ? U.b.value.set(s.cx - s.w / 2 - .4, s.cz - s.d / 2 - .4, s.cx + s.w / 2 + .4, s.cz + s.d / 2 + .4) : U.b.value.set(0, 0, 0, 0); o.desk ? U.e.value.set(o.desk.x, o.desk.z - 1, 4.5) : U.e.value.set(0, 0, 0);
  U.r.value.setFromMatrixColumn(cam.matrixWorld, 0); fade('rain', o.rain ? .55 : 0, dt); fade('leaf', o.wind ? 1 : 0, dt);
  if (o.rain && quality.tier < 3 && (wet -= dt) < 0) { wet = .09; const x = o.look.x + (R() - .5) * 26, z = o.look.z + (R() - .5) * 22, b = U.b.value; if (!(x > b.x && x < b.z && z > b.y && z < b.w) && !o.desk) burst('drop', V(x, .1, z), 2, { v: 1.2, s: .06, wide: .2 }); }
  if (o.bow && !bow) { bow = rainbow(); bow.scale.setScalar(.01); } if (bow) { if (bow.parent !== root) root.add(bow); const k = bow.scale.x; bow.scale.setScalar(k + ((o.bow ? 1.5 : .01) - k) * Math.min(1, dt * 1.2)); bow.visible = k > .05; bow.position.set(s.cx + 1, -2.5, -25); }
}
const umb = {};
const top8 = (b, c) => { for (let i = 0; i < 8; i++) b.add(new T.SphereGeometry(1, 3, 4, i * PI / 4, PI / 4, 0, PI * .4), i % 2 ? c : K.C.cream, [0, 1.75, 0], undefined, [.95, .72, .95]); };
export function umbrella(n) { const c = [K.C.coral, K.C.blue, K.C.butter, K.C.leaf2][n % 4]; return (umb[n % 4] ||= K.mesh(b => { K.post(b, .035, 1.2, K.C.wood2, [0, 1.75, 0], undefined, 5); top8(b, c); K.bead(b, .07, c, [0, 2.5, 0]); })).clone(); }

// An umbrella that opens over someone. Call it every frame for everyone who is outside; one that is no longer asked for closes by itself
const held = new Set(); let turn = 0;
export function cover(o, up, dt, n = 0, x = .3) { let u = o.um; if (!u) { if (!up) return; u = o.um = umbrella(n); u.k = 0; u.position.set(x * 1.5, 0, -.2); o.add(u); held.add(u); } u.turn = turn; u.position.x = x * 1.5; u.k += ((up ? 1 : 0) - u.k) * Math.min(1, dt * 7); const k = u.k; u.visible = k > .05; u.scale.set(.3 + k * .7, 1, .3 + k * .7); }
export function closeAll() { turn++; for (const u of held) if (u.turn < turn - 2) { u.k = 0; u.visible = false; if (!u.parent?.parent) { held.delete(u); if (u.parent) { u.parent.um = null; u.removeFromParent(); } } } }
// Your own umbrella, seen from below at the top of the screen, while you stand behind an outdoor stall
let mine = null, mk = 0; const F = new T.Vector3(), Y = new T.Vector3();
export function own(up, dt) { mk += ((up ? 1 : 0) - mk) * Math.min(1, dt * 5); if (mk < .02) { if (mine) mine.visible = false; return; } if (!mine) { mine = K.mesh(b => { top8(b, K.C.blue); for (let i = 0; i < 8; i++) { const a = i * PI / 4; K.bead(b, .035, K.C.wood2, [Math.sin(a) * .9, 1.975, Math.cos(a) * .9]); } }); mine.material = mine.material.clone(); mine.material.side = T.DoubleSide; mine.castShadow = mine.receiveShadow = false; } if (mine.parent !== root) root.add(mine); mine.visible = true; const d = cam.near + 1.1, h = Math.tan(cam.fov * PI / 360) * d, w = h * cam.aspect, k = Math.max(.75, Math.min(1.5, w * .85)); cam.getWorldDirection(F); Y.set(0, 1, 0).applyQuaternion(cam.quaternion); mine.position.copy(cam.position).addScaledVector(F, d).addScaledVector(Y, h * (.8 + (1 - mk) * .8)); if (cam.aspect > 1.15) mine.position.addScaledVector(Y.set(1, 0, 0).applyQuaternion(cam.quaternion), -w * .45); mine.position.y -= 1.95 * k; mine.scale.setScalar(k); mine.rotation.y = Math.atan2(F.x, F.z); }
