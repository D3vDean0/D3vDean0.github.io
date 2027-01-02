import * as T from '../core/three.js';
const PI = Math.PI;
export function rainbow() { const g = new T.Group(); ['#f58a76', '#ffc06a', '#ffe58a', '#a8dc9a', '#8fc6ee', '#c3a5e2'].forEach((c, i) => { const m = new T.Mesh(new T.TorusGeometry(9 - i * .42, .22, 6, 40, PI), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .75, fog: false })); g.add(m); }); return g; }
