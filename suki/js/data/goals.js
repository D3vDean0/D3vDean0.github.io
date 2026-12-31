// All the money rules of the story in one place, so they are easy to tune.
// 1. Every sale goes into the wallet and also adds to the total earned. The total never goes down.
// 2. When the total reaches GOAL and the chapter's story is told, the next chapter opens.
// 3. The player then pays PAY from the wallet for the new place. Friends chip in if the wallet is small, so nobody gets stuck.
export const GOAL = { 1: 1500, 2: 10000, 3: 50000, 4: 200000, 5: 750000, 6: 3000000, 7: 10000000, 8: 20000000 };
export const PAY = { 2: 300, 3: 800, 4: 5000, 5: 18000, 6: 60000, 7: 250000, 8: 900000 }; // price to open each chapter
export const LAST = 8, KEEP = .8; // the player never pays more than this part of the wallet
export const YEAR = { 1: 1, 2: 1, 3: 2, 4: 3, 5: 5, 6: 7, 7: 10, 8: 12 };
export const PROFIT = .25; // part of the weeks' sales that reaches the wallet, after helpers and stock are paid
export const START = { 2: 700, 3: 1200, 4: 6000, 5: 28000, 6: 110000, 7: 450000, 8: 1400000 }; // wallet when a tester jumps to a chapter
export const toPay = (ch, wallet) => Math.min(PAY[ch], Math.max(0, Math.floor(wallet * KEEP / 10) * 10));
// From Chapter 3 one played day stands for some weeks. This is what the stalls earned in the rest of that time.
export function weeks(ch, cd, days, earned) {
  if (ch < 3) return 0; const a = GOAL[ch - 1], b = GOAL[ch]; if (cd > days) return Math.round((b - a) / days / 4 / 100) * 100;
  const k = (cd / days) ** 1.25, want = cd === days ? b : Math.round((a + (b - a) * k) / 500) * 500; return Math.max(0, want - earned);
}
export const num = n => Math.round(n).toLocaleString('en-US');
export const peso = n => n >= 1e6 ? '₱' + (Math.floor(n / 1e4) / 100).toFixed(2).replace(/\.?0+$/, '') + 'M' : '₱' + num(n);
