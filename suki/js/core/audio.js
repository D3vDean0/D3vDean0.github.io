// Every effect is made here in code. Four songs are music files written for this game (js/music/about.txt); the rest, and any file that can't load, play from the notes in songs.js.
import { platform } from './platform.js';
import { SONGS, CHORD } from './songs.js';
let ac, out, mus, sfx, amb, noise, timer, wx = 'fair', rainS, windS, bar = 0, nextBar = 0, plucks = {}, mood = 'day', birdsAt = 0, extra = false, waves, crowd, scene = null, chirpAt = 0, busS = null;
export const vol = { music: true, sfx: true, m: .8, s: .8 }; // m and s: how loud, from 0 to 1
const hz = m => 440 * 2 ** ((m - 69) / 12), R = Math.random;
// 16 bars: chord, then the tune as [beat, note]
const CH = { G: [55, 59, 62, 67], Em: [52, 59, 64, 67], C: [48, 60, 64, 67], D: [50, 57, 62, 66], Am: [57, 60, 64, 69] };
const SONG = [
  ['G', [0, 74], [1, 76], [2, 79], [3.5, 76]], ['Em', [0, 76], [1.5, 74], [2, 71]], ['C', [0, 72], [1, 76], [2, 74], [3, 72]], ['D', [0, 74], [2.5, 69]],
  ['G', [0, 74], [1, 76], [2, 79], [3.5, 81]], ['Em', [0, 83], [1.5, 79], [2, 76]], ['Am', [0, 76], [1, 72], [2, 71], [3, 69]], ['D', [0, 74], [2, 78], [3, 74]],
  ['C', [0, 79], [1.5, 76], [2, 79], [3, 81]], ['D', [0, 78], [2, 74]], ['G', [0, 74], [1, 71], [2, 74], [3, 76]], ['Em', [0, 79]],
  ['Am', [0, 76], [1, 74], [2, 72], [3, 71]], ['D', [0, 69], [1.5, 71], [2, 74]], ['G', [0, 71], [2, 67]], ['G']];
// Andoy's song, one line at a time: [note, beats]. An original tune.
export const LINES = [[[67, 1], [71, 1], [74, 2], [76, 1], [74, 1], [71, 2], [69, 3]], [[69, 1], [72, 1], [76, 2], [74, 1], [71, 1], [69, 1], [71, 1], [67, 3]],
  [[71, 1], [74, 1], [79, 2], [78, 1], [76, 1], [74, 2], [71, 3]], [[72, 1], [76, 1], [74, 2], [72, 1], [71, 1], [69, 2], [74, 3]], [[79, 1], [78, 1], [76, 2], [74, 1], [76, 1], [71, 2], [72, 3]], [[74, 1], [76, 1], [78, 2], [79, 1], [81, 1], [78, 2], [74, 3]], [[83, 2], [81, 1], [79, 1], [76, 2], [79, 1], [74, 1], [76, 3]], [[74, 1], [72, 1], [71, 2], [69, 1], [71, 1], [69, 2], [67, 4]]];
const HUM = .43;
function hum(t, line, g = .13, bus = sfx) { let q = t; for (const [m, b] of LINES[line]) { const l = b * HUM; tone(hz(m - 12), q, l * 1.12, g, { type: 'triangle', bus, a: .05 }); tone(hz(m), q + .02, l, g * .3, { bus, a: .06 }); q += l; } return q - t; }
export const humLength = l => LINES[l].reduce((s, n) => s + n[1], 0) * HUM * 1000;
const PICK = [0, 2, 1, 3, 2, 1, 3, 2];
// Plucked string, worked out once for each note
function pluck(m) {
  if (plucks[m]) return plucks[m]; const sr = 22050, n = Math.round(sr / hz(m)), len = sr * 1.5 | 0, b = ac.createBuffer(1, len, sr), d = b.getChannelData(0), ring = Float32Array.from({ length: n }, () => R() * 2 - 1);
  for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) ring[i] = (ring[i] + ring[(i + 1) % n]) / 2;
  for (let i = 0, p = 0; i < len; i++) { const q = (p + 1) % n; d[i] = ring[p]; ring[p] = (ring[p] + ring[q]) * .4982; p = q; } for (let i = 0; i < 900; i++) d[len - 1 - i] *= i / 900; return plucks[m] = b;
}
function strum(m, t, g) { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = pluck(m); v.gain.value = g; s.connect(v).connect(mus); s.start(t); }
function tone(f, t, len, g, { type = 'sine', to = 0, bus = sfx, a = .005 } = {}) { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(bus); o.start(t); o.stop(t + len + .03); }
const bell = (m, t, g, bus = mus) => { tone(hz(m), t, 1.1, g, { bus }); tone(hz(m) * 4, t, .22, g * .28, { bus }); };
function hush(t, len, g, f0, f1, q = 1, type = 'bandpass') { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + Math.min(.03, len / 3)); v.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(v).connect(sfx); s.start(t, R() * 1.5, len + .05); }
const pair = i => ((i / 16 | 0) % Math.ceil(audio.song / 2)) * 2; // each time round, the next two lines
function playBar(i, t0) {
  const calm = mood !== 'day', beat = calm ? .78 : .66, [c, ...tune] = SONG[i % 16], ch = CH[c];
  PICK.forEach((p, k) => { if (calm && k % 2) return; strum(ch[p] + (calm ? 0 : 0), t0 + k * beat / 2 + R() * .012, (k % 4 ? .15 : .22) * (calm ? .8 : 1)); });
  tone(hz(ch[0] - 12), t0, beat * 1.8, .16, { bus: mus, a: .03 }); tone(hz(ch[0] - 12), t0 + beat * 2, beat * 1.6, .11, { bus: mus, a: .03 });
  const sung = calm && i % 16 >= 8 && audio.song > 0; // at dawn and at night the music hums the lines you have found
  if (sung && i % 16 === 8) hum(t0, audio.song > 1 ? pair(i) : 1, .07, mus); if (sung && i % 16 === 11 && audio.song > 1) hum(t0, Math.min(audio.song - 1, pair(i) + 1), .07, mus);
  if (!sung && (!calm || i % 16 < 8 || i % 2 === 0)) tune.forEach(([b, m]) => { bell(calm ? m - 12 : m, t0 + b * beat + R() * .01, calm ? .075 : .095); if (extra && b % 1 === 0) bell(m - 5 - (m % 12 === 0 ? 2 : 0), t0 + b * beat + .02, .03); });
  return beat * 4;
}
// ---- the songs of the market: one for each time and place
const at = (v, t, g, a, len, rel = .12) => { v.gain.value = 0; v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.setValueAtTime(g, t + Math.max(a, len - rel)); v.gain.linearRampToValueAtTime(.0001, t + len + rel); };
function sing(m, t, len, g, type, { a = .05, cut = 0, wob = .006, rate = 5.2 } = {}) { // a held note with a little shake in it
  const o = ac.createOscillator(), v = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(), f = hz(m); o.type = type; o.frequency.value = f; l.frequency.value = rate; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * wob, t + Math.min(.35, len)); l.connect(lg).connect(o.frequency); at(v, t, g, a, len);
  let n = o; if (cut) { const c = ac.createBiquadFilter(); c.type = 'lowpass'; c.frequency.value = cut; o.connect(c); n = c; } n.connect(v).connect(busS); o.start(t); l.start(t); o.stop(t + len + .2); l.stop(t + len + .2);
}
const VOICE = {
  bell: (m, t) => bell(m, t, .09, busS), flute: (m, t, l) => { sing(m, t, l, .085, 'sine', { a: .07 }); sing(m + 12, t, l, .012, 'sine', { a: .09 }); },
  soft: (m, t, l) => { tone(hz(m), t, Math.max(1.4, l * 1.3), .085, { bus: busS, a: .012 }); tone(hz(m) * 2, t, .7, .016, { bus: busS, a: .01 }); }, string: (m, t, l) => { sing(m, t, l, .05, 'sawtooth', { a: .11, cut: 1500, wob: .008, rate: 5.6 }); sing(m - 12, t, l, .035, 'triangle', { a: .12 }); },
  organ: (m, t, l) => { sing(m, t, l * .86, .032, 'square', { a: .015, cut: 2400, wob: .004, rate: 6.4 }); sing(m + 12, t, l * .86, .016, 'sine', { a: .012 }); },
};
const tick = (t, g, f = 7000) => { const s = ac.createBufferSource(), q = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; q.type = 'highpass'; q.frequency.value = f; v.gain.value = 0; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + .06); s.connect(q).connect(v).connect(busS); s.start(t, R(), .08); };
function strumS(m, t, g) { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = pluck(m); v.gain.value = g; s.connect(v).connect(busS); s.start(t); }
const barsOf = k => k === 'day' ? DAY : SONGS[k].bars, DAY = [...SONG.map(([c, ...l]) => [c, ...l.map(([b, m], i) => [b, m, (l[i + 1]?.[0] ?? 4) - b])]), ...SONGS.day.more];
function songBar(k, i, t0) {
  const s = SONGS[k], B = barsOf(k), n = i % B.length, round = i / B.length | 0, [c, ...tune] = B[n], ch = CHORD[c], b = s.beat, low = (m, t, l, g) => tone(hz(m > 47 ? m - 12 : m), t, l, g, { bus: busS, a: .02 });
  if (s.how === 'pick') { PICK.forEach((p, q) => strumS(ch[p], t0 + q * b / 2 + R() * .012, q % 4 ? .13 : .2)); low(ch[0], t0, b * 1.8, .14); low(ch[0], t0 + b * 2, b * 1.6, .1); }
  if (s.how === 'keys') { ch.forEach((m, q) => { tone(hz(m), t0 + q * .035, b * 3.6, q ? .05 : .1, { bus: busS, a: .02 }); if (q) tone(hz(m), t0 + b * 2.5 + q * .02, b * 1.3, .026, { bus: busS, a: .02 }); }); }
  if (s.how === 'waltz') { strumS(ch[0], t0, .24); low(ch[0], t0, b * 2, .1); for (const q of [1, 2]) for (let j = 1; j < 4; j++) strumS(ch[j], t0 + q * b + j * .014, .09); }
  if (s.how === 'band') for (let q = 0; q < 4; q++) if (q % 2) { for (let j = 1; j < 4; j++) strumS(ch[j], t0 + q * b + j * .006, .1); tick(t0 + q * b, .035, 3200); } else { low(q ? ch[2] - 12 : ch[0], t0 + q * b, b * .9, .19); tone(110, t0 + q * b, .09, .13, { to: 55, bus: busS }); }
  if (s.shake) for (let q = 0; q < s.per * 2; q++) tick(t0 + q * b / 2, q % 2 ? .012 : .02);
  if (round % 2 === 0 || n >= B.length / 2) for (const [q, m, l = 1] of tune) VOICE[s.voice](m, t0 + q * b + R() * .008, l * b); // every second time round, the tune rests for a while
  return b * s.per;
}
// ---- the recorded songs: [file, seconds of one round]. Each file has EDGE seconds extra on both sides, so the round closes without a gap on every phone
const TAPES = { morning: ['morning-by-the-sea', 8160 / 84], day: ['market-day', 80], evening: ['evening-harbor', 76.5], rain: ['rain-on-the-roof', 260 / 3] }, EDGE = .25, LOUD = .65;
const kept = new Map(), coming = {}, failed = new Set(), left = {}; let tape = null, ready = false; // ready: the game has said what to play. kept: the two songs heard last, ready to play. left: where a song stopped
const getTape = k => { if (kept.has(k)) { const b = kept.get(k); kept.delete(k); kept.set(k, b); return Promise.resolve(b); } return coming[k] ||= fetchTape(k).finally(() => { delete coming[k]; }); };
async function fetchTape(k) { // works before the first touch too, so the opening song is ready and waiting
  const r = await fetch(`js/music/${TAPES[k][0]}.mp3`); if (!r.ok && r.status) throw r.status; const raw = await r.arrayBuffer(); let small = ac;
  try { small = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 24000); } catch {} // half the memory of the full rate
  const b = await new Promise((ok, no) => { const q = small.decodeAudioData(raw, ok, no); q?.catch?.(no); }); kept.set(k, b); while (kept.size > 2) kept.delete(kept.keys().next().value); return b;
}
async function playTape(k, bus) {
  failed.delete(k); let b; try { b = await getTape(k); } catch { failed.add(k); return; } if (bus !== busS) return;
  const len = TAPES[k][1], s = ac.createBufferSource(), v = ac.createGain(), t = Math.max(ac.currentTime + .05, nextBar), from = left[k] && t - left[k].t < 90 ? left[k].at : 0;
  s.buffer = b; s.loop = true; s.loopStart = EDGE; s.loopEnd = EDGE + len; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(LOUD, t + (from ? 1.2 : .03)); s.connect(v).connect(bus); s.start(t, EDGE + from); tape = { k, s, t, from, len };
}
function stopTape() { if (!tape) return; const { k, s, t, from, len } = tape, now = ac.currentTime; left[k] = { t: now, at: (from + Math.max(0, now - t)) % len }; s.stop(now + 3); tape = null; }
const taped = () => scene && TAPES[scene] && !failed.has(scene);
function plan() {
  if (!ac || ac.state !== 'running' || !ready) return; const t = ac.currentTime; if (nextBar < t) nextBar = t + .08;
  if (!taped()) while (nextBar < t + .6) nextBar += scene ? songBar(scene, bar++, nextBar) : playBar(bar++, nextBar);
  if (scene === 'evening' && t > chirpAt) { chirpAt = t + 1.4 + R() * 2.6; const f = 4100 + R() * 500; for (let i = 0; i < 4; i++) tone(f, t + .1 + i * .055, .04, .012, { bus: amb }); }
  if (scene && (scene === 'evening' || wx === 'rain')) birdsAt = t + 2; else if (t > birdsAt) { birdsAt = t + 3 + R() * 6; if (vol.sfx) { const f = 2300 + R() * 1300, n = 2 + (R() * 3 | 0); for (let i = 0; i < n; i++) tone(f * (1 + R() * .12), t + .1 + i * .13, .09, .018, { to: f * 1.35, bus: amb }); } }
}
function loopNoise(freq, q, g, lfo) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; v.gain.value = g; l.frequency.value = lfo; lg.gain.value = g * .5; l.connect(lg).connect(v.gain); const o = ac.createGain(); o.gain.value = 0; s.connect(f).connect(v).connect(o).connect(amb); s.start(); l.start(); return o; }
export const audio = {
  song: 0,
  // Browsers allow sound only after a touch
  wake() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
      out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 4; out.connect(ac.destination); [mus, sfx, amb] = [1, 1, 1].map(() => { const g = ac.createGain(); g.connect(out); return g; });
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
      waves = loopNoise(420, .5, .16, .11); crowd = [loopNoise(480, 1.6, .05, .37), loopNoise(860, 2.2, .025, .61)]; rainS = [loopNoise(5200, .4, .13, .19), loopNoise(1500, .5, .05, .31)]; windS = loopNoise(330, 1.1, .3, .23); audio.levels(); audio.mood(mood); audio.weather(wx); { const k = scene; scene = null; audio.scene(k); } timer = setInterval(plan, 150); platform.onHide(h => h ? ac.suspend() : ac.resume()); }
    if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
  },
  levels() { if (!ac) return; const t = ac.currentTime; mus.gain.setTargetAtTime(vol.music ? vol.m * vol.m * 1.25 : 0, t, .08); sfx.gain.setTargetAtTime(vol.sfx ? vol.s * vol.s * 1.8 : 0, t, .03); amb.gain.setTargetAtTime(vol.sfx ? vol.s * vol.s * 1.1 : 0, t, .08); },
  // Which song plays: day, morning, rain, evening or fair. null: the music of the old chapters. The old song fades while the new one starts
  scene(k) {
    ready = true; if (scene === k) return; scene = k; bar = 0; if (!ac) { if (TAPES[k]) getTape(k).catch(() => {}); return; } const t = ac.currentTime, old = busS; if (old) { old.gain.setTargetAtTime(0, t, .45); setTimeout(() => old.disconnect(), 5000); } busS = null; stopTape();
    if (k) { busS = ac.createGain(); busS.connect(mus); } nextBar = t + (old ? .9 : .05); if (TAPES[k]) playTape(k, busS); crowd.forEach(c => c.gain.setTargetAtTime(k === 'fair' ? 1.7 : k === 'evening' ? .25 : mood === 'day' ? 1 : .25, t, 1)); waves.gain.setTargetAtTime(k === 'fair' || k === 'evening' ? .5 : .12, t, 1);
  },
  weather(k) { wx = k; if (!ac) return; const t = ac.currentTime; rainS.forEach(o => o.gain.setTargetAtTime(k === 'rain' ? 1 : 0, t, 1.2)); windS.gain.setTargetAtTime(k === 'wind' ? 1 : 0, t, 1.2); },
  mood(m, radio) { ready = true; mood = m; if (radio !== undefined) extra = radio; if (!ac) return; const t = ac.currentTime; waves.gain.setTargetAtTime(m === 'dawn' ? 1 : audio.sea ? .5 : .12, t, .8); crowd.forEach(c => c.gain.setTargetAtTime(m === 'day' ? 1 : .25, t, .8)); },
};
const S = {
  tap: t => { tone(620, t, .08, .16, { to: 880 }); }, back: t => tone(520, t, .1, .13, { to: 340 }),
  pop: (t, n = 0) => { tone(hz(67 + [0, 2, 4, 7, 9, 12, 14, 16, 19][n % 9]), t, .16, .2, { to: hz(72 + [0, 2, 4, 7, 9, 12, 14, 16, 19][n % 9]) }); hush(t, .05, .12, 1800, 900); },
  slap: t => { hush(t, .11, .42, 900, 300, .8); tone(150, t, .1, .24, { to: 80 }); }, ice: t => { for (let i = 0; i < 4; i++) tone(2600 + R() * 1800, t + i * .025, .05, .035); hush(t, .1, .13, 5200, 3000); },
  whoosh: t => hush(t, .2, .2, 500, 1700, 1.2), buzz: t => { tone(210, t, .4, .07, { type: 'sawtooth', to: 380 }); }, scrub: (t, n = 0) => { hush(t, .08, .22, 2600 + (n % 5) * 260, 3900, 2); tone(1300 + (n % 7) * 110, t, .05, .035); },
  splash: t => { hush(t, .5, .4, 1600, 500, .7); for (let i = 0; i < 6; i++) tone(700 + R() * 900, t + .05 + i * .05, .06, .05, { to: 1300 + R() * 600 }); }, bubble: t => tone(380 + R() * 300, t, .09, .08, { to: 900 + R() * 400 }),
  paper: t => { for (let i = 0; i < 5; i++) hush(t + i * .035 + R() * .02, .05, .2, 3200 + R() * 2200, 2500, .9); }, tie: t => { tone(330, t, .07, .13, { to: 520 }); tone(520, t + .09, .09, .13, { to: 780 }); },
  creak: t => { tone(260, t, .2, .05, { type: 'triangle', to: 330 }); tone(1200, t + .02, .1, .03); }, ding: t => { bell(88, t, .16, sfx); }, coin: (t, n = 0) => { for (let i = 0; i < 3; i++) { const f = [1568, 1976, 2349][i] * (1 + (n % 3) * .03); tone(f, t + i * .06, .35, .08); tone(f * 2.7, t + i * .06, .12, .025); } },
  note: t => { bell(79, t, .11, sfx); bell(86, t + .16, .1, sfx); }, heart: t => [76, 79, 83, 88].forEach((m, i) => bell(m, t + i * .09, .1, sfx)), win: t => [67, 71, 74, 79, 83, 86].forEach((m, i) => bell(m, t + i * .11, .12, sfx)), soft: t => { bell(74, t, .1, sfx); bell(71, t + .14, .1, sfx); },
  tok: (t, n = 0) => { const f = [300, 175, 120][n]; tone(f, t, [.07, .16, .1][n], .42, { to: f * .72 }); hush(t, .03, .2, 1500, 700); }, motor: t => { for (let i = 0; i < 3; i++) tone(95 + R() * 14, t + i * .07, .08, .1, { type: 'triangle', to: 80 }); }, beep: t => { tone(520, t, .12, .1, { type: 'triangle' }); tone(520, t + .17, .16, .1, { type: 'triangle' }); }, pour: t => { for (let i = 0; i < 9; i++) tone(500 + i * 55 + R() * 80, t + i * .05, .07, .06, { to: 800 + i * 60 }); hush(t, .45, .12, 1300, 900, .8); },
  hum: (t, l = 0) => { hum(t, l); }, chorus: (t, n = 2) => { let q = t; for (let l = 0; l < n; l++) { const d = hum(q, l, .12); LINES[l].reduce((a, [m, b]) => { bell(m, a, .07, sfx); bell(m - 12, a, .04, sfx); return a + b * HUM; }, q); q += d + .1; } },
  call: t => { [[250, 0, .2], [330, .2, .16], [250, .5, .14], [300, .64, .16], [390, .8, .34]].forEach(([f, d, l]) => { tone(f, t + d, l, .15, { type: 'sawtooth', to: f * 1.07, a: .02 }); tone(f * 2, t + d, l, .07, { to: f * 2.1, a: .02 }); }); }, shutter: t => { for (let i = 0; i < 4; i++) { hush(t + i * .05, .05, .22, 700 + R() * 600, 400, 1.2); tone(180 + R() * 60, t + i * .05, .05, .06, { type: 'triangle' }); } },
  open: t => { [[79, 0], [83, .13], [86, .26], [91, .42]].forEach(([m, d]) => bell(m, t + d, .13, sfx)); hush(t, .3, .1, 500, 1500); }, till: t => { hush(t, .05, .2, 3000, 1800); bell(91, t + .05, .12, sfx); bell(96, t + .12, .09, sfx); tone(180, t + .16, .1, .12, { to: 110 }); },
  meow: t => { const o = ac.createOscillator(), f = ac.createBiquadFilter(), v = ac.createGain(); o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 3; const k = .9 + R() * .25; o.frequency.setValueAtTime(520 * k, t); o.frequency.linearRampToValueAtTime(760 * k, t + .14); o.frequency.linearRampToValueAtTime(470 * k, t + .5); f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2000, t + .18); f.frequency.linearRampToValueAtTime(900, t + .5); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(.2, t + .07); v.gain.exponentialRampToValueAtTime(.0001, t + .54); o.connect(f).connect(v).connect(sfx); o.start(t); o.stop(t + .6); },
  purr: t => { for (let i = 0; i < 9; i++) { hush(t + i * .042, .034, .3, 180, 130, 1.5); tone(62, t + i * .042, .03, .12); } }, munch: t => { hush(t, .06, .22, 1400, 700); hush(t + .11, .06, .18, 1200, 600); },
  voice: (t, p = 1) => { const f = (190 + R() * 70) * p; tone(f, t, .075, .1, { type: 'triangle', to: f * (R() > .5 ? 1.14 : .9) }); tone(f * 3, t, .05, .02); },
};
const lastAt = {};
export function snd(name, arg) { if (!ac || ac.state !== 'running' || !vol.sfx) return; const t = ac.currentTime; if (t - (lastAt[name] || 0) < .045) return; lastAt[name] = t; S[name]?.(t + .004, arg); }
export const musicNow = () => ({ scene, tape: tape && tape.k, failed: [...failed], kept: [...kept.keys()], level: busS }); // for tests
// Used by the sound check: renders the song and every effect without speakers
export async function soundCheck() {
  const keep = [ac, mus, sfx, amb, noise, out], res = {}, AC = window.OfflineAudioContext, pl = plucks; plucks = {};
  const run = async (len, fn) => { ac = new AC(1, 44100 * len, 44100); mus = ac.createGain(); sfx = ac.createGain(); amb = ac.createGain(); [mus, sfx, amb].forEach(g => g.connect(ac.destination)); mus.gain.value = .8; sfx.gain.value = 1.15; noise = ac.createBuffer(1, 88200, 44100); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; plucks = {}; fn(); const b = (await ac.startRendering()).getChannelData(0); let pk = 0, sq = 0; for (const v of b) { pk = Math.max(pk, Math.abs(v)); sq += v * v; } return [+pk.toFixed(2), +Math.sqrt(sq / b.length).toFixed(3)]; };
  res.song = await run(12, () => { let t = .05; for (let i = 0; i < 4; i++) t += playBar(i, t); }); for (const k in S) res[k] = await run(1.2, () => S[k](.01));
  { const b0 = busS; for (const k in SONGS) res['song ' + k] = await run(barsOf(k).length * SONGS[k].beat * SONGS[k].per / 2 | 0, () => { busS = mus; let t = .05; for (let i = 0; i < barsOf(k).length / 2; i++) t += songBar(k, i, t); }); busS = b0; }
  [ac, mus, sfx, amb, noise, out] = keep; plucks = pl; return res;
}
// Phones allow sound only from a touch, so listen from the very start, also while the game is still loading
if (typeof addEventListener === 'function') for (const ev of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(ev, () => audio.wake(), true);
