// Room for helpers. work(): the free squares beside a stall. arrange(): a layout with that room beside every stall. Nothing is bought, sold or lost
import * as sim from './sim.js';
import { GATE } from './data.js';
const KINDS = ['isda', 'bilao', 'rekado', 'gulay'], order = it => { const n = KINDS.indexOf(it.k); return n < 0 ? 9 : n; };
const sides = (k, i, z, r) => { const [w, d] = sim.dims(k, r), out = []; if (r % 2) for (let a = 0; a < w; a++) out.push([i + a, z - 1], [i + a, z + d]); else for (let b = d; b--;) out.push([i - 1, z + b], [i + w, z + b]); return out; };
const taken = (items, skip) => new Set(items.filter(x => x.id !== skip && !sim.def(x).flat).flatMap(x => sim.cells(x.k, x.i, x.z, x.r)).map(c => sim.key(...c)));
export function work(P, g, used = taken(P.items, g.id)) { return sides(g.k, g.i, g.z, g.r).filter(c => sim.inside(P, ...c) && !used.has(sim.key(...c)) && !(c[0] === GATE && c[1] === sim.land(P).k1)); }
// While a thing is held: its own work square, and whether it or a neighbor would have none left
export function room(P, g) {
  const rest = P.items.filter(x => x.id !== g.id), me = { k: g.k, i: g.i, z: g.z, r: g.r, id: -1 }, all = [...rest, me], own = sim.def(me).stall ? work({ ...P, items: all }, me) : [];
  const tight = sim.def(me).stall && !own.length || !sim.def(me).flat && rest.some(x => sim.def(x).stall && work({ ...P, items: rest }, x).length && !work({ ...P, items: all }, x).length);
  return { at: own[0], tight };
}
const ok = P => P.items.every(it => !sim.def(it).stall || work(P, it).length);
export const tidy = ok;
// One try: rows from the back wall, all facing the gate, a free square after every stall, or after every second one
function rows(P, l, from, step, every) {
  const Q = { ...P, items: [] }, L = sim.land(P), W = L.i1 - L.i0 + 1, left = [...l];
  for (let z = L.k0 + from; z + 2 <= L.k1 && left.length; z += step) {
    const row = []; let x = 0; while (left.length) { const w = sim.dims(left[0].k, 0)[0], gap = row.length && (every === 1 || row.length % 2) ? 1 : 0; if (x + gap + w > W) break; row.push([left.shift(), x + gap]); x += gap + w; }
    const off = L.i0 + Math.floor((W - x) / 2); for (const [it, a] of row) { const i = off + a; if (sim.fits(Q, it.k, i, z, 0)) return null; Q.items.push({ ...it, i, z, r: 0 }); }
  }
  return !left.length && ok(Q) ? Q : null;
}
function others(Q, l) { // everything else keeps its place, or goes to the nearest free one
  for (const it of l) {
    const can = (i, z, r) => { if (sim.fits(Q, it.k, i, z, r)) return false; if (sim.def(it).flat) return true; Q.items.push({ ...it, i, z, r }); const y = ok(Q) && !lanes(Q, it, i, z, r); Q.items.pop(); return y; };
    let best = null; if (can(it.i, it.z, it.r)) best = [it.i, it.z, it.r]; else { const L = sim.land(Q); let d0 = 1e9; for (let z = L.k0; z <= L.k1; z++) for (let i = L.i0; i <= L.i1; i++) for (const r of it.k === 'table' ? [it.r] : [it.r, 0]) { const d = Math.hypot(i - it.i, z - it.z); if (d < d0 && can(i, z, r)) { d0 = d; best = [i, z, r]; } } }
    if (!best) return null; Q.items.push({ ...it, i: best[0], z: best[1], r: best[2] });
  }
  return Q;
}
const lanes = (Q, it, i, z, r) => { const c = new Set(sim.cells(it.k, i, z, r).map(x => sim.key(...x))); return Q.items.some(s => sim.def(s).stall && sim.front(s.k, s.i, s.z, s.r).some(f => c.has(sim.key(...f)))); };
export function arrange(P) { // a list of { id, i, z, r }, or null when the land is too small
  const st = P.items.filter(x => sim.def(x).stall).sort((a, b) => order(a) - order(b) || a.id - b.id), ot = P.items.filter(x => !sim.def(x).stall).sort((a, b) => sim.def(b).w * sim.def(b).d - sim.def(a).w * sim.def(a).d);
  for (const every of [1, 2]) for (const step of [4, 3]) for (const from of [1, 0]) for (const l of [st, [...st].reverse(), [...st].sort((a, b) => sim.def(b).w - sim.def(a).w)]) { const Q = rows(P, l, from, step, every), R = Q && others(Q, ot); if (R && ok(R) && R.items.every(x => !sim.fits(R, x.k, x.i, x.z, x.r, x.id))) return R.items.map(({ id, i, z, r }) => ({ id, i, z, r })); }
  return null;
}
export const layout = P => P.items.map(({ id, i, z, r }) => ({ id, i, z, r }));
export const put = (P, l) => { for (const q of l) { const it = P.items.find(x => x.id === q.id); if (it) Object.assign(it, q); } };
export const same = (P, l) => l.every(q => { const it = P.items.find(x => x.id === q.id); return it && it.i === q.i && it.z === q.z && it.r === q.r; });
