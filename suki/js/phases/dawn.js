// 1. Dawn at the bagsakan: look at eyes and gills, choose three of each fish.
import { S, ui, t, V, T, W, BX, frame, mood, sunAt, bring, say, temp, fishMesh, pick, hop, wait, tween, snd, burst, FISH, at, LIE, audio, grow, squash } from './kit.js';
import { fishClose } from '../world/fish.js';
import { cam, calm } from '../core/stage.js';
import { save, script } from '../core/state.js';
import { DAWN_FREE, TEROY, SAYS } from '../data/story.js';
import { beats, me, line } from './beats.js';
import { input } from './kit.js';
const VIEW = { at: [BX, 1.15, 0], az: 0, el: .44, w: 4.3, h: 5.4, up: .02 };
export async function dawn() {
  const d = script() || { dawn: [DAWN_FREE[S.cd % 2]], rain: S.cd % 6 === 1 }, rain = !!d.rain, easy = S.cd > 2 || ui.quiet; W.cat.g.visible = W.props.visible = false;
  W.stall.visible = W.floor.visible = W.across.visible = false; W.bags.visible = true; sunAt(BX, 0); W.rain.visible = rain; W.sunny.visible = !rain;
  mood(rain ? 'rain' : 'dawn', 0); audio.mood('dawn'); S.stock = []; if (S.today.cost) { S.wallet += S.today.cost; S.today.cost = 0; } const before = S.wallet; let cost = 0;
  frame({ ...VIEW, w: 6.5, h: 7.5, el: .25 }, 0); const mt = bring('teroy'); mt.g.position.set(BX, 0, -1.25);
  frame(VIEW, 1600); await wait(500); mt.wave(2); if (d.old) { await say(mt, `d${d.old}a`, {}, 'happy', 'open'); await say(mt, `d${d.old}b`); } else await beats(mt, d.dawn);
  let trust = false; const order = S.cd % 2 ? ['bangus', 'tilapia', 'galunggong'] : ['galunggong', 'bangus', 'tilapia'];
  for (const [n, sp] of order.entries()) {
    const fishes = lineUp(sp, n), need = d.rare && sp === 'galunggong' ? 2 : 3; let got = 0; snd('splash'); await Promise.all(fishes.map(async (m, i) => { await wait(i * 90); snd('slap'); await hop(m, m.home, 420, .5); }));
    while (got < need) {
      const open = fishes.filter(m => !m.taken); let m;
      if (!trust) { // from the third day, Mang Teroy can choose for you
        ui.tip(t('choose', { f: t(sp), n: need }) + `  ${got}/${need}`); const tap = pick(open, { guide: Math.max(0, open.findIndex(q => !q.f.seen)), r: 74 }); m = easy ? await Promise.race([tap, ui.act(t('auto1'), 'cream').then(() => null)]) : await tap; ui.hideAct();
        if (!m) { trust = true; input.clear(); ui.guide(null); ui.tip(''); mt.face('happy', 'open'); mt.jump(); }
      }
      if (trust) m = open.find(q => !q.f.tired) || open[0]; m.f.seen = 1;
      if (trust || await inspect(m, sp)) {
        m.taken = true; got++; const f = m.f; S.stock.push({ sp, tired: f.tired, kg: f.kg }); cost += Math.round(f.kg * FISH[sp].buy);
        snd('pop', got * 2); burst('drop', at(m), 8); { const n = S.stock.length - 1; hop(m, V(BX - .8 + (n % 5) * .4, .42 + (n > 4 ? .13 : 0), 2.05 + (n > 4 ? .2 : -.05)), 480, .9).then(() => snd('slap')); tween(m.scale, { x: .8, y: .8, z: .8 }, 480); } if (!f.tired) { mt.face('happy', 'open'); mt.jump(); } if (!trust) ui.float(t(f.tired ? 'tired' : 'good'), innerWidth / 2, innerHeight * .57, 'wide'); if (f.tired) mt.face('shy', 'oh'); await wait(trust ? 200 : f.tired ? 800 : 420); mt.face();
      } else { snd('back'); await hop(m, m.home, 300, .2); }
    }
    ui.tip(''); for (const m of fishes) if (!m.taken) hop(m, V(BX + 5, .6, 0), 600, .5); await wait(520);
  }
  if (d.rare) { const m = temp(fishMesh('mayamaya')); m.scale.setScalar(1.1); m.rotation.set(LIE, 0, .2); m.position.set(BX, 1.4, -.8); snd('win'); burst('spark', at(m), 14, { wide: 1 }); await hop(m, V(BX, 1.3, .4), 520, .7); await wait(700); S.stock.push({ sp: 'mayamaya', tired: false, kg: .8 }); snd('pop', 6); await hop(m, V(BX + .8, .6, 2.2), 480, .9); }
  if (easy) { await line(mt, TEROY.open); const o = ui.quiet ? TEROY.list[S.cd % TEROY.list.length] : await ui.ask('', TEROY.list.map(x => ({ t: t(x.t), v: x }))); await me(o.say ? SAYS.joke[S.cd % SAYS.joke.length] : o.ask); cost = Math.round(cost * (1 - o.r[1])); mt.jump(.2); snd('win'); await line(mt, o.r[0]); }
  cost = Math.max(0, Math.min(cost, S.wallet - 200)); S.wallet -= cost; S.today.cost = cost; ui.cash(before, S.wallet); snd('coin'); await say(mt, 'bye1', { p: cost }, 'happy', 'open'); mt.wave(4); save(); await ui.act(t('load'));
}
function lineUp(sp, n) {
  const bad = [[1, 3], [0, 3], [2, 4], [1, 2]][(n + S.cd) % 4]; const f = FISH[sp];
  return [0, 1, 2, 3, 4].map(i => { const tired = bad.includes(i), tricky = S.cd >= 2 && tired && i === bad[1]; const m = temp(fishMesh(sp, tired && !tricky)); m.f = { tired, eyes: tired && !tricky, kg: +(f.kg[0] + ((i * 37 + n * 13 + S.cd * 7) % 10) / 9 * (f.kg[1] - f.kg[0])).toFixed(1) };
    m.scale.setScalar(.96); m.home = V(BX + (i - 2) * .76, 1.13, .22 + (i % 2) * .06); m.rotation.set(LIE, 0, Math.PI / 2 - .06 + (i % 3) * .06); m.position.set(m.home.x, 2.6, -.4); return m; });
}
async function inspect(m, sp) { // lift it up to the eyes
  const c = fishClose(sp, m.f.eyes, m.f.tired), dir = cam.getWorldDirection(V(0, 0, 0)); m.visible = false; temp(c); c.position.copy(m.position); c.rotation.copy(m.rotation); const half = Math.tan(cam.fov * Math.PI / 360), D = Math.max(1.75 / 2 / half / cam.aspect, 3), up = V(0, 1, 0).applyQuaternion(cam.quaternion);
  const to = cam.position.clone().addScaledVector(dir, D).addScaledVector(up, D * half * .12), e = new T.Euler().setFromQuaternion(cam.quaternion); snd('whoosh');
  const a = { k: 0 }, p0 = c.position.clone(), q0 = c.quaternion.clone(), q1 = cam.quaternion.clone(); await tween(a, { k: 1 }, 380, 'out', () => { c.position.lerpVectors(p0, to, a.k); c.quaternion.slerpQuaternions(q0, q1, a.k); });
  c.inside.visible = true; snd('slap'); await tween(c.flap.rotation, { y: 1.25 }, 300, 'back'); ui.tip(t('look')); if (!m.f.tired) burst('spark', c.position.clone().addScaledVector(dir, -.3), 5, { wide: 1, s: .07 });
  const yes = await ui.ask('', [{ t: t('take'), v: true }, { t: t('put'), v: false }]); ui.tip(''); m.visible = true; m.position.copy(c.position).addScaledVector(dir, .6); c.removeFromParent(); return yes;
}
