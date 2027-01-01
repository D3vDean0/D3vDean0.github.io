// Starts the game and moves it from one part of the day to the next.
import './core/side.js';
import { i as pic, DEF } from './build/icons.js';
import { init, start, frame, mood, still, photo, stats, quality, setMode, every, speed, toScreen, wait, V, tween } from './core/stage.js';
import { input } from './core/input.js';
import { initFx, burst } from './core/fx.js';
import { audio, vol, snd, soundCheck } from './core/audio.js';
import { platform } from './core/platform.js';
import { ui, $, PIC, show } from './core/ui.js';
import * as state from './core/state.js';
import { t } from './data/text.js';
import { FISH } from './data/fish.js';
import * as T from './core/three.js';
import { paint, sign } from './core/bag.js';
import { shelf } from './phases/shop.js';
import { build, W, CATSPOT } from './world/market.js';
import { fishMesh, daing } from './world/fish.js';
import { person, beMan, cat } from './world/people.js';
import { curtain, stageReset, backView, bring, at, people } from './phases/kit.js';
import { YEAR } from './data/goals.js';
import { CHAPTER, WHO } from './data/story.js';
import { dawn } from './phases/dawn.js'; import { morning } from './phases/morning.js'; import { sell } from './phases/sell.js'; import { plan, round } from './phases/boss.js'; import { store } from './phases/store.js'; import { close, night, notes } from './phases/close.js';
import { ready } from './build/trial.js'; import { VERSION, NEWS } from './data/news.js';
import * as ck from './core/cloud.js';
import { palengke, leave, relabel, titleText, storyText, remake, pk } from './build/game.js';
const RUN = { dawn, morning, sell: () => state.S.ch < 3 && (state.S.view !== 'street' || ui.quiet) ? store() : sell(), close, plan, round }, after = p => state.PARTS[state.S.ch][state.PARTS[state.S.ch].indexOf(p) + 1];
let run = 0, where = 'title';

async function title() {
  run++; leave(); where = 'title'; kept = null; delete $('card').dataset.over; still(); stageReset(true); W.signText.name(); const S = state.S; ui.hud(false); W.board.visible = W.tabo.visible = false; W.scale.visible = false; W.ice.visible = true; backView(true); W.drawing.visible = !!S.suki.tonton.mem.met2; mood('title', 0); audio.mood('day', S.decor.includes('radio')); W.cat.home(); W.cat.g.rotation.y = Math.PI - .35;
  const kinds = ['bangus', 'tilapia', 'galunggong']; for (let i = 0; i < 9; i++) { const m = fishMesh(kinds[i % 3]); m.position.set((i % 3 - 1) * 1.22, 1.2 + (i / 3 | 0) * .09, -.46 + (i / 3 | 0) * .52); m.rotation.set(-Math.PI / 2 + .45, 0, 0); m.rotation.order = 'YXZ'; m.rotation.y = Math.PI; tempFish(m); }
  document.body.classList.add('pol'); const me = bring('player'); me.g.position.set(-.3, .2, 1.3); me.g.rotation.y = Math.PI; me.face('happy', 'open'); frame({ at: [.3, 1.62, -.4], az: Math.PI - .36, el: .13, w: 5.1, h: 7.4, up: -.045 }, 0); show('title', true); labels(); curtain(false); const my = run; while (my === run) { await wait(1200); if (my !== run) break; me.wave(3); await wait(5200); }
}
import { temp } from './phases/kit.js'; const tempFish = m => temp(m, W.stall);
function labels() { const S = state.S; $('sub').textContent = t('sub'); $('tNew').innerHTML = `${t(['Version', 'Version'])} ${VERSION} · <b>${t(NEWT)}</b>`; $('tNew').classList.toggle('dot', (S.seenV || 0) < VERSION); $('play').textContent = titleText(); $('lgE').setAttribute('aria-pressed', S.lang === 'en'); $('lgT').setAttribute('aria-pressed', S.lang !== 'en'); $('stY').textContent = t('storyY'); $('stN').textContent = t('storyN'); $('stY').setAttribute('aria-pressed', !!S.story); $('stN').setAttribute('aria-pressed', !S.story); $('tBook').hidden = true; $('tMenu').textContent = t('menu'); $('tTry').textContent = t('ownB'); $('tTry').hidden = !S.trial; $('noSave').textContent = platform.canSave() ? '' : t('nosave'); $('noSave').hidden = platform.canSave(); ui.sound(); document.documentElement.lang = S.lang === 'en' ? 'en' : 'fil'; }
async function play() {
  const my = ++run; await curtain(true); leave(); document.body.classList.remove('pol'); where = 'day'; show('title', false);
  state.S.started = true; state.save();
  for (;;) {
    ui.loud = 0; const S = state.S; audio.song = S.song; still(); stageReset(); W.signText.name(); ui.hud(true); curtain(false); if (S.carded !== S.ch) { await card(); if (my !== run) return; S.carded = S.ch; state.save(); }
    if (S.phase === 'night') { const r = await night(); if (my !== run) return; await curtain(true); ui.closeSheet(); if (r === 'next') { state.nextDay(); continue; } if (r === 'chapter') { state.startChapter(S.ch + 1); continue; } return title(); }
    await RUN[S.phase](); if (my !== run) return; await curtain(true); state.goto(after(S.phase));
  }
}
async function build2() { const my = ++run; await curtain(true); if (my !== run) return; delete $('card').dataset.over; kept = null; ui.closeSheet(); show('title', false); where = 'pk'; still(); palengke(); } // the palengke you build yourself
// The second copy of the game answers a little later than the screen. It never cuts into a talk or an open card
const calm = async () => { while (!(where === 'title' && $('curtain').classList.contains('on') === false || where === 'pk' && pk.mode === 'day' && !pk.busy) || !$('sheet').classList.contains('off') || !$('talk').classList.contains('off')) await wait(700); };
const cloudHooks = {
  async take(put, sure = () => 1) { if (state.S.trial) { put(); labels(); return 1; } while ($('curtain').classList.contains('on') || where === 'day') await wait(300); if (!sure()) return 0; const was = where; run++; still(); await curtain(true); leave(); put(); if (was === 'pk') build2(); else { title(); $('noSave').textContent = t('ckB'); $('noSave').hidden = false; } return 1; },
  async choose(a, b) { await calm(); hold(); const d = x => t('ckD', { d: x.day, l: x.lvl || '-', m: '₱' + Math.round(x.money).toLocaleString('en-US') }); return new Promise(r => { ui.sheet(`<h2>${t('ckT')}</h2><button class="btn mango wide" id="kA">${t('ckA')}<small style="display:block;font-size:.72em">${d(a)}</small></button><button class="btn teal wide" id="kB">${t('ckH')}<small style="display:block;font-size:.72em">${d(b)}</small></button>`); $('kA').onclick = () => { snd('win'); shut(); r('there'); }; $('kB').onclick = () => { snd('win'); shut(); r('here'); }; }); },
};
async function tryOut() { const on = !state.S.trial; snd('win'); if (on && where === 'title') await askWho(); run++; still(); await curtain(true); leave(); state.trial(on, ready); delete $('card').dataset.over; kept = null; ui.closeSheet(); if (on) build2(); else title(); } // the finished palengke, for testing
function card() { // the title card of a chapter
  const c = CHAPTER[state.S.ch], one = state.S.ch === 1; if (!one) backView(true); if (state.S.ch > 3) shelf(); W.signText.name(); frame(one ? { at: [0, 2.2, 2], az: Math.PI - .3, el: .1, w: 9, h: 11 } : { at: [0, 1.6, 0], az: Math.PI - .4, el: .15, w: 6, h: 7.4 }, 0); mood('morning', 0); snd('soft');
  return new Promise(done => { ui.sheet(`<div class="chap"><small>${t(c.n)}</small><h2>${t(c.t)}</h2><p>${t(c.s)}</p>${state.S.ch > 2 ? `<p><b>${t('year', { n: YEAR[state.S.ch] })}</b></p>` : ''}<p class="aim">${t(c.g)}</p><button class="btn mango wide" id="cS">${t('chStart')}</button></div>`); $('cS').onclick = async () => { snd('win'); await curtain(true); ui.closeSheet(); backView(false); curtain(false); done(); }; });
}
function chapters() { // for testers: start any chapter from its first day
  S0.now = state.S.ch;   ui.sheet(`<h2>${t('chapters')}</h2><p>${t('chWarn')}</p><div class="chlist">${state.S.started ? `<button class="btn mango wide" id="cC">${storyText()}</button>` : ''}${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<button class="btn ${n === S0.now ? 'mango' : 'teal'} wide" data-n="${n}">${t(CHAPTER[n].n)}: ${t(CHAPTER[n].t)}</button>`).join('')}</div><button class="btn cream wide" id="cB">${t('no')}</button>`); $('cB').onclick = menu; if ($('cC')) $('cC').onclick = async () => { snd('win'); run++; still(); await curtain(true); delete $('card').dataset.over; kept = null; ui.closeSheet(); play(); };
  $('card').querySelectorAll('[data-n]').forEach(b => b.onclick = async () => { snd('win'); run++; still(); await curtain(true); delete $('card').dataset.over; kept = null; ui.closeSheet(); state.startChapter(+b.dataset.n, true); play(); });
}
// Who the player is: a woman or a man. Asked once before the first game, and kept in the menu
const face = {}; const faces = () => { for (const w of ['f', 'm']) { beMan(w === 'm'); const p = person('player'); p.face('happy', 'smile'); face[w] = photo(p.g, { w: 1.75, at: [0, 1.5, 0], az: .2, el: .08 }); p.off(); } beMan(state.S.who === 'm'); PIC.player = face[state.S.who || 'f']; };
function who(w) { state.S.who = w; state.save(); beMan(w === 'm'); PIC.player = face[w]; if (where === 'pk') remake(); else { const o = people.player; if (o) { const p = bring('player'); p.g.position.copy(o.g.position); p.g.rotation.copy(o.g.rotation); p.g.scale.copy(o.g.scale); p.g.visible = o.g.visible; p.face('happy', 'smile'); o.gone(); o.g.removeFromParent(); } } }
const WHOT = [['f', ['Woman', 'Babae']], ['m', ['Man', 'Lalaki']]];
const askWho = () => state.S.who ? 1 : new Promise(done => { ui.sheet(`<h2>${t(['Who will you be?', 'Sino ka sa palengke?'])}</h2><div class="stb big who">${WHOT.map(([k, n]) => `<button data-who="${k}"><img alt="" src="${face[k]}"><b>${t(n)}</b></button>`).join('')}</div><p>${t(['You can change this any time in the menu.', 'Puwede mo itong palitan kahit kailan sa menu.'])}</p>`, 'low'); $('card').querySelectorAll('[data-who]').forEach(b => b.onclick = () => { snd('win'); who(b.dataset.who); ui.closeSheet(); done(1); }); });
function mute() { const S = state.S, on = !(S.music || S.sfx); S.music = S.sfx = vol.music = vol.sfx = on; audio.wake(); audio.levels(); state.save(); ui.sound(); if (on) snd('tap'); }
// Story on or off. A talk on the screen ends at once when it is switched off
function story(on) { state.S.story = on ? 1 : 0; state.save(); labels(); if (!on && !$('talk').classList.contains('off')) $('tkS').click(); }
function lang(l) { state.S.lang = l; state.save(); labels(); if (where !== 'pk') ui.refresh(); relabel(); }
// What's new: the version and what each update brought
const NEWT = ["What's new", 'Ano ang bago'];
function news(back) {
  ui.sheet(`<h2>${t(NEWT)}</h2><p class="nv">${t(['You have version', 'Ang version mo ay'])} <b>${VERSION}</b></p>${NEWS.map(n => `<section class="nw"><small>${n.v ? `${t(['Version', 'Version'])} ${n.v} · ` : ''}${t(n.d)}</small>${n.v === VERSION ? `<i>${t(['Latest', 'Pinakabago'])}</i>` : ''}<h3>${t(n.t)}</h3><ul>${n.l.map(x => `<li>${t(x)}</li>`).join('')}</ul></section>`).join('')}<div class="two nb"><button class="btn mango" id="nX">${t(['Back', 'Bumalik'])}</button></div>`, 'news');
  $('card').scrollTop = 0; state.S.seenV = VERSION; state.save(); labels(); $('nX').onclick = () => { snd('back'); back(); };
}
let kept = null; // a sheet that was open when the menu was opened
function menu() {
  const S = state.S, sw = (id, on) => { const v = on ? Math.round((id === 'sM' ? S.mv : S.sv) * 100) : 0; return `<label class="vol"><span>${t(id === 'sM' ? 'music' : 'sfx')}</span><input type="range" min="0" max="100" step="5" value="${v}" id="${id}" style="--v:${v}%"></label>`; }, seg = (id, l, opts, cur) => `<div class="seg"><span>${l}</span><b>${opts.map(([v, x]) => `<button data-${id}="${v}" aria-pressed="${v === cur}">${x}</button>`).join('')}</b></div>`;
  const pol = document.body.classList.contains('pol'), row = (k, h) => `<div class="mr">${pic(k)}${h}</div>`;
  const c = pol ? ui.sheet(`<a class="prv" href="https://d3vdean0.github.io/suki-test/privacy.html" target="_blank" rel="noopener">Privacy policy</a><h2>${t(['Take a break', 'Pahinga muna'])}</h2><div class="cols"><div class="set">${row('music', sw('sM', S.music))}${row('sound', sw('sS', S.sfx))}${row('story', seg('y', t('storyL'), [['1', t(['On', 'Meron'])], ['0', t(['Off', 'Wala'])]], S.story ? '1' : '0'))}${row('lang', seg('l', t('lang'), [['tl', 'Taglish'], ['en', 'English']], S.lang))}${row('people', seg('who', t(['Me', 'Ako']), WHOT.map(([k, n]) => [k, t(n)]), S.who || 'f'))}</div><div class="set">${row('market', `<div class="mi"><b>${t(['My market', 'Palengke ko'])}</b><small>${(q => q ? `${t(['Level', 'Level'])} ${q.lvl} · ${t(['Day', 'Araw'])} ${q.day}` : t(['Not started yet', 'Hindi pa nasisimulan']))(where === 'pk' ? pk.P : S.pk)}</small></div>`)}${row('cloud', `<div class="mi"><small>${t(ck.cloud.on ? 'ckN' : 'ckP')}</small></div>`)}${row('book', `<button class="mnew${(S.seenV || 0) < VERSION ? ' dot' : ''}" id="mV"><b>${t(NEWT)}</b><small>${t(['Version', 'Version'])} ${VERSION}</small></button>`)}${row('gfx', seg('g', t('gfx'), [['auto', t('auto')], ['low', t('low')], ['high', t('high')]], S.gfx))}<div class="mr mb"><button class="btn cream" id="mC"${S.started ? '' : ' hidden'}>${t('chapters')}</button><button class="btn cream" id="mT"${S.trial ? '' : ' hidden'}>${t(S.trial ? 'ownB' : 'tryB')}</button></div></div></div><div class="ft">${where === 'title' ? '' : `<button class="btn cream" id="mH">${t('home')}</button>`}<button class="btn cream" id="mR">${t('restart')}</button><button class="btn mango" id="mX">${t(['Continue', 'Ituloy'])}</button></div>`, 'pmenu') : ui.sheet(`<h2>${t('menu')}</h2>${sw('sM', S.music)}${sw('sS', S.sfx)}${seg('y', t('storyL'), [['1', t('storyY')], ['0', t('storyN')]], S.story ? '1' : '0')}${seg('l', t('lang'), [['tl', 'Taglish'], ['en', 'English']], S.lang)}${seg('g', t('gfx'), [['auto', t('auto')], ['low', t('low')], ['high', t('high')]], S.gfx)}${S.ch < 5 && where !== 'pk' ? seg('w', t('view'), [['top', t('vTop')], ['street', t('vStreet')]], S.view === 'street' ? 'street' : 'top') : ''}<p class="ckS" style="margin:0;font-size:.85em;text-align:center">${t(ck.cloud.on ? 'ckN' : 'ckP')}</p><button class="btn teal wide" id="mT"${S.trial ? '' : ' hidden'}>${t(S.trial ? 'ownB' : 'tryB')}</button><button class="btn cream wide" id="mC"${S.started ? '' : ' hidden'}>${t('chapters')}</button><button class="btn mango wide" id="mX">${t('backB')}</button><div class="two">${where === 'title' ? `<button class="btn teal" id="mN">${t('testT')}</button>` : `<button class="btn teal" id="mH">${t('home')}</button>`}<button class="btn cream" id="mR">${t('restart')}</button></div>`);
  for (const [id, k, q, w] of [['sM', 'music', 'mv', 'm'], ['sS', 'sfx', 'sv', 's']]) { const e = $(id); e.oninput = () => { const v = +e.value / 100; e.style.setProperty('--v', e.value + '%'); S[k] = vol[k] = v > 0; if (v) S[q] = vol[w] = v; audio.wake(); audio.levels(); ui.sound(); }; e.onchange = () => { state.save(); if (id === 'sS') snd('coin'); }; }
  c.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { snd('tap'); lang(b.dataset.l); menu(); }); c.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { snd('tap'); S.gfx = b.dataset.g; setMode(S.gfx); state.save(); menu(); });
  c.querySelectorAll('[data-who]').forEach(b => b.onclick = () => { snd('pop', 4); who(b.dataset.who); menu(); });
  c.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { snd('tap'); story(+b.dataset.y); menu(); });
  c.querySelectorAll('[data-w]').forEach(b => b.onclick = async () => { if (S.view === b.dataset.w) return; snd('tap'); S.view = b.dataset.w; state.save(); if (where === 'day' && (S.phase === 'round' || S.phase === 'sell')) { run++; still(); await curtain(true); delete $('card').dataset.over; kept = null; ui.closeSheet(); play(); } else menu(); }); $('mC').onclick = () => { snd('tap'); chapters(); }; $('mX').onclick = () => { snd('back'); shut(); }; if ($('mH')) $('mH').onclick = async () => { snd('tap'); run++; still(); await curtain(true); title(); }; if ($('mN')) $('mN').onclick = () => notes(menu);
  if ($('mV')) $('mV').onclick = () => { snd('tap'); news(menu); }; $('mT').onclick = tryOut; $('mR').onclick = () => { snd('tap'); ui.sheet(`<h2>${t('restart')}</h2><p>${t('sure')}</p><button class="btn mango wide" id="rN">${t('no')}</button><button class="btn coral wide" id="rY">${t('yes')}</button>`); $('rN').onclick = menu; $('rY').onclick = async () => { snd('tap'); run++; still(); await curtain(true); if (state.S.trial) { leave(); state.S.pk = ready(); state.save(); build2(); return; } if (where === 'pk') { leave(); state.S.pk = null; state.save(); build2(); return; } state.S.pk = null; state.reset(); W.drawing.visible = false; title(); }; };
}
// The menu and the suki book share the sheet with the shop and evening cards, so put those back afterwards
function hold() { kept = $('sheet').classList.contains('off') || $('card').dataset.over ? kept : [...$('card').childNodes, $('card').className]; const cls = kept?.at(-1); if (kept) $('card').replaceChildren(); $('card').dataset.over = 1; return cls; }
function shut() { delete $('card').dataset.over; if (kept) { const cls = kept.pop(); $('card').className = cls; $('card').replaceChildren(...kept); kept = null; } else ui.closeSheet(); }

async function boot() {
  const S = state.load(); $('ldT').textContent = t(['Getting the stall ready…', 'Inaayos ang tindahan…']); init($('cv')); input.init($('cv')); initFx(); build(); ui.init(); document.body.insertAdjacentHTML('afterbegin', DEF);
  W.cat = cat(); W.cat.home = () => W.cat.g.position.copy(CATSPOT); W.cat.home(); W.props.parent.add(W.cat.g);
  W.drawing = new T.Mesh(new T.PlaneGeometry(.52, .62), new T.MeshLambertMaterial({ side: T.DoubleSide, map: paint(210, 250, x => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, 210, 250); x.lineWidth = 6; x.lineCap = 'round'; x.strokeStyle = '#4a2c3a'; x.fillStyle = '#ffd9b8'; x.beginPath(); x.arc(75, 75, 38, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.arc(75, 78, 18, .2, 2.9); x.stroke(); x.strokeStyle = '#f27d6b'; x.beginPath(); x.moveTo(75, 114); x.lineTo(75, 175); x.lineTo(50, 215); x.moveTo(75, 175); x.lineTo(100, 215); x.moveTo(35, 135); x.lineTo(118, 128); x.stroke(); x.strokeStyle = '#2f9a98'; x.fillStyle = '#9fdcec'; x.beginPath(); x.ellipse(150, 170, 38, 22, -.2, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.arc(142, 168, 10, .2, 2.6); x.stroke(); x.fillStyle = '#ffcf5e'; x.beginPath(); x.arc(178, 32, 18, 0, 7); x.fill(); }) })); W.drawing.position.set(-1.62, 2.02, -.86); W.drawing.rotation.z = .06; W.drawing.visible = false; W.stall.add(W.drawing);
  ui.face = id => PIC[id];
  W.signText.name = () => { const c = state.S.look.sign; if (W.signText.c === c) return; W.signText.c = c; const n = sign(2.5, .5, c ? 'ALING NENA' : 'SARIWANG ISDA', c || '#c24a3c', null, 92); W.signText.material.map.dispose(); W.signText.material = n.material; };
  for (const k in FISH) PIC[k] = photo(fishMesh(k), { w: 1.5, az: .1, el: .12 }); for (const id of ['player', ...WHO, 'kardo', 'w1', 'w2', 'w3', 'n1', 'n2', 'n5', 'n7', 'n8', 'n9', 'n11', 'n12', 'n13', 'n14']) { const kid = id === 'tonton', p = person(id); p.face('happy', 'smile'); PIC[id] = photo(p.g, { w: kid ? 1.4 : 1.75, at: [0, kid ? 1.16 : 1.5, 0], az: .2, el: .08 }); p.off(); } faces();
  for (const [k, w, y] of [['santan', 1.05, .38], ['parol', 1.15, -.12], ['chimes', .95, -.2], ['radio', .95, .32], ['flags', 4.4, -.2], ['bowl', .75, .27], ['lamp', .8, .1], ['pillow', 1.3, .2]]) { const o = W.decor[k], v = o.visible, s = o.scale.x; o.visible = true; o.scale.setScalar(1); PIC[k] = photo(o, { w, at: [0, y, 0] }); o.visible = v; o.scale.setScalar(s); }
  setMode(S.gfx); start(); addEventListener('pointerdown', () => audio.wake(), true); addEventListener('keydown', () => audio.wake(), true); for (const ev of ['pointerup', 'touchend', 'click']) addEventListener(ev, () => audio.wake(), true);
  ui.onMute = mute; $('tMute').onclick = mute; $('tNew').onclick = () => { snd('tap'); hold(); news(shut); }; $('tTry').onclick = tryOut; $('play').onclick = async () => { snd('win'); const l = ck.lookFirst(); if (l) { $('play').textContent = t('ckL'); $('play').disabled = true; const r = run; await l; $('play').disabled = false; if (r !== run) return; labels(); } await askWho(); build2(); }; $('stY').onclick = () => { snd('tap'); story(1); }; $('stN').onclick = () => { snd('tap'); story(0); }; $('lgE').onclick = () => { snd('tap'); lang('en'); }; $('lgT').onclick = () => { snd('tap'); lang('tl'); };
  ui.onMenu = () => { hold(); menu(); }; $('tMenu').onclick = () => { snd('tap'); ui.onMenu(); }; const bk = ui.book; ui.book = () => { hold(); bk(); $('bkX').onclick = () => { snd('back'); shut(); }; }; $('tBook').onclick = () => { snd('win'); play(); };
  every(dt => { if (where === 'day') { S0.t += dt / speed.v; if (S0.t > 5) { state.S.test.play += S0.t; S0.t = 0; state.save(); } } }); document.fonts?.load("800 20px 'Baloo 2'");
  window.__suki = { pk, get S() { return state.S; }, ui, stats, quality, speed, soundCheck, W, title, where: () => where, info: () => ({ ...stats.info() }) }; document.body.classList.add('ready'); title(); state.onSave(() => ck.changed()); platform.onHide(h => { if (h) ck.changed(true); }); ck.open(cloudHooks);
}
const S0 = { t: 0, now: 1 };
(document.fonts?.load ? Promise.race([document.fonts.load("800 90px 'Baloo 2'", 'AG₱'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).catch(() => 0).then(boot).catch(e => { console.error(e); $('ldT').textContent = 'Hindi ma-load ang 3D sa device na ito. This device could not start the 3D view.'; });
