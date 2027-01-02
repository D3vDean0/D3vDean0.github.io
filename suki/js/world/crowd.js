// People who fill the market: they stroll through the aisle, stop to look at the other stalls, and cross the open floor beside ours.
// Each one is a single mesh, so a full market stays light for small phones.
import * as T from '../core/three.js';
import { cam, scene, every, quality, calm } from '../core/stage.js';
import { CAST, passer } from './people.js';
const PI = Math.PI, made = {};
export const folk = id => { const m = made[id] ||= passer(id); m.scale.setScalar(1.42 * (CAST[id].size || 1)); m.rotation.set(0, 0, 0); return m; };
// Below the best setting, a shopper who is far from the camera gets a shape with fewer corners, and no shadow of their own: the soft dark under the feet stays
const thin = {}; export function slim(m, id) { const k = quality.tier && (m.position.x - cam.position.x) ** 2 + (m.position.y - cam.position.y) ** 2 + (m.position.z - cam.position.z) ** 2 > (m.thin ? 121 : 144) ? 1 : 0; m.castShadow = !quality.tier; if (!!m.thin === !!k) return; m.thin = k; m.geometry = k ? (thin[id] ||= passer(id, 2).geometry) : folk(id).geometry; }
const AISLE = ['w1', 'n1', 'n2', 'n3', 'w2', 'n5', 'n4', 'w3', 'n6', 'n7'], FLOOR = ['n8', 'n9', 'n10', 'n12'], STOPS = [-3.7, 0, 3.7];
const near = (a, b, k) => a + Math.max(-k, Math.min(k, b - a)), turnTo = (m, r, dt) => { const d = Math.atan2(Math.sin(r - m.rotation.y), Math.cos(r - m.rotation.y)); m.rotation.y += d * Math.min(1, dt * 7); };
export const stepping = (m, t, i) => { if (calm) return; m.position.y = Math.abs(Math.sin(t * 5.5 + i)) * .05; m.rotation.z = Math.sin(t * 5.5 + i) * .035; };
export function buildCrowd(W, aisle) {
  // busy: how lively the market is, set by the game. floor: the open side is in view. edge: where people walk there
  const crowd = W.crowd = { busy: 5, floor: false, edge: 7, gap: 1, z: 0, list: [], g: new T.Group() }; scene.add(crowd.g);
  const add = (id, i, open) => { const m = folk(id), w = { m, i, open, dir: i % 2 ? -1 : 1, sp: .62 + (i * 7 % 5) * .1, lane: open ? i * .75 : -4 - (i * 3 % 5) * .3, stop: 0, wait: 0, last: 9 }; if (open) m.position.set(0, 0, -6 + i * 3.4); else m.position.set(-8 + (i * 5.3) % 16, 0, w.lane); m.rotation.y = open ? 0 : w.dir * PI / 2; m.visible = false; (open ? crowd.g : aisle).add(m); crowd.list.push(w); };
  // the second aisle, seen only when looking around: the same people again, sharing one shape
  const far = ['w2', 'n4', 'n11', 'n6', 'n8', 'w1', 'n12'].map((id, i) => ({ id, i, dir: i % 2 ? -1 : 1, sp: .6 + i % 4 * .12 }));
  AISLE.slice(0, 3).forEach((id, i) => add(id, i)); // the rest arrive one at a time, so the game opens quickly
  const rest = [...AISLE.slice(3).map((id, i) => [id, i + 3]), ...FLOOR.map((id, i) => [id, i, 1])], more = () => { const r = rest.shift(); if (!r) return; add(...r); setTimeout(more, 220); }; setTimeout(more, 2500);
  every((dt, t) => {
    const lim = [10, 10, 6, 3][quality.tier], open = [4, 4, 2, 0][quality.tier]; crowd.g.visible = crowd.floor;
    if (W.town?.visible) for (const m of W.town.keep) m.visible = quality.tier < 3 && !m.shut; // the lightest setting keeps the stalls, without the people behind them
    for (const w of far) { const i = w.i; if (!w.m) { if (!crowd.floor || rest.length) continue; w.m = folk(w.id).clone(); w.m.position.set(-10 + i * 3.6, 0, -10 - i % 3 * .7); w.m.rotation.y = w.dir * PI / 2; crowd.g.add(w.m); } const m = w.m, p = m.position; m.visible = i < [7, 7, 4, 2][quality.tier]; if (!m.visible) continue; p.x += w.dir * w.sp * dt; if (Math.abs(p.x) > 13) { p.x = Math.sign(p.x) * 13; w.dir *= -1; } turnTo(m, w.dir * PI / 2, dt); stepping(m, t, i); }
    const end = crowd.floor ? 12.5 : 8.5; for (const w of crowd.list) {
      const { m, i } = w; m.visible = w.open ? crowd.floor && i < open : aisle.visible && i < Math.min(lim, crowd.busy); if (!m.visible) continue; const p = m.position;
      if (w.open) { p.x = crowd.edge + w.lane * crowd.gap; p.z += w.dir * w.sp * dt; const q = p.z - crowd.z; if (Math.abs(q) > 8) { p.z = crowd.z + Math.sign(q) * 8; w.dir = -Math.sign(q); } turnTo(m, w.dir > 0 ? 0 : PI, dt); stepping(m, t, i); continue; }
      if (w.wait > 0) { w.wait -= dt; if (p.z > -5.55) { p.z = near(p.z, -5.6, dt * .9); stepping(m, t, i); } else p.y = m.rotation.z = 0; turnTo(m, PI, dt); continue; } // looking at a stall
      p.x += w.dir * w.sp * dt; p.z = near(p.z, w.lane, dt * .6); turnTo(m, w.dir * PI / 2, dt); stepping(m, t, i); if (Math.abs(p.x) > end) { p.x = Math.sign(p.x) * end; w.dir *= -1; w.last = 9; }
      const s = STOPS.findIndex(x => Math.abs(x + (i % 3 - 1) * .8 - p.x) < .05); if (s >= 0 && s !== w.last) { w.last = s; if ((i + s + (w.n = (w.n || 0) + 1)) % 3 === 0) w.wait = 3 + i % 4; }
    }
  });
}
