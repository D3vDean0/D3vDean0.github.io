// Chibi people: big heads, small bodies. Each one is a few baked meshes so faces and arms can move.
import * as T from '../core/three.js';
import { Bag, bake, clay, glow } from '../core/bag.js';
import { every, tween, wait, calm } from '../core/stage.js';
const PI = Math.PI;
export const CAST = {
  player: { skin: '#eab088', hair: '#4a2f2b', style: 'ponyP', top: '#fff1dc', low: '#4a86a0', shoe: '#ffc94d', extra: 'apron', pitch: 1 },
  teroy: { skin: '#b9784f', hair: '#3a2a2a', style: 'hat', top: '#f4f1e6', low: '#58719c', shoe: '#2f8f8a', extra: 'mang', pitch: .72 },
  lola: { skin: '#e8b48e', hair: '#e6e1e6', style: 'bun', top: '#b98bd0', low: '#b98bd0', shoe: '#f0705f', extra: 'lola', dress: 1, pitch: 1.18 },
  tonton: { skin: '#d99a6c', hair: '#33262b', style: 'bowl', top: '#ffd35c', low: '#5b8fd6', shoe: '#f0705f', extra: 'kid', size: .8, pitch: 1.55 },
  dindo: { skin: '#c4875b', hair: '#33262b', style: 'cap', top: '#6fb86f', low: '#59637a', shoe: '#7a4b45', extra: 'towel', pitch: .8 },
  weng: { skin: '#f0c09a', hair: '#54332c', style: 'lowbun', top: '#7fd0c4', low: '#7fd0c4', shoe: '#ffffff', extra: 'nurse', pitch: 1.12 },
  bebang: { skin: '#dba077', hair: '#6b3a30', style: 'curly', top: '#f58a76', low: '#f58a76', shoe: '#8a5fb0', extra: 'cook', dress: 1, wide: 1.18, pitch: 1.05 },
  ising: { skin: '#c68a5f', hair: '#d8d2d6', style: 'scarf', top: '#7fbf9a', low: '#d0704f', shoe: '#8a5a3c', extra: 'ising', dress: 1, pitch: .98 },
  joy: { skin: '#e2a67c', hair: '#3b2a30', style: 'pony', top: '#8fb8ea', low: '#e9d8bf', shoe: '#fff', pitch: 1.2 },
  boyet: { skin: '#b9784f', hair: '#2f2430', style: 'cap', top: '#f6b35c', low: '#5a6f8f', shoe: '#7a4b45', extra: 'towel', pitch: .7 },
  nita: { skin: '#f0c4a0', hair: '#6a4030', style: 'lowbun', top: '#e892a8', low: '#e892a8', dress: 1, wide: 1.1, shoe: '#8a5fb0', pitch: 1.1 },
  gino: { skin: '#d39a70', hair: '#2b2028', style: 'bowl', top: '#ffffff', low: '#3f5f94', shoe: '#33262b', extra: 'school', size: .94, pitch: 1.25 },
  caloy: { skin: '#b9784f', hair: '#4a3a3a', style: 'hat', top: '#f7a9b8', low: '#58719c', shoe: '#7a4b45', extra: 'mang', pitch: .85 },
  w1: { skin: '#e2a67c', hair: '#3b2a30', style: 'pony', top: '#8fb8ea', low: '#e9d8bf', shoe: '#fff' }, w2: { skin: '#c98a5f', hair: '#2f2430', style: 'cap', top: '#f6b35c', low: '#5a6f8f', shoe: '#7a4b45' }, w3: { skin: '#f0c4a0', hair: '#6a4030', style: 'curly', top: '#e892a8', low: '#e892a8', dress: 1, shoe: '#fff' },
};
const { player, tonton, weng, boyet, dindo } = CAST;
Object.assign(CAST, { // new faces, and how old friends look as the years pass
  me5: { ...player, top: '#8fd0c8' }, me7: { ...player, extra: 0, top: '#2f9a98', low: '#fff1dc', shoe: '#7a4b45' }, me8: { ...player, extra: 0, top: '#fff6e0', low: '#2f9a98' },
  ton2: { ...tonton, size: .9, top: '#7cc6b8', pitch: 1.4 }, ton3: { ...tonton, size: 1.03, extra: 'specs', top: '#4b86c9', low: '#4a4f6a', shoe: '#fff', pitch: 1.1 }, weng2: { ...weng, extra: 'apron', top: '#ffe08a', low: '#4a86a0' },
  mama: { skin: '#dba077', hair: '#33262b', style: 'lowbun', top: '#ffffff', low: '#5b8fd6', shoe: '#f0705f', extra: 'cook', dress: 1, pitch: 1.12 },
  jun: { skin: '#c98a5f', hair: '#2f2430', style: 'bowl', top: '#ffffff', low: '#2f9a98', shoe: '#33262b', extra: 'apron', pitch: 1.05 },
  mika: { skin: '#e8b48e', hair: '#3b2a30', style: 'lowbun', top: '#ffb84f', low: '#4a5f94', shoe: '#7a4b45', extra: 'hard', pitch: 1.15 },
  gil: { skin: '#e2a67c', hair: '#8f8a92', style: 'bowl', top: '#f7efdc', low: '#3b3440', shoe: '#33262b', extra: 'tie', wide: 1.14, pitch: .78 },
  luz: { skin: '#b9784f', hair: '#4a3a3a', style: 'hat', top: '#a5cf6e', low: '#8a5fb0', shoe: '#f0705f', extra: 'towel', pitch: 1.02 },
  // market people: they walk around, look at the stalls and buy
  n1: { skin: '#c4875b', hair: '#33262b', style: 'cap', top: '#8fd0c8', low: '#4a4f6a', shoe: '#fff', wide: 1.12 }, n2: { skin: '#eab088', hair: '#5a3a30', style: 'lowbun', top: '#ffd35c', low: '#d0704f', shoe: '#fff', extra: 'specs' },
  n3: { skin: '#b9784f', hair: '#d8d2d6', style: 'hat', top: '#f7efdc', low: '#6b5560', shoe: '#7a4b45', extra: 'towel' }, n4: { skin: '#dba077', hair: '#2b2028', style: 'pony', top: '#f7a9b8', low: '#5b8fd6', shoe: '#ffc94d', size: .8, extra: 'kid' },
  n5: { skin: '#e8b48e', hair: '#e6e1e6', style: 'bun', top: '#8fcf9a', low: '#8fcf9a', dress: 1, shoe: '#8a5fb0' }, n6: { skin: '#d39a70', hair: '#33262b', style: 'bowl', top: '#7fb4ea', low: '#fff1dc', shoe: '#e2604f', size: .82, extra: 'school' },
  n7: { skin: '#a96c45', hair: '#2f2430', style: 'curly', top: '#c98ad0', low: '#c98ad0', dress: 1, shoe: '#ffc94d', wide: 1.1 }, n8: { skin: '#e2a67c', hair: '#33262b', style: 'bowl', top: '#ff9a78', low: '#4a5f94', shoe: '#fff', extra: 'specs' },
  n9: { skin: '#c98a5f', hair: '#54332c', style: 'scarf', top: '#ffb84f', low: '#7a4aa8', dress: 1, shoe: '#8a5a3c' }, n10: { skin: '#f0c09a', hair: '#8f8a92', style: 'cap', top: '#fff6e0', low: '#59637a', shoe: '#7a4b45', extra: 'specs' },
  n11: { skin: '#b9784f', hair: '#33262b', style: 'pony', top: '#7cc6b8', low: '#f7efdc', shoe: '#e2604f' }, n12: { skin: '#e2a67c', hair: '#3a2a2a', style: 'bowl', top: '#a5cf6e', low: '#6b5560', shoe: '#33262b', extra: 'towel', wide: 1.14 },
  n13: { skin: '#dba077', hair: '#6b3a30', style: 'lowbun', top: '#f0705f', low: '#f0705f', dress: 1, shoe: '#fff', extra: 'cook' }, n14: { skin: '#c4875b', hair: '#cfc8c4', style: 'bun', top: '#ffd9a0', low: '#ffd9a0', dress: 1, shoe: '#2f8f8a' },
  // the people you can hire
  bong: { skin: '#b9784f', hair: '#2f2430', style: 'cap', top: '#ff9f5a', low: '#4a5f94', shoe: '#fff', extra: 'apron', wide: 1.16, pitch: .66 },
  tess: { skin: '#e2a67c', hair: '#33262b', style: 'lowbun', top: '#c3a5e2', low: '#5a6f8f', shoe: '#2f9a98', extra: 'apron', pitch: 1.16 },
  cora: { skin: '#e8b48e', hair: '#8f8a92', style: 'bun', top: '#7fb4ea', low: '#7fb4ea', shoe: '#8a5a3c', extra: 'cook', dress: 1, pitch: .96 },
  ador: { skin: '#b97a50', hair: '#cfc8c4', style: 'short', top: '#7fa9c9', low: '#5a4a52', shoe: '#8a5a3c', extra: 'towel', size: 1, pitch: .72 },
  paeng: { skin: '#c4875b', hair: '#33262b', style: 'bowl', top: '#8fd06f', low: '#c9553f', shoe: '#ffc94d', extra: 'towel', size: .97, pitch: 1.02 },
  newb: { skin: '#d39a70', hair: '#33262b', style: 'bowl', top: '#c3a5e2', low: '#7a6a5b', shoe: '#4b9fd6', pitch: 1.3 },
  kardo: { ...boyet, extra: 'towel', style: 'hat', top: '#7fb4ea', pitch: .74 }, fish2: { ...dindo, extra: 0, top: '#f7a14c' },
});
// The player is a woman or a man. The man has the same clothes with his own hair and shoes
for (const k of ['player', 'me5', 'me7', 'me8']) CAST[k + 'M'] = { ...CAST[k], style: 'crop', hair: '#33262b', shoe: k === 'player' || k === 'me5' ? '#4b9fd6' : CAST[k].shoe, top: k === 'player' ? '#fff1dc' : CAST[k].top, wide: 1.08, pitch: .78 };
let man = 0; export const beMan = v => { man = v ? 1 : 0; };
export const toque = () => bake(b => { b.tube(.3, .28, .16, '#fff', [0, 0, 0]); for (let i = 0; i < 6; i++) b.ball(.17, '#fff', [Math.cos(i * 1.05) * .17, .18, Math.sin(i * 1.05) * .17], undefined, undefined, 10); b.ball(.2, '#fff', [0, .24, 0]); });
function torso(b, s) {
  const w = s.wide || 1;
  for (const x of [-1, 1]) { b.ball(.11, s.shoe, [x * .125, .075, .05], [1, .7, 1.35], undefined, 10); b.pill(.075, .12, s.dress ? s.skin : s.low, [x * .125, .2, 0]); }
  if (s.dress) b.lathe([[0, .2], [.31, .2], [.34, .25], [.27, .45], [.19, .64], [0, .7]], s.top, undefined, undefined, [w, 1, w]);
  else { b.lathe([[0, .22], [.24, .22], [.26, .32], [0, .38]], s.low); b.lathe([[0, .32], [.27, .32], [.285, .38], [.24, .52], [.18, .65], [0, .7]], s.top); }
  const e = s.extra;
  if (e === 'apron') { b.box(.36, .36, .06, .03, '#f0705f', [0, .4, .245], [-.12, 0, 0]); b.box(.2, .13, .05, .02, '#ffd9cf', [0, .36, .29], [-.12, 0, 0]); b.ring(.25, .02, '#f0705f', [0, .5, 0], [PI / 2, 0, 0]); }
  if (e === 'tie') { b.box(.09, .3, .03, .01, '#8a3f4a', [0, .47, .27], [-.2, 0, 0]); }
  if (e === 'mang') { b.ring(.275, .03, '#f0705f', [0, .37, 0], [PI / 2, 0, 0]); b.box(.12, .16, .04, .02, '#d9ccb4', [.12, .5, .22], [-.2, 0, 0]); }
  if (e === 'lola') { for (let i = 0; i < 14; i++) { const a = i * 2.4, y = .27 + (i * .37 % 1) * .3, r = .345 - (y - .25) * .38; b.ball(.03, ['#fff', '#ffe08a'][i % 2], [Math.sin(a) * r, y, Math.cos(a) * r], [1, 1, .5], undefined, 6); } b.ring(.2, .05, '#f7e6ff', [0, .63, 0], [PI / 2, 0, 0]); }
  if (e === 'kid') { for (const y of [.42, .53]) b.ring(y < .5 ? .277 : .238, .026, '#fff', [0, y, 0], [PI / 2, 0, 0]); }
  if (e === 'towel') { b.ring(.2, .055, '#fff', [0, .64, .02], [PI / 2, 0, 0]); b.box(.11, .26, .05, .02, '#fff', [.12, .5, .24], [-.15, 0, 0]); b.box(.11, .04, .055, .01, '#7fb4ea', [.12, .42, .26], [-.15, 0, 0]); }
  if (e === 'nurse') { b.box(.13, .1, .03, .01, '#fff', [.11, .5, .235], [-.2, 0, 0]); b.box(.07, .02, .03, .005, '#f0705f', [.11, .5, .25], [-.2, 0, 0]); b.box(.02, .07, .03, .005, '#f0705f', [.11, .5, .25], [-.2, 0, 0]); }
  if (e === 'ising') { b.box(.34, .3, .06, .03, '#fff1dc', [0, .38, .29], [-.16, 0, 0]); b.box(.3, .03, .065, .01, '#f0705f', [0, .3, .315], [-.16, 0, 0]); b.ring(.2, .035, '#fff1dc', [0, .63, 0], [PI / 2, 0, 0]); }
  if (e === 'school') { b.box(.1, .1, .03, .01, '#3f5f94', [.11, .52, .225], [-.2, 0, 0]); for (const x of [-1, 1]) b.box(.05, .34, .04, .015, '#f0705f', [x * .16, .5, .2], [-.18, 0, x * .06]); b.box(.36, .36, .16, .06, '#f0705f', [0, .48, -.26]); }
  if (e === 'cook') { b.box(.42, .34, .06, .03, '#fff4dc', [0, .38, .3], [-.16, 0, 0]); for (let i = 0; i < 3; i++) b.box(.42, .025, .065, .01, '#ffc94d', [0, .28 + i * .09, .318 - i * .013], [-.16, 0, 0]); b.ring(.2, .04, '#ffc94d', [0, .64, 0], [PI / 2, 0, 0]); }
}
// Head pieces sit around a head centre at (0, .38, 0)
function head(b, s) {
  const y = .38, h = s.hair;
  b.ball(.42, s.skin, [0, y, 0], [1.06, .95, 1], undefined, 22); for (const x of [-1, 1]) b.ball(.075, s.skin, [x * .44, y - .04, 0], undefined, undefined, 8);
  b.ball(.032, s.skin, [0, y - .035, .42], [1.1, .9, 1], undefined, 8);
  if (s.extra === 'specs') { for (const x of [-1, 1]) b.ring(.11, .015, '#33262b', [x * .165, y - .01, .425], [0, x * .28, 0], undefined, PI * 2, 16); b.pill(.012, .06, '#33262b', [0, y, .445], [0, 0, PI / 2]); }
  if (s.extra === 'hard') { b.dome(.555, 1.36, '#ffd23f', [0, .42, 0], [-.12, 0, 0], [1.06, .95, 1.02]); b.tube(.57, .6, .04, '#ffd23f', [0, .55, .06], [-.02, 0, 0]); b.box(.12, .06, .8, .03, '#ffe48a', [0, .95, 0]); }
  const cap = (th, tilt, r = .452) => b.dome(r, th, h, [0, y + .012, -.012], [tilt, 0, 0], [1.06, .97, 1], 22);
  if (s.style === 'pony') { cap(1.5, -.52); b.ball(.2, h, [.0, y + .16, -.5], [.8, 1, .9]); b.ball(.15, h, [.02, y - .1, -.54], [.8, 1.4, .8]); b.ring(.09, .035, '#ffc94d', [0, y + .16, -.41]); b.ball(.12, h, [-.2, y + .28, .27], [1.5, .7, .7], [.3, 0, .5]); }
  if (s.style === 'bun') { cap(1.42, -.5); b.ball(.19, h, [0, y + .47, -.14]); b.ring(.12, .03, '#f0705f', [0, y + .37, -.12], [PI / 2 - .3, 0, 0]);
    for (const x of [-1, 1]) { b.ring(.115, .016, '#a4623f', [x * .165, y - .01, .425], [0, x * .28, 0], [1, 1, 1], PI * 2, 16); b.ring(.045, .012, '#e0a27c', [x * .33, y - .06, .33], [0, x * .8, x * 1.2], [1, 1, 1], PI * .7, 6); } b.pill(.013, .07, '#a4623f', [0, y, .445], [0, 0, PI / 2]); }
  if (s.style === 'lowbun') { cap(1.48, -.52); b.ball(.2, h, [0, y - .1, -.46]); b.ball(.13, h, [.18, y + .27, .28], [1.6, .7, .7], [.3, 0, -.5]); b.box(.16, .04, .05, .02, '#ffc94d', [-.3, y + .2, .29], [0, -.7, .4]); }
  if (s.style === 'ponyP') { cap(1.5, -.52); b.ball(.23, h, [.3, y + .3, -.36], [.9, 1, .9]); b.ball(.17, h, [.47, y + .1, -.38], [.8, 1.5, .8]); b.ring(.1, .035, '#ffc94d', [.24, y + .27, -.32], [0, .6, 0]); b.ball(.13, h, [-.2, y + .28, .27], [1.5, .7, .7], [.3, 0, .5]); for (const x of [-1, 1]) b.pill(.055, .2, h, [x * .425, y - .1, .15], [0, 0, x * .08]); for (let i = 0; i < 5; i++) b.ball(.055, '#ff7f6b', [.33 + Math.cos(i * 1.257) * .07, y + .27 + Math.sin(i * 1.257) * .07, .27], [1, 1, .6], undefined, 7); b.ball(.04, '#ffe58f', [.335, y + .27, .305], undefined, undefined, 7); }
  if (s.style === 'crop') { cap(1.3, -.36, .465); for (let i = 0; i < 6; i++) b.ball(.125, h, [-.27 + i * .105, y + .27 + Math.sin(i * .75) * .05, .31 - Math.abs(i - 2.5) * .03], [1.1, .8, .8], [0, 0, -.45], 8);  for (const x of [-1, 1]) b.ball(.075, h, [x * .42, y + .06, .12], [.5, 1.3, .9], undefined, 8); }
  if (s.style === 'bowl') { cap(1.44, -.34, .462); for (let i = 0; i < 5; i++) b.ball(.1, h, [(i - 2) * .125, y + .2 - Math.abs(i - 2) * .015, .37 - Math.abs(i - 2) * .035], [.75, 1, .5], undefined, 8); b.pill(.022, .1, h, [.03, y + .5, 0], [0, 0, -.5]); }
  if (s.style === 'curly') { cap(1.4, -.5); for (let i = 0; i < 15; i++) { const a = i / 15 * PI * 2, k = Math.cos(a); if (k > .75) continue; b.ball(.15, h, [Math.sin(a) * .42, y + .1 + (i % 3) * .1 - (k < 0 ? .12 : 0), k * .38], undefined, undefined, 8); } for (let i = 0; i < 4; i++) b.ball(.12, h, [(i - 1.5) * .17, y + .33, .22], undefined, undefined, 8); b.dome(.46, .85, '#ffc94d', [0, y + .06, -.05], [-.3, 0, 0], [1.08, 1, 1.02]); }
  if (s.style === 'scarf') { cap(1.42, -.5); b.dome(.47, 1.42, '#f0705f', [0, y + .03, -.03], [-.42, 0, 0], [1.06, .97, 1], 22); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = .25 + (i % 3) * .3; b.ball(.035, '#ffe3b0', [Math.sin(a) * Math.sin(q) * .5, y + .04 + Math.cos(q) * .455, Math.cos(a) * Math.sin(q) * .44 - .1], undefined, undefined, 6); } b.ball(.13, h, [0, y - .12, -.45]); b.box(.2, .1, .06, .03, '#f0705f', [0, y - .02, -.5], [0, 0, .4]); for (const x of [-1, 1]) b.ring(.045, .012, '#b5744b', [x * .33, y - .06, .33], [0, x * .8, x * 1.2], [1, 1, 1], PI * .7, 6); }
  if (s.style === 'cap') { cap(1.5, -.45); const c = s.top === '#f6b35c' ? '#5a6f8f' : '#f0705f'; b.dome(.475, 1.3, c, [0, y + .03, -.01], [-.12, 0, 0], [1.06, .95, 1], 20); b.tube(.3, .32, .045, c, [0, y + .19, .35], [.16, 0, 0], [1.05, 1, .8]); b.ball(.05, '#fff', [0, y + .48, -.06], undefined, undefined, 8); }
  if (s.style === 'hat') { cap(1.5, -.45); b.dome(.47, 1.3, '#f3dca6', [0, y + .05, -.01], [-.1, 0, 0], [1.05, .95, 1], 20); b.lathe([[.43, .16], [.68, .04], [.7, .07], [.45, .22]], '#f3dca6', [0, y + .02, 0], [-.1, 0, 0], undefined, 20); b.tube(.455, .465, .08, '#2f8f8a', [0, y + .2, -.02], [-.1, 0, 0], [1.05, 1, 1], 20); b.pill(.03, .15, s.hair, [0, y - .12, .41], [0, 0, PI / 2], [1, 1, .6]); }
}
function eyes(b, s, kind) {
  const y = .37;
  for (const x of [-1, 1]) {
    if (kind === 'open') { b.ball(.06, '#3a2430', [x * .165, y, .39], [1, 1.32, .5], undefined, 10); b.ball(.021, '#fff', [x * .165 + .02, y + .033, .421], undefined, undefined, 6); }
    if (kind === 'happy') b.ring(.055, .017, '#3a2430', [x * .165, y - .015, .408], [0, x * .3, 0], [1.1, 1, 1], PI, 8);
    if (kind === 'shy') { b.ball(.055, '#3a2430', [x * .165 - .015, y - .03, .392], [1, .95, .5], undefined, 10); b.ball(.018, '#fff', [x * .165, y - .012, .424], undefined, undefined, 6); b.pill(.013, .07, s.hair, [x * .175, y + .12, .39], [0, 0, PI / 2 - x * .35]); }
    if (kind === 'wow') { b.ball(.07, '#3a2430', [x * .165, y, .388], [1, 1.3, .5], undefined, 12); b.ball(.028, '#fff', [x * .165 + .022, y + .036, .422], undefined, undefined, 8); b.ball(.016, '#fff', [x * .165 - .024, y - .034, .424], undefined, undefined, 6); b.pill(.012, .06, s.hair, [x * .17, y + .15, .385], [0, 0, PI / 2 + x * .12]); }
    if (kind === 'wink') { if (x < 0) b.ring(.055, .017, '#3a2430', [x * .165, y - .015, .408], [0, x * .3, 0], [1.1, 1, 1], PI, 8); else { b.ball(.06, '#3a2430', [x * .165, y, .39], [1, 1.32, .5], undefined, 10); b.ball(.021, '#fff', [x * .165 + .02, y + .033, .421], undefined, undefined, 6); } }
    if (kind === 'sad') { b.ball(.056, '#3a2430', [x * .165, y - .012, .392], [1, 1.1, .5], undefined, 10); b.ball(.022, '#fff', [x * .165 + .01, y + .02, .422], undefined, undefined, 6); b.pill(.013, .075, s.hair, [x * .172, y + .115, .392], [0, 0, PI / 2 - x * .5]); }
    b.ball(.07, '#ff9d92', [x * .285, y - .12, .325], [1.1, .62, .3], [0, x * .7, 0], 8);
  }
}
function mouth(b, kind) {
  const y = .225;
  if (kind === 'smile') b.ring(.05, .014, '#8f3b48', [0, y + .02, .408], [.1, 0, PI], [1.1, .8, 1], PI, 8);
  if (kind === 'open') { b.ball(.06, '#8f3b48', [0, y, .392], [1.1, .95, .4], undefined, 10); b.ball(.035, '#ff8d8d', [0, y - .025, .408], [1.1, .6, .4], undefined, 8); }
  if (kind === 'grin') { b.ball(.075, '#8f3b48', [0, y + .012, .388], [1.25, .85, .4], undefined, 12); b.ball(.06, '#fffaf4', [0, y + .034, .402], [1.2, .38, .35], undefined, 10); b.ball(.036, '#ff8d8d', [0, y - .026, .408], [1.2, .5, .35], undefined, 8); }
  if (kind === 'frown') b.ring(.045, .013, '#8f3b48', [0, y - .025, .408], [-.1, 0, 0], [1.1, .7, 1], PI, 8);
  if (kind === 'oh') b.ball(.032, '#8f3b48', [0, y, .402], [1, 1.1, .4], undefined, 8);
  if (kind === 'flat') b.pill(.012, .05, '#8f3b48', [0, y, .408], [0, 0, PI / 2 + .12]);
}
const bank = {};
const geo = (k, fn) => bank[k] ||= (() => { const b = new Bag(); fn(b); return b.geo(); })();
export function person(id) {
  const me = id; if (man && CAST[id + 'M']) id += 'M';
  const s = CAST[id], g = new T.Group(), inn = new T.Group(), H = new T.Group(), m = (q, par, cast) => { const o = new T.Mesh(q, clay); o.castShadow = !!cast; par.add(o); return o; };
  g.scale.setScalar(1.42 * (s.size || 1)); g.add(inn); m(geo(id + 'b', b => torso(b, s)), inn, true).receiveShadow = true;
  H.position.y = .64; inn.add(H); m(geo(id + 'h', b => head(b, s)), H, true);
  const E = {}, M = {}; for (const k of ['open', 'happy', 'shy', 'wow', 'wink', 'sad']) { E[k] = m(geo(id + 'e' + k, b => eyes(b, s, k)), H); } for (const k of ['smile', 'open', 'oh', 'flat', 'grin', 'frown']) M[k] = m(geo('m' + k, b => mouth(b, k)), H);
  const arm = x => { const a = new T.Group(); a.position.set(x * .23 * (s.wide || 1), .57, .02); m(geo(id + 'a', b => { b.pill(.07, .15, s.style === 'hat' ? s.skin : s.top, [0, -.1, 0]); b.ball(.078, s.skin, [0, -.24, .01], undefined, undefined, 9); }), a, true); a.rotation.z = x * .42; inn.add(a); return a; };
  const p = { id: me, g, inn, head: H, armL: arm(-1), armR: arm(1), seed: Math.random() * 9, talk: 0, eye: 'open', mouth: 'smile', pitch: s.pitch };
  p.face = (e = 'open', mo = 'smile') => { p.eye = e; p.mouth = mo; for (const k in E) E[k].visible = k === e; for (const k in M) M[k].visible = k === mo; }; p.face();
  p.blink = on => { if (p.eye !== 'open') return; E.open.visible = !on; E.happy.visible = on; };
  p.flap = on => { for (const k in M) M[k].visible = k === (on ? 'open' : p.mouth); };
  p.wave = async (n = 3) => { await tween(p.armR.rotation, { z: 2.7 }, 260, 'out'); for (let i = 0; i < n; i++) { await tween(p.armR.rotation, { z: 2.2 }, 130); await tween(p.armR.rotation, { z: 2.8 }, 130); } await tween(p.armR.rotation, { z: .42 }, 300); };
  p.jump = async (h = .22) => { await tween(inn.position, { y: h }, 150, 'out'); await tween(inn.position, { y: 0 }, 170, 'in'); };
  let next = 1 + Math.random() * 3;
  p.off = every((dt, t) => {
    if (!g.visible) return; const q = t * 2.2 + p.seed; if (!calm) { inn.scale.set(1 - Math.sin(q) * .008, 1 + Math.sin(q) * .018, 1 - Math.sin(q) * .008); H.rotation.z = Math.sin(q * .43) * .035 + (p.talk ? Math.sin(t * 9) * .03 : 0); }
    if (p.talk) p.flap(Math.sin(t * 17) > 0);
    next -= dt; if (next < 0) { p.blink(true); if (next < -.13) { p.blink(false); next = 2 + Math.random() * 3; } }
  });
  p.say = on => { p.talk = on; if (!on) p.flap(false); };
  p.walk = async (to, ms = 1100) => { const a = { k: 0 }, f = g.position.clone(), side = to.x - f.x; const ry = g.rotation.y; await tween(g.rotation, { y: Math.abs(side) > .3 ? Math.sign(side) * 1.25 : ry }, 160); await tween(a, { k: 1 }, ms, 'io', () => { g.position.lerpVectors(f, to, a.k); inn.position.y = Math.abs(Math.sin(a.k * PI * ms / 210)) * .06; inn.rotation.z = Math.sin(a.k * PI * ms / 210) * .05; }); inn.position.y = inn.rotation.z = 0; };
  p.hold = (m, q, r) => { m.position.set(...q.map(v => v / 1.42)); m.scale.multiplyScalar(1 / 1.42); if (r) m.rotation.set(...r); p.inn.add(m); return m; };
  p.gone = () => { p.off(); g.removeFromParent(); };
  return p;
}
// A passer-by for the background: one mesh, no moving parts
export function passer(id) { const s = CAST[id]; return bake(b => { torso(b, s); b.at([0, .64, 0], null, null, () => { head(b, s); eyes(b, s, 'open'); mouth(b, 'smile'); }); for (const x of [-1, 1]) b.at([x * .23, .57, 0], [0, 0, x * .35], null, () => { b.pill(.07, .15, s.top, [0, -.1, 0]); b.ball(.078, s.skin, [0, -.24, 0], undefined, undefined, 8); }); b.box(.26, .24, .14, .05, '#f3dca6', [.36, .18, .02]); }, clay, false, false); }

// Tagpi, the market cat: cream with orange and brown patches
export function cat() {
  const g = new T.Group(), C = '#fff1dc', O = '#f2a45c', K = '#7a5548', part = fn => { const m = bake(fn); return m; };
  const bod = part(b => { b.lathe([[0, 0], [.25, 0], [.29, .1], [.25, .32], [.16, .5], [0, .56]], C); b.ball(.17, O, [-.17, .3, -.06], [.7, 1.1, .9]); b.ball(.13, K, [.16, .16, -.12], [.75, 1, 1]); for (const x of [-1, 1]) { b.ball(.085, C, [x * .12, .05, .22], [1, .75, 1.3], undefined, 10); b.pill(.06, .18, C, [x * .1, .2, .17]); } });
  const H = new T.Group(); H.position.set(0, .5, .06);
  H.add(part(b => { b.ball(.31, C, [0, .2, 0], [1.12, .92, .95], undefined, 20); b.dome(.316, .85, O, [-.01, .2, -.01], [-.35, 0, .55], [1.12, .93, .96]); b.dome(.315, .55, K, [.01, .2, -.02], [-.35, 0, -.7], [1.12, .93, .96]);
    for (const x of [-1, 1]) { b.cone(.11, .2, 4, x < 0 ? O : K, [x * .2, .47, 0], [0, .78, -x * .28]); b.cone(.06, .12, 4, '#ffb3a8', [x * .2, .455, .055], [.1, .78, -x * .28]); for (const y of [0, 1]) b.pill(.006, .16, '#fff', [x * .33, .14 + y * .05, .2], [0, x * .4, PI / 2 + x * (.12 - y * .25)]); b.ball(.06, '#ffb3a8', [x * .22, .12, .23], [1, .6, .4], undefined, 8); }
    b.ball(.028, '#e8766f', [0, .165, .3], [1.3, .9, 1], undefined, 8); for (const x of [-1, 1]) b.ring(.035, .009, '#7a4a50', [x * .034, .135, .295], [0, 0, PI], undefined, PI, 6); }));
  const eo = part(b => { for (const x of [-1, 1]) { b.ball(.05, '#3a2430', [x * .125, .215, .265], [.95, 1.3, .5], undefined, 10); b.ball(.018, '#fff', [x * .125 + .016, .245, .292], undefined, undefined, 6); } }), ec = part(b => { for (const x of [-1, 1]) b.ring(.045, .013, '#3a2430', [x * .125, .2, .282], [0, 0, 0], undefined, PI, 8); }); H.add(eo, ec);
  const tail = new T.Group(); tail.position.set(.14, .08, -.2); tail.add(part(b => { b.pipe([[0, 0, 0], [.22, .02, -.05], [.36, .16, -.04], [.36, .36, 0]], .06, C, 12); b.ball(.075, O, [.36, .37, 0], [1, 1.2, 1]); }));
  g.add(bod, H, tail); const c = { g, head: H, tail, happy: on => { ec.visible = on; eo.visible = !on; c.is = on; }, is: false }; c.happy(false);
  let nx = 2; every((dt, t) => { if (!g.visible) return; tail.rotation.z = Math.sin(t * 1.7) * .22; tail.rotation.y = Math.sin(t * 1.1) * .25; if (!calm) bod.scale.y = 1 + Math.sin(t * 2) * .02; nx -= dt; if (!c.is && nx < 0) { ec.visible = true; eo.visible = false; if (nx < -.14) { c.happy(false); nx = 2 + Math.random() * 4; } } });
  return c;
}
export { wait };
