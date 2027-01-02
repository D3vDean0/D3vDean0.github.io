// The save file and small helpers around it. The palengke itself is S.pk, see build/sim.js.
import { platform } from './platform.js';
import { vol } from './audio.js';
const day = () => new Date().toLocaleDateString('en-CA');
const test0 = () => ({ opened: [], play: 0 });
const fresh = () => ({ v: 2, lang: 'tl', music: true, sfx: true, mv: .8, sv: .8, gfx: 'auto', story: 1, look: {}, test: test0(), pk: null });
// What the old story chapters kept (taken out in version 27). None of it belongs to the palengke
const OLD = ['started', 'ch', 'cd', 'day', 'phase', 'at', 'wallet', 'earned', 'fin', 'carded', 'done', 'stock', 'daing', 'decor', 'placed', 'song', 'recipes', 'market', 'picks', 'biz', 'suki', 'today', 'view'];
export let S = fresh();
export function load(from) {
  const d = from || platform.load(), f = fresh();
  if (d?.v === 1 || d?.v === 2 && d.started && d.ch) platform.keep(d); // a game from the old chapters: a copy stays on the phone, and the palengke starts or goes on
  if (d?.v === 2) { S = { ...f, ...d, test: { ...f.test, ...d.test }, look: d.look?.skipTip ? { skipTip: 1 } : {} }; for (const k of OLD) delete S[k]; }
  else if (d?.v === 1) S = { ...f, lang: d.lang ?? f.lang, music: d.music ?? true, sfx: d.sfx ?? true, gfx: d.gfx ?? 'auto', test: { ...f.test, opened: d.test?.opened || [] } };
  else if (/^en/i.test(navigator.language || '') && !/PH|fil|tl/i.test((navigator.languages || []).join())) S.lang = 'en';
  if (!S.test.opened.includes(day())) S.test.opened.push(day()); S.mv ??= .8; S.sv ??= .8; vol.music = S.music; vol.sfx = S.sfx; vol.m = S.mv; vol.s = S.sv; save(); return S;
}
let heard = null; export const onSave = fn => { heard = fn; };
export const save = () => { platform.save(S); heard?.(); };
// A game that comes back from the second copy. The test palengke stays as it is
export function adopt(g) { const n = { ...g, test: S.test }; if (S.trial) Object.assign(n, { trial: 1, own: g.pk, pk: S.pk }); load(n); }
// The test palengke takes the place of the player's own game for a while. The own game waits in S.own
export function trial(on, make) { if (!!S.trial === !!on) return; if (on) { S.own = S.pk; S.pk = make(); S.trial = 1; } else { S.pk = S.own || null; delete S.own; delete S.trial; } save(); }
