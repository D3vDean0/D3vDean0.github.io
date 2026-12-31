// 5. Closing: wash, make daing, feed Tagpi, choose one decoration. Then the evening card.
import { S, ui, $, t, V, T, W, frame, mood, temp, hop, wait, tween, snd, burst, at, spot, LIE, audio, SLOTS, pick, rub, during, platform, squash, grow, toScreen, sitFish, fishMesh, daing, backView, bring, input, FISH } from './kit.js';
import { TABLE } from './morning.js';
import { grime, sponge, CATSPOT, DECOR, BOARD } from '../world/market.js';
import { save, script, scripted, ready, nextScript } from '../core/state.js';
import { GOAL, CHAPTER, FREE_HINT, WHO } from '../data/story.js';
import { roadEvening, finale1, TREE, ising } from './road.js';
import { finale2 } from './eight.js';
import { sunAt, people } from './kit.js';
import { PIC } from '../core/ui.js';
import { run } from './acts.js';
import { shelf } from './shop.js';
import { settle, bossRows, bossNote } from './boss.js';
import { board, unveil, report, tomorrowHint, cheerGoals } from './grow.js';
import { opening } from './store.js';
import { weeks, PROFIT, PAY, LAST, toPay, peso, num } from '../data/goals.js';
const OUT = { at: [.15, 1.55, -.6], az: Math.PI - .42, el: .16, w: 5.4, h: 6.6, up: .02 };
export async function close() {
  if (S.ch === 1) { mood('gold', 0); W.can.visible = false; if (S.at < 1 && S.cd > 1) { await feed(); S.at = 1; save(); } W.can.visible = true; return roadEvening(); }
  const pm = script()?.pm;
  if (S.at >= 10) { if (pm) await run(pm, 10); return; }
  if (S.ch > 2) { mood('gold', 0); audio.mood('day'); if (S.ch > 3) shelf(); else W.scale.visible = false; W.can.visible = true; if (S.at < 3) { await feed(); S.at = 3; save(); } if (S.ch < 5) await expand(); else if (Object.keys(DECOR).some(k => !S.decor.includes(k))) await decorate(); if (pm) { S.at = 10; save(); await run(pm, 10); } return; }
  mood('gold', 0); audio.mood('day'); frame(TABLE, 0); W.board.visible = W.tabo.visible = false; W.scale.visible = false; const rest = S.stock.filter(f => !f.gone); rest.forEach(f => sitFish(f, f.slot)); W.cat.home();
  if (S.at < 1) { await dry(rest); S.at = 1; save(); } if (S.at < 2) { await wash(); S.at = 2; save(); } else W.ice.visible = false; if (S.at < 3) { await feed(); S.at = 3; save(); } await decorate(); if (pm) { S.at = 10; save(); await run(pm, 10); }
}
async function dry(rest) {
  if (!rest.length) { ui.tip(t('c2n')); snd('win'); burst('spark', V(0, 1.5, 0), 12, { wide: 3 }); await wait(1800); ui.tip(''); return; }
  W.bilao.visible = true; W.bilao.scale.setScalar(.01); grow(W.bilao, 1.15); ui.tip(t('c2')); let n = 0; const ms = rest.map(f => f.m); while (ms.length) { const m = await pick(ms, { r: 90 }); ms.splice(ms.indexOf(m), 1); snd('pop', n); const a = n * 2.1, to = V(Math.cos(a) * .48, 1.12 + n * .015, 1.95 + Math.sin(a) * .42); await hop(m, to, 440, .7); m.visible = false; const d = temp(daing()); d.position.copy(to); d.rotation.set(LIE, 0, a); d.scale.setScalar(.3); snd('slap'); burst('spark', to, 7); grow(d, .92); squash(W.bilao, .05); platform.buzz(8); n++; rest.find(f => f.m === m).gone = 1; (dry.ds ||= []).push(d); }
  S.daing += n; S.today.daing = n; ui.tip(t('c2d', { n })); snd('win'); save(); await wait(1700); ui.tip(''); for (const d of dry.ds) tween(d.position, { z: 5 }, 500, 'in'); dry.ds = []; await tween(W.bilao.position, { z: 5 }, 500, 'in'); W.bilao.visible = false; W.bilao.position.z = 1.95;
}
async function wash() {
  snd('ice'); burst('ice', V(0, 1.2, 0), 20, { wide: 3 }); W.ice.visible = false; W.tags.clear(); const sp = temp(sponge()), gs = Array.from({ length: 8 }, (_, i) => { const g = temp(grime(i)); g.position.set([-1.45, -.5, .55, 1.4, -1, .1, 1.05, -1.6][i], .995, [-.55, -.35, -.6, -.25, .3, .5, .55, .75][i]); g.rotation.y = i; g.left = 1; return g; }); sp.visible = false; ui.tip(t('c1')); let q = 0; frame({ ...TABLE, at: [0, 1, .25] }, 500);
  await rub(sp, { y: 1.0, guide: () => { const g = gs.find(o => o.left > 0); return g && spot(g); }, onMove(p, w, v) { if (v < 1 || !w) return false; sp.rotation.y = Math.sin(performance.now() / 90) * .25; if (++q % 3 === 0) { burst('bubble', V(w.x, 1.12, w.z), 1, { wide: .4 }); snd(q % 6 ? 'scrub' : 'bubble', q); } for (const g of gs) if (g.left > 0 && Math.hypot(g.position.x - w.x, g.position.z - w.z) < .46) { g.left -= v / 210; g.scale.setScalar(Math.max(.001, .35 + g.left * .65)); if (g.left <= 0) { g.visible = false; snd('pop', gs.filter(o => o.left <= 0).length); burst('spark', at(g, .1), 6); platform.buzz(8); } } return gs.every(g => g.left <= 0); } });
  sp.removeFromParent(); ui.tip(''); snd('splash'); for (let i = 0; i < 9; i++) { burst('drop', V(-1.8 + i * .45, 1.2, .1), 7, { wide: .6, deep: 1.4 }); await wait(45); } burst('spark', V(0, 1.3, 0), 14, { wide: 3.4, deep: 1.4 }); snd('win'); await wait(700);
}
async function feed() {
  mood('dusk', 5000); const c = W.cat; W.tray.visible = true; W.cat.home(); tween(c.g.rotation, { y: .1 }, 200); frame({ at: [CATSPOT.x - .1, .82, CATSPOT.z + .25], az: -.12, el: .3, w: 2.1, h: 2.7, up: .06 }, 1100); await wait(700); snd('meow'); await wait(400); ui.tip(t('c3'));
  const f = temp(fishMesh('galunggong')), bowl = at(W.bowl); f.scale.setScalar(.42); f.position.set(bowl.x - .55, bowl.y + .12, bowl.z + .2); f.rotation.set(LIE + .5, 0, .5); during((dt, k) => { if (f.visible && !f.done) f.position.y = bowl.y + .14 + Math.sin(k * 3) * .03; }); await pick([f], { r: 110 }); f.done = 1; snd('pop', 3); await hop(f, bowl.clone().add(V(0, .1, 0)), 380, .4); ui.tip(''); snd('slap');
  await tween(c.g.position, { z: CATSPOT.z + .12 }, 250); for (let i = 0; i < 4; i++) { snd('munch'); await tween(c.head.rotation, { x: .75 }, 170); if (i === 2) f.visible = false; else f.scale.multiplyScalar(.8); await tween(c.head.rotation, { x: .4 }, 150); } f.visible = false; await tween(c.head.rotation, { x: 0 }, 220, 'back'); c.happy(true); tween(c.g.position, { z: CATSPOT.z }, 300); burst('heart', at(c.head, .4), 4); snd('meow'); await wait(500);
  ui.tip(t('c4')); let k = 0; await rub(null, { y: 1, r: 'face', guide: () => spot(c.head, .25), onMove(p, _, v) { const [x, y] = spot(c.head, .1); if (Math.hypot(x - p.x, y - p.y) > 170 || v < 1) return false; k += v; c.head.rotation.z = Math.max(-.3, Math.min(.3, (p.x - x) / 260)); snd('purr'); if ((k / 130 | 0) > ((k - v) / 130 | 0)) { burst('heart', at(c.head, .35), 2, { wide: .5 }); platform.buzz(14); } return k > 950; } });
  ui.tip(''); ui.float(t('c4d'), innerWidth / 2, innerHeight * .28); burst('heart', at(c.head, .3), 8, { wide: .8 }); snd('heart'); tween(c.head.rotation, { z: 0 }, 400, 'back'); await wait(1200);
}
async function expand() { // the end of a team day: look at the market, and buy something if you like
  if (S.placed) return; backView(true); W.can.visible = true; const me = bring('player'); me.g.position.set(-.35, 0, -3.4); me.g.rotation.y = Math.PI; mood('dusk', 1500); const view = { at: [0, 1.3, -1.6], az: Math.PI - .2, el: .2, w: 7.4, up: .02 }; frame(view, 1000); await wait(800); await cheerGoals(); for (let got; (got = await board());) { await unveil(got); frame(view, 700); await wait(500); } await cheerGoals(); S.placed = 'none'; save();
}
async function decorate() {
  const own = S.decor, opts = Object.keys(DECOR).filter(k => !own.includes(k)).slice(0, 4); if (!S.placed) {
    backView(true); W.can.visible = true; const me = bring('player'); me.g.position.set(-.35, .2, 1.25); me.g.rotation.y = Math.PI; frame(OUT, 1200); mood('dusk', 1500); await wait(700);
    const k = !opts.length ? '' : await new Promise(done => { const c = ui.sheet(`<h2>${t('c5')}</h2><p>${t('c5s', { p: S.wallet })}</p><div class="shop">${opts.map(k => `<button data-k="${k}" ${DECOR[k].cost > S.wallet ? 'disabled' : ''}><img alt="" src="${PIC[k]}"><b>${t(k)}</b><span>₱${DECOR[k].cost}</span></button>`).join('')}</div><button class="btn teal wide" data-k="">${t('skip')}</button>`, 'low'); c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { ui.closeSheet(); done(b.dataset.k); }); });
    if (k) { const a = S.wallet; S.wallet -= DECOR[k].cost; S.decor.push(k); snd('coin'); ui.cash(a, S.wallet); const o = W.decor[k], s = o.scale.x; o.visible = true; o.scale.setScalar(.01); await wait(250); snd('whoosh'); await grow(o, s, 520); snd('win'); burst('spark', at(o), 14, { wide: .7 }); me.face('happy', 'open'); me.jump(.3); audio.mood('day', S.decor.includes('radio')); ui.float(t('placed'), innerWidth / 2, innerHeight * .3); await wait(1500); } else snd('tap'); S.placed = k || 'none'; save();
  }
}
const goalBar = () => { const g = GOAL[S.ch]; return `<div class="goal"><p><span>${t('goalL')}</span><b>${peso(S.earned)} / ${peso(g)}</b></p><i><u style="width:${Math.min(1, S.earned / g) * 100}%"></u></i></div>`; };
export async function night() {
  const road = S.ch === 1, boss = S.ch === 3 || S.ch === 4; if (boss) settle();
  if (S.ch > 2 && S.today.weeks === undefined) { const b = S.today.biz, k = boss && b?.ask ? .85 + .3 * b.n / b.ask : 1, x = S.today.weeks = weeks(S.ch, S.cd, scripted(), S.earned); S.earned += x; S.wallet += S.today.gain = Math.round(x * PROFIT * k); save(); }
  if (ready() && !S.fin) { if (road) await finale1(); else if (S.ch === 2) await finale2(); S.fin = 1; if (!road) S.done = true; save(); }
  let me; if (road) { W.scale.visible = false; mood('dusk', 0); audio.mood('night'); me = ising(); frame({ ...TREE, h: 7.4, up: .22 }, 700); }
  else { for (const k in people) { people[k].gone(); delete people[k]; } W.eight.visible = false; W.stall.visible = W.floor.visible = W.props.visible = true; sunAt(0, 0); W.cat.home(); W.can.visible = true; backView(true); if (S.ch > 3) shelf(); W.ice.visible = W.board.visible = W.tabo.visible = W.scale.visible = false; mood('dusk', 0); audio.mood('night'); frame(OUT, 0); me = bring('player'); me.g.position.set(-.35, .2, 1.25); me.g.rotation.y = Math.PI; W.cat.g.rotation.y = Math.PI - .3; me.wave(4); if (S.suki.tonton.mem.met2) W.drawing.visible = true; }
  me.face('happy', 'smile'); if (boss && S.today.biz.rows.length && !S.today.told) { await report(); S.today.told = 1; save(); } const d = S.today, end = !!S.fin, per = S.test.perDay; if (per.at(-1)?.d !== S.day) per.push({ ch: S.ch, d: S.day, sales: d.sales, min: Math.round((S.test.play - per.reduce((a, x) => a + x.min * 60, 0)) / 60) }); S.test.days = Math.max(S.test.days, S.day); save(); snd('win');
  const hint = script()?.hint || FREE_HINT[S.day % FREE_HINT.length], think = boss && !(S.cd >= scripted() && !S.fin) ? tomorrowHint(nextScript()) : '', g = GOAL[S.ch], ask = end && S.ch === LAST && !S.test.again, more = end && S.ch < LAST;
  const text = end ? t(more ? 'stayN' : ask ? 'n3t' : 'stayN2') : S.earned >= g ? `${t('goalYes')} ${t(hint)}` : `${S.cd >= scripted() ? t('goalNear', { p: num(g - S.earned) }) + ' ' : ''}${t(hint)}`;
  const row = (l, v, cl = '') => `<div><dt>${t(l)}</dt><dd class="${cl}">${v}</dd></div>`;
  const rows = boss ? bossRows(row) : ''; const c = ui.sheet(`<h2>${end ? t('chDone', { c: t(CHAPTER[S.ch].n) }) : t('n1', { n: S.day })}</h2><dl class="sum">${boss ? rows : `${row('nSold', '₱' + num(d.sales))}${row(S.ch > 3 ? 'nBask' : 'nFish', d.sold)}${road || S.ch > 3 ? '' : row('nDaing', d.daing)}${d.weeks ? row('nWeeks', '+' + peso(d.weeks)) + row('nGain', '+' + peso(d.gain)) : ''}${row('nHeart', '+' + d.hearts, 'ht')}`}</dl>${goalBar()}${boss ? bossNote() : ''}<p id="nT">${text}</p>${think ? `<p class="nxt"><b>${t('tmr')}</b> ${think}</p>` : ''}${ask ? `<div class="again">${[3, 2, 1].map(n => `<button class="btn ${n === 3 ? 'mango' : 'teal'}" data-a="${n}">${t('a' + n)}</button>`).join('')}</div>` : ''}${more ? `<button class="btn mango wide" id="nc">${t('ready')}</button>` : ''}<div class="two"><button class="btn ${more || ask ? 'teal' : 'mango'}" id="nx">${t(end ? more ? 'stay' : 'keepOpen' : 'tomorrow')}</button><button class="btn cream" id="nr">${t('rest')}</button></div>`, boss ? 'low tall' : 'low');
  return new Promise(done => { c.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { snd('heart'); S.test.again = ['', 'no', 'maybe', 'yes'][b.dataset.a]; save(); $('nT').textContent = t('thanks'); c.querySelector('.again').remove(); burst('heart', at(me.g, 2.1), 10, { wide: 1.5 }); me.jump(.3); }); if ($('nc')) $('nc').onclick = async () => { snd('tap'); await buy(me); if (S.ch < 3) await opening(S.ch === 1 ? 'fish' : 'eight'); done('chapter'); }; $('nx').onclick = () => { snd('tap'); done('next'); }; $('nr').onclick = () => { snd('tap'); done('home'); }; });
}
// The proud moment: total sales opened the next chapter, now the wallet pays for the new place.
async function buy(me) {
  const n = S.ch + 1, p = toPay(n, S.wallet), full = PAY[n] === p;
  await new Promise(done => { ui.sheet(`<div class="buy"><h2>${t(CHAPTER[n].buy)}</h2><b>${peso(p)}</b><p class="have">${t('youHave', { p: peso(S.wallet) })}</p><p>${full ? t('buyWhy') : t('buyHelp', { p: peso(PAY[n] - p) })}</p><button class="btn mango wide" id="byB">${t('payB', { p: peso(p) })}</button></div>`, 'low'); $('byB').onclick = () => { ui.closeSheet(); done(); }; });
  const a = S.wallet; S.wallet -= p; S.test.paid = { ...S.test.paid, [n]: p }; save(); for (let i = 0; i < 4; i++) { snd('coin', i); burst('coin', at(me.g, 1.6), 8, { v: 2.2, wide: .8 }); await wait(130); } ui.cash(a, S.wallet); platform.buzz([12, 40, 12, 40, 20]); me.face('happy', 'open'); me.jump(.35); snd('win'); burst('spark', at(me.g, 2.2), 24, { wide: 2.4 }); burst('heart', at(me.g, 2), 10, { wide: 1.6 }); ui.float(t('bought'), innerWidth / 2, innerHeight * .34, 'wide'); await wait(1700);
}
export function notes(back) {
  const x = S.test, text = `Suki notes, Chapters 1 to 8\nLanguage: ${S.lang === 'en' ? 'English' : 'Taglish'}\nDays finished: ${x.days}\nMinutes played: ${Math.round(x.play / 60)}\nOpened on ${x.opened.length} different date(s): ${x.opened.join(', ')}\nWould open again tomorrow: ${x.again || 'not answered'}\nHaggle results (% of first price): ${x.haggles.join(', ') || 'none'}\nNow: chapter ${S.ch}, day ${S.cd} of the chapter, total sales ₱${S.earned}\nSales and minutes per day: ${x.perDay.map(q => `${q.ch}.${q.d}: ₱${q.sales}, ${q.min} min`).join('; ') || 'none'}\nHaggle talk used: ${Object.entries(x.talks).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}\nHearts (of 10): ${WHO.filter(k => S.suki[k].hearts).map(k => `${k} ${S.suki[k].hearts}`).join(', ') || 'none'}\nDecorations: ${S.decor.join(', ') || 'none'}`;
  ui.sheet(`<h2>${t('testT')}</h2><pre>${text}</pre><button class="btn mango wide" id="cp">${t('copy')}</button><button class="btn teal wide" id="cb">${t('ok')}</button>`); $('cp').onclick = () => { platform.copy(text).then(() => { $('cp').textContent = t('copied'); }, () => { $('cp').textContent = t('nocopy'); }); }; $('cb').onclick = () => { snd('back'); back(); };
}
