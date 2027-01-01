// The save file and small helpers around it.
import { platform } from './platform.js';
import { vol } from './audio.js';
import { GOAL, ROAD, STALL, WHO } from '../data/story.js';
import { DAYS } from '../data/chapters.js';
import { STAFF } from '../data/staff.js';
import { START } from '../data/goals.js';
export const PHASES = ['dawn', 'morning', 'sell', 'close', 'night'];
export const PARTS = { 1: ['morning', 'sell', 'close', 'night'], 2: PHASES }; for (let n = 3; n < 9; n++) PARTS[n] = n < 5 ? ['morning', 'plan', 'round', 'close', 'night'] : PARTS[1]; // in Chapters 3 and 4 you lead a team
const SCRIPT = n => ({ 1: ROAD, 2: STALL, ...DAYS })[n]; // what one day is made of in each chapter
const day = () => new Date().toLocaleDateString('en-CA');
const people = () => Object.fromEntries(WHO.map(k => [k, { hearts: 0, mem: {}, knows: {} }]));
const zero = () => ({ sold: 0, sales: 0, daing: 0, cost: 0, hearts: 0 });
const test0 = () => ({ opened: [], days: 0, again: '', haggles: [], talks: {}, play: 0, perDay: [] });
// order: who was hired, in order. sk: stars for each job. jobs: today's plan, kept for tomorrow. chat, ev: how far the talks and questions are
const team0 = () => ({ v: 2, size: 1, order: [], sk: {}, jobs: {}, chat: {}, ev: 0, up: {}, fame: 0, n: {}, got: {}, log: [], seen: {} });
// up: things bought for the stall. fame: market buzz points. n: counters for the small goals. got: goals reached. log: the last seven days. seen: what people asked for
// ch: chapter, cd: day inside the chapter, day: day since the start, earned: all sales so far (spending never lowers it)
const fresh = () => ({ v: 2, lang: 'tl', music: true, sfx: true, mv: .8, sv: .8, gfx: 'auto', view: 'top', story: 1, started: false, ch: 1, cd: 1, day: 1, phase: 'morning', at: 0, wallet: 200, earned: 0, fin: 0, carded: 0, done: false, stock: [], daing: 0, decor: [], placed: null, song: 0, look: {}, recipes: {}, market: {}, picks: {}, biz: team0(), suki: people(), today: zero(), test: test0(), pk: null });
export let S = fresh();
export function load(from) {
  const d = from || platform.load(), f = fresh();
  if (d?.v === 2) S = { ...f, ...d, suki: { ...f.suki, ...d.suki }, test: { ...f.test, ...d.test }, today: { ...f.today, ...d.today }, biz: { ...f.biz, ...d.biz } };
  if (d?.v === 2 && !d.biz && (S.ch === 3 || S.ch === 4)) { S.cd = (S.ch === 3 ? [1, 2, 4, 5, 7] : [1, 3, 4, 5, 7])[S.cd - 1] || S.cd + 2; if (!S.fin) { S.phase = S.phase === 'morning' ? 'morning' : 'plan'; S.at = 0; S.stock = []; S.today = zero(); } seedTeam(); } // a save from before the team days
  if (d?.v === 2 && d.biz && S.biz.size === undefined || d?.v === 2 && !d.biz?.size) grown();
  if (d?.v === 2 && d.biz?.v !== 2) { S.biz.v = 2; if (S.ch === 4) { if (S.cd === 1 && S.phase === 'morning') { S.at = 0; S.biz.size = 4; } else { S.cd += 2; S.biz.size = 6; } } else if (S.ch > 4) S.biz.size = 6; } // Chapter 4 got two new first days, for the rekado corner
  if (d?.v === 1) { platform.keep(d); S = { ...f, lang: d.lang, music: d.music, sfx: d.sfx, gfx: d.gfx, test: { ...f.test, opened: d.test?.opened || [] } }; } // the old two-day version: keep the settings, start the story
  else if (/^en/i.test(navigator.language || '') && !/PH|fil|tl/i.test((navigator.languages || []).join())) S.lang = 'en';
  if (!S.test.opened.includes(day())) S.test.opened.push(day()); S.mv ??= .8; S.sv ??= .8; vol.music = S.music; vol.sfx = S.sfx; vol.m = S.mv; vol.s = S.sv; save(); return S;
}
// A save from before the stall could grow: find the same story day, and add the people and places that should be there
function grown() {
  const b = S.biz; b.size = 1; for (const id in b.sk) b.sk[id] = { ...STAFF[id].sk, ...b.sk[id] }; if (S.ch < 3) return;
  if (S.ch === 3) { S.cd = [1, 2, 3, 4, 6, 7, 9][S.cd - 1] || S.cd + 2; if (S.phase === 'morning') S.at = 0; } seedTeam(); if (S.ch > 3) b.size = 5;
}
let heard = null; export const onSave = fn => { heard = fn; };
export const save = () => { platform.save(S); heard?.(); };
// A game that comes back from the second copy. The test palengke stays as it is
export function adopt(g) { const n = { ...g, test: S.test }; if (S.trial) Object.assign(n, { trial: 1, own: g.pk, pk: S.pk }); platform.save(n); S = { ...fresh(), ...n }; load(n); }
const settings = () => ({ lang: S.lang, music: S.music, sfx: S.sfx, mv: S.mv, sv: S.sv, gfx: S.gfx, view: S.view, story: S.story, who: S.who, seenV: S.seenV, test: S.test, pk: S.pk, ...(S.trial ? { trial: 1, own: S.own } : {}) });
export function reset() { S = { ...fresh(), ...settings() }; save(); }
// The test palengke takes the place of the player's own game for a while. The own game waits in S.own
export function trial(on, make) { if (!!S.trial === !!on) return; if (on) { S.own = S.pk; S.pk = make(); S.trial = 1; } else { S.pk = S.own || null; delete S.own; delete S.trial; } save(); }
export function goto(phase) { S.phase = phase; S.at = 0; save(); }
export function nextDay() { S.day++; S.cd++; S.today = zero(); S.stock = []; S.placed = null; goto(PARTS[S.ch][0]); }
export function startChapter(n, skip) {
  if (skip) { reset(); S.started = true; if (n === 2) { Object.assign(S, { day: 6, wallet: 950, earned: GOAL[1] + 50, song: 1 }); Object.assign(S.suki.ising, { hearts: 6, mem: { nena: 1 } }); for (const k of ['joy', 'boyet', 'nita', 'gino']) S.suki[k].hearts = 2; } if (n > 2) seed(n); }
  else if (n > 1) S.day++;
  S.ch = n; S.cd = 1; S.fin = 0; S.today = zero(); S.stock = []; S.placed = null; if (skip && n > 2 && n < 5) seedTeam(); if (n > 3) S.biz.size = n > 4 ? 6 : 4; if (skip && n === 4) Object.assign(S.biz, { up: { ice: 1, board: 1, bench: 1 }, fame: 100, n: { sold: 40, full: 6, visit: 3 }, got: { g1: 1, g2: 1, g3: 1, g5: 1 } }); goto(PARTS[n][0]);
}
// A tester who jumps ahead gets a wallet, friends and memories that fit that point of the story
function seed(n) {
  let d = 1; for (let k = 1; k < n; k++) d += SCRIPT(k).length; const mem = { ising: { nena: 1, boat: 1 }, lola: { fish: 'bangus', sour: 'sampalok', met2: 1, soup: 1, puto: 1, nena: 1, song: 1 }, tonton: { met2: 1, owe: 1, paid: 1, mission: 1, count: 1 }, weng: { bday: 1 }, luz: {}, mama: {}, gil: {}, mika: {}, dindo: {}, bebang: {} };
  Object.assign(S, { day: d, wallet: START[n], earned: GOAL[n - 1], song: n - 1, done: true, decor: ['santan', 'parol', 'radio', 'flags'], look: { sign: '#1f7f80' } });
  for (const k of WHO) { if (STAFF[k] && k !== 'weng') continue; const since = { luz: 4, mama: 4, gil: 5, mika: 7 }[k] || 1; S.suki[k].hearts = n > since ? Math.min(10, 3 + n) : 0; if (n > since) Object.assign(S.suki[k].mem, mem[k]); }
}
// Everyone who should already be on the team before today, for old saves and chapter jumps
export function seedTeam() {
  const c = S.cd + (S.phase === 'morning' ? 0 : 1), now = S.ch === 3 ? [['bong', 1, 1], ['tess', 3, 2], ['ador', 5, 3], ['cora', 8, 4]].filter(x => c > x[1]) : S.ch === 4 ? [['bong', 0, 1], ['tess', 0, 2], ['ador', 0, 3], ['cora', 0, 4], ['paeng', 4, 4]].filter(x => c > x[1]) : [];
  for (const [id, , n] of now) { join(id); S.biz.size = Math.max(S.biz.size || 1, n); } if (S.ch === 4) { S.biz.size = Math.max(S.biz.size, c > 3 ? 6 : c > 1 ? 5 : 4); if (S.cd > 7) { S.look.weng = 1; join('weng'); } }
}
export function join(id) { const b = S.biz; if (b.order.includes(id)) return; b.order.push(id); b.sk[id] = { ...STAFF[id].sk }; b.chat[id] = 0; S.suki[id].hearts = Math.max(1, S.suki[id].hearts); }
export const script = () => SCRIPT(S.ch)[S.cd - 1]; // undefined on free days
export const nextScript = () => SCRIPT(S.ch)[S.cd];
export const scripted = () => SCRIPT(S.ch).length;
export const ready = () => S.cd >= scripted() && S.earned >= GOAL[S.ch];
export const left = sp => S.stock.filter(f => !f.gone && (!sp || f.sp === sp)).length;
export function heart(who, n = 1) { if (!S.suki[who]) return; const was = S.suki[who].hearts, now = Math.min(10, was + n); S.suki[who].hearts = now; S.today.hearts += now - was; }
