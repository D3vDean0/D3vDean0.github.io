// What makes the team days grow: crates and prices, things to buy for the stall, market buzz, small goals, and days of every kind.
// All numbers of this part are here and in js/phases/grow.js, so they are easy to tune.
export const VAL = { bangus: 460, tilapia: 360, galunggong: 390, hipon: 560, pusit: 520, kangkong: 260, labanos: 260, talong: 320, kamatis: 300, kalabasa: 350, ampalaya: 330, okra: 270, pechay: 270, luya: 300, suka: 240, bagoong: 330, bawang: 280, sibuyas: 290, sampalok: 250, gata: 270 }; // pesos one crate sells for
export const FISHES = ['bangus', 'tilapia', 'galunggong', 'hipon', 'pusit'];
export const REKADO = ['suka', 'bagoong', 'bawang', 'sibuyas', 'luya', 'sampalok', 'gata']; // small things that keep for a long time
export const part = k => FISHES.includes(k) ? 'fish' : REKADO.includes(k) ? 'rek' : 'gulay';
export const BASE4 = { fish: 2, rek: 1, gulay: 2 }; // the same for Chapter 4, by part of the market
export const BASE = { bangus: 2, tilapia: 1, galunggong: 2, hipon: 1, pusit: 1 }; // crates people ask for on a plain day in Chapter 3. Chapter 4 uses BASE4
export const COST = .52; // part of the normal price that goes to the fishermen and farmers
// want: how many more people ask. val: how much one crate brings. buzz: how fast word spreads
export const PRICE = {
  suki: { n: ['Friend price', 'Presyong suki'], s: ['More people, more buzz', 'Mas maraming tao at sigla'], want: 1.2, val: .9, buzz: 1.5 },
  fair: { n: ['Regular', 'Karaniwan'], s: ['A little of both', 'Sakto lang'], want: 1, val: 1, buzz: 1 },
  best: { n: ['Special', 'Espesyal'], s: ['Fewer people, more pesos', 'Mas kaunti, mas malaki ang kita'], want: .76, val: 1.18, buzz: .7 },
};
// Buzz points needed for each level, and what the market gets there
export const LEVELS = [0, 18, 45, 80, 125, 180, 250, 335, 430, 540];
export const NEWS = [null,
  ['More people pass by your stall now.', 'Mas marami nang dumadaan sa tindahan mo.'], ['The neighbors put out flowers.', 'Naglabas ng mga bulaklak ang mga kapitbahay.'], ['A balloon seller found a good corner.', 'May nagtitinda na ng lobo sa kanto.'], ['Strings of lights hang over the aisle.', 'May mga ilaw nang nakasabit sa daanan.'], ['A fishball cart parks here every day.', 'Araw-araw nang may kariton ng fishball dito.'],
  ['People come from the next town, just to look around.', 'May mga taga-kabilang bayan na, namamasyal lang.'], ['Big star lanterns, even when it is not December.', 'Malalaking parol, kahit hindi Disyembre.'], ['Everybody knows the way here.', 'Alam na ng lahat ang daan papunta rito.'], ['The liveliest corner in Santa Marilag!', 'Ang pinakamasiglang kanto sa Sta. Marilag!']];
// Things to buy. p: price of each level. ch: first chapter, lv: buzz level it needs
export const UPS = {
  ice: { p: [700, 2500, 9000], add: [0, 2, 5, 9], n: ['Ice box', 'Ice box'], s: ['Room for {n} more crates', 'Kasya ang {n} pang kahon'] },
  board: { p: [900], n: ['Price board', 'Pisara'], s: ['See what people look for each morning', 'Makikita ang hanap ng tao tuwing umaga'] },
  bench: { p: [1100], n: ['Waiting bench', 'Bangko'], s: ['More people stay and buy', 'Mas maraming naghihintay at bumibili'] },
  sink: { p: [1400], n: ['Clean sink', 'Malinis na lababo'], s: ['Cleaner fish, better price', 'Mas malinis, mas maganda ang presyo'] },
  basket: { p: [1600], n: ['Bigger bike box', 'Mas malaking kahon sa bike'], s: ['A quarter more deliveries', 'Mas maraming hatid'] },
  grill: { p: [2200], lv: 2, n: ['Little grill', 'Munting ihawan'], s: ['Leftovers become lunch, and earn', 'Ang natira, nagiging ulam na mabenta'] },
  lamps: { p: [3200], lv: 3, n: ['Bright lamps', 'Maliwanag na ilaw'], s: ['People see you from far away', 'Kita ka kahit sa malayo'] },
  crates: { p: [6000], ch: 4, n: ['Vegetable shelf', 'Estante ng gulay'], s: ['Room for 3 more crates', 'Kasya ang 3 pang kahon'] },
  meal: { p: [7500], ch: 4, n: ['Team table', 'Mesa ng team'], s: ['Free snacks, happier selling', 'Libreng merienda, mas masayang tinda'] },
  trike: { p: [9500], ch: 4, lv: 4, n: ['Delivery cart', 'Kariton na panghatid'], s: ['Many more deliveries', 'Mas marami pang hatid'] },
  wing: { p: [14000], ch: 4, lv: 5, n: ['Second fish stall', 'Ikalawang tindahan'], s: ['Room for 6 more crates', 'Kasya ang 6 pang kahon'] },
};
// The stall grows in steps, and each step opens one job. at: total sales that open it, p: price, cap: crates it can hold on top of the first stall
export const STEPS = {
  2: { at: 16000, p: 900, n: ['Longer counter', 'Mas mahabang mesa'], s: ['Its own place for shrimp and squid, and room to clean fish', 'Sariling puwesto ng hipon at pusit, at lugar para maglinis'] },
  3: { at: 24500, p: 1800, n: ['Back room', 'Bodega'], s: ['Room for more crates, and someone to count them', 'Mas maraming kahon, at may magbibilang'] },
  4: { at: 39000, p: 2600, n: ['Cashier counter', 'Kaha'], s: ['The line moves faster', 'Mas mabilis ang pila'] },
  5: { at: 50000, p: 1500, lot: 'rekado', n: ['Spice corner', 'Rekado corner'], s: ['Vinegar, shrimp paste, garlic and more, with Auntie Ising', 'Suka, bagoong, bawang at iba pa, kasama si Nanay Ising'], why: ['She once shared her shade. Now there is a roof for her.', 'Nagbahagi siya ng lilim noon. Ngayon, may bubong na para sa kanya.'] },
  6: { at: 70000, p: 4000, lot: 'gulay', n: ['Vegetable corner', 'Gulay corner'], s: ['Vegetables, right beside the spices', 'Mga gulay, katabi mismo ng rekado'] },
};
export const STEP_CAP = [0, 0, 2, 5, 6, 10, 14];
// Small goals. Three are open at a time and they never run out of time. v: how far along, of: how much is needed
const n = (k, d = 0) => b => b.n[k] || d, star = b => Math.max(0, ...Object.values(b.sk).flatMap(s => Object.values(s)));
export const GOALS = [
  { k: 'g1', of: 1, v: n('full'), p: 150, t: ['Bring exactly enough of one thing', 'Magdala ng saktong dami ng isang paninda'] },
  { k: 'g2', of: 1, v: b => Object.keys(b.up).length, p: 200, t: ['Buy one thing for the stall', 'Bumili ng isang gamit sa tindahan'] },
  { k: 'g3', of: 3, v: n('visit'), p: 150, t: ['Visit your team 3 times', 'Dumalaw sa team nang 3 beses'] },
  { k: 'g4', of: 3, v: star, p: 200, t: ['Teach someone up to 3 stars', 'Turuan ang isa hanggang 3 star'] },
  { k: 'g5', of: 25, v: n('sold'), p: 300, t: ['Sell 25 crates in all', 'Makabenta ng 25 kahon'] },
  { k: 'g6', of: 1, v: n('suki'), p: 200, t: ['Try a day with the friend price', 'Subukan ang presyong suki nang isang araw'] },
  { k: 'g7', of: 6, v: n('pusit'), p: 300, t: ['Sell 6 crates of squid', 'Makabenta ng 6 na kahon ng pusit'] },
  { k: 'g8', of: 4, v: n('serve'), p: 250, t: ['Serve 4 regulars yourself', 'Pagsilbihan mismo ang 4 na suki'], soft: 1 },
  { k: 'g9', of: 1, v: n('best'), p: 300, t: ['Try a day with the special price', 'Subukan ang espesyal na presyo nang isang araw'] },
  { k: 'g10', of: 8, v: n('full'), p: 400, t: ['Bring exactly enough, 8 times', 'Magdala ng sakto, 8 beses'] },
  { k: 'g11', of: 3, v: b => Object.keys(b.up).length, p: 400, t: ['Own 3 things for the stall', 'Magkaroon ng 3 gamit sa tindahan'] },
  { k: 'g12', of: 2, v: n('treat'), p: 300, t: ['Share snacks twice', 'Magpa-merienda nang 2 beses'] },
  { k: 'g13', of: 70, v: n('sold'), p: 700, t: ['Sell 70 crates in all', 'Makabenta ng 70 kahon'] },
  { k: 'g14', of: 5, v: star, p: 500, t: ['Teach someone up to 5 stars', 'Turuan ang isa hanggang 5 star'] },
  { k: 'g15', of: 12, v: n('hipon'), p: 600, t: ['Sell 12 crates of shrimp', 'Makabenta ng 12 kahon ng hipon'] },
  { k: 'g16', of: 20, v: n('gulay'), ch: 4, p: 900, t: ['Sell 20 crates of vegetables', 'Makabenta ng 20 kahon ng gulay'] },
  { k: 'g17', of: 1, v: n('all'), p: 1000, t: ['Send nobody home empty for one day', 'Isang araw na walang umuwing walang dala'] },
  { k: 'g18', of: 6, v: b => Object.keys(b.up).length, p: 1000, t: ['Own 6 things for the stall', 'Magkaroon ng 6 na gamit sa tindahan'] },
  { k: 'g19', of: 160, v: n('sold'), ch: 4, p: 1500, t: ['Sell 160 crates in all', 'Makabenta ng 160 kahon'] },
  { k: 'g20', of: 25, v: n('full'), ch: 4, p: 1500, t: ['Bring exactly enough, 25 times', 'Magdala ng sakto, 25 beses'] },
  { k: 'g21', of: 4, v: b => Object.values(b.sk).filter(s => Object.values(s).includes(5)).length, ch: 4, p: 2500, t: ['Four people with a 5 star skill', 'Apat na taong may 5 star na galing'] },
  { k: 'g22', of: 20, v: n('serve'), ch: 4, p: 2000, t: ['Serve 20 regulars yourself', 'Pagsilbihan mismo ang 20 suki'], soft: 1 },
  { k: 'g23', of: 60, v: n('gulay'), ch: 4, p: 2500, t: ['Sell 60 crates of vegetables', 'Makabenta ng 60 kahon ng gulay'] },
  { k: 'g24', of: 400, v: n('sold'), ch: 4, p: 5000, t: ['Sell 400 crates in all', 'Makabenta ng 400 kahon'] },
];
// After the story days of a chapter, every morning is one of these. w: what people look for in Chapter 3 and in Chapter 4
export const FREE = [
  { w: ['milkfish', 'bangus'], t: ['Rain on the roof. Everybody is thinking of sour soup.', 'Umuulan sa bubong. Sinigang ang nasa isip ng lahat.'] },
  { w: ['pusit', 'talong'], t: ['Payday! People will grill tonight.', 'Araw ng sahod! Mag-iihaw ang mga tao mamaya.'] },
  { w: ['galunggong', 'kamatis'], t: ['School is back. Fried mackerel and tomatoes for the lunch boxes.', 'May pasok na. Pritong galunggong at kamatis ang baon.'] },
  { w: ['hipon', 'kalabasa'], t: ['A birthday on every street. They want something orange on the table.', 'May birthday sa bawat kalye. Gusto nila ng kulay-kahel sa mesa.'] },
  { w: ['tilapia', 'luya'], t: ['The wind is cold. Something soft, with ginger.', 'Malamig ang hangin. ’Yung malambot, may luya.'] },
  { w: ['bangus', 'ampalaya'], t: ['The health center told everyone to eat well.', 'Sabi ng health center, kumain daw nang tama ang lahat.'] },
  { w: ['hipon', 'pechay'], t: ['Visitors from Manila. They want what they cannot get there.', 'May mga bisitang taga-Maynila. Gusto nila ang wala roon.'] },
];
