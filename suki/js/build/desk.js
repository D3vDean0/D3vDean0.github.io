// Behind the counter on a day as the boss: you choose, measure, clean and wrap for one person at a time.
// Fish and vegetables go on the scale, rekado is poured or scooped. Nothing here is on a clock.
import { V, toScreen, wait } from '../core/stage.js';
import { ui, $, PIC } from '../core/ui.js';
import { snd } from '../core/audio.js';
import { burst } from '../core/fx.js';
import { t } from '../data/text.js';
import { num } from '../data/goals.js';
import { pic as goodPic } from '../phases/kit.js';
import { GOOD } from './data.js';
import { ASK as FASK } from './hand.js';
import { dial } from './handui.js';
import * as B from './boss.js';
import * as sim from './sim.js';
import * as crowd from './shoppers.js';
const R = Math.random, r5 = n => Math.round(n / 5) * 5, peso = n => '₱' + num(Math.round(n)), gp = g => PIC[g] || goodPic(g), gn = g => t(GOOD[g][2]);
// kg: what one piece of stock weighs. g: how heavy one fish or vegetable is, in grams. pour: measured in a jar
export const SORT = {
  tilapia: { kg: .7, g: [220, 380], cl: .65 }, bangus: { kg: .7, g: [350, 620], cl: .65 }, galunggong: { kg: .7, g: [110, 190], cl: .4 },
  kangkong: { kg: .5, g: [90, 170], cl: .6 }, talong: { kg: .5, g: [110, 190], cl: .5 }, kamatis: { kg: .5, g: [70, 130], cl: .5 }, kalabasa: { kg: .5, g: [230, 420], cl: .4 },
  hito: { kg: .7, g: [240, 400], cl: .65 }, pompano: { kg: .7, g: [260, 420], cl: .6 }, lapulapu: { kg: .7, g: [320, 560], cl: .65 }, alimango: { kg: .7, g: [260, 460], cl: 0 }, tahong: { pour: 1 },
  tuna: { kg: .7, g: [340, 600], cl: .6 }, sayote: { kg: .5, g: [170, 290], cl: .5 }, dilaw: { pour: 1 },
  okra: { kg: .5, g: [80, 140], cl: .5 }, sitaw: { kg: .5, g: [110, 190], cl: .5 }, repolyo: { kg: .5, g: [240, 430], cl: .4 }, ube: { kg: .5, g: [220, 400], cl: .6 }, sili: { pour: 1 }, kalamansi: { pour: 1 }, paminta: { pour: 1 },
  suka: { pour: 1 }, bagoong: { pour: 1 }, bawang: { pour: 1 }, sibuyas: { pour: 1 },
  mangga: { kg: .7, g: [180, 320], cl: .4 }, saging: { kg: .6, g: [90, 160], cl: 0 }, dalanghita: { kg: .5, g: [80, 140], cl: .4 }, santol: { kg: .6, g: [120, 210], cl: .5 }, sinigang: { pour: 1 }, pinakbet: { pour: 1 }, prito: { pour: 1 }, sinangag: { pour: 1 },
  hipon: { pour: 1 }, pusit: { kg: .6, g: [150, 280], cl: 0 }, pechay: { kg: .5, g: [120, 200], cl: .6 }, ampalaya: { kg: .5, g: [120, 210], cl: .4 }, luya: { pour: 1 }, gata: { pour: 1 }, pakwan: { kg: 1.4, g: [420, 760], cl: 0 }, halohalo: { pour: 1 }, lumpia: { pour: 1 }, ginataan: { pour: 1 },
};
const ASK = {
  tuna: [['The big strong blue one. I will grill a slice.', '’Yung malaki at asul. Iihawin ko ang isang hiwa.']], dilaw: [['The one that turns everything yellow.', '’Yung nakakadilaw ng lahat.']], sayote: [['The green one shaped like a pear, for chicken soup.', '’Yung berdeng parang peras, pang-tinola.']],
  hito: [['The dark one with whiskers. I will grill it.', '’Yung maitim na may bigote. Iihawin ko.']], tahong: [['The blue-green shells, for a big bowl of soup.', '’Yung may berdeng balat, pang-sabaw.']], pompano: [['The flat silver one with yellow fins.', '’Yung lapad at pilak na may dilaw na palikpik.']], alimango: [['The one with big claws! Careful with your fingers.', '’Yung may malaking sipit! Ingat sa daliri.']], lapulapu: [['The red one with spots, to steam with ginger.', '’Yung pulang may batik, isisteam ko na may luya.']],
  sili: [['Something small and very hot!', '’Yung maliit pero sobrang anghang!']], kalamansi: [['The small green sour ones, to squeeze on noodles.', '’Yung maliliit na berdeng maasim, pampiga sa pancit.']], paminta: [['The little black ones that make me sneeze.', '’Yung maliliit na itim na nakakabahing.']],
  okra: [['The green fingers, please. Young ones.', '’Yung parang berdeng daliri. ’Yung bata pa.']], sitaw: [['The very long green ones, for sour soup.', '’Yung mahahabang berde, pang-sinigang.']], repolyo: [['The big round leafy one.', '’Yung malaki at bilog na puro dahon.']], ube: [['The purple one from under the ground, for dessert.', '’Yung kulay-ube na galing sa lupa, panghimagas.']],
  kangkong: [['Something green and leafy, for sour soup.', '’Yung berde at madahon, pang-sinigang.']], talong: [['The long purple one. I will grill it.', '’Yung mahabang kulay-ube. Iihawin ko.']], kamatis: [['Red and round, for the sawsawan.', '’Yung pula at bilog, pang-sawsawan.']], kalabasa: [['The orange one, for coconut milk stew.', '’Yung kulay-kahel, pang-ginataan.']],
  mangga: [['Yellow and sweet, for the children.', '’Yung dilaw at matamis, para sa mga bata.']], saging: [['The long yellow ones, for a snack.', '’Yung mahahabang dilaw, pangmerienda.']], dalanghita: [['The small orange ones I can peel by hand.', '’Yung maliliit na kulay-kahel na nababalatan sa kamay.']], santol: [['The round one. We eat it with salt.', '’Yung bilog. May asin pag kinakain.']],
  sinigang: [['Something sour and hot, with soup.', '’Yung maasim at mainit, may sabaw.']], pinakbet: [['The one with all the vegetables.', '’Yung puro gulay.']], prito: [['The crispy one, with a head and a tail.', '’Yung malutong, may ulo at buntot.']], sinangag: [['Just rice, but make it smell like garlic.', 'Kanin lang, pero amoy-bawang.']],
  hipon: [['The small ones with long whiskers, please. Still jumping!', '’Yung maliliit na may mahabang bigote. ’Yung tumatalon pa!']], pusit: [['The one with many arms, for soy and vinegar stew.', '’Yung maraming galamay, pang-adobo.']], pechay: [['White stems, wide green leaves. For beef soup.', 'Puti ang tangkay, malapad ang dahon. Pang-nilaga.']], ampalaya: [['The bitter one. Grandpa says it is healthy.', '’Yung mapait. Pampalusog daw, sabi ni Lolo.']], luya: [['For my sore throat, to make ginger tea.', 'Pang-salabat, masakit ang lalamunan ko.']], gata: [['The creamy white one, for coconut milk stew.', '’Yung puti at malapot, pang-ginataan.']],
  pakwan: [['The big one, green outside and red inside!', '’Yung malaki, berde sa labas at pula sa loob!']], halohalo: [['The cold one with everything inside!', '’Yung malamig na halo-halo ang laman!']], lumpia: [['The crunchy rolls, please.', '’Yung malulutong na nakarolyo.']], ginataan: [['Something sweet and warm for a snack.', '’Yung matamis at mainit, pangmerienda.']],
  suka: [['Something sour, for vinegar fish.', '’Yung maasim, pang-paksiw.']], bagoong: [['Something salty, to go with green mango.', '’Yung maalat, pares sa hilaw na mangga.']], bawang: [['For garlic rice. It smells so good!', 'Pang-sinangag. Ang bango!']], sibuyas: [['The one that makes me cry when I cut it.', '’Yung nakakaiyak pag hinihiwa.']],
};
export const DT = {
  beS: ['Be the seller', 'Ako ang titinda'], sellB: ['Sell', 'Magtinda'], outB: ['Let the team sell', 'Team na ang titinda'], outH: ['See the market', 'Tingnan ang palengke'], whereS: ['Where will you sell?', 'Saan ka magtitinda?'], whereP: ['You stand behind the stall and serve each customer yourself. The rest of the team keeps working.', 'Tatayo ka sa likod ng puwesto at ikaw ang mag-aasikaso sa bawat mamimili. Tuloy ang trabaho ng iba.'], noneL: ['Nothing left here. Refill first.', 'Ubos na rito. Mag-refill muna.'],
  please: ['{g}, please.', '{g} nga.'], tapG: ['Choose what they want, then tap to put it on the scale', 'Piliin ang gusto nila, tapos i-tap para timbangin'], tapR: ['Choose what they want', 'Piliin ang gusto nila'], holdP: ['Hold the button until the green line', 'Pindutin nang matagal hanggang sa berdeng guhit'], pour: ['Hold to pour', 'Pindutin para magbuhos'], scoop: ['Hold to scoop', 'Pindutin para magsandok'], again: ['Put it back', 'Ibalik'],
  goR: ['Next: rinse', 'Hugasan na'], goC: ['Next: clean', 'Linisin na'], goW: ['Wrap it', 'Balutin na'],
  rinA: ['Please rinse it.', 'Pakihugasan po.'], rinT: ['Swipe to rinse off the soil', 'Kuskusin para matanggal ang lupa'], rinO: ['Fresh and clean!', 'Sariwa at malinis!'], pay: ['That is {p}, please.', '{p} po lahat.'], sup: ['Hmm, {p}? Can it be {q}, my friend?', 'Hmm, {p}? Puwede bang {q}, suki?'],
};
// The steps at this counter, for this customer. Clean or rinse is there only for someone who asks for it
const NAMES = { pick: ['Choose', 'Pumili'], weigh: ['Weigh', 'Timbang'], pour: ['Pour', 'Buhos'], scoop: ['Scoop', 'Sandok'], clean: ['Clean', 'Linis'], rinse: ['Rinse', 'Hugas'], pack: ['Wrap', 'Balot'] };
const PICK = { rekado: 'jar', gulay: 'leaf', prutas: 'mango', karinderya: 'ulam' }, POUR = ['suka', 'bagoong', 'gata'];
export const steps = () => { if (!cur) return null; const { it, g, cl } = cur, S = SORT[g], dish = it.k === 'karinderya', m = !S.pour ? ['scale', 'weigh'] : POUR.includes(g) ? ['drop', 'pour'] : ['ladle', 'scoop'], l = [[PICK[it.k] || 'fish', 'pick'], m, ...(cl ? [SOIL(g) ? ['drop', 'rinse'] : ['brush', 'clean']] : []), [dish ? 'bayong' : 'wrap', 'pack']]; return { list: l.map(([i, n]) => [i, NAMES[n]]), at: cur.at === 'pick' ? cur.k ? 1 : 0 : cur.at === 'clean' ? 2 : cur.at === 'pack' ? l.length - 1 : l.length }; };
let c, P, cur = null; const D = (k, v) => t(DT[k], v), H = (k, v) => c.L(k, v), SOIL = g => !B.FISH.includes(g), LIQ = { suka: '#e9d9a6', bagoong: '#a8506a', bawang: '#fff3df', sibuyas: '#c987b5', sinigang: '#e9c47c', pinakbet: '#8fbf5a', prito: '#d0924a', sinangag: '#fbeecb', hipon: '#ff9a7a', luya: '#d9ad6c', gata: '#fffdf6', tahong: '#3f6f7d', dilaw: '#f0a52e', sili: '#e95f4e', kalamansi: '#8fc94f', paminta: '#4d3d3a', halohalo: '#d9b8f0', lumpia: '#d9994a', ginataan: '#e6d3f0' };
export const open = ctx => { c = ctx; P = c.P; cur = null; };
export const busy = () => !!cur;
export const stop = () => { if (!cur) return; const d = cur.done; cur = null; ui.closeSheet(); d(); };
const head = () => `<div class="cust">${cur.s.id ? `<img alt="" src="${PIC[cur.s.id]}">` : ''}<div>${cur.s.id ? `<b>${c.name(cur.s.id)}</b>` : ''}<p>“${cur.say}”</p></div></div>`, st = (x, ok) => `<p class="st2${ok ? ' ok' : ''}" id="dkS">${x}</p>`, cap1 = x => x[0].toUpperCase() + x.slice(1);
// The one in front asks for one or two portions of what they came for
export function serve(s, it) {
  B.goods(it); const g = s.want[0], S = SORT[g], few = S.pour || S.kg * 4000 / (S.g[0] + S.g[1]) < 7, n = Math.min(it.g[g], few && R() < .35 ? 2 : 1); /* never more than about six pieces to tap */ if (!n || c.busy()) return 0; snd('tap'); s.offer = s.offer === 'tale' ? 'tale' : null;
  const l = ASK[g] || FASK[g]; cur = { s, it, g, n, want: S.pour ? n : Math.round(n * S.kg * 10) / 10, k: null, at: 'pick', cl: !S.pour && R() < S.cl, on: new Set(), tray: {}, o: {}, say: R() < .45 ? D('please', { g: cap1(gn(g)) }) : t(l[R() * l.length | 0]) };
  c.close(s, () => new Promise(done => { cur.done = done; pickIt(); }), 1).then(() => c.after()); return 1;
}
// Enough pieces of each kind to reach what they ask for, from small to big
const tray = k => cur.tray[k] ||= (() => { const [a, b] = SORT[k].g, l = []; let w = 0; while (l.length < 6 || w < cur.want * 1500 && l.length < 14) { const x = Math.round((a + R() * (b - a)) / 10) * 10; l.push(x); w += x; } return l.sort((x, y) => x - y); })();
const kinds = () => `<div class="kinds k${sim.def(cur.it).goods.length}">${sim.def(cur.it).goods.map(x => `<button data-k="${x}" aria-pressed="${x === cur.k}" ${cur.it.g[x] ? '' : 'disabled'}><img alt="" src="${gp(x)}"><b>${gn(x)}</b><small>${H('hv', { n: cur.it.g[x] || 0 })}</small></button>`).join('')}</div>`;
const wrong = () => { snd('back'); cur.s.p?.face('shy', 'oh'); cur.say = H('wrong', { c: D('please', { g: cap1(gn(cur.g)) }) }); cur.o.wrong = 1; cur.k = null; cur.on = new Set(); cur.fill = 0; pickIt(); };
const choose = e => e.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (!SORT[b.dataset.k].pour !== !SORT[cur.g].pour) return wrong(); /* weighed and scooped goods never mix up */ snd('pop', 2); if (cur.k !== b.dataset.k) { cur.on = new Set(); cur.fill = 0; } cur.k = b.dataset.k; pickIt(); });
const toNext = () => cur.cl ? SOIL(cur.g) ? D('goR') : D('goC') : D('goW');
function pickIt() {
  const { k, want } = cur; if (SORT[cur.g].pour) return jar(); const l = k ? tray(k) : [], w = [...cur.on].reduce((a, i) => a + l[i], 0) / 1000, r = w / want, sak = Math.abs(r - 1) <= .06;
  const e = c.panel(`${head()}${kinds()}<div class="wgh"><div class="tray">${l.map((q, i) => `<button data-i="${i}" aria-pressed="${cur.on.has(i)}" aria-label="${gn(k)}"><img alt="" src="${gp(k)}" style="width:${Math.round(28 + 30 * Math.sqrt(q / 650))}px"></button>`).join('')}</div><div class="scl">${dial(w, want)}<b>${H('kg', { n: w.toFixed(2) })}</b><small>${H('wants', { n: want })}</small></div></div>${st(!w ? D('tapG') : r < .88 ? H('short') : sak ? H('sakto') : r > 1.12 ? H('heavy') : H('good'), sak)}
<div class="two"><button class="btn cream" id="dkN">${H('none')}</button><button class="btn mango" id="dkG" ${r >= .88 ? '' : 'disabled'}>${toNext()}</button></div>`, 'low srv');
  choose(e); e.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; snd('slap'); cur.on.has(i) ? cur.on.delete(i) : cur.on.add(i); pickIt(); }); $('dkN').onclick = refuse;
  $('dkG').onclick = () => { if (k !== cur.g) return wrong(); cur.o.sakto = sak; cur.pay = Math.min(r, 1.12); cur.heavy = r > 1.12; snd('pour'); cur.cl ? clean() : wrapUp(); };
}
// Vinegar and bagoong are poured, garlic and onions are scooped. Hold the button, let go at the line
function jar() {
  const { k, n } = cur, col = LIQ[k] || '#fff', top = n === 2 ? 96 : 60, y = v => 122 - v * top, liquid = k === 'suka' || k === 'bagoong' || k === 'gata'; let raf = 0, last = 0;
  const e = c.panel(`${head()}${kinds()}<div class="jar"><svg viewBox="0 0 110 134"><path d="M22 14h66v10q8 6 8 16v76q0 10-10 10H24q-10 0-10-10V40q0-10 8-16z" fill="#fffdf9" stroke="#8a6b58" stroke-width="3"/><clipPath id="jc"><path d="M24 24h62q7 6 7 16v76q0 7-7 7H24q-7 0-7-7V40q0-10 7-16z"/></clipPath><g clip-path="url(#jc)"><rect id="jrF" x="10" y="122" width="90" height="120" fill="${col}"/></g><path d="M12 ${y(1)}h86" stroke="#3f9d56" stroke-width="4" stroke-dasharray="7 5"/><rect x="10" y="${y(1.08)}" width="90" height="${top * .16}" fill="#3f9d56" opacity=".2"/></svg><div>${k ? `<button class="btn mango" id="jrB">${D(liquid ? 'pour' : 'scoop')}</button><button class="lnk" id="jrX">${D('again')}</button>` : `<p>${D('tapR')}</p>`}</div></div>${st(k ? D('holdP') : '&nbsp;')}<div class="two"><button class="btn cream" id="dkN">${H('none')}</button><button class="btn mango" id="dkG" disabled>${toNext()}</button></div>`, 'low srv');
  choose(e); $('dkN').onclick = refuse; if (!k) return; const draw = () => { const v = cur?.fill || 0, sak = Math.abs(v - 1) <= .08; $('jrF').setAttribute('y', y(v)); $('dkG').disabled = v < .85; $('dkS').textContent = !v ? D('holdP') : v < .85 ? H('short') : sak ? H('sakto') : v > 1.12 ? H('heavy') : H('good'); $('dkS').classList.toggle('ok', sak); };
  const run = now => { if (!raf || !cur || !$('jrB')) return; const dt = Math.min(.05, (now - last) / 1000); last = now; cur.fill = Math.min(1.25, (cur.fill || 0) + dt * .55); draw(); raf = requestAnimationFrame(run); }, end = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } }, b = $('jrB');
  b.onpointerdown = ev => { ev.preventDefault(); b.setPointerCapture?.(ev.pointerId); if (raf) return; snd(liquid ? 'pour' : 'scrub'); last = performance.now(); raf = requestAnimationFrame(run); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = end; b.oncontextmenu = ev => ev.preventDefault();
  b.onkeydown = ev => { if (ev.key === ' ' || ev.key === 'Enter') { cur.fill = Math.min(1.25, (cur.fill || 0) + .08); draw(); } }; $('jrX').onclick = () => { end(); cur.fill = 0; snd('pop', 1); draw(); };
  $('dkG').onclick = () => { end(); if (k !== cur.g) return wrong(); const v = cur.fill; cur.o.sakto = Math.abs(v - 1) <= .08; cur.pay = Math.min(v, 1.12); cur.heavy = v > 1.12; snd('pop', 4); wrapUp(); }; draw();
}
// Scales come off a fish, soil comes off a vegetable
function clean() {
  cur.at = 'clean'; const { k } = cur, soil = SOIL(k), a = soil ? D('rinA') : H('cleanA'); let left, dead = 0; cur.say = a;
  const e = c.panel(`${head()}<div class="brd${soil ? ' soil' : ''}" id="brd"><img alt="" src="${gp(k)}">${Array.from({ length: 22 }, (_, i) => `<i style="left:${22 + (i % 8) * 7.2 + (i >> 3) * 2.4}%;top:${36 + (i >> 3) * 11 + (i % 2) * 5}%"></i>`).join('')}</div>${st(soil ? D('rinT') : H('cleanT'))}<button class="btn cream wide" id="dkC">${H('asIs')}</button>`, 'low srv'), b = $('brd'), dots = [...b.querySelectorAll('i')]; left = dots.length;
  const rub = ev => { if (dead) return; for (const d of dots) { if (d.off) continue; const r = d.getBoundingClientRect(); if (Math.hypot(r.left + r.width / 2 - ev.clientX, r.top + r.height / 2 - ev.clientY) < 30) { d.off = 1; d.className = 'off'; if (--left % 3 === 0) snd('scrub'); } } if (!left) { dead = 1; cur.o.clean = 1; b.classList.add('ok'); $('dkS').textContent = soil ? D('rinO') : H('cleanOk'); $('dkS').classList.add('ok'); $('dkC').textContent = H('next'); $('dkC').className = 'btn mango wide'; snd('splash'); snd('win'); cur.s.p?.face('wow', 'grin'); } };
  b.onpointerdown = ev => { b.setPointerCapture?.(ev.pointerId); rub(ev); }; b.onpointermove = rub; $('dkC').onclick = () => { snd('tap'); wrapUp(); };
}
// Poured and scooped goods go home in a small clear bag tied with a string, the palengke way
const bag = col => `<svg viewBox="0 0 64 44"><path d="M25 12C14 17 11 25 13 34c1 6 5 8 19 8s18-2 19-8c2-9-1-17-12-22z" fill="#fffdf9" stroke="#8a6b58" stroke-width="2.400" stroke-linejoin="round"/><path d="M14.500 25c5 3 30 3 35 0 1 5 0 9-1 11-2 4-6 4.500-16.500 4.500S17.500 40 15.500 36c-1-2-2-6-1-11z" fill="${col}"/><path d="M25 12l-5-8c5 1 7 0 12-1 5 1 7 2 12 1l-5 8z" fill="#fffdf9" stroke="#8a6b58" stroke-width="2.400" stroke-linejoin="round"/><path d="M24 12.500h16" stroke="#f0705c" stroke-width="4" stroke-linecap="round"/></svg>`;
function wrapUp() {
  if (!cur) return; cur.at = 'pack'; const S = SORT[cur.g], art = S.pour ? bag(LIQ[cur.g] || '#fff') : `<svg viewBox="0 0 64 44"><path d="M6 12 32 5l26 7v22l-26 7-26-7z" fill="#f3e3c2" stroke="#8a6b58" stroke-width="2.500" stroke-linejoin="round"/><path d="M6 12l26 9 26-9M32 21v20" fill="none" stroke="#8a6b58" stroke-width="2"/><path d="M19 8.500v29M45 8.500v29" stroke="#f0705c" stroke-width="2.500"/></svg>`;
  c.panel(`${head()}<div class="wrp">${art}<div class="bar"><s></s><i id="knt"></i></div></div>${st(H('wrapT'))}<button class="btn mango wide" id="dkW">${H('tie')}</button>`, 'low srv');
  $('dkW').onclick = async () => { const me = cur, k = $('knt'), b = k.parentNode.getBoundingClientRect(), r = k.getBoundingClientRect(), ok = Math.abs((r.left + r.width / 2 - b.left) / b.width - .5) < .14; $('dkW').disabled = true; k.style.animationPlayState = 'paused'; cur.o.wrap = ok; snd('paper'); if (ok) snd('win'); $('dkS').textContent = H(ok ? 'wrapOk' : 'wrapSo'); $('dkS').classList.toggle('ok', ok); await wait(550); if (cur === me && cur) price(); };
}
const total = rate => r5(sim.price(cur.it, cur.g) * cur.n * cur.pay * rate);
// The price was set in the morning. Some still ask for tawad, and it is fine to say no
function price() {
  cur.at = 'pay'; const { g, it, s } = cur; if (!(B.tooMuch(P, it, g) || s.id === 'nita' || R() < .12)) return sold(1); s.p?.face('shy', 'oh'); cur.say = D('sup', { p: peso(total(1)), q: peso(total(.88)) });
  c.panel(`${head()}<div class="two"><button class="btn cream" id="dkL">${H('yes', { p: peso(total(.88)) })}</button><button class="btn mango" id="dkM">${H('mid', { p: peso(total(.94)) })}</button></div>`, 'low srv'); $('dkL').onclick = () => { cur.o.kind = 1; sold(.88); }; $('dkM').onclick = () => sold(.94);
}
function refuse() { if (!cur) return; snd('back'); cur.s.p?.face('sad', 'frown'); over({ no: 1, say: H('tNo') }); }
function sold(rate) {
  if (!cur) return;
  const { s, it, g, n, o, heavy } = cur, tip = (o.sakto ? 5 : 0) + (o.clean ? 10 : 0) + (o.wrap ? 5 : 0), v = total(rate), hearts = s.id && (o.sakto || o.kind || heavy || o.clean) && !o.wrong ? 1 : 0; sim.soldHand(P, it, g, n, v + tip); if (hearts) { const b = (P.sk ||= {})[s.id] ||= { hearts: 0, knows: {}, c: 0 }; b.hearts++; }
  s.p?.face(o.sakto || heavy ? 'wow' : 'happy', o.sakto || heavy ? 'grin' : 'open'); s.p?.jump(.2); over({ v, tip, hearts, say: H(o.sakto ? 'tS' : heavy ? 'tH' : o.kind ? 'tK' : 't1') });
}
async function over(r) {
  const { s, it, g, done } = cur; cur = null; ui.closeSheet(); const at = V(s.x, 2.4, s.z), [a, b] = toScreen(at);
  if (!r.no) { snd('coin'); ui.float('+' + peso(r.v) + (r.tip ? ` +${r.tip}` : ''), a, Math.max(90, b), 'pay'); burst('coin', at.clone().setY(1.5), 6); if (r.hearts) { snd('heart'); burst('heart', at, 8, { wide: .9 }); } sim.addFeel(P, 'fresh', 1 + r.hearts); c.xp(5 + Math.round(r.v / 9)); }
  c.toast(r.say, 2200); c.say(s, r.say); await wait(650); crowd.handed(s, it, g, !r.no); c.save(); done();
}
