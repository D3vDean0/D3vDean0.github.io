// The weather of each day: what it is called, and what it makes people buy. It never costs the player a day. Nothing here draws.
import { eventOf, hand } from './hand.js';
export const KINDS = ['fair', 'hot', 'wind', 'rain'];
export const WX = {
  fair: { ic: 'fair', n: ['Fair weather', 'Maaliwalas'], h: ['A bit of sun, a bit of cloud. People buy a little of everything.', 'Konting araw, konting ulap. Halo-halo ang bibilhin.'], w: {} },
  hot: { ic: 'sun', n: ['Hot and sunny', 'Mainit'], h: ['Cold drinks, ice cream and fruit sell fast.', 'Mabenta ang malamig na inumin, sorbetes at prutas.'], w: { kalamansi: 1.6, okra: 1.2, halohalo: 2.6, pakwan: 2.2, ginataan: .6, softdrink: 2.4, juice: 2.2, sorbetes: 2.6, dalanghita: 1.8, mangga: 1.5, talong: 1.3, sinigang: .5, kape: .5, noodles: .7 } },
  wind: { ic: 'wind', n: ['Windy', 'Mahangin'], h: ['Fewer boats went out, so mackerel costs more. Coffee and noodles sell well.', 'Konti ang pumalaot, kaya mas mahal ang galunggong. Mabenta ang kape at noodles.'], w: { kape: 1.9, noodles: 1.7, luya: 1.6, ginataan: 1.6, halohalo: .6, sinangag: 1.4, sorbetes: .6, galunggong: .8 }, c: { galunggong: 1.18 } },
  rain: { ic: 'rain', n: ['Rainy', 'Maulan'], h: ['Sour soup weather: milkfish, water spinach and tomatoes. Hot coffee and noodles too.', 'Panahon ng sinigang: bangus, kangkong at kamatis. Pati mainit na kape at noodles.'], w: { tahong: 1.6, hito: 1.3, sitaw: 1.5, paminta: 1.3, hipon: 1.4, luya: 1.7, ginataan: 1.9, halohalo: .4, pakwan: .7, pechay: 1.4, bangus: 1.7, kangkong: 1.7, kamatis: 1.5, sibuyas: 1.3, sinigang: 2, kape: 2, noodles: 2, softdrink: .6, sorbetes: .4 } },
};
export const skyOf = day => eventOf(day) === 'rain' || day > 8 && day % 7 === 4 ? 'rain' : day < 2 ? 'fair' : ['hot', 'fair', 'wind', 'hot', 'fair'][(day * 3) % 5];
export const sky = P => P.wx?.d === P.day ? P.wx.k : skyOf(P.day);
export const CLEARS = 900; // the rain stops at 3 PM, and then comes the rainbow
export const raining = P => sky(P) === 'rain' && !P.done && (!!hand(P) || P.min < CLEARS);
export const bow = P => sky(P) === 'rain' && !hand(P) && P.min >= CLEARS && P.min < 1110;
// How much the weather changes the wish for g. A rainy day event already counts its rain
export const pulls = (P, k, g) => k === 'rain' && P.ev === 'rain' ? 1 : WX[k].w[g] || 1;
export function change(P, k) { const old = sky(P); P.wx = { d: P.day, k }; for (const g in P.w || {}) P.w[g] *= pulls(P, k, g) / pulls(P, old, g); }
export const COLD = ['halohalo', 'pakwan', 'softdrink', 'juice', 'sorbetes', 'dalanghita'];
export const WT = { today: ['Weather today', 'Panahon ngayon'], tomo: ['Tomorrow', 'Bukas'], roof: ['Your roof keeps everyone dry, so more people come in.', 'Hindi nababasa ang tao sa bubong mo, kaya mas marami ang pumapasok.'], stop: ['The rain usually stops at 3 PM.', 'Karaniwang tumitila ang ulan nang 3 PM.'], tryIt: ['Test market only: try each weather', 'Para sa test palengke lang: subukan ang bawat panahon'], bow: ['The rain has stopped. Look, a rainbow!', 'Tumila na ang ulan. Tingnan mo, bahaghari!'] };
