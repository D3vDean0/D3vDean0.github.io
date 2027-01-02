// The sandy square beside the market: children play ball, neighbours rest on the bench and others walk up the path to look at the sea.
// They only live there and buy nothing. Slower phones show fewer of them, and when the square is out of the picture they rest.
import { quality, calm } from '../core/stage.js';
import { slim, folk, stepping } from '../world/crowd.js';
import * as T from '../core/three.js';
import * as K from '../toy/kit.js';
import { root, outline, height } from './view.js';
const PI = Math.PI, R = Math.random, COUNT = [6, 4, 3, 2], ROLE = ['kid', 'kid', 'sit', 'walk', 'sit', 'walk'], LOOK = { kid: ['n2', 'n6'], sit: ['w3', 'n9', 'n10'], walk: ['n12', 'n4', 'n14'] };
// Two places on the bench (it looks at the market), the open sand for the game, and the corner where everybody comes from
const SEAT = [[24.14, 1], [24.14, 2]], GAMES = [[20.4, -1.8], [21.2, -4.6], [20.6, -7.4]], VIEW = [[19.4, -11.6], [20.8, -12.2]], DOOR = [33.5, 6.6], IN = [22.2, 5.6];
export const list = []; let n = 0, gap = 0, ball = null, game = null, yard = null, shown = false;
const ground = (x, z) => Math.max(-.08, Math.min(.02, height(x, z) ?? 0)) + (z > 5.5 ? .02 : 0);
function add(role, k, here) {
  const look = LOOK[role].find(l => !list.some(s => s.look === l)) || LOOK[role][0], m = folk(look).clone(), s = { role, k, look, m, n: n++, x: DOOR[0], z: DOOR[1] + k * .5, face: -PI / 2, t: 0, st: 'go', route: [], sp: role === 'kid' ? 2.1 : 1.05 + R() * .35 };
  if (role === 'kid') m.scale.multiplyScalar(.72); m.visible = true; outline(m); yard.add(m); list.push(s); plan(s);
  if (here) { const to = s.route.at(-1); [s.x, s.z] = to; s.route = []; arrive(s); if (role === 'walk') s.t = 1 + R() * 3; } place(s, 0);
}
// A beach ball, round on every side because it rolls: coral with a cream band
function beach() { const g = new T.SphereGeometry(.24, 12, 10), P = g.attributes.position, c = [], a = new T.Color('#FF7F6B'), b = new T.Color('#FFFDF9'); for (let i = 0; i < P.count; i++) (Math.abs(P.getY(i)) < .03 ? b : a).toArray(c, i * 3); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const m = new T.Mesh(g, K.mat()); m.castShadow = true; return m; }
// Where somebody goes next
function plan(s) { if (s.role === 'kid') { const [x, z] = spot(s.k); s.route = [[...IN], [x, z]]; } else if (s.role === 'sit') { const [x, z] = SEAT[s.k]; s.route = [[IN[0], IN[1]], [22.5, z], [x - .75, z], [x, z]]; } else { const [x, z] = VIEW[s.k]; s.route = [[...IN], [22.4, -2], [21.4, -9], [x, z]]; } s.st = 'go'; }
function arrive(s) { if (s.role === 'sit') { s.st = 'sit'; s.face = -PI / 2; s.t = 18 + R() * 20; } else if (s.role === 'walk') { s.st = 'look'; s.face = PI; s.t = 5 + R() * 6; } else s.st = 'play'; }
function home(s) { if (s.bye) return; s.bye = 1; s.st = 'go'; const up = s.z < -3 ? [[22.4, -2]] : []; s.route = [...(s.role === 'sit' && s.x > 23.6 ? [[23.2, s.z]] : []), ...up, [...IN], [26, 6.6], [...DOOR]]; }
// The two children: they throw the ball to each other, and now and then run after one another
const spot = k => { const [x, z] = GAMES[game ? game.at : 0], a = .5 + k * PI; return [x + Math.cos(a) * 1.25, z + Math.sin(a) * 1.05]; };
function play(dt, t) {
  const kids = list.filter(s => s.role === 'kid' && s.st === 'play' && !s.bye), two = kids.length === 2; ball.visible = two && game.k === 'ball'; if (!two) { for (const s of kids) s.m.position.y = ground(s.x, s.z); return; }
  game.t -= dt; const [cx, cz] = GAMES[game.at];
  if (game.t < 0) { if (game.k === 'run') { game.k = 'ball'; game.t = 12 + R() * 10; game.u = 0; } else { game.k = 'run'; game.t = 5 + R() * 3; game.a = .5; } if (game.k === 'ball') game.at = (game.at + 1 + (R() * 2 | 0)) % GAMES.length; }
  if (game.k === 'run') { game.a += dt * 1.55; kids.forEach(s => { const a = game.a + s.k * PI; to(s, cx + Math.cos(a) * 1.25, cz + Math.sin(a) * 1.05, dt, t, 2.6); }); return; }
  let ready = true; kids.forEach(s => { const [x, z] = spot(s.k); if (Math.hypot(x - s.x, z - s.z) > .08) { to(s, x, z, dt, t, 2.3); ready = false; } else { const o = kids[1 - kids.indexOf(s)]; s.face = Math.atan2(o.x - s.x, o.z - s.z); s.hop = Math.max(0, (s.hop || 0) - dt * 3); s.m.position.y = ground(s.x, s.z) + (calm ? 0 : Math.sin(Math.min(1, s.hop) * PI) * .16); s.m.rotation.z *= .8; } });
  ball.visible = ready; if (!ready) return; const [a, b] = kids.sort((p, q) => p.k - q.k); game.u += dt / 1.15; if (game.u >= 2) game.u -= 2; const u = game.u % 1, from = game.u < 1 ? a : b, next = game.u < 1 ? b : a; if (u < .05 && !(from.hop > .3)) from.hop = 1;
  const q = .18 + u * .64; ball.position.set(from.x + (next.x - from.x) * q, .5 + Math.sin(u * PI) * 1, from.z + (next.z - from.z) * q); ball.rotation.x += dt * 5;
}
function to(s, x, z, dt, t, sp) { const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz), k = Math.min(d, sp * dt); if (d > .001) { s.x += dx / d * k; s.z += dz / d * k; s.face = Math.atan2(dx, dz); } stepping(s.m, t * (s.role === 'kid' ? 1.6 : 1), s.n); s.m.position.y = (calm ? 0 : s.m.position.y) + ground(s.x, s.z); return d <= k + .001; }
function place(s, dt) { const m = s.m; m.position.x = s.x; m.position.z = s.z; slim(m, s.look); const r = Math.atan2(Math.sin(s.face - m.rotation.y), Math.cos(s.face - m.rotation.y)); m.rotation.y += dt ? r * Math.min(1, dt * 7) : r; }
// on: it is a day outside. wet: it rains, so only those with an umbrella stay. look: where the camera looks, to rest when nobody sees them
export function tick(dt, t, { on, here, wet, look }) {
  if (!yard) { yard = new T.Group(); root.add(yard); ball = beach(); yard.add(ball); ball.visible = false; }
  if (!yard.parent) root.add(yard); yard.visible = here && Math.abs(look.x - 23) < look.w * .75 + 7; const max = COUNT[quality.tier] ?? 2;
  if (!yard.visible && shown) return; if (!on && !list.length) return; game ||= { k: 'ball', t: 14, at: 0, a: 0, u: 0 };
  if (!shown) { shown = true; if (on) for (let i = 0; i < max; i++) if (!wet || ROLE[i] === 'walk') add(ROLE[i], ROLE.slice(0, i).filter(r => r === ROLE[i]).length, true); gap = 6; }
  if (on && (gap -= dt) < 0) { gap = 3 + R() * 4; for (let i = 0; i < max; i++) { const k = ROLE.slice(0, i).filter(r => r === ROLE[i]).length; if ((!wet || ROLE[i] === 'walk') && !list.some(s => s.role === ROLE[i] && s.k === k && !s.bye)) { add(ROLE[i], k); break; } } }
  for (let i = list.length; i--;) { const s = list[i]; if (!on || wet && s.role !== 'walk' || ROLE.slice(0, max).filter(r => r === s.role).length <= s.k) home(s);
    if (s.st === 'go') { const q = s.route[0]; if (!q) { if (s.bye) { s.m.removeFromParent(); list.splice(i, 1); continue; } arrive(s); } else if (to(s, q[0], q[1], dt, t, s.sp * (s.bye && wet ? 1.7 : 1))) s.route.shift(); }
    else if (s.st === 'sit') { s.m.position.y = .32; s.m.rotation.z = calm ? 0 : Math.sin(t * 1.6 + s.n) * .025; if ((s.t -= dt) < 0) { s.m.position.y = 0; home(s); } }
    else if (s.st === 'look') { s.m.position.y = ground(s.x, s.z); s.m.rotation.z = calm ? 0 : Math.sin(t * 1.5 + s.n) * .025; if ((s.t -= dt) < 0) home(s); }
  }
  ball.castShadow = !quality.tier; /* below the best setting shadows are drawn less often, which looks jumpy under a flying ball */ play(dt, t); for (const s of list) place(s, dt);
}
export const people = () => yard?.visible ? list.map(s => s.m) : [];
export function clear() { for (const s of list) s.m.removeFromParent(); list.length = 0; shown = false; game = null; if (ball) ball.visible = false; }
export const sleep = on => { if (yard) yard.visible = !on; };
export const shades = () => yard?.visible ? list.filter(s => s.st !== 'sit').map(s => s.role === 'kid' ? [s.x, s.z, 1.1, 1, ground(s.x, s.z) + .075] : [s.x, s.z, 1.5, 1.35, ground(s.x, s.z) + .075]) : [];
