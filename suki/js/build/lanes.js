// The sidewalk in front of the gate: people going right keep to the road side, people going left to the market side.
// Whoever has someone right in front of them waits a moment instead of walking through.
export const lane = d => (d > 0 ? 2.2 : 1) + Math.random() * .06; // how far in front of the market wall
const lists = []; let turn = 0; export const join = l => lists.push(l);
const spot = q => [q.m.position.x, q.m.position.z];
export function behind(s, dx, dz, dt) {
  const [x, z] = spot(s), n = Math.hypot(dx, dz) || 1, u = s.ux = dx / n, w = s.uz = dz / n; s.turn ||= ++turn; let hit = false;
  for (const l of lists) for (const q of l) { if (q === s || q.ghost || q.dead) continue; const [a, b] = spot(q), e = a - x, f = b - z, g = Math.hypot(e, f); if (g < .05 || g > 1.25 || (e * u + f * w) / g < .7) continue; const along = (q.ux || 0) * u + (q.uz || 0) * w > .7; if (along || s.turn > (q.turn || 0)) { hit = true; break; } }
  if (!hit) { s.held = Math.max(0, (s.held || 0) - dt * .5); return false; }
  return (s.held = (s.held || 0) + dt) < 5; // never stuck for long
}
export const start = (x, z, d) => { for (let i = 0; i < 6 && lists.some(l => l.some(q => !q.ghost && !q.dead && Math.hypot(spot(q)[0] - x, spot(q)[1] - z) < 1.3)); i++) x += d * 1.2; return x; }; // a free place to come in
