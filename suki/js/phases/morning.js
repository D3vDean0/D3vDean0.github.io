// 2. Morning: lay the fish on ice by hand, then shoo the flies.
import { S, ui, t, V, T, W, frame, mood, temp, fishMesh, hop, wait, tween, snd, burst, at, spot, LIE, audio, SLOTS, input, planeAt, rub, during, say, platform, squash, toScreen, FISH } from './kit.js';
import { TUB, fan, fly, priceTag } from '../world/market.js';
import { save, script } from '../core/state.js';
import { slots } from './kit.js';
import { beats, silent } from './beats.js';
import { roadOpen } from './road.js';
import { curtain, stageReset, backView, bring } from './kit.js';
import { run } from './acts.js';
import { shelf } from './shop.js';
export const TABLE = { at: [0, 1.05, .55], az: 0, el: .74, w: 4.5, h: 5.2, up: -.1 };
export async function morning() {
  if (S.ch === 1) return roadOpen(); const d = script() || { flies: S.cd % 3 ? 0 : 5 }; let shut = 0;
  if ((S.ch === 3 || S.ch === 4)) { if (d.am && S.at < d.am.length) await run(d.am); return; }
  if (S.ch > 2 && d.am && S.at < d.am.length) { await run(d.am); await curtain(true); stageReset(); shut = 1; }
  if (S.ch > 3) { W.can.visible = true; mood('morning', 0); audio.mood('day'); shelf(); backView(true); const me = bring('player'); me.g.position.set(-.35, .2, 1.25); me.g.rotation.y = Math.PI; frame({ at: [.15, 1.55, -.6], az: Math.PI - .42, el: .16, w: 5.6, h: 6.8, up: .02 }, 0); if (S.look.weng) { const w = bring('weng'); w.g.position.set(1.35, .2, 1.25); w.g.rotation.y = Math.PI; w.wave(2); } if (shut) await curtain(false); await wait(400); await ui.act(t('open')); return; }
  if (shut) { frame(TABLE, 0); await curtain(false); }
  W.scale.visible = W.can.visible = false; W.tub.visible = true; mood('morning', 0); audio.mood('day'); frame({ at: [0, 1.4, 0], az: .25, el: .3, w: 6, h: 7, up: 0 }, 0); frame(TABLE, 1500); await wait(700);
  if (d.old === 2 && !ui.quiet) { W.cat.g.position.set(1.5, .98, 1.75); await wait(500); snd('meow'); W.cat.happy(true); burst('spark', V(.9, 1.2, 1.9), 6); await say({ id: 'cat', face() {}, say() {}, pitch: 2 }, 'm2a'); W.cat.home(); W.cat.happy(false); }
  if (d.wake && ui.quiet) d.wake.forEach(b => silent(b, W.cat)); else if (d.wake) { // the small surprise of the day
    const w = d.wake[0].do; if (w === 'rainbow') { frame({ at: [0, 2.6, -6], az: 0, el: .06, w: 10, h: 12 }, 1200); await wait(900); } if (w === 'taho') frame({ at: [0, 1.5, -.9], az: 0, el: .27, w: 3.35, h: 4.4, up: .04 }, 900);
    await beats(W.cat, d.wake); if (w === 'taho' || w === 'rainbow') frame(TABLE, 900); await wait(300);
  }
  const ms = S.stock.map((f, i) => { const m = temp(fishMesh(f.sp, f.tired)); m.f = f; m.home = V(TUB.x + ((i % 5) - 2) * .46, TUB.y + .3 + (i > 4 ? .14 : 0), TUB.z + (i > 4 ? .1 : -.12)); m.position.copy(m.home); m.rotation.set(LIE, 0, (i * 1.7 % 1) - .5); m.scale.setScalar(.92); f.slot = -1; return m; });
  await arrange(ms, S.cd > 2 || S.ch > 2 || ui.quiet); W.tub.visible = false; tags(); ms.forEach(m => { m.rotation.set(LIE + .42, 0, 0); }); if (d.flies) await flies(ms, d.flies); ui.tip(t('m3')); burst('spark', V(0, 1.6, 0), 12, { wide: 3 }); snd('win'); save(); await ui.act(t('open'));
}
// quick: from the third day a button can lay everything out
export function arrange(ms, quick) {
  return new Promise(done => {
    const SLOTS = slots(), tilt = LIE + (S.ch === 1 ? .16 : .42); let held = null, start = null, base = null, over = false; ui.tip(t(S.ch === 1 ? 'r1' : 'm1')); const free = () => SLOTS.findIndex((_, i) => !ms.some(m => m.f.slot === i)); const next = () => ms.find(m => m.f.slot < 0);
    const g = () => { const m = next(); ui.guide(m && { kind: 'drag', key: 'arr', at: () => spot(m), to: () => toScreen(SLOTS[Math.max(0, free())]) }); if (!m) ui.act(t('m1ok')).then(() => { input.clear(); ui.guide(null); done(); }); else if (quick && !over) { over = true; ui.act(t('auto2'), 'cream').then(async () => { input.set({}); for (let q; (q = next());) { put(q, free()); await wait(110); } }); } };
    const put = (m, i) => { const other = ms.find(o => o !== m && o.f.slot === i), old = m.f.slot; m.f.slot = i; tween(m.rotation, { x: tilt, z: 0 }, 260); hop(m, SLOTS[i].clone(), 300, .25).then(() => { snd('ice'); snd('slap'); burst('ice', SLOTS[i], 7, { wide: .8 }); squash(m, .1); platform.buzz(8); }); if (other) { other.f.slot = old; hop(other, old < 0 ? other.home.clone() : SLOTS[old].clone(), 320, .4); if (old < 0) ui.hideAct(); } g(); }; g();
    input.set({
      down(p) { ui.touch(); let d = 70; held = null; for (const m of ms) { const [x, y] = spot(m), q = Math.hypot(x - p.x, y - p.y); if (q < d) { d = q; held = m; } } if (held) { start = p; base = held.position.clone(); snd('pop', 1); tween(held.position, { y: 1.5 }, 120, 'out'); } },
      move(p) { if (!held) return; const q = planeAt(p, 1.45); if (q) { held.position.x = q.x; held.position.z = q.z - .12; held.rotation.z += (Math.max(-.4, Math.min(.4, (q.x - base.x) * .2)) - held.rotation.z) * .2; } },
      up(p) { if (!held) return; const m = held; held = null; const q = planeAt(p, 1.2) || base; if (Math.hypot(p.x - start.x, p.y - start.y) < 14) { if (m.f.slot < 0) return put(m, free()); return void hop(m, SLOTS[m.f.slot].clone(), 220, .2); } if (q.z > 1.25) { if (m.f.slot >= 0) return void hop(m, SLOTS[m.f.slot].clone(), 260, .2); return void hop(m, m.home.clone(), 260, .2); }
        let b = 0, e = 99; SLOTS.forEach((s, i) => { const w = Math.hypot(s.x - q.x, (s.z - q.z) * 1.3); if (w < e) { e = w; b = i; } }); if (m.f.slot < 0 && ms.some(o => o.f.slot === b)) { b = SLOTS.map((s, i) => [Math.hypot(s.x - q.x, s.z - q.z), i]).filter(([, i]) => !ms.some(o => o.f.slot === i)).sort((x, y) => x[0] - y[0])[0][1]; } put(m, b); },
    });
  });
}
export function tags() { // a price card at the back of the ice for each fish still there
  W.tags.clear(); const ks = [...new Set(S.stock.filter(f => !f.gone).map(f => f.sp))]; ks.forEach((k, i) => { const g = priceTag('₱' + FISH[k].sell, FISH[k].tag), col = S.stock.filter(f => !f.gone && f.sp === k && f.slot >= 0).map(f => SLOTS[f.slot].x); g.scale.setScalar(.8); g.position.set((i - (ks.length - 1) / 2) * 1.35, .93, 1.03); W.tags.add(g); });
}
async function flies(ms, n) {
  const f = temp(fan()), fl = []; f.visible = false; for (let i = 0; i < n; i++) { const m = temp(fly()); m.b = V(((i * 1.13) % 3.2) - 1.6, 1.62, ((i * .71) % 1.3) - .6); m.sd = i * 2.1; fl.push(m); } snd('buzz'); let sw = 0;
  during((dt, c) => { fl.forEach(m => { if (m.off) return; const s = c * 1.3 + m.sd; m.position.set(m.b.x + Math.sin(s) * .28, m.b.y + Math.sin(s * 2.1) * .1, m.b.z + Math.cos(s * 1.3) * .2); m.rotation.y = -s; m.w.forEach((w, k) => { w.rotation.x = Math.sin(c * 50) * .6 * (k ? 1 : -1); }); }); sw *= .92; f.sway(sw + Math.sin(c * 2) * .05); }); ui.tip(t('m2'));
  await rub(f, { y: 1.75, lift: .1, guide: () => { const m = fl.find(q => !q.off); return m && spot(m); }, onMove(p, q, v, dx) { sw += (Math.max(-.9, Math.min(.9, -dx * .05)) - sw) * .35; if (v > 14) snd('whoosh'); if (v > 3) for (const m of fl) { if (m.off) continue; const [x, y] = spot(m); if (Math.hypot(x - p.x, y - p.y - 6) < 78) { m.off = true; snd('buzz'); snd('pop', fl.filter(o => o.off).length); burst('dust', at(m), 5); platform.buzz(8); const a = Math.random() < .5 ? -1 : 1; tween(m.position, { x: m.position.x + a * 5, y: 4.5, z: -3 }, 900, 'in').then(() => { m.visible = false; }); } } return fl.every(m => m.off); } });
  await wait(300); f.removeFromParent();
}
