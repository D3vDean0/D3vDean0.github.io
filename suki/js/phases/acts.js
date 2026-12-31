// The engine for Chapters 3 to 8. A day is a list of steps: a place to go to { set }, something to do { game }, or story lines.
import { S, ui, V, W, frame, mood, wait, tween, audio, curtain, people, bring, backView } from './kit.js';
import { save, join } from '../core/state.js';
import { openSet, closeSet, inSet, SETS } from '../world/sets.js';
import { beats, place, silent } from './beats.js';
import { PLAY, signDone } from './play.js';
export async function goSet(name, who) {
  await curtain(true); ui.clear(); for (const k in people) { people[k].gone(); delete people[k]; } W.tub.visible = false;
  backView(false); const s = openSet(name); if (name === 'signshop' && S.look.sign) signDone(); (who || ['player']).forEach(place); mood(s.mood, 0); audio.mood(['dusk', 'sunset', 'night', 'dawn', 'rain'].includes(s.mood) ? 'night' : 'day'); frame({ ...s.view, w: s.view.w * 1.12, h: 1 }, 0); await curtain(false); frame(s.view, 1100); await wait(500);
}
// With the story off, only the steps that change the business are played. The choices of the others get a simple answer.
const QUIET = {
  expand: s => PLAY.expand(s), apply: s => PLAY.apply(s), hire() { S.look.weng = 1; join('weng'); }, sign() { S.look.sign ||= '#1f7f80'; }, trikeName() { S.look.trike = 1; }, sing() { S.song = 8; }, cook(s) { S.recipes[s.dish || 'sinigang'] = 1; },
  choose(s) { S.picks[s.key] ||= s.opts.slice(0, s.n || 1).map(o => o.k); }, corner(s) { S.market[s.i] ||= s.who.find(k => !Object.values(S.market).includes(k)) || s.who[0]; },
};
// Runs steps from where the player left off. base keeps the saved position of two lists in one phase apart.
export async function run(steps, base = 0) {
  let i = Math.max(0, S.at - base); if (i >= steps.length) return;
  if (i > 0 && !ui.quiet) { let k = i; while (k >= 0 && !steps[k].set) k--; if (k >= 0 && k < i) await goSet(steps[k].set, steps[k].who); }
  if (!inSet() && !steps[i].set && !ui.quiet) await goSet('aisle');
  for (; i < steps.length; i++) {
    const s = steps[i]; if (s.set || s.game) { S.at = base + i; save(); }
    if (ui.quiet) { if (s.game) await QUIET[s.game]?.(s); else silent(s); save(); continue; }
    if (s.set) await goSet(s.set, s.who); else if (s.shot) frame({ ...SETS[inSet()].view, ...s.shot }, 900); else if (s.mood) mood(s.mood, 2500); else if (s.come) { const p = place(s.come), g = p.g.position.clone(); p.g.position.x = g.x + (g.x < 0 ? -2.6 : 2.6); const r = p.g.rotation.y; await p.walk(g, 1100); tween(p.g.rotation, { y: r }, 200); } else if (s.game) await PLAY[s.game](s); else await beats(people.player, [s]);
  }
  S.at = base + steps.length; save();
}
