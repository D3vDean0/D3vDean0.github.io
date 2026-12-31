// "Tawad po!": a short, funny talk. Make them smile, then settle on a price. It always ends in a deal.
import { S, ui, t, V, T, temp, wait, snd, burst, at, hop, frame, say } from './kit.js';
import { LIKES, SAYS, REPLY, FULL } from '../data/story.js';
import { chili } from '../world/market.js';
import { kalamansi, kamatis } from '../world/road.js';
import { heart, save } from '../core/state.js';
import { me, line } from './beats.js';
const turn = {}, next = (k, list) => list[(turn[k] = (turn[k] ?? Math.random() * list.length | 0) + 1) % list.length];
export async function haggle(ctx, list) {
  const { p, c } = ctx, like = LIKES[p.id], book = S.suki[p.id], used = {}, ask = Math.round(list * .72), sp = list - ask; let mood = .16, said = 0;
  const close = () => frame({ at: [0, 1.72, -1.4], az: 0, el: .19, w: 2.6, h: 3.4, up: .15 }, 500);
  await say(p, c.haggle, {}, 'open', 'oh'); close();
  for (;;) {
    const how = await ui.deal({ list, mood, used, knows: book.knows });
    if (how !== 'price') {
      used[how] = 1; said++; const love = like[how], i = how === 'extra' ? (turn.extra = (turn.extra ?? -1) + 1) % 3 : 0; await me(how === 'extra' ? SAYS.extra[i] : next(how, SAYS[how]));
      if (how === 'extra') { const g = temp([chili, kalamansi, kamatis][i]()); (ctx.gifts ||= []).push(g); g.position.set(1.6, 1.4, 1); snd('whoosh'); await hop(g, V(.55 + ctx.gifts.length * .3, 1.2, -.55), 460, .7); snd('pop', 5); }
      const was = mood; mood = Math.min(1, mood + [.06, .26, .46][love]); const r = next(p.id + how, REPLY[p.id][how]);
      if (love === 2) { p.jump(.3); snd('win'); burst('heart', at(p.g, 2), 8, { wide: .7 }); } else if (love) { p.jump(.12); snd('pop', 5); burst('spark', at(p.g, 1.9), 5); } else snd('soft');
      await line(p, [r[0], r[1], love ? 'happy' : 'shy']); if (love === 2 && book.knows[how] === undefined) heart(p.id); book.knows[how] = love; save();
      if (mood > .84 && was <= .84) { await line(p, next('full', FULL)); return done(list); }
      if (said < 3) continue;
    }
    const ok = ask + sp * (.2 + mood * .75), face = v => v <= ok + .5 ? 1 : v <= ok + sp * .2 ? .5 : Math.max(0, .3 - (v - ok) / sp * .3); let last = -1;
    const onMove = k => { const n = k > .66 ? 2 : k > .33 ? 1 : 0; if (n === last) return; last = n; p.face(['shy', 'open', 'happy'][n], ['flat', 'smile', 'open'][n]); if (n === 2) { snd('pop', 6); p.jump(.12); } };
    let v = await ui.haggle({ list, ask, face, onMove }); if (face(v) < .33) { await say(p, 'hMore', {}, 'shy', 'oh'); last = -1; v = await ui.again(); }
    if (face(v) < .33) { v = Math.round(ok); await say(p, 'hEnd', { p: v }, 'happy', 'open'); } else await say(p, 'hYay', { p: v }, 'happy', 'open'); return done(v);
  }
  function done(v) { snd('win'); burst('spark', at(p.g, 1.9), 9, { wide: .7 }); p.jump(); p.face(); S.test.haggles.push(Math.round(v / list * 100)); for (const k in used) S.test.talks[k] = (S.test.talks[k] || 0) + 1; return v; }
}
