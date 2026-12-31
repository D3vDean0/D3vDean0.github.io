// 3 and 4. Selling: each customer in turn, with the two suki and their stories.
import { S, ui, $, t, V, T, W, frame, mood, temp, fishMesh, hop, wait, tween, snd, burst, at, spot, LIE, audio, SLOTS, pick, rub, bring, say, platform, squash, grow, toScreen, FISH, sitFish, people } from './kit.js';
import { BOARD, SCALE, brush, wrapper, STAND } from '../world/market.js';
import { skin, daing } from '../world/fish.js';
import { save, left, heart, script } from '../core/state.js';
import { STALL_FREE, FREE_BYE, PIECE } from '../data/story.js';
import { haggle } from './haggle.js';
import { beats, tidy } from './beats.js';
import { callOut, roadList } from './road.js';
import { tags } from './morning.js';
import { shop } from './shop.js';
const FRONT = { at: [0, 1.5, -.9], az: 0, el: .27, w: 3.35, h: 4.4, up: .04 }, ICE = { at: [0, 1.15, .1], az: 0, el: .62, w: 4.2, h: 4.6, up: -.09 }, WEIGH = { at: [-1.62, 1.5, 2.5], az: .1, el: .3, w: 2.1, h: 2.5, up: .05 }, WORK = { at: [0, 1.05, 1.9], az: 0, el: .8, w: 3.15, h: 3.2, up: -.15 };
const most = list => list.map(k => [left(k), k]).sort((a, b) => b[0] - a[0])[0][1];
// Who comes, in order. talk() runs before the order, end() while paying.
const LIST = {
  1: [
    { id: 'dindo', want: () => 'tilapia', hello: 'dindo1', haggle: 'dindo1h', clean: 1, bye: 'dindo1b' },
    { id: 'lola', open: ['bangus', 'tilapia'], clean: 1, story: lola1, bye: 'lola1b', suki: 1 },
    { id: 'weng', want: () => 'galunggong', hello: 'weng1', haggle: 'weng1h', bye: 'weng1b' },
    { id: 'tonton', want: () => 'galunggong', clean: 1, story: ton1, bye: 'ton1b', suki: 1 },
    { id: 'bebang', want: () => most(['tilapia', 'bangus']), n: 2, hello: 'beb1', haggle: 'beb1h', bye: 'beb1b' }],
  2: [
    { id: 'dindo', daing: 1, want: () => 'tilapia', hello: 'dindo2n', bye: 'dindo2b' },
    { id: 'lola', want: () => (S.suki.lola.mem.fish === 'tilapia' ? 'bangus' : 'tilapia'), clean: 1, story: lola2, bye: 'lola2b', suki: 1 },
    { id: 'weng', want: () => 'galunggong', hello: 'weng2', clean: 1, bye: 'weng2b' },
    { id: 'tonton', want: () => 'galunggong', clean: 1, story: ton2, bye: 'ton2b', suki: 1 },
    { id: 'bebang', want: () => most(['bangus', 'tilapia']), n: 2, hello: 'beb2', haggle: 'beb2h', bye: 'beb2b' }],
};
// Story days name their customers; free days pick from everyone you know
const ALL = ['bangus', 'tilapia', 'galunggong'];
export function dayList() {
  if (S.ch === 1) return roadList(); const d = script(); if (d?.old) return LIST[d.old]; if (d) return d.list; if (S.ch === 3) ALL.splice(0, 9, 'bangus', 'galunggong', 'hipon', 'pusit', 'tilapia');
  const ids = ['dindo', 'joy', 'lola', 'boyet', 'weng', 'tonton', 'bebang', 'nita'], n = S.cd;
  return [0, 1, 2, 3, 4].map(i => { const id = ids[(n * 3 + i) % 8]; return { id, daing: id === 'dindo', want: [ALL[(i + n) % ALL.length], ALL[(i + n + 1) % ALL.length]], n: i === 2 || id === 'bebang' ? 2 : 1, clean: i % 3 === 1 && (S.ch < 3 || !FISH[ALL[(i + n) % 5]].mesh && !FISH[ALL[(i + n + 1) % 5]].mesh), suki: id === 'lola' || id === 'tonton', hello: STALL_FREE[id][(n + i) % 2], haggle: i % 2 === 0 && id !== 'tonton' ? ['Discount, my friend?', 'Tawad po, suki?'] : 0, bye: FREE_BYE[(n + i) % 3] }; });
}
// Turns the scenes written in data/story.js into the steps a customer goes through
const tale = tl => async (x, step, price) => { if (tl[step]) { ui.tip(''); await beats(x.p, tl[step], { f: t(x.sp), s: t(S.suki.lola.mem.sour || 'sampalok') }); } if (step === 'price') return x.c.id === 'lola' || x.c.id === 'weng' ? Math.round(price * (x.sp === 'mayamaya' ? .7 : .92)) : price; };
export async function sell(more) { // more: asked after each customer in the team days, so the player can stop any time
  if (S.ch > 3) return shop(more);
  const road = S.ch === 1, d = script(); W.board.visible = true; W.tabo.visible = !road; if (road) W.rain.visible = !!d?.rain; mood(d?.rain ? 'rain' : 'morning', 0); audio.mood('day'); frame(FRONT, 0); S.stock.forEach((f, i) => { if (!f.gone) { if (!(f.slot >= 0)) f.slot = i; sitFish(f, f.slot); } }); if (!road) tags(); if (S.suki.tonton.mem.met2) W.drawing.visible = true;
  const list = dayList(), wet = d?.rain; if (S.at > 1 && !wet) mood('day', 0);
  for (; S.at < list.length;) { if (S.at === 2 && !wet) mood('day', 6000); if (S.at === list.length - 1 && !wet) mood('gold', 9000); await serve(list[S.at]); if (more && !await more(list.length - S.at)) return; }
}
async function serve(c) {
  if (c.tale) c = { ...c, story: tale(c.tale) }; const road = S.ch === 1, p = road ? await callOut(c) : bring(c.id), kid = c.id === 'tonton', box = kid ? .66 : .36, side = S.at % 2 ? 1 : -1; if (!road) p.g.position.set(side * 3.6, 0, -2.4); ui.tip(''); frame({ ...FRONT, ...(kid ? { at: [0, 1.5, -.9], w: 2.9 } : {}) }, 900); await p.walk(V(0, box, STAND.z), 1500); tween(p.g.rotation, { y: 0 }, 200); snd('soft'); await wait(150);
  const ctx = { p, c, sp: road ? 'tilapia' : Array.isArray(c.want) ? most(c.want) : typeof c.want === 'string' ? c.want : c.want?.(), n: c.n || 1, clean: c.clean };
  if (c.daing && S.daing > 0) return sellDaing(ctx);
  if (Array.isArray(c.want) && ctx.n > 1 && left(ctx.sp) < 2) ctx.sp = most(ALL);
  if (c.story) { await c.story(ctx, 'hello'); await tidy(); } else { p.wave(2); await say(p, c.hello, { f: t(ctx.sp) }, 'open', 'open'); if (c.more) await beats(p, c.more); }
  if (ctx.sp && !left(ctx.sp)) { const alt = most(['bangus', 'tilapia', 'galunggong', 'hipon', 'pusit']); if (!left(alt)) { await say(p, 'soldout', {}, 'happy'); S.at++; save(); await leave(ctx); return; } await say(p, 'soldout'); ctx.sp = alt; } ctx.n = Math.min(ctx.n, ctx.sp ? left(ctx.sp) : 1);
  // choose from the ice
  W.scale.visible = !road; frame(ICE, 700); const got = [];
  while (got.length < ctx.n) {
    ui.tip(road ? t('tapbil', { n: ctx.n - got.length }) : ctx.sp ? t('tapfish', { n: ctx.n - got.length, f: t(ctx.sp) }) : t('tapany')); const all = S.stock.filter(f => !f.gone && !got.includes(f)), good = f => ctx.sp ? f.sp === ctx.sp : c.open.includes(f.sp), m = await pick(all.map(f => f.m), { guide: all.findIndex(good), r: 62 });
    if (!good(m.f)) { snd('back'); await hop(m, m.position.clone(), 260, .25); if (c.open) { frame(FRONT, 500); await say(p, 'lola1no', {}, 'happy'); W.scale.visible = true; frame(ICE, 500); } else ui.float(t('notthat', { f: t(ctx.sp) }), innerWidth / 2, innerHeight * .3, 'wide'); continue; }
    ctx.sp = m.f.sp; got.push(m.f); snd('pop', got.length + 2); burst('ice', at(m), 6, { wide: .7 }); await hop(m, V(-.35 + got.length * .25, 1.5, 1.2), 340, .5);
  }
  ui.tip(''); if (c.open) { frame(FRONT, 600); await c.story(ctx, 'fish'); }
  let price = road ? await byPiece(got) : await weigh(ctx, got); if (c.haggle) price = await haggle(ctx, price, got); else if (c.story) price = await c.story(ctx, 'price', price);
  if (ctx.clean && !FISH[ctx.sp].mesh) await cleanFish(ctx, got[0].m, ctx.sp); await wrap(ctx, got, price);
  got.forEach(f => { f.gone = 1; }); if (!road) tags(); S.today.sold += got.length; heart(c.id); await pay(ctx, price); if (c.suki) { burst('heart', at(p.g, 2), 7, { wide: .5 }); snd('heart'); platform.buzz(15); } save(); await leave(ctx);
}
async function sellDaing({ p, c }) {
  const n = S.daing, price = n * 60; const later = S.cd > 2; p.wave(2); if (later) { await say(p, c.hello, {}, 'happy', 'open'); if (c.more) await beats(p, c.more); } await say(p, later ? 'daing3' : 'dindo2', { n }, 'happy', 'open'); heart(c.id); const ds = Array.from({ length: n }, (_, i) => { const d = temp(daing()); d.position.set((i - (n - 1) / 2) * .5, 1.12, 1.95); d.rotation.set(LIE, 0, .3); return d; }); W.scale.visible = false; frame(WORK, 700); await wait(500); const ctx = { p, c: { ...c, bye: later ? c.bye : 'dindo2b' }, sp: 'daing' }; await wrap(ctx, ds.map(m => ({ m })), price); S.daing = 0; S.today.sold += n; await pay(ctx, price); save(); await leave(ctx);
}
async function byPiece(got) { // no scale yet, so one price for each fish
  snd('ding'); const price = got.length * PIECE; frame(FRONT, 500); ui.bill(`<b>₱${price}</b><span>${t('pieces', { n: got.length, r: PIECE })}</span>`); await ui.act(t('tell')); ui.bill(null); return price;
}
async function weigh(ctx, got) {
  frame(WEIGH, 750); let kg = 0; for (const [i, f] of got.entries()) { kg += f.kg; f.m.rotation.set(LIE, 0, 0); await hop(f.m, V(SCALE.x + (i - (got.length - 1) / 2) * .06, SCALE.y + .97 + i * .13, SCALE.z + (i - (got.length - 1) / 2) * .16), 480, .55); f.m.scale.setScalar(.82); snd('slap'); snd('creak'); burst('drop', at(f.m), 5); squash(f.m, .1); tween(W.pan.position, { y: .96 - kg * .05 }, 120); needle(kg); }
  await wait(1050); snd('ding'); kg = +kg.toFixed(1); const r = FISH[ctx.sp].sell, tired = got.some(f => f.tired), price = Math.round(got.reduce((s, f) => s + f.kg * r * (f.tired ? .7 : 1), 0));
  ui.bill(`<b>₱${price}</b><span>${kg} kg × ₱${r}</span>${tired ? `<em>${t('tiredprice')}</em>` : ''}`); await ui.act(t('tell')); ui.bill(null); return price;
}
function needle(kg) { const a = { v: W.needle.rotation.z }, to = -kg / 2 * Math.PI * 2; return tween(a, { v: 1 }, 1000, 'lin', (() => { const from = a.v; a.v = 0; let k = 0; return () => { k = a.v; W.needle.rotation.z = to + (from - to) * Math.exp(-k * 6) * Math.cos(k * 22); }; })()); }
export async function cleanFish(ctx, m, sp) {
  const K = 1.95, b = temp(brush()), n = 34, d = new T.Object3D(); ui.tip(''); W.scale.visible = false; frame(WORK, 750); m.scale.setScalar(.82); hop(m, V(BOARD.x, BOARD.y + .2, BOARD.z), 520, .7); await tween(m.scale, { x: K, y: K, z: K }, 520); snd('slap'); burst('drop', at(m), 8, { wide: 1.2 }); squash(m, .08); b.visible = false;
  const sc = new T.InstancedMesh(new T.CircleGeometry(.05, 9), new T.MeshLambertMaterial({ color: '#d5e8ee', emissive: '#6f98ab', emissiveIntensity: .3, transparent: true, opacity: .88, side: T.DoubleSide }), n), pts = []; for (let i = 0; i < n; i++) { const u = .33 + (i % 9) / 9 * .5 + (Math.floor(i / 9) % 2) * .028, v = -.55 + Math.floor(i / 9) * .38, q = skin(sp, u, v); d.position.set(q[0], q[1], q[2] + .006); d.rotation.set(-v * .9, .25, 0); d.scale.setScalar(sp === 'galunggong' ? .72 : 1); d.updateMatrix(); sc.setMatrixAt(i, d.matrix); pts.push(V(...q)); } m.add(sc); m.updateMatrixWorld(true);
  const w = pts.map(q => q.clone().applyMatrix4(m.matrixWorld)), on = new Set(w.keys()), zero = new T.Matrix4().makeScale(0, 0, 0); ui.tip(t('scrub')); let cnt = 0;
  await rub(b, { y: BOARD.y + .45, guide: () => { const k = [...on][0]; return k === undefined ? null : toScreen(w[k]); }, onMove(p, q, v) { if (q) b.rotation.z = Math.sin(performance.now() / 45) * .08; for (const i of on) { const [x, y] = toScreen(w[i]); if (Math.hypot(x - p.x, y - p.y) < 40) { on.delete(i); sc.setMatrixAt(i, zero); sc.instanceMatrix.needsUpdate = true; burst('scale', w[i], 2); snd('scrub', cnt++); if (cnt % 4 === 0) platform.buzz(6); } } return on.size <= 2; } });
  for (const i of on) burst('scale', w[i], 2); sc.removeFromParent(); b.removeFromParent(); if (ctx.c.story) await ctx.c.story(ctx, 'work');
  ui.tip(t('rinse')); await pick([W.tabo], { r: 130, dy: .2 }); ui.tip(''); const home = W.tabo.position.clone(); await hop(W.tabo, V(.5, 1.95, 1.75), 320, .3); snd('splash'); tween(W.tabo.rotation, { z: 1.3 }, 260); for (let i = 0; i < 7; i++) { burst('drop', V(.15 - i * .12, 1.55, 1.95), 7, { wide: .5 }); burst('bubble', V(-.6 + i * .2, 1.4, 1.95), 2, { wide: .5 }); await wait(75); } tween(W.tabo.rotation, { z: 0 }, 220); hop(W.tabo, home, 380, .3); burst('spark', at(m, .2), 10, { wide: 1.8, deep: .5 }); snd('ding'); const [x, y] = spot(m); ui.float(t('clean'), x, y - 90); squash(m, .07); await wait(550);
}
async function wrap(ctx, got, price) {
  W.scale.visible = false; frame(WORK, 600); const g = temp(wrapper()); g.position.set(0, BOARD.y + .07, 5); await Promise.all(got.map((f, i) => hop(f.m, V((i - (got.length - 1) / 2) * .15, BOARD.y + .6, BOARD.z + (i - (got.length - 1) / 2) * .25), 260, .2))); snd('paper'); await tween(g.position, { z: BOARD.z }, 380, 'out');
  await Promise.all(got.map(async (f, i) => { tween(f.m.scale, { x: 1.25, y: 1.25, z: 1.25 }, 220); await hop(f.m, V((i - (got.length - 1) / 2) * .12, BOARD.y + .17 + i * .06, BOARD.z + (i - (got.length - 1) / 2) * .28), 260, .1); })); snd('slap'); ui.tip(t('wrap1'));
  const mark = s => { const o = new T.Object3D(); o.position.set(s * 1.05, .1, 0); g.add(o); return o; }, L = mark(-1), R = mark(1), C = mark(0), todo = [L, R]; while (todo.length) { const m = await pick(todo, { r: 120 }); todo.splice(todo.indexOf(m), 1); const i = m === L ? 0 : 1; snd('paper'); platform.buzz(8); await tween(g.flaps[i].rotation, { z: i ? 2.45 : -2.45 }, 340, 'back'); }
  await pick([C], { r: 220 }); ui.tip(''); snd('paper'); snd('tie'); burst('dust', at(g, .2), 10, { wide: 1.2 }); got.forEach(f => { f.m.visible = false; }); g.children.forEach(o => { o.visible = o === g.pack; }); g.pack.visible = true; g.pack.scale.setScalar(.7); await grow(g.pack, 1, 320); platform.buzz(12);
  frame({ ...FRONT, ...(ctx.p.id === 'tonton' ? { at: [0, 1.5, -.9], w: 2.9 } : {}) }, 700); tween(g.scale, { x: .5, y: .5, z: .5 }, 500); snd('whoosh'); await hop(g, V(0, 1.2, -.95), 560, .7); ctx.pack = g; const { p } = ctx; tween(p.armR.rotation, { x: -1.3, z: .1 }, 200); tween(p.armL.rotation, { x: -1.3, z: -.1 }, 200); await wait(200); snd('pop', 4); const hold = new T.Vector3(0, .42, .42); p.inn.attach(g); g.rotation.set(0, 0, 0); await tween(g.position, { x: hold.x, y: hold.y, z: hold.z }, 220); ctx.gifts?.forEach(g => g.removeFromParent());
}
export async function pay({ p, c }, price) {
  const a = S.wallet; S.at++; S.wallet += price; S.earned += price; S.today.sales += price; p.face('happy', 'smile'); const n = Math.min(6, 2 + (price / 50 | 0)); for (let i = 0; i < 3; i++) { snd('coin', i); burst('coin', V(1.98, 1.35, 1.02), n, { v: 1.5 }); await wait(90); } squash(W.can, .15); platform.buzz([10, 30, 10]); const [x, y] = toScreen(V(1.7, 1.7, 1)); ui.float('+₱' + price, x, y, 'money'); ui.cash(a, S.wallet); ui.goal(); await say(p, c.bye, { f: t(S.stock.at(-1)?.sp || 'daing') }, 'happy', 'open');
}
export async function leave({ p, c }) { if (c.suki) p.wave(2).then(() => 0); await wait(c.suki ? 500 : 80); await p.walk(V((S.at % 2 ? 1 : -1) * 4.4, 0, -2.5), 1400); p.gone(); delete people[c.id]; }

// ---------- The two suki
async function lola1(x, step, price) {
  const { p } = x, m = S.suki.lola.mem;
  if (step === 'hello') { await say(p, 'lola1', {}, 'happy'); await say(p, 'lola1a'); }
  if (step === 'fish') { m.fish = x.sp; await say(p, 'lola1y', { f: t(x.sp) }, 'happy', 'open'); }
  if (step === 'price') { frame(FRONT, 600); await wait(300); const lo = Math.round(price * .92), v = await ui.ask(t('lola1p'), [{ t: t('sukip', { p: lo }), v: lo }, { t: t('fair', { p: price }), v: price }]); m.kind = v === lo; if (m.kind) { heart('lola'); burst('heart', at(p.g, 2), 5, { wide: .4 }); snd('heart'); } await say(p, m.kind ? 'lola1s' : 'lola1f', {}, 'happy'); return v; }
  if (step === 'work') { ui.tip(''); await say(p, 'lola1q'); m.sour = await ui.ask('', [{ t: t('sampalok'), v: 'sampalok' }, { t: t('bayabas'), v: 'bayabas' }, { t: t('miso'), v: 'miso', c: 'coral' }]); await say(p, 'lola1r', { s: t(m.sour) }, 'happy'); heart('lola'); }
}
async function lola2(x, step, price) {
  const { p } = x, m = S.suki.lola.mem;
  if (step === 'hello') { p.wave(2); await say(p, 'lola2', { f: t(m.fish || 'bangus'), s: t(m.sour || 'sampalok').toLowerCase() }, 'happy', 'open'); burst('heart', at(p.g, 2), 4); snd('heart'); await say(p, 'lola2a', {}, 'happy'); await say(p, 'lola2q', { f: t(x.sp) }); }
  if (step === 'price') return Math.round(price * .92);
  if (step === 'work') { ui.tip(''); await ui.ask('', [{ t: t('lolaY'), v: 1 }, { t: t('lolaY2'), v: 2 }]); await say(p, 'lola2r', {}, 'happy'); m.met2 = 1; heart('lola'); }
}
async function ton1(x, step, price) {
  const { p } = x, m = S.suki.tonton.mem;
  if (step === 'hello') { p.head.rotation.x = .2; await say(p, 'ton1', {}, 'shy', 'flat'); await say(p, 'ton1a', {}, 'shy', 'oh'); m.how = await ui.ask(t('tonQ'), [{ t: t('ton1w'), v: 'wait' }, { t: t('ton1l'), v: 'read' }]); tween(p.head.rotation, { x: 0 }, 400); p.jump(.08); await say(p, m.how === 'wait' ? 'ton1rw' : 'ton1rl', {}, 'open', m.how === 'wait' ? 'smile' : 'open'); }
  if (step === 'price') { frame({ ...FRONT, at: [0, 1.5, -.9], w: 2.9 }, 600); await wait(300); for (let i = 0; i < 3; i++) { snd('coin', i); await wait(170); } await say(p, 'ton1c', {}, 'shy', 'oh'); m.owe = await ui.ask('', [{ t: t('ton1free'), v: 0 }, { t: t('ton1owe'), v: 1, }]); heart('tonton'); burst('heart', at(p.g, 1.7), 5); snd('heart'); await say(p, m.owe ? 'ton1ro' : 'ton1rf', {}, 'happy', 'open'); return price - 5; }
}
async function ton2(x, step, price) {
  const { p } = x, m = S.suki.tonton.mem;
  if (step === 'hello') { p.wave(4); p.jump(.3); await say(p, 'ton2', {}, 'happy', 'open'); await say(p, 'ton2q', { f: t(x.sp) }, 'open', 'open'); }
  if (step === 'price') { frame({ ...FRONT, at: [0, 1.5, -.9], w: 2.9 }, 600); await wait(300); if (m.owe) { snd('coin'); m.paid = 1; S.wallet += 5; ui.cash(S.wallet - 5, S.wallet); } await say(p, m.owe ? 'ton2o' : 'ton2f', {}, 'happy', 'open'); W.drawing.visible = true; burst('spark', at(W.drawing), 8); snd('win'); await ui.ask('', [{ t: t('tonP'), v: 1 }, { t: t('tonP2'), v: 2 }]); await say(p, 'ton2r', {}, 'happy', 'open'); m.met2 = 1; heart('tonton', 2); return price; }
}
