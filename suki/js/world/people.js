// Chibi people: big heads, small bodies. Each one is a few baked meshes so faces and arms can move.
import * as T from '../core/three.js';
import { Bag, bake, clay, glow } from '../core/bag.js';
import { cam, every, tween, wait, calm, quality } from '../core/stage.js';
import { maker } from './folk.js';
import { PEOPLE } from './looks.js';
const PI = Math.PI;
export const CAST = {
  player: { skin: '#eab088', hair: '#4a2f2b', style: 'ponyP', top: '#fff1dc', low: '#4a86a0', shoe: '#ffc94d', extra: 'apron', pitch: 1 },
  teroy: { skin: '#b9784f', hair: '#3a2a2a', style: 'hat', top: '#f4f1e6', low: '#58719c', shoe: '#2f8f8a', extra: 'mang', pitch: .72 },
  lola: { skin: '#e8b48e', hair: '#e6e1e6', style: 'bun', top: '#b98bd0', low: '#b98bd0', shoe: '#f0705f', extra: 'lola', dress: 1, pitch: 1.18 },
  tonton: { skin: '#d99a6c', hair: '#33262b', style: 'bowl', top: '#ffd35c', low: '#5b8fd6', shoe: '#f0705f', extra: 'kid', size: .8, pitch: 1.55 },
  dindo: { skin: '#c4875b', hair: '#33262b', style: 'cap', top: '#6fb86f', low: '#59637a', shoe: '#7a4b45', extra: 'towel', pitch: .8 },
  weng: { skin: '#f0c09a', hair: '#54332c', style: 'lowbun', top: '#7fd0c4', low: '#7fd0c4', shoe: '#ffffff', extra: 'nurse', pitch: 1.12 },
  bebang: { skin: '#dba077', hair: '#6b3a30', style: 'curly', top: '#f58a76', low: '#f58a76', shoe: '#8a5fb0', extra: 'cook', dress: 1, wide: 1.18, pitch: 1.05 },
  ising: { skin: '#c68a5f', hair: '#d8d2d6', style: 'scarf', top: '#7fbf9a', low: '#d0704f', shoe: '#8a5a3c', extra: 'ising', dress: 1, pitch: .98 },
  joy: { skin: '#e2a67c', hair: '#3b2a30', style: 'pony', top: '#8fb8ea', low: '#e9d8bf', shoe: '#fff', pitch: 1.2 },
  boyet: { skin: '#b9784f', hair: '#2f2430', style: 'cap', top: '#f6b35c', low: '#5a6f8f', shoe: '#7a4b45', extra: 'towel', pitch: .7 },
  nita: { skin: '#f0c4a0', hair: '#6a4030', style: 'lowbun', top: '#e892a8', low: '#e892a8', dress: 1, wide: 1.1, shoe: '#8a5fb0', pitch: 1.1 },
  gino: { skin: '#d39a70', hair: '#2b2028', style: 'bowl', top: '#ffffff', low: '#3f5f94', shoe: '#33262b', extra: 'school', size: .94, pitch: 1.25 },
  caloy: { skin: '#b9784f', hair: '#4a3a3a', style: 'hat', top: '#f7a9b8', low: '#58719c', shoe: '#7a4b45', extra: 'mang', pitch: .85 },
  w1: { skin: '#e2a67c', hair: '#3b2a30', style: 'pony', top: '#8fb8ea', low: '#e9d8bf', shoe: '#fff' }, w2: { skin: '#c98a5f', hair: '#2f2430', style: 'cap', top: '#f6b35c', low: '#5a6f8f', shoe: '#7a4b45' }, w3: { skin: '#f0c4a0', hair: '#6a4030', style: 'curly', top: '#e892a8', low: '#e892a8', dress: 1, shoe: '#fff' },
};
const { player, tonton, weng, boyet, dindo } = CAST;
Object.assign(CAST, { // new faces, and how old friends look as the years pass
  me5: { ...player, top: '#8fd0c8' }, me7: { ...player, extra: 0, top: '#2f9a98', low: '#fff1dc', shoe: '#7a4b45' }, me8: { ...player, extra: 0, top: '#fff6e0', low: '#2f9a98' },
  ton2: { ...tonton, size: .9, top: '#7cc6b8', pitch: 1.4 }, ton3: { ...tonton, size: 1.03, extra: 'specs', top: '#4b86c9', low: '#4a4f6a', shoe: '#fff', pitch: 1.1 }, weng2: { ...weng, extra: 'apron', top: '#ffe08a', low: '#4a86a0' },
  mama: { skin: '#dba077', hair: '#33262b', style: 'lowbun', top: '#ffffff', low: '#5b8fd6', shoe: '#f0705f', extra: 'cook', dress: 1, pitch: 1.12 },
  jun: { skin: '#c98a5f', hair: '#2f2430', style: 'bowl', top: '#ffffff', low: '#2f9a98', shoe: '#33262b', extra: 'apron', pitch: 1.05 },
  mika: { skin: '#e8b48e', hair: '#3b2a30', style: 'lowbun', top: '#ffb84f', low: '#4a5f94', shoe: '#7a4b45', extra: 'hard', pitch: 1.15 },
  gil: { skin: '#e2a67c', hair: '#8f8a92', style: 'bowl', top: '#f7efdc', low: '#3b3440', shoe: '#33262b', extra: 'tie', wide: 1.14, pitch: .78 },
  luz: { skin: '#b9784f', hair: '#4a3a3a', style: 'hat', top: '#a5cf6e', low: '#8a5fb0', shoe: '#f0705f', extra: 'towel', pitch: 1.02 },
  // market people: they walk around, look at the stalls and buy
  n1: { skin: '#c4875b', hair: '#33262b', style: 'cap', top: '#8fd0c8', low: '#4a4f6a', shoe: '#fff', wide: 1.12 }, n2: { skin: '#eab088', hair: '#5a3a30', style: 'lowbun', top: '#ffd35c', low: '#d0704f', shoe: '#fff', extra: 'specs' },
  n3: { skin: '#b9784f', hair: '#d8d2d6', style: 'hat', top: '#f7efdc', low: '#6b5560', shoe: '#7a4b45', extra: 'towel' }, n4: { skin: '#dba077', hair: '#2b2028', style: 'pony', top: '#f7a9b8', low: '#5b8fd6', shoe: '#ffc94d', size: .8, extra: 'kid' },
  n5: { skin: '#e8b48e', hair: '#e6e1e6', style: 'bun', top: '#8fcf9a', low: '#8fcf9a', dress: 1, shoe: '#8a5fb0' }, n6: { skin: '#d39a70', hair: '#33262b', style: 'bowl', top: '#7fb4ea', low: '#fff1dc', shoe: '#e2604f', size: .82, extra: 'school' },
  n7: { skin: '#a96c45', hair: '#2f2430', style: 'curly', top: '#c98ad0', low: '#c98ad0', dress: 1, shoe: '#ffc94d', wide: 1.1 }, n8: { skin: '#e2a67c', hair: '#33262b', style: 'bowl', top: '#ff9a78', low: '#4a5f94', shoe: '#fff', extra: 'specs' },
  n9: { skin: '#c98a5f', hair: '#54332c', style: 'scarf', top: '#ffb84f', low: '#7a4aa8', dress: 1, shoe: '#8a5a3c' }, n10: { skin: '#f0c09a', hair: '#8f8a92', style: 'cap', top: '#fff6e0', low: '#59637a', shoe: '#7a4b45', extra: 'specs' },
  n11: { skin: '#b9784f', hair: '#33262b', style: 'pony', top: '#7cc6b8', low: '#f7efdc', shoe: '#e2604f' }, n12: { skin: '#e2a67c', hair: '#3a2a2a', style: 'bowl', top: '#a5cf6e', low: '#6b5560', shoe: '#33262b', extra: 'towel', wide: 1.14 },
  n13: { skin: '#dba077', hair: '#6b3a30', style: 'lowbun', top: '#f0705f', low: '#f0705f', dress: 1, shoe: '#fff', extra: 'cook' }, n14: { skin: '#c4875b', hair: '#cfc8c4', style: 'bun', top: '#ffd9a0', low: '#ffd9a0', dress: 1, shoe: '#2f8f8a' },
  // the people you can hire
  bong: { skin: '#b9784f', hair: '#2f2430', style: 'cap', top: '#ff9f5a', low: '#4a5f94', shoe: '#fff', extra: 'apron', wide: 1.16, pitch: .66 },
  tess: { skin: '#e2a67c', hair: '#33262b', style: 'lowbun', top: '#c3a5e2', low: '#5a6f8f', shoe: '#2f9a98', extra: 'apron', pitch: 1.16 },
  cora: { skin: '#e8b48e', hair: '#8f8a92', style: 'bun', top: '#7fb4ea', low: '#7fb4ea', shoe: '#8a5a3c', extra: 'cook', dress: 1, pitch: .96 },
  ador: { skin: '#b97a50', hair: '#cfc8c4', style: 'short', top: '#7fa9c9', low: '#5a4a52', shoe: '#8a5a3c', extra: 'towel', size: 1, pitch: .72 },
  paeng: { skin: '#c4875b', hair: '#33262b', style: 'bowl', top: '#8fd06f', low: '#c9553f', shoe: '#ffc94d', extra: 'towel', size: .97, pitch: 1.02 },
  newb: { skin: '#d39a70', hair: '#33262b', style: 'bowl', top: '#c3a5e2', low: '#7a6a5b', shoe: '#4b9fd6', pitch: 1.3 },
  kardo: { ...boyet, extra: 'towel', style: 'hat', top: '#7fb4ea', pitch: .74 }, fish2: { ...dindo, extra: 0, top: '#f7a14c' },
});
// The player is a woman or a man. The man has the same clothes with his own hair and shoes
for (const k of ['player', 'me5', 'me7', 'me8']) CAST[k + 'M'] = { ...CAST[k], style: 'crop', hair: '#33262b', shoe: k === 'player' || k === 'me5' ? '#4b9fd6' : CAST[k].shoe, top: k === 'player' ? '#fff1dc' : CAST[k].top, wide: 1.08, pitch: .78 };
// How everyone looks is in looks.js (drawn by folk.js and wardrobe.js). Here stay the voices and the sizes
for (const k in PEOPLE) CAST[k].size = PEOPLE[k].size || 1;
const LOOK = 'bilog', made = {}, draw = (id, far) => made[id + far] ||= maker(PEOPLE[id], LOOK, far);
let man = 0; export const beMan = v => { man = v ? 1 : 0; };
export const toque = () => bake(b => { b.tube(.3, .28, .16, '#fff', [0, 0, 0]); for (let i = 0; i < 6; i++) b.ball(.17, '#fff', [Math.cos(i * 1.05) * .17, .18, Math.sin(i * 1.05) * .17], undefined, undefined, 10); b.ball(.2, '#fff', [0, .24, 0]); });
const bank = {};
const geo = (k, fn) => bank[k] ||= (() => { const b = new Bag(); fn(b); return b.geo(); })();
// When the graphics get lighter or richer, everyone who stands there changes too
const live = new Set(), isFar = () => quality.tier > 1 ? 1 : 0; let was = 0; const shady = new Set(); quality.on.push(() => { for (const f of shady) f(); if (was === isFar()) return; was = isFar(); for (const f of live) f(was); });
export function person(id) {
  const me = id; if (man && CAST[id + 'M']) id += 'M';
  const s = CAST[id], g = new T.Group(), parts = []; let far = isFar(), D = draw(id, far); const inn = new T.Group(), H = new T.Group(), part = (k, fn) => geo(id + (far ? '~' : '.') + k, b => { b.far = far; fn(b); }), m = (k, fn, par, cast) => { const o = new T.Mesh(part(k, fn), clay); parts.push([o, k, fn]); o.own = 1; o.cast = !!cast; o.castShadow = o.cast && !quality.tier; par.add(o); return o; };
  g.scale.setScalar(1.42 * (s.size || 1)); g.add(inn); m('b', b => D.torso(b), inn, true).receiveShadow = true;
  H.position.y = D.nk; inn.add(H); m('h', b => D.head(b), H, true);
  const refit = v => { far = v; D = draw(id, far); for (const [o, k, fn] of parts) { const q = part(k, fn); for (const c of o.children) if (c.isLine2) c.geometry = q; o.geometry = q; } }; live.add(refit); const shadow = () => { for (const [o] of parts) o.castShadow = o.cast && !quality.tier; }; shady.add(shadow);
  // Each face is made the first time it is needed
  const E = {}, M = {}, eyeOf = k => E[k] ||= m('e' + k, b => D.eyes(b, k), H), mouthOf = k => M[k] ||= m('m' + k, b => D.mouth(b, k), H), only = (L, k, of) => { of(k); for (const q in L) L[q].visible = q === k; };
  const arm = x => { const a = new T.Group(); a.position.set(x * D.armAt[0], D.armAt[1], D.armAt[2]); m('a' + x, b => b.at([0, 0, 0], null, [x, 1, 1], () => D.arm(b)), a, true); a.rotation.z = x * .42; inn.add(a); return a; };
  // Below the best setting, someone who stands far away and only waits is drawn as one piece. Close by, or with busy hands, the parts are back
  let one = null, solid = 0; const where = new T.Vector3(), plain = (a, x) => a.children.every(c => c.own) && !a.rotation.x && !a.rotation.y && Math.abs(a.rotation.z - x * .42) < .02;
  const whole = () => { if (!quality.tier || p.talk || !H.children.every(c => c.own) || Math.abs(H.rotation.x) + Math.abs(H.rotation.y) > .02 || !plain(p.armL, -1) || !plain(p.armR, 1)) return 0; return where.setFromMatrixPosition(g.matrixWorld).distanceToSquared(cam.position) > (solid ? 121 : 144); };
  const gather = () => { const v = whole() ? 1 : 0; if (v === solid) return; solid = v; if (v && !one) { one = new T.Mesh(geo(id + '#', b => figure(b, id, 2)), clay); one.own = 1; one.receiveShadow = true; inn.add(one); } one.visible = !!v; for (const o of [inn.children.find(c => c === parts[0][0]), H, p.armL, p.armR]) o.visible = !v; };
  const p = { id: me, g, inn, head: H, armL: arm(-1), armR: arm(1), seed: Math.random() * 9, talk: 0, eye: 'open', mouth: 'smile', pitch: s.pitch };
  p.face = (e = 'open', mo = 'smile') => { p.eye = e; p.mouth = mo; only(E, e, eyeOf); only(M, mo, mouthOf); }; p.face();
  p.blink = on => { if (p.eye === 'open') only(E, on ? 'happy' : 'open', eyeOf); };
  p.flap = on => only(M, on ? 'open' : p.mouth, mouthOf);
  p.wave = async (n = 3) => { await tween(p.armR.rotation, { z: 2.7 }, 260, 'out'); for (let i = 0; i < n; i++) { await tween(p.armR.rotation, { z: 2.2 }, 130); await tween(p.armR.rotation, { z: 2.8 }, 130); } await tween(p.armR.rotation, { z: .42 }, 300); };
  p.jump = async (h = .22) => { await tween(inn.position, { y: h }, 150, 'out'); await tween(inn.position, { y: 0 }, 170, 'in'); };
  let next = 1 + Math.random() * 3;
  const stop = every((dt, t) => {
    if (!g.visible) return; gather(); const q = t * 2.2 + p.seed; if (!calm) { inn.scale.set(1 - Math.sin(q) * .008, 1 + Math.sin(q) * .018, 1 - Math.sin(q) * .008); H.rotation.z = Math.sin(q * .43) * .035 + (p.talk ? Math.sin(t * 9) * .03 : 0); }
    if (p.talk) p.flap(Math.sin(t * 17) > 0);
    next -= dt; if (next < 0) { p.blink(true); if (next < -.13) { p.blink(false); next = 2 + Math.random() * 3; } }
  });
  p.off = () => { stop(); live.delete(refit); shady.delete(shadow); };
  p.say = on => { p.talk = on; if (!on) p.flap(false); };
  p.walk = async (to, ms = 1100) => { const a = { k: 0 }, f = g.position.clone(), side = to.x - f.x; const ry = g.rotation.y; await tween(g.rotation, { y: Math.abs(side) > .3 ? Math.sign(side) * 1.25 : ry }, 160); await tween(a, { k: 1 }, ms, 'io', () => { g.position.lerpVectors(f, to, a.k); inn.position.y = Math.abs(Math.sin(a.k * PI * ms / 210)) * .06; inn.rotation.z = Math.sin(a.k * PI * ms / 210) * .05; }); inn.position.y = inn.rotation.z = 0; };
  p.hold = (m, q, r) => { m.position.set(...q.map(v => v / 1.42)); m.scale.multiplyScalar(1 / 1.42); if (r) m.rotation.set(...r); p.inn.add(m); return m; };
  p.gone = () => { p.off(); g.removeFromParent(); };
  return p;
}
// A passer-by for the background: one mesh, no moving parts
const figure = (b, id, far) => { const D = draw(id, far); b.far = far; D.torso(b); b.at([0, D.nk, 0], null, null, () => { D.head(b); D.eyes(b, 'open'); D.mouth(b, 'smile'); }); for (const x of [-1, 1]) b.at([x * D.armAt[0], D.armAt[1], 0], [0, 0, x * .38], [x, 1, 1], () => D.arm(b)); return D; };
export function passer(id, far = 1) { return bake(b => { const D = figure(b, id, far); b.box(.24, .22, .14, .05, '#f3dca6', [D.armAt[0] + .15, .17, .02]); }, clay, false, false); }

// Tagpi, the market cat: cream with orange and brown patches
export function cat() {
  const g = new T.Group(), C = '#fff1dc', O = '#f2a45c', K = '#7a5548', part = fn => { const m = bake(fn); return m; };
  const bod = part(b => { b.lathe([[0, 0], [.25, 0], [.29, .1], [.25, .32], [.16, .5], [0, .56]], C); b.ball(.17, O, [-.17, .3, -.06], [.7, 1.1, .9]); b.ball(.13, K, [.16, .16, -.12], [.75, 1, 1]); for (const x of [-1, 1]) { b.ball(.085, C, [x * .12, .05, .22], [1, .75, 1.3], undefined, 10); b.pill(.06, .18, C, [x * .1, .2, .17]); } });
  const H = new T.Group(); H.position.set(0, .5, .06);
  H.add(part(b => { b.ball(.31, C, [0, .2, 0], [1.12, .92, .95], undefined, 20); b.dome(.316, .85, O, [-.01, .2, -.01], [-.35, 0, .55], [1.12, .93, .96]); b.dome(.315, .55, K, [.01, .2, -.02], [-.35, 0, -.7], [1.12, .93, .96]);
    for (const x of [-1, 1]) { b.cone(.11, .2, 4, x < 0 ? O : K, [x * .2, .47, 0], [0, .78, -x * .28]); b.cone(.06, .12, 4, '#ffb3a8', [x * .2, .455, .055], [.1, .78, -x * .28]); for (const y of [0, 1]) b.pill(.006, .16, '#fff', [x * .33, .14 + y * .05, .2], [0, x * .4, PI / 2 + x * (.12 - y * .25)]); b.ball(.06, '#ffb3a8', [x * .22, .12, .23], [1, .6, .4], undefined, 8); }
    b.ball(.028, '#e8766f', [0, .165, .3], [1.3, .9, 1], undefined, 8); for (const x of [-1, 1]) b.ring(.035, .009, '#7a4a50', [x * .034, .135, .295], [0, 0, PI], undefined, PI, 6); }));
  const eo = part(b => { for (const x of [-1, 1]) { b.ball(.05, '#3a2430', [x * .125, .215, .265], [.95, 1.3, .5], undefined, 10); b.ball(.018, '#fff', [x * .125 + .016, .245, .292], undefined, undefined, 6); } }), ec = part(b => { for (const x of [-1, 1]) b.ring(.045, .013, '#3a2430', [x * .125, .2, .282], [0, 0, 0], undefined, PI, 8); }); H.add(eo, ec);
  const tail = new T.Group(); tail.position.set(.14, .08, -.2); tail.add(part(b => { b.pipe([[0, 0, 0], [.22, .02, -.05], [.36, .16, -.04], [.36, .36, 0]], .06, C, 12); b.ball(.075, O, [.36, .37, 0], [1, 1.2, 1]); }));
  g.add(bod, H, tail); const c = { g, head: H, tail, happy: on => { ec.visible = on; eo.visible = !on; c.is = on; }, is: false }; c.happy(false);
  let nx = 2; every((dt, t) => { if (!g.visible) return; tail.rotation.z = Math.sin(t * 1.7) * .22; tail.rotation.y = Math.sin(t * 1.1) * .25; if (!calm) bod.scale.y = 1 + Math.sin(t * 2) * .02; nx -= dt; if (!c.is && nx < 0) { ec.visible = true; eo.visible = false; if (nx < -.14) { c.happy(false); nx = 2 + Math.random() * 4; } } });
  return c;
}
export { wait };
