// Bag: many small shapes baked into one coloured mesh, so a whole stall or person is a single draw call.
import * as T from './three.js';
import { S } from './state.js';
const PI = Math.PI;

export function roundBox(w, h, d, r, k = 3) {
  const g = new T.BoxGeometry(1, 1, 1, k, k, k), a = g.attributes.position, n = g.attributes.normal, half = .5 / k;
  r = Math.min(r, w / 2, h / 2, d / 2);
  const inner = [w / 2 - r, h / 2 - r, d / 2 - r], pull = v => Math.sign(v) * Math.max(0, Math.abs(v) - half);
  for (let i = 0; i < a.count; i++) {
    const v = [a.getX(i), a.getY(i), a.getZ(i)], m = v.map(pull), len = Math.hypot(...m) || 1;
    a.setXYZ(i, ...v.map((q, j) => inner[j] * Math.sign(q) * (Math.abs(q) < half * .5 ? 0 : 1) + m[j] / len * r));
    n.setXYZ(i, ...m.map(q => q / len));
  }
  return g;
}

export class Bag {
  constructor() { this.P = []; this.N = []; this.C = []; this.stack = [new T.Matrix4()]; }
  // far: for things that are only seen from a distance. Fewer corners, much lighter
  // Everything added inside fn is moved by this transform
  at(p, r, s, fn) {
    const m = new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...(r || [0, 0, 0]))), new T.Vector3(...(s || [1, 1, 1])));
    this.stack.push(this.stack.at(-1).clone().multiply(m)); fn(this); this.stack.pop(); return this;
  }
  // col null = use the geometry's own vertex colours
  add(g, col, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
    g = g.index ? g.toNonIndexed() : g;
    const m = new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...s)).premultiply(this.stack.at(-1));
    const flip = m.determinant() < 0; g.applyMatrix4(m);
    const a = g.attributes.position.array, n = g.attributes.normal.array, own = !col && g.attributes.color.array, c = col && new T.Color(col);
    for (let t = 0; t < a.length / 9; t++) for (const v of flip ? [0, 2, 1] : [0, 1, 2]) {
      const i = (t * 3 + v) * 3;
      this.P.push(a[i], a[i + 1], a[i + 2]); this.N.push(n[i], n[i + 1], n[i + 2]);
      own ? this.C.push(own[i], own[i + 1], own[i + 2]) : this.C.push(c.r, c.g, c.b);
    }
    g.dispose(); return this;
  }
  few(q, low = 5) { return this.far > 1 ? Math.max(low, Math.round(q * .5)) : q; } // corners left when someone stands far away
  ball(r, col, p, s, ro, q = 12) { if (this.far) q = this.far > 1 ? Math.max(5, Math.round(q * .5)) : Math.max(6, q - 4); return this.add(new T.SphereGeometry(r, q, Math.max(5, Math.round(q * .65))), col, p, ro, s); }
  dome(r, th, col, p, ro, s, q = 18) { return this.add(new T.SphereGeometry(r, this.few(q, 8), this.few(8, 4), 0, PI * 2, 0, th), col, p, ro, s); }
  tube(a, b, h, col, p, ro, s, q = 14) { return this.add(new T.CylinderGeometry(a, b, h, this.few(q, 6)), col, p, ro, s); }
  cone(r, h, q, col, p, ro, s) { return this.add(new T.ConeGeometry(r, h, q), col, p, ro, s); }
  pill(r, l, col, p, ro, s) { return this.add(new T.CapsuleGeometry(r, l, this.few(3, 2), this.few(8, 5)), col, p, ro, s); }
  ring(R, r, col, p, ro, s, arc = PI * 2, q = 18) { return this.add(new T.TorusGeometry(R, r, this.few(6, 4), this.few(q, 6), arc), col, p, ro, s); }
  box(w, h, d, r, col, p, ro) { return this.add(roundBox(w, h, d, r, this.far ? 2 : 3), col, p, ro); }
  lathe(pts, col, p, ro, s, q = 16) { return this.add(new T.LatheGeometry(pts.map(v => new T.Vector2(...v)), this.few(q, 8)), col, p, ro, s); }
  pipe(pts, r, col, q = 10) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v => new T.Vector3(...v))), q, r, 6), col); }
  shape(pts, d, col, p, ro, s, curved) {
    const sh = new T.Shape();
    if (curved) { sh.moveTo(...pts[0]); sh.splineThru(pts.slice(1).concat([pts[0]]).map(v => new T.Vector2(...v))); } else pts.forEach((v, i) => sh[i ? 'lineTo' : 'moveTo'](...v));
    return this.add(new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 4 }), col, p, ro, s);
  }
  star(r, d, col, p, ro, n = 5, deep = .5) {
    const pts = []; for (let i = 0; i < n * 2; i++) { const a = PI / 2 + i * PI / n, q = i % 2 ? r * deep : r; pts.push([Math.cos(a) * q, Math.sin(a) * q]); }
    return this.shape(pts, d, col, p, ro);
  }
  geo() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.C, 3));
    this.P = this.N = this.C = null; return g;
  }
}

// Shared materials. Lambert is light on cheap phone chips.
export const clay = new T.MeshLambertMaterial({ vertexColors: true });
export const wet = new T.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: '#7f93a0' });
export const glow = new T.MeshBasicMaterial({ vertexColors: true });
export function bake(fn, mat = clay, cast = true, recv = true) {
  const b = new Bag(); fn(b); const m = new T.Mesh(b.geo(), mat); m.castShadow = cast; m.receiveShadow = recv; return m;
}
export const FONT = "'Baloo 2','Arial Rounded MT Bold',system-ui,sans-serif";
export function paint(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
// Painted words. They are written in Taglish in the code, and in English mode every board shows the English word instead. No Tagalog may be left in English.
const SIGNS = { 'PALENGKE NG STA. MARILAG': 'SANTA MARILAG MARKET', 'BALITANG PALENGKE': 'MARKET NEWS', 'ALING NENA': 'AUNTIE NENA', 'ALING NENA 2': 'AUNTIE NENA 2', 'ALING NEMA': 'AUNTIE NEMA', 'SARIWANG ISDA': 'FRESH FISH', 'KAY BEBANG': 'BEBANG’S', 'KUSINA SA DAGAT': 'SEASIDE KITCHEN', IHAWAN: 'BEACH GRILL HOUSE',
  ISDA: 'FISH', ISDAAN: 'FISH', GULAY: 'VEGETABLES', GULAYAN: 'VEGETABLES', REKADO: 'SPICES', PRUTAS: 'FRUIT', PRUTASAN: 'FRUIT', KARINDERYA: 'FOOD CORNER', KAHERA: 'CASHIER', KAHA: 'CASHIER', BODEGA: 'STOCK ROOM', BAGSAKAN: 'WHOLESALE', RESTAWRAN: 'RESTAURANT', BIGASAN: 'RICE', 'SAHOD DAY!': 'PAYDAY!', 'PISTA SALE!': 'FESTIVAL SALE!',
  BULAKLAK: 'FLOWERS', ITLOG: 'EGGS', KAKANIN: 'RICE CAKES', TINAPAY: 'BREAD', DAMIT: 'CLOTHES', LARUAN: 'TOYS', KAPE: 'COFFEE', 'HALO-HALO': 'SHAVED ICE', BAYONG: 'WOVEN BAGS', FISHBALL: 'FISH BALLS', SARIWA: 'FRESH', 'MENU NGAYON': 'TODAY’S MENU', 'isda + gulay + kanin': 'fish + vegetables + rice', 'pahina 1': 'page 1' };
export const word = s => S.lang === 'en' && SIGNS[s] || s;
// A painted picture with words, which paints itself again when the language changes
export function lettered(w, h, draw) {
  let cx, now = S.lang; const map = paint(w, h, x => { cx = x; draw(x, w, h); });
  const again = () => { if (now === S.lang) return; now = S.lang; cx.clearRect(0, 0, w, h); draw(cx, w, h); map.needsUpdate = true; };
  return { map, again };
}
const lit = o => { const m = new T.MeshLambertMaterial({ ...o, map: o.map.map }); m.userData.again = o.map.again; return m; };
export const follow = m => { m.onBeforeRender = () => m.material.userData.again?.(); return m; };
export function sign(w, h, text, col, bg, size = 88) {
  const px = 256, map = lettered(Math.round(px * w / h), px, (x, W, H) => {
    if (bg) { x.fillStyle = bg; x.beginPath(); x.roundRect(4, 4, W - 8, H - 8, 50); x.fill(); }
    x.fillStyle = col; x.font = `800 ${size * 1.6}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(word(text), W / 2, H / 2 + 10, W - 40);
  });
  return follow(new T.Mesh(new T.PlaneGeometry(w, h), lit({ transparent: true, map })));
}
