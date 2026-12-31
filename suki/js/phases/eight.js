// The end of Chapter 2: the shutter of Stall 8 goes up.
import { S, ui, t, V, T, W, frame, mood, temp, wait, tween, snd, burst, at, audio, bring, people, input, platform, toScreen } from './kit.js';
import { SHUT } from '../data/story.js';
import { EX } from '../world/road.js';
import { beats } from './beats.js';
import { humLength } from '../core/audio.js';
import { sunAt } from '../core/stage.js';
const VIEW = { at: [EX, 1.85, -1], az: 0, el: .12, w: 6.9, h: 7.6, up: .03 };
export async function finale2() {
  if (ui.quiet) return;
  for (const k of ['stall', 'floor', 'across', 'back', 'props', 'road']) W[k].visible = false; W.eight.visible = true; W.cat.g.position.set(EX + .75, 0, 1.5); W.cat.g.visible = true; W.cat.g.rotation.y = Math.PI - .5; sunAt(EX, 0); W.shutter.position.y = 0; W.shutter.scale.y = 1; W.nena.visible = false; W.nena.rotation.z = -.05; mood('gold', 0); audio.mood('night'); frame({ ...VIEW, w: 7.6, h: 9 }, 0); frame(VIEW, 1800);
  const spots = { player: [-.15, 1.0, Math.PI], lola: [-1.3, .75, .8], ising: [1.35, .75, -.8], tonton: [-1.95, 1.6, 1.3], dindo: [2.45, -.25, -.5], weng: [-2.45, -.2, .5], bebang: [2.35, 1.25, -1], teroy: [-3.1, .9, .9] };
  for (const id in spots) { const [x, z, r] = spots[id], p = bring(id); p.g.position.set(EX + x, 0, z); p.g.rotation.y = r; p.face('happy', 'smile'); } await wait(1200);
  for (const b of SHUT) { if (b.do === 'shutter') await lift(); else if (b.do === 'sing') await sing(); else await beats(people.lola, [b]); }
}
function lift() {
  frame({ ...VIEW, w: 5, h: 6, at: [EX, 1.8, -1.4] }, 800); ui.tip(t('shut')); let y0 = null, k = 0, step = 0;
  return new Promise(done => {
    ui.guide({ kind: 'drag', at: () => toScreen(V(EX, .5 + k * 2, -1.4)), to: () => toScreen(V(EX, 3.2, -1.4)) });
    const move = p => { ui.touch(); if (y0 === null) { y0 = p.y; return; } const d = y0 - p.y; y0 = p.y; if (d <= 0) return; k = Math.min(1, k + d / 620); W.nena.visible = k > .12; W.shutter.position.y = k * 3.6; W.shutter.scale.y = 1 - k * .92; if (Math.floor(k * 14) > step) { step = Math.floor(k * 14); snd('shutter'); platform.buzz(10); burst('dust', V(EX + (Math.random() - .5) * 3.6, .3 + k * 3.1, -1.3), 4, { wide: 1 }); }
      if (k >= 1) { input.clear(); ui.guide(null); ui.tip(''); snd('win'); burst('spark', V(EX, 2.6, -2.6), 26, { wide: 3 }); platform.buzz([20, 40, 20]); tween(W.nena.rotation, { z: 0 }, 900, 'back'); for (const id in people) people[id].jump(.25); frame({ ...VIEW, w: 4.6, h: 5.6, at: [EX, 2.05, -1.8] }, 1600).then(() => wait(900)).then(() => frame(VIEW, 1200)).then(done); } };
    input.set({ down: p => { y0 = p.y; ui.touch(); }, move, up: () => { y0 = null; } });
  });
}
async function sing() {
  mood('dusk', 5000); snd('chorus'); const all = Object.values(people), ms = humLength(0) + humLength(1) + 300; all.forEach(p => p.face('happy', 'open'));
  for (let i = 0; i < 12; i++) { all.forEach((p, j) => { tween(p.inn.rotation, { z: (i + j) % 2 ? .07 : -.07 }, ms / 13); p.flap(i % 2 === 0); }); burst(i % 3 ? 'spark' : 'heart', V(EX + (Math.random() - .5) * 5, 2.3, .8), 3, { wide: 2 }); await wait(ms / 12); }
  all.forEach(p => { tween(p.inn.rotation, { z: 0 }, 200); p.face('happy', 'smile'); });
}
