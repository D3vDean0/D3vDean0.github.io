// Who the people are: hair, clothes and the one thing you remember each of them by.
const PI = Math.PI, { sin, cos, abs } = Math;
const dots = (b, A, c, r, list) => { for (const [a, y] of list) A.bodyOn(b, a, A.mid(y), .0, () => b.ball(r, c, [0, 0, 0], [1, 1, .25], undefined, 7)); };
const vendor = { // shared work clothes of the player
  top: '#fffaf0', cloth: (a, y) => y, low: '#4A90E2', sleeve: .55,
  wear(b, A) {
    const { patch, mid, V, strand, B, bodyOn, s, wrap } = A, c = '#FF7F6B';
    patch(b, -1.15, 1.15, A.hip - .005, mid(.72), c, .024, .2); patch(b, -.5, .5, mid(.1), mid(.4), '#ff9f8f', .04, .35);
    for (const x of [-1, 1]) strand(b, [B(x * .62, mid(.66), .018), B(x * .75, mid(.86), .018), V(x * A.D.rS * .7, A.sh + .025, .04), V(x * A.D.rS * .62, A.sh + .01, -A.D.rS * .8), B(PI - x * .5, mid(.6), .01)], .024, .016, c, { prof: () => 1, n: 12, k: 5, from: V(0, mid(.5), 0) });
    for (const x of [-1, 1]) bodyOn(b, x * .62, mid(.64), .026, () => b.ball(.022, '#ffd35c', [0, 0, 0], [1, 1, .5], undefined, 8));
    // a little fish on the pocket
    bodyOn(b, 0, mid(.25), .04, () => { b.ball(.04, '#fffaf0', [-.01, 0, 0], [1.3, .75, .25], undefined, 10); b.ball(.024, '#fffaf0', [.048, 0, 0], [.7, 1.15, .25], undefined, 7); b.ball(.006, '#33202a', [-.034, .006, .01], undefined, undefined, 5); });
  },
};
const stripes = (c1, c2, n, y0 = 0) => (a, y) => Math.floor((y + y0) * n) % 2 ? c1 : c2;
export const PEOPLE = {
  player: { ...vendor, skin: '#e9a97e', hair: '#4a2a28', iris: '#9a5a34', lash: 1, cloth: stripes('#fffaf0', '#7fcfc9', 18), sleeveC: '#7fcfc9', pants: .75, boots: '#ffc94d', w: .96, pitch: 1, top: '#fffaf0',
    top3(b, A) { const { shell, edge, lock, H, strand, V } = A, h = A.s.hair;
      shell(b, edge([0, .62], [.35, .5], [.75, .3], [1.15, .02], [1.5, -.05], [2, -.5], [3.14, -.72]), .05 * A.K, h);
      lock(b, [[.28, .95, .05], [-.05, .66, .06], [-.42, .42, .05], [-.78, .16, .03]], .1); lock(b, [[.3, .95, .05], [.5, .62, .055], [.78, .34, .03]], .09); for (const x of [-1, 1]) lock(b, [[x * 1.12, .3, .03], [x * 1.16, -.1, .045], [x * 1.1, -.5, .03], [x * 1.02, -.72, .05]], .055);
      // headband with a knot, and a big bun
      const band = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * PI - PI / 2; band.push(H(Math.sign(a || 1) * 1.5, .02 + 0, .05)); }
      const arc = []; for (let i = 0; i <= 14; i++) { const t = i / 14 * 2 - 1, x = Math.sign(t) || 1; const el = PI / 2 - abs(t) * 1.52; arc.push(H(x * 1.36, el, .058)); } arc[7] = H(.0, PI / 2 - .12, .058); strand(b, arc, .062 * A.K, .024, '#FF7F6B', { prof: () => 1, n: 22, k: 7 });
      for (const x of [-1, 1]) { const p = H(0, 1.45, .06); strand(b, [p, p.clone().add(V(x * .08, .07, .01)), p.clone().add(V(x * .17, .05, .02))], .055 * A.K, .03, '#FF7F6B', { prof: t => .35 + .9 * sin(PI * Math.min(1, t * .8 + .08)), from: V(0, .2, -.4), n: 7 }); }
    } },
  playerM: { ...vendor, skin: '#e0a077', hair: '#3a2426', iris: '#7a4a30', cloth: stripes('#fffaf0', '#7fcfc9', 18), sleeveC: '#7fcfc9', pants: .75, boots: '#ffc94d', w: 1.04, pitch: .78, brow: 1.35,
    wear(b, A) { vendor.wear(b, A); A.wrap(b, .042, '#ffc94d'); A.bodyOn(b, .18, A.sh - .03, .035, () => { b.ball(.035, '#ffc94d', [0, 0, 0], [1, 1, .8], undefined, 8); for (const x of [-1, 1]) b.ball(.032, '#ffc94d', [x * .035, -.045, 0], [.8, 1.5, .5], [0, 0, x * .5], 7); }); },
    top3(b, A) { const { shell, edge, lock } = A;
      shell(b, edge([0, .66], [.5, .56], [.95, .34], [1.25, .05], [1.55, .08], [2.1, -.28], [3.14, -.5]), .05 * A.K, A.s.hair);
      for (const [l, wd] of [[[[.62, 1.05, .05], [.3, .78, .11], [-.1, .58, .1], [-.42, .46, .05]], .12], [[[-.5, 1.2, .05], [-.55, .82, .09], [-.72, .5, .07], [-.92, .26, .03]], .1], [[[1, 1.15, .05], [.72, .82, .1], [.6, .58, .08], [.72, .38, .03]], .1], [[[1.9, 1.2, .03], [.7, 1.4, .06], [0, 1.12, .09], [-.3, .9, .07]], .12], [[[PI, .9, .03], [PI, 1.2, .06], [2, 1.42, .08]], .1]]) lock(b, l, wd, undefined, .06);
      for (const x of [-1, 1]) lock(b, [[x * 1.3, .3, .03], [x * 1.3, .02, .03], [x * 1.27, -.2, .005]], .05);
    } },
  lola: { skin: '#e9b591', hair: '#f4eef0', iris: '#7a5a44', browC: '#cfc4c8', top: '#b79be0', dress: .55, flare: 1.08, w: 1.06, belly: .1, sandal: '#FF7F6B', tall: .93, sleeve: .6, age: 1, head: [1.02, .96, .03], eye: .84, pitch: 1.18, blushC: '#ff9a92',
    wear(b, A) { const { mid, patch, strand, B, bodyOn, V } = A;
      const fl = []; for (let i = 0; i < 11; i++) fl.push([i * 2.399 - PI, .02 + (i * .618 % 1) * .5]); for (const [a, y] of fl) bodyOn(b, a, mid(y), .002, () => { for (let k = 0; k < 4; k++) b.ball(.016, '#fff6e0', [cos(k * PI / 2) * .017, sin(k * PI / 2) * .017, 0], [1, 1, .3], undefined, 5); b.ball(.011, '#ffd35c', [0, 0, .004], [1, 1, .5], undefined, 5); });
      // crocheted shawl over the shoulders, tied in front
      const c = '#fff6e6'; A.loft(b, [[mid(.58), A.D.rW * A.w * 1.08, A.D.rW * A.w * 1.04], [mid(.62), A.D.rW * A.w * 1.13, A.D.rW * A.w * 1.08], [mid(.86), A.D.rS * A.w * 1.22, A.D.rS * 1.25], [A.sh + .045, A.D.rS * .8, A.D.rS * .8]], c, { nu: 24, nv: 6 });
      for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; b.ball(.027, '#ffd9cf', [sin(a) * A.D.rW * A.w * 1.1, mid(.585), cos(a) * A.D.rW * A.w * 1.06], undefined, undefined, 6); }
      b.ball(.034, '#FF7F6B', [0, mid(.78), A.D.rW * 1.16], [1, 1, .6], undefined, 9); b.ball(.014, '#ffd35c', [0, mid(.78), A.D.rW * 1.16 + .02], undefined, undefined, 6);
    },
    top3(b, A) { const { shell, edge, lock, H, on, line } = A, h = A.s.hair;
      shell(b, edge([0, .66], [.35, .56], [.8, .3], [1.15, .0], [1.55, .05], [2.1, -.4], [3.14, -.6]), .06 * A.K, h);
      for (const x of [-1, 1]) { lock(b, [[x * .02, .8, .05], [x * .35, .62, .07], [x * .75, .36, .06], [x * 1.12, .02, .03]], .085); lock(b, [[x * .1, 1.15, .05], [x * .6, .85, .07], [x * 1.05, .45, .06], [x * 1.3, .1, .03]], .09); }
      const q = H(PI, 1.32, .09); b.ball(.155 * A.K, h, [q.x, q.y + .07, q.z], [1.1, .9, 1.05], undefined, 14); b.ring(.095 * A.K, .024, '#FF7F6B', [q.x, q.y + .0, q.z], [PI / 2, 0, 0]); b.ball(.032, '#ffd35c', [q.x + .1, q.y + .02, q.z + .07], undefined, undefined, 7);
      for (const x of [-1, 1]) { on(b, x * A.D.ea, A.D.ee - .02, .045, () => b.ring(.112, .0115, '#a5573f', [0, 0, 0], undefined, undefined, PI * 2, 18)); line(b, [[x * (A.D.ea + .3), A.D.ee, 0], [x * 1, A.D.ee + .04], [x * 1.35, A.D.ee + .04]], .011, '#a5573f', .03); const e = H(x * PI / 2, A.D.ne - .08, .035); b.ball(.026, '#fff6e0', [e.x, e.y, e.z + .02], undefined, undefined, 7); }
      line(b, [[-A.D.ea + .24, A.D.ee], [0, A.D.ee + .05], [A.D.ea - .24, A.D.ee]], .012, '#a5573f', .045);
    } },
  tonton: { skin: '#d6966a', hair: '#35232a', iris: '#6a4030', cloth: stripes('#fff6e0', '#ffc23d', 15, .01), top: '#ffc23d', low: '#4A90E2', pants: .55, sandal: '#FF7F6B', strap: '#fff6e0', sleeve: .7, w: .9, tall: .9, size: .82, gap: 1, eye: 1.1, pitch: 1.55, head: [1.02, 1.02, .05],
    wear(b, A) { const { strand, B, V, mid } = A; // school bag with a fish charm
      const c = '#6BCB77', z = -A.D.rW * A.w; b.box(.34, .34, .17, .07, c, [0, mid(.52), z - .09]); b.box(.28, .15, .07, .035, '#57b364', [0, mid(.34), z - .18]); b.ball(.02, '#ffd35c', [0, mid(.45), z - .22], undefined, undefined, 6);
      for (const x of [-1, 1]) strand(b, [V(x * .11, A.sh + .01, z * .6), V(x * A.D.rS * .78, A.sh + .03, .02), B(x * .7, mid(.72), .018), B(x * 1.05, mid(.4), .016), B(x * 1.7, mid(.25), .01)], .03, .018, '#57b364', { prof: () => 1, n: 10, k: 5, from: V(0, mid(.5), 0) });
      const k = A.D.legX; b.box(.05, .03, .02, .008, '#ffd9cf', [k, A.hip * .42, A.D.legR * .72]); },
    top3(b, A) { const { shell, edge, lock, on } = A;
      shell(b, edge([0, .5], [.5, .42], [.95, .22], [1.2, .0], [1.55, .05], [2.1, -.3], [3.14, -.55]), .06 * A.K, A.s.hair);
      for (const [a, e, d] of [[-.72, .2, -.1], [-.4, .24, .06], [-.08, .2, -.05], [.24, .26, .08], [.55, .2, .02], [.85, .12, .06]]) lock(b, [[a * .5, 1.1, .05], [a * .9, .66, .085], [a + d, e + .06, .05]], .085, undefined, .05);
      for (const [a, e, l] of [[.5, 1.25, .2], [-1.2, 1.2, .16], [2.6, 1.15, .18]]) lock(b, [[a + .5, e - .3, .03], [a, e, .1], [a - .5, e + .05, l + .05]], .055, undefined, .045);
      on(b, .78, A.D.me + .16, .012, () => b.box(.085, .032, .012, .006, '#ffe3cf', [0, 0, 0], [0, 0, .5]));
    } },
  teroy: { skin: '#b87546', hair: '#e9e2dc', browC: '#e9e2dc', brow: 1.7, iris: '#5a3a2c', top: '#2f9a98', low: '#5b7fb0', pants: .62, cuff: '#8fb0d8', sandal: '#8a5a3c', strap: '#5f3c2a', sleeve: .6, w: 1, tall: 1.05, age: 1, ageC: '#8a4f30', nose: 1.45, noseC: '#c27d50', head: [.98, 1.03, 0], eye: .84, pitch: .72, blushC: '#dd7a5c',
    wear(b, A) { const { patch, mid, strand, B, V, bodyOn } = A; patch(b, -.5, .5, A.hip - .01, A.sh - .012, '#fffaf0', .012, .1); // white undershirt in an open shirt
      for (const x of [-1, 1]) { strand(b, [B(x * .52, A.hip, .012), B(x * .52, mid(.45), .016), B(x * .6, mid(.8), .018), V(x * .07, A.sh + .035, .09)], .03, .018, '#268583', { prof: () => 1, n: 8, k: 5, from: V(0, mid(.5), 0) }); }
      A.wrap(b, .048, '#FF7F6B'); strand(b, [V(.1, A.sh + .01, A.D.rS * .9), B(.45, mid(.72), .035), B(.5, mid(.38), .04)], .055, .022, '#FF7F6B', { prof: () => 1, n: 7, from: V(0, mid(.5), 0) }); bodyOn(b, .5, mid(.44), .058, () => b.box(.1, .025, .02, .008, '#fff6e0')); },
    top3(b, A) { const { shell, edge, lock, H, V, cy, hh, R } = A, h = A.s.hair;
      shell(b, edge([0, .8], [.9, .5], [1.2, .05], [1.55, .05], [2.1, -.3], [3.14, -.45]), .04 * A.K, h);
      for (const x of [-1, 1]) { lock(b, [[x * 1.2, .25, .02], [x * 1.18, -.1, .035], [x * 1.05, -.42, .02]], .05); // thick mustache
        lock(b, [[x * .0, A.D.ne - .1, .03], [x * .16, A.D.ne - .12, .055], [x * .34, A.D.ne - .22, .03]], .05, h, .035, { prof: t => .75 + .45 * sin(PI * t) * (1 - t * .6) - t * t * .7 }); }
      // wide woven hat, low over the brows
      const c = '#f0cf8e', d = '#dcb56c', y = cy + R * hh[1] * .52, rr = R * hh[0]; A.loft(b, [[y - .05, rr * 1.62, rr * 1.6], [y - .025, rr * 1.66, rr * 1.64], [y + .06, rr * 1.18, rr * 1.16], [y + .12, rr * .99, rr * .97], [y + .28, rr * .74, rr * .72], [y + .38, rr * .34, rr * .34], [y + .41, .01, .01]], (a, v) => (Math.floor(v * 30) + Math.floor((a + 4) * 4)) % 2 ? c : d, { nu: 32, nv: 16, n: 2 });
      A.loft(b, [[y - .05, rr * 1.6, rr * 1.58], [y + .05, rr * .9, rr * .9]].map(r => r), d, { nu: 28, nv: 2, n: 2 });
      A.loft(b, [[y + .085, rr * 1.0, rr * .98], [y + .095, rr * 1.07, rr * 1.05], [y + .15, rr * .99, rr * .97], [y + .165, rr * .9, rr * .88]], '#4A90E2', { nu: 28, nv: 4, n: 2 });
    } },
  bebang: { skin: '#cf8f63', hair: '#5a2f2c', iris: '#7a4430', lash: 1, top: '#FF7F6B', dress: .6, flare: 1.12, w: 1.3, belly: .2, shoe: '#4A90E2', sleeve: .55, armW: 1.2, mouth: 1.2, pitch: 1.05, head: [1.05, .97, .06], armIn: .96, size: 1.03,
    wear(b, A) { const { patch, mid, strand, B, V, belt } = A, c = '#fff6e0'; dots(b, A, '#fff6e0', .024, [[1.7, .1], [2.2, .35], [2.7, .1], [-1.7, .1], [-2.2, .35], [-2.7, .1], [PI, .35], [1.55, .5], [-1.55, .5], [1.9, .66], [-1.9, .66]]);
      patch(b, -1.25, 1.25, A.hip * .72, mid(.46), c, .026, .2); belt(b, mid(.46), .03, '#6BCB77'); for (const x of [-1, 1]) { patch(b, x * .55 - .3, x * .55 + .3, mid(.0), mid(.3), '#6BCB77', .042, .35); } strand(b, [B(PI - .2, mid(.46), .04), B(PI - .5, mid(.5), .08), B(PI - .45, mid(.36), .05)], .04, .02, '#6BCB77', { from: V(0, mid(.46), 0) }); for (let i = 0; i < 9; i++) { const a = i / 8 * 2.2 - 1.1, p = B(a, A.hip * .74, .016); b.ball(.032, '#ffd9cf', [p.x, p.y, p.z], [1, 1, .7], undefined, 6); }
    },
    top3(b, A) { const { shell, edge, lock, H, V, strand } = A, h = A.s.hair;
      shell(b, edge([0, .62], [.6, .48], [1.05, .15], [1.5, .0], [2.1, -.4], [3.14, -.6]), .05 * A.K, h);
      // a big cloud of curls held by a yellow scarf
      for (let i = 0; i < 20; i++) { const a = i * 2.399, e = .98 - (i / 20) * .55, p = H(a, e + .25, .11); if (cos(a) > .4 && e < .8) continue; b.ball((.125 + (i % 3) * .015) * A.K, h, [p.x, p.y + .03, p.z], undefined, undefined, 9); } for (const x of [-.24, 0, .24]) { const p = H(x * 1.6, 1.12, .1); b.ball(.12 * A.K, h, [p.x, p.y + .02, p.z], undefined, undefined, 10); }
      for (const x of [-1, 1]) { for (const [a, e, r] of [[1.28, .02, .075], [1.34, -.25, .065], [1.5, .3, .09]]) { const p = H(x * a, e, .035); b.ball(r * A.K, h, [p.x, p.y, p.z], undefined, undefined, 8); } const e = H(x * 1.5, A.D.ne - .2, .05); b.ring(.045, .012, '#ffc94d', [e.x, e.y, e.z], [0, x * 1, 0], undefined, PI * 2, 12); }
      const pts = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * PI * 2 + PI; pts.push(H(a, .2 + .5 * (1 + cos(a)) / 2, .062)); } strand(b, pts, .075 * A.K, .03, '#ffc94d', { prof: () => 1, n: 26, k: 7 });
      const p = H(-.5, .66, .09); for (const [x, y] of [[-.1, .06], [.06, .1]]) strand(b, [p, p.clone().add(V(x * .6, y * .9, .02)), p.clone().add(V(x * 1.35, y * 1.3, .0))], .05 * A.K, .026, '#ffc94d', { prof: t => .5 + .8 * sin(PI * Math.min(1, t * .85 + .05)), from: V(0, 0, -.5) }); b.ball(.045, '#f0b52f', [p.x, p.y, p.z], undefined, undefined, 8);
    } },
};
PEOPLE.playerM.top = '#fffaf0';

// ---- everyone else
const C = { cream: '#fffaf0', coral: '#FF7F6B', blue: '#4A90E2', green: '#6BCB77', sun: '#ffc94d', teal: '#2f9a98', mint: '#8fd8c8', lav: '#b79be0', pink: '#f7a9b8', sand: '#F4E4C1', navy: '#3f5f94', wood: '#8a5a3c', sky: '#8fc1ee', rose: '#e8798f', plum: '#8a5fb0', leaf: '#4f9e5c' }, kid = { size: .82, tall: .9, w: .9, eye: 1.1, head: [1.02, 1.02, .05] }, old = { age: 1, eye: .84 };
const flannel = (a, b) => (u, y) => (Math.floor(y * 22) + Math.floor((u + 4) * 3)) % 2 ? a : b;
Object.assign(PEOPLE, {
  // family, friends and regulars
  ising: { ...old, skin: '#c48659', hair: '#b9aeb2', browC: '#8f8288', top: C.leaf, dress: .55, w: 1.04, belly: .1, sandal: C.wood, sleeve: .6, hat: [['base'], ['part', -1], ['kerchief', C.coral, '#ffe3b0'], ['rings', C.sun, 1]], on: [['dots', '#bfe6b8', .018, 14], ['waist', C.cream, C.coral], ['scarf', C.cream]] },
  gino: { ...kid, size: .9, skin: '#d39a70', hair: '#2f2028', top: '#ffffff', low: C.navy, pants: .55, sock: '#ffffff', shoe: '#4a3038', sleeve: .55, hat: [['base', 'short'], ['swept', -1], ['glasses', C.navy]], on: [['collar', '#ffffff'], ['lanyard', C.blue], ['pack', C.coral, '#d9604f']] },
  nita: { skin: '#eebd96', hair: '#8a4f38', lash: 1, top: C.pink, dress: .6, flare: 1.05, w: 1.08, shoe: C.plum, sleeve: .55, hat: [['base'], ['swept', 1], ['front', -.5], ['tail', -.2, .4, C.sun, .9], ['flower', '#ffffff', -1]], on: [['leaves', '#ffffff', C.rose], ['hem', C.rose, -1], ['sling', '#d9a860', '#c48f48']] },
  boyet: { skin: '#b87546', hair: '#2f2228', brow: 1.4, top: '#f6a94c', low: '#5a6f8f', pants: 1, shoe: C.wood, w: 1.14, belly: .15, sleeve: .55, nose: 1.25, hat: [['base', 'short', .035], ['stache', null, .8, .032], ['cap', '#4f6f96']], on: [['collar', C.cream], ['buttons', C.cream, 2, .7], ['towel', C.cream, C.sky]] },
  dindo: { skin: '#c4875b', hair: '#33232a', brow: 1.3, mouth: 1.35, top: C.green, low: C.sand, pants: .6, sandal: C.navy, w: 1.02, sleeve: .65, hat: [['base', 'high'], ['tight'], ['visor', C.sun], ['goatee']], on: [['leaves', C.sun, '#fff6e0'], ['collar', '#8fe09a']] },
  weng: { skin: '#f0c09a', hair: '#54332c', lash: 1, top: C.mint, low: C.mint, pants: 1, shoe: '#ffffff', w: .96, sleeve: .55, hat: [['base'], ['part', 1], ['bun', -.15, .16], ['clip', '#ffffff']], on: [['vee', '#ffffff'], ['scope'], ['badge', '#ffffff', C.coral]] },
  joy: { skin: '#e2a67c', hair: '#33232a', lash: 1, top: C.sky, low: C.cream, pants: 1, shoe: C.coral, w: .94, sleeve: 1, cuffC: '#ffffff', hat: [['base', 'long'], ['fringe', .26], ['front', -.9], ['fall', .3], ['clip']], on: [['collar', '#ffffff'], ['sling', C.coral, '#e8675a', -1]] },
  caloy: { ...old, skin: '#b87546', hair: '#8f858a', brow: 1.5, top: C.pink, low: '#5b7fb0', pants: 1, shoe: C.wood, w: 1.16, belly: .3, sleeve: .55, nose: 1.4, hat: [['base', 'short', .035], ['stache', null, 1.15], ['flat', '#8a6a52']], on: [['collar', '#ffffff'], ['buttons', '#ffffff', 2]] },
  luz: { skin: '#b87546', hair: '#33232a', lash: 1, top: '#a5cf6e', dress: .5, cloth: (a, y) => y < .3 ? Math.floor(y * 34) % 3 ? C.plum : C.sun : '#a5cf6e', w: 1, sandal: C.coral, sleeve: .9, hat: [['base'], ['part', 1], ['braid', 0, C.coral], ['cone'], ['rings', C.sun, 1]], on: [['hem', C.coral, .34, .025], ['scarf', C.coral]] },
  // the team
  bong: { skin: '#b87546', hair: '#2f2228', brow: 1.6, mouth: 1.25, top: '#ff9f5a', low: C.navy, pants: 1, boots: C.navy, w: 1.24, armW: 1.25, belly: .1, size: 1.04, sleeve: .45, hat: [['base', 'short', .035], ['peek'], ['cap', C.coral, 1]], on: [['apron', C.blue, '#7fb4ef', .62]] },
  tess: { skin: '#e2a67c', hair: '#3a2428', lash: 1, top: '#c3a5e2', low: C.blue, pants: .8, boots: C.coral, glove: C.sun, w: .96, sleeve: .6, hat: [['base'], ['swept', 1], ['bun', 1.1, .14], ['band', C.plum]], on: [['apron', C.blue, '#3b7cc8', .6], ['dots', '#ffffff', .014, 12]] },
  ador: { ...old, skin: '#b87a50', hair: '#cfc8c4', brow: 1.6, browC: '#b5adab', top: '#7fa9c9', low: '#6b5560', pants: 1, cuff: '#8a727e', shoe: C.wood, w: 1.02, armW: 1.15, sleeve: .5, nose: 1.3, hat: [['sides'], ['tuft'], ['goatee', '#cfc8c4'], ['stache', '#cfc8c4', .8, .034], ['pencil']], on: [['straps', C.coral, .62, .08, .028], ['collar', '#a5c8e2'], ['buttons', '#fff6e0', 3]] },
  cora: { ...old, skin: '#e9b591', hair: '#9d949c', lash: 1, top: '#7fb4ea', dress: .45, w: 1, shoe: C.navy, sleeve: 1, cuffC: '#ffffff', hat: [['base', 'long'], ['part', 1], ['front', -.55], ['glasses', C.coral, .8, .112], ['rings', '#fff6e0'], ['pencil', C.coral]], on: [['open', C.cream, '#5f9ad8', .4], ['pearls'], ['buttons', C.sun, 2, .45]] },
  paeng: { skin: '#c4875b', hair: '#33232a', top: '#8fd06f', low: C.coral, pants: .55, sock: '#ffffff', shoe: C.sun, w: .92, size: .96, eye: 1.05, sleeve: .5, gap: 1, hat: [['base', 'short'], ['peek'], ['freckles'], ['helmet', C.blue, '#ffffff']], on: [['hem', '#ffffff', .5, .03], ['sling', C.sun, '#f0b52f']] },
  mama: { skin: '#d6966a', hair: '#35232a', lash: 1, top: '#ffffff', low: '#5b8fd6', pants: 1, shoe: C.coral, w: 1.06, sleeve: .55, sleeveC: '#ffffff', hat: [['base'], ['part', -1], ['bun', .25, .15], ['kerchief', '#ffffff', C.sun]], on: [['apron', '#ffd970', null, .68], ['check', '#fff3c9']] },
  jun: { skin: '#c98a5f', hair: '#2f2228', top: '#ffffff', low: '#4a4f6a', pants: 1, shoe: '#4a3038', w: .94, tall: 1.05, sleeve: 1, cuffC: C.teal, hat: [['base', 'high'], ['quiff']], on: [['collar', '#ffffff'], ['bowtie', C.coral], ['waist', C.teal, '#268583']] },
  mika: { skin: '#e8b48e', hair: '#3b2a30', lash: 1, top: '#ffb84f', low: '#4a5f94', pants: 1, cuff: '#6b80b5', shoe: C.wood, w: .94, sleeve: 1, cuffC: '#ffffff', hat: [['base', 'up', .04], ['front', -.62], ['glasses', C.teal], ['hard', '#ffd23f']], on: [['open', '#ffffff', '#e89c34', .42], ['lanyard', C.teal]] },
  gil: { ...old, skin: '#dca47c', hair: '#a29aa2', brow: 1.4, top: '#f5e8cc', low: '#4a4048', pants: 1, shoe: '#33262b', w: 1.16, belly: .22, sleeve: 1, cuffC: '#e6d3a8', hat: [['base', 'high'], ['quiff'], ['stache', null, .7, .026], ['glasses', '#c9a04a', .85, .1]], on: [['patchy'], ['collar', '#fff6e0'], ['buttons', '#c9a04a', 4, .85]] },
  newb: { skin: '#d39a70', hair: '#33232a', lash: 1, top: '#c3a5e2', low: '#7a6a5b', pants: .8, shoe: '#4b9fd6', w: .92, size: .96, eye: 1.06, sleeve: .55, hat: [['base'], ['fringe', .28], ['buns'], ['freckles']], on: [['apron', C.cream, C.coral]] },
  kardo: { ...old, skin: '#a9683e', hair: '#3a2a2e', brow: 1.7, top: C.cream, cloth: stripes('#fffaf0', C.navy, 15), sleeveC: C.cream, low: '#5a4a52', pants: .7, cuff: '#786670', sandal: C.navy, w: 1.08, armW: 1.15, sleeve: .5, nose: 1.4, hat: [['base', 'short', .035], ['beard'], ['stache', null, 1.1], ['beanie', C.coral, '#d9604f']], on: [] },
  fish2: { skin: '#a9683e', hair: '#33232a', brow: 1.3, top: '#f7a14c', low: '#4A90E2', pants: .6, cuff: '#7fb4ef', sandal: C.wood, sleeve: 0, w: 1.04, armW: 1.15, hat: [['base', 'short'], ['spikes'], ['cloth']], on: [['towel', '#ffffff', C.coral, -1]] },
  // ---- shoppers
  n1: { skin: '#b87546', hair: '#2f2228', top: C.teal, low: C.teal, pants: .7, sock: '#ffffff', shoe: '#ffffff', sleeve: 0, w: 1.06, tall: 1.06, hat: [['base', 'high'], ['tight', .06]], on: [['hem', C.sun, .05], ['number', C.sun]] },
  n2: { skin: '#eab088', hair: '#7a3f34', lash: 1, top: '#ffd35c', low: '#d0704f', pants: .9, shoe: '#ffffff', w: .96, sleeve: .55, hat: [['base', 'short'], ['swept', -1], ['glasses', C.coral]], on: [['sling', C.green, C.leaf]] },
  n3: { ...old, skin: '#a9683e', hair: '#d8d2d6', top: C.cream, cloth: flannel('#d9604f', '#f0a590'), sleeveC: '#d9604f', low: '#6b5560', pants: .75, sandal: C.wood, w: .96, nose: 1.4, hat: [['sides'], ['stache', null, .9], ['straw', '#f0cf8e', C.leaf, 1.45]], on: [['collar', '#d9604f']] },
  n4: { ...kid, skin: '#dba077', hair: '#3a2428', lash: 1, top: C.pink, dress: .62, flare: 1.1, sock: '#ffffff', shoe: C.coral, sleeve: .6, hat: [['base'], ['fringe', .22], ['pigs', C.sun]], on: [['dots', '#ffffff', .022, 14], ['bowtie', C.coral]] },
  n5: { ...old, skin: '#e9b591', hair: '#eee8ea', browC: '#cfc4c8', top: '#8fcf9a', dress: .5, w: 1.08, belly: .15, sandal: C.plum, sleeve: .7, hat: [['base'], ['cloud', .1], ['rings', C.coral]], on: [['leaves', '#ffffff', C.sun], ['pearls', C.coral]] },
  n6: { ...kid, skin: '#c98a5f', hair: '#33232a', top: C.blue, cloth: stripes('#7fb4ef', C.blue, 13), low: C.cream, pants: .55, shoe: C.coral, sleeve: .6, gap: 1, hat: [['base', 'short', .035], ['peek'], ['cap', C.green]], on: [['pack', C.sun, '#f0b52f']] },
  n7: { skin: '#a0623c', hair: '#33232a', lash: 1, top: '#a877c9', dress: .55, flare: 1.08, w: 1.2, belly: .12, shoe: C.sun, sleeve: .5, mouth: 1.15, hat: [['base'], ['band', C.sun, 0], ['puff', .22], ['rings', C.sun, 1]], on: [['hem', C.sun, .42, .028], ['dots', '#d9b8ee', .02, 14]] },
  n8: { skin: '#e2a67c', hair: '#33232a', top: '#ff9a78', low: '#4a5f94', pants: 1, shoe: '#ffffff', w: .96, sleeve: 1, cuffC: '#e8806a', hat: [['base', 'short'], ['fringe', .22], ['phones', C.teal]], on: [['wrapper', '#e8806a'], ['pouch', '#e8806a']] },
  n9: { skin: '#c98a5f', hair: '#54332c', lash: 1, top: '#f0b04a', dress: .35, w: 1, shoe: C.wood, sleeve: 1, cuffC: '#d9963a', hat: [['veil', C.teal, '#8fd8c8']], on: [['hem', C.teal, -1, .026]] },
  n10: { ...old, skin: '#eebd96', hair: '#b5adab', top: '#ffffff', cloth: (a, y) => Math.abs(a) > .5 ? '#8a9a6a' : '#ffffff', low: '#59637a', pants: 1, shoe: C.wood, w: 1.06, belly: .15, sleeve: 1, cuffC: '#ffffff', hat: [['base', 'short', .035], ['glasses', '#4a3038'], ['flat', '#59637a']], on: [['collar', '#ffffff'], ['buttons', '#8a9a6a', 3, .7]] },
  n11: { skin: '#b87546', hair: '#33232a', lash: 1, top: C.coral, low: C.navy, pants: .8, shoe: '#ffffff', sock: '#ffffff', w: .92, tall: 1.04, sleeve: 0, hat: [['base'], ['tail', .7, .4, C.sun], ['visor', '#ffffff']], on: [['hem', '#ffffff', .45, .026]] },
  n12: { skin: '#e2a67c', hair: '#4a2f2a', brow: 1.3, top: '#a5cf6e', low: '#6b5560', pants: 1, shoe: '#4a3038', w: 1.1, sleeve: .55, hat: [['base', 'short'], ['swept', 1], ['goatee']], on: [['baby']] },
  n13: { skin: '#dba077', hair: '#5f3430', lash: 1, top: '#e8604f', dress: .5, flare: 1.06, w: .98, shoe: '#ffffff', sleeve: .6, hat: [['base'], ['part', 1], ['braid', 1, C.sun], ['flower', '#ffffff', -1]], on: [['collar', '#ffffff'], ['buttons', '#ffffff', 4, .8]] },
  n14: { ...old, skin: '#b87546', hair: '#cfc8c4', lash: 1, top: '#ffd9a0', dress: .5, w: 1.08, belly: .1, sandal: C.teal, sleeve: .7, hat: [['base'], ['part', 1], ['bun', -.1, .15], ['straw', '#fff1d0', C.coral, 1.4, .3]], on: [['dots', C.coral, .018, 18], ['sling', '#d9a860', '#c48f48', -1]] },
  w1: { skin: '#eebd96', hair: '#2f2028', lash: 1, top: C.cream, low: C.teal, pants: 1, shoe: '#4a3038', w: .94, sleeve: .55, hat: [['base', 'long'], ['fringe', .2], ['front', -.8]], on: [['collar', C.cream], ['lanyard', C.coral]] },
  w2: { skin: '#a9683e', hair: '#2f2228', brow: 1.3, top: '#8fb0d8', cloth: (a, y) => Math.abs(a) < .5 ? '#8fb0d8' : y > .3 && y < .35 ? '#fff3a8' : '#ff9a3d', low: '#5a6f8f', pants: 1, shoe: C.wood, w: 1.12, sleeve: .55, hat: [['base', 'short', .035], ['stache', null, .8, .034], ['hard', '#ffffff', C.blue]], on: [['collar', '#8fb0d8']] },
  w3: { skin: '#f3c9a6', hair: '#c98a4a', iris: '#4b8a8c', lash: 1, top: C.blue, low: C.cream, pants: .55, sandal: C.sun, w: .96, sleeve: .6, hat: [['base'], ['part', -1], ['front', -.5], ['fall', .2], ['straw', '#f6dfae', C.blue, 1.4, .3]], on: [['leaves', '#ffffff', C.sun], ['camera']] },
});
const P = PEOPLE;
// The same people as the years pass
Object.assign(PEOPLE, {
  ton2: { ...P.tonton, size: .92, tall: .96, gap: 0, cloth: stripes('#fff6e0', '#7cc6b8', 15, .01), top: '#7cc6b8' },
  ton3: { ...P.tonton, size: 1.02, tall: 1.06, w: .98, gap: 0, eye: 1, head: [1, 1, 0], cloth: undefined, top: '#4b86c9', low: '#4a4f6a', pants: 1, sandal: 0, shoe: '#ffffff', wear: undefined, on: [['collar', '#ffffff'], ['buttons', '#ffffff', 2], ['lanyard', C.sun]], hat: [['glasses', '#33262b']] },
  weng2: { ...P.weng, top: '#ffe08a', low: C.navy, boots: C.leaf, pants: .8, on: [['apron', C.green, C.leaf]], hat: [['base'], ['part', 1], ['bun', -.15, .16], ['straw', '#f0cf8e', C.coral, 1.4]] },
});
for (const k of ['player', 'playerM']) { const m = k === 'playerM' ? 'M' : '', p = P[k], plain = { wear: undefined, cloth: undefined, boots: 0, pants: 1 };
  PEOPLE['me5' + m] = { ...p, cloth: stripes('#8fd0c8', '#d9f2ec', 18), sleeveC: '#8fd0c8' };
  PEOPLE['me7' + m] = { ...p, ...plain, top: C.teal, sleeveC: C.teal, low: C.cream, shoe: C.wood, on: [['collar', '#ffffff'], ['buttons', C.sun, 3], ['lanyard', C.coral]] };
  PEOPLE['me8' + m] = { ...p, ...plain, top: '#fff1d6', sleeveC: undefined, sleeve: 1, cuffC: C.coral, low: C.teal, shoe: C.wood, on: [['open', '#ffffff', '#f0d9ac', .4], ['scarf', C.coral]] };
}
