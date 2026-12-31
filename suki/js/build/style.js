// How the inside of the Indoor Palengke is dressed: floor, walls, signs and what hangs above. Bought once, changed any time. Text is [English, Taglish].
export const STYLE = {
  floor: { n: ['Floor', 'Sahig'], o: {
    section: { n: ['Section tiles', 'Kulay ng section'], c: 0, s: ['#c3e4e8', '#d3e6bf'] },
    wood: { n: ['Wood', 'Tabla'], c: 1200, s: ['#f1d0a2', '#dcae78'], plank: 1 },
    sea: { n: ['Sea blue', 'Asul dagat'], c: 1200, s: ['#f6fcfc', '#a4d6e4'] },
    clay: { n: ['Terracotta', 'Terracotta'], c: 1200, s: ['#f6c9ae', '#e8a585'] } } },
  wall: { n: ['Walls', 'Dingding'], o: {
    cream: { n: ['Cream', 'Krema'], c: 0, s: ['#FFF1DE', '#4A90E2'] },
    mint: { n: ['Mint', 'Mint'], c: 900, s: ['#D3F0DF', '#58BFA5'] },
    rosas: { n: ['Pink', 'Rosas'], c: 900, s: ['#FFDCD4', '#FF7F6B'] },
    mangga: { n: ['Mango', 'Mangga'], c: 900, s: ['#FFEBAF', '#E8A23C'] } } },
  sign: { n: ['Signs', 'Karatula'], o: {
    kulay: { n: ['Colored frame', 'May kulay'], c: 0, s: ['#4A90E2', '#FFF3D9'] },
    kahoy: { n: ['Carved wood', 'Kahoy'], c: 700, s: ['#8f5b3a', '#EBCB9C'] },
    buo: { n: ['Full color', 'Buong kulay'], c: 700, s: ['#FFFDF9', '#4FB565'] } } },
  decor: { n: ['Hanging decor', 'Sabit'], o: {
    none: { n: ['Nothing', 'Wala'], c: 0, s: ['#fff7ea', '#ecd9ba'] },
    flags: { n: ['Party flags', 'Banderitas'], c: 800, s: ['#FF7F6B', '#FFC93C'] },
    parol: { n: ['Star lantern', 'Parol'], c: 1500, s: ['#F0604C', '#FFE58F'] },
    lights: { n: ['String lights', 'Mga ilaw'], c: 1000, s: ['#FFE9A8', '#6b4043'] } } },
};
export const first = p => Object.keys(STYLE[p].o)[0];
export const on = P => { const r = {}; for (const p in STYLE) r[p] = STYLE[p].o[P.sty?.[p]] ? P.sty[p] : first(p); return r; };
export const owns = (P, p, k) => !STYLE[p].o[k].c || !!P.own?.includes(p + ':' + k);
export const bought = P => P.own?.length || 0;
export function wear(P, p, k) { // 0 when there is not enough money, 2 when it was bought just now
  const o = STYLE[p].o[k]; let r = 1; if (!owns(P, p, k)) { if (P.money < o.c) return 0; P.money -= o.c; (P.own ||= []).push(p + ':' + k); r = 2; } (P.sty ||= {})[p] = k; return r;
}
