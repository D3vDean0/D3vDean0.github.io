// The team days of Chapters 3 and 4: plan the day, walk around and help, and see in the evening what the business earned.
import { quality, wide } from '../core/stage.js';
import { S, ui, $, t, V, T, W, frame, mood, temp, hop, wait, tween, snd, burst, grow as pop, at, spot, LIE, audio, pick, during, platform, squash, toScreen, people, bring, say, pic, fishMesh, backView, curtain, stageReset, daing } from './kit.js';
import { save, heart, join, script, seedTeam } from '../core/state.js';
import { bake } from '../core/bag.js';
import { growth } from '../world/grow.js';
import { ICON, PIC, stars } from '../core/ui.js';
import { num } from '../data/goals.js';
import { GOODS } from '../data/goods.js';
import { FISH } from '../data/fish.js';
import { STAFF, JOBS, LESSON, EVENTS, MERIENDA } from '../data/staff.js';
import { STAND, BOARD, priceTag } from '../world/market.js';
import { counter } from '../world/goods.js';
import { folk } from '../world/crowd.js';
import { sign } from '../core/bag.js';
import { awning, WOOD, WOOD2, CREAM, PI } from '../world/props.js';
import { beats, me } from './beats.js';
import { sell, dayList, cleanFish } from './sell.js';
import { list as shopList, shelf } from './shop.js';
import { setAside, stars1, up, count, buzz, tally, learn, prefill, short, stockBoard, board, unveil, cheerGoals, wants, stocked } from './grow.js';
import { COST, VAL, STEPS } from '../data/grow.js';
import { PLAY } from './play.js';
import { goSet } from './acts.js';
import { store, topStage, stand, base as view } from './store.js';
import { lift } from '../world/lots.js';
const B = () => S.biz; export const team = () => B().order; const nm = id => t(id + 'N'), jn = j => t(JOBS[j].n);
// Every step of the stall opens one job
export const jobs = () => { const n = B().size, four = S.ch === 4; return ['sell', n > 1 && 'clean', n > 2 && 'stock', n > 3 && 'cash', (four || S.cd > 3) && 'drive', four && n > 5 && 'gulay', four && team().includes('weng') && 'help'].filter(Boolean); };
export const holder = j => team().find(id => B().jobs[id] === j), base = j => holder(j) ? B().sk[holder(j)][j] : 2; // 2: the player lends a hand
// The assistant goes where the day is hardest: the weakest job gets one more star, or two from a very good assistant
const weak = () => jobs().filter(j => !['stock', 'cash', 'help'].includes(j)).sort((a, b) => base(a) - base(b))[0];
export const level = j => { const h = stars1('help'); return Math.min(5, base(j) + (h && weak() === j ? h > 3 ? 2 : 1 : 0)); };

// ---------- Money of a team day. All the numbers are here, so they are easy to tune.
function gross() {
  prefill(); const d = S.today, r = tally({ sell: level('sell'), clean: level('clean'), gulay: level('gulay') }); r.send = jobs().includes('drive') ? Math.round((S.ch === 4 ? 2100 : 1200) * (1 + buzz() * .04) * (.72 + level('drive') * .09) * (1 + up('basket') * .25 + up('trike') * .4 + (d.up || 0)) / 10) * 10 : 0; return r;
}
const sum = g => g.fish + g.send + g.gulay + (g.rek || 0) + g.left;
export function settle() {
  const d = S.today; if (d.biz?.rows) return d.biz; if (d.biz) return Object.assign(d.biz, { rows: [], n: 0, ask: 0, left: 0 }); if (!team().length) seedTeam(); auto(); const g = gross(), all = sum(g), stock = g.cost + Math.round(g.send * COST / 10) * 10, wage = team().reduce((a, id) => a + STAFF[id].wage, 0), net = Math.max(200, all - stock - wage);
  if (d.sold) count('serve', d.sold); d.mine = d.sales; d.sales += all; S.earned += all; S.wallet += net; const left = S.ch === 3 && !up('grill') ? g.spare * 3 : 0; d.daing = left; S.daing += left; learn(g); d.biz = { ...g, stock, wage, net }; B().log = [...B().log, { d: S.day, net: net + (d.mine || 0) }].slice(-7); save(); return d.biz;
}
export function bossRows(row) {
  const d = S.today, b = d.biz, p = x => '₱' + num(x), r = (l, v, c) => v ? row(l, v, c) : '';
  return row('bFish', p(b.fish)) + r('bSend', b.send && p(b.send)) + r('bRek', b.rek && p(b.rek)) + r('bGulay', b.gulay && p(b.gulay)) + r(up('grill') ? 'bGrill' : 'bLeft', b.left && p(b.left)) + row('bStock', '−' + p(b.stock), 'minus') + row('bWage', '−' + p(b.wage), 'minus') + row('bNet', '+' + p(b.net), 'net') + r('bMine', d.mine && '+' + p(d.mine)) + r('nDaing', d.daing) + r('bWeeks', d.gain && '+' + p(d.gain)) + row('nHeart', '+' + d.hearts, 'ht');
}
export function bossNote() {
  const d = S.today, a = []; for (const [id, j] of d.grew || []) a.push(t('bGrew', { n: nm(id), j: jn(j), s: stars(B().sk[id][j]) })); if (!d.mine) a.push(t('bRest')); return a.map(x => `<p>${x}</p>`).join('');
}
export const wagesOf = id => STAFF[id].wage;

// ---------- Hiring
PLAY.apply = async ({ id }) => {
  if (team().includes(id)) return; await goSet('aisle', ['player']); people.player.g.visible = false; const p = bring(id), s = STAFF[id], asked = new Set; p.g.position.set(4.2, 0, -1.9);
  frame({ at: [0, 1.5, -1.9], az: 0, el: .12, w: 3.6, up: 0 }, 600); await p.walk(V(0, 0, -1.7), 1300); p.g.rotation.y = 0; p.wave(2); snd('pop', 3); await say(p, s.hello, {}, 'happy', 'open');
  for (;;) {
    const q = ui.quiet ? [] : s.q.filter(x => !asked.has(x)); if (q.length) { const a = await ui.ask(t('askQ'), q.map(x => ({ t: t(x[0]), v: x, c: 'cream' }))); asked.add(a); await say(p, a[1], {}, 'happy'); }
    const ok = await new Promise(done => { ui.sheet(`<div class="cv"><img alt="" src="${PIC[id]}"><h2>${nm(id)}</h2><p>${t(s.trait)}</p><dl>${jobs().map(j => `<dt>${jn(j)}</dt><dd>${stars(s.sk[j])}</dd>`).join('')}</dl><p class="w">${t('wage', { p: s.wage })}</p><button class="btn mango wide" id="hrY">${t('hireB', { n: nm(id) })}</button>${asked.size < s.q.length && !ui.quiet ? `<button class="btn cream wide" id="hrN">${t('othersB')}</button>` : ''}</div>`, 'low'); $('hrY').onclick = () => { snd('win'); ui.closeSheet(); done(1); }; if ($('hrN')) $('hrN').onclick = () => { snd('tap'); ui.closeSheet(); done(0); }; });
    if (ok) break;
  }
  join(id); const open = jobs().filter(j => !holder(j)); if (open.length) B().jobs[id] = open.sort((a, b) => s.sk[b] - s.sk[a])[0]; save(); burst('heart', at(p.g, 2), 12, { wide: 1.2 }); burst('spark', at(p.g, 1.8), 14, { wide: 1.6 }); p.jump(.35); platform.buzz([12, 30, 12]); ui.float(t('hired', { n: nm(id) }), innerWidth / 2, innerHeight * .3, 'wide'); await say(p, s.yes, {}, 'happy', 'open');
  people.player.g.visible = true; tween(p.g.position, { x: -.6 }, 300); frame({ at: [0, 1.6, -2.1], az: 0, el: .15, w: 4.7, up: -.02 }, 500);
};
// The stall grows by one step: pay a small part, and the new place appears
PLAY.expand = async ({ n }) => {
  if (B().size >= n) return; const x = STEPS[n], p = Math.min(x.p, Math.max(0, Math.floor(S.wallet * .8 / 10) * 10));
  await curtain(true); stageReset(); topStage(); stand(); mood('morning', 0); const [cx, cz] = { 2: [5.2, -.2], 3: [6.6, 2.2], 4: [3, .2], 5: [-5.7, .8], 6: [-9.9, .8] }[n], near = { at: [cx, 1.3, cz], az: -.75, el: .42, w: 6.6, h: 5.4, up: -.02 }; frame(near, 0); await curtain(false); await wait(500);
  await new Promise(done => { ui.sheet(`<div class="buy"><h2>${t(x.n)}</h2><b>₱${num(p)}</b><p class="have">${t('youHave', { p: '₱' + num(S.wallet) })}</p><p>${t(x.s)}. ${x.why ? t(x.why) : t('exWhy')}${p < x.p ? ' ' + t('exHelp', { p: num(x.p - p) }) : ''}</p><button class="btn mango wide" id="exB">${t('exBuy', { p: num(p) })}</button></div>`, 'low'); $('exB').onclick = () => { ui.closeSheet(); done(); }; });
  const w = S.wallet; S.wallet -= p; B().size = n; B().fame += 4; save(); snd('coin'); ui.cash(w, S.wallet); await wait(400); if (x.lot) { snd('whoosh'); burst('dust', V(cx, 1.6, cz), 18, { wide: 3 }); await lift(x.lot); } growth(S, true, true);
  const o = W.grow.at['s' + n], c = at(o, 1.2); o.scale.setScalar(.01); snd('whoosh'); await pop(o, 1, 700); snd('win'); platform.buzz([12, 30, 12, 30, 20]); burst('spark', c, 26, { wide: 2.2 }); burst('heart', c, 8, { wide: 1.6 }); ui.float(t('exYes'), innerWidth / 2, innerHeight * .3, 'wide'); await wait(1300); await frame(view(), 1700); await wait(900); // then the view opens to the whole business
};
// The first payday: one envelope for each person
PLAY.sweldo = async () => {
  const ps = team().map(id => people[id]).filter(Boolean), es = ps.map((p, i) => { const m = temp(bake(b => { b.box(.5, .32, .03, .01, '#f3dca6', [0, 0, 0]); b.shape([[-.25, .16], [.25, .16], [0, -.03]], .02, '#e3c078', [0, 0, .02]); b.ball(.04, '#e2604f', [0, 0, .04]); })); m.p = p; m.position.set((i - (ps.length - 1) / 2) * .75 + .2, .75, -.75); return m; }); ui.tip(t('payDay'));
  while (es.length) { const e = await pick(es, { r: 90 }); es.splice(es.indexOf(e), 1); snd('paper'); await hop(e, at(e.p.g, .95).add(V(0, 0, .55)), 600, .8); snd('coin', 2); burst('coin', at(e), 6, { v: 1.5 }); burst('heart', at(e.p.g, 2), 5); e.p.face('happy', 'open'); e.p.jump(.25); heart(e.p.id); const [x, y] = spot(e.p.g, 2.2); ui.float('₱' + num(STAFF[e.p.id].wage * 6), x, y, 'money'); await wait(500); } ui.tip(''); save(); await wait(600);
};

// ---------- 1. The plan: who does what, and what to buy more of
function auto() { // keep yesterday's plan, and give a free job to anyone without one
  const j = B().jobs, open = jobs(); for (const id in j) if (!open.includes(j[id]) || !team().includes(id)) delete j[id];
  for (const id of team()) if (!j[id]) { const free = open.filter(k => !holder(k)).sort((a, b) => B().sk[id][b] - B().sk[id][a]); if (free[0]) j[id] = free[0]; }
}
function assign() {
  return new Promise(done => {
    const draw = () => { const j = B().jobs, open = jobs(), none = open.filter(k => !holder(k)), y = $('card').scrollTop; ui.sheet(`<h2>${t('planH')}</h2><p>${t('planS')}</p>${team().map(id => `<div class="tm${open.length > 3 ? ' j4' : ''}${open.length > 4 && open.length < 7 ? ' j6' : ''}"><img alt="" src="${PIC[id]}"><div><h3>${nm(id)}</h3><div class="jobs">${open.map(k => `<button data-j="${id}:${k}" aria-pressed="${j[id] === k}">${t(JOBS[k].s)}${stars(B().sk[id][k])}</button>`).join('')}</div></div></div>`).join('')}${none.length ? `<p>${t('planO', { j: none.map(jn).join(', ') })}</p>` : ''}<button class="btn mango wide" id="pnOk">${t('planOk')}</button>`, 'low'); $('card').scrollTop = y;
      $('card').querySelectorAll('[data-j]').forEach(b => b.onclick = () => { const [id, k] = b.dataset.j.split(':'), was = j[id], o = holder(k); if (was === k) return; j[id] = k; if (o) j[o] = was; snd('pop', 3); platform.buzz(8); people[id]?.jump(.2); if (o) people[o]?.jump(.12); save(); draw(); }); $('pnOk').onclick = () => { snd('win'); ui.closeSheet(); done(); }; }; draw();
  });
}
export async function plan() {
  await curtain(true);   seedTeam(); auto();
  front(); mood('morning', 0); audio.mood('day'); W.can.visible = true; const ids = team(), gap = Math.min(1.3, 4.2 / ids.length); ids.forEach((id, i) => { const p = bring(id); p.g.position.set(((ids.length - 1) / 2 - i) * gap, 0, -2.2); p.g.rotation.y = PI - .1; });
  frame({ at: [0, 1.5, -1.8], az: PI - .12, el: .12, w: Math.max(4.4, ids.length * 1.4), up: .23 }, 0); await curtain(false); await wait(300);
  if (S.at < 1) { if (jobs().length > 1) await assign(); S.at = 1; save(); }
  await stockBoard(level('sell')); const kept = setAside(level('sell')), keep = holder('stock'); if (kept && keep) { people[keep]?.jump(.3); ui.float(t('found', { n: nm(keep), k: kept }), innerWidth / 2, innerHeight * .3, 'wide'); await wait(1200); } const c = S.today.crates; S.today.pick = Object.keys(c).sort((a, b) => c[b] - c[a])[0]; S.stock = []; save(); for (const id of ids) people[id].jump(.25); snd('win'); burst('spark', V(0, 2.2, -2.2), 14, { wide: 3 }); await wait(700);
}

// ---------- 2. Walk around: bubbles over people who would like to see you
function front() { backView(true); W.scale.visible = false; W.signText.name(); if (S.ch > 3) shelf(); else { const c = S.today.crates || { bangus: 2, hipon: 2, galunggong: 1, pusit: 1 }, ks = Object.keys(c).flatMap(k => Array(Math.min(4, c[k])).fill(k)).slice(0, 9); ks.forEach((k, i) => { for (const q of [-.24, .24]) { const m = temp(fishMesh(k), W.stall); m.position.set((i % 3 - 1) * 1.25 + q, 1.22 + (i / 3 | 0) * .1, -.45 + (i / 3 | 0) * .7); m.rotation.order = 'YXZ'; m.rotation.set(LIE + .45, PI, 0); m.scale.setScalar(.8); } }); } }
const POST = { stock: [3, .1, 1.5, PI], cash: [-3.2, 0, .95, PI], help: [.75, 0, -3.3, PI + .3], sell: [.8, .3, 1.2, PI], clean: [-.95, .3, 1.2, PI], drive: [-2.35, 0, -2.75, PI - .3], gulay: [2.1, .25, -3.1, PI] };
const bike = () => bake(b => { for (const x of [-.62, .62]) { b.ring(.36, .045, '#4a3a48', [x, .4, 0]); b.tube(.05, .05, .08, '#e8eef0', [x, .4, 0], [PI / 2, 0, 0]); for (let i = 0; i < 3; i++) b.box(.66, .012, .012, .004, '#cfd8da', [x, .4, 0], [0, 0, i * PI / 3]); } const c = '#e2604f'; for (const [p, q] of [[[-.62, .4], [-.15, .45]], [[-.15, .45], [.42, .95]], [[-.15, .45], [-.28, 1]], [[-.28, .92], [.42, .95]], [[.62, .4], [.4, 1.15]], [[-.62, .4], [-.28, .92]]]) b.pipe([[...p, 0], [...q, 0]], .035, c, 2); b.box(.32, .07, .18, .03, '#4a3a48', [-.3, 1.04, 0]); b.pipe([[.36, 1.18, -.24], [.44, 1.16, 0], [.36, 1.18, .24]], .03, '#4a3a48', 5); b.box(.55, .42, .5, .05, '#7cc6c0', [-.72, 1.02, 0]); b.box(.58, .07, .53, .02, CREAM, [-.72, 1.24, 0]); });
function gulayCorner() {
  const g = temp(new T.Group()); g.add(bake(b => { b.box(2.5, .82, 1.1, .06, '#8fcf6b', [0, .42, 0]); for (let i = 0; i < 7; i++) b.box(.3, .82, .04, .02, i % 2 ? '#7fbf5e' : '#a8dc8a', [-1.08 + i * .36, .42, -.56]); b.box(2.6, .1, 1.2, .04, WOOD, [0, .87, 0]); }));
  const c = counter(['kangkong', 'kamatis', 'talong', 'kalabasa'], { y: .92, z0: -.25, z1: .2, w: .62 }); c.rotation.y = PI; g.add(c); const s = sign(1.5, .36, 'GULAY', '#fff', '#4c8a4a', 100); s.position.set(0, .5, -.6); s.rotation.y = PI; g.add(s); g.position.set(2.1, 0, -4.1); return g;
}
let waiting = [];
const SHOPPERS = ['w1', 'w2', 'w3', 'joy', 'gino', 'nita', 'boyet', 'n11', 'n13', 'n12', 'n2', 'n14', 'n1', 'n9'];
// People walk in, buy something, and leave. Nobody has to be served by the player. More buzz brings more people.
function crowd(tick) {
  const n = Math.min(quality.tier > 1 ? 4 : 10, 4 + buzz()), ids = SHOPPERS.filter(id => !waiting.includes(id)).slice(0, n), go = ids.map((id, i) => { const m = temp(folk(id)); m.visible = false; return { m, t: -i * 1.7 - .5, i }; });
  let on = 1; hide = () => { on = 0; for (const c of go) c.m.visible = false; if (people.player) people.player.g.visible = false; for (const id of waiting) if (people[id]) people[id].g.visible = false; };
  during(dt => { if (on) for (const c of go) { c.t += dt; if (c.t < 0) continue; const gulay = S.ch === 4 && B().size > 5 && c.i % 3 === 2, side = c.i % 2 ? 1 : -1, X = gulay ? 1.6 : side * (.55 + (c.i >> 2) * .75), Z = (gulay ? -5.4 : -1.75) - (c.i >> 2) * .7, k = c.t, m = c.m; m.visible = true;
    if (k < 3) { m.position.set(side * 6 + (X - side * 6) * k / 3, Math.abs(Math.sin(k * 9)) * .06, Z); m.rotation.y = -side * PI / 2; } else if (k < 5.6) { m.position.set(X, 0, Z); m.rotation.y = 0; if (!c.paid && k > 4.4) { c.paid = 1; const b = tick(gulay), show = !$('round').classList.contains('off'), [x, y] = toScreen(V(X, 2.5, Z)); if (b.out) { if (show) ui.float(t('outF', { f: t(GOODS[b.k].n) }), x, y, 'sm'); } else { burst('coin', V(X, 1.6, Z + .9), 4, { v: 1.3 }); if (show) { snd('coin', c.i); ui.float('+₱' + b.p, x, y); } } } } else if (k < 9) { const q = (k - 5.6) / 3.4; m.position.set(X - side * q * 6.5, Math.abs(Math.sin(k * 9)) * .06, Z); m.rotation.y = -side * PI / 2; } else { c.t = -1.2 - c.i * .5; c.paid = 0; m.visible = false; } } });
}
// What this shopper wants. Things people look for more come up more often, and what ran out is really gone
function buyer(gulay) {
  const d = S.today, g = gross(), list = g.rows.filter(r => r.w && (S.ch === 3 || (r.k in FISH) !== gulay)), all = list.reduce((a, r) => a + r.w, 0), n = d.tick = (d.tick || 0) + 1; if (!all) return { p: 60, k: 'bangus' }; let x = (n * 7) % all, r = list[0]; for (const q of list) { if (x < q.w) { r = q; break; } x -= q.w; }
  const late = n > 6 && n % 2 && r.w > r.have; return late ? { out: 1, k: r.k } : { k: r.k, p: Math.round(VAL[r.k] / 4 / 5) * 5 + (n * 15) % 40 };
}
export function tasks() { // what waits for the player today. Decided once, then remembered.
  const d = S.today; if (d.todo) return d.todo; const ids = team(), n = ids.length, now = id => B().sk[id][B().jobs[id]], low = ids.filter(id => B().jobs[id] && now(id) < 5).sort((a, b) => now(a) - now(b))[0], todo = [];
  if (low) todo.push({ k: 'teach', id: low }); const talk = ids.filter(id => B().chat[id] < STAFF[id].chats.length).sort((a, b) => B().chat[a] - B().chat[b])[0]; if (talk) todo.push({ k: 'chat', id: talk });
  for (let i = 0; i < EVENTS.length; i++) { const e = EVENTS[(B().ev + i) % EVENTS.length]; if (e.job && !jobs().includes(e.job)) continue; B().ev = (B().ev + i) % EVENTS.length; const by = (e.job && holder(e.job)) || ids[(S.day + 1) % n]; todo.push({ k: 'ask', id: by, e: B().ev }); B().ev++; break; }
  if (S.cd > 1 && (S.wallet >= 200 || up('meal'))) todo.push({ k: 'treat' }); d.todo = todo; d.of = todo.length; save(); return todo;
}
const custs = () => S.ch === 3 ? dayList() : shopList();
function lay() { // fish on ice for when the player sells. The team already arranged it.
  if (S.ch > 3 || S.stock.length) return; const want = custs().flatMap(c => Array(c.n || 1).fill(Array.isArray(c.want) ? c.want[0] : c.want)); for (let i = 0; want.length < 9; i++) want.push([S.today.pick, 'bangus', 'hipon', 'galunggong', 'pusit', 'tilapia'][i % 6] || 'bangus');
  S.stock = want.slice(0, 9).map((sp, i) => ({ sp, kg: +((FISH[sp].kg[0] + FISH[sp].kg[1]) / 2 + (i % 2) * .1).toFixed(1), slot: (i * 4) % 9 })); save();
}
const WIDE = () => { const n = Math.min(1.6, Object.keys(B().up).length * .25 + buzz() * .06) + (B().size - 1) * .2; const v = S.ch === 4 ? { at: [.1, 1.05, -2.3], az: PI - .2, el: .27, w: 7.2 + n, up: -.03 } : { at: [-.1, 1.35, -1.3], az: PI - .16, el: .17 + n * .03, w: 5.9 + n, up: -.02 }; return wide() ? { ...v, el: v.el + .17, w: v.w * 1.4, h: 5.4 + n * .5, up: -.07 } : v; }; // the more there is to see, the wider the view
// The street side with the team in place, for a visit that starts from the view above
export function street() {
  stageReset(); front(); if (S.ch === 4 && B().size > 5) gulayCorner(); W.can.visible = true; for (const id of team()) { const [x, y, z, r] = POST[B().jobs[id]] || [0, 0, -3.2, PI], p = bring(id); p.g.position.set(x, y, z); p.g.rotation.y = r; } if (jobs().includes('drive')) { const b = temp(bike()); b.position.set(-1.75, 0, -3.5); b.rotation.y = .35; b.scale.setScalar(1.25); }
  const y = bring('player'); y.g.position.set(.1, 0, -4.1); y.g.rotation.y = PI - .3; waiting = []; hide = () => { if (people.player) people.player.g.visible = false; }; frame(WIDE(), 0);
}
export async function round() {
  if (S.view !== 'street' || ui.quiet) return store();
  await curtain(true); lay(); let tip = !S.today.seen;
  for (;;) {
    const todo = tasks(), gone = !S.today.re && S.today.of - todo.length >= Math.min(1, S.today.of) && short(level('sell')), cs = custs(), left = cs.length - S.at; stageReset(); front(); if (B().size > 5) gulayCorner(); W.can.visible = true; audio.mood('day'); mood(!todo.length ? 'gold' : todo.length < 3 ? 'day' : 'morning', 0);
    for (const id of team()) { const j = B().jobs[id], p = bring(id), [x, y, z, r] = POST[j] || [0, 0, -3.2, PI]; p.g.position.set(x, y, z); p.g.rotation.y = r; } if (jobs().includes('drive')) { const b = temp(bike()); b.position.set(-1.75, 0, -3.5); b.rotation.y = .35; b.scale.setScalar(1.25); } const y = bring('player'); y.g.position.set(...(S.ch === 4 ? [-.1, 0, -5.4] : [-1.5, 0, -3.4])); y.g.rotation.y = PI - .3; if (S.ch === 3 && jobs().includes('drive')) y.g.position.set(.1, 0, -4.1);
    waiting = []; if (left > 0) { const id = cs[S.at].id, c = bring(id); waiting = [id]; c.g.position.set(...(S.ch === 4 ? [.45, 0, -2.6] : [1.75, 0, -2.7])); c.g.rotation.y = PI - .35; }
    const all = sum(gross()), so = () => '₱' + num(S.today.sales + Math.round(all * Math.min(.94, .2 + .55 * (1 - todo.length / Math.max(1, S.today.of)) + Math.min(18, S.today.tick || 0) * .01) / 10) * 10); crowd(buyer);
    frame(WIDE(), 0); await curtain(false); if (tip) { tip = 0; S.today.seen = 1; } ui.tip(t(todo.length ? 'rdTip' : 'rdAll'));
    const seen = new Set, spots = []; for (const q of todo) { const who = q.id || 'player'; if (seen.has(who)) continue; seen.add(who); spots.push({ k: q.k, t: t('rd' + q.k[0].toUpperCase() + q.k.slice(1), { n: q.id ? nm(q.id) : '' }), html: q.k === 'treat' ? `<img alt="" src="${pic('saging')}">` : ICON[{ teach: 'star', chat: 'story', ask: 'ask' }[q.k]], at: () => spot(people[who].g, 2.35) }); }
    if (gone) spots.push({ k: 'more', c: 'out', t: t('rdMore', { f: t(GOODS[gone[0]].n) }), html: `<img alt="" src="${pic(gone[0])}"><em>+</em>`, at: () => spot(W.stall, 1.75) }); if (left > 0) spots.push({ k: 'sell', c: 'suki', t: t('rdSell'), html: PIC[cs[S.at].id] ? `<img alt="" src="${PIC[cs[S.at].id]}">` : ICON.coin, at: () => spot(people[cs[S.at].id].g, cs[S.at].id === 'tonton' ? 1.9 : 2.35) });
    const k = await ui.round({ spots, label: t('rdSo'), sum: so, close: t('rdClose'), extra: { k: 'grow', t: t('mkH') } }); ui.tip(''); if (k === 'close') return;
    if (k === 'grow') { await cheerGoals(); const got = await board(); if (got) { hide(); await unveil(got); } else await cheerGoals(); await curtain(true); continue; }
    if (k === 'more') { const [g, n] = gone, m = Math.min(2, n), y = await ui.ask(t('moreG', { n: gone[1], f: t(GOODS[g].n) }), [{ t: t('moreGY', { n: m }), v: 1 }, { t: t('moreGN'), v: 0 }]); S.today.re = 1; if (y) { S.today.crates[g] += m; const w = S.wallet; S.wallet = Math.max(0, w - 60); ui.cash(w, S.wallet); snd('whoosh'); burst('ice', V(0, 1.6, -1), 16, { wide: 2.4 }); snd('win'); ui.float(t('moreGo'), innerWidth / 2, innerHeight * .3, 'wide'); await wait(1300); } save(); await curtain(true); continue; }
    if (k === 'sell') { await curtain(true); stageReset(); await curtain(false); await sell(async n => n > 0 && await ui.ask(t('moreQ', { n }), [{ t: t('moreY'), v: 1 }, { t: t('moreN'), v: 0 }])); await curtain(true); continue; }
    const q = todo.find(x => x.k === k); await DO[k](q, people[q.id]); todo.splice(todo.indexOf(q), 1); if (q.k !== 'treat') count('visit'); await cheerGoals(); save(); await curtain(true);
  }
}
// The person steps out in front of the counter, and the camera comes closer
const close = async p => { hide(); const j = B().jobs[p.id], g = p.g.position, x = j === 'gulay' ? 2.1 : j === 'drive' ? -1.7 : S.ch === 4 ? -.1 : .35, z = j === 'gulay' ? -5.5 : j === 'drive' ? -4.7 : -2.5; g.set(x, 0, z); p.jump(.15); snd('pop', 2); p.g.rotation.y = PI - .05; frame({ at: [x, 1.45, z], az: PI - .05, el: .1, w: 3.3, up: .02 }, 750); await wait(600); };
let hide = () => 0;
const star = (id, j) => { const s = B().sk[id]; if (s[j] < 5) { s[j]++; (S.today.grew ||= []).push([id, j]); } snd('win'); platform.buzz([12, 30, 12]); ui.float(t('star', { n: nm(id), j: jn(j) }), innerWidth / 2, innerHeight * .3, 'wide'); save(); return wait(1300); };
export const DO = {
  async chat(q, p) { await close(p); p.wave(2); await beats(p, STAFF[q.id].chats[B().chat[q.id]++] || []); heart(q.id); burst('heart', at(p.g, 2.1), 7, { wide: .6 }); snd('heart'); await wait(700); },
  async ask(q, p) {
    await close(p); const e = EVENTS[q.e]; await say(p, e.q, {}, 'open', 'oh'); const a = await ui.ask('', e.a.filter(x => !x.cost || S.wallet >= x.cost + 100).map(x => ({ t: t(x.t), v: x })));
    if (a.cost) { const w = S.wallet; S.wallet -= a.cost; snd('coin'); ui.cash(w, S.wallet); } if (a.up) S.today.up = (S.today.up || 0) + a.up; if (a.love) { heart(q.id, a.love); burst('heart', at(p.g, 2.1), 6 * a.love, { wide: .7 }); snd('heart'); } else { burst('spark', at(p.g, 2), 8); snd('win'); } await say(p, a.r, {}, 'happy', 'open'); if (a.sk) await star(holder(a.sk) || q.id, a.sk);
  },
  async treat() {
    const c = up('meal') ? 0 : team().length * 25, y = await ui.ask(t(c ? 'treatQ' : 'treatF', { p: c }), [{ t: t('treatY'), v: 1 }, { t: t('treatN'), v: 0 }]); if (!y) return; const w = S.wallet; S.wallet -= c; ui.cash(w, S.wallet); snd('coin'); count('treat'); S.today.up = (S.today.up || 0) + .03; await me(MERIENDA[S.day % MERIENDA.length]);
    for (const id of team()) { const p = people[id]; p.face('happy', 'open'); p.jump(.3); snd('munch'); burst('heart', at(p.g, 2), 6, { wide: .5 }); heart(id); await wait(260); } await wait(900);
  },
  async teach(q) { const j = B().jobs[q.id]; await TEACH[j](q.id); await star(q.id, j); },
};
// A short lesson for each job. The player shows how, then the employee does it.
const lesson = async (id, open) => { await new Promise(open); ui.closeSheet(); snd('win'); const p = people[id]; await close(p); await say(p, 'gotIt', {}, 'happy', 'open'); p.jump(.3); };
const TEACH = {
  help: id => TEACH.sell(id),
  // Count the crates of one kind
  stock: id => lesson(id, done => {
    const ks = ['bangus', 'galunggong', 'tilapia', 'hipon'], f = ks[S.day % 4], c = [...Array(12)].map((_, i) => ks[(i * 7 + (i >> 1) + S.day) % 4]), of = c.filter(k => k === f).length; let n = 0;
    ui.sheet(`<h2>${t('cntH', { n: nm(id) })}</h2><p id="ctP">${t('cntS', { f: t(GOODS[f].n) })}</p><div class="cnt">${c.map((k, i) => `<button data-c="${i}" aria-label="${t(GOODS[k].n)}"><img alt="" src="${pic(k)}"></button>`).join('')}</div>`);
    $('card').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { if (b.className || n === of) return; if (c[b.dataset.c] !== f) return snd('soft'); b.className = 'ok'; b.insertAdjacentHTML('beforeend', `<b>${++n}</b>`); snd('pop', n + 1); platform.buzz(8); if (n === of) { snd('ding'); $('ctP').textContent = t('cntOk', { n }); setTimeout(done, 1300); } });
  }),
  // Give the right change. Going over is fine, just start again
  cash: id => lesson(id, done => {
    const [a, b] = [[135, 200], [260, 500], [78, 100], [345, 500], [183, 200]][S.day % 5], M = [100, 50, 20, 10, 5, 1]; let n = 0;
    const draw = () => { const ok = n === b - a; ui.sheet(`<h2>${t('chgH')}</h2><p>${ok ? t('chgOk') : t('chgS', { a, b })}</p><div class="chg"><span>${t('chgN')}</span><b class="${ok ? 'ok' : n > b - a ? 'over' : ''}">₱${n}</b></div><div class="mny">${M.map(m => `<button data-c="${m}" class="${m > 10 ? 'bill' : 'coin'}" ${ok ? 'disabled' : ''}>₱${m}</button>`).join('')}</div><button class="btn ${ok ? 'mango' : 'cream'} wide" id="cgB">${t(ok ? 'doneB' : 'undo')}</button>`);
      $('card').querySelectorAll('[data-c]').forEach(x => x.onclick = () => { n += +x.dataset.c; snd('coin'); platform.buzz(8); if (n === b - a) snd('ding'); draw(); }); $('cgB').onclick = () => { if (ok) return done(); n = 0; snd('soft'); draw(); }; }; draw();
  }),
  async clean(id) { await curtain(true); stageReset(); mood('day', 0); W.board.visible = W.tabo.visible = true; W.ice.visible = W.tray.visible = S.ch < 4; const p = bring(id); p.g.position.set(1.15, .3, -1.75); frame({ at: [0, 1.5, -.9], az: 0, el: .27, w: 3.6, h: 4.4, up: .04 }, 0); await curtain(false); await ui.say(t('townN'), t('teachClean', { n: nm(id) }), '#8a6a5a'); const m = temp(fishMesh('tilapia')); m.position.set(-.6, 1.3, .6); m.rotation.set(LIE, 0, 0); await cleanFish({ c: {} }, m, 'tilapia'); frame({ at: [.6, 1.6, -1], az: 0, el: .2, w: 3.2, up: .02 }, 700); await wait(400); await say(p, 'gotIt', {}, 'happy', 'open'); p.jump(.25); },
  async gulay(id) { await curtain(true); stageReset(); mood('day', 0); const p = bring(id); p.g.position.set(1.15, .3, -1.75); frame({ at: [0, 1.5, -.9], az: 0, el: .27, w: 3.6, h: 4.4, up: .04 }, 0); await curtain(false); await ui.say(t('townN'), t('teachGulay', { n: nm(id) }), '#8a6a5a'); await PLAY.bundle(); frame({ at: [.6, 1.6, -1], az: 0, el: .2, w: 3.2, up: .02 }, 700); await wait(400); await say(p, 'gotIt', {}, 'happy', 'open'); p.jump(.25); },
  async sell(id) {
    const n = B().les = ((B().les ?? -1) + 1) % LESSON.length, l = LESSON[n], who = ['nita', 'joy', 'boyet', 'gino'][n % 4]; await goSet('aisle', ['player']); people.player.g.visible = false; const p = bring(id), c = bring(who); p.g.position.set(-.95, 0, -1.9); p.g.rotation.y = .55; c.g.position.set(3.6, 0, -1.9); await c.walk(V(.95, 0, -1.9), 900); tween(c.g.rotation, { y: -.55 }, 200);
    await say(c, l.c, {}, 'open', 'oh'); const mix = l.a.map((a, i) => ({ t: t(a), v: [i, a] })); mix.push(...mix.splice(0, n % 3)); const [i, a] = await ui.ask(t('teachSell', { n: nm(id) }), mix.map(x => ({ ...x, c: 'cream' }))); await say(p, a, {}, 'happy', 'open'); ui.float(t(i ? 'teachOk' : 'teachBest'), innerWidth / 2, innerHeight * .3, 'wide'); c.face('happy', 'open'); c.jump(.25); burst(i ? 'spark' : 'heart', at(c.g, 2), 9, { wide: .8 }); if (!i) heart(id); snd('heart'); await wait(1000);
  },
  // Plan a delivery on a little map: any order works
  drive(id) {
    return new Promise(done => {
      const seed = S.day % 3, P = [[[60, 60], [150, 45], [245, 80], [210, 185]], [[55, 120], [120, 40], [235, 60], [250, 170]], [[80, 45], [185, 90], [260, 45], [95, 150]]][seed], home = [150, 235], col = ['#f27d6b', '#ffcf5e', '#7fb4ea', '#c3a5e2'], got = [], len = q => q.reduce((a, i, k) => { const p = k ? P[q[k - 1]] : home; return a + Math.hypot(P[i][0] - p[0], P[i][1] - p[1]); }, 0);
      const perm = a => a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r])), best = Math.min(...perm([0, 1, 2, 3]).map(len));
      const draw = () => { const ok = got.length === 4; ui.sheet(`<h2>${t('mapH')}</h2><p>${ok ? t(len(got) < best * 1.12 ? 'mapBest' : 'mapOk') : t('mapS')}</p><svg class="map" viewBox="0 0 300 270"><path d="M0 205Q80 180 150 210T300 215M150 270V120Q150 90 60 95M150 120Q240 130 300 110" fill="none" stroke="#f3e2bd" stroke-width="22"/><circle cx="25" cy="25" r="20" fill="#8fcf6b"/><circle cx="275" cy="250" r="24" fill="#8fcf6b"/><circle cx="30" cy="245" r="18" fill="#8fcf6b"/><path d="M${[home, ...got.map(i => P[i])].map(p => p.join(' ')).join('L')}" fill="none" stroke="#e2604f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 11"/><g transform="translate(150 235)"><rect x="-26" y="-12" width="52" height="24" rx="4" fill="#fff3df" stroke="#4a2c3a" stroke-width="2.500"/><path d="M-30-12h60l-7-15h-46z" fill="#1f8a8c" stroke="#4a2c3a" stroke-width="2.500" stroke-linejoin="round"/></g>${P.map((p, i) => `<g data-r="${i}" transform="translate(${p})"><circle r="32" fill="transparent"/><rect x="-17" y="-4" width="34" height="25" rx="3" fill="#fff3df" stroke="#4a2c3a" stroke-width="2.500"/><path d="M-23-3 0-24 23-3z" fill="${col[i]}" stroke="#4a2c3a" stroke-width="2.500" stroke-linejoin="round"/>${got.includes(i) ? `<circle cy="9" r="12" fill="#1f8a8c"/><text y="15" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${got.indexOf(i) + 1}</text>` : ''}</g>`).join('')}</svg>${ok ? `<button class="btn mango wide" id="mpG">${t('mapGo')}</button>` : ''}`);
        $('card').querySelectorAll('[data-r]').forEach(g => g.onclick = () => { const i = +g.dataset.r; if (got.includes(i)) return; got.push(i); snd('pop', got.length + 2); platform.buzz(8); if (got.length === 4) snd('ding'); draw(); }); if (ok) $('mpG').onclick = async () => { ui.closeSheet(); snd('whoosh'); const p = people[id]; await close(p); await say(p, 'gotIt', {}, 'happy', 'open'); p.jump(.3); done(); }; }; draw();
    });
  },
};
