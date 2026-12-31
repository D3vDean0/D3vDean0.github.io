// The three fish. Prices are pesos per kilo: buy = bagsakan, sell = stall.
export const FISH = {
  bangus: { L: 1.3, H: .2, fat: .62, back: '#4f8fb8', side: '#cfe6f0', belly: '#ffffff', fin: '#86b4cf', tail: 'fork', prof: [.34, .62, .86, 1, 1, .9, .7, .44, .24, .2], kg: [.6, .9], buy: 130, sell: 220, tag: '#2f7fae' },
  tilapia: { L: 1.08, H: .29, fat: .42, back: '#6f7f78', side: '#cfd3bf', belly: '#fff3e2', fin: '#8f9a86', tail: 'fan', bars: 1, prof: [.3, .62, .9, 1, 1, .92, .74, .48, .3, .28], kg: [.3, .5], buy: 90, sell: 160, tag: '#6d7a4c' },
  galunggong: { L: 1.12, H: .145, fat: .74, back: '#3f9a92', side: '#e4eedb', belly: '#ffffff', fin: '#f0c14f', tail: 'fork', line: '#f0c14f', prof: [.36, .68, .9, 1, 1, .9, .72, .46, .24, .2], kg: [.3, .5], buy: 140, sell: 240, tag: '#c98a16' },
  mayamaya: { L: 1.25, H: .25, fat: .48, back: '#d8433f', side: '#f58a76', belly: '#ffe3d6', fin: '#f2694f', tail: 'fork', prof: [.36, .68, .95, 1, .95, .82, .62, .4, .24, .2], kg: [.8, .8], buy: 0, sell: 380, tag: '#b8352f' },
  hipon: { mesh: 1, kg: [.3, .5], buy: 300, sell: 480, tag: '#c9553f', L: 1 }, pusit: { mesh: 1, kg: [.3, .5], buy: 260, sell: 420, tag: '#b0567a', L: 1 },
};
// The everyday fish. The maya-maya comes only on a special day.
export const KINDS = ['bangus', 'tilapia', 'galunggong'];
