// New people for Suki. One set of characters, drawn in one of three styles (STY). Every part is made from smooth surfaces that follow the head or the body, so hair, hats and aprons always fit.
import * as T from '../core/three.js';
import { HAIR, WEAR } from './wardrobe.js';
const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, V = (x, y, z) => new T.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const STY = {
  // soft round toys: very big head, tiny body, shiny eyes
  bilog: { R: .46, h: [1.05, .96, 1], n: 2.1, cheek: .06, cy: .39, nk: .53, hip: .17, sh: .53, rH: .27, rW: .265, rS: .15, bn: 2.1, legR: .085, legX: .125, foot: [.1, .075, .14], armR: .068, armX: .2, armL: .2, hand: .08, eye: 'shine', ea: .4, ee: -.1, me: -.43, nose: .03, ne: -.24, lock: 1 },
  // picture book: taller, with real legs and necks, colored eyes, brows
  kuwento: { R: .375, h: [1.03, 1, .98], n: 2, cheek: .03, cy: .33, nk: .91, hip: .46, sh: .88, rH: .205, rW: .185, rS: .15, bn: 2.1, legR: .072, legX: .095, foot: [.085, .065, .145], armR: .055, armX: .185, armL: .34, hand: .066, eye: 'iris', ea: .4, ee: -.06, me: -.47, nose: .034, ne: -.25, lock: .86 },
  // wooden and clay toys: blocky head, big hands and shoes, bead eyes
  laruan: { R: .415, h: [1.1, .92, .98], n: 3, cheek: .02, cy: .37, nk: .6, hip: .21, sh: .6, rH: .27, rW: .26, rS: .215, bn: 3.2, legR: .1, legX: .135, foot: [.125, .095, .175], armR: .08, armX: .265, armL: .2, hand: .105, eye: 'bead', ea: .46, ee: -.07, me: -.42, nose: .06, ne: -.2, lock: 1.12 },
};
// ---- surfaces
const C = {}, col = h => C[h] ||= new T.Color(h);
function surf(b, P, nu, nv, c, [u0, u1, v0, v1], keep) {
  const pos = [], nor = [], cl = [], e = 1e-3, du = (u1 - u0) / nu, dv = (v1 - v0) / nv, grid = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = u0 + du * i, v = v0 + dv * j, p = P(u, v), v2 = clamp(v, v0 + e, v1 - e), a = P(u + e, v2).sub(P(u - e, v2)), q = P(u, v2 + e).sub(P(u, v2 - e)); grid.push([p, a.cross(q).normalize()]); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const u = u0 + du * (i + .5), v = v0 + dv * (j + .5); if (keep && !keep(u, v, du, dv)) continue; const k = j * (nu + 1) + i, q = [grid[k], grid[k + 1], grid[k + nu + 2], grid[k + nu + 1]], cc = col(typeof c === 'function' ? c(u, v) : c);
    for (const t of u > 0 ? [0, 1, 3, 1, 2, 3] : [0, 1, 2, 0, 2, 3]) { const [p, n] = q[t]; pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); cl.push(cc.r, cc.g, cc.b); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); b.add(g, null);
}
// A smooth line through [x, value, value...] rows
const curve = raw => { const m = Math.max(...raw.map(r => r.length)), pts = raw.map(r => [...r, ...Array(m - r.length).fill(0)]); return x => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const a = pts[i], c = pts[i + 1], z = pts[i - 1] || a, d = pts[i + 2] || c, h = c[0] - a[0], t = clamp((x - a[0]) / h), t2 = t * t, t3 = t2 * t; return a.slice(1).map((v, k) => { k++; const m0 = (c[k] - z[k]) / ((c[0] - z[0]) || 1) * h, m1 = (d[k] - a[k]) / ((d[0] - a[0]) || 1) * h; return (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * m1; }); }; };
// ---- a person
export function maker(s, style, far) {
  const D = STY[style], q = far > 1 ? .42 : far ? .5 : .8, N = v => Math.max(far > 1 ? 5 : 6, Math.round(v * q)), w = s.w || 1, tall = s.tall || 1, K = D.lock, R = D.R, hh = [D.h[0] * (s.head?.[0] || 1), D.h[1] * (s.head?.[1] || 1), D.h[2]], chk = D.cheek + (s.head?.[2] || 0);
  const nk = D.nk * tall, sh = D.sh * tall, hip = D.hip * tall, cy = D.cy, dark = '#33202a';
  // a point on the head: az 0 is the face, el 0 the middle
  const H = (az, el, off = 0) => { const d = V(sin(az) * cos(el), sin(el), cos(az) * cos(el)), r = Math.pow(Math.pow(abs(d.x / hh[0]), D.n) + Math.pow(abs(d.y / hh[1]), D.n) + Math.pow(abs(d.z / hh[2]), D.n), -1 / D.n) * R, k = 1 + chk * Math.exp(-(((el + .42) / .4) ** 2)); return V(d.x * r * k + d.x * off, cy + d.y * r + d.y * off, d.z * r * (1 + (k - 1) * .5) + d.z * off); };
  const HC = V(0, cy, 0);
  const frame = (az, el, off) => { const p = H(az, el, off), a = H(az + .01, el).sub(H(az - .01, el)).normalize(), n = a.clone().cross(H(az, el + .01).sub(H(az, el - .01))).normalize(), up = n.clone().cross(a); return [p, new T.Euler().setFromRotationMatrix(new T.Matrix4().makeBasis(a, up, n))]; };
  const on = (b, az, el, off, fn, roll = 0) => { const [p, e] = frame(az, el, off); b.at([p.x, p.y, p.z], [e.x, e.y, e.z], null, () => roll ? b.at([0, 0, 0], [0, 0, roll], null, fn) : fn()); };
  // a soft tapered strand through points. prof: how wide it is along the way
  const strand = (b, pts, wd, th, c, { prof = t => Math.sqrt(clamp(sin(PI * (.12 + t * .88)))), from = HC, n = 9, k = 7 } = {}) => { const cv = new T.CatmullRomCurve3(pts), P = (u, v) => { const t = clamp(v), p = cv.getPoint(t), g = cv.getTangent(t), o = p.clone().sub(from); o.addScaledVector(g, -o.dot(g)).normalize(); const S = o.clone().cross(g), f = Math.max(.02, prof(t)); return p.addScaledVector(S, cos(u) * wd * f).addScaledVector(o, sin(u) * th * f); }; surf(b, P, Math.max(far > 1 ? 4 : 5, Math.round(k * (far > 1 ? .5 : far ? .75 : 1))), N(n), c, [0, PI * 2, 0, 1]); };
  const lock = (b, l, wd, c = s.hair, th = .05, o) => strand(b, l.map(([a, e, f = .02]) => H(a, e, f)), wd * K, th * K, c, o); // a strand lying on the head
  const line = (b, l, r, c, off = .004) => strand(b, l.map(([a, e]) => H(a, e, off)), r, r * .8, c, { prof: t => .55 + .45 * sin(PI * t), n: 6, k: 5 });
  const shell = (b, edge, t, c, soft = .2, o = {}) => { const off = (az, el) => { const d = (el - edge(az)) / soft; return d > 0 ? t * Math.sqrt(clamp(1 - (1 - clamp(d)) ** 2)) + (o.bump?.(az, el) || 0) * clamp(d) : Math.max(-.05, t * d * 2.2); }; surf(b, (a, e) => H(a, e, off(a, e)), N(o.nu || 36), N(o.nv || 18), c, [-PI, PI, o.lo || -1.35, PI / 2 - .004], (a, e, du, dv) => e + dv > edge(a) - soft * .5); };
  // hair on part of the head: d is above 0 inside the part
  const region = (b, d, t, c, [e0, e1], soft = .16, nu = 40, nv = 14) => surf(b, (a, e) => { const k = d(a, e) / soft; return H(a, e, k > 0 ? t * Math.sqrt(clamp(1 - (1 - clamp(k)) ** 2)) : Math.max(-.03, t * k * 2)); }, N(nu), N(nv), c, [-PI, PI, e0, e1], (a, e, du, dv) => d(a, e) > -soft * 1.3);
  const edge = (...r) => { const f = curve(r.map(([a, e]) => [a, e])); return az => f(abs(Math.atan2(sin(az), cos(az))))[0]; };
  // ---- body
  const pw = (v, n) => Math.sign(v) * Math.pow(abs(v), 2 / n), ring = (a, rx, rz, n) => [pw(sin(a), n) * rx, pw(cos(a), n) * rz];
  const loft = (b, rows, c, { n = D.bn, nu = 20, nv = 10, x = 0, z = 0 } = {}) => { const f = curve(rows); surf(b, (a, y) => { const [rx, rz, dz = 0] = f(y), [px, pz] = ring(a, Math.max(.001, rx), Math.max(.001, rz), n); return V(x + px, y, z + pz + dz); }, N(nu), N(nv), c, [-PI, PI, rows[0][0], rows.at(-1)[0]]); return f; };
  const be = s.belly || 0, rows = s.dress ? [[hip * s.dress, D.rH * w * 1.12 * (s.flare || 1), D.rH * w * 1.06 * (s.flare || 1)], [hip * s.dress + .03, D.rH * w * 1.16 * (s.flare || 1), D.rH * w * 1.1 * (s.flare || 1)], [mix(hip, sh, .42), D.rW * w * (1 + be * .5), D.rW * w * (1 + be), be * .1], [mix(hip, sh, .78), mix(D.rW, D.rS, .5) * w, mix(D.rW, D.rS, .45) * w], [sh, D.rS * w * .9, D.rS * .85], [sh + .035, .09, .09]]
    : [[hip - .02, D.rH * w * .96, D.rH * w * .9], [hip + .02, D.rH * w, D.rH * w * .95], [mix(hip, sh, .4), D.rW * w * (1 + be * .5), D.rW * w * (1 + be) * .96, be * .1], [mix(hip, sh, .76), mix(D.rW, D.rS, .45) * w, mix(D.rW, D.rS, .45) * w * .96], [sh, D.rS * w * .92, D.rS * .85], [sh + .035, .09, .09]];
  const bf = curve(rows), B = (a, y, off = 0) => { const [rx, rz, dz = 0] = bf(y), [x, z] = ring(a, rx + off, rz + off, D.bn); return V(x, y, z + dz); }, mid = k => mix(hip, sh, k);
  const patch = (b, a0, a1, y0, y1, c, t = .022, round = .12) => { const P = (u, v) => { const e = Math.min((u - a0) / (a1 - a0), (a1 - u) / (a1 - a0), .5) * 2 * .9, f = Math.min((v - y0) / (y1 - y0), (y1 - v) / (y1 - y0), .5) * 2, k = Math.min(1, Math.min(e, f) / round); return B(u, v, mix(-.012, t, Math.sqrt(clamp(k * (2 - k))))); }; surf(b, P, N(14), N(10), c, [a0, a1, y0, y1]); };
  const belt = (b, y, r, c, tilt = 0) => { const pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * PI * 2, p = B(a, y + cos(a) * tilt, r * .35); pts.push(p); } strand(b, pts, r, r, c, { prof: () => 1, n: 20, k: 6, from: V(0, y, 0) }); };
  const wrap = (b, r, c, y = sh + .01, tilt = -.02) => { const pts = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI * 2; pts.push(V(sin(a) * (D.rS * .92 + r * .1), y + cos(a) * tilt, cos(a) * (D.rS * .9 + r * .1))); } strand(b, pts, r * .9, r, c, { prof: () => 1, n: 18, k: 7, from: V(0, y, 0) }); };
  const bodyOn = (b, a, y, off, fn) => { const p = B(a, y, off), x = B(a + .01, y).sub(B(a - .01, y)).normalize(), u = B(a, y + .01).sub(B(a, y - .01)).normalize(), n = x.clone().cross(u).normalize(), e = new T.Euler().setFromRotationMatrix(new T.Matrix4().makeBasis(x, n.clone().cross(x), n)); b.at([p.x, p.y, p.z], [e.x, e.y, e.z], null, fn); };
  const A = { s, D, H, HC, on, strand, lock, line, shell, region, edge, loft, patch, belt, wrap, B, bodyOn, mid, sh, hip, nk, cy, w, R, K, N, V, far, style, dark, hh };
  function torso(b) {
    const [fw, fhh, fl] = D.foot, hem = s.dress ? hip * s.dress : hip, L = D.legX * Math.min(1.12, w);
    for (const x of [-1, 1]) {
      const lx = x * L, sk = s.skin, long = s.pants || 0; // pants: 0 none, .5 short, 1 long
      if (s.boots) { loft(b, [[0, fw * .9, fl * .9, .03], [.025, fw, fl, .03], [fhh * 1.2, fw * .92, fl * .8, .02], [fhh * 1.9, D.legR * 1.2, D.legR * 1.25], [Math.max(hem * .72, fhh * 2.3), D.legR * 1.34, D.legR * 1.34], [Math.max(hem * .72, fhh * 2.3) + .02, D.legR * .9, D.legR * .9]], s.boots, { x: lx, n: 2.2, nu: 12, nv: 9 }); loft(b, [[-.001, fw * 1.05, fl * 1.05, .03], [.03, fw * 1.08, fl * 1.07, .03], [.036, fw * .9, fl * .9, .03]], '#fff6e0', { x: lx, nu: 12, nv: 3 }); }
      else if (s.sandal) { loft(b, [[0, fw, fl, .035], [.028, fw * 1.02, fl * 1.02, .035], [.034, fw * .9, fl * .9, .035]], s.sandal, { x: lx, nu: 12, nv: 3 }); loft(b, [[.03, fw * .72, fl * .74, .035], [.06, fw * .78, fl * .78, .03], [fhh * 1.5, fw * .5, fl * .45], [fhh * 1.7, .01, .01]], sk, { x: lx, nu: 12, nv: 5 }); for (const k of [-1, 1]) strand(b, [V(lx, .075, .035 + fl * .62), V(lx + k * fw * .5, .1, .035 + fl * .2), V(lx + k * fw * .8, .04, .02)], .017, .014, s.strap || s.sandal, { from: V(lx, 0, 0), prof: () => 1, n: 5, k: 5 }); }
      else { loft(b, [[0, fw * .92, fl * .92, .035], [.03, fw, fl, .035], [fhh * 1.1, fw * .9, fl * .8, .025], [fhh * 1.75, .01, .01]], (a, y) => y < .03 ? '#fff6e0' : s.shoe, { x: lx, nu: 12, nv: 6 }); }
      loft(b, [[s.boots ? Math.max(hem * .72, fhh * 2.3) : .05, D.legR * .74, D.legR * .74], [hem + .05, D.legR * .9, D.legR * .9]], s.sock || sk, { x: lx, nu: 9, nv: 2 });
      if (long) { const y = long > .9 ? .075 : mix(hip, .07, long); loft(b, [[y, D.legR * 1.14, D.legR * 1.14], [y + .02, D.legR * 1.24, D.legR * 1.24], [hip + .03, D.legR * 1.22, D.legR * 1.22]], s.low, { x: lx, nu: 11, nv: 4 }); if (s.cuff) loft(b, [[y - .012, D.legR * 1.2, D.legR * 1.2], [y, D.legR * 1.38, D.legR * 1.38], [y + .035, D.legR * 1.38, D.legR * 1.38], [y + .047, D.legR * 1.15, D.legR * 1.15]], s.cuff, { x: lx, nu: 11, nv: 4 }); }
    }
    if (!s.dress) loft(b, [[hip - .07, .03, .03], [hip - .055, D.rH * w * .7, D.rH * w * .62], [hip - .01, D.rH * w * .93, D.rH * w * .87], [hip + .04, D.rH * w * .9, D.rH * w * .84]], s.low, { nv: 5 });
    else loft(b, [[hem - .004, .02, .02], [hem + .012, D.rH * w * 1.1 * (s.flare || 1), D.rH * w * 1.04 * (s.flare || 1)]], s.top, { nv: 2 });
    loft(b, rows, s.cloth || s.top, { nu: s.cloth ? 24 : 20, nv: s.cloth ? 16 : 12 });
    loft(b, [[sh - .02, .075, .075], [nk + .06, .07, .07]], s.skin, { nu: 8, nv: 2 });
    s.wear?.(b, A); for (const [k, ...a] of s.on || []) WEAR[k](b, A, ...a);
  }
  function head(b) {
    surf(b, (a, e) => H(a, e), N(30), N(20), s.skin, [-PI, PI, -PI / 2 + .004, PI / 2 - .004]);
    for (const x of [-1, 1]) { const p = H(x * PI / 2, D.ne + .12, .018); b.ball(R * .17, s.skin, [p.x, p.y, p.z], [.55, 1, .8], undefined, 10); b.ball(R * .09, s.blush || '#e58f7c', [p.x + x * R * .06, p.y, p.z + .02], [.5, 1, .8], undefined, 7); }
    const nz = D.nose * (s.nose || 1); on(b, 0, D.ne, nz * .25, () => b.ball(nz, s.noseC || s.skin, [0, 0, 0], [1.25, .95, .9], undefined, 10));
    s.top3?.(b, A); for (const [k, ...a] of s.hat || []) HAIR[k](b, A, ...a);
  }
  const brow = (b, x, lift = 0, tilt = 0) => { const e = D.ee + (D.eye === 'bead' ? .3 : .34) + lift + (s.browUp || 0), a = D.ea, t = (s.brow || 1) * (D.eye === 'iris' ? .018 : .015); line(b, [[x * (a - .15), e + .012 - tilt], [x * a, e + .035], [x * (a + .18), e - .05 + tilt]], t, s.browC || s.hair, .008); };
  function eyes(b, kind) {
    const a = D.ea, e = D.ee, z = s.eye || 1;
    for (const x of [-1, 1]) {
      const shut = kind === 'happy' || kind === 'wink' && x < 0, low = kind === 'shy' ? -.05 : 0, big = kind === 'wow' ? 1.14 : kind === 'sad' ? .95 : 1;
      if (shut) line(b, [[x * a - .14, e - .07], [x * a - .07, e + .03], [x * a, e + .06], [x * a + .07, e + .03], [x * a + .14, e - .07]], .018, dark, .008);
      else on(b, x * a, e + low, .004, () => {
        if (D.eye === 'shine') { b.ball(.076 * z, dark, [0, 0, 0], [.92 * big, 1.25 * big, .28], undefined, 14); b.ball(.046 * z, s.iris || '#8a5136', [0, -.034 * z, .009], [1, .8, .28], undefined, 10); b.ball(.025 * z, '#fff', [.02, .038 * z, .019], [1, 1.1, .3], undefined, 8); b.ball(.012 * z, '#fff', [-.024, -.03 * z, .019], [1, 1, .3], undefined, 6); }
        if (D.eye === 'iris') { b.ball(.074 * z, '#fffdf9', [0, 0, 0], [.92 * big, 1.14 * big, .22], undefined, 14); b.ball(.055 * z, s.iris || '#8a5136', [-x * .006, -.004, .008], [.92, 1.14, .24], undefined, 12); b.ball(.036 * z, dark, [-x * .006, -.002, .0125], [.92, 1.1, .26], undefined, 10); b.ball(.017 * z, '#fff', [.016, .026 * z, .018], [1, 1, .3], undefined, 7); }
        if (D.eye === 'bead') { b.ball(.05 * z, dark, [0, 0, .004], [1 * big, 1.22 * big, .5], undefined, 12); b.ball(.015 * z, '#fff', [.014, .024 * z, .026], [1, 1, .4], undefined, 7); }
      });
      if (!shut && D.eye !== 'bead') { const r = .19 * z, t = D.eye === 'iris' ? .0135 : .011; line(b, [[x * (a - .17), e + .07 + low], [x * a, e + r + low + .03], [x * (a + .2), e + .08 + low]], t, dark, .012); }
      if (s.lash && !shut) for (const k of [0, 1]) { const h = D.eye === 'bead' ? .05 : .1; line(b, [[x * (a + .13 - k * .035), e + h - k * -.05], [x * (a + .25 - k * .05), e + h + .06 + k * .07]], .011, dark, .012); }
      brow(b, x, kind === 'wow' ? .07 : kind === 'happy' ? .03 : 0, kind === 'sad' || kind === 'shy' ? -.05 : 0);
      on(b, x * (a + (D.eye === 'bead' ? .2 : .25)), D.me + (D.eye === 'bead' ? .07 : .11), .0, () => b.ball(.062, s.blushC || '#ff9686', [0, 0, 0], [1.15, D.eye === 'bead' ? 1.1 : .72, .14], undefined, 12));
      if (s.age) line(b, [[x * (a + .27), e - .02], [x * (a + .36), e + .03]], .008, s.ageC || '#a8674c', .003);
    }
  }
  function mouth(b, kind) {
    const e = D.me, c = '#8f3b48', W = s.mouth || 1, arc = (d, r = .014) => line(b, [[-.15 * W, e + d * .5], [-.08 * W, e - d * .3], [0, e - d * .55], [.08 * W, e - d * .3], [.15 * W, e + d * .5]], r, c, .006);
    if (kind === 'smile') arc(.1); if (kind === 'frown') arc(-.07); if (kind === 'flat') arc(.01, .012);
    if (kind === 'oh') on(b, 0, e, 0, () => b.ball(.032, c, [0, 0, 0], [1, 1.15, .3], undefined, 9));
    if (kind === 'open' || kind === 'grin') { const g = kind === 'grin'; on(b, 0, e, 0, () => { b.ball(.07 * W, c, [0, 0, 0], [1.25, g ? .78 : .95, .2], undefined, 14); b.ball(.042 * W, '#ff8d8d', [0, -.03, .008], [1.15, .55, .2], undefined, 9); b.ball(.055 * W, '#fffaf4', [0, .034, .008], [1.3, .36, .18], undefined, 10); if (s.gap) b.ball(.013, c, [.012, .03, .018], [1, 1.6, .5], undefined, 6); }); }
  }
  // the right arm: drawn from the shoulder down
  function arm(b) {
    const L = D.armL * tall, r = D.armR * (s.armW || 1), sl = s.sleeve ?? .5, O = { nu: 10, n: 2 };
    loft(b, [[-L, r * .85, r * .85], [-L * .5, r * .9, r * .9], [-.01, r * .95, r * .95], [r * .8, .01, .01]], sl === 1 ? s.top : s.skin, { ...O, nv: 7 });
    if (sl && sl < 1) loft(b, [[-L * sl - .012, r * 1.05, r * 1.05], [-L * sl, r * 1.32, r * 1.32], [-L * sl * .4, r * 1.3, r * 1.3], [.012, r * 1.12, r * 1.12], [r, .01, .01]], s.sleeveC || s.top, { ...O, nv: 7 });
    if (sl === 1) loft(b, [[-L * .96 - .012, r * .9, r * .9], [-L * .96, r * 1.08, r * 1.08], [-L * .84, r * 1.08, r * 1.08], [-L * .82, r * .9, r * .9]], s.cuffC || '#fff6e0', { ...O, nv: 4 });
    b.ball(D.hand, s.glove || s.skin, [0, -L - D.hand * .55, .005], [.92, 1.02, .95], undefined, 12); b.ball(D.hand * .42, s.glove || s.skin, [-D.hand * .35, -L - D.hand * .35, D.hand * .8], [.9, 1.2, .9], [.4, 0, 0], 8);
  }
  return { torso, head, eyes, mouth, arm, D, nk, sh, armAt: [D.armX * Math.pow(w, .8) * (s.armIn || 1), sh - D.armR * .7, 0], tilt: style === 'kuwento' ? .2 : .42, A };
}
