// Small pieces that many screens share: the names of everyone, the closing curtain, and pictures of the goods.
import { wait, sunAt, photo } from '../core/stage.js';
import { input } from '../core/input.js';
import { ui, $, PIC } from '../core/ui.js';
import { one } from '../world/goods.js';
export const NAME = { teroy: ['teroyN', '#2f7f8a'], lola: ['lolaN', '#8a5fb0'], tonton: ['tontonN', '#c98a16'], dindo: ['dindoN', '#4c8a4a'], weng: ['wengN', '#1f8a8c'], bebang: ['bebangN', '#d0533f'], ising: ['isingN', '#c0563c'], joy: ['joyN', '#3f78b8'], boyet: ['boyetN', '#b5701c'], nita: ['nitaN', '#b8507a'], gino: ['ginoN', '#3f5f94'], caloy: ['caloyN', '#b0567a'], luz: ['luzN', '#5f8a34'], mama: ['mamaN', '#3f78b8'], jun: ['junN', '#1f8a8c'], gil: ['gilN', '#6a5f78'], mika: ['mikaN', '#c27a12'], kardo: ['kardoN', '#3f6fa5'], fish2: ['kardoN', '#3f6fa5'], bong: ['bongN', '#c9661a'], tess: ['tessN', '#7a5fb0'], cora: ['coraN', '#3f78b8'], paeng: ['paengN', '#4c8a4a'], ador: ['adorN', '#4a6f9a'], newb: ['newbN', '#8a6ab0'], player: ['meN', '#e2604f'], cat: ['catN', '#b87a4b'] };
export const curtain = on => { $('curtain').classList.toggle('on', on); return wait(on ? 330 : 60); };
export const pic = k => PIC[k] ||= (() => { const o = one(k), u = photo(o, { w: 1.02, at: [0, .24, 0], az: .3, el: .5 }); return u; })();
// Nothing left over from the screen before
export function stageReset() { input.clear(); ui.clear(); sunAt(0, 0); }
