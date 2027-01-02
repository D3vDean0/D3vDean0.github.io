// What each stall can sell. New fish, spices and vegetables open with your level or with a goal, and every stall shows up to four kinds.
// it.pick: the kinds chosen for one stall. Without it the stall sells the usual ones. Nothing here draws.
import { ITEMS, GOOD } from './data.js';
import * as B from './boss.js';
export const MORE = { isda: ['hito', 'tahong', 'pompano', 'alimango', 'lapulapu', 'tuna'], rekado: ['sili', 'kalamansi', 'paminta', 'dilaw'], gulay: ['okra', 'sitaw', 'repolyo', 'ube', 'sayote'] };
export const MAX = 4, FISH100 = 100, HEARTS = 5;
export const OPENS = { hito: { lvl: 3 }, tahong: { lvl: 4 }, pompano: { lvl: 5 }, sili: { lvl: 5 }, kalamansi: { lvl: 6 }, okra: { lvl: 6 }, sitaw: { lvl: 6 }, alimango: { lvl: 7 }, paminta: { lvl: 7 }, repolyo: { lvl: 7 }, lapulapu: { goal: 'fish' }, ube: { goal: 'nita' }, tuna: { hall: 1 }, dilaw: { hall: 1 }, sayote: { hall: 1 } };
export const BASE = {}; for (const k in ITEMS) if (ITEMS[k].goods) BASE[k] = ITEMS[k].goods.slice();
const LATER = { isda: ['hipon', 'pusit'], rekado: ['luya', 'gata'], gulay: ['pechay', 'ampalaya'] }; // from the section upgrades in the big building
export const KINDS = Object.keys(MORE), all = k => [...BASE[k], ...MORE[k]], book = k => [...all(k), ...LATER[k]], isLater = g => KINDS.some(k => LATER[k].includes(g));
export const kindOf = g => Object.keys(BASE).find(k => k !== 'bilao' && (BASE[k].includes(g) || MORE[k]?.includes(g) || ITEMS[k].goods.includes(g)));
// ---- the goods of one stall. Sections that were upgraded sell their extra goods at every counter, on top of the chosen ones
const extra = k => ITEMS[k].goods.slice(BASE[k].length), made = new Map();
export function own(it) { const id = it.k + ':' + it.pick + ':' + ITEMS[it.k].goods.length; let d = made.get(id); if (!d) made.set(id, d = Object.assign(Object.create(ITEMS[it.k]), { goods: [...it.pick, ...extra(it.k)] })); return d; }
export const chosen = it => it.pick || BASE[it.k];
// ---- what is open. Counted from the game itself, so an older save has what it has already earned
const fishSold = P => (P.n.isda || 0) + (P.n.bilao || 0), nita = P => P.sk?.nita?.hearts || 0;
export const sincePier = P => !P.areas?.pier ? 0 : Math.max(0, fishSold(P) - (P.pierF || 0)), atPier = P => { P.pierF = fishSold(P); };
export function opened(P, g) { const o = OPENS[g]; return !o || !!P.gs?.[g] || (o.hall ? !!P.hl : o.lvl ? P.lvl >= o.lvl : o.goal === 'fish' ? sincePier(P) >= FISH100 : nita(P) >= HEARTS); }
export function keep(P) { for (const g in OPENS) if (!P.gs?.[g] && opened(P, g)) (P.gs ||= {})[g] = 1; } // once open, always open
export const way = (P, g) => OPENS[g].goal === 'fish' ? Math.min(FISH100, sincePier(P)) : Math.min(HEARTS, nita(P));
export const canPick = (P, it) => !!P.boss && !!MORE[it.k] && MORE[it.k].some(g => opened(P, g));
// Changing what a stall sells. What was left of the old goods is paid back at what it cost, but a gift is not
export function setPick(P, it, l) {
  l = all(it.k).filter(g => l.includes(g) && opened(P, g)).slice(0, MAX); if (!l.length) return 0; B.goods(it); const stay = [...l, ...extra(it.k)]; let back = 0;
  for (const g of Object.keys(it.g)) if (!stay.includes(g)) { back += it.g[g] * (it.c[g] || 0); delete it.g[g]; delete it.c[g]; }
  const gift = Math.min(back, it.free || 0); if (it.free) it.free -= gift; back = Math.round(back - gift); P.money += back; if (l.join() === BASE[it.k].join()) delete it.pick; else it.pick = l; B.goods(it); B.recount(it); return { back };
}
// ---- the Goods book. P.gd: what was ever sold
export const note = (P, g) => { (P.gd ||= {})[g] = 1; };
export function recall(P) { if (P.gd) return; P.gd = {}; for (const it of P.items) if (ITEMS[it.k].goods && it.sold >= 12) for (const g of ITEMS[it.k].goods) P.gd[g] = 1; if (fishSold(P) >= 3) P.gd.tilapia = 1; }
// What the regulars love. They ask for it when somebody sells it
export const FAV = { boyet: 'alimango', nita: 'ube', lola: 'sitaw', gino: 'hito', joy: 'pompano', dindo: 'kalamansi', bebang: 'okra', tonton: 'tahong' };
export const fans = g => Object.keys(FAV).filter(k => FAV[k] === g);
// ---- in season: each week one fish, one spice and one vegetable that is already open costs less and more people ask for it
export const SEASON = { c: .8, w: 1.5 }, weekOf = P => Math.floor((P.day - 1) / 7), daysLeft = P => 7 - (P.day - 1) % 7;
export function season(P) { // called every morning. A stall that was bought during the week joins in
  const w = weekOf(P); if (P.sea?.w !== w) P.sea = { w, l: {}, n: { ...P.sea?.n } }; const n = P.sea.n ||= {}; // n: the week each good last had its turn, so all of them come around
  KINDS.forEach((k, i) => { if (P.sea.l[k] || !P.items.some(it => it.k === k)) return; const l = all(k).filter(g => opened(P, g)), last = Math.min(...l.map(g => n[g] ?? -1)), f = l.filter(g => (n[g] ?? -1) === last); n[P.sea.l[k] = f[(w * 3 + i * 2 + 1) % f.length]] = w; });
}
export const seasonal = P => P.boss && P.sea?.w === weekOf(P) ? KINDS.map(k => P.sea.l[k]).filter(Boolean) : [], inSeason = (P, g) => seasonal(P).includes(g);
export const wanted = (P, g) => (P.w?.[g] || 1) > 1.45;
export const KT = {
  pickB: ['Choose what to sell', 'Pumili ng ititinda'], pickS: ['Choose kinds', 'Pumili ng uri'], pickT: ['What will this stall sell?', 'Ano ang ititinda rito?'], pickP: ['Choose up to {m} kinds. They stay the same until you change them.', 'Pumili ng hanggang {m} uri. Hindi ito magbabago hangga’t hindi mo pinapalitan.'],
  of: ['{n} of {m} chosen', '{n} sa {m} ang napili'], full: ['Take one out first. A stall shows up to {m} kinds.', 'Magtanggal muna ng isa. Hanggang {m} uri lang ang kasya.'], one: ['A stall needs at least one kind.', 'Kailangan ng puwesto ng kahit isang uri.'], ok: ['Done', 'Tapos na'], back: ['Leftover goods were returned: +₱{n}', 'Ibinalik ang natirang paninda: +₱{n}'],
  open: ['You can change this in the morning, before you open the market.', 'Mapapalitan ito sa umaga, bago magbukas ng palengke.'], hot: ['Wanted today', 'Hinahanap ngayon'], sells: ['Sells for ₱{s}', 'Benta ₱{s}'], plus: ['Also sold here, from your section upgrades: {l}', 'Tinitinda rin dito, galing sa section upgrade: {l}'], grill: ['Beach kitchen uses it', 'Gamit sa kusina sa dalampasigan'],
  need: ['Your beach kitchen cooks with {g}. Keep it at one stall.', 'Gamit ng kusina sa dalampasigan ang {g}. Itira ito sa isang puwesto.'],
  hall: ['Opens with the Grand Market Hall', 'Bubukas kasama ng Indoor Palengke'],
  lvl: ['Opens at level {n}', 'Bubukas sa level {n}'], fish: ['Sell {m} fish after the pier opens: {n}/{m}', 'Magbenta ng {m} isda pagkabukas ng pantalan: {n}/{m}'], nita: ['Reach {m} hearts with Auntie Nita: {n}/{m}', 'Umabot sa {m} puso kay Aling Nita: {n}/{m}'], later: ['From a section upgrade in the Grand Market Hall', 'Galing sa section upgrade sa Indoor Palengke'],
  tab: ['Goods', 'Paninda'], bookP: ['You have sold {n} of {m} kinds. Sell each one once to read about it.', '{n} sa {m} uri na ang naibenta mo. Magbenta ng tig-isa para mabasa ang tungkol dito.'], not: ['Not sold yet', 'Hindi pa naibebenta'], try: ['You can sell this now. Choose it for a stall in the morning.', 'Puwede mo na itong itinda. Piliin sa umaga para sa isang puwesto.'], love: ['{n}’s favorite', 'Paborito ni {n}'], allB: ['Your Goods book is complete!', 'Kumpleto na ang aklat ng paninda mo!'],
  isda: ['Fish and seafood', 'Isda at lamang-dagat'], rekado: ['Spices', 'Rekado'], gulay: ['Vegetables', 'Gulay'], sea: ['In season', 'Nasa panahon'], seaT: ['In season this week', 'Nasa panahon ngayong linggo'], seaP: ['They cost less to buy, and more people look for them.', 'Mas mura ang puhunan, at mas marami ang naghahanap.'], seaD: ['{n} more days', '{n} araw pa'], seaD1: ['Last day', 'Huling araw'], new1: ['New to sell: {g}', 'Bagong paninda: {g}'], newN: ['{n} new goods to sell', '{n} bagong paninda'], newS: ['Tap to see them in your book', 'Pindutin para makita sa aklat'],
};
export const FACT = {
  tilapia: ['A mother tilapia keeps her babies safe inside her mouth.', 'Itinatago ng inang tilapia ang mga anak niya sa loob ng bibig.'],
  bangus: ['Milkfish have no teeth. They eat soft water plants.', 'Walang ngipin ang bangus. Malambot na lumot ang kinakain nito.'],
  galunggong: ['Mackerel swim in big groups. It keeps them safe.', 'Sama-samang lumalangoy ang galunggong para ligtas sila.'],
  hito: ['Catfish can breathe air, and even wiggle across wet ground.', 'Nakakahinga ng hangin ang hito, at nakakagapang pa sa basang lupa.'],
  tahong: ['Mussels hold on to rocks with tiny threads they make themselves.', 'Kumakapit ang tahong sa bato gamit ang maliliit na sinulid na gawa nito.'],
  pompano: ['Pompano look for food where the waves meet the sand.', 'Naghahanap ng pagkain ang pompano kung saan humahampas ang alon sa buhangin.'],
  alimango: ['A crab that loses a claw can grow a new one.', 'Tinutubuan ulit ng sipit ang alimangong naputulan.'],
  lapulapu: ['Most groupers are born female. Some become male when they grow big.', 'Karamihan ng lapu-lapu ay ipinanganak na babae. Nagiging lalaki ang ilan paglaki.'],
  tuna: ['Tuna never stop swimming, not even when they rest.', 'Hindi tumitigil sa paglangoy ang tuna, kahit nagpapahinga.'],
  dilaw: ['Turmeric is so yellow that people also use it to color cloth.', 'Sobrang dilaw ng luyang dilaw, ginagamit din itong pangkulay ng tela.'],
  sayote: ['A chayote has one big seed. It can sprout right inside the fruit.', 'Isa lang ang malaking buto ng sayote. Puwede itong tumubo sa loob mismo ng bunga.'],
  hipon: ['A shrimp escapes backward, with one flick of its tail.', 'Paatras tumakas ang hipon, sa isang pitik ng buntot.'],
  pusit: ['A squid has three hearts.', 'Tatlo ang puso ng pusit.'],
  suka: ['Vinegar can be made from coconut, palm or sugar cane.', 'Puwedeng gawin ang suka mula sa niyog, sasa o tubo.'],
  bagoong: ['Shrimp paste is tiny shrimp and salt, left to rest for weeks.', 'Ang bagoong ay maliliit na alamang at asin na ibinuro nang ilang linggo.'],
  bawang: ['Plant one garlic clove, and a whole new bulb can grow.', 'Magtanim ng isang butil ng bawang, at puwedeng tumubo ang isang buong ulo.'],
  sibuyas: ['A cold onion makes you cry less when you cut it.', 'Mas hindi nakakaiyak hiwain ang malamig na sibuyas.'],
  sili: ['Birds cannot feel the heat of chili. They eat it and spread the seeds.', 'Hindi nararamdaman ng ibon ang anghang ng sili. Kinakain nila ito at naikakalat ang buto.'],
  kalamansi: ['Calamansi turns orange when it is ripe, but most people use it green.', 'Nagiging kahel ang hinog na kalamansi, pero berde ito madalas gamitin.'],
  paminta: ['Black pepper is a small berry, dried until it turns dark.', 'Maliit na bunga ang paminta, pinatuyo hanggang umitim.'],
  luya: ['Ginger is not a root. It is a stem that grows under the ground.', 'Hindi ugat ang luya. Tangkay ito na tumutubo sa ilalim ng lupa.'],
  gata: ['Coconut milk is pressed from the white meat, not the water inside.', 'Pinipiga ang gata mula sa puting laman ng niyog, hindi sa sabaw nito.'],
  kangkong: ['Water spinach has hollow stems, so it can float.', 'Walang laman ang loob ng tangkay ng kangkong, kaya lumulutang ito.'],
  talong: ['For plant experts, an eggplant is a berry!', 'Para sa mga eksperto sa halaman, berry ang talong!'],
  kamatis: ['A tomato is a fruit, even if we cook it like a vegetable.', 'Prutas ang kamatis, kahit niluluto natin na parang gulay.'],
  kalabasa: ['You can eat squash flowers too.', 'Nakakain din ang bulaklak ng kalabasa.'],
  okra: ['Cut an okra across, and every slice looks like a little flower.', 'Hiwain nang pahalang ang okra, at parang munting bulaklak ang bawat piraso.'],
  sitaw: ['One of these beans can grow longer than your arm.', 'Puwedeng mas humaba pa sa braso mo ang isang sitaw.'],
  repolyo: ['A cabbage is one big bud, with its leaves folded tight.', 'Isang malaking usbong ang repolyo, mahigpit na nakatiklop ang mga dahon.'],
  ube: ['Purple yam hides under the ground while its vine climbs up.', 'Nakatago sa lupa ang ube habang umaakyat ang baging nito.'],
  pechay: ['Bok choy can be ready about a month after planting.', 'Puwede nang anihin ang pechay mga isang buwan pagkatanim.'],
  ampalaya: ['A ripe bitter melon turns orange and bursts open.', 'Nagiging kahel at bumubuka ang hinog na ampalaya.'],
};
export const name = g => GOOD[g][2];
