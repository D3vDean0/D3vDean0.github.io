// Part 5, the beach. Same format as story.js: [who, English, Taglish, face].
// English lines hold no Tagalog. No line says if the player is a man or a woman.
// The three talks beach, resto2 and resto3 stay in BEAT (data.js); these six scenes play around them.
// Extra fields: no = do not play when one of these is true (the scene waits in the story book instead),
// from = not before this minute of the day, wet = it rains while the scene plays (only for the eyes, sales do not change).
const N = (en, tl) => ({ tell: [en, tl] }), H = (who, i) => ({ hum: i, who });
const A = (who, ...o) => ({ who, ask: o.map(([a, b, c, d]) => ({ t: [a, b], r: [c, d] })) });
export const PART5 = { t: ['The beach', 'Ang dalampasigan'], s: ['The sea wind smells like charcoal, and everyone is hungry.', 'Amoy uling ang hangin sa dagat, at gutom ang lahat.'], g: ['Open the beach, grill your own fish, and let one small grill grow into a restaurant.', 'Buksan ang dalampasigan, mag-ihaw ng sarili mong isda, at palaguin ang isang ihawan hanggang maging restawran.'] };
export const SCENES5 = [
  { id: 'rosa', p: 5, at: 'beach', on: ['sell:grill>=8'], no: ['resto>=2'], who: ['tonton', 'mama'], n: ['Behind the palm tree', 'Sa likod ng niyog'], l: [
    ['tonton', 'I am buying alone today. Please do not look at the palm tree.', 'Ako lang po ang bibili. ’Wag n’yo pong tingnan ang puno ng niyog.', 'open'],
    ['player', 'Why, what is with the palm tree?', 'Bakit, ano’ng meron sa puno?'],
    ['tonton', 'My mama.', 'Si Mama po.', 'shy'],
    ['mama', 'I am not watching! I was only passing by. Three times.', 'Hindi ako nagbabantay! Napadaan lang ako. Tatlong beses.', 'open'],
    A('mama', ['Try the grilled fish', 'Tikman n’yo po ang inihaw', 'It is good. It only needs a little lime. ...Oh, sorry. Kitchen habit.', 'Masarap. Kulang lang sa kalamansi. ...Ay, pasensiya na, nasanay sa kusina.'], ['Please sit down first', 'Maupo po muna kayo', 'Sit? While something is cooking? I do not know how to do that.', 'Maupo? Habang may niluluto? Hindi ako marunong ng ganyan.']),
    ['tonton', 'Mama is the best cook in the whole world. In our whole house, for sure.', 'Si Mama po ang pinakamagaling magluto sa buong mundo. Sa buong bahay po, sigurado.', 'happy'],
    ['player', 'Auntie Rosa, what if you had a bigger kitchen?', 'Aling Rosa, paano kung may mas malaki kayong kusina?'],
    ['mama', '...One with a roof?', '...’Yung may bubong?', 'shy'], '+heart'] },
  { id: 'jun', p: 5, at: 'beach', on: ['resto>=2', 'sell:dish>=15'], who: ['jun', 'mama'], n: ['The slowest tray on the island', 'Ang pinakamabagal na tray sa isla'], l: [
    N('Jun carries one plate, as if it were an egg.', 'Isang plato ang dala ni Jun. Parang itlog ang hawak.'),
    ['jun', 'At my last job, boss, I broke twelve plates. On the first day.', 'Sa dati kong trabaho, boss, labindalawang plato ang nabasag ko. Unang araw pa lang.', 'shy'],
    ['mama', 'And on the second day?', 'At sa ikalawang araw?', 'open'],
    ['jun', 'There was no second day.', 'Wala na pong ikalawang araw.', 'shy'],
    A('jun', ['Take it slow, nobody is in a hurry here', 'Dahan-dahan lang, walang nagmamadali rito', 'That is the best order anyone has ever given me.', '’Yan po ang pinakamagandang utos na narinig ko.'], ['It is only a plate, Jun', 'Plato lang ’yan, Jun', 'I will tell the plate.', 'Sasabihin ko po ’yan sa plato.']),
    N('The plate reaches the table in one piece. Everyone on the beach claps.', 'Dumating ang plato sa mesa. Buo. Pumalakpak ang buong ihawan.'), '+spark'] },
  { id: 'mango', p: 5, at: 'beach', on: ['resto>=2', 'sell:dish>=19'], who: ['dindo'], n: ['The first mango', 'Ang unang mangga'], l: [
    ['dindo', 'Boss! You know my savings jar? Look at it now.', 'Boss! Alam mo ’yung garapon ng ipon ko? Tingnan mo ngayon.', 'happy'],
    ['player', 'It is empty, Uncle Dindo.', 'Walang laman, Kuya Dindo.'],
    ['dindo', 'Because it is all in the cooler now! Mangoes, watermelon, ice. Fruit by the sea, just like I dreamed.', 'Kasi nasa cooler na! Mangga, pakwan, yelo. Prutas sa tabing-dagat, gaya ng pangarap ko.', 'happy'],
    ['dindo', 'May I park beside your grill? It is only one cooler.', 'Puwede ba akong pumarada sa tabi ng ihawan mo? Isang cooler lang.', 'shy'],
    A('dindo', ['Come here in the shade', 'Dito ka sa lilim', 'In the shade! Even the mangoes are blushing.', 'Sa lilim! Pati mangga, kinilig.'], ['Where is my first mango?', 'Nasaan ang unang mangga ko?', 'Here, boss. The first and the sweetest.', 'Heto, boss. Una at pinakamatamis.']), '+heart'] },
  { id: 'roof', p: 5, at: 'beach', on: ['resto>=2', 'sell:dish>=24'], no: ['resto>=3'], wet: 1, who: ['lola', 'gino', 'boyet'], n: ['One roof, everybody', 'Isang bubong, lahat kasya'], l: [
    N('It suddenly rains. There are four tables, and twenty people.', 'Biglang umulan. Apat ang mesa, at dalawampu ang tao.'),
    ['boyet', 'I am holding the post, boss! I do not know if it needs it, but I am holding it!', 'Hawak ko ang poste, boss! Hindi ko alam kung kailangan, pero hawak ko!', 'open'],
    ['gino', 'Let us all move a little. One more can fit. We are used to this in the dorm.', 'Usog po tayo nang konti. Kasya pa po ang isa. Sanay po kami sa dorm.', 'happy'],
    ['lola', 'This is how we did it before. One pot, and whoever got wet ate first.', 'Ganito kami noon. Isang kaldero, at kung sino ang mabasa, siya ang unang kakain.', 'happy'],
    ['player', 'We need a bigger roof.', 'Kailangan natin ng mas malaking bubong.'],
    ['lola', 'Make the roof bigger, child. But do not put the chairs far apart.', 'Lakihan mo ang bubong, anak. Pero ’wag mong paglayuin ang mga upuan.', 'happy'], '+heart'] },
  { id: 'guest', p: 5, at: 'beach', on: ['resto>=3'], from: 1050, who: ['ising', 'jun'], n: ['A table for one guest', 'Isang mesa para sa bisita'], l: [
    N('Auntie Ising arrives in her best dress. She has brought her own spoon.', 'Dumating si Nanay Ising. Suot niya ang pinakamagandang damit niya, at may dala siyang sariling kutsara.'),
    ['ising', 'Where is the sink? I will help first before I eat.', 'Saan ang hugasan? Tutulong muna ako bago kumain.'],
    ['player', 'There is no sink for you tonight. You are the guest.', 'Wala pong hugasan para sa inyo ngayong gabi. Bisita po kayo.'],
    ['ising', 'Me? Am I really the guest?', 'Ako? Ako ba talaga ang bisita?', 'open'],
    ['jun', 'Your table is reserved. Your name is on it.', 'Nakareserba po ang mesa. Nakasulat po ang pangalan n’yo.', 'happy'],
    ['ising', 'I sold fish for forty years. This is the first time anyone has served it to me.', 'Apatnapung taon akong nagtinda ng isda. Ngayon lang may naghain sa akin.', 'shy'],
    A('ising', ['You were the first to give me shade', 'Kayo po ang unang nagbigay sa akin ng lilim', 'It was only shade, child. Look at what you planted in it.', 'Lilim lang ’yon, anak. Tingnan mo kung ano ang itinanim mo roon.'], ['Is it good?', 'Masarap po ba?', 'Salty. ...Not the fish. Me.', 'Maalat. ...Hindi ang isda. Ako.']), '+heart'] },
  { id: 'line3', p: 5, at: 'beach', on: ['resto>=3', 'night>=1', 'seen:guest'], from: 1050, who: ['lola', 'mama', 'ising'], n: ['The song from the kitchen', 'Ang kanta mula sa kusina'], l: [
    N('The evening is quiet. Someone in the kitchen is humming while washing the pots.', 'Tahimik ang gabi. May humuhuni sa kusina habang naghuhugas ng kaldero.'),
    H('mama', 2),
    ['lola', '...Rosa. Where did you learn that?', '...Rosa. Saan mo natutunan ’yan?', 'open'],
    ['mama', 'Here, on this beach. When I was little, a fisherman sang on his way home. When we heard him, we ran. It meant there was fish.', 'Dito po, sa dalampasigan. Noong bata ako, may mangingisdang kumakanta pag pauwi na. Pag narinig namin, takbo na kami. May isda na.'],
    ['lola', 'My Andoy always came home one fish short. He said it fell into the sea.', 'Laging kulang ng isa ang huli ng Andoy ko pag-uwi. Sabi niya, nahulog sa dagat.', 'shy'],
    ['mama', 'That one was ours. Every day.', 'Sa amin po ’yon. Araw-araw.', 'shy'],
    ['ising', 'Oh, Andoy. So that is where it fell.', 'Ay, Andoy. Doon pala nahulog, ha.', 'happy'],
    H('lola', 0), H('ising', 1), H('mama', 2), { chorus: 3 },
    ['lola', 'Three lines now. But the ending, he only sang out at sea.', 'Tatlong linya na. Pero ’yung dulo, kinakanta lang niya sa laot.', 'happy'],
    ['player', 'Then we will ask the boats.', 'E di magtatanong tayo sa mga bangka.'], '+heart', '+spark'] },
];
