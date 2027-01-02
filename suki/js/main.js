// Starts the game: the first screen, the menu, and what is new.
import './core/side.js';
import { i as pic, DEF } from './build/icons.js';
import { init, start, still, photo, stats, quality, setMode, speed, wait } from './core/stage.js';
import { input } from './core/input.js';
import { initFx } from './core/fx.js';
import { audio, vol, snd, soundCheck } from './core/audio.js';
import { platform } from './core/platform.js';
import { ui, $, PIC, show } from './core/ui.js';
import * as state from './core/state.js';
import { t } from './data/text.js';
import { FISH } from './data/fish.js';
import { fishMesh } from './world/fish.js';
import { person, beMan } from './world/people.js';
import { curtain } from './phases/kit.js';
import { ready } from './build/trial.js'; import { VERSION, NEWS } from './data/news.js';
import * as ck from './core/cloud.js';
import { palengke, leave, enter, behind, relabel, titleText, remake, pk } from './build/game.js';
let run = 0, where = 'title';

// The first screen. Behind it stands your own market as you left it, or the empty one of Day 1
async function title() {
  run++; leave(); where = 'title'; kept = null; delete $('card').dataset.over; still(); document.body.classList.add('pol'); labels(); palengke(true); $('title').classList.remove('go'); show('title', true); labels();
}
function labels() { const S = state.S; $('sub').textContent = t('sub'); $('tNew').innerHTML = `${t(['Version', 'Version'])} ${VERSION} · <b>${t(NEWT)}</b>`; $('tNew').classList.toggle('dot', (S.seenV || 0) < VERSION); $('play').innerHTML = `<b>${titleText()}</b>${S.pk?.day > 1 ? `<small>${t(['Level', 'Level'])} ${S.pk.lvl} · ₱${Math.round(S.pk.money).toLocaleString('en-US')}</small>` : ''}`; $('lgE').setAttribute('aria-pressed', S.lang === 'en'); $('lgT').setAttribute('aria-pressed', S.lang !== 'en'); $('stY').textContent = t('storyY'); $('stN').textContent = t('storyN'); $('stY').setAttribute('aria-pressed', !!S.story); $('stN').setAttribute('aria-pressed', !S.story); $('tMenu').textContent = t('menu'); $('tTry').textContent = t('ownB'); $('tTry').hidden = !S.trial; $('noSave').textContent = platform.canSave() ? '' : t('nosave'); $('noSave').hidden = platform.canSave(); ui.sound(); document.documentElement.lang = S.lang === 'en' ? 'en' : 'fil'; }
async function build2() { const my = ++run; if (where === 'title' && behind()) { where = 'pk'; delete $('card').dataset.over; kept = null; ui.closeSheet(); $('title').classList.add('go'); setTimeout(() => { if (my === run || where !== 'title') { show('title', false); $('title').classList.remove('go'); } }, 800); return enter(); } await curtain(true); if (my !== run) return; delete $('card').dataset.over; kept = null; ui.closeSheet(); show('title', false); where = 'pk'; still(); palengke(); } // the palengke you build yourself
// The second copy of the game answers a little later than the screen. It never cuts into a talk or an open card
const calm = async () => { while (!(where === 'title' && $('curtain').classList.contains('on') === false || where === 'pk' && pk.mode === 'day' && !pk.busy) || !$('sheet').classList.contains('off') || !$('talk').classList.contains('off')) await wait(700); };
const cloudHooks = {
  async take(put, sure = () => 1) { if (state.S.trial) { put(); labels(); return 1; } while ($('curtain').classList.contains('on')) await wait(300); if (!sure()) return 0; const was = where; run++; still(); await curtain(true); leave(); put(); if (was === 'pk') build2(); else { title(); $('noSave').textContent = t('ckB'); $('noSave').hidden = false; } return 1; },
  async choose(a, b) { await calm(); hold(); const d = x => t('ckD', { d: x.day, l: x.lvl || '-', m: '₱' + Math.round(x.money).toLocaleString('en-US') }); return new Promise(r => { ui.sheet(`<h2>${t('ckT')}</h2><button class="btn mango wide" id="kA">${t('ckA')}<small style="display:block;font-size:.72em">${d(a)}</small></button><button class="btn teal wide" id="kB">${t('ckH')}<small style="display:block;font-size:.72em">${d(b)}</small></button>`); $('kA').onclick = () => { snd('win'); shut(); r('there'); }; $('kB').onclick = () => { snd('win'); shut(); r('here'); }; }); },
};
async function tryOut() { const on = !state.S.trial; snd('win'); if (on && where === 'title') await askWho(); run++; still(); await curtain(true); leave(); state.trial(on, ready); delete $('card').dataset.over; kept = null; ui.closeSheet(); if (on) build2(); else title(); } // the finished palengke, for testing
// Who the player is: a woman or a man. Asked once before the first game, and kept in the menu
const WHO = ['ising', 'lola', 'tonton', 'dindo', 'weng', 'bebang', 'luz', 'mama', 'gil', 'mika', 'joy', 'boyet', 'nita', 'gino', 'bong', 'tess', 'ador', 'cora', 'paeng', 'jun']; // whose pictures are made at the start
const face = {}; const faces = () => { for (const w of ['f', 'm']) { beMan(w === 'm'); const p = person('player'); p.face('happy', 'smile'); face[w] = photo(p.g, { w: 1.85, at: [0, 1.4, 0], az: .2, el: .08 }); p.off(); } beMan(state.S.who === 'm'); PIC.player = face[state.S.who || 'f']; };
function who(w) { state.S.who = w; state.save(); beMan(w === 'm'); PIC.player = face[w]; remake(); }
const WHOT = [['f', ['Woman', 'Babae']], ['m', ['Man', 'Lalaki']]];
const askWho = () => state.S.who ? 1 : new Promise(done => { ui.sheet(`<h2>${t(['Who will you be?', 'Sino ka sa palengke?'])}</h2><div class="stb big who">${WHOT.map(([k, n]) => `<button data-who="${k}"><img alt="" src="${face[k]}"><b>${t(n)}</b></button>`).join('')}</div><p>${t(['You can change this any time in the menu.', 'Puwede mo itong palitan kahit kailan sa menu.'])}</p>`, 'low'); $('card').querySelectorAll('[data-who]').forEach(b => b.onclick = () => { snd('win'); who(b.dataset.who); ui.closeSheet(); done(1); }); });
function mute() { const S = state.S, on = !(S.music || S.sfx); S.music = S.sfx = vol.music = vol.sfx = on; audio.wake(); audio.levels(); state.save(); ui.sound(); if (on) snd('tap'); }
// Story on or off. A talk on the screen ends at once when it is switched off
function story(on) { state.S.story = on ? 1 : 0; state.save(); labels(); if (!on && !$('talk').classList.contains('off')) $('tkS').click(); }
function lang(l) { state.S.lang = l; state.save(); labels(); relabel(); }
// What's new: the version and what each update brought
const NEWT = ["What's new", 'Ano ang bago'];
function news(back) {
  ui.sheet(`<h2>${t(NEWT)}</h2><p class="nv">${t(['You have version', 'Ang version mo ay'])} <b>${VERSION}</b></p>${NEWS.map(n => `<section class="nw"><small>${n.v ? `${t(['Version', 'Version'])} ${n.v} · ` : ''}${t(n.d)}</small>${n.v === VERSION ? `<i>${t(['Latest', 'Pinakabago'])}</i>` : ''}<h3>${t(n.t)}</h3><ul>${n.l.map(x => `<li>${t(x)}</li>`).join('')}</ul></section>`).join('')}<div class="two nb"><button class="btn mango" id="nX">${t(['Back', 'Bumalik'])}</button></div>`, 'news');
  $('card').scrollTop = 0; state.S.seenV = VERSION; state.save(); labels(); $('nX').onclick = () => { snd('back'); back(); };
}
let kept = null; // a sheet that was open when the menu was opened
function menu() {
  const S = state.S, sw = (id, on) => { const v = on ? Math.round((id === 'sM' ? S.mv : S.sv) * 100) : 0; return `<label class="vol"><span>${t(id === 'sM' ? 'music' : 'sfx')}</span><input type="range" min="0" max="100" step="5" value="${v}" id="${id}" style="--v:${v}%"></label>`; }, seg = (id, l, opts, cur) => `<div class="seg"><span>${l}</span><b>${opts.map(([v, x]) => `<button data-${id}="${v}" aria-pressed="${v === cur}">${x}</button>`).join('')}</b></div>`;
  const row = (k, h) => `<div class="mr">${pic(k)}${h}</div>`;
  const c = ui.sheet(`<a class="prv" href="https://d3vdean0.github.io/suki-test/privacy.html" target="_blank" rel="noopener">Privacy policy</a><h2>${t(['Take a break', 'Pahinga muna'])}</h2><div class="cols"><div class="set">${row('music', sw('sM', S.music))}${row('sound', sw('sS', S.sfx))}${row('story', seg('y', t('storyL'), [['1', t(['On', 'Meron'])], ['0', t(['Off', 'Wala'])]], S.story ? '1' : '0'))}${row('lang', seg('l', t('lang'), [['tl', 'Taglish'], ['en', 'English']], S.lang))}${row('people', seg('who', t(['Me', 'Ako']), WHOT.map(([k, n]) => [k, t(n)]), S.who || 'f'))}</div><div class="set">${row('market', `<div class="mi"><b>${t(['My market', 'Palengke ko'])}</b><small>${(q => q ? `${t(['Level', 'Level'])} ${q.lvl} · ${t(['Day', 'Araw'])} ${q.day}` : t(['Not started yet', 'Hindi pa nasisimulan']))(where === 'pk' ? pk.P : S.pk)}</small></div>`)}${row('cloud', `<div class="mi"><small>${t(ck.cloud.on ? 'ckN' : 'ckP')}</small></div>`)}${row('book', `<button class="mnew${(S.seenV || 0) < VERSION ? ' dot' : ''}" id="mV"><b>${t(NEWT)}</b><small>${t(['Version', 'Version'])} ${VERSION}</small></button>`)}${row('gfx', seg('g', t('gfx'), [['auto', t('auto')], ['low', t('low')], ['mid', t('mid')], ['high', t('high')]], S.gfx))}<div class="mr mb"><button class="btn cream" id="mT"${S.trial ? '' : ' hidden'}>${t(S.trial ? 'ownB' : 'tryB')}</button></div></div></div><div class="ft">${where === 'title' ? '' : `<button class="btn cream" id="mH">${t('home')}</button>`}<button class="btn cream" id="mR">${t('restart')}</button><button class="btn mango" id="mX">${t(['Continue', 'Ituloy'])}</button></div>`, 'pmenu');
  for (const [id, k, q, w] of [['sM', 'music', 'mv', 'm'], ['sS', 'sfx', 'sv', 's']]) { const e = $(id); e.oninput = () => { const v = +e.value / 100; e.style.setProperty('--v', e.value + '%'); S[k] = vol[k] = v > 0; if (v) S[q] = vol[w] = v; audio.wake(); audio.levels(); ui.sound(); }; e.onchange = () => { state.save(); if (id === 'sS') snd('coin'); }; }
  c.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { snd('tap'); lang(b.dataset.l); menu(); }); c.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { snd('tap'); S.gfx = b.dataset.g; setMode(S.gfx, 1); state.save(); menu(); });
  c.querySelectorAll('[data-who]').forEach(b => b.onclick = () => { snd('pop', 4); who(b.dataset.who); menu(); });
  c.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { snd('tap'); story(+b.dataset.y); menu(); });
  $('mX').onclick = () => { snd('back'); shut(); }; if ($('mH')) $('mH').onclick = async () => { snd('tap'); run++; still(); await curtain(true); title(); };
  if ($('mV')) $('mV').onclick = () => { snd('tap'); news(menu); }; $('mT').onclick = tryOut; $('mR').onclick = () => { snd('tap'); ui.sheet(`<h2>${t('restart')}</h2><p>${t('sure')}</p><button class="btn mango wide" id="rN">${t('no')}</button><button class="btn coral wide" id="rY">${t('yes')}</button>`); $('rN').onclick = menu; $('rY').onclick = async () => { snd('tap'); run++; still(); await curtain(true); if (state.S.trial) { leave(); state.S.pk = ready(); state.save(); build2(); return; } if (where === 'pk') { leave(); state.S.pk = null; state.save(); build2(); return; } state.S.pk = null; state.save(); title(); }; };
}
// The menu and the news share the sheet with the shop and evening cards, so put those back afterwards
function hold() { kept = $('sheet').classList.contains('off') || $('card').dataset.over ? kept : [...$('card').childNodes, $('card').className]; const cls = kept?.at(-1); if (kept) $('card').replaceChildren(); $('card').dataset.over = 1; return cls; }
function shut() { delete $('card').dataset.over; if (kept) { const cls = kept.pop(); $('card').className = cls; $('card').replaceChildren(...kept); kept = null; } else ui.closeSheet(); }

async function boot() {
  const S = state.load(); $('ldT').textContent = t(['Getting the stall ready…', 'Inaayos ang tindahan…']); init($('cv')); input.init($('cv')); initFx(); ui.init(); document.body.insertAdjacentHTML('afterbegin', DEF);
  for (const k in FISH) if (FISH[k].mesh !== 2) PIC[k] = photo(fishMesh(k), { w: FISH[k].tail && !FISH[k].buy && k !== 'mayamaya' ? 1.8 : 1.5, az: .1, el: .12 }); for (const id of ['player', ...WHO, 'teroy', 'caloy', 'kardo', 'w1', 'w2', 'w3', 'n1', 'n2', 'n5', 'n7', 'n8', 'n9', 'n11', 'n12', 'n13', 'n14']) { const kid = id === 'tonton' ? .82 : id === 'gino' ? .9 : 1, p = person(id); p.face('happy', 'smile'); PIC[id] = photo(p.g, { w: 1.85 * kid, at: [0, 1.4 * kid, 0], az: .2, el: .08 }); p.off(); } faces();
  setMode(S.gfx); start();
  // The page learns here when a selling card is open. As a rule in the style sheet it made the phone check every button each time a small bubble appeared
  { const c = $('card'), look = () => { const b = document.body.classList, a = !!(c.matches('.srv') || c.querySelector('.srv')); if (b.contains('serving') !== a) b.toggle('serving', a); }; new MutationObserver(look).observe(c, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); look(); }
  addEventListener('pointerdown', () => audio.wake(), true); addEventListener('keydown', () => audio.wake(), true); for (const ev of ['pointerup', 'touchend', 'click']) addEventListener(ev, () => audio.wake(), true);
  ui.onMute = mute; $('tMute').onclick = mute; $('tNew').onclick = () => { snd('tap'); hold(); news(shut); }; $('tTry').onclick = tryOut; $('play').onclick = async () => { snd('win'); const l = ck.lookFirst(); if (l) { $('play').textContent = t('ckL'); $('play').disabled = true; const r = run; await l; $('play').disabled = false; if (r !== run) return; labels(); } await askWho(); build2(); }; $('stY').onclick = () => { snd('tap'); story(1); }; $('stN').onclick = () => { snd('tap'); story(0); }; $('lgE').onclick = () => { snd('tap'); lang('en'); }; $('lgT').onclick = () => { snd('tap'); lang('tl'); };
  ui.onMenu = () => { hold(); menu(); }; $('tMenu').onclick = () => { snd('tap'); ui.onMenu(); };
  document.fonts?.load("800 20px 'Baloo 2'");
  window.__suki = { pk, get S() { return state.S; }, ui, stats, quality, speed, soundCheck, title, where: () => where, info: () => ({ ...stats.info() }) }; document.body.classList.add('ready'); title(); state.onSave(() => ck.changed()); platform.onHide(h => { if (h) ck.changed(true); }); ck.open(cloudHooks);
}
(document.fonts?.load ? Promise.race([document.fonts.load("800 90px 'Baloo 2'", 'AG₱'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).catch(() => 0).then(boot).catch(e => { console.error(e); $('ldT').textContent = 'Hindi ma-load ang 3D sa device na ito. This device could not start the 3D view.'; });
