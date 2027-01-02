// Everything flat on top of the 3D view: speech, buttons, sheets and small notes.
import { S } from './state.js';
import { t } from '../data/text.js';
import { snd } from './audio.js';
import { every, slide, wide } from './stage.js';
import { platform } from './platform.js';
export const $ = id => document.getElementById(id);
export const ICON = {
  sound: '<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m17 9.500 5 5m0-5-5 5" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"><path d="M5 7h14M5 12h14M5 17h14"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20.500C5 15 2.500 11.800 2.500 8.200A4.900 4.900 0 0 1 12 6.500a4.900 4.900 0 0 1 9.500 1.700c0 3.600-2.500 6.800-9.500 12.300z" fill="currentColor"/></svg>',
  joke: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.500" fill="#ffd45e" stroke="#4a2c3a" stroke-width="2"/><path d="M6.500 10q1.700-2.600 3.400 0M14 10q1.700-2.600 3.400 0" fill="none" stroke="#4a2c3a" stroke-width="2" stroke-linecap="round"/><path d="M6.800 13.500h10.400a5.200 5.200 0 0 1-10.400 0z" fill="#4a2c3a"/></svg>',
  story: '<svg viewBox="0 0 24 24"><path d="M3 5.500h18v11H11l-5 4v-4H3z" fill="#fff" stroke="#4a2c3a" stroke-width="2" stroke-linejoin="round"/><path d="M7 9.300h10M7 12.700h6" stroke="#4a2c3a" stroke-width="2" stroke-linecap="round"/></svg>',
  extra: '<svg viewBox="0 0 24 24"><path d="M6 7c1 8 6 13 14 13-3-2-6-5-7-13-1-3-6-3-7 0z" fill="#e2604f" stroke="#4a2c3a" stroke-width="1.800" stroke-linejoin="round"/><path d="M9.500 4.800c0-1.500.5-2.300 1.500-3" fill="none" stroke="#4c8a4a" stroke-width="2.600" stroke-linecap="round"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 2.500 2.900 6.100 6.600.8-4.900 4.600 1.300 6.600L12 17.300l-5.900 3.300 1.300-6.600L2.500 9.400l6.600-.8z" fill="#ffd45e" stroke="#c98a16" stroke-width="1.800" stroke-linejoin="round"/></svg>',
  ask: '<svg viewBox="0 0 24 24"><path d="M8 8.500a4 4 0 1 1 5.600 3.700c-1.200.6-1.600 1.300-1.600 2.800" fill="none" stroke="#e2604f" stroke-width="3.400" stroke-linecap="round"/><circle cx="12" cy="20" r="2.200" fill="#e2604f"/></svg>',
  stall: '<svg viewBox="0 0 24 24"><path d="M4 11v9h16v-9" fill="#fff" stroke="#4a2c3a" stroke-width="2" stroke-linejoin="round"/><path d="M3 4h18l1.500 6a2.500 2.500 0 0 1-5 .5 2.700 2.700 0 0 1-5.500 0 2.700 2.700 0 0 1-5.500 0 2.500 2.500 0 0 1-5-.5z" fill="#ffcf4d" stroke="#4a2c3a" stroke-width="2" stroke-linejoin="round"/><path d="M12 19v-5m-2.500 2L12 13.500l2.500 2.500" fill="none" stroke="#1f8a8c" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffcf4d" stroke="#c98a16" stroke-width="2"/><path d="M9.500 18V6.500h3.300a3.400 3.400 0 0 1 0 6.800H9.500M7 8.800h10.500M7 11.200h10.500" fill="none" stroke="#8a5a14" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  hand: '<svg viewBox="0 0 48 60"><path d="M14 4c4 0 5 3 5 6v15c0-4 8-4 8 0v2c0-4 8-4 8 0v3c0-4 8-3 8 1v11c0 9-6 15-15 15-8 0-12-4-15-10L5 35c-2-4 3-7 6-4V10c0-3 0-6 3-6z" fill="#fff" stroke="#4a2c3a" stroke-width="3.400" stroke-linejoin="round"/></svg>',
};
export const PIC = {}; // little photos of 3D things, filled in at start
const show = (id, on) => $(id).classList.toggle('off', !on);
let queue = null;
export const ui = {
  loud: 0, get quiet() { return !S.story && !ui.loud; }, // story switched off. loud: the player asked for this talk, so it is told anyway
  init() {
    const vis = id => !$(id).classList.contains('off');
    every(() => { if (!wide()) return; const low = vis('sheet') && $('card').classList.contains('low'); slide(low ? .23 : vis('deal') || vis('haggle') || vis('ask') ? .17 : 0, vis('talk') && !low ? .1 : 0); });
  },
  clear() { ui.skip = false; for (const k of ['deal', 'talk', 'ask', 'haggle', 'sheet']) show(k, false); queue = null; $('talk').onclick = null; },
  sound() { for (const b of document.querySelectorAll('.muteB')) { b.innerHTML = S.music || S.sfx ? ICON.sound : ICON.mute; b.setAttribute('aria-label', 'Mute'); b.setAttribute('aria-pressed', !(S.music || S.sfx)); } },
  say(who, text, col = '#1f8a8c') {
    if (ui.skip || ui.quiet) return Promise.resolve();
    return new Promise(done => {
      show('talk', true); $('tkS').textContent = t('skipT'); $('tkN').textContent = who; $('tkN').style.background = col; const p = $('tkP'), full = [...text]; let n = 0, acc = 0; p.textContent = ''; const ghost = document.createElement('span'), rest = document.createElement('i'); p.append(ghost, rest); rest.textContent = text; $('tkGo').classList.add('off');
      ui.talking?.(true);
      const finish = () => { n = full.length; ghost.textContent = text; rest.textContent = ''; $('tkGo').classList.remove('off'); ui.talking?.(false); }, my = queue = { };
      const off = every(dt => { if (queue !== my) { off(); return; } if (n >= full.length) return; acc += dt * 38; while (acc >= 1 && n < full.length) { acc--; n++; if (n % 3 === 1 && /\S/.test(full[n - 1])) ui.voice?.(); } ghost.textContent = full.slice(0, n).join(''); rest.textContent = full.slice(n).join(''); if (n >= full.length) finish(); });
      $('tkS').onclick = e => { e.stopPropagation(); if (queue !== my) return; ui.skip = true; finish(); off(); queue = null; $('talk').onclick = null; snd('tap'); show('talk', false); if (S.story && !S.look.skipTip) { S.look.skipTip = 1; ui.float(t('storyTip'), innerWidth / 2, innerHeight * .35, 'wide'); } done(); };
      $('talk').onclick = () => { if (queue !== my) return; if (n < full.length) return finish(); off(); queue = null; $('talk').onclick = null; snd('tap'); show('talk', false); done(); };
    });
  },
  // Two or three big buttons. Resolves with the value.
  ask(title, list) {
    ui.skip = false; return new Promise(done => { show('ask', true); $('askT').textContent = title || ''; $('askT').hidden = !title; const box = $('askB'); box.innerHTML = '';
      list.forEach((o, i) => { const b = document.createElement('button'); b.className = 'btn ' + (o.c || (i ? 'teal' : 'mango')); b.innerHTML = o.pic ? `<img alt="" src="${o.pic}">` : ''; b.append(o.t); b.onclick = () => { snd('tap'); show('ask', false); done(o.v); }; box.append(b); }); });
  },
  float(text, x, y, c = '') { const lim = Math.min(innerWidth / 2, 34 + text.length * 6.5), e = document.createElement('div'); e.className = 'float ' + c; if (c === 'wide') document.querySelectorAll('.float.wide').forEach(o => o.remove()); e.textContent = text; e.style.left = Math.max(lim, Math.min(innerWidth - lim, x)) + 'px'; e.style.top = y + 'px'; document.body.append(e); setTimeout(() => e.remove(), 1500); },
  // The talking part of "tawad po!": joke, story, something extra, or go to the price
  deal({ list, mood, used, knows }) {
    return new Promise(done => {
      show('deal', true); $('lT').textContent = t('hTitle'); $('lF').innerHTML = smile(mood < .3 ? .2 : mood < .62 ? .5 : 1); $('lP').textContent = '₱' + list; $('lM').firstChild.style.width = Math.round(mood * 100) + '%'; $('lH').textContent = t('dHelp'); $('lB').innerHTML = '';
      for (const [k, label] of [['joke', 'dJoke'], ['story', 'dStory'], ['extra', 'dExtra'], ['price', 'dPrice']]) { const b = document.createElement('button'); b.className = 'btn ' + (k === 'price' ? 'mango' : 'cream'); b.innerHTML = ICON[k === 'price' ? 'coin' : k] + '<span></span>' + (knows[k] === 2 ? `<em>${ICON.heart}</em>` : ''); b.children[1].textContent = t(label); b.disabled = !!used[k]; b.dataset.deal = k; b.onclick = () => { snd('tap'); show('deal', false); done(k); }; $('lB').append(b); }
    });
  },
  haggle({ list, ask, onMove, face }) {
    return new Promise(done => {
      show('haggle', true); const r = $('hR'); r.min = ask; r.max = list; r.step = 1; r.value = list; $('hT').textContent = t('hTitle'); $('hH').textContent = t('hHelp'); $('hA').textContent = `${t('hThem')} ₱${ask}`; $('hY').textContent = `${t('hYou')} ₱${list}`; $('hD').textContent = t('hDeal');
      const paint = () => { const v = +r.value, k = face(v); r.style.setProperty('--p', (v - ask) / Math.max(1, list - ask) * 100 + '%'); $('hP').textContent = '₱' + v; $('hMood').textContent = t(['h1', 'h2', 'h3'][k > .66 ? 2 : k > .33 ? 1 : 0]); $('hF').innerHTML = smile(k); onMove(k); };
      let lastV = list; r.oninput = () => { if (Math.abs(r.value - lastV) > (list - ask) / 12) { lastV = +r.value; snd('scrub', Math.round((list - lastV) / 3)); } paint(); }; ui.haggleAgain = () => { show('haggle', true); paint(); };
      $('hD').onclick = async () => { snd('tap'); show('haggle', false); done(+r.value); }; paint();
    });
  },
  again() { return new Promise(done => { ui.haggleAgain(); $('hD').onclick = () => { snd('tap'); show('haggle', false); done(+$('hR').value); }; }); },
  sheet(html, cls = '') { show('sheet', true); $('card').className = 'card ' + cls; $('card').innerHTML = html; $('card').scrollTop = 0; return $('card'); },
  closeSheet() { show('sheet', false); },
};
export const smile = k => { const c = 6 * (k - .35); return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#ffd45e" stroke="#c98a16" stroke-width="2.500"/>${k > .66 ? '<path d="M10.500 17q3-4.500 6 0M23.500 17q3-4.500 6 0" fill="none" stroke="#4a2c3a" stroke-width="2.800" stroke-linecap="round"/>' : '<ellipse cx="13.500" cy="16" rx="2.300" ry="3.200" fill="#4a2c3a"/><ellipse cx="26.500" cy="16" rx="2.300" ry="3.200" fill="#4a2c3a"/>'}<path d="M12 ${26 - c * .4}Q20 ${26 + c * 2} 28 ${26 - c * .4}" fill="none" stroke="#4a2c3a" stroke-width="2.800" stroke-linecap="round"/><circle cx="8.500" cy="23" r="2.600" fill="#ff9d7a"/><circle cx="31.500" cy="23" r="2.600" fill="#ff9d7a"/></svg>`; };
export { show, platform };
