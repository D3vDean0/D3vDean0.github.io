// The picture map behind the Map button: the whole island in one drawing. Tap a place to go there; closed places rest under clouds.
// game.js opens it with open(c), where c says what the player has and what each tap does.
import { COAST, ART } from './mapart.js';
import { SPOT } from './island.js';
import { t } from '../data/text.js';
import { S } from '../core/state.js';
import { i as pc } from './icons.js';
const MT = {
  tap: ['Tap a place to go there', 'Pindutin ang lugar para pumunta'], here: ['You are here', 'Nandito ka'], see: ['See it', 'Tingnan'], open: ['Open {p}', 'Buksan, {p}'], left: ['{p} left after', '{p} ang matitira'], more: ['{p} more to go', '{p} pa ang kulang'], lvl: ['Opens at level {n}', 'Bubukas sa level {n}'],
  fairT: ['After the small park', 'Pagkatapos ng parke'], pkg: ['After parking', 'Pagkatapos ng paradahan'], bld: ['After the building', 'Pagkatapos ng gusali'], close: ['Close', 'Isara'], order: ['An order is waiting', 'May naghihintay na order'],
  hall: ['One big building', 'Isang malaking gusali'], lot: ['More shoppers visit', 'Dagdag na mamimili'], park: ['A place to rest', 'Pahingahan'], ups: ['Nicer sections, new items', 'Mas maganda, may bago'],
};
export const L = (k, v) => t(MT[k], v);
const VW = 820, VH = 388, F = .889, S0 = 5.2, S1 = 3.5; // the fair's island is drawn closer and smaller than it is, so everything fits one screen
const far = x => x > 62, px = (x, z) => far(x) ? [694 + (x - 108) * S1, 192 + (z + 2) * S1 * F] : [34 + (x + 52) * S0, 196 + (z + 2) * S0 * F];
const img = (k, x, y, w, h) => `<image href="${ART[k][2]}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`;
const line = l => l.map((p, i) => (i ? 'L' : 'M') + px(...p).map(v => v.toFixed(1)).join(' ')).join('');
const way = (l, w, c = '#F6E3B4', c2 = '#dfc88f') => { const d = line(l); return `<path d="${d}" stroke="${c2}" stroke-width="${w + 3}"/><path d="${d}" stroke="${c}" stroke-width="${w}"/>`; };
const WAVES = [[26, 40], [110, 22], [250, 30], [330, 60], [640, 30], [742, 62], [796, 120], [600, 300], [660, 342], [780, 320], [440, 366], [60, 352], [22, 290], [230, 372], [560, 350]].map(([a, b], i) => `<path d="M${a} ${b}q5-5 10 0t10 0${i % 2 ? '' : 't10 0'}"/>`).join('');
const PUFF = { village: [[-46, -9], [-36, -11], [-26, -9], [-47, -1], [-37, -2], [-26, -1], [-45, 7], [-34, 7], [-25, 8], [-40, 14]], beach: [[34, -4], [44, -4], [30, 4], [39, 4], [47, 6], [34, 13], [43, 14]], pier: [[14, -25], [22, -24], [31, -24], [26, -32], [17, -36], [25, -40], [33, -17]], fair: [[90, -12], [102, -14], [115, -14], [127, -10], [87, -1], [98, -2], [111, -2], [124, 0], [90, 10], [103, 10], [116, 10], [128, 9]] };
function bridge() {
  const [ax, ay] = px(46, 8), [bx, by] = px(86, 8), pts = [...Array(12)].map((_, i) => { const k = i / 11; return [ax + (bx - ax) * k, ay + (by - ay) * k - Math.sin(k * Math.PI) * 11]; }), d = y => 'M' + pts.map(([a, b]) => `${a.toFixed(1)} ${(b + y).toFixed(1)}`).join('L');
  return `<g fill="none" stroke-linecap="round"><path d="${d(7)}" stroke="#3aa6b4" stroke-width="16" opacity=".3"/><path d="${d(3)}" stroke="#a8683c" stroke-width="17" stroke-linecap="butt"/><path d="${d(0)}" stroke="#D9CCC4" stroke-width="15" stroke-linecap="butt"/><path d="${d(0)}" stroke="#fffaf0" stroke-width="1.3" stroke-dasharray="5 6"/><path d="${d(-8)}" stroke="#5DB8AE" stroke-width="3"/><path d="${d(8)}" stroke="#5DB8AE" stroke-width="3"/></g>${pts.flatMap(([a, b], i) => [-8, 8].map(y => `<circle cx="${a.toFixed(1)}" cy="${(b + y).toFixed(1)}" r="2.3" fill="${['#F58A74', '#FFD169', '#fff'][i % 3]}"/>`)).join('')}`;
}
// o: { open: { village, beach, pier, fair }, hl, rl, stalls: [kinds] }
function draw(o) {
  const list = [], lg = S.lang === 'tl' ? 'tl' : 'en', on = o.open, clear = (x, z) => !(o.hl > 1 && Math.abs(x) < 20 && z > 0);
  const add = (k, x, z, e = 1, go = '') => { const [w0, h0] = ART[k], [a, b] = px(x, z), u = (far(x) ? S1 : S0) * e, w = w0 * u, h = h0 * u; list.push([b, `<g${go ? ` class="pl" data-a="${go}"` : ''}><ellipse cx="${a.toFixed(1)}" cy="${(b - h * .04).toFixed(1)}" rx="${(w * .46).toFixed(1)}" ry="${Math.min(h * .16, w * .17).toFixed(1)}" fill="#3f6b48" opacity=".2"/>${img(k, a - w / 2, b - h, w, h)}</g>`]); };
  for (const [x, z] of [[-49, -8], [-49, 3], [-45, 17], [-34, 22], [-22, 23], [-10, 20], [3, 21], [15, 23], [27, 23], [40, 19], [48, -10], [39, -18], [-16, -24], [-29, -24], [-41, -20]]) if (clear(x, z)) add('palm', x, z, 1.6);
  for (const [x, z] of [[-44, -14], [-21, -14], [-22, 13.5], [-16, 15], [-18, -7], [-18, 2], [25, 15], [18, 15], [24, -14], [31, 14], [13, -19], [-35, 15]]) if (clear(x, z)) add('tree', x, z, 1.65);
  add('hill', -28, -18, 1.5); add('terrace', -37, -16, 1.4); add('falls', -11, -17, 2); add('hill', 8, -18, 1.3); add('parasol', 42, 16, 1.7); add('parasol', 32, 19, 1.7); if (o.hl < 2) add('parasol', -6, 23, 1.6); add('rock', 46, 15, 1.3); add('rock', -30, 24, 1.3);
  for (const [k, x, z, e] of [['cottageBlue', -43, -6, 1.55], ['cottageCoral', -33, -8, 1.55], ['cottageBlue', -23, -5, 1.55], ['cottageCoral', -42, 5, 1.5], ['cottageGreen', -27, 5, 1.5], ['hut', -40, 16, 1]]) add(k, x, z, e, 'village');
  add('lighthouse', 33, -17, 1.95, 'pier'); add('jeep', -14, 9.6, 1.3); add(`resto${Math.max(1, o.rl)}_${lg}`, 37, 4, 1.25, 'beach');
  if (o.hl) { add(o.ml ? 'mall' : 'hall_' + lg, 0, 4.5, o.ml ? .96 : 1.02, 'market'); if (o.hl > 2) add(o.ml ? 'yardM' : 'yard', 0, 20.5, .92, 'market'); else if (o.hl > 1) add('lot', -9, 19, .9, 'market'); }
  else { // the stalls the player has so far
    const l = o.stalls.slice(0, 4), g = l.length > 3 ? 6.6 : 7.4, w = (l.length - 1) / 2 * g; l.forEach((k, i) => add('s_' + k, (i - (l.length - 1) / 2) * g, -1 - (i % 2), 2.6, 'market'));
    for (const s of [-1, 1]) { add('lamp', s * (w + 7), -3, 2.4, 'market'); add('planter', s * (w + 7), .6, 2.3, 'market'); add('bench', s * 3.8, 4.4, 2.2, 'market'); } add('tree', -12, -8, 1.3); add('tree', 12, -9, 1.3); add('tree', -2, -12, 1.2); add('cart', 11, 16, 1.1);
  }
  for (const [x, z] of [[85, -14], [131, 12], [133, -10], [92, 17], [122, 18]]) add('palm', x, z, 1.7); if (on.fair) for (const [k, x, z, e] of [['p_ferris', 109, -7, 1.55], ['p_carousel', 93, 0, 1.5], ['p_play', 124, 2, 1.3], ['p_ihaw', 104, 4, 1.7], ['p_halo', 112, 4, 1.7], ['p_turon', 90, 15, 1.2]]) add(k, x, z, e, 'fair');
  list.sort((a, b) => a[0] - b[0]);
  const [qx, qy] = px(21, -24), pw = ART.pier[0] * S0 * 1.55, ph = ART.pier[1] * S0 * 1.3, E = COAST;
  const boats = [['vinta', 66, 74, 46], ['vinta', 618, 84, 50], ['boatCoral', 560, 352, 48], ['boatBlue', qx - 50, qy - 20, 42], ['boatCoral', qx + 50, qy - 34, 42]].map(([k, x, y, w]) => { const h = w * ART[k][1] / ART[k][0]; return `<ellipse cx="${x}" cy="${y + 2}" rx="${w / 2}" ry="5" fill="#fff" opacity=".5"/>${img(k, x - w / 2, y - h + 5, w, h)}`; }).join('');
  const clouds = Object.keys(PUFF).filter(a => !on[a]).map(a => `<g class="cl" data-a="${a}">${PUFF[a].map(([x, z], i) => { const [u, v] = px(x, z), w = (a === 'fair' ? 76 : 88) + i % 3 * 8, h = w * ART.cloud[1] / ART.cloud[0]; return img('cloud', u - w / 2, v - h / 2 - 4, w, h); }).join('')}</g>`).join('');
  return `<svg class="mp" viewBox="0 0 ${VW} ${VH}" aria-hidden="true"><defs><radialGradient id="isS" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#55d3d8"/><stop offset="1" stop-color="#37b4c6"/></radialGradient></defs><rect x="-700" y="-1400" width="2220" height="3188" fill="url(#isS)"/><g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5">${WAVES}</g>${['m', 'f'].map(k => `<path d="${E[k].halo}" fill="#9af0e6"/><path d="${E[k].foam}" fill="#f4fffb"/>`).join('')}${boats}${['m', 'f'].map(k => `<path d="${E[k].sand}" fill="#d9bd88" transform="translate(0 7)"/><path d="${E[k].sand}" fill="#F7E6C2"/>`).join('')}<g data-a="pier">${img('pier', qx - pw / 2, qy - ph + 4, pw, ph)}</g><path d="${E.grass}" fill="#4fae62" transform="translate(0 4)"/><path d="${E.grass}" fill="#7DD389"/><g fill="none" stroke-linecap="round" stroke-linejoin="round">${way([[22, 7], [21, -6], [22, -22]], 10)}${way([[-35, 7], [-36, -1]], 8)}${way([[-37, 0], [-24, 0]], 8)}${way([[22, 2], [34, 2]], 9)}${way([[-47, 8], [46, 8]], 15, '#CFC3BD', '#b5a69f')}${way([[86, 8], [126, 8]], 11, '#CFC3BD', '#b5a69f')}<path d="${line([[-45, 8], [46, 8]])}" stroke="#fffaf0" stroke-width="1.3" stroke-dasharray="6 7"/></g>${on.fair ? bridge() : ''}${list.map(x => x[1]).join('')}${clouds}</svg>`;
}
const LOCK = '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#5e3f45" stroke-width="2.6"/><rect x="4.500" y="10.500" width="15" height="11" rx="3.500" fill="#FFD169" stroke="#5e3f45" stroke-width="2"/></svg>', CROSS = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>';
// Where each name hangs, open and closed, and where the player's face points
const AT = { market: [[0, 7], 7, 7, -60], village: [[-35, 7], 12, -20, -58], beach: [[38, 6], 14, -14, -88], pier: [[21, -33], 43, 6, 38], fair: [[108, 3], 30, -8, -62] }, pos = (u, v) => `left:${(u / VW * 100).toFixed(2)}%;top:${(v / VH * 100).toFixed(2)}%`;
// Which place the camera is looking at now
export function near(look) { let b = 'market', d = Math.hypot(look.x, look.z); for (const a of ['village', 'beach', 'pier', 'fair']) { const q = Math.hypot(look.x - SPOT[a][0], look.z - SPOT[a][1]); if (q < d) { d = q; b = a; } } return b; }
export const pic = k => ART[k === 'hall' ? 'hall_' + (S.lang === 'tl' ? 'tl' : 'en') : k][2];
// places: { market: { n, open, tag: [style, text], note } ... }. card: html of the open card, sel: its place
export function html(o) {
  const at = o.open[o.at] || o.at === 'market' ? o.at : 'market', [hx, hz] = AT[at][0], [u, v] = px(hx, at === 'market' ? 2 : hz);
  return `<div class="isv"><div class="isw ${S.lang === 'tl' ? 'tl' : ''}">${draw(o)}${Object.keys(AT).map(a => { const q = o.places[a], ok = a === 'market' || o.open[a], [[x, z], d1, d0] = AT[a], [x2, y2] = px(x, z); return `<button class="tg ${a} ${ok ? 'ok' : 'no'}${o.sel === a ? ' on' : ''}" data-a="${a}" style="${pos(x2, y2 + (ok ? a === 'market' && o.hl > 1 ? 1 : d1 : d0))}">${ok ? '' : `<i>${LOCK}</i>`}<b>${q.n}</b>${ok ? '' : `<em class="${q.tag[0]}">${q.tag[1]}</em>`}${q.note ? `<q title="${L('order')}">${pc('heart')}</q>` : ''}</button>`; }).join('')}<div class="me" style="${pos(u, v + AT[at][3] - (at === 'market' && o.hl ? 14 : 0))}"><span><img alt="${L('here')}" src="${o.face}"></span></div></div></div><div class="tt"><h2>${o.title}</h2></div><div class="mn" id="purse">${pc('coin')}${o.money}</div>${o.card ? `<div class="cd ${o.sel === 'market' ? 'side' : 'lw'}">${o.card}</div>` : `<p class="hp">${L('tap')}</p>`}<button class="x" data-x aria-label="${L('close')}">${CROSS}</button>`;
}
