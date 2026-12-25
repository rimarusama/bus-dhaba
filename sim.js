// The rules: the halt you play, the drivers who choose where to stop, and the money.
// No drawing or page code in here, so test.js can run it on its own.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sum = a => a.reduce((x, y) => x + y, 0);
const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---- the calendar: day 0 is Friday 25 December 2026, and it never stops. Day 19 is Lohri, Wednesday 13 January 2027.
const LOHRI = 19, NEED = 7, WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dateOf = d => { const t = new Date(Date.UTC(2026, 11, 25 + d)); return { n: t.getUTCDate(), m: t.getUTCMonth(), y: t.getUTCFullYear(), w: t.getUTCDay() }; };
// fog: a white morning. two: two buses come in together. x: how full the buses are. rival: what Bunty adds to his envelope.
const BOOK = [
  { head: 'Two old friends', text: 'Baldev and Ramphal still stop here, because they stopped for Nana ji. Only chai and paratha today: the tandoor has a crack.', x: 0.66 },
  { head: 'The tandoor is lit', text: 'Nana ji fixed the crack with mud and gur. Dal makhani and roti are back on the menu.', x: 0.8 },
  { head: 'You can see ten metres', text: 'Drivers who don’t know this turn by heart will miss it. A lit sign would stop them.', fog: 1 },
  { head: 'Back to work', text: 'Monday’s buses are full of people checking their watches.', kind: 'office' },
  { head: 'Bunty adds lassi', text: 'His envelope went up by ₹25, and drivers get a free lassi with it.', rival: 25 },
  { head: 'Cold wave', text: 'Four degrees at dawn. Everyone will want chai.', cold: 1 },
  { head: 'New Year’s Eve', text: 'Half of Delhi is going to the hills, and every seat is taken.', x: 1.3, kind: 'tourist' },
  { head: 'Happy New Year', text: 'The road is quiet this morning. Even Bunty is asleep.', x: 0.85 },
  { head: 'A yatra bus', text: 'Sixty pilgrims for Katra asked at the toll for a clean dhaba, and the toll man sent them here.', extra: 1 },
  { head: 'Two at once', text: 'They crawled up from Delhi nose to tail in the fog, and they will come in together.', fog: 1, two: 1 },
  { head: 'Someone from the depot', text: 'He will be on one of today’s buses, in plain clothes. What people say today counts three times.', eyes: 3 },
  { head: 'Bunty pays more', text: 'Another ₹25 in his envelope. He has noticed you.', rival: 25 },
  { head: 'No light tonight', text: 'The transformer went at noon. After dark you have the fire, the tandoor and the headlights.', dark: 1 },
  { head: 'A truck has turned over', text: 'The road is down to one lane at Panipat, so buses are coming in pairs.', two: 1 },
  { head: 'The kabaddi team', text: 'They are on their way to a final. Nobody orders one paratha today.', big: 1 },
  { head: 'Second Saturday', text: 'Long weekend, long queues.', x: 1.18 },
  { head: 'White again', text: 'The fog came back in the night, thicker than before.', fog: 1 },
  { head: 'Bunty’s last offer', text: 'He went to the bus stand himself last night with a bag of envelopes. ₹50 more each.', rival: 50 },
  { head: 'One day left', text: 'The depot’s jeep was parked across the road for an hour this morning.' },
  { head: 'Lohri', text: 'The fire is lit tonight, and the depot decides after the last bus.', x: 1.2, lohri: 1 },
];

// After Lohri, and in the other places, days come from here. only: the months it can happen in.
const FEST = { '26/0': { head: 'Republic Day', text: 'Flags on every bonnet, and everyone is going somewhere.', x: 1.25 }, '15/7': { head: 'Independence Day', text: 'Kites, sweets and full buses.', x: 1.25 }, '31/11': { head: 'New Year’s Eve', text: 'Every seat is taken, and half of them are singing.', x: 1.3 } };
const ANY = [
  { head: 'An ordinary day', text: 'Buses, chai, parathas. This is the job.' }, { head: 'An ordinary day', text: 'Nothing on the road but work.' },
  { head: 'Two at once', text: 'Two drivers have been racing each other since morning. They will arrive together.', two: 1 }, { head: 'The wrestlers', text: 'A whole akhada is travelling today. They order double.', big: 1 },
  { head: 'Someone from the depot', text: 'He is on one of today’s buses, in plain clothes. What people say today counts three times.', eyes: 3 }, { head: 'Bunty opens his purse', text: '₹50 more in his envelope, today only.', rival: 50 }, { head: 'School trip season', text: 'Loud buses, short patience, endless parathas.', kind: 'student', x: 1.12 },
];
// The road ahead. cost: to open. dear: how prices there compare with Murthal. base: what drivers there expect in an envelope. busy: how full the buses are.
const PLACES = [
  { name: 'Murthal', hi: 'मुरथल', road: 'NH 44', cost: 0, dear: 1, base: 150, busy: 1, text: 'Mustard fields and fog.', days: [{ head: 'White again', text: 'You can hear the buses before you can see them.', fog: 1, only: [11, 0, 1] }, { head: 'Forty-four degrees', text: 'Nobody wants to leave the shade.', x: 0.88, only: [4, 5] }] },
  { name: 'Solan', hi: 'सोलन', road: 'the Shimla road', cost: 120000, dear: 1.25, base: 200, busy: 1.05, text: 'Pines, bends and passengers who need chai.', to: [['Shimla', 'शिमला'], ['Kufri', 'कुफ़री'], ['Rampur', 'रामपुर'], ['Chail', 'चैल'], ['Narkanda', 'नारकंडा']], kinds: ['hill', 'tourist', 'hill', 'student', 'family', 'night'], days: [{ head: 'Inside a cloud', text: 'The mist came up from the valley and sat down on the road.', fog: 1 }, { head: 'A slide at Dharampur', text: 'One lane is open, so buses come in pairs.', two: 1 }, { head: 'Snow in Kufri', text: 'The whole of Chandigarh wants to see it.', x: 1.25, kind: 'tourist', only: [11, 0, 1] }] },
  { name: 'Jaisalmer', hi: 'जैसलमेर', road: 'the desert highway', cost: 300000, dear: 1.4, base: 250, busy: 1.1, text: 'Dunes, camels and a sky full of stars.', to: [['Jodhpur', 'जोधपुर'], ['Bikaner', 'बीकानेर'], ['Barmer', 'बाड़मेर'], ['Ramdevra', 'रामदेवरा'], ['Longewala', 'लोंगेवाला']], kinds: ['farmer', 'tourist', 'yatra', 'family', 'night', 'tourist'], days: [{ head: 'Sandstorm', text: 'The sky is the colour of dal, and nobody can see your turn.', fog: 1 }, { head: 'The desert fair', text: 'Turbans, camels and moustache champions.', x: 1.25, kind: 'tourist', only: [0, 1] }, { head: 'Padyatra to Ramdevra', text: 'Pilgrims all day. They want dal and roti.', kind: 'yatra' }] },
  { name: 'Khandala', hi: 'खंडाला', road: 'the Mumbai to Pune ghat', cost: 600000, dear: 1.6, base: 300, busy: 1.2, text: 'Green cliffs, waterfalls and weekend crowds.', to: [['Pune', 'पुणे'], ['Mumbai', 'मुंबई'], ['Lonavala', 'लोणावळा'], ['Satara', 'सातारा'], ['Kolhapur', 'कोल्हापूर']], kinds: ['office', 'student', 'tourist', 'family', 'office', 'night'], days: [{ head: 'The ghat is jammed', text: 'Buses crawl up nose to tail and arrive two by two.', two: 1 }, { head: 'Cloud on the ghat', text: 'You can see your own hand, and not much else.', fog: 1, only: [5, 6, 7, 8] }, { head: 'Long weekend', text: 'All of Mumbai is trying to leave Mumbai.', x: 1.3, kind: 'tourist' }] },
  { name: 'Kullu', hi: 'कुल्लू', road: 'the Manali road', cost: 1000000, dear: 1.8, base: 350, busy: 1.25, text: 'Snow, a loud river and honeymooners.', to: [['Manali', 'मनाली'], ['Kasol', 'कसोल'], ['Bhuntar', 'भुंतर'], ['Mandi', 'मंडी'], ['Keylong', 'केलांग']], kinds: ['tourist', 'hill', 'student', 'tourist', 'family', 'night'], days: [{ head: 'It snowed all night', text: 'The road is a white line between white walls.', fog: 1, only: [10, 11, 0, 1, 2] }, { head: 'The tunnel is shut', text: 'They let them through in twos.', two: 1 }, { head: 'Everyone wants chai', text: 'Minus six at breakfast.', cold: 1, only: [10, 11, 0, 1, 2] }] },
  { name: 'Khardung La', hi: 'खारदुंग ला', road: 'the road to Nubra', cost: 1800000, dear: 2.4, base: 450, busy: 1.25, text: 'Prayer flags and thin air. Nobody else serves dal makhani this high.', to: [['Leh', 'लेह'], ['Nubra', 'नुब्रा'], ['Diskit', 'दिस्कित'], ['Turtuk', 'तुरतुक'], ['Panamik', 'पनामिक']], kinds: ['tourist', 'hill', 'tourist', 'student', 'night', 'tourist'], days: [{ head: 'White-out', text: 'The road has gone, and so has the mountain.', fog: 1 }, { head: 'The convoy', text: 'Army trucks first, then buses in pairs.', two: 1 }, { head: 'Everyone wants chai', text: 'Minus eighteen. The spoons are cold.', cold: 1 }] },
];

// ---- the twelve buses that pass every day, and the people who drive them. Everyone here is made up.
// n: groups that want to eat. mix: chai only, paratha and chai, parathas, dal and roti. cash, food, crowd: what the driver cares about. ac: won't stop without a clean toilet.
const MIX = { hill: [3, 4, 2, 3], office: [3, 6, 2, 1], family: [2, 4, 2, 5], yatra: [2, 2, 1, 7], farmer: [4, 3, 1, 4], student: [2, 5, 4, 2], tourist: [2, 4, 3, 4], night: [5, 3, 1, 3] };
const BUSES = [
  { at: 7.67, to: 'Shimla', hi: 'शिमला', who: 'Baldev Singh', short: 'Baldev', kind: 'hill', n: 12, L: 74, cash: 0.4, food: 1.2, crowd: 0.8, low: 52, eats: { paratha: 2, chai: 1 }, wants: 'Nana ji’s oldest friend. He will never stop anywhere else.' },
  { at: 8.83, to: 'Chandigarh', hi: 'चंडीगढ़', who: 'Yadav ji', short: 'Yadav ji', kind: 'office', n: 12, L: 47, cash: 1.8, food: 0.7, crowd: 0.7, eats: { paratha: 1, chai: 1 }, wants: 'Counts the envelope twice.' },
  { at: 10.25, to: 'Patiala', hi: 'पटियाला', who: 'Rekha Devi', short: 'Rekha ji', kind: 'family', n: 12, L: 43, cash: 0.7, food: 1, crowd: 1.4, eats: { paratha: 1, chai: 1 }, wants: 'Won’t have her passengers go hungry.' },
  { at: 11.5, to: 'Amritsar', hi: 'अमृतसर', who: 'Satnam Singh', short: 'Satnam', kind: 'family', n: 12, L: 45, cash: 0.7, food: 1.8, crowd: 0.7, eats: { dal: 1, roti: 3 }, wants: 'Drives for the makhan.' },
  { at: 13, to: 'Katra', hi: 'कटरा', who: 'Sharma ji', short: 'Sharma ji', kind: 'yatra', n: 13, L: 38, cash: 0.5, food: 0.8, crowd: 1.7, eats: { dal: 1, roti: 2 }, wants: 'Hears every complaint his passengers make.' },
  { at: 14.33, to: 'Yamunanagar', hi: 'यमुनानगर', who: 'Iqbal', short: 'Iqbal', kind: 'farmer', n: 11, L: 41, cash: 1.1, food: 1.1, crowd: 0.9, eats: { paratha: 1, chai: 1 }, wants: 'A fair envelope and a hot meal.' },
  { at: 16, to: 'Ludhiana', hi: 'लुधियाना', who: 'Gurpreet', short: 'Gurpreet', kind: 'student', n: 12, L: 35, cash: 1.2, food: 1.5, crowd: 0.6, eats: { paratha: 3 }, wants: 'Loud music, always hungry.' },
  { at: 18.17, to: 'Karnal', hi: 'करनाल', who: 'Ramphal Malik', short: 'Ramphal', kind: 'farmer', n: 11, L: 62, cash: 0.9, food: 1.1, crowd: 0.9, eats: { chai: 2 }, wants: 'Stops where the chai is strong.' },
  { at: 19.5, to: 'Manali', hi: 'मनाली', who: 'Thakur Sahab', short: 'Thakur Sahab', kind: 'tourist', n: 13, L: 37, cash: 0.9, food: 0.8, crowd: 1.4, ac: 1, eats: { dal: 1, roti: 2 }, wants: 'His passengers ask about the toilet first.' },
  { at: 20.67, to: 'Jammu', hi: 'जम्मू', who: 'Mushtaq bhai', short: 'Mushtaq bhai', kind: 'night', n: 11, L: 30, cash: 1, food: 1.4, crowd: 0.8, eats: { dal: 1, roti: 2, chai: 1 }, wants: 'Eleven more hours to drive. Feed him well.' },
  { at: 21.83, to: 'Dharamshala', hi: 'धर्मशाला', who: 'Negi ji', short: 'Negi ji', kind: 'tourist', n: 12, L: 33, cash: 0.7, food: 1, crowd: 1.5, ac: 1, eats: { chai: 2 }, wants: 'Quiet man. Notices everything.' },
  { at: 23.17, to: 'Amritsar', hi: 'अमृतसर', who: 'Lucky', short: 'Lucky', kind: 'night', n: 11, L: 26, cash: 1.8, food: 0.9, crowd: 0.7, ac: 1, eats: { paratha: 2 }, wants: 'Goes where the money is.' },
  { at: 15, to: 'Katra', hi: 'कटरा', who: 'A new driver', short: 'A new driver', kind: 'yatra', n: 13, once: 1, eats: { dal: 1, roti: 2 } },
];

// The other places have twelve buses of their own, with drivers drawn from this list.
const NAMES = ['Harbhajan', 'Suresh', 'Ismail bhai', 'Kishan', 'Sunita ji', 'Dilbag', 'Gopal', 'Balwant', 'Javed', 'Mohan', 'Anthony', 'Tsering', 'Prakash', 'Hukam Singh', 'Farida ji', 'Vithal', 'Bhanwar', 'Norbu', 'Shankar', 'Raghu', 'Deepak', 'Mahesh', 'Karim', 'Jagdish', 'Om Prakash', 'Santosh', 'Pema ji', 'Ganpat', 'Rafiq', 'Dhan Singh'];
const LINES = { cash: ['Counts the envelope twice.', 'Goes where the money is.'], food: ['Never misses a meal.', 'Drives for the makhan.'], crowd: ['Hears every complaint his passengers make.', 'Notices who went hungry.'] };
const ROSTER = PLACES.map((q, p) => !p ? BUSES : BUSES.map((b, i) => {
  const r = rng(p * 977 + i * 31), [to, hi] = q.to[i % q.to.length]; if (b.once) return { ...b, to, hi, kind: q.kinds[0] }; const who = NAMES[(p * 11 + i * 7) % NAMES.length], t = { cash: 0.5 + r() * 1.3, food: 0.6 + r() * 1.1, crowd: 0.6 + r() * 1.1 }, top = Object.keys(t).sort((x, y) => t[y] - t[x])[0], line = LINES[top][Math.floor(r() * 2)];
  return { ...b, to, hi, who, short: who, kind: q.kinds[i % q.kinds.length], ...t, L: 68 - (i * 5 % 12) * 3.6, wants: / ji$/.test(who) ? line.replace('his', 'her') : line };
}));

// ---- what things cost. Published prices for December 2026, except the lines marked as guesses.
const KG = { atta: 38.19, urad: 127.52, potato: 22.67, onion: 44.33, sugar: 60.68, tea: 275.99 }, MILK = 76, GAS = 2840 / 19;
const COST = { // one glass, one paratha, one roti, one plate of dal
  chai: 0.07 * MILK + 0.0025 * KG.tea + 0.008 * KG.sugar + 0.006 * GAS + 0.4,
  paratha: 0.09 * KG.atta + 0.11 * KG.potato + 0.015 * KG.onion + 0.018 * GAS + 15, // 15 is butter, curd and pickle, a guess
  roti: 0.035 * KG.atta + 2, // coal and a little butter, a guess
  dal: 0.045 * KG.urad + 0.06 * MILK + 0.02 * GAS + 14, // butter, tomato and onion, a guess
};
const FAIR = { chai: 20, paratha: 90, dal: 140 }, ROTI = 12, STEP = { chai: 5, paratha: 10, dal: 10 };
const WAGE = 585, CLERK = 645, LAND = 600; // Haryana's minimum wage for unskilled and semi-skilled work; LAND is lease, light and water, a guess

const UPS = { // from: the day it appears. cost: once. each: every day.
  fire: { name: 'Angeethi', from: 1, cost: 1500, each: 120, text: 'A fire in the yard. People wait longer when their hands are warm.' },
  cots: { name: 'One more charpai', from: 1, cost: 2500, max: 4, text: 'Room for one more group at a time.' },
  sign: { name: 'Lit sign', from: 2, cost: 6000, each: 0, text: 'Drivers find you in the fog, and new ones notice you.' },
  tawa: { name: 'Big tawa and pan', from: 3, cost: 4500, each: 0, text: '6 parathas and 12 chais at a time, up from 4 and 8.' },
  sonu: { name: 'Sonu', from: 3, cost: 0, each: WAGE, text: 'A second waiter.' },
  toilet: { name: 'Clean toilets', from: 4, cost: 18000, each: 300, text: 'The three AC buses won’t stop without them.' },
  munshi: { name: 'Munshi ji', from: 7, cost: 0, each: CLERK, text: 'Goes round taking the money, and nobody gets past him at the horn.' },
};
// Growing from a bus in a field into a restaurant. seats: groups the hall can feed at once while a bus is in. cars: families who stop on an ordinary day.
// rich: what they spend, against the yard. staff: extra hands. run: power and upkeep a day. board: only once the depot backs you. All of it is a guess.
const GROW = [
  { name: 'Bus dhaba', cost: 0, seats: 0, cars: 0, rich: 1, staff: 0, run: 0 },
  { name: 'Pakka yard', cost: 4000, seats: 0, cars: 5, rich: 1, staff: 0, run: 60, text: 'Bricks underfoot and proper tables. Families in cars start to pull in.' },
  { name: 'Family hall', cost: 18000, seats: 2, cars: 13, rich: 1.05, staff: 1, run: 300, text: 'A big room behind the bus, with fans and a cook of its own. When your tables are full, passengers eat inside.' },
  { name: 'AC restaurant', cost: 120000, seats: 4, cars: 26, rich: 1.2, staff: 4, run: 1500, text: 'Glass doors, cold air and paneer on the menu. Families spend more here.' },
  { name: 'Upstairs hall', cost: 500000, seats: 6, cars: 45, rich: 1.3, staff: 8, run: 3000, board: 1, text: 'A whole second floor, for weddings, birthdays and very large families.' },
  { name: 'Rooftop', cost: 2000000, seats: 9, cars: 75, rich: 1.45, staff: 14, run: 5500, board: 1, text: 'Tables under the stars, swings, and a water tank shaped like Nana ji’s bus. People will drive here just to see it.' },
];
const grown = S => GROW[S.grow || 0], growCost = S => { const g = GROW[(S.grow || 0) + 1]; if (!g) return 0; const c = g.cost * at(S).dear ** 1.5, n = c < 1e5 ? 1000 : 1e4; return Math.round(c / n) * n; }; // 0 once there is nothing left to build
const growOpen = S => !!growCost(S) && (!GROW[(S.grow || 0) + 1].board || !!S.board);
const FAMILY = { paratha: 2, dal: 1, roti: 4, chai: 3 }; // what one carful orders
const span = (S, k) => [0.5, 2.2].map(x => Math.round(fair(S, k) * x / STEP[k]) * STEP[k]); // how far you can move a price
const at = S => PLACES[S.p], bus = (S, i) => ROSTER[S.p][i], fair = (S, k) => Math.round(FAIR[k] * at(S).dear / STEP[k]) * STEP[k], roti = S => Math.round(ROTI * at(S).dear), costOf = (S, k) => COST[k] * (1 + 0.3 * (at(S).dear - 1)); // everything costs more to carry uphill
const upCost = (S, k) => Math.round((UPS[k].cost + (k === 'cots' ? (S.up.cots || 0) * 500 : 0)) * at(S).dear / 100) * 100, upFull = (S, k) => (S.up[k] || 0) >= (UPS[k].max || 1), upOpen = (S, k) => S.p > 0 || S.d >= UPS[k].from;

// One dhaba. L: how far each driver leans to you, 0 to 100. From 50 he stops here. env: what is in his envelope. pot: plates of dal cooked overnight. board: 1 once the depot has made you its official halt.
const newPlace = (p, d) => ({ p, d, born: d, env: PLACES[p].base, rival: PLACES[p].base, rate: { chai: fair({ p }, 'chai'), paratha: fair({ p }, 'paratha'), dal: fair({ p }, 'dal') }, pot: 0, own: 0, up: p ? { cots: 2, sign: 1, toilet: 1 } : {}, L: ROSTER[p].slice(0, 12).map(b => b.L), naam: p ? 3.8 : 3.4, grow: p ? 1 : 0, heat: 0, board: 0, day: null });
// The whole business. at: your dhabas. here: the one you cook at.
const newGame = () => ({ v: 1, d: 0, cash: 12000, owe: 0, here: 0, at: [newPlace(0, 0)], log: [], did: {} });
const did = {}; // what the player has done once, for the hints
const spells = {};
function bookOf(S) { // what is special about today, here
  if (!S.p && S.d <= LOHRI) return BOOK[S.d]; const key = S.p + '/' + S.d; if (spells[key]) return spells[key];
  const t = dateOf(S.d), r = rng(S.p * 7919 + S.d * 104729), own = at(S).days.filter(b => !b.only || b.only.includes(t.m)), u = r(), list = u < 0.42 && own.length ? own : ANY, B = list[Math.floor(r() * list.length)];
  return spells[key] = FEST[t.n + '/' + t.m] || (t.w === 0 && !B.x ? { ...B, x: 1.12 } : B);
}
const over = S => 0.25 * (S.rate.chai / fair(S, 'chai') - 1) + 0.4 * (S.rate.paratha / fair(S, 'paratha') - 1) + 0.35 * (S.rate.dal / fair(S, 'dal') - 1); // 0.2 means 20% dearer than people expect
const will = S => clamp(1 - 0.5 * over(S), 0.5, 1.15); // they can't walk to another dhaba, but some have a tiffin
const full = S => (bookOf(S).x ?? 1) * at(S).busy * (1 + 0.02 * clamp(S.d - S.born - 2, S.p ? 8 : 0, 17)) * (0.72 + 0.08 * S.naam); // the buses fill up as the weeks go on, and a good name brings more people off them
const yours = S => S.L.filter((l, i) => l >= 50 && (!bus(S, i).ac || S.up.toilet)).length;
const tablesOf = S => 3 + (S.up.cots || 0);

// Who stops today, in order. You play up to three halts, the ones with most to lose, and Bhola runs the rest. However badly it goes there is always a bus to cook for: when fewer than two stop, a lost one turns up.
function haltsOf(S) {
  const B = bookOf(S), stops = [], lost = [];
  S.L.forEach((l, i) => { const b = bus(S, i); if (l < 50 || b.ac && !S.up.toilet) return; (B.fog && b.at < 11 && !S.up.sign && l < 70 ? lost : stops).push(i); });
  if (B.extra || stops.length < 2) stops.push(12); stops.sort((a, b) => bus(S, a).at - bus(S, b).at);
  const list = stops.map(i => ({ at: bus(S, i).at, buses: [i] }));
  if (B.two && list.length > 1) { let k = 0; if (!B.fog) for (let i = 1; i < list.length - 1; i++) if (list[i + 1].at - list[i].at < list[k + 1].at - list[k].at) k = i; list.splice(k, 2, { at: list[k + 1].at, buses: [...list[k].buses, ...list[k + 1].buses] }); }
  const worry = h => h.buses.length > 1 || bus(S, h.buses[0]).once ? -1 : S.L[h.buses[0]];
  [...list].sort((a, b) => worry(a) - worry(b)).slice(0, 3).forEach(h => { h.play = 1; });
  return { list, lost };
}

// ---- one halt. 48 seconds stand for the 20 minutes a bus waits, and LEAD is the warning before it comes in.
const LEAD = 9, HALT = 48, RUN = 5, EXTRA = 4, MIN = 20 / HALT, SPEED = 4.4;
const OVEN = 8, ROTI_T = [3, 8], TAWA_T = [[2.2, 6], [2, 6]], CHAI_T = [4, 6.4]; // when each is ready, and when it is ruined
const PASS = [0, -0.95], TABLES = [[1.3, -2.7], [-2.1, -5], [0.1, -5.3], [2.3, -5], [0, -8.2], [-2.75, -8], [2.75, -8]], SEATS = [[-1.2, -2.7], [-3.1, -2.7]]; // charpais, then the drivers' own two
const EAT = [7, 11, 11, 14];
const say = (G, k, o) => G.ev.push({ k, ...o });

function order(S, mix, r, late) {
  const q = r(), s = q < 0.22 ? 1 : q < 0.66 ? 2 : 3, B = bookOf(S), w = mix.map((v, i) => i === 3 && (!S.d || late) ? 0 : i === 0 && B.cold ? v * 2 : v), x2 = B.big ? 2 : 1;
  let u = r() * sum(w), k = 0; while (k < 3 && (u -= w[k]) > 0) k++;
  return { s, kind: k, want: [{ chai: s }, { paratha: s * x2, chai: s }, { paratha: s * x2 + (r() < 0.4 ? 1 : 0) }, { dal: Math.ceil(s / 2) * x2, roti: 2 * s * x2 }][k] };
}
const priceOf = (S, want) => sum(Object.keys(want).map(k => want[k] * (k === 'roti' ? roti(S) : S.rate[k])));
const left = c => Object.fromEntries(Object.entries(c.want).map(([k, n]) => [k, n - (c.got[k] || 0) - (c.sent[k] || 0)]).filter(([, n]) => n > 0));

function openHalt(S, h, seed) {
  const r = rng(seed), B = bookOf(S), due = [], drivers = [], fresh = { got: {}, sent: {}, p: 1, w: 0 };
  h.buses.forEach((b, j) => {
    const c = bus(S, b), n = Math.max(3, Math.round(c.n * full(S) * will(S) * (0.94 + r() * 0.12) * (h.buses.length > 1 ? 0.7 : 1))), mix = MIX[B.kind && !c.once ? B.kind : c.kind];
    for (let i = 0; i < n; i++) { const u = (i + r() * 0.8) / n, t = j * 5 + (u < 0.5 ? u * 12 : 6 + (u - 0.5) * 42); due.push({ t, bus: j, ...order(S, mix, r, t > 24), ...fresh, got: {}, sent: {}, st: 'stand', joy: 0 }); }
    drivers.push({ id: -1 - j, b, driver: 1, seat: j, st: 'due', tm: j * 5 + 1.8, want: S.d ? { ...c.eats } : { paratha: 1, chai: 1 }, ...fresh, got: {}, sent: {}, more: 0 });
  });
  due.sort((a, b) => a.t - b.t);
  const big = S.up.tawa ? [6, 12] : [4, 8];
  return { S, h, r, due, all: [...due], drivers, t: -LEAD, end: HALT, id: 0, came: due.length, table: Array(tablesOf(S)).fill(null), stand: [], away: [], hall: [], room: grown(S).seats, jobs: [], ev: [], batch: big,
    waiters: Array.from({ length: S.up.sonu ? 2 : 1 }, (_, i) => ({ i, job: null, leg: 0, t: 0, all: 0 })),
    oven: Array(OVEN).fill(null), tawa: null, chai: null, pass: { chai: 0, paratha: 0, roti: 0 }, dal: S.day.dal,
    cash: 0, tips: 0, made: 0, free: 0, fled: 0, nfled: 0, served: 0, lost: 0, burnt: 0, sold: { chai: 0, paratha: 0, roti: 0, dal: 0 } };
}

// ---- the kitchen. Each action is one tap.
function tandoor(G, only) { // tap with rotis ready: hook them all out. Otherwise slap one on. only: 'slap' while a finger is held down
  if (G.over || !G.S.d) return false;
  const done = G.oven.filter(a => a !== null && a >= ROTI_T[0]);
  if (done.length && only !== 'slap') {
    const good = done.filter(a => a < ROTI_T[1]).length; G.oven = G.oven.map(a => a !== null && a >= ROTI_T[0] ? null : a); G.pass.roti += good; G.burnt += done.length - good; did.pull = 1;
    say(G, 'pull', { good, bad: done.length - good }); return true;
  }
  const i = G.oven.indexOf(null); if (i < 0) return false;
  G.oven[i] = 0; G.made += costOf(G.S, 'roti'); did.slap = 1; say(G, 'slap', { i }); return true;
}
function tawa(G) { // lay, flip, take off
  if (G.over) return false;
  const w = G.tawa; if (!w) { G.tawa = { n: G.batch[0], side: 0, t: 0 }; G.made += costOf(G.S, 'paratha') * G.batch[0]; did.tawa = 1; say(G, 'lay'); return true; }
  const [ready, ruin] = TAWA_T[w.side]; if (w.t < ready) return false;
  if (w.t >= ruin) { G.burnt += w.n; G.tawa = null; say(G, 'char'); return true; }
  if (!w.side) { w.side = 1; w.t = 0; did.flip = 1; say(G, 'flip'); return true; }
  G.pass.paratha += w.n; G.tawa = null; did.take = 1; say(G, 'plate', { n: w.n }); return true;
}
function chai(G) { // put the pan on, then catch it as it rises
  if (G.over) return false;
  const c = G.chai; if (!c) { G.chai = { n: G.batch[1], t: 0 }; G.made += costOf(G.S, 'chai') * G.batch[1]; did.chai = 1; say(G, 'brew'); return true; }
  if (c.t < CHAI_T[0]) return false;
  const n = Math.floor(c.n); G.pass.chai += n; G.chai = null; did.pour = 1; say(G, 'pour', { n, spilt: c.t > CHAI_T[1] }); return true;
}

// ---- the yard
function serve(G, c) { // send whatever is ready to this charpai
  if (!c || G.over || c.st !== 'wait' && c.st !== 'more') return false;
  const need = left(c), give = {}; if (!Object.keys(need).length) return false;
  for (const k in need) { const n = Math.min(k === 'dal' ? G.dal : G.pass[k], need[k]); if (n > 0) give[k] = n; }
  if (!Object.keys(give).length) { say(G, 'none', { c, need }); return false; }
  for (const k in give) { if (k === 'dal') G.dal -= give[k]; else G.pass[k] -= give[k]; c.sent[k] = (c.sent[k] || 0) + give[k]; }
  G.jobs.push({ c, give }); did.serve = 1; say(G, 'send', { c }); return true;
}
function collect(G, c) {
  if (!c || !c.owes || c.st !== 'pay' && c.st !== 'run') return false;
  G.cash += c.owes + (c.tip || 0); G.tips += c.tip || 0; G.served++; for (const k in c.want) G.sold[k] += c.want[k]; did.pay = 1;
  say(G, 'paid', { c, n: c.owes + (c.tip || 0), tip: c.tip, ran: c.st === 'run' }); c.owes = 0;
  if (c.st === 'pay') goBack(G, c); return true;
}
const tap = (G, c) => c && (c.owes && c.st !== 'eat' ? collect(G, c) : serve(G, c));
function goBack(G, c) { c.st = 'gone'; G.table[c.table] = null; say(G, 'leave', { c }); }
const walk = c => { const [x, z] = c.driver ? SEATS[c.seat] : TABLES[c.table]; return Math.hypot(x - PASS[0], z + 0.55 - PASS[1]) / SPEED; };

function reach(G, { c, give }) { // the waiter puts the food down
  for (const k in give) { c.sent[k] -= give[k]; c.got[k] = (c.got[k] || 0) + give[k]; }
  say(G, 'down', { c, give }); if (c.st !== 'wait' && c.st !== 'more') return; // he was too late, and they have gone
  c.p = Math.min(1, c.p + 0.25); if (Object.keys(c.want).some(k => (c.got[k] || 0) < c.want[k])) return;
  if (c.driver) {
    G.free += sum(Object.keys(c.want).map(k => c.want[k] * costOf(G.S, k)));
    if (c.st === 'more') { c.more++; G.end += EXTRA; did.more = 1; say(G, 'longer', { c }); }
    c.st = 'eat'; c.tm = c.more ? 4 : 8; if (!c.more) { c.mood = clamp(1.3 - c.w / 11, -0.5, 1); say(G, 'fed', { c }); }
  } else {
    c.st = 'eat'; c.tm = EAT[c.kind]; c.owes = priceOf(G.S, c.want); c.joy = clamp(0.52 + 0.5 * c.p - (over(G.S) > 0 ? 0.75 : 0.3) * over(G.S), 0, 1);
    if (c.p > 0.8) c.tip = 10 * c.s; say(G, 'eat', { c });
  }
}

function step(G, dt) {
  if (G.over) return;
  const { S } = G, was = G.t; G.t += dt; const live = G.t < G.end, soft = S.up.fire ? 1.3 : 1;
  if (was < 0 && G.t >= 0) say(G, 'open');
  // the stove
  G.oven.forEach((a, i) => { if (a !== null) { G.oven[i] = a + dt; if (a < ROTI_T[0] && a + dt >= ROTI_T[0]) say(G, 'puff', { i }); } });
  if (G.tawa) G.tawa.t += dt;
  if (G.chai) { const c = G.chai, a = c.t; c.t += dt; if (a < CHAI_T[0] && c.t >= CHAI_T[0]) say(G, 'rise'); if (c.t > CHAI_T[1]) { if (a <= CHAI_T[1]) say(G, 'spill'); c.n = Math.max(2, c.n - dt * 1.6); } }
  // people get off and look for a charpai
  while (live && G.due[0]?.t <= G.t) { const c = G.due.shift(); c.id = ++G.id; G.stand.push(c); say(G, 'come', { c }); }
  if (live) for (const c of [...G.stand]) {
    const i = G.table.indexOf(null); if (i >= 0) { G.stand.splice(G.stand.indexOf(c), 1); G.table[i] = c; c.table = i; c.st = 'walk'; c.tm = 2; say(G, 'sit', { c }); }
    else if (G.hall.length < G.room && c.p < 0.9 && G.t < G.end - 12) { G.stand.splice(G.stand.indexOf(c), 1); c.st = 'hall'; c.tm = 7 + EAT[c.kind] * 0.7; G.hall.push(c); say(G, 'inside', { c }); }
    else if ((c.p -= dt / 34 / soft) <= 0) { G.stand.splice(G.stand.indexOf(c), 1); G.lost++; c.st = 'gone'; say(G, 'angry', { c }); }
  }
  for (const c of [...G.table, ...G.drivers]) {
    if (!c) continue;
    if (c.st === 'due') { if ((c.tm -= G.t > 0 ? dt : 0) <= 0) { c.st = 'walk'; c.tm = 1.6; say(G, 'driver', { c }); } }
    else if (c.st === 'walk') { if ((c.tm -= dt) <= 0) { c.st = 'wait'; say(G, 'order', { c }); } }
    else if (c.st === 'wait') { c.w += dt; if (!live) continue; if (c.driver) c.p = Math.max(0, c.p - dt / 26); else if ((c.p -= dt / 28 / soft) <= 0) { G.lost++; say(G, 'angry', { c }); goBack(G, c); } }
    else if (c.st === 'eat') { if ((c.tm -= dt) <= 0) { if (c.driver) { c.st = c.more < 2 && live ? 'more' : 'done'; c.want = { chai: 1 }; c.got = {}; c.sent = {}; say(G, c.st === 'more' ? 'more' : 'full', { c }); } else { c.st = 'pay'; say(G, 'bill', { c }); } } }
  }
  for (const c of [...G.hall]) if ((c.tm -= dt) <= 0 || !live) { // the hall has its own cook and its own till, so nobody gets away without paying
    G.hall.splice(G.hall.indexOf(c), 1); const n = Math.round(priceOf(S, c.want) * grown(S).rich); c.st = 'gone'; c.joy = clamp(0.85 - 0.6 * over(S), 0, 1); G.cash += n; G.served++; G.inside = (G.inside || 0) + 1; for (const k in c.want) { G.sold[k] += c.want[k]; G.made += c.want[k] * costOf(S, k); } say(G, 'out', { c, n });
  }
  if (S.up.munshi && live) { // one charpai at a time, the longest wait first
    if (G.clerk?.c.st !== 'pay') G.clerk = null; const c = G.clerk ? 0 : G.table.filter(c => c?.st === 'pay').sort((a, b) => a.id - b.id)[0]; if (c) { G.clerk = { c, tm: 3.2 }; say(G, 'clerk', { c }); }
    if (G.clerk && (G.clerk.tm -= dt) <= 0) collect(G, G.clerk.c);
  }
  for (const w of G.waiters) {
    if (!w.job) { if (!G.jobs.length) continue; w.job = G.jobs.shift(); w.leg = w.t = 0; w.all = walk(w.job.c) + 0.12; say(G, 'go', { w }); }
    if ((w.t += dt) >= w.all) { if (!w.leg) { reach(G, w.job); w.leg = 1; w.t = 0; w.all = walk(w.job.c); } else w.job = null; }
  }
  // the horn
  if (was < G.end - 8 && G.t >= G.end - 8) say(G, 'soon');
  if (was < G.end && !live) {
    say(G, 'horn'); G.lost += G.stand.length + G.due.length; G.stand.forEach(c => { c.st = 'gone'; say(G, 'leave', { c }); }); G.stand = []; G.due = [];
    G.table.forEach((c, i) => { if (!c) return; G.table[i] = null; if (c.owes) { if (c.st === 'eat') c.joy = Math.max(0, c.joy - 0.25); } else { G.lost++; c.joy = 0; } c.st = 'run'; c.tm = 2.4 + G.r() * 2.2; G.away.push(c); say(G, 'run', { c }); if (S.up.munshi) collect(G, c); });
    G.drivers.forEach(c => { if (c.st !== 'due') { c.late = c.st === 'wait'; c.st = 'done'; say(G, 'leave', { c }); } });
  }
  for (const c of [...G.away]) if ((c.tm -= dt) <= 0) { G.away.splice(G.away.indexOf(c), 1); c.st = 'gone'; if (c.owes) { G.fled += c.owes; G.nfled++; say(G, 'fled', { c }); } }
  if (G.t >= G.end + RUN) { G.over = 1; say(G, 'over'); }
}

// ---- someone else's hands: Bhola when you let him run a halt, and the players in test.js. lag: seconds between one job and the next.
function hands(G, lag, dt) {
  if ((G.busy = (G.busy ?? 0.5) - dt) > 0) return; G.busy = lag; const { pass, S } = G, all = G.table.filter(Boolean), seated = [...G.drivers.filter(c => c.st === 'wait'), ...all.filter(c => c.st === 'wait')];
  const owed = [...G.away, ...all].find(c => c.owes && (c.st === 'run' || c.st === 'pay')); if (owed && !S.up.munshi) return collect(G, owed);
  if (G.chai && G.chai.t >= CHAI_T[0]) return chai(G); if (G.tawa && G.tawa.t >= TAWA_T[G.tawa.side][0]) return tawa(G);
  if (G.oven.filter(a => a >= ROTI_T[0]).length > 3 || Math.max(...G.oven.map(a => a ?? 0)) > ROTI_T[1] - 2.5) return tandoor(G);
  const fits = c => { const n = left(c); return Object.keys(n).length && Object.keys(n).every(k => (k === 'dal' ? G.dal : pass[k]) >= n[k]); };
  const ready = seated.filter(fits).sort((a, b) => (b.driver || 0) - (a.driver || 0) || a.p - b.p)[0]; if (ready) return serve(G, ready);
  const more = G.drivers.find(c => c.st === 'more'); if (more && pass.chai > 2 && G.t > HALT * 0.45 && serve(G, more)) return;
  const need = { chai: 0, paratha: 0, roti: 0 }; for (const c of [...seated, ...G.stand]) for (const [k, n] of Object.entries(left(c))) if (k !== 'dal') need[k] += n; const late = G.t > G.end - 12;
  if (!G.chai && pass.chai < need.chai + (late ? 0 : 3)) return chai(G); if (!G.tawa && pass.paratha < need.paratha + (late ? 0 : 2)) return tawa(G);
  const inside = G.oven.filter(a => a !== null).length; if (S.d && inside < OVEN && pass.roti + inside < need.roti + (late ? 0 : 4)) { const n = Math.min(OVEN - inside, need.roti + 4 - pass.roti - inside); for (let i = 0; i < n; i++) tandoor(G, 'slap'); G.busy = lag * 0.5 + 0.13 * n; return; }
  if (G.oven.some(a => a >= ROTI_T[0]) && pass.roti < need.roti) return tandoor(G);
  const some = seated.filter(c => c.p < 0.6 && Object.keys(left(c)).some(k => (k === 'dal' ? G.dal : pass[k]) > 0)).sort((a, b) => a.p - b.p)[0]; if (some) return serve(G, some);
  G.busy = 0.12;
}
function runHalt(S, h, seed, lag, dt = 0.05) { const G = openHalt(S, h, seed); while (!G.over) { hands(G, lag, dt); step(G, dt); G.ev.length = 0; } return G; }

// ---- after the bus has left
const openDay = S => { const { lost } = haltsOf(S); S.day = { lost, dal: S.d ? S.pot : 0, take: 0, tips: 0, made: 0, free: 0, fled: 0, sold: { chai: 0, paratha: 0, roti: 0, dal: 0 }, came: 0, served: 0, halts: [] }; };
const nudge = (S, i, by) => { const b = bus(S, i); S.L[i] = clamp(S.L[i] + by, b.low || 0, b.ac && !S.up.toilet ? 45 : 96); }; // move one driver's mind
function settle(S, G) {
  const D = S.day, eyes = bookOf(S).eyes || 1; D.dal = G.dal; D.take += G.cash - G.tips; D.tips += G.tips; D.made += G.made; D.free += G.free; D.fled += G.fled; D.came += G.came; D.served += G.served; for (const k in G.sold) D.sold[k] += G.sold[k];
  const all = G.drivers.map(d => { // what each driver makes of it
    const mine = G.all.filter(c => c.bus === d.seat), mood = d.mood ?? -1.3, crowd = sum(mine.map(c => c.joy)) / mine.length, C = clamp((crowd - 0.64) / 0.25, -1.6, 1.2), M = gap(S), b = bus(S, d.b), bits = { food: 4 * b.food * mood + d.more, crowd: 5 * b.crowd * C, cash: 4 * b.cash * M }, raw = bits.food + bits.crowd + bits.cash - 1;
    const by = b.once ? 0 : raw * (raw > 0 ? 1.45 - S.L[d.b] / 76 : 1); if (!b.once) nudge(S, d.b, by); return { b: d.b, by, bits, crowd }; // a new friend is easily won, an old one easily lost
  });
  const J = sum(all.map(a => a.crowd)) / all.length; S.naam = clamp(S.naam + (1 + 4 * J - S.naam) * Math.min(0.5, 0.07 * all.length * eyes), 1, 5);
  D.halts.push({ at: G.h.at, play: !!G.h.play, cash: Math.round(G.cash), came: G.came, served: G.served, all }); return all;
}

// ---- the day's accounts
const upkeep = S => (2 + grown(S).staff) * WAGE + grown(S).run * at(S).dear + LAND * at(S).dear ** 2 + sum(Object.keys(UPS).map(k => S.up[k] && UPS[k].each ? UPS[k].each : 0)); // Bhola and Kamla didi, the hall's people, the land, and whatever you have added
const truckers = S => 260 * S.naam * at(S).dear; // what truck drivers leave you between buses, after their food is paid for. Made up.
const families = S => Math.round(grown(S).cars * clamp((S.naam - 2) / 2, 0.15, 1.4) * (bookOf(S).x ?? 1) * (dateOf(S.d).w % 6 ? 1 : 1.4) * (bookOf(S).fog ? 0.7 : 1) * will(S)); // carloads who stop today. Weekends are best.
const fare = S => priceOf(S, FAMILY) * grown(S).rich, fareCost = S => sum(Object.keys(FAMILY).map(k => FAMILY[k] * costOf(S, k))) * (1 + (grown(S).rich - 1) / 2);
const worth = S => grown(S).cars * clamp((S.naam - 2) / 2, 0.15, 1.4) * will(S) * (fare(S) - fareCost(S)) - grown(S).staff * WAGE - grown(S).run * at(S).dear; // what the building earns on an ordinary day, for the Expand tab
const potCost = S => S.d ? S.pot * costOf(S, 'dal') : 0;
function dalFor(S) { // plates of dal that should sell today
  const B = bookOf(S); if (!S.d) return 0;
  return sum(haltsOf(S).list.flatMap(h => h.buses).map(b => { const c = bus(S, b), m = MIX[B.kind && !c.once ? B.kind : c.kind]; return Math.min(c.n * full(S) * will(S), 2.6 * tablesOf(S)) * 0.8 * m[3] / sum(m) * 1.34 * (B.big ? 2 : 1) + (c.eats.dal || 0); }));
}
const gap = S => clamp((S.env - S.rival) / 100, -2, 1); // your envelope against Bunty's. More than ₹100 above his buys nothing extra.
const drift = (S, i) => { // how a driver who doesn't stop here comes round, or doesn't, in a day
  const b = bus(S, i), friends = S.L.filter(l => l >= 50), talk = friends.length ? 0.02 * (sum(friends) / friends.length - 60) : 0;
  return 1 + 1.2 * b.crowd * (S.naam - 3.8) + 1.5 * b.cash * gap(S) + talk + (S.up.sign ? 0.5 : 0) + 0.12 * (S.grow || 0) - (S.board ? 0.2 : 0.45) * Math.max(0, yours(S) - 3); // the more you win, the harder Bunty holds on
};
const poached = (S, went, d) => S.board ? [] : S.L.map((l, i) => [l, i]).filter(([l, i]) => went.has(i) && l >= 50 && l < 75).sort((a, b) => a[0] - b[0]).slice(0, d < 2 ? 0 : went.size > 7 ? 3 : d - S.born < 9 ? 1 : 2).map(a => a[1]); // the drivers Bunty talks to at night
const bribe = S => at(S).base + (S.p || S.board ? 0 : sum(BOOK.slice(0, S.d + 1).map(b => b.rival || 0))) + (S.d > LOHRI || S.p ? bookOf(S).rival || 0 : 0) + 15 * Math.max(0, yours(S) - 3); // what Bunty pays a driver today

const heatOf = S => 1.5 * Math.max(0, over(S) - 0.12), fine = S => 4000 * at(S).dear; // passengers who feel cheated write to the depot, and at 1 the depot comes
const looks = S => !S.p && S.d <= LOHRI ? S.d === LOHRI : dateOf(S.d).w === 0 && S.d > S.born + 2; // the nights the depot counts buses: Lohri, and then every Sunday
const nextLook = S => { let d = S.d; while (!looks({ ...S, d })) d++; return d; };
function closeDay(S) { // one dhaba's day. It returns the ledger and moves the dhaba to the next day; closeAll pays for it.
  const D = S.day, went = new Set(D.halts.flatMap(h => h.all.map(a => a.b))), { lost } = D;
  const L = { p: S.p, d: S.d, take: D.take, trucks: truckers(S), tips: D.tips, made: D.made - D.free, free: D.free, dal: potCost(S), env: S.env * went.size, staff: (2 + grown(S).staff) * WAGE + (S.up.sonu ? WAGE : 0) + (S.up.munshi ? CLERK : 0), fled: D.fled, thrown: D.dal, sold: D.sold, came: D.came, served: D.served, halts: D.halts, before: yours(S), lost, was: [...S.L] };
  L.cars = families(S); L.fare = L.cars * fare(S); L.made += L.cars * fareCost(S);
  L.land = upkeep(S) - L.staff; L.net = L.take + L.trucks + L.fare + L.tips - L.made - L.free - L.dal - L.env - L.staff - L.land;
  S.L.map((l, i) => went.has(i) ? 0 : lost.includes(i) ? -3 : drift(S, i)).forEach((by, i) => nudge(S, i, by));
  S.heat += heatOf(S); if (S.heat >= 1) { S.heat = 0; L.raid = fine(S); L.net -= L.raid; S.L.forEach((l, i) => nudge(S, i, -8)); }
  L.poached = poached(S, went, S.d); for (const i of L.poached) nudge(S, i, -2 - clamp((S.rival - S.env) / 25, -1, 3));
  L.joined = S.L.flatMap((l, i) => l >= 50 && !went.has(i) && !lost.includes(i) ? i : []); L.gone = S.L.flatMap((l, i) => l < 50 && went.has(i) ? i : []);
  if (!S.board && looks(S)) { L.look = yours(S); if (L.look >= NEED) S.board = L.board = 1; }
  S.d++; S.own = 0; S.day = null; S.rival = bribe(S); return L;
}

// ---- the whole business
const LALA = { name: 'Lala ji', step: 5000, max: 20000, rate: 0.05 / 30, say: '5% a month' }; // the lender you have until a depot backs you
const lender = C => { if (!C.at.some(S => S.board)) return LALA; const days = C.log.slice(-7), avg = sum(days.map(l => l.net)) / days.length; return { name: 'The bank', step: 50000, max: clamp(Math.round(avg * 30 / 50000) * 50000, 50000, 3000000), rate: 0.11 / 365, say: '11% a year' }; };
const canOpen = C => { const p = C.at.length; return p < PLACES.length && C.at[p - 1].board ? p : 0; }; // the next place opens once the last one is official
const openPlace = C => { const p = canOpen(C); if (!p || C.cash < PLACES[p].cost) return false; C.cash -= PLACES[p].cost; C.at.push(newPlace(p, C.d)); return true; };
function manage(S) { // how a manager plans the day when you are somewhere else
  S.env = Math.round((S.rival + 25) / 25) * 25; S.pot = Math.round(dalFor(S)); const n = haltsOf(S).list.length; S.up.sonu = n > 3 ? 1 : 0; S.up.munshi = n > 4 ? 1 : 0;
}
function closeAll(C, seed) { // everyone's day, then the money. test.js checks these ledgers against the change in cash.
  const all = C.at.map((S, i) => { if (i !== C.here) { manage(S); openDay(S); haltsOf(S).list.forEach((h, j) => settle(S, runHalt(S, h, seed + i * 991 + j * 17, 1.2, 0.1))); } return closeDay(S); });
  const A = { all, here: all[C.here], interest: C.owe * lender(C).rate, lent: 0, sold: [] }; A.net = sum(all.map(l => l.net)) - A.interest; C.cash += A.net;
  while (C.cash < 0) { // nobody goes under: the lender steps in, and when he won't, something is sold at half price
    const { step, max } = lender(C); if (C.owe < max) { C.cash += step; C.owe += step; A.lent += step; continue; }
    const [S, k] = C.at.flatMap(S => Object.keys(UPS).filter(k => S.up[k] && UPS[k].cost).map(k => [S, k])).sort((a, b) => UPS[b[1]].cost - UPS[a[1]].cost)[0] || []; if (!k) { A.gift = 3000 - C.cash; C.cash = 3000; break; }
    S.up[k]--; const back = upCost(S, k) / 2; C.cash += back; A.sold.push([k, back]);
  }
  C.log.push({ d: C.d, net: Math.round(A.net), buses: sum(C.at.map(yours)), served: sum(all.map(l => l.served)), came: sum(all.map(l => l.came)) }); if (C.log.length > 60) C.log.shift(); C.d++; return A;
}
