// Every place in the marketplace, in the order the story opens them. Closed places stand under a dusty cover from the first day.
// x, z: middle of the place. w, d, h: size of its cover. at: total sales that open it. open: is it open now?
export const LOTS = {
  fish: { x: 0, z: 1.1, w: 4.9, d: 4.5, h: 2.2, at: 1500, sign: 'ISDAAN', n: ['Your fish stall', 'Tindahan mo ng isda'], open: S => S.ch > 1 },
  eight: { x: 5.9, z: 1.3, w: 3.7, d: 4.3, h: 2.6, at: 10000, sign: 'STALL 8', n: ['Stall 8, your mother’s old place', 'Stall 8, ang dating puwesto ni Nanay'], open: S => S.ch > 2 },
  rekado: { x: -5.7, z: .8, w: 3.4, d: 2.2, h: 2, at: 50000, sign: 'REKADO', n: ['Spice corner', 'Rekado corner'], open: S => S.ch > 4 || S.ch === 4 && S.biz.size > 4 },
  gulay: { x: -9.9, z: .8, w: 3.4, d: 2.2, h: 2, at: 70000, sign: 'GULAYAN', n: ['Vegetable corner', 'Gulay corner'], open: S => S.ch > 4 || S.ch === 4 && S.biz.size > 5 },
  prutas: { x: 10.7, z: .6, w: 3.2, d: 2.4, h: 2, at: 200000, sign: 'PRUTASAN', n: ['Fruit stand', 'Prutasan'], open: S => S.ch > 4 },
  bagsak: { x: -15.8, z: .4, w: 4.2, d: 3.4, h: 2.8, at: 750000, sign: 'BAGSAKAN', n: ['Wholesale market', 'Bagsakan'], open: S => S.ch > 5 },
  resto: { x: 27.5, z: 3.6, w: 4.4, d: 3.4, h: 3, at: 2500000, sign: 'RESTAWRAN', n: ['Restaurant by the sea', 'Restawran sa tabi ng dagat'], open: S => S.ch > 6 },
  all: { x: 0, z: 0, at: 3000000, n: ['The whole market', 'Ang buong palengke'], open: S => S.ch > 6 },
};
export const BILAO = [25.4, 0, -9.4]; // where Chapter 1 sells, just outside the gate
// Other vendors come back as the market gets livelier. These stalls are still closed: [x, z], and how many of them in each part of the story
export const SHUT = [[-11.3, -7], [5.8, -14.5], [-9.4, -14.5], [2, -14.5], [11.3, -7], [-5.6, -14.5], [7.5, -7], [-7.5, -7]];
export const closed = S => S.ch < 4 ? [0, 8, 6, 4][S.ch] : S.ch === 4 ? S.biz.size > 5 ? 1 : 2 : 0;
