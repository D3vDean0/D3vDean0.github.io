// Selling from Chapter 4: a long counter of goods. People ask for a dish or a basket, and you fill the bayong.
import { S, ui, t, V, W, frame, mood, temp, hop, wait, tween, snd, burst, at, audio, bring, say, platform, squash, people } from './kit.js';
import { STAND } from '../world/market.js';
import { save, heart, script } from '../core/state.js';
import { GOODS, DISH, SHELF } from '../data/goods.js';
import { GREET, FREE_BYE } from '../data/story.js';
import { counter, bayong } from '../world/goods.js';
import { beats } from './beats.js';
import { fill, PLAY } from './play.js';
import { part } from '../data/grow.js';
import { haggle } from './haggle.js';
import { pay, leave } from './sell.js';
const FRONT = { at: [0, 1.5, -.9], az: 0, el: .27, w: 3.35, h: 4.4, up: .04 }, OVER = { at: [0, 1.15, .55], az: 0, el: .72, w: 4.7, h: 5.2, up: -.04 };
const needOf = c => c.need || DISH[c.dish].need;
function freeList() { // easy days: friends ask for dishes and fruit you can already sell
  const ids = ['lola', 'dindo', 'nita', 'joy', 'bebang', 'boyet', 'mama', 'gino'], ds = S.ch === 4 ? ['sinigang_b', 'paksiw', 'prito_g', 'ginataan'] : ['prito_g', 'prutas', 'sinigang_b', 'salad', 'tinola'], n = S.cd, one = ds[n % ds.length], two = ds[(n + 1) % ds.length];
  return [one, two, one].map((dish, i) => { const id = ids[(n * 3 + i) % 8]; return { id, dish, melon: dish === 'prutas' && i === 1, hello: GREET[(n + i) % GREET.length], haggle: i === 1 && !['mama', 'lola'].includes(id) ? ['Discount, my friend?', 'Tawad po, suki?'] : 0, bye: FREE_BYE[(n + i) % 3] }; });
}
export const list = () => script()?.list || freeList();
// The counter holds ten crates. Goods for the next customers come first, and Weng restocks when something is missing.
export function shelf(from = 0) { const all = [...new Set(list().slice(from).flatMap(needOf))].slice(0, 10); for (const k of SHELF[S.ch]) if (all.length < 8 && !all.includes(k) && !(S.ch === 4 && S.biz.size < 6 && part(k) === 'gulay')) all.push(k); all.sort((a, b) => Object.keys(GOODS).indexOf(a) - Object.keys(GOODS).indexOf(b)); return temp(counter(all, all.length > 8 ? { cols: 5, w: .86 } : {}), W.stall); }
export async function shop(more) {
  const cs = list(); let sh = shelf(S.at); W.scale.visible = false; mood(S.at ? 'day' : 'morning', 0); audio.mood('day'); frame(FRONT, 0); for (; S.at < cs.length;) { if (S.at === cs.length - 1) mood('gold', 9000); if (needOf(cs[S.at]).some(k => !sh.at[k])) { sh.removeFromParent(); sh = shelf(S.at); snd('whoosh'); squash(sh, .05); } await serve(cs[S.at], sh); if (more && !await more(cs.length - S.at)) return; }
}
async function serve(c, sh) {
  const p = bring(c.id), kid = c.id === 'tonton' && S.ch < 8, side = S.at % 2 ? 1 : -1, need = needOf(c), d = DISH[c.dish], ctx = { p, c, sp: c.dish }; p.g.position.set(side * 3.6, 0, -2.4); frame({ ...FRONT, ...(kid ? { w: 2.9 } : {}) }, 900); await p.walk(V(0, kid ? S.ch > 4 ? .5 : .66 : .36, STAND.z), 1400); tween(p.g.rotation, { y: 0 }, 200); snd('soft'); p.wave(2);
  await say(p, c.hello, { d: d ? t(d.n) : '' }, c.face || 'happy', 'open'); await beats(p, c.more); if (c.bundle) { await PLAY.bundle(); await wait(100); } if (c.melon) await PLAY.melon();
  const b = temp(bayong()); b.position.set(4, .94, 2); frame(OVER, 750); snd('whoosh'); await tween(b.position, { x: 0 }, 420, 'out'); const got = await fill({ title: d ? t(d.n) : t('basket'), need, q: c.need ? c.q : d.q, clue: c.need ? c.clue : d.clue, stock: sh, to: V(0, 1.16, 2) }); ui.need(null); squash(b, .1); snd('tie');
  if (d && !S.recipes[c.dish]) { S.recipes[c.dish] = 1; ui.float(t('recipeNew'), innerWidth / 2, innerHeight * .36, 'wide'); snd('win'); await wait(900); }
  frame({ ...FRONT, ...(kid ? { w: 2.9 } : {}) }, 700); if (c.talk) { await wait(300); await beats(p, c.talk); }
  let price = need.reduce((a, k) => a + GOODS[k].p, 0) * (c.x || 1); ui.bill(`<b>₱${price}</b><span>${t('nItems', { n: need.length })}${c.x > 1 ? ' × ' + c.x : ''}</span>`); await ui.act(t('tell')); ui.bill(null); if (c.haggle) price = await haggle(ctx, price); else if (c.suki) price = Math.round(price * .92);
  got.forEach(m => b.attach(m)); snd('whoosh'); tween(b.scale, { x: .62, y: .62, z: .62 }, 480); await hop(b, V(0, 1.15, -.95), 540, .7); tween(p.armR.rotation, { x: -1.3, z: .1 }, 200); tween(p.armL.rotation, { x: -1.3, z: -.1 }, 200); p.inn.attach(b); await tween(b.position, { x: 0, y: .16, z: .44 }, 220); snd('pop', 4); platform.buzz(8); ctx.gifts?.forEach(g => g.removeFromParent());
  S.today.sold++; heart(c.id); if (c.suki) { burst('heart', at(p.g, 2), 7, { wide: .5 }); snd('heart'); } await pay(ctx, price); save(); await leave(ctx);
}
