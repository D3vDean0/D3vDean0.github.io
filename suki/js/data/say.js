// Short helpers for writing the story. Every line is English first, then Taglish.
export const L = (who, en, tl, face) => ({ who, s: [en, tl, face] }); // someone speaks
export const M = (en, tl) => ({ me: [en, tl] }); // the player speaks
export const N = (en, tl) => ({ tell: [en, tl] }); // the narrator
export const A = (who, ...list) => ({ ask: list.map(([en, tl, ren, rtl]) => ({ who, t: [en, tl], r: [ren, rtl, 'happy'] })) }); // a choice, and the answer to it
export const go = (set, ...who) => ({ set, who: ['player', ...who] }); // a new place, and who is there
export const come = who => ({ come: who });
export const D = (x, who) => ({ do: x, who }); // a small effect on someone
export const G = (game, o = {}) => ({ game, ...o });
export const C = (id, hello, bye, o = {}) => ({ id, hello, bye, ...o }); // a customer
export const T = ['Discount, my friend?', 'Tawad po, suki?'];
