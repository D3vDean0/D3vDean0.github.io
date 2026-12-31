// The story, day by day. Every line is [English, Taglish, face]. A list of lines and choices is called "beats".
// { me } the player speaks, { tell } the narrator, { who, s } someone else, { ask } a choice, { do } a small effect.
import { LATER, NOTES2 } from './chapters.js';
export { GOAL } from './goals.js';
export const PIECE = 65, PIECE_COST = 30; // Chapter 1 sells by the piece, because there is no scale yet
export const CHAPTER = {
  ...LATER,
  1: { n: ['Chapter 1', 'Kabanata 1'], t: ['The old fish tray', 'Ang lumang bilao'], s: ['You come home to Santa Marilag with ₱200 and your mother’s fish tray.', 'Umuwi ka sa Sta. Marilag dala ang ₱200 at ang bilao ni Nanay.'], g: ['Sell ₱1,500 in all to rent a place inside the market.', 'Umabot sa ₱1,500 ang kabuuang benta para makaupa sa loob ng palengke.'] },
  2: { n: ['Chapter 2', 'Kabanata 2'], t: ['The first stall', 'Ang unang puwesto'], s: ['You have a small place inside the market, a scale, and new neighbors.', 'May maliit ka nang puwesto sa loob, may timbangan, at may mga bagong kapitbahay.'], buy: ['Rent for your place inside the market', 'Upa sa puwesto mo sa loob ng palengke'], g: ['Sell ₱10,000 in all to open Stall 8 again.', 'Umabot sa ₱10,000 ang kabuuang benta para mabuksan ulit ang Stall 8.'] },
};
const T8 = x => ({ do: x });

// ------------------------------------------------------------------ Chapter 1
export const ROAD = [
  { // Day 1
    fish: 4,
    open: [
      { tell: ['The first jeep leaves you by the sea. Nothing smells like home as much as this.', 'Ibinaba ka ng unang jeepney sa tabing-dagat. Ito ang amoy ng pag-uwi.'] },
      { tell: ['You have ₱200, an old fish tray, and no fish yet.', 'May ₱200 ka, isang lumang bilao, at wala pang isda.'] },
      T8('ising'),
      ['It is hot over there, child. Come here in the shade.', 'Anak, mainit diyan. Dito ka sa lilim.', 'happy'],
      { me: ['I might take your customers.', 'Baka po maagawan ko kayo ng customer.'] },
      ['The sea never runs out of waves. The market never runs out of hungry people. Sit down.', 'Ang dagat, hindi nauubusan ng alon. Ang palengke, hindi nauubusan ng gutom. Upo na.', 'happy'],
      ['I am Auntie Ising. Take four of my tilapia. Pay me after you sell.', 'Ako si Nanay Ising. Kunin mo ang apat kong tilapia. Bayaran mo ako pag may benta na.'],
    ],
    teach: ['Now call out. If you are shy, the fish will be shy too.', 'O, sumigaw ka na. Pag nahiya ka, mahihiya rin ang isda.', 'happy'],
    list: [
      { id: 'gino', n: 1, hello: ['Is that tilapia? One, please. Lunch for my whole dorm.', 'Tilapia po ba ’yan? Isa nga po. Ulam ng buong dorm.'], bye: ['One fish, four boys, lots of rice!', 'Isang isda, apat kami, maraming kanin!'] },
      { id: 'joy', n: 1, hello: ['I have never seen you here. Are you new?', 'Ngayon lang kita nakita rito. Bago ka?'], more: [{ ask: [{ t: ['I just came home', 'Kauuwi ko lang po'], r: ['Then welcome home!', 'E di welcome home!', 'happy'] }, { t: ['It is my first day', 'Unang araw ko po'], r: ['Really? Then I am your first-day customer!', 'Talaga? E di kasama ako sa unang araw mo!', 'happy'] }] }], bye: ['I pass here every day. See you!', 'Araw-araw akong dumadaan dito. Kita tayo!'] },
      { id: 'nita', n: 2, hello: ['Two, please. One for lunch, and one for dinner if my husband does not find it.', 'Dalawa nga. Isang pananghalian, isang hapunan, kung hindi makita ng asawa ko.'], bye: ['Hide it well, I told myself. Bye!', 'Itatago ko nang mabuti. Sige!'] },
    ],
    eve: [
      ['All sold! See? The fish were not shy.', 'Ubos! Kita mo? Hindi nahiya ang isda.', 'happy'],
      { ask: [{ t: ['Thank you, Auntie Ising', 'Salamat po, Nanay Ising'], r: ['Do not thank me. Come back tomorrow, that is enough.', '’Wag kang magpasalamat. Bumalik ka bukas, sapat na ’yon.', 'happy'] }, { t: ['Why are you so kind to me?', 'Bakit po ang bait n’yo sa ’kin?'], r: ['Someone once shared their shade with me too.', 'May nagbahagi rin ng lilim sa akin noon.', 'happy'] }] }],
    hint: ['Something small and hungry is watching from behind the wall.', 'May maliit at gutom na nakasilip sa likod ng pader.'],
  },
  { // Day 2
    fish: 6,
    open: [T8('ising'), ['You came back! Good. Six fish today.', 'Bumalik ka! Mabuti. Anim na isda ngayon.', 'happy'], T8('cat'), ['Oh, that one has followed fish vendors for years. I call her Patches, because that is what she is made of.', 'Ay, ’yan, matagal nang sumusunod sa mga nagtitinda ng isda. Tagpi ang tawag ko, puro kasi tagpi.'], { ask: [{ t: ['Hello, Patches', 'Hello, Tagpi'], r: ['She blinked slowly. That means she likes you.', 'Pumikit nang dahan-dahan. Gusto ka niya.', 'happy'] }, { t: ['Is she a good guard?', 'Magaling ba siyang bantay?'], r: ['She guards the fish very closely. Too closely.', 'Bantay na bantay ang isda. Sobrang bantay.', 'happy'] }] }],
    teach: ['Some people will say discount. Do not be scared. It is only another way of talking.', 'May hihingi ng tawad. ’Wag kang matakot. Paraan lang ’yon ng kuwentuhan.'],
    list: [
      { id: 'boyet', n: 2, hello: ['Wow, you are loud! I heard you from the corner.', 'Uy, ang lakas ng boses mo! Rinig hanggang kanto.'], haggle: ['Two for me, boss. Discount!', 'Dalawa sa ’kin, boss. Tawad naman!'], bye: ['I will tell the guys at the shop about you!', 'Ikukuwento kita sa mga kasama ko sa talyer!'] },
      { id: 'joy', n: 1, hello: ['Good morning! See, I said I would come back.', 'Good morning! Sabi ko sa ’yo, babalik ako.'], bye: ['My mother said the fish was sweet!', 'Ang tamis daw ng isda, sabi ni Mama!'] },
      { id: 'gino', n: 1, hello: ['One tilapia again. Yesterday we fought over the tail.', 'Isang tilapia ulit po. Kahapon, nag-agawan kami sa buntot.'], bye: ['This time I get the tail!', 'Akin na ang buntot ngayon!'] },
      { id: 'nita', n: 2, hello: ['He found it. My husband found the second fish.', 'Nakita niya. Nakita ng asawa ko ’yung pangalawang isda.'], haggle: ['Give me a small discount, for a woman with no dinner.', 'Konting tawad naman, para sa babaeng nawalan ng hapunan.'], bye: ['Now I know a better hiding place.', 'May mas magaling na akong taguan.'] },
    ],
    eve: [
      ['Your hands are quick. Who taught you to hold a fish tray?', 'Mabilis ang kamay mo. Sino’ng nagturo sa ’yong humawak ng bilao?'],
      { me: ['My mother. She sold fish here before.', 'Si Nanay po. Nagtinda siya rito noon.'] },
      ['Here? Hmm. Let me look at that fish tray in better light tomorrow.', 'Dito? Hmm. Titingnan ko nga ’yang bilao bukas, pag maliwanag.']],
    hint: ['The clouds are getting heavy. Auntie Ising is bringing her big umbrella.', 'Bumibigat ang ulap. Dadalhin ni Nanay Ising ang malaki niyang payong.'],
  },
  { // Day 3, rain
    fish: 6, rain: 1,
    open: [T8('ising'), ['Rain! Do not worry. When it rains, everyone runs to our tree.', 'Ulan! ’Wag kang mag-alala. Pag umuulan, dito lahat sumisilong sa puno natin.', 'happy'], ['And people who wait get hungry.', 'At ang mga naghihintay, nagugutom.', 'happy']],
    list: [
      { id: 'boyet', n: 1, hello: ['I am only here for the shade. But... one tilapia, since I am here.', 'Sisilong lang sana ako. Pero... isang tilapia na nga, nandito na rin lang.'], bye: ['The rain made me rich in fish!', 'Yumaman ako sa isda dahil sa ulan!'] },
      { id: 'nita', n: 2, hello: ['I hid the fish in the rice can. He found it again!', 'Itinago ko ang isda sa lata ng bigas. Nakita ulit!'], haggle: ['Discount! For my wet slippers.', 'Tawad po! Para sa basa kong tsinelas.'], bye: ['Next, I will hide it at my sister’s house.', 'Sa bahay na ng kapatid ko itatago.'] },
      { id: 'joy', n: 2, hello: ['May I wait here for the rain to stop?', 'Puwede bang makisilong hanggang tumila?'], more: [{ ask: [{ t: ['Share my umbrella', 'Share tayo sa payong'], r: ['You are kind. Two fish, my mother will be happy.', 'Ang bait mo. Dalawang isda nga, matutuwa si Mama.', 'happy'] }, { t: ['Here, sit on my stool', 'Heto, upo ka sa bangkito'], r: ['Oh, thank you! Two fish, my mother will be happy.', 'Uy, salamat! Dalawang isda nga, matutuwa si Mama.', 'happy'] }] }], bye: ['Look, it is getting brighter!', 'Uy, lumiliwanag na!'] },
      { id: 'gino', n: 1, hello: ['Classes are off! Fried tilapia day!', 'Walang pasok po! Araw ng pritong tilapia!'], bye: ['Best rainy day!', 'Pinakamasayang tag-ulan!'] },
    ],
    eve: [
      ['Now, show me that fish tray.', 'O, patingin nga ng bilao mo.'],
      ['This red thread on the edge... I know who tied this. Nena. Nena of Stall 8.', 'Itong pulang sinulid sa gilid... Kilala ko ang nagtali nito. Si Nena. Si Nena ng Stall 8.', 'open'],
      { me: ['That is my mother.', 'Nanay ko po ’yon.'] },
      ['Oh, child. When I had nothing, your mother gave me this place under the tree. It was her shade first.', 'Ay, anak. Noong wala akong-wala, nanay mo ang nagbigay sa akin nitong puwesto sa ilalim ng puno. Sa kanya ang lilim na ’to.', 'happy'], T8('heart')],
    hint: ['Tomorrow you will ask her about Stall 8.', 'Bukas, itatanong mo sa kanya ang Stall 8.'],
  },
  { // Day 4
    fish: 6,
    open: [T8('ising'), ['My knees are complaining today. I will just sit.', 'Nagrereklamo ang tuhod ko ngayon. Uupo na lang ako.', 'shy'], { ask: [{ t: ['Rest, I will call for both of us', 'Pahinga po kayo, ako na ang sisigaw'], r: ['Loud and clear, okay? My fish are shy too.', 'Lakasan mo ha? Mahiyain din ang isda ko.', 'happy'] }, { t: ['I brought you warm ginger tea', 'May dala po akong mainit na salabat'], r: ['Ginger tea! Oh, my knees already feel younger.', 'Salabat! Ay, bumata agad ang tuhod ko.', 'happy'] }] }],
    list: [
      { id: 'joy', n: 1, hello: ['Good morning! And one from Auntie Ising too, she looks tired.', 'Good morning! Pati kay Nanay Ising, isa. Mukhang pagod siya.'], bye: ['Tell her to rest, okay?', 'Sabihin mong magpahinga siya, ha?'] },
      { id: 'boyet', n: 2, hello: ['Boss! The whole repair shop wants grilled tilapia.', 'Boss! Gusto ng buong talyer ng inihaw na tilapia.'], haggle: ['We are many, but our money is few. Discount!', 'Marami kami, pero konti ang pera. Tawad!'], bye: ['If your fish tray breaks, I will fix it for free.', 'Pag nasira ang bilao mo, libre ang ayos.'] },
      { id: 'nita', n: 2, hello: ['Good news. My husband hid a fish from ME last night.', 'Good news. Ako naman ang tinaguan ng isda ng asawa ko kagabi.'], haggle: ['Discount, we are now at war.', 'Tawad po, may giyera na kami.'], bye: ['Whoever finds it cooks it. That is the rule now.', 'Kung sino’ng makakita, siya’ng magluluto. ’Yan na ang batas.'] },
      { id: 'gino', n: 1, hello: ['I passed my exam! One tilapia to celebrate.', 'Pumasa ako sa exam po! Isang tilapia, pang-celebrate.'], more: [{ ask: [{ t: ['I will pick the biggest for you', 'Pipiliin ko ang pinakamalaki'], r: ['Yes! The biggest for the topnotcher!', 'Yes! Pinakamalaki para sa topnotcher!', 'happy'] }, { t: ['Congratulations!', 'Congrats!'], r: ['Thank you! You are the first to know.', 'Salamat po! Kayo po ang una kong sinabihan.', 'happy'] }] }], bye: ['I will study even more on a full stomach!', 'Mas masarap mag-aral pag busog!'] },
    ],
    eve: [
      { me: ['Auntie Ising, what happened to Stall 8?', 'Nanay Ising, ano po ang nangyari sa Stall 8?'] },
      ['It is still there. Closed for a long time. The market got quiet after that.', 'Nandiyan pa rin. Matagal nang sarado. Tumahimik ang palengke pagkatapos noon.'],
      T8('hum2'),
      ['Hm? Oh, that tune. A fisherman used to hum it at dawn. I only remember this part, the middle.', 'Ha? Ah, ’yung himig. Hinuhuni ng isang mangingisda tuwing madaling-araw. ’Yang gitna lang ang naalala ko.', 'happy'],
      ['I do not know his name. Only that his boat always came home.', 'Hindi ko alam ang pangalan niya. Basta laging umuuwi ang bangka niya.']],
    hint: ['Auntie Ising has something heavy wrapped in cloth. She will not say what it is.', 'May mabigat na nakabalot sa tela si Nanay Ising. Ayaw niyang sabihin kung ano.'],
  },
  { // Day 5
    fish: 6,
    open: [T8('ising'), ['Listen. The market office gives a place inside to anyone who has sold ₱1,500 in all.', 'Makinig ka. Nagbibigay ng puwesto sa loob ang opisina ng palengke, basta umabot sa ₱1,500 ang kabuuang benta.'], ['Go on, call out. Let them hear you inside!', 'Sige, sumigaw ka. Iparinig mo hanggang sa loob!', 'happy']],
    list: [
      { id: 'nita', n: 2, hello: ['My husband and I are friends again. Two fish, no hiding.', 'Bati na kami ng asawa ko. Dalawang isda, wala nang taguan.'], bye: ['Well... maybe just one small hiding.', 'Baka isang maliit na taguan lang.'] },
      { id: 'gino', n: 1, hello: ['One tilapia! We will miss you here if you move inside.', 'Isang tilapia po! Mami-miss namin kayo rito pag lumipat na kayo sa loob.'], bye: ['We will find you. We will follow the shouting!', 'Hahanapin namin kayo. Susundan lang ang sigaw!'] },
      { id: 'boyet', n: 2, hello: ['Boss, I heard you are going up in the world!', 'Boss, balita ko, umaasenso ka na!'], haggle: ['One last roadside discount, for old times!', 'Isang huling tawad sa kalsada, alang-alang sa pinagsamahan!'], bye: ['Do not forget us when you are rich, okay!', '’Wag mo kaming kalilimutan pag mayaman ka na, ha!'] },
      { id: 'joy', n: 1, hello: ['I brought you a cold lime juice. Trade for one fish?', 'May dala akong malamig na kalamansi juice. Palit sa isang isda?'], more: [{ ask: [{ t: ['Deal! It is so hot today', 'Deal! Ang init ngayon'], r: ['Haha! I will still pay you, silly.', 'Haha! Magbabayad pa rin ako, ano ka ba.', 'happy'] }, { t: ['For you, always', 'Para sa ’yo, lagi'], r: ['Haha! I will still pay you, silly.', 'Haha! Magbabayad pa rin ako, ano ka ba.', 'happy'] }] }], bye: ['See you inside!', 'Kita tayo sa loob!'] },
    ],
    eve: [['Look how full your can is. Your mother’s fish tray still brings luck.', 'Tingnan mo, ang bigat na ng lata mo. Masuwerte pa rin ang bilao ng nanay mo.', 'happy']],
    hint: ['The market gate is open a little wider today.', 'Mas nakabukas ang gate ng palengke ngayon.'],
  },
];
export const ROAD_FREE = {
  gino: [['One tilapia, the usual!', 'Isang tilapia po, ’yung dati!'], ['My turn to cook. Please pray for my dorm.', 'Ako po ang magluluto. Ipagdasal n’yo ang dorm namin.']], joy: [['Good morning! What is good today?', 'Good morning! Ano’ng masarap ngayon?'], ['I took the long way just to pass here.', 'Umikot pa ako para lang dumaan dito.']],
  boyet: [['Boss! Hungry mechanics here!', 'Boss! May mga gutom na mekaniko rito!'], ['I followed the shouting again.', 'Sinundan ko na naman ang sigaw.']], nita: [['My husband likes your fish more than me!', 'Mas gusto pa yata ng asawa ko ang isda mo kaysa sa ’kin!'], ['Two, please. You know why.', 'Dalawa nga. Alam mo na kung bakit.']],
};
export const GREET = [['My friend! {d} for tonight.', 'Suki! {d} ang ulam mamaya.'], ['I dreamed of {d}. So here I am.', 'Napanaginipan ko ang {d}. Kaya heto ako.'], ['Everything for {d}, please!', 'Lahat ng pang-{d}, suki!']];
export const FREE_BYE = [['Thank you! See you again!', 'Salamat! Sa uulitin!'], ['Keep the good fish coming!', 'Ipagpatuloy ang masarap na isda!'], ['Until tomorrow, my friend!', 'Hanggang bukas, suki!']];
export const FREE_EVE = [['No rush, child. The tide comes in when it comes in.', 'Walang madalian, anak. Dadating ang laki ng tubig sa oras nito.', 'happy'], ['Another good day. My knees agree.', 'Isa na namang magandang araw. Sang-ayon ang tuhod ko.', 'happy']];
export const FREE_HINT = [['Tomorrow is another easy morning.', 'Bukas, isa na namang magaang umaga.'], ['The sea is calm tonight.', 'Payapa ang dagat ngayong gabi.'], ['Patches is already asleep on your apron.', 'Tulog na si Tagpi sa ibabaw ng apron mo.']];
export const FIN1 = [
  ['Come here. This is for you.', 'Halika. Para sa ’yo ’to.', 'happy'], T8('scale'),
  ['My old weighing scale. Honest for thirty years. Not one gram of a lie.', 'Ang luma kong timbangan. Tatlumpung taong tapat. Ni isang gramo, walang daya.', 'happy'],
  { me: ['Auntie Ising, how will you sell without it?', 'Nanay Ising, paano po kayo magtitinda kung wala ito?'] },
  ['By the piece, like you did! Go inside. Be as generous with your shade as your mother was.', 'Tig-piraso, gaya ng ginawa mo! Pumasok ka na. Magbahagi ka ng lilim, gaya ng nanay mo.', 'happy'],
  { ask: [{ t: ['I will visit you', 'Dadalaw po ako'], r: ['No, I will visit YOU. I want a chair ready.', 'Hindi, ako ang dadalaw. Maghanda ka ng upuan.', 'happy'] }, { t: ['You will always have a place with me', 'May puwesto po kayo lagi sa akin'], r: ['Oh, you made my eyes salty. It is the sea, only the sea.', 'Ay, umalat ang mata ko. Dagat lang ’yan, dagat lang.', 'happy'] }] }, T8('heart')];

// ------------------------------------------------------------------ Chapter 2
// story: 1 and 2 are the first two days of the prototype, kept as they were.
export const STALL = [
  { old: 1, list: 1, flies: 5 },
  { old: 2, list: 2, flies: 7, rain: 1 },
  { // Day 3
    flies: 0, dawn: [['Back again! Now I know your face, so now you may ask me for a discount.', 'Balik na naman! Kilala na kita, kaya puwede ka nang tumawad sa ’kin.', 'happy'], ['If you are in no mood to look, I can choose for you. I have good eyes.', 'Kung tinatamad kang tumingin, ako na ang pipili. Malinaw pa ang mata ko.']],
    wake: [T8('rainbow'), { tell: ['A rainbow sits over the market roof. Everyone looks up, even the fish.', 'May bahaghari sa ibabaw ng palengke. Napatingala ang lahat, pati ang mga isda.'] }],
    list: [
      { id: 'joy', want: 'tilapia', hello: ['Found you! You have ice now! How fancy!', 'Nahanap din kita! May yelo ka na! Sosyal!'], more: [{ ask: [{ t: ['Same fish, same me', 'Ganoon pa rin ako'], r: ['Good. Do not change, okay?', 'Mabuti. ’Wag kang magbabago, ha?', 'happy'] }, { t: ['Auntie Ising gave me the scale', 'Bigay ni Nanay Ising ang timbangan'], r: ['She was smiling the whole day about it.', 'Kaya pala nakangiti siya buong araw.', 'happy'] }] }], bye: ['I will tell the whole street where you are!', 'Sasabihin ko sa buong kalye kung nasaan ka!'] },
      { id: 'dindo', daing: 1, want: 'galunggong', hello: ['Boss! Three passengers today asked me where the good fish is.', 'Boss! Tatlong pasahero ang nagtanong sa ’kin kung saan ang masarap na isda.'], haggle: ['I brought you customers. Discount, manager’s price!', 'Dinalhan kita ng customer. Tawad naman, presyong manager!'], bye: ['One day I will have my own tricycle. You ride free!', 'Balang araw, may sarili na akong tricycle. Libre ka!'] },
      { id: 'nita', want: 'bangus', clean: 1, hello: ['Milkfish, please. My husband does not know this fish yet. It is safe.', 'Bangus nga. Hindi pa ito kilala ng asawa ko. Ligtas ’to.'], bye: ['Shh. You saw nothing.', 'Shh. Wala kang nakita.'] },
      { id: 'bebang', n: 2, want: ['tilapia', 'bangus'], hello: ['My friend! Two {f}. The menu today is whatever you have.', 'Suki! Dalawang {f}. Kung ano’ng meron ka, ’yon ang menu.'], haggle: ['Two pieces, one price. Come on!', 'Dalawang piraso, isang presyo. Sige na!'], bye: ['It was quiet at lunch yesterday. Maybe the rain.', 'Matumal kahapon ng tanghali. Baka dahil sa ulan.'] },
      { id: 'boyet', want: 'galunggong', hello: ['Boss! You are inside now! Can the poor still come in?', 'Boss! Nasa loob na! Puwede pa ba ang mahirap dito?'], haggle: ['Now that you have a roof, discount must be bigger!', 'May bubong ka na, dapat mas malaki ang tawad!'], bye: ['The roof suits you, boss.', 'Bagay sa ’yo ang may bubong, boss.'] }],
    hint: ['Grandma Choleng passed by with a covered pot. She said, tomorrow.', 'Dumaan si Lola Choleng, may dalang nakatakip na kaldero. Bukas daw.'],
  },
  { // Day 4
    flies: 6, dawn: [['The boats are happy today. Look at all this.', 'Masaya ang mga bangka ngayon. Tingnan mo ’to.', 'happy']],
    wake: [T8('slipper'), { tell: ['One small slipper is under your counter. Just one.', 'May isang maliit na tsinelas sa ilalim ng mesa mo. Isa lang.'] }],
    list: [
      { id: 'weng', want: 'galunggong', clean: 1, hello: ['Good morning. Night shift again. I almost put my shoes in the fridge.', 'Good morning po. Night shift na naman. Muntik ko nang ilagay ang sapatos sa ref.'], bye: ['If I fall asleep standing, just turn me towards home.', 'Pag nakatulog ako nang nakatayo, iharap n’yo lang ako pauwi.'] },
      { id: 'gino', want: 'tilapia', hello: ['One tilapia! Also... has anyone seen a slipper?', 'Isang tilapia po! At... may nakakita po ba ng tsinelas?'], more: [{ ask: [{ t: ['Is this yours?', 'Sa ’yo ba ’to?'], r: ['My lucky slipper! I walked here with one foot!', 'Ang suwerte kong tsinelas! Naglakad ako nang isa lang po ang suot!', 'happy'] }, { t: ['Patches is guarding it', 'Binabantayan ni Tagpi'], r: ['Thank you, Patches! Best security guard!', 'Salamat, Tagpi! Pinakamagaling na guard!', 'happy'] }] }, T8('slipperOff')], bye: ['Two slippers, one fish. A perfect day!', 'Dalawang tsinelas, isang isda. Perfect na araw po!'] },
      { id: 'lola', suki: 1, clean: 1, want: 'bangus', tale: {
        hello: [['My friend! I saved you some sour soup. I made it with {s}, the way you like it.', 'Suki! Itinabi kita ng sinigang. {s} ang pang-asim, ’yung gusto mo.', 'happy'], T8('soup'), { ask: [{ t: ['It tastes like home', 'Lasang bahay po'], r: ['That is the best thing you can say to a cook.', '’Yan ang pinakamagandang puri sa nagluto.', 'happy'] }, { t: ['So sour! So good!', 'Ang asim! Ang sarap!'], r: ['Ha! Your face! Andoy made the same face.', 'Ha! ’Yang mukha mo! Ganyan din si Andoy.', 'happy'] }] }],
        work: [['My grandchild Mika draws houses on everything. Even on my napkins.', 'Ang apo kong si Mika, bahay ang drowing sa lahat. Pati sa mga napkin ko.'], ['Mika says, Grandma, one day I will fix this old market.', 'Sabi ni Mika, Lola, balang araw aayusin ko ang palengkeng ’to.', 'happy'], T8('mem:soup')] }, bye: ['Bring back the bowl when you can. No rush.', 'Isauli mo ang mangkok pag kaya na. Walang madalian.'] },
      { id: 'nita', n: 2, want: 'galunggong', hello: ['He found the milkfish. How? HOW?', 'Nakita niya ang bangus. Paano? PAANO?'], haggle: ['Discount, for my broken heart.', 'Tawad po, para sa nasaktan kong puso.'], bye: ['I think he can smell happiness.', 'Naaamoy yata niya ang saya.'] },
      { id: 'dindo', daing: 1, want: 'tilapia', hello: ['Boss, why did the fish cross the road?', 'Boss, bakit tumawid sa kalsada ang isda?'], more: [{ ask: [{ t: ['Why?', 'Bakit?'], r: ['Because it rode my tricycle!', 'Kasi sumakay sa tricycle ko!', 'happy'] }, { t: ['It rode your tricycle', 'Sumakay sa tricycle mo'], r: ['Hey! Who told you my joke?', 'Uy! Sino’ng nagsabi sa ’yo ng joke ko?', 'happy'] }] }], bye: ['I have a new joke tomorrow. Get ready!', 'May bago akong joke bukas. Humanda ka!'] }],
    hint: ['Auntie Ising sent word: have a chair ready.', 'May bilin si Nanay Ising: maghanda raw ng upuan.'],
  },
  { // Day 5
    flies: 0, dawn: [['You have your mother’s way of looking at gills. Yes, I knew Nena. She was the only one who could beat me at discount.', 'Ang tingin mo sa hasang, tinging-Nena. Oo, kilala ko ang nanay mo. Siya lang ang tumatalo sa ’kin sa tawaran.', 'happy']],
    wake: [T8('catgift'), { tell: ['Patches brought you a gift. It is a fish. From someone else’s stall.', 'May regalo si Tagpi. Isda. Galing sa tindahan ng iba.'] }, { ask: [{ t: ['Give it back quietly', 'Isauli nang tahimik'] }, { t: ['Thank you, but no more, okay?', 'Salamat, pero ’wag na ulitin, ha?'] }] }, T8('catgiftOff')],
    list: [
      { id: 'ising', suki: 1, want: 'tilapia', tale: { hello: [['So this is your place! Where is my chair?', 'Ito pala ang puwesto mo! Nasaan ang upuan ko?', 'happy'], { ask: [{ t: ['Right here, with a cushion', 'Heto po, may unan pa'], r: ['With a cushion! Now I am the rich one.', 'May unan pa! Ako na ang mayaman.', 'happy'] }, { t: ['Take my chair', 'Sa inyo na po ang upuan ko'], r: ['Just like Nena. She always stood, so others could sit.', 'Nenang-Nena. Laging nakatayo para makaupo ang iba.', 'happy'] }] }, ['See that closed shutter two stalls down? That is Stall 8.', 'Nakikita mo ’yung saradong shutter, dalawang puwesto mula rito? ’Yan ang Stall 8.']] }, bye: ['The scale is working hard. Good, good.', 'Masipag ang timbangan. Mabuti, mabuti.'] },
      { id: 'dindo', daing: 1, want: 'galunggong', hello: ['New joke! What do you call a fish with no eyes? Fsh!', 'Bagong joke! Ano’ng tawag sa isdang walang mata? E di... daing na nakapikit!'], haggle: ['That joke is worth a discount, right?', 'May tawad ’yung joke na ’yon, ’di ba?'], bye: ['I will be here all week!', 'Araw-araw akong may palabas dito!'] },
      { id: 'bebang', n: 2, want: ['bangus', 'tilapia'], hello: ['Two {f}, my friend. Only a few plates today.', 'Dalawang {f}, suki. Konting plato lang ngayon.'], more: [{ ask: [{ t: ['Are you okay?', 'Okay lang po ba kayo?'], r: ['Oh, yes. The students found a burger place. They will be back.', 'Ay, oo. May nahanap na burgeran ang mga estudyante. Babalik din sila.', 'shy'] }, { t: ['Your cooking is the best', 'Kayo ang pinakamasarap magluto'], r: ['You flatter me! ...Say it again.', 'Bolero ka! ...Ulitin mo nga.', 'happy'] }] }], haggle: ['Now give me a good price, before I get emotional.', 'O, bigyan mo ako ng magandang presyo, bago ako maiyak.'], bye: ['Extra rice for you, always.', 'Extra rice sa ’yo, lagi.'] },
      { id: 'boyet', want: 'tilapia', hello: ['Boss, I fixed a fan today. It now blows sideways. But it blows!', 'Boss, may inayos akong electric fan. Patagilid na ang hangin. Pero may hangin!'], bye: ['If you need a sideways fan, you know who to call.', 'Kung kailangan mo ng patagilid na hangin, alam mo na.'] },
      { id: 'joy', want: 'galunggong', clean: 1, hello: ['My mother wants to meet the person who sells the sweet fish.', 'Gustong makilala ni Mama ’yung nagtitinda ng matamis na isda.'], bye: ['She says you are already family.', 'Kapamilya ka na raw.'] }],
    hint: ['Tomorrow is Auntie Weng’s birthday. She thinks nobody remembers.', 'Birthday ni Ate Weng bukas. Akala niya, walang nakaalala.'],
  },
  { // Day 6
    flies: 5, rare: 1, dawn: [['Look what came up in the net! A red snapper, red as a sunset. I kept it for you.', 'Tingnan mo ang nahuli! Maya-maya, kasimpula ng takipsilim. Itinabi ko para sa ’yo.', 'happy']],
    list: [
      { id: 'boyet', want: 'tilapia', hello: ['Boss, what is that red one? It looks expensive just looking at it.', 'Boss, ano ’yung pula? Tingin pa lang, mahal na.'], haggle: ['I will take the tilapia. With a discount, so I can dream about the red one.', 'Tilapia na lang sa ’kin. May tawad, para mapanaginipan ko ’yung pula.'], bye: ['Bye, red fish. In my next life.', 'Paalam, pulang isda. Sa susunod na buhay.'] },
      { id: 'weng', suki: 1, want: 'mayamaya', clean: 1, tale: {
        hello: [['Good morning. One mackerel, just the usual.', 'Good morning po. Isang galunggong, ’yung dati.', 'shy'], { me: ['Not today. Happy birthday, Auntie Weng!', 'Hindi ngayon. Happy birthday, Ate Weng!'] }, ['...You remembered? Nobody at the hospital remembered.', '...Naalala mo? Walang nakaalala sa ospital.', 'open'], { me: ['The red one is for you. Birthday price!', 'Sa ’yo ’yung pula. Presyong birthday!'] }, T8('heart')],
        work: [['Maybe one day I will have work under the sun, like you.', 'Sana balang araw, sa araw na rin ang trabaho ko, gaya mo.'], T8('mem:bday')] }, bye: ['I am going to cook, eat, and sleep. The best birthday!', 'Magluluto, kakain, matutulog. The best na birthday!'] },
      { id: 'lola', suki: 1, clean: 1, want: 'tilapia', tale: {
        hello: [['My friend, I had a sad and silly night.', 'Suki, malungkot at nakakatawa ang gabi ko.', 'shy'], ['I tried to hum Andoy’s tune. Only the start came out. The rest is gone.', 'Sinubukan kong huniin ang himig ni Andoy. Simula lang ang lumabas. Nawala na ang iba.', 'shy']],
        work: [{ ask: [{ t: ['Can you hum the start for me?', 'Puwede n’yo po bang huniin ang simula?'], r: ['Laugh and I will charge you.', 'Pag tumawa ka, sisingilin kita.', 'happy'] }, { t: ['Hum it, I will listen while I work', 'Huniin n’yo po, makikinig ako'], r: ['Good listeners are hard to find.', 'Mahirap humanap ng marunong makinig.', 'happy'] }] }, T8('hum1'), { me: ['(It sounds like the start of something I have heard before...)', '(Parang simula ng narinig ko na dati...)'] }, ['Pretty, no? Fifty years and I still wait for the next line.', 'Ang ganda, ’no? Limampung taon, hinihintay ko pa rin ang kasunod.', 'happy']] }, bye: ['If you hear the rest, chase it for me.', 'Pag narinig mo ang kasunod, habulin mo para sa ’kin.'] },
      { id: 'bebang', n: 2, want: ['bangus', 'tilapia'], hello: ['Two {f}, and one birthday cupcake. Is Weng still here?', 'Dalawang {f}, at may dala akong birthday cupcake. Nandito pa ba si Weng?'], haggle: ['Birthday discount for everyone!', 'Birthday tawad para sa lahat!'], bye: ['I will run after her!', 'Hahabulin ko siya!'] },
      { id: 'dindo', daing: 1, want: 'galunggong', hello: ['I sang for Weng at the terminal. The dogs joined.', 'Kinantahan ko si Weng sa terminal. Sumabay ang mga aso.'], haggle: ['Singer’s discount?', 'May discount ang singer?'], bye: ['Next year, with dancing!', 'Next year, may sayaw na!'] },
      { id: 'joy', want: ['tilapia', 'galunggong'], hello: ['Did I miss the cake? I ran all the way!', 'Naubusan na ba ako ng cake? Tumakbo pa ako!'], bye: ['Fish is a kind of cake, if you are brave.', 'Puwede na ring cake ang isda, kung matapang ka.'] }],
    hint: ['It will rain hard tonight. Grandma’s knees already said so.', 'Uulan nang malakas mamaya. Sinabi na ng tuhod ni Lola.'],
  },
  { // Day 7
    rain: 1, flies: 0, dawn: [['Few boats, big waves. But I kept the good ones for you.', 'Konti ang bangka, malaki ang alon. Pero itinabi ko ang magaganda para sa ’yo.']],
    list: [
      { id: 'tonton', suki: 1, clean: 1, want: 'bangus', tale: {
        hello: [['Good morning! I am not here for me today. I have a MISSION.', 'Magandang umaga po! Hindi po para sa ’kin ngayon. May MISYON po ako.', 'open'], ['Grandma Choleng is our neighbor. Her knees hurt, so she wrote you a letter.', 'Kapitbahay po namin si Lola Choleng. Masakit po ang tuhod niya, kaya sumulat siya.'], T8('letter'), { tell: ['“My friend, one milkfish, cleaned please. And tell me one good thing about today. - Choleng”', '“Suki, isang bangus, pakilinis. At magkuwento ka ng isang magandang nangyari ngayon. - Choleng”'] }, { ask: [{ t: ['Write: Tonton read this alone', 'Isulat: Si Tonton ang nagbasa mag-isa'], r: ['I DID read it alone! She will be so proud!', 'Ako po talaga ang nagbasa! Matutuwa po siya!', 'happy'] }, { t: ['Write: The rain sounds like clapping', 'Isulat: Parang palakpakan ang ulan'], r: ['It does! Listen! They are clapping for us!', 'Oo nga po! Pakinggan n’yo! Pinapalakpakan po tayo!', 'happy'] }] }],
        work: [['I will carry it with two hands. A mission needs two hands.', 'Dalawang kamay ko po ito hahawakan. Pag misyon, dalawang kamay.', 'happy'], T8('mem:mission')] }, bye: ['Mission: start! Bye!', 'Misyon: simula na! Babay po!'] },
      { id: 'weng', want: 'galunggong', hello: ['It is raining, and I have no shift. I will sleep like a stone.', 'Umuulan, at wala akong shift. Matutulog akong parang bato.'], haggle: ['Discount? The umbrella was expensive.', 'Tawad po? Ang mahal ng payong.'], bye: ['Good night! I mean good morning!', 'Good night! Este, good morning!'] },
      { id: 'bebang', n: 2, want: ['tilapia', 'bangus'], hello: ['Rain means soup! Two {f}, my friend.', 'Pag umuulan, sabaw! Dalawang {f}, suki.'], bye: ['Come by for rice porridge later!', 'Daan ka mamaya, may lugaw!'] },
      { id: 'nita', want: 'galunggong', n: 2, hello: ['My husband came with me today. He is hiding behind that post.', 'Kasama ko ang asawa ko ngayon. Nagtatago siya sa likod ng poste.'], haggle: ['Discount, he can hear us.', 'Tawad po, naririnig niya tayo.'], bye: ['Let us go, you, behind the post!', 'Tara na, ikaw diyan sa likod ng poste!'] },
      { id: 'boyet', want: 'tilapia', hello: ['Boss, I fixed the leak above you while you were busy.', 'Boss, inayos ko ’yung tulo sa ibabaw mo habang busy ka.'], bye: ['No charge. You shared your tree with me once.', 'Walang bayad. Pinasilong mo rin ako noon.'] }],
    hint: ['Tonton left a note back: “Mission done. Grandma smiled.”', 'May iniwang sulat si Tonton: “Tapos na po ang misyon. Ngumiti si Lola.”'],
  },
  { // Day 8
    flies: 6, dawn: [['The sea washed its face. Beautiful fish today.', 'Naghilamos ang dagat. Ang gaganda ng isda ngayon.', 'happy']],
    wake: [T8('taho'), { who: 'caloy', s: ['Tahoooo! Good morning, neighbor! First cup is free for a new stall.', 'Tahoooo! Magandang umaga, kapitbahay! Libre ang unang baso sa bagong puwesto.', 'open'] }, { ask: [{ t: ['More syrup please', 'Damihan po ang arnibal'], who: 'caloy', r: ['Sweet tooth! Careful, the flies will fall in love with you.', 'Mahilig sa matamis! Ingat, mai-in love sa ’yo ang mga langaw.', 'happy'] }, { t: ['More sago please', 'Damihan po ang sago'], who: 'caloy', r: ['A chewer! You and I will be friends.', 'Mahilig ngumuya! Magkakasundo tayo.', 'happy'] }] }, T8('tahoOff')],
    list: [
      { id: 'lola', suki: 1, clean: 1, want: 'bangus', tale: {
        hello: [['My knees and I are friends again. Thank you for the letter, my friend.', 'Bati na kami ng tuhod ko. Salamat sa sulat, suki.', 'happy']],
        work: [['Did I tell you how I met Andoy? Here, in this market.', 'Naikuwento ko na ba kung paano kami nagkakilala ni Andoy? Dito, sa palengkeng ’to.'], ['He had no money, so he traded one fish for one rice cake. Every day for a year.', 'Wala siyang pera, kaya isang isda, kapalit ng isang puto. Araw-araw, isang taon.', 'happy'], { ask: [{ t: ['Did you like the fish, or him?', 'Isda po ba ang gusto n’yo, o siya?'], r: ['I do not even like fish that much! Do not tell anyone.', 'Hindi nga ako gaanong mahilig sa isda! ’Wag mong ipagsasabi.', 'happy'] }, { t: ['Was the rice cake that good?', 'Ganoon po ba kasarap ang puto?'], r: ['It was terrible! That is how I knew he was serious.', 'Hindi! Kaya nalaman kong seryoso siya.', 'happy'] }] }, T8('mem:puto')] }, bye: ['That old fish tray on your wall... I have seen it before. Let me think.', '’Yang lumang bilao mo... parang nakita ko na ’yan. Aalalahanin ko.'] },
      { id: 'dindo', daing: 1, want: 'tilapia', hello: ['Boss, look! My tricycle savings. It is a jar. It is... mostly a jar.', 'Boss, tingnan mo! Ipon ko pang-tricycle. Garapon. Halos... garapon lang.'], haggle: ['Every discount goes in the jar. Promise!', 'Lahat ng tawad, sa garapon. Promise!'], bye: ['Clink! Did you hear that?', 'Kling! Narinig mo ’yon?'] },
      { id: 'weng', want: 'galunggong', clean: 1, hello: ['I still have leftover birthday red snapper. I am rich!', 'May tira pa akong birthday maya-maya. Ang yaman ko!'], bye: ['I told my nurse friends about you.', 'Naikuwento na kita sa mga kasama kong nurse.'] },
      { id: 'joy', want: 'tilapia', n: 2, hello: ['Sweet tofu AND fish on one street. I am never moving away.', 'Taho AT isda sa isang lugar. Hindi na ako lilipat ng bahay.'], haggle: ['Two for my mother, with a discount?', 'Dalawa para kay Mama, may tawad?'], bye: ['You have sweet tofu on your cheek, by the way.', 'May taho ka nga pala sa pisngi.'] },
      { id: 'bebang', n: 2, want: ['bangus', 'galunggong'], hello: ['A teacher came back today! One down, one school to go.', 'May bumalik na teacher ngayon! Isa na, isang eskuwelahan na lang.'], haggle: ['Help me win them back. Discount!', 'Tulungan mo akong mabawi sila. Tawad po!'], bye: ['We should make a new menu together, you and me.', 'Gumawa tayo ng bagong menu, tayong dalawa.'] }],
    hint: ['Tomorrow is Saturday. You know who comes on Saturdays.', 'Sabado bukas. Alam mo na kung sino ang dumarating pag Sabado.'],
  },
  { // Day 9
    flies: 0, dawn: [['Saturday! Everybody cooks on Saturday. Take the best.', 'Sabado! Lahat nagluluto pag Sabado. Kunin mo ang pinakamaganda.', 'happy']],
    list: [
      { id: 'tonton', suki: 1, clean: 1, want: 'galunggong', tale: {
        hello: [['Good morning! Look! My tooth came out!', 'Magandang umaga po! Tingnan n’yo! Natanggal ang ngipin ko!', 'open'], { ask: [{ t: ['You look like a pirate!', 'Mukha kang pirata!'], r: ['Arrr!', 'Arrr po!', 'open'] }, { t: ['Did it hurt?', 'Masakit ba?'], r: ['Only a little. I was brave, like with the fish.', 'Konti lang po. Matapang po ako, gaya noong bumili ako ng isda.', 'happy'] }] }],
        work: [['Can I read the prices? One... hundred... SIXTY. Two... hundred... TWENTY!', 'Babasahin ko po ang presyo ha? Isang daan at... ANIMNAPU. Dalawang daan at... DALAWAMPU!', 'open'], ['When I grow up I want to count all the money in the market. And give it back after.', 'Paglaki ko po, bibilangin ko ang lahat ng pera sa palengke. Tapos isasauli ko.', 'happy'], T8('mem:count')] }, bye: ['See you next Saturday! Arrr!', 'Sa susunod na Sabado po! Arrr!'] },
      { id: 'nita', want: 'bangus', clean: 1, hello: ['We made a rule. On Saturdays, we eat the fish together.', 'May bago kaming rule. Pag Sabado, sabay naming kakainin ang isda.'], bye: ['It tastes better that way. Annoying, but true.', 'Mas masarap pala. Nakakainis, pero totoo.'] },
      { id: 'bebang', n: 2, want: ['tilapia', 'bangus'], hello: ['Saturday lunch! Two {f}!', 'Tanghaliang Sabado! Dalawang {f}!'], haggle: ['Weekend discount!', 'Weekend tawad!'], bye: ['Four tables today. FOUR.', 'Apat na mesa ngayon. APAT.'] },
      { id: 'gino', want: 'tilapia', hello: ['My dorm voted. You are our official fish.', 'Po, bumoto ang dorm. Kayo na po ang official naming isda.'], haggle: ['Is there an official discount?', 'May official discount po ba?'], bye: ['I will make you a certificate.', 'Gagawan ko po kayo ng certificate.'] },
      { id: 'dindo', daing: 1, want: 'galunggong', hello: ['The jar went clink clink today. TWO clinks.', 'Kling kling ang garapon ngayon. DALAWANG kling.'], bye: ['Slowly, slowly, boss. Like you.', 'Dahan-dahan lang, boss. Gaya mo.'] }],
    hint: ['The tune is stuck in your head: the start, and then the middle...', 'Hindi mawala sa isip mo ang himig: ang simula, tapos ang gitna...'],
  },
  { // Day 10
    flies: 5, dawn: [['A fisherman who hums? There was one. Long ago. Ask Ising, she sat by the gate every dawn.', 'Mangingisdang humuhuni? May ganoon noon. Tanungin mo si Ising, lagi siyang nasa gate tuwing madaling-araw.']],
    list: [
      { id: 'ising', suki: 1, clean: 1, want: 'tilapia', tale: {
        hello: [['My chair missed me, I can tell.', 'Na-miss ako ng upuan ko, halata.', 'happy'], { me: ['Auntie Ising, that tune you hum. Did the fisherman’s boat have a name?', 'Nanay Ising, ’yung hinuhuni n’yo po. May pangalan po ba ang bangka ng mangingisda?'] }],
        work: [['A name? Yes. Painted in blue, a little crooked.', 'Pangalan? Oo. Asul ang pintura, medyo tabingi.'], ['“CHOLENG.” I always thought it was a kind of fish.', '“CHOLENG.” Akala ko dati, uri ng isda.', 'open'], T8('spark'), { ask: [{ t: ['Auntie Ising! That is Grandma Choleng!', 'Nanay Ising! Si Lola Choleng po ’yon!'], r: ['The lady with the glasses? Oh! All these years, one gate apart!', '’Yung lolang nakasalamin? Ay! Ilang taon, isang gate lang ang pagitan namin!', 'open'] }, { t: ['Can you hum it one more time?', 'Puwede po bang isa pa?'], r: ['For you, always. ...Wait. Choleng. The lady with the glasses?!', 'Para sa ’yo, lagi. ...Teka. Choleng. ’Yung lolang nakasalamin?!', 'open'] }] }, T8('hum2'), T8('mem:boat')] }, bye: ['I will come on the day you sing it to her. Do not start without me!', 'Pupunta ako sa araw na kakantahin mo sa kanya. ’Wag kayong magsisimula nang wala ako!'] },
      { id: 'dindo', daing: 1, want: 'tilapia', hello: ['Boss, someone in a nice car asked how big this market is.', 'Boss, may naka-kotse na nagtanong kung gaano kalaki ang palengke.'], haggle: ['I told him, big enough for a discount!', 'Sabi ko, sakto lang para sa tawad!'], bye: ['He bought a fishball and left. He looked happy.', 'Bumili ng fishball, tapos umalis. Mukhang masaya.'] },
      { id: 'joy', want: 'galunggong', clean: 1, hello: ['You are humming! That is new.', 'Humuhuni ka! Bago ’yan.'], bye: ['Now I am humming it too!', 'Nahawa na ako!'] },
      { id: 'bebang', n: 2, want: ['bangus', 'tilapia'], hello: ['Six tables, my friend! Two {f}!', 'Anim na mesa, suki! Dalawang {f}!'], haggle: ['Big orders soon. Practice your discount!', 'Malaki na ang order ko sa susunod. Mag-practice ka na ng tawad!'], bye: ['Whatever you are humming, I want it in my small diner.', '’Yang hinuhuni mo, gusto ko sa karinderya ko.'] },
      { id: 'boyet', want: 'galunggong', hello: ['Boss, if someone opens Stall 8, that shutter needs oil. I am just saying.', 'Boss, kung may magbubukas ng Stall 8, kailangan ng langis ang shutter. Sinasabi ko lang.'], bye: ['I put oil. Just in case.', 'Nilangisan ko na. Kung sakali lang.'] },
      { id: 'gino', want: ['tilapia', 'bangus'], hello: ['Your certificate is done! “Best Fish in the World, and Our Dorm.”', 'Tapos na po ang certificate n’yo! “Best Fish sa Buong Mundo, at sa Dorm Namin.”'], bye: ['I signed it four times, one for each of us.', 'Apat na beses ko pong pinirmahan, tig-isa kami.'] }],
    hint: ['Two halves of one tune. Not yet, you think. Wait for the right day.', 'Dalawang bahagi ng iisang himig. Hindi pa, sabi mo. Hintayin ang tamang araw.'],
  },
  { // Day 11
    flies: 0, dawn: [['Ising told me everything. I am bringing my good shirt tomorrow.', 'Ikinuwento sa ’kin ni Ising ang lahat. Magsusuot ako ng maayos na polo bukas.', 'happy']],
    list: [
      { id: 'weng', want: 'galunggong', clean: 1, hello: ['I swapped my shift for tomorrow. Do not ask why. I am a bad liar.', 'Nakipagpalit ako ng shift para bukas. ’Wag n’yo nang itanong kung bakit. Hindi ako marunong magsinungaling.'], bye: ['I said nothing!', 'Wala akong sinabi!'] },
      { id: 'lola', suki: 1, clean: 1, want: 'bangus', tale: {
        hello: [['Tomorrow is our wedding day, Andoy and I. Fifty years.', 'Bukas ang anibersaryo namin ni Andoy. Limampung taon.', 'happy'], ['Every year he brought me the biggest milkfish. So every year, I still cook one.', 'Taon-taon, dinadalhan niya ako ng pinakamalaking bangus. Kaya taon-taon, nagluluto pa rin ako.', 'happy']],
        work: [['And I remembered! That fish tray. Red thread on the edge. Nena’s!', 'At naalala ko na! ’Yang bilao. Pulang sinulid sa gilid. Kay Nena!', 'open'], { me: ['She is my mother.', 'Nanay ko po siya.'] }, ['Oh, dear! She sold me every anniversary milkfish. So it was you all along.', 'Ay, anak! Siya ang binibilhan ko ng bangus tuwing anibersaryo. Ikaw pala ’yan.', 'happy'], { ask: [{ t: ['Come tomorrow. Please.', 'Pumunta po kayo bukas. Sana po.'], r: ['With that face? Now I am curious.', 'Sa mukhang ’yan? Nacurious ako tuloy.', 'happy'] }, { t: ['I will find the biggest milkfish', 'Hahanapin ko po ang pinakamalaking bangus'], r: ['Then I will wear my good dress.', 'E di magsusuot ako ng magandang bestida.', 'happy'] }] }, T8('mem:nena')] }, bye: ['I have something of your mother’s too. I will bring it.', 'May naiwan din sa akin ang nanay mo. Dadalhin ko.'] },
      { id: 'dindo', daing: 1, want: 'tilapia', hello: ['Boss, transport for tomorrow is ready. One tricycle, borrowed. Very shiny.', 'Boss, handa na ang sasakyan bukas. Isang tricycle, hiram. Makintab.'], haggle: ['Driver’s discount?', 'Tawad para sa driver?'], bye: ['I will not say anything to Grandma. My lips are fish.', 'Hindi ako magsasalita kay Lola. Tikom na parang tahong.'] },
      { id: 'bebang', n: 2, want: ['tilapia', 'galunggong'], hello: ['I am cooking for tomorrow. Two {f} for practice.', 'Magluluto ako para bukas. Dalawang {f}, pang-practice.'], bye: ['Noodles too. For long life!', 'May pancit din. Pampahaba ng buhay!'] },
      { id: 'nita', want: 'galunggong', hello: ['My husband can play the guitar. A little. Mostly one song.', 'Marunong mag-gitara ang asawa ko. Konti. Halos isang kanta lang.'], haggle: ['Discount for the band?', 'May tawad ba ang banda?'], bye: ['We will practice tonight. Sorry, neighbors.', 'Magpa-practice kami mamaya. Pasensiya na, mga kapitbahay.'] }],
    hint: ['Tomorrow, you will give Grandma Choleng back her song.', 'Bukas, ibabalik mo kay Lola Choleng ang kanta niya.'],
  },
  { // Day 12
    flies: 0, dawn: [['Here. The biggest milkfish on any boat today. For Choleng, no charge.', 'Heto. Pinakamalaking bangus sa lahat ng bangka. Para kay Choleng, walang bayad.', 'happy']],
    list: [
      { id: 'tonton', suki: 1, want: 'galunggong', tale: { hello: [['Good morning! I drew Grandma’s boat. Is it C-H-O-L-E-N-G?', 'Magandang umaga po! Dinrowing ko po ang bangka ni Lola. C-H-O-L-E-N-G po ba?', 'open'], { ask: [{ t: ['Perfect spelling!', 'Tamang-tama ang spelling!'], r: ['I checked it three times!', 'Tatlong beses ko pong tiningnan!', 'happy'] }, { t: ['She will love it', 'Magugustuhan niya ’yan'], r: ['I made the waves smile too.', 'Pinangiti ko rin po ang alon.', 'happy'] }] }] }, bye: ['I will hide here and wait!', 'Magtatago po ako rito at maghihintay!'] },
      { id: 'bebang', n: 2, want: ['tilapia', 'galunggong'], hello: ['Two {f}, then I close early. For the first time in ten years!', 'Dalawang {f}, tapos magsasara ako nang maaga. Unang beses sa sampung taon!'], haggle: ['Party discount!', 'Tawad para sa party!'], bye: ['The noodles are ready. Where do I put them?', 'Handa na ang pancit. Saan ko ilalagay?'] },
      { id: 'weng', want: 'galunggong', hello: ['I slept eight hours so I will not cry. We will see.', 'Natulog ako ng walong oras para hindi ako maiyak. Tingnan natin.'], bye: ['I am already crying a little.', 'Naiiyak na ako nang konti.'] },
      { id: 'nita', want: ['tilapia', 'galunggong'], n: 2, hello: ['The band is ready! My husband knows one and a half songs now.', 'Handa na ang banda! Isa’t kalahating kanta na ang alam ng asawa ko.'], bye: ['He is hiding again. This time on purpose.', 'Nagtatago ulit siya. Ngayon, sadya na.'] },
      { id: 'lola', suki: 1, clean: 1, want: 'bangus', tale: {
        hello: [['Good morning, my friend. Why is everyone behind the posts?', 'Magandang umaga, suki. Bakit nagtatago ang lahat sa likod ng poste?', 'happy'], { me: ['The biggest milkfish today. Happy anniversary.', 'Ang pinakamalaking bangus po ngayon. Happy anniversary.'] }, T8('heart')],
        work: [{ me: ['Grandma, please hum the start one more time.', 'Lola, pakihuni po ulit ang simula.'] }, T8('hum1'), { me: ['And after that...', 'At pagkatapos po...'] }, T8('hum2'), ['...', '...', 'open'], ['That is it. That is the next line. That is my Andoy.', '’Yan. ’Yan ang kasunod. ’Yan ang Andoy ko.', 'happy'], T8('hearts'), { who: 'ising', in: 1, s: ['He hummed it past my gate every dawn, Choleng. I kept it for you and did not know.', 'Hinuhuni niya ’yan sa tapat ko tuwing madaling-araw, Choleng. Itinago ko pala para sa ’yo.', 'happy'] }, ['There is more to the song. I feel it now. Someone out there still has the rest.', 'May karugtong pa ang kanta. Ramdam ko na. May nakaalala pa ng iba.', 'happy'], T8('mem:song')] }, bye: ['Now, here is what your mother left with me: the key to Stall 8.', 'O, heto ang iniwan sa akin ng nanay mo: ang susi ng Stall 8.'] }],
    hint: ['The key is warm in your pocket.', 'Mainit sa bulsa mo ang susi.'],
  },
];
export const STALL_FREE = {
  joy: [['Good morning! The usual sweet fish, please.', 'Good morning! ’Yung dating matamis na isda.'], ['I am cooking today. Pray for us.', 'Ako ang magluluto ngayon. Ipagdasal mo kami.']],
  dindo: [['Boss! The terminal is hungry again!', 'Boss! Gutom na naman ang terminal!'], ['Clink! The jar says good morning.', 'Kling! Good morning daw, sabi ng garapon.']],
  weng: [['Good morning! The usual mackerel.', 'Good morning po! ’Yung dating galunggong.'], ['I slept well! I feel like a new person.', 'Ang sarap ng tulog ko! Parang bagong tao.']],
  bebang: [['Two {f}, my friend! The pot is waiting.', 'Dalawang {f}, suki! Naghihintay na ang kaldero.'], ['The students are back! Two {f}!', 'Bumalik na ang mga estudyante! Dalawang {f}!']],
  lola: [['Good morning, my friend. I am humming two lines now.', 'Magandang umaga, suki. Dalawang linya na ang hinuhuni ko.', 'happy'], ['Sour soup again. Why change what is good?', 'Sinigang ulit. Bakit papalitan ang masarap?', 'happy']],
  tonton: [['Good morning! One fish, and I have exact change!', 'Magandang umaga po! Isang isda, at eksakto ang bayad ko!'], ['I read the whole signboard!', 'Nabasa ko po ang buong karatula!']],
  boyet: [['Boss, anything broken today? No? Then one fish.', 'Boss, may sira ba ngayon? Wala? E di isang isda.'], ['The sideways fan is now famous.', 'Sikat na ang patagilid na electric fan.']],
  nita: [['We are cooking together today, my husband and I.', 'Sabay kaming magluluto ngayon ng asawa ko.'], ['Shh. This one is a surprise for him.', 'Shh. Surprise ko ’to sa kanya.']],
};
export const DAWN_FREE = [['Good morning, my friend! Fresh as always.', 'Magandang umaga, suki! Sariwa, gaya ng dati.', 'happy'], ['The sea was generous last night.', 'Mapagbigay ang dagat kagabi.', 'happy']];
export const SHUT = [ // the shutter scene, once ₱10,000 is reached and Lola has given the key
  { tell: ['The market office signed the paper this afternoon. Stall 8 is yours to open.', 'Pinirmahan na ng opisina kaninang hapon. Puwede mo nang buksan ang Stall 8.'] },
  { who: 'lola', s: ['Go on, dear. Your mother locked it with that key. You open it with the same one.', 'Sige na, anak. ’Yan din ang susing ginamit ng nanay mo. Ikaw naman ang magbukas.', 'happy'] }, T8('shutter'),
  { who: 'tonton', s: ['There is a sign inside! I will read it! “Aun-tie... Ne-na!”', 'May karatula sa loob! Babasahin ko po! “A-ling... Ne-na!”', 'open'] },
  { who: 'ising', s: ['It waited for you. All this time.', 'Hinintay ka niya. Buong panahon.', 'happy'] },
  { ask: [{ t: ['We are open again, Mother', 'Bukas na po ulit tayo, Nay'] }, { t: ['Thank you, everyone', 'Salamat po sa inyong lahat'] }] }, T8('sing'),
  { who: 'lola', s: ['First we fill the stall. Then we find the rest of the song.', 'Pupunuin muna natin ang puwesto. Tapos hahanapin natin ang karugtong ng kanta.', 'happy'] }];

// ------------------------------------------------------------------ Haggling: who likes what. 2 loves it, 1 likes it, 0 not much
export const LIKES = { dindo: { joke: 2, story: 0, extra: 1 }, weng: { joke: 1, story: 0, extra: 2 }, bebang: { joke: 0, story: 1, extra: 2 }, joy: { joke: 1, story: 2, extra: 0 }, boyet: { joke: 2, story: 1, extra: 0 }, nita: { joke: 1, story: 2, extra: 1 }, gino: { joke: 1, story: 0, extra: 2 }, lola: { joke: 1, story: 2, extra: 0 } };
export const SAYS = {
  joke: [['Why do fish never fight? They all go to the same school!', 'Bakit hindi nag-aaway ang mga isda? Kasi iisa ang school nila!'], ['So fresh, it waved at me this morning.', 'Sobrang sariwa, kumaway pa sa ’kin kanina.'], ['If you ask any lower, the fish will cry. Good thing they are wet already.', 'Pag tumawad ka pa, iiyak ang isda. Buti basa na sila.'], ['This tilapia says it has a crush on you.', 'Crush ka raw ng tilapiang ’to.'], ['You are dear to me. The fish is not dear at all!', 'Ikaw, mahal ko. Ang isda, hindi mahal!'], ['This mackerel goes to the gym. Look at that shape!', 'Naggi-gym ’tong galunggong. Tingnan mo ang hugis!']],
  story: [['On my first day outside the gate, a tree was my only roof.', 'Noong unang araw ko sa labas ng gate, puno lang ang bubong ko.'], ['The sea was pink at dawn. I wish you had seen it.', 'Kulay-rosas ang dagat kaninang madaling-araw. Sana nakita mo.'], ['Patches followed me all morning. I think I work for her now.', 'Buong umaga akong sinundan ni Tagpi. Siya na yata ang amo ko.'], ['My mother taught me to look at the eyes first. Of fish, and of people.', 'Turo ni Nanay, sa mata muna tumingin. Sa isda, at sa tao.'], ['I cooked sour soup last night. So sour, I closed both eyes!', 'Nagsigang ako kagabi. Sa sobrang asim, napapikit ako!']],
  extra: [['I will add some chili for you.', 'Dagdagan ko ng sili.'], ['Here, some free limes.', 'Heto, libreng kalamansi.'], ['I will add two tomatoes.', 'Dagdagan ko ng dalawang kamatis.']],
};
export const REPLY = {
  dindo: { joke: [['HAHAHA! I am stealing that one!', 'HAHAHA! Akin na ’yang joke na ’yan!'], ['Stop! My stomach! Haha!', 'Tama na! Ang tiyan ko! Haha!']], story: [['Nice, nice... is there a funny part?', 'Ganda, ganda... may nakakatawa ba riyan?']], extra: [['Oh, for the grill! Good, good.', 'Uy, pang-ihaw! Ayos!']] },
  weng: { joke: [['Heh. I got it. Wait... now I got it!', 'Heh. Gets ko. Teka... ngayon, gets ko na!']], story: [['Mm-hm... sorry, I closed my eyes for a second.', 'Mm-hm... sorry po, napapikit ako saglit.']], extra: [['For me? You saved me a trip!', 'Para sa ’kin? Hindi na ako dadaan sa iba!']] },
  bebang: { joke: [['Ha. Ha. My pot is waiting, my friend.', 'Ha. Ha. Naghihintay ang kaldero ko, suki.']], story: [['Oh, I love that. Tell me more next time.', 'Ay, gusto ko ’yan. Ituloy mo sa susunod.']], extra: [['Now THAT is business! I like you.', '’YAN ang negosyo! Gusto kita.']] },
  joy: { joke: [['Haha, so corny! But okay.', 'Haha, ang corny! Pero sige.']], story: [['Really? I could listen to you all day.', 'Talaga? Kaya kitang pakinggan buong araw.']], extra: [['Oh, we have a lot of that at home.', 'Ay, marami kami niyan sa bahay.']] },
  boyet: { joke: [['BWAHAHA! Boss! You are dangerous!', 'BWAHAHA! Boss! Delikado ka!']], story: [['That got me, boss. Right here.', 'Tinamaan ako roon, boss. Dito.']], extra: [['What do I do with this, boss? I only know grilling.', 'Ano’ng gagawin ko rito, boss? Ihaw lang ang alam ko.']] },
  nita: { joke: [['Hihi! My husband must not hear that.', 'Hihi! ’Wag mong iparinig sa asawa ko.']], story: [['Oh! And then? And then?!', 'Ay! Tapos? Tapos?!']], extra: [['Good. He never looks under the vegetables.', 'Ayos. Hindi siya tumitingin sa ilalim ng gulay.']] },
  gino: { joke: [['Haha! I will tell that in class.', 'Haha po! Ikukuwento ko ’yan sa klase.']], story: [['Is that in the exam?', 'Kasama po ba ’yan sa exam?']], extra: [['Free food?! You are a hero!', 'Libreng pagkain?! Bayani po kayo!']] },
  lola: { joke: [['Naughty child! Hihi.', 'Pilyong bata! Hihi.']], story: [['Ah, that is worth more than any discount.', 'Ah, higit pa ’yan sa kahit anong tawad.']], extra: [['Keep it, dear. I grow my own.', 'Sa ’yo na ’yan, anak. May tanim ako.']] },
};
export const FULL = [['You know what? No discount. You earned it!', 'Alam mo? ’Wag na ang tawad. Panalo ka!', 'happy'], ['Okay, okay! Full price, and I am happy!', 'Sige na nga! Buong presyo, masaya pa ako!', 'happy']];
export const TEROY = { // asking Mang Teroy for tawad: [button, reply, part taken off]
  open: ['So, what will you say to your regular?', 'O, ano’ng sasabihin mo sa suki mo?', 'happy'],
  list: [{ t: ['Tell him a joke', 'Magbiro'], say: 'joke', r: [['Ha! My hat almost flew off. Fine, less for you.', 'Ha! Muntik lumipad ang sumbrero ko. Sige, bawas na.', 'happy'], .08] }, { t: ['Ask about the sea', 'Magtanong tungkol sa dagat'], ask: ['How was the sea last night?', 'Kumusta po ang dagat kagabi?'], r: [['Nobody asks me that. Wide and quiet, like a good friend. Here, a better price.', 'Walang nagtatanong niyan sa ’kin. Malawak at tahimik, parang mabuting kaibigan. Heto, mas mura.', 'happy'], .12] }, { t: ['Pay the full price', 'Bayaran nang buo'], ask: ['Full price. You kept the good ones for me.', 'Buo po ang bayad. Itinabi n’yo ang magaganda para sa ’kin.'], r: [['Full price? Then take these extra coins of luck back. Haha!', 'Buo? E di heto, sukling pampasuwerte. Haha!', 'happy'], .05] }] };

// ------------------------------------------------------------------ The suki book: a note appears when its test passes
export const WHO = ['ising', 'lola', 'tonton', 'dindo', 'weng', 'bebang', 'luz', 'mama', 'gil', 'mika', 'joy', 'boyet', 'nita', 'gino', 'bong', 'tess', 'ador', 'cora', 'paeng', 'jun'];
export const NOTES = {
  ...NOTES2,
  ising: [[() => 1, ['Shared her shade, her fish and her scale with you.', 'Ibinahagi ang lilim, isda at timbangan niya sa ’yo.']], [m => m.nena, ['Your mother, Nena, once gave her the place under the tree.', 'Si Nanay Nena ang nagbigay sa kanya ng puwesto sa ilalim ng puno.']], [m => m.boat, ['The humming fisherman’s boat was named CHOLENG.', 'CHOLENG ang pangalan ng bangka ng mangingisdang humuhuni.']]],
  lola: [[m => m.soup, ['Saved you a bowl of sour soup. Mika wants to fix the market.', 'Itinabi ka ng sinigang. Gustong ayusin ni Mika ang palengke.']], [m => m.puto, ['Met Andoy here. One fish for one rice cake, every day for a year.', 'Dito nakilala si Andoy. Isang isda, isang puto, araw-araw sa loob ng isang taon.']], [m => m.nena, ['Bought every anniversary milkfish from your mother.', 'Sa nanay mo bumibili ng bangus tuwing anibersaryo.']], [m => m.song, ['You gave her back the next line of Andoy’s song.', 'Ibinalik mo sa kanya ang kasunod na linya ng himig ni Andoy.']]],
  tonton: [[m => m.mission, ['Carried Grandma’s milkfish home with two hands.', 'Inihatid ang bangus ni Lola, dalawang kamay.']], [m => m.count, ['Lost a tooth. Wants to count all the money in the market.', 'Nabungian. Gustong bilangin ang lahat ng pera sa palengke.']]],
  dindo: [[() => 1, ['Tricycle driver with a grill and too many jokes.', 'Tricycle driver na may ihawan at sobrang daming joke.']], [(m, S) => S.ch > 1 && S.cd > 8, ['Saving for his own tricycle. The jar goes clink.', 'Nag-iipon para sa sariling tricycle. Kling, sabi ng garapon.']]],
  weng: [[() => 1, ['Nurse on the night shift. Always a little sleepy.', 'Nurse sa night shift. Laging medyo inaantok.']], [m => m.bday, ['You remembered her birthday. She dreams of working under the sun.', 'Naalala mo ang birthday niya. Pangarap niyang magtrabaho sa araw.']]],
  bebang: [[() => 1, ['Cooks at the small diner. Your extra rice is free.', 'Nagluluto sa karinderya. Libre ang extra rice mo.']], [(m, S) => S.ch > 1 && S.cd > 5, ['Her lunch crowd found a burger place. She is winning them back.', 'Lumipat sa burgeran ang mga suki niya. Binabawi na niya sila.']]],
  joy: [[() => 1, ['Passes by every day. Her mother says your fish is sweet.', 'Araw-araw dumadaan. Matamis daw ang isda mo, sabi ng mama niya.']]], boyet: [[() => 1, ['Mechanic. Fixes everything, a little sideways.', 'Mekaniko. Naaayos ang lahat, medyo patagilid.']]], nita: [[() => 1, ['Hides fish from her husband. He always finds it.', 'Nagtatago ng isda sa asawa. Lagi namang nakikita.']]], gino: [[() => 1, ['Student. One fish, four boys, lots of rice.', 'Estudyante. Isang isda, apat sila, maraming kanin.']]],
};
