// The simulation behind the team days: how many people ask for what, how much the stall can hold, buzz, goals, and buying things for the stall.
import { S, ui, $, t, W, wait, snd, burst, at, grow as pop, platform, pic, people, frame } from './kit.js';
import { save, script } from '../core/state.js';
import { ICON, PIC } from '../core/ui.js';
import { num, peso } from '../data/goals.js';
import { GOODS } from '../data/goods.js';
import { VAL, FISHES, BASE, BASE4, part, COST, PRICE, LEVELS, NEWS, UPS, GOALS, FREE, STEPS, STEP_CAP } from '../data/grow.js';
import { DECOR } from '../world/market.js';
import { growth, GROW_AT } from '../world/grow.js';
const B = () => S.biz;
export const up = k => B().up[k] || 0;
// Stars of whoever has a job today. 2 when the player lends a hand there, 0 when the stall has no such job yet
export const OPENS = { stock: 3, cash: 4, help: 5, gulay: 6 };
export const stars1 = j => { if (B().size < (OPENS[j] || 1)) return 0; const id = B().order.find(i => B().jobs[i] === j); return id ? B().sk[id][j] || 1 : j === 'help' ? 0 : 2; };
export const count = (k, n = 1) => { B().n[k] = (B().n[k] || 0) + n; };
export const buzz = () => LEVELS.filter(x => B().fame >= x).length;
export const cap = () => (S.ch === 3 ? 6 : 7) + STEP_CAP[B().size] + UPS.ice.add[up('ice')] + up('crates') * 3 + up('wing') * 6;
// What kind of day it is: from the story, or one of the free days
export const kind = (d = script(), day = S.day) => { const f = FREE[day % FREE.length]; return d?.want ? d : { want: f.w[S.ch === 3 ? 0 : 1], tip: f.t }; };
// Chapter 4 has parts: fish, rekado, and gulay once that corner is open. What people look for today always has a place
export const goods = () => {
  if (S.ch === 3) return ['bangus', 'galunggong', 'tilapia', 'hipon', 'pusit']; const k = kind(), first = [k.want, ...(k.opts || [])], n = S.day % 2, six = B().size > 5, take = (p, m, base) => [...new Set([...first.filter(g => part(g) === p), ...base])].slice(0, m);
  return [...take('fish', six ? 3 : 4, ['bangus', 'galunggong', 'hipon', 'tilapia']), ...take('rek', six ? 2 : 3, n ? ['suka', 'bawang', 'bagoong'] : ['sibuyas', 'suka', 'bagoong']), ...(six ? take('gulay', 3, ['kangkong', 'talong', 'pechay']) : [])];
};
// How many crates of one thing people ask for today
export function wants(k, sell = 2) {
  const d = S.today, i = Object.keys(VAL).indexOf(k), wob = (S.day * 7 + i * 5 + (S.day * i) % 4) % 3 - 1, base = (S.ch === 3 ? BASE[k] : BASE4[part(k)]) + (kind().want === k ? S.ch === 3 ? 2 : 3 : 0);
  return Math.max(0, Math.round((base * (1 + .09 * (buzz() - 1)) * (1 + up('bench') * .08 + up('lamps') * .1 + up('meal') * .06 + (d.up || 0)) * (.9 + sell * .04) * (1 + stars1('cash') * .05)) * PRICE[d.price || 'fair'].want + wob * (base > 1 ? .8 : .5)));
}
export const stocked = () => Object.values(S.today.crates || {}).reduce((a, x) => a + x, 0);
export function prefill() { // yesterday's crates, made to fit today. Free room goes first to what the morning asks for
  const d = S.today; if (d.crates) return; const w = kind().want, ks = goods().sort((a, b) => (b === w) - (a === w)), last = B().last || {}, c = {}; let room = cap();
  for (const k of ks) { c[k] = Math.min(room, last[k] ?? 1); room -= c[k]; } for (let n = 0; room > 0; n++) { c[ks[n % ks.length]]++; room--; } d.crates = c; d.price ||= B().price || 'fair'; save();
}
// The whole day in numbers. sell, clean, gulay are stars from 1 to 5
export function tally(st) {
  const d = S.today, p = PRICE[d.price || 'fair'], rows = []; let fish = 0, gulay = 0, rek = 0, left = 0, cost = 0, n = 0, ask = 0, spare = 0;
  for (const k in d.crates) { const isF = FISHES.includes(k), w = wants(k, st.sell), have = d.crates[k], sold = Math.min(w, have), v = VAL[k] * p.val * (isF ? .88 + st.clean * .04 + up('sink') * .07 : part(k) === 'rek' ? 1 : .84 + st.gulay * .05); if (isF) fish += sold * v; else if (part(k) === 'rek') rek += sold * v; else gulay += sold * v; const l = have - sold; spare += l; left += l * VAL[k] * (up('grill') ? .85 : COST); cost += have * VAL[k] * COST * (1 - stars1('stock') * .02); n += sold; ask += w; rows.push({ k, w, have, sold }); }
  const r = x => Math.round(x / 10) * 10; return { rows, fish: r(fish), gulay: r(gulay), rek: r(rek), left: r(left), cost: r(cost), n, ask, spare };
}
export const short = sell => Object.keys(S.today.crates || {}).map(k => [k, wants(k, sell) - S.today.crates[k]]).filter(x => x[1] > 0).sort((a, b) => b[1] * VAL[b[0]] - a[1] * VAL[a[0]])[0];
// After closing: what the day adds to buzz and to the counters the goals look at
export function learn(r) {
  const d = S.today, b = B(), full = r.rows.filter(x => x.w && x.w === x.have).length; b.last = { ...d.crates }; b.price = d.price; b.seen = { ...b.seen, ...Object.fromEntries(r.rows.map(x => [x.k, { w: x.w, h: x.have }])) };
  count('sold', r.n); count('full', full); if (d.price !== 'fair') count(d.price); if (r.n === r.ask) count('all'); for (const x of r.rows) { count(x.k, x.sold); if (part(x.k) === 'gulay') count('gulay', x.sold); } d.lv = buzz(); d.pts = Math.round(r.n * PRICE[d.price || 'fair'].buzz) + full * 2; b.fame += d.pts;
}
export const open3 = () => GOALS.filter(g => !B().got[g.k] && (g.ch || 3) <= S.ch).slice(0, 3);
export function claim() { const out = []; for (const g of open3()) if (g.v(B()) >= g.of) { B().got[g.k] = S.day; S.wallet += g.p; B().fame += 5; out.push(g); } if (out.length) save(); return out; }
const bar = (v, of) => `<i class="pb"><u style="width:${Math.max(4, Math.min(1, v / of) * 100)}%"></u></i>`;
export const buzzBar = () => { const n = buzz(), a = LEVELS[n - 1], b = LEVELS[n]; return `<div class="bz"><p><span>${t('buzz')}</span><b>${t('lvN', { n })}</b></p>${bar(b ? B().fame - a : 1, b ? b - a : 1)}</div>`; };
const goalRow = (g, done) => { const v = Math.min(g.of, g.v(B())); return `<div class="gl${done ? ' ok' : ''}"><span>${done ? '✓' : ICON.star}</span><div><p>${t(g.t)}</p>${done ? '' : bar(v, g.of)}</div><b>${done ? '+₱' + num(g.p) : v + '/' + g.of}</b></div>`; };

// Whoever counts the stock keeps a few crates aside for what would run out. Returns how many were added
export function setAside(sell) { let n = stars1('stock') > 2 ? 1 + (stars1('stock') >> 1) : stars1('stock') ? 1 : 0, k = 0; while (n-- > 0) { const s = short(sell); if (!s) break; S.today.crates[s[0]]++; k++; } if (k) save(); return k; }
// ---------- Crates and prices for the day
export function stockBoard(sell) { // sell: stars of whoever sells today
  prefill(); return new Promise(done => {
    const d = S.today, ks = goods(), k0 = kind(); for (const k of ks) d.crates[k] ??= 0; for (const k in d.crates) if (!ks.includes(k)) delete d.crates[k];
    const note = k => { if (up('board')) return `<em>${t('askN', { n: wants(k, sell) })}</em>`; const s = B().seen?.[k]; return !s ? t('newOne') : s.w > s.h ? t('yShort', { n: s.w }) : s.w === s.h ? t('yFull', { n: s.w }) : t('yLeft', { n: s.w }); };
    const draw = () => { const y = $('card').scrollTop, n = stocked(), m = cap(); ui.sheet(`<h2>${t('stockH')}</h2><p>${t(k0.tip)}</p><div class="cr"><span>${t('crateN')}</span><b>${n} / ${m}</b></div>${ks.map(k => `<div class="gd"><img alt="" src="${pic(k)}"><div><b>${t(GOODS[k].n)}</b><small>${note(k)}</small></div><button data-m="${k}" aria-label="− ${t(GOODS[k].n)}" ${d.crates[k] ? '' : 'disabled'}>−</button><strong>${d.crates[k]}</strong><button data-p="${k}" aria-label="+ ${t(GOODS[k].n)}" ${n < m ? '' : 'disabled'}>+</button></div>`).join('')}<div class="prc">${Object.entries(PRICE).map(([k, p]) => `<button data-v="${k}" aria-pressed="${d.price === k}"><b>${t(p.n)}</b><small>${t(p.s)}</small></button>`).join('')}</div><button class="btn mango wide stick" id="skOk">${t('stockOk')}</button>`, 'low sim'); $('card').scrollTop = y;
      const step = (b, k, q) => { b.onclick = () => { d.crates[k] += q; snd('pop', d.crates[k] + 1); platform.buzz(8); save(); draw(); }; }; $('card').querySelectorAll('[data-m]').forEach(b => step(b, b.dataset.m, -1)); $('card').querySelectorAll('[data-p]').forEach(b => step(b, b.dataset.p, 1));
      $('card').querySelectorAll('[data-v]').forEach(b => b.onclick = () => { d.price = b.dataset.v; snd('coin'); save(); draw(); }); $('skOk').onclick = () => { snd('win'); ui.closeSheet(); done(); }; }; draw();
  });
}
// ---------- My market: buzz, goals, and things to buy. Resolves with what was bought, or nothing
export function board() {
  return new Promise(done => {
    const items = Object.entries(UPS).filter(([k, u]) => (u.ch || 3) <= S.ch && up(k) < u.p.length).map(([k, u]) => ({ k, u, p: u.p[up(k)], lock: (u.lv || 1) > buzz() })).sort((a, b) => a.lock - b.lock || a.p - b.p), deco = Object.keys(DECOR).filter(k => !S.decor.includes(k)).slice(0, 4), g = open3();
    const nx = S.ch < 5 && STEPS[B().size + 1], eff = ({ k, u }) => t(u.s, { n: u.add ? u.add[up(k) + 1] - u.add[up(k)] : '' });
    const c = ui.sheet(`<h2>${t('mkH')}</h2>${buzzBar()}${g.length ? `<h3>${t('goalsH')}</h3>${g.map(x => goalRow(x)).join('')}` : ''}${nx ? `<h3>${t('exNext')}</h3><div class="gl"><span>${ICON.stall}</span><div><p><strong>${t(nx.n)}</strong> · ${S.earned >= nx.at ? t('exSoon') : t('exAt', { p: num(nx.at) })}</p>${bar(S.earned, nx.at)}</div></div>` : ''}<h3>${t('buyH')}</h3><p>${t('haveW', { p: num(S.wallet) })}</p>${items.map(x => `<button class="it" data-up="${x.k}" ${x.lock || x.p > S.wallet ? 'disabled' : ''}><div><b>${t(x.u.n)}${x.u.p.length > 1 ? ' ' + (up(x.k) + 1) : ''}</b><small>${x.lock ? t('needLv', { n: x.u.lv }) : eff(x)}</small>${!x.lock && x.p > S.wallet ? bar(S.wallet, x.p) : ''}</div><strong>₱${num(x.p)}</strong></button>`).join('') || `<p>${t('allUps')}</p>`}${deco.length ? `<h3>${t('decoH')}</h3><div class="shop">${deco.map(k => `<button data-dc="${k}" ${DECOR[k].cost > S.wallet ? 'disabled' : ''}><img alt="" src="${PIC[k]}"><b>${t(k)}</b><span>₱${DECOR[k].cost}</span></button>`).join('')}</div>` : ''}<button class="btn mango wide stick" id="gwX">${t('backB')}</button>`, 'sim');
    const buy = (cost, f) => { const a = S.wallet; S.wallet -= cost; f(); snd('coin'); ui.closeSheet(); ui.cash(a, S.wallet); save(); };
    c.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const k = b.dataset.up; buy(UPS[k].p[up(k)], () => { B().up[k] = up(k) + 1; B().fame += 4; }); done({ up: k }); });
    c.querySelectorAll('[data-dc]').forEach(b => b.onclick = () => { const k = b.dataset.dc; buy(DECOR[k].cost, () => { S.decor.push(k); B().fame += 2; }); done({ decor: k }); }); $('gwX').onclick = () => { snd('back'); ui.closeSheet(); done(null); };
  });
}
// The new thing appears in the market with a little celebration
export async function unveil(got, top) { // top: seen from above
  growth(S, true, top); const o = got.decor ? W.decor[got.decor] : W.grow.at[got.up]; if (!o) return; o.visible = true; const s = o.scale.x, p = at(o); if (top) frame({ at: [p.x, .9, p.z], az: -.8, el: .45, w: 6, h: 4.6 }, 650); else if (got.up) { const [x, , z] = GROW_AT(got.up, S); frame({ at: [x, 1.1, z], az: Math.PI - .15, el: .38, w: 4.6, up: 0 }, 650); } o.scale.setScalar(.01); await wait(500); snd('whoosh'); await pop(o, s, 560); snd('win'); platform.buzz([12, 30, 12]); burst('spark', p, 18, { wide: 1.4 }); burst('heart', p, 5, { wide: 1 }); people.player?.jump(.3); ui.float(t(got.up ? UPS[got.up].n : got.decor), innerWidth / 2, innerHeight * .3, 'wide'); await wait(1300); await cheerGoals();
}
export async function cheerGoals() { for (const g of claim()) { snd('win'); platform.buzz([12, 30, 12]); ui.refresh(); ui.float(`${t('goalOk')} +₱${num(g.p)}`, innerWidth / 2, innerHeight * .3, 'wide'); await wait(1500); } }

// ---------- The evening report: what sold, what ran out, and what that did for the market
export function report() {
  const d = S.today, b = d.biz, rows = b.rows || []; d.won ||= claim().map(g => g.k); const n = buzz(), upLv = n > d.lv, miss = b.ask - b.n, log = B().log, top = Math.max(1, ...log.map(x => x.net)); save(); if (d.won.length) ui.refresh();
  const say = x => x.w > x.have ? [t('rOut', { n: x.w - x.have }), 'hot'] : x.w === x.have ? [t('rFull'), 'good'] : [t(up('grill') ? 'rGrill' : S.ch === 3 || FISHES.includes(x.k) ? 'rLeft' : 'rLeftG', { n: x.have - x.w }), ''];
  return new Promise(done => { ui.sheet(`<h2>${t('repH')}</h2><p>${t(miss > 0 ? 'repMiss' : b.spare ? 'repSpare' : 'repAll', { n: miss })}</p>${rows.filter(x => x.w || x.have).map(x => { const [s, c] = say(x); return `<div class="rp"><img alt="" src="${pic(x.k)}"><div><b>${t(GOODS[x.k].n)}</b><small class="${c}">${s}</small></div><strong>${x.sold}<small>/${x.w}</small></strong></div>`; }).join('')}${buzzBar()}<p class="pts">${t('ptsN', { n: d.pts })}${upLv ? ` <b>${t('lvUp', { n })}</b> ${t(NEWS[n - 1])}` : ''}</p>${d.won.map(k => goalRow(GOALS.find(g => g.k === k), true)).join('')}${log.length > 1 ? `<h3>${t('weekH')}</h3><div class="wk" role="img" aria-label="${log.map(x => '₱' + num(x.net)).join(', ')}">${log.map((x, i) => `<span class="${i === log.length - 1 ? 'on' : ''}"><i style="height:${Math.max(6, x.net / top * 46)}px"></i>${x.d}</span>`).join('')}</div>` : ''}<button class="btn mango wide stick" id="rpOk">${t('repOk')}</button>`, 'low sim'); if (upLv) { snd('win'); platform.buzz([12, 40, 12]); } $('rpOk').onclick = () => { snd('tap'); ui.closeSheet(); done(); }; });
}
export const tomorrowHint = next => t(kind(next, S.day + 1).tip);
