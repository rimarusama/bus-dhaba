// Run with: node test.js. Robot owners play from the first bus, so the money adds up and the game stays hard but winnable.
//           node test.js look good 1 1 60   prints one game (plan, seconds per job, seed, days)
const fs = require('fs'), assert = require('assert'), vm = require('vm');
vm.runInThisContext(fs.readFileSync(__dirname + '/sim.js', 'utf8') + ';globalThis.X={LOHRI,NEED,PLACES,UPS,GROW,growCost,growOpen,worth,newGame,openDay,haltsOf,runHalt,settle,closeAll,dalFor,yours,upCost,upFull,upOpen,lender,canOpen,openPlace,bus,sum,dateOf,bookOf}');
const { LOHRI, NEED, PLACES, GROW, growCost, growOpen, worth, newGame, openDay, haltsOf, runHalt, settle, closeAll, dalFor, yours, upCost, upFull, upOpen, lender, canOpen, openPlace, bus, sum, dateOf, bookOf } = X;

// How three kinds of owner plan a day.
const buy = (C, S, k) => { if (upOpen(S, k) && !upFull(S, k) && C.cash - upCost(S, k) > 1500) { C.cash -= upCost(S, k); S.up[k] = (S.up[k] || 0) + 1; } };
const build = (C, S, spare) => { while (growOpen(S) && C.cash - growCost(S) > spare) { C.cash -= growCost(S); S.grow = (S.grow || 0) + 1; } };
const PLAN = {
  good(C, S) { S.env = Math.round((S.rival + 25) / 25) * 25; S.pot = Math.round(dalFor(S) * 1.05); if (C.d === 4 && C.owe < 10000) { C.owe += 10000; C.cash += 10000; }
    for (const k of ['fire', 'cots', 'toilet', 'sign', 'cots', 'tawa', 'cots', 'cots']) buy(C, S, k); const n = haltsOf(S).list.length; if (upOpen(S, 'sonu')) S.up.sonu = n >= 4 ? 1 : 0; if (upOpen(S, 'munshi')) S.up.munshi = n >= 5 ? 1 : 0;
    const p = canOpen(C), B = lender(C); while (p && C.cash < PLACES[p].cost + 15000 && B.step > 5000 && C.owe < B.max) { C.owe += B.step; C.cash += B.step; } if (p && C.cash >= PLACES[p].cost + 15000 && openPlace(C)) C.here = p;
    while (!canOpen(C) && C.owe && C.cash > B.step + 40000) { const x = Math.min(C.owe, B.step); C.owe -= x; C.cash -= x; }
    if (C.d > 3) for (const S of C.at) build(C, S, canOpen(C) ? PLACES[p].cost + 15000 : 6000); },
  okay(C, S) { S.env = S.rival; S.pot = Math.round(dalFor(S)); for (const k of ['cots', 'fire', 'cots', 'sign', 'toilet']) buy(C, S, k); if (upOpen(S, 'sonu')) S.up.sonu = haltsOf(S).list.length >= 5 ? 1 : 0; if (canOpen(C) && C.cash > PLACES[canOpen(C)].cost * 1.2 && openPlace(C)) C.here = C.at.length - 1; if (C.d > 5) build(C, S, 5000); },
  greedy(C, S) { S.env = 100; S.rate = { chai: 30, paratha: 130, dal: 200 }; S.pot = Math.round(dalFor(S)); buy(C, S, 'cots'); },
};
function game(plan, lag, seed, days = LOHRI + 1, log) {
  const C = newGame();
  while (C.d < days) {
    PLAN[plan](C, C.at[C.here]); const S = C.at[C.here], cash = C.cash - C.owe, boards = sum(C.at.map(S => S.board)); openDay(S); assert(haltsOf(S).list.length, 'no bus to cook for');
    haltsOf(S).list.forEach((h, i) => { const G = runHalt(S, h, seed * 997 + S.d * 31 + i, h.play ? lag : 1.5); settle(S, G);
      assert(G.served + G.lost + G.nfled === G.came, `groups went missing: ${G.served}+${G.lost}+${G.nfled} of ${G.came}`); assert(Object.values(G.pass).every(n => n >= 0) && G.dal >= 0); });
    const A = closeAll(C, seed * 13 + C.d); assert(Math.abs(C.cash - C.owe - cash - A.net - sum(A.sold.map(x => x[1])) - (A.gift || 0)) < 0.01, 'the ledger and the cash disagree'); assert(C.cash >= 0);
    for (const S of C.at) assert(S.d === C.d && S.L.every(l => l >= 0 && l <= 100) && S.naam >= 1 && S.naam <= 5);
    if (log) console.log(`${String(C.d - 1).padStart(3)} ${PLACES[C.here].name.padEnd(11)} buses ${C.at.map(yours).join('+')} env ${S.env}/${S.rival} naam ${S.naam.toFixed(1)} served ${A.here.served}/${A.here.came} net ${A.all.map(l => Math.round(l.net)).join('+')} cash ${Math.round(C.cash)} owe ${C.owe}${A.here.look !== undefined ? ' LOOK ' + A.here.look : ''} size ${C.at.map(S => S.grow || 0).join('')} cars ${A.here.cars}${sum(C.at.map(S => S.board)) > boards ? ' BOARD' : ''}${A.here.raid ? ' RAID' : ''}${A.sold.length ? ' SOLD' : ''} ${bookOf({ ...S, d: S.d - 1 }).head}`);
  }
  return C;
}
if (process.argv[2] === 'look') { const C = game(process.argv[3] || 'good', +process.argv[4] || 1, +process.argv[5] || 1, +process.argv[6] || 20, 1); console.log('net', sum(C.log.map(l => l.net))); }
else {
  const N = 40, out = []; for (const [plan, lag, lo, hi] of [['good', 0.7, 0.9, 1], ['good', 1, 0.85, 1], ['good', 1.4, 0.4, 1], ['okay', 0.7, 0.6, 1], ['okay', 1, 0.2, 1], ['okay', 1.4, 0, 0.1], ['greedy', 0.7, 0, 0.05]]) {
    const G = Array.from({ length: N }, (_, i) => game(plan, lag, i + 1)), won = G.filter(C => C.at[0].board).length / N, avg = f => sum(G.map(f)) / N; out.push([plan, lag, won, lo, hi]);
    console.log(plan.padEnd(7), lag, 'official by Lohri', (won * 100).toFixed(0) + '%', 'buses', avg(C => yours(C.at[0])).toFixed(1), 'saved', Math.round(avg(C => C.cash - C.owe)), 'served', (avg(C => sum(C.log.map(l => l.served)) / sum(C.log.map(l => l.came))) * 100).toFixed(0) + '%');
  }
  for (const [plan, lag, won, lo, hi] of out) assert(won >= lo && won <= hi, `${plan} at ${lag}: ${won}, expected ${lo} to ${hi}`);
  const long = game('good', 1.1, 7, 160); console.log('160 days:', long.at.length, 'dhabas,', sum(long.at.map(yours)), 'buses, saved', Math.round(long.cash - long.owe)); assert(long.at.length === 6 && long.at.every(S => S.grow === 5), 'the long game stalls');
  { const C = newGame(), S = C.at[0]; delete S.grow; C.d = S.d = 1; S.pot = 6; openDay(S); haltsOf(S).list.forEach((h, i) => settle(S, runHalt(S, h, i, 1))); closeAll(C, 1); assert(C.cash > 0 && growCost(S) === GROW[1].cost, 'a save from before the restaurant breaks'); } console.log('ok');
}
