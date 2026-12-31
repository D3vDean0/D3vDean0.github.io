// Plays the story lines written in data/story.js, and the small effects they ask for.
import { S, ui, t, V, T, W, temp, hop, wait, tween, snd, burst, at, grow, audio, bring, say, people, platform, NAME, input } from './kit.js';
import { heart, save } from '../core/state.js';
import { humLength } from '../core/audio.js';
import { slipper, soup, taho, letter, rainbow } from '../world/road.js';
import { fishMesh } from '../world/fish.js';
import { STAND } from '../world/market.js';
import { inSet, SETS } from '../world/sets.js';
export const tell = (line, v) => ui.say(t('townN'), t(line, v), '#8a6a5a');
export const me = (line, v) => { const q = people.player; q?.face('happy', 'smile'); ui.talking = on => q?.say(on); ui.voice = () => snd('voice', q?.pitch || 1); return ui.say(t('meN'), t(line, v), '#e2604f').then(() => { q?.say(false); ui.voice = ui.talking = null; }); };
const props = {};
const put = (k, o) => { drop(k); props[k] = temp(o); return o; }, drop = k => { props[k]?.removeFromParent(); delete props[k]; };
// Before the work starts, things handed over go under the counter so they never cover the fish or a face.
export async function tidy() { for (const k of ['soup', 'letter']) { const o = props[k]; if (!o) continue; snd('soft'); await hop(o, V(.7, .1, 2.5), 480, .5); drop(k); } }
export const line = (p, l, v) => say(p, l, v, l[2] || 'open', l[2] === 'open' ? 'open' : 'smile');
// Put someone at their place in the open scene
export function place(id) { const s = SETS[inSet()], [x, z, r, y = 0] = s.spots[id] || (inSet() === 'aisle' ? [-1, -1.9, .5] : [0, 1.2, 0]), q = people[id] || bring(id); q.g.position.set(x, y, z); q.g.rotation.y = r; if (s.scale && !q.small) { q.g.scale.multiplyScalar(s.scale); q.small = 1; } return q; }
export async function beats(p, list, v = {}) {
  for (const b of list || []) {
    if (ui.quiet) { silent(b, p); continue; }
    if (typeof b[0] === 'string') await line(p, b, v);
    else if (b.tell) await tell(b.tell, v);
    else if (b.me) await me(b.me, v);
    else if (b.s) { let q = people[b.who]; if (!q && inSet()) q = place(b.who); if (!q) { q = bring(b.who); if (b.in) { q.g.position.set(3.4, 0, -2.3); await q.walk(V(1.25, .3, STAND.z - .35), 1200); q.g.rotation.y = -.3; } } await line(q, b.s, v); }
    else if (b.ask) { const o = await ui.ask('', b.ask.map(x => ({ t: t(x.t, v), v: x }))); if (o.r) await line(o.who ? people[o.who] : p, o.r, v); }
    else if (b.do) await effect(b.do, people[b.who] || p || people.player);
  }
}
// With the story off, only what later days need is kept: memories, hearts and the lines of the song
export function silent(b, p) {
  if (!b.do) return; const id = b.who || p?.id; if (b.do.startsWith('mem:')) (S.suki[id] || S.suki.lola).mem[b.do.slice(4)] = 1; else if ((b.do === 'heart' || b.do === 'hearts') && S.suki[id]) heart(id); else if (/^hum\d/.test(b.do)) { const i = b.do[3] - 1; S.song = Math.max(S.song, i > 1 ? i + 1 : 2 - i); audio.song = S.song; } save();
}
async function effect(name, p) {
  if (name.startsWith('mem:')) { (S.suki[p.id] || S.suki.lola).mem[name.slice(4)] = 1; save(); return; }
  if (name === 'heart' || name === 'hearts') { burst('heart', at(p.g, 2), name === 'heart' ? 6 : 16, { wide: name === 'heart' ? .5 : 1.6 }); snd('heart'); if (S.suki[p.id]) heart(p.id); platform.buzz(15); return wait(500); }
  if (name === 'spark') { burst('spark', at(p.g, 2), 10, { wide: .8 }); snd('win'); return wait(400); }
  if (/^hum\d/.test(name)) return hum(name[3] - 1, p);
  if (name === 'rainbow') { const r = put('rainbow', rainbow()); r.position.set(0, 1.2, -19); r.scale.setScalar(.01); ui.shot?.(); snd('win'); await grow(r, 1, 900); return; }
  if (name === 'slipper') { const o = put('slipper', slipper()); o.position.set(.3, 1.6, 1.9); o.scale.setScalar(1.3); snd('pop', 3); burst('spark', at(o), 6); await hop(o, V(1.35, 1.0, 1.75), 480, .5); return; }
  if (name === 'catgift') { W.cat.g.position.set(1.3, .98, 1.75); W.cat.happy(true); snd('meow'); const o = put('gift', fishMesh('tilapia')); o.scale.setScalar(.6); o.rotation.set(-Math.PI / 2, 0, .4); o.position.set(.4, 1.6, 1.9); snd('slap'); await hop(o, V(.4, 1.02, 1.9), 420, .4); burst('heart', at(W.cat.head, .4), 3); return; }
  if (name === 'catgiftOff') { snd('whoosh'); const o = props.gift; if (o) await hop(o, V(-5, 1, -1), 500, 1.4); drop('gift'); W.cat.home(); W.cat.happy(false); return; }
  if (name === 'slipperOff') return drop('slipper');
  if (name === 'soup') { const o = put('soup', soup()); o.position.copy(at(p.g, .9)); snd('soft'); await hop(o, V(.95, .98, 1.55), 620, .8); snd('pop', 3); burst('dust', at(o, .4), 8, { wide: .3 }); return; }
  if (name === 'letter') { const o = put('letter', letter()); o.position.copy(at(p.g, .9)); o.rotation.x = 1.2; snd('paper'); await hop(o, V(0, 1.75, -.3), 500, .4); await wait(300); return; }
  if (name === 'taho') { const q = bring('caloy'); q.g.position.set(-3.6, 0, -2.4); snd('call'); await q.walk(V(0, .36, STAND.z), 1500); tween(q.g.rotation, { y: 0 }, 200); q.wave(2); return; }
  if (name === 'tahoOff') { const o = put('taho', taho()); o.position.set(0, 1.7, -1); snd('pop', 4); await hop(o, V(1.35, .98, 1.75), 560, .6); const q = people.caloy; await q.walk(V(4.4, 0, -2.5), 1300); q.gone(); delete people.caloy; return; }
  if (name === 'cat') { W.cat.g.visible = true; W.cat.g.position.set(4.4, .42, -.15); snd('meow'); await tween(W.cat.g.position, { x: 2.75 }, 900, 'out'); burst('heart', at(W.cat.head, .4), 3); return; }
}
// Someone hums a line of Andoy's song. The first time, it goes into the book.
export async function hum(i, p) {
  ui.tip('♪ ♫ ♪'); snd('hum', i); p?.face('happy', 'oh'); const n = 7, ms = humLength(i); for (let k = 0; k < n; k++) { if (p) burst('spark', at(p.g, 2.05), 2, { wide: .6, s: .08 }); p && tween(p.head.rotation, { z: k % 2 ? .12 : -.12 }, ms / n * .8); await wait(ms / n); } p?.face(); ui.tip('');
  const song = i > 1 ? i + 1 : 2 - i; if (S.song < song) { S.song = song; audio.song = S.song; save(); ui.float(t('gotLine'), innerWidth / 2, innerHeight * .3, 'wide'); snd('heart'); await wait(1300); }
}
