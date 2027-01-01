// The food bazaar with a playground: what stands there, who comes, tickets and the team. Rules only, no drawing. Text is [English, Taglish].
// The place is 19 by 12 squares of 2 steps. People come in at the front, in the middle.
export const W = 19, D = 11, GATE = 10, COST = 45000, NIGHT = 1230;
const OPEN = 360, CLOSE = 1080, HELP = 80, PAY = 150;
// w, d: squares. base: a fair ticket. cost: food or power for one guest. pop: guests on a normal day. at: earned here before it can be bought
export const THINGS = {
  ihaw: { tab: 'food', w: 2, d: 1, base: 25, cost: 10, pop: 30, price: 2250, at: 0, n: ['Grill', 'Ihaw-ihaw'] },
  ball: { tab: 'food', w: 2, d: 1, base: 15, cost: 5, pop: 40, price: 1800, at: 0, n: ['Fish balls', 'Fishball'] },
  play: { tab: 'ride', kids: 1, w: 5, d: 4, base: 20, cost: 3, pop: 45, price: 6000, at: 0, n: ['Squid playground', 'Palaruang pusit'] },
  table: { tab: 'more', w: 2, d: 2, price: 750, at: 0, max: 5, seat: 1, n: ['Table', 'Mesa'] },
  turon: { tab: 'food', w: 2, d: 1, base: 15, cost: 5, pop: 35, price: 2250, at: 2250, n: ['Banana rolls', 'Turon'] },
  palm: { tab: 'more', w: 1, d: 1, price: 400, at: 2250, max: 8, joy: 1, n: ['Palm tree', 'Puno ng niyog'] },
  hoops: { tab: 'ride', w: 2, d: 2, base: 20, cost: 4, pop: 32, price: 4500, at: 6000, n: ['Basketball', 'Basketball'] },
  buko: { tab: 'food', w: 2, d: 1, base: 25, cost: 9, pop: 30, price: 3000, at: 10500, n: ['Coconut juice', 'Buko juice'] },
  carousel: { tab: 'ride', kids: 1, w: 4, d: 4, base: 30, cost: 6, pop: 50, price: 12000, at: 18000, n: ['Buffalo carousel', 'Karusel ng kalabaw'] },
  parking: { tab: 'more', w: 0, d: 0, price: 12000, at: 12000, n: ['Parking area', 'Paradahan'] },
  lights: { tab: 'more', w: 0, d: 0, price: 9000, at: 27000, n: ['Night lights', 'Mga ilaw sa gabi'] },
  halo: { tab: 'food', w: 2, d: 1, base: 40, cost: 15, pop: 35, price: 3750, at: 39000, n: ['Mixed shaved ice', 'Halo-halo'] },
  bumpers: { tab: 'ride', w: 4, d: 3, base: 40, cost: 8, pop: 45, price: 18000, at: 54000, n: ['Bumper jeeps', 'Bumper jeepney'] },
  stage: { tab: 'ride', w: 4, d: 2, base: 30, cost: 5, pop: 32, price: 13500, at: 75000, n: ['Karaoke stage', 'Entablado ng videoke'] },
  ferris: { tab: 'ride', w: 5, d: 3, base: 50, cost: 10, pop: 60, price: 37500, at: 105000, n: ['Basket wheel', 'Ferris wheel na bayong'] },
};
export const TABS = [['all', ['All', 'Lahat']], ['ride', ['Rides', 'Sakayan']], ['food', ['Food', 'Pagkain']], ['more', ['More', 'Iba pa']]];
// Suki who like to work here. likes: what each one runs best
export const FOLK = {
  bebang: { likes: ['ihaw', 'halo'], x: ['Loves cooking for a crowd', 'Mahilig magluto para sa marami'] },
  joy: { likes: ['play', 'carousel'], x: ['Kids follow Joy everywhere', 'Sinusundan ng mga bata si Joy'] },
  gino: { likes: ['hoops', 'bumpers'], x: ['Turns everything into a game', 'Ginagawang laro ang lahat'] },
  kardo: { likes: ['ferris', 'bumpers'], x: ['Takes good care of machines', 'Maalaga sa makina'] },
  nita: { likes: ['turon', 'buko'], x: ['Remembers every order', 'Tanda ang bawat order'] },
  caloy: { likes: ['stage', 'ball'], x: ['Sings while working', 'Kumakanta habang nagtatrabaho'] },
};
export const PT = {
  name: ['Seaside Fun Fair', 'Perya sa Baybayin'], sub: ['A food bazaar with a playground, for kids and adults', 'Food bazaar na may palaruan, para sa bata at matanda'],
  need: ['Open the small park first', 'Buksan muna ang munting parke'], go: ['Go', 'Punta'], back: ['Market', 'Palengke'], bBuild: ['Build', 'Magtayo'], bList: ['Tickets', 'Tiket'], bTeam: ['Team', 'Team'], bOpen: ['Open the fair', 'Buksan na'], bPlan: ['Morning plan', 'Plano muna'], bEnd: ['End day', 'Tapusin'],
  hello: ['Your fun fair is ready! Tap a cart or ride to set its ticket.', 'Handa na ang perya mo! Pindutin ang kariton o sakayan para sa tiket.'], both: ['The market and the fun fair are both open.', 'Bukas na ang palengke at ang perya.'], shut: ['The fun fair opens together with your market.', 'Sabay nagbubukas ang perya at ang palengke.'],
  night: ['The lights are on! The fun fair stays open until 8:30 PM.', 'May ilaw na! Bukas ang perya hanggang 8:30 PM.'], closing: ['The fun fair is closed for the day.', 'Sarado na ang perya ngayong araw.'],
  ticket: ['Ticket', 'Tiket'], food: ['Price', 'Presyo'], today: ['Today', 'Ngayon'], guests: ['Guests: {n}', '{n} bisita'], made: ['Sales: {p}', '{p} benta'], who: ['Who runs it?', 'Sino ang bantay?'], helper: ['Helper', 'Katulong'], best: ['Best here', 'Bagay dito'], busyAt: ['At {x}', 'Nasa {x}'], pay: ['{p} a day', '{p} bawat araw'],
  p0: ['Very cheap. Families love it.', 'Murang-mura. Gusto ng pamilya.'], p1: ['A fair price.', 'Tama lang ang presyo.'], p2: ['A bit high, but some still come.', 'Medyo mahal, pero may pumupunta pa.'], p3: ['Too high. Many walk past.', 'Masyadong mahal. Marami ang lumalampas.'],
  up: ['Upgrade {p}', 'I-upgrade {p}'], upP: ['Room for more guests', 'Mas maraming kasya'], upMax: ['Fully upgraded', 'Todo na ang upgrade'], move: ['Move', 'Ilipat'], done: ['Done', 'Tapos'],
  here: ['Earned here: {p}', 'Kinita rito: {p}'], opens: ['{p} earned here', 'Kapag {p} na ang kita rito'], has: ['You have it', 'Meron na'], full: ['That is all of them', 'Kumpleto na'], poor: ['Not enough money yet', 'Kulang pa ang pera'], noroom: ['No room for it now. Move something first.', 'Walang espasyo. Maglipat muna ng iba.'], over: ['Something is already there', 'May nakalagay na riyan'], path: ['Leave a path so people can reach everything', 'Mag-iwan ng daan para marating ang lahat'], out: ['Keep it inside the plaza', 'Sa loob lang ng plaza'],
  tip: ['Drag it, then tap the check.', 'I-drag, tapos pindutin ang check.'], unls: ['Many new things are waiting in Build!', 'Maraming bago sa Magtayo!'], unl: ['New in Build: {x}!', 'Bago sa Magtayo: {x}!'], next: ['Next: {x}', 'Susunod: {x}'], allOpen: ['Everything is open', 'Bukas na ang lahat'], parked: ['Parking is open! Families from far away can come now. 15% more visitors.', 'Bukas na ang paradahan! Makakapunta na ang mga taga-malayo. 15% mas maraming bisita.'], lit: ['Night lights are up!', 'May ilaw na sa gabi!'],
  row: ['Seaside Fun Fair', 'Perya sa Baybayin'], rowT: ['Fun fair team and supplies', 'Team at gastos sa perya'], teamP: ['Everyone here does one job. The right person brings more guests.', 'Tig-isang trabaho ang bawat isa. Mas maraming bisita kapag bagay ang bantay.'], free: ['Free today', 'Libre ngayon'],
  w0: ['Parents are looking for a place to sit. Add a table.', 'Naghahanap ng mauupuan ang mga magulang. Magdagdag ng mesa.'], w1: ['Kids want one more ride.', 'Gusto ng mga bata ng isa pang sakayan.'], w2: ['Grown ups want something for them too.', 'Gusto rin ng matatanda ng para sa kanila.'], w3: ['People are hungry for something new.', 'Naghahanap ng ibang pagkain ang mga tao.'], w4: ['Some tickets feel too high.', 'May tiket na parang mahal.'], w5: ['Everyone is having a great time!', 'Ang saya ng lahat!'],
};
export const ok = P => !!P.pr;
export const can = P => P.pr ? 'open' : (P.hl || 0) < 3 ? 'need' : P.money < COST ? 'poor' : '';
const day0 = () => ({ s: 0, g: 0, c: 0, by: {} });
const mk = (pr, k, i, z, r = 0) => { const d = THINGS[k], it = { id: ++pr.nid, k, i, z, r }; if (d.pop) { it.p = d.base; it.lv = 1; } pr.items.push(it); return it; };
export function open(P) {
  if (can(P)) return 0; P.money -= COST; const pr = P.pr = { nid: 0, items: [], e: 0, g: 0, day: day0(), seen: ['ihaw', 'ball', 'play', 'table'] };
  mk(pr, 'play', 11, 1); mk(pr, 'ihaw', 3, 5); mk(pr, 'ball', 6, 5); mk(pr, 'table', 4, 7); return 1;
}
const ONCE = ['lights', 'parking']; // not placed on a square
export const count = (P, k) => P.pr.items.filter(i => i.k === k).length + (ONCE.includes(k) && P.pr[k] ? 1 : 0);
export const lit = P => !!P.pr?.lights;
export const unlocked = (P, k) => P.pr.all || P.pr.e >= THINGS[k].at;
export const canBuy = (P, k) => !unlocked(P, k) ? 'opens' : count(P, k) >= (THINGS[k].max || 1) ? THINGS[k].max ? 'full' : 'has' : P.money < THINGS[k].price ? 'poor' : '';
export const nextUp = P => P.pr.all ? null : Object.keys(THINGS).find(k => P.pr.e < THINGS[k].at) || null;
export const news = P => { const l = Object.keys(THINGS).filter(k => unlocked(P, k) && !P.pr.seen.includes(k)); P.pr.seen.push(...l); return l; };
// ---- places
export const dims = (k, r) => r % 2 ? [THINGS[k].d, THINGS[k].w] : [THINGS[k].w, THINGS[k].d];
export const cells = o => { const [w, d] = dims(o.k, o.r), l = []; for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) l.push([o.i + a, o.z + b]); return l; };
export const mid = o => { const [w, d] = dims(o.k, o.r); return [(o.i + w / 2) * 2 - W, (o.z + d / 2) * 2 - D - 1]; };
// The square people stand on to use it: right in front of its middle
export const door = o => { const [w, d] = dims(o.k, o.r), a = w >> 1, b = d >> 1; return [[o.i + a, o.z + d], [o.i + w, o.z + b], [o.i + a, o.z - 1], [o.i - 1, o.z + b]][o.r]; };
export const centre = ([a, b]) => [(a + .5) * 2 - W, (b + .5) * 2 - D - 1];
const key = (a, b) => a * 100 + b, inside = (a, b) => a >= 0 && a < W && b >= 0 && b <= D;
const taken = list => { const s = new Set(); for (const o of list) for (const [a, b] of cells(o)) s.add(key(a, b)); return s; };
// How to walk from every free square to one square
export function field(list, [a, b]) { const no = taken(list), f = new Map(); if (!inside(a, b) || no.has(key(a, b))) return f; f.set(key(a, b), 0); const q = [[a, b]]; for (let n = 0; n < q.length; n++) { const [x, y] = q[n], v = f.get(key(x, y)); for (const [c, e] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (inside(c, e) && !no.has(key(c, e)) && !f.has(key(c, e))) { f.set(key(c, e), v + 1); q.push([c, e]); } } return f; }
export const down = (f, a, b) => { const v = f.get(key(a, b)); if (!v) return null; return [[a, b + 1], [a + 1, b], [a - 1, b], [a, b - 1]].filter(([c, e]) => f.get(key(c, e)) === v - 1); };
export const FRONT = [GATE, D];
export function fits(P, o) { // o: { k, i, z, r, id }. '' when it can stand there
  for (const [a, b] of cells(o)) if (!(a >= 0 && a < W && b >= 0 && b < D)) return 'out'; const rest = P.pr.items.filter(x => x.id !== o.id), no = taken(rest); if (cells(o).some(([a, b]) => no.has(key(a, b)))) return 'over';
  const all = [...rest, o], f = field(all, FRONT); return all.every(x => THINGS[x.k].joy || f.has(key(...door(x)))) ? '' : 'path';
}
export function spot(P, k) { let best = null, bd = 1e9; for (const r of [0, 1, 3]) { for (let i = 0; i < W; i++) for (let z = 0; z < D; z++) { const o = { k, i, z, r }, [x, y] = mid(o), far = Math.hypot(x, y - 2) + (THINGS[k].tab === 'ride' ? z * 4 : THINGS[k].tab === 'food' ? Math.abs(z - 5) * 6 : k === 'table' ? Math.abs(z - 8) * 6 : Math.min(i, W - 1 - i) * 5); if (far < bd && !fits(P, o)) { best = o; bd = far; } } if (best) return best; } return best; }
export function buy(P, o) { if (canBuy(P, o.k)) return null; if (ONCE.includes(o.k)) { P.money -= THINGS[o.k].price; P.pr[o.k] = 1; return 1; } if (fits(P, o)) return null; P.money -= THINGS[o.k].price; return mk(P.pr, o.k, o.i, o.z, o.r); }
export const upCost = it => it.lv < 3 ? Math.round(THINGS[it.k].price * (it.lv === 1 ? .6 : 1) / 100) * 100 : 0;
export function upgrade(P, it) { const c = upCost(it); if (!c || P.money < c) return 0; P.money -= c; it.lv++; return 1; }
// ---- tickets
export const sells = P => P.pr.items.filter(i => THINGS[i.k].pop);
export const lims = it => { const b = THINGS[it.k].base; return [Math.max(5, Math.ceil(b * .5 / 5) * 5), Math.round(b * 2 / 5) * 5]; };
export const feel = it => { const q = it.p / THINGS[it.k].base; return q < .85 ? 0 : q <= 1.12 ? 1 : q <= 1.45 ? 2 : 3; };
export function charge(it, d) { const [a, b] = lims(it), p = Math.max(a, Math.min(b, it.p + d * 5)), was = it.p; it.p = p; return p !== was; }
const drawn = it => Math.max(.12, 1.6 - .6 * it.p / THINGS[it.k].base);
// ---- the team
export const runner = it => it.by && FOLK[it.by] ? it.by : null;
export const where = (P, id) => P.pr.items.find(i => i.by === id) || null;
export function assign(P, it, id) { if (id) { const o = where(P, id); if (o) o.by = null; } it.by = id || null; }
export const skill = it => !runner(it) ? 1 : FOLK[it.by].likes.includes(it.k) ? 1.25 : 1.1;
const wages = P => sells(P).reduce((a, it) => a + (runner(it) ? PAY : HELP), 0);
export const wage = id => id ? PAY : HELP;
// ---- how happy people are here, 0 to 1, and what they wish for
export function joy(P) {
  const l = sells(P), n = f => l.filter(f).length, food = n(i => THINGS[i.k].tab === 'food'), kids = n(i => THINGS[i.k].kids), grown = n(i => THINGS[i.k].tab === 'ride' && !THINGS[i.k].kids), dear = l.length ? l.reduce((a, i) => a + Math.max(0, i.p / THINGS[i.k].base - 1), 0) / l.length : 0, cheap = l.length ? l.reduce((a, i) => a + Math.max(0, 1 - i.p / THINGS[i.k].base), 0) / l.length : 0;
  const v = .5 + Math.min(.12, food * .03) + Math.min(.1, kids * .05) + Math.min(.12, grown * .03) + Math.min(.1, count(P, 'table') * .035) + Math.min(.05, count(P, 'palm') * .012) + (P.pr.lights ? .04 : 0) + cheap * .2 - dear * .45;
  const wish = dear > .3 ? 4 : count(P, 'table') < Math.ceil(food / 2) ? 0 : kids < 2 && unlocked(P, 'carousel') ? 1 : grown < 1 && unlocked(P, 'hoops') || grown < 2 && unlocked(P, 'bumpers') ? 2 : food < Object.keys(THINGS).filter(k => THINGS[k].tab === 'food' && unlocked(P, k)).length ? 3 : 5;
  return { v: Math.max(.3, Math.min(1, v)), wish };
}
export const running = P => !!P.pr && !P.done && (!!P.gate || P.pr.lights && P.min >= CLOSE && P.min < NIGHT);
// Few in the morning, many in the afternoon, most under the lights
const flow = m => m < 540 ? .45 : m < 780 ? .8 : m < 900 ? 1 : m < CLOSE ? 1.45 : 1.6;
// Guests in one minute at one place
export const rate = (P, it, j = joy(P).v, sky = 1) => THINGS[it.k].pop / 720 * drawn(it) * skill(it) * (1 + (it.lv - 1) * .25) * (.35 + j * .8) * flow(P.min) * sky * (P.pr.parking ? 1.15 : 1);
export const SKY = { fair: 1, hot: 1.05, wind: .95, rain: .8 };
// mins: how much of the day went by. on(it, n, money) hears about every ticket
export function tick(P, mins, sky = 1, on) {
  if (!running(P) || mins <= 0) return 0; const pr = P.pr, j = joy(P).v; let sum = 0;
  for (const it of sells(P)) { it.q = (it.q || 0) + rate(P, it, j, sky) * mins; const n = Math.floor(it.q); if (!n) continue; it.q -= n; const v = n * it.p, b = pr.day.by[it.id] ||= [0, 0]; b[0] += n; b[1] += v; pr.day.s += v; pr.day.g += n; pr.day.c += n * THINGS[it.k].cost; pr.e += v; pr.g += n; P.money += v; sum += v; on?.(it, n, v); }
  return sum;
}
// The evening: what is left of the night goes by, then supplies and the team are paid. Never more than most of what came in
export function close(P, sky = 1) {
  if (!P.pr || P.pr.shut === P.day) return P.today?.pr || null; const pr = P.pr, m = P.min; if (pr.lights && m >= CLOSE) while (P.min < NIGHT) { tick(P, 10, sky); P.min += 10; } P.min = m;
  const c = pr.day.c + Math.min(wages(P), Math.round((pr.day.s - pr.day.c) * .5)), pay = Math.min(P.money, c); P.money -= pay; pr.shut = P.day; const r = { s: pr.day.s, c: pay, g: pr.day.g, joy: joy(P).v }; if (P.today) P.today.pr = r; return r;
}
export function morning(P) { if (P.pr) P.pr.day = day0(); }
export const tally = (P, x) => !P.pr ? 0 : x === 'open' ? 1 : x === 'g' ? P.pr.g : x === 'e' ? P.pr.e : x === 'joy' ? Math.round(joy(P).v * 100) : x === 'folk' ? sells(P).filter(runner).length : count(P, x);
