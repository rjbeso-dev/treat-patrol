// Treat Patrol: tricks, the big skill tree. Six trees of 18 tricks, learned with trick points and kept for good. Load after skills.js.
(function (root) {
  const TP = (root.TP = root.TP || {});
  if (!TP.PETS && typeof require !== 'undefined') Object.assign(TP, require('./data.js'), require('./levels.js'), require('./skills.js'));

  /* Every tree has six rows on five columns. A trick needs one of the tricks above it, and lower rows need points spent in the same tree.
     to = who it helps: g (group), k (one pet), hero or all. Without `to` it changes the level itself.
     dmg, rate and big are shares on top (.1 is 10%). range, splash, chain, roll, traps, cloudR, cloudT, slow, slowT, stun, coin, bonus and buff are added. knock keeps the best. see, air, any switch on. hits = traits it gets through.
     Level: coins and lives at the start, wave = coins after each wave, pay = share of coins from foes, sell, cheap (pets) and up (upgrades) = shares, guard = hearts per wave that do not count, mend = a heart back every so many waves, first = seconds before the first wave, treat, xp.
     Hero: grow = xp share, lead = level to start at, cool and cool2 = shorter recharge, power = harder powers, awake = first power is ready at once. */
  const COST = [1, 1, 2, 2, 3, 4], GATE = [0, 0, 4, 8, 14, 20];
  const COLS = [[1, 3], [0, 1, 2, 3, 4], [1, 2, 3], [0, 1, 2, 3, 4], [1, 3], [2]];
  const UP = [[[], []], [[0], [0], [0, 1], [1], [1]], [[0, 1], [1, 2, 3], [3, 4]], [[0], [0, 1], [1], [1, 2], [2]], [[0, 1, 2], [2, 3, 4]], [[0, 1]]]; // which of the row above lead here
  const X = (n, d, i, to, e) => ({ n, d, i, to, e });
  const g = n => ({ g: n }), k = id => ({ k: id }), all = { all: 1 }, hero = { hero: 1 };
  TP.TREES = [
    { id: 'throw', n: 'Throwers', face: 'mochi', rows: [
      [X('Arm day', 'Throwers hit 6% harder', 'power', g(0), { dmg: .06 }), X('Warm up', 'Throwers attack 6% faster', 'fast', g(0), { rate: .06 })],
      [X('Yarn sale', 'Mochi costs 15% less', 'coin', k('mochi'), { cheap: .15 }), X('Chunky bones', 'Duke\u2019s bones burst wider', 'burst', k('duke'), { splash: .2 }), X('Longer stick', 'Mango throws further', 'range', k('mango'), { range: .4 }), X('Long roll', 'Maple\u2019s ball rolls further', 'fast', k('maple'), { roll: 2 }), X('Spare battery', 'Tinker fires 10% faster', 'fast', k('tinker'), { rate: .1 })],
      [X('Eagle eye', 'Throwers reach further', 'range', g(0), { range: .2 }), X('Bargain bin', 'Upgrades for throwers cost 8% less', 'coin', g(0), { up: .08 }), X('Big game', 'Throwers hit bosses and big vacuums 20% harder', 'star', g(0), { big: .2 })],
      [X('Sticky yarn', 'Mochi\u2019s yarn slows foes', 'cold', k('mochi'), { slow: .2 }), X('Tall toss', 'Duke can hit flying foes', 'up', k('duke'), { air: 1 }), X('Splinters', 'Mango hits 20% harder', 'power', k('mango'), { dmg: .2 }), X('Heavy ball', 'Maple pushes foes back', 'charge', k('maple'), { knock: .3 }), X('Fuzzy balls', 'Tinker hits 20% harder', 'power', k('tinker'), { dmg: .2 })],
      [X('Can opener', 'Throwers get through metal', 't-metal', g(0), { hits: ['metal'] }), X('Fast hands', 'Throwers attack 12% faster', 'fast', g(0), { rate: .12 })],
      [X('Hall of fame', 'Throwers hit 15% harder and attack 10% faster', 'star', g(0), { dmg: .15, rate: .1 })]] },
    { id: 'splash', n: 'Splashers', face: 'pixel', rows: [
      [X('Cold snap', 'Splashers hit 6% harder', 'power', g(1), { dmg: .06 }), X('Full tank', 'Splashers attack 6% faster', 'fast', g(1), { rate: .06 })],
      [X('Packed snow', 'Pixel\u2019s snowballs burst wider', 'burst', k('pixel'), { splash: .2 }), X('Long hose', 'Pepper sprays further', 'range', k('pepper'), { range: .4 }), X('Slow fade', 'Duchess\u2019s clouds stay a second longer', 'dizzy', k('duchess'), { cloudT: 1 }), X('Big puddle', 'Toffee\u2019s puddles are wider', 'burst', k('toffee'), { cloudR: .2 }), X('High tide', 'Pearl\u2019s wave rolls further', 'range', k('pearl'), { range: .4 })],
      [X('Puddle jump', 'Splashers reach further', 'range', g(1), { range: .2 }), X('Brain freeze', 'Slowed foes stay slow for longer', 'cold', g(1), { slowT: .6 }), X('Bulk buy', 'Splashers cost 10% less', 'coin', g(1), { cheap: .1 })],
      [X('Icy core', 'Pixel hits 30% harder', 'power', k('pixel'), { dmg: .3 }), X('Soaked', 'Pepper\u2019s water slows foes', 'cold', k('pepper'), { slow: .15 }), X('Strong scent', 'Duchess gets through metal', 't-metal', k('duchess'), { hits: ['metal'] }), X('Extra sticky', 'Toffee slows foes even more', 'cold', k('toffee'), { slow: .12 }), X('Undertow', 'Pearl pushes foes back', 'charge', k('pearl'), { knock: .3 })],
      [X('Thaw out', 'Splashers get through frosty', 't-frosty', g(1), { hits: ['frosty'] }), X('Water park', 'Splashers attack 12% faster', 'fast', g(1), { rate: .12 })],
      [X('Flood season', 'Splashers hit 15% harder and attack 10% faster', 'star', g(1), { dmg: .15, rate: .1 })]] },
    { id: 'dazzle', n: 'Dazzlers', face: 'salem', rows: [
      [X('Bright idea', 'Dazzlers hit 6% harder', 'power', g(2), { dmg: .06 }), X('Quick spark', 'Dazzlers attack 6% faster', 'fast', g(2), { rate: .06 })],
      [X('Steady paw', 'Salem reaches further', 'range', k('salem'), { range: .6 }), X('Long spark', 'Nori\u2019s zap jumps to one more foe', 'multi', k('nori'), { chain: 1 }), X('Clean mirror', 'Cleo attacks 10% faster', 'fast', k('cleo'), { rate: .1 }), X('Bigger boom', 'Cinder\u2019s rockets burst wider', 'burst', k('cinder'), { splash: .2 }), X('Shooting star', 'Nova attacks 10% faster', 'fast', k('nova'), { rate: .1 })],
      [X('Wide view', 'Dazzlers reach further', 'range', g(2), { range: .3 }), X('Night lamp', 'Dazzlers can spot sneaky foes', 'see', g(2), { see: 1 }), X('Giant slayer', 'Dazzlers hit bosses and big vacuums 20% harder', 'star', g(2), { big: .2 })],
      [X('Red dot', 'Salem hits 25% harder', 'power', k('salem'), { dmg: .25 }), X('Static shock', 'Nori\u2019s zap stuns for a moment', 'dizzy', k('nori'), { stun: .3 }), X('Sunburn', 'Cleo hits 20% harder', 'power', k('cleo'), { dmg: .2 }), X('Rocket sale', 'Cinder costs 15% less', 'coin', k('cinder'), { cheap: .15 }), X('Crater', 'Nova\u2019s meteors burst wider', 'burst', k('nova'), { splash: .3 })],
      [X('No reflection', 'Dazzlers get through shiny', 't-shiny', g(2), { hits: ['shiny'] }), X('Power surge', 'Dazzlers attack 12% faster', 'fast', g(2), { rate: .12 })],
      [X('Fireworks night', 'Dazzlers hit 15% harder and attack 10% faster', 'star', g(2), { dmg: .15, rate: .1 })]] },
    { id: 'help', n: 'Helpers', face: 'biscuit', rows: [
      [X('Good dog', 'Helpers hit 6% harder', 'power', g(3), { dmg: .06 }), X('Eager tail', 'Helpers attack 6% faster', 'fast', g(3), { rate: .06 })],
      [X('Carrying voice', 'Biscuit barks further', 'range', k('biscuit'), { range: .3 }), X('Deep pockets', 'Goldie fetches 2 more coins each time', 'coin', k('goldie'), { coin: 2 }), X('Big yawn', 'Latte\u2019s purrs reach further', 'range', k('latte'), { range: .4 }), X('Long howl', 'Storm stuns for longer', 'dizzy', k('storm'), { stun: .3 }), X('Full basket', 'Clover leaves one more toy', 'multi', k('clover'), { traps: 1 })],
      [X('Team spirit', 'Upgrades for helpers cost 10% less', 'coin', g(3), { up: .1 }), X('Open door', 'Helpers cost 10% less', 'coin', g(3), { cheap: .1 }), X('Loud and clear', 'Helpers reach further', 'range', g(3), { range: .2 })],
      [X('Bossy bark', 'Biscuit hits bosses and big vacuums 50% harder', 'star', k('biscuit'), { big: .5 }), X('Piggy bank', 'Goldie brings 12 coins after every wave', 'coin', k('goldie'), { bonus: 12 }), X('Warm blanket', 'Latte\u2019s purrs help 8% more', 'heart', k('latte'), { buff: .08 }), X('Cold wind', 'Storm\u2019s howl slows foes', 'cold', k('storm'), { slow: .25 }), X('Jumbo squeak', 'Clover\u2019s toys burst wider', 'burst', k('clover'), { splash: .3 })],
      [X('Past the earmuffs', 'Helpers get through muffled', 't-muffled', g(3), { hits: ['muffled'] }), X('Group zoomies', 'Every pet attacks 5% faster', 'fast', all, { rate: .05 })],
      [X('Best friends', 'Every pet hits 8% harder', 'heart', all, { dmg: .08 })]] },
    { id: 'hero', n: 'Heroes', face: 'captain', rows: [
      [X('Cape check', 'Heroes hit 8% harder', 'power', hero, { dmg: .08 }), X('Training day', 'Heroes earn XP 10% faster', 'up', null, { grow: .1 })],
      [X('Long reach', 'Heroes reach further', 'range', hero, { range: .3 }), X('Early start', 'Heroes begin at level 2', 'up', null, { lead: 2 }), X('Short nap', 'The first power is ready 10% sooner', 'howl', null, { cool: .1 }), X('Second wind', 'The second power is ready 10% sooner', 'strike', null, { cool2: .1 }), X('Big finish', 'Powers hit 15% harder', 'burst', null, { power: .15 })],
      [X('Eyes open', 'Heroes spot sneaky foes from the start', 'see', hero, { see: 1 }), X('Fast paws', 'Heroes attack 8% faster', 'fast', hero, { rate: .08 }), X('Wide awake', 'The first power is ready when the level starts', 'howl', null, { awake: 1 })],
      [X('Head start', 'Heroes begin at level 3', 'up', null, { lead: 3 }), X('Boss fight', 'Heroes hit bosses and big vacuums 30% harder', 'star', hero, { big: .3 }), X('Night school', 'Heroes earn XP 10% faster', 'up', null, { grow: .1 }), X('Louder powers', 'Powers hit 15% harder', 'burst', null, { power: .15 }), X('Quick recharge', 'Both powers are ready 8% sooner', 'fast', null, { cool: .08, cool2: .08 })],
      [X('Nothing stops me', 'Heroes hurt every kind of foe', 'pierce', hero, { any: 1 }), X('Follow the leader', 'Every pet hits 5% harder', 'power', all, { dmg: .05 })],
      [X('Living legend', 'Heroes hit 25% harder and attack 10% faster', 'star', hero, { dmg: .25, rate: .1 })]] },
    { id: 'home', n: 'Home', face: 'goldie', rows: [
      [X('Allowance', 'Start with 25 more coins', 'coin', null, { coins: 25 }), X('Spare hearts', 'Start with 2 more hearts', 'heart', null, { lives: 2 })],
      [X('Pocket money', '3 more coins after every wave', 'coin', null, { wave: 3 }), X('Garage sale', 'Sell pets for 80% of their price', 'coin', null, { sell: .1 }), X('Slow morning', '10 more seconds before the first wave', 'pause', null, { first: 10 }), X('Homework', 'Pets earn 10% more XP', 'paw', null, { xp: .1 }), X('Treat jar', '1 more treat for every wave', 'treat', null, { treat: 1 })],
      [X('Coupon book', 'Every pet costs 5% less', 'coin', null, { cheap: .05 }), X('Strong fence', 'The first heart lost in a wave does not count', 'charge', null, { guard: 1 }), X('Shiny coins', 'Foes drop 5% more coins', 'coin', null, { pay: .05 })],
      [X('Savings', 'Start with 50 more coins', 'coin', null, { coins: 50 }), X('Group lessons', 'Every upgrade costs 5% less', 'up', null, { up: .05 }), X('Big dinner', 'Start with 3 more hearts', 'heart', null, { lives: 3 }), X('Study group', 'Pets earn 15% more XP', 'paw', null, { xp: .15 }), X('Bigger jar', '1 more treat for every wave', 'treat', null, { treat: 1 })],
      [X('Gold rush', 'Foes drop 8% more coins', 'coin', null, { pay: .08 }), X('Healing nap', 'A heart comes back every third wave', 'heart', null, { mend: 3 })],
      [X('Home sweet home', 'Start with 60 more coins and 5 more hearts', 'star', null, { coins: 60, lives: 5 })]] },
  ];
  TP.TRICKS = {};
  TP.TREES.forEach((T, t) => { T.list = []; T.rows.forEach((R, r) => R.forEach((x, i) => {
    const id = `${T.id}${r}${i}`;
    Object.assign(x, { id, t, r, c: COLS[r][i], cost: COST[r], gate: GATE[r], from: UP[r][i].map(j => `${T.id}${r - 1}${j}`) });
    TP.TRICKS[id] = x; T.list.push(id);
  })); });
  TP.TRICKGATE = GATE;

  // points: 1 for a beaten level, 1 more for its boss, 1 for every 5 stars. stars = {'level-diff': 1 to 3}
  TP.trickPoints = stars => {
    const levels = new Set(); let n = 0;
    for (const q in stars) if (stars[q] > 0) { levels.add(+q.split('-')[0]); n += stars[q]; }
    return levels.size + [...levels].filter(l => (l + 1) % 5 === 0).length + Math.floor(n / 5);
  };
  TP.trickSpent = (own, t) => own.reduce((n, id) => n + (t === undefined || TP.TRICKS[id].t === t ? TP.TRICKS[id].cost : 0), 0);
  // 'has', 'ok', 'points' (too expensive now), 'gate' (more points in this tree first) or 'above' (nothing above it is learned)
  TP.trickState = (own, id, points) => {
    const x = TP.TRICKS[id]; if (own.includes(id)) return 'has';
    if (TP.trickSpent(own, x.t) < x.gate) return 'gate';
    if (x.from.length && !x.from.some(q => own.includes(q))) return 'above';
    return points - TP.trickSpent(own) >= x.cost ? 'ok' : 'points';
  };
  // keeps what could really have been learned, in the order it was learned
  TP.cleanTricks = (list, points) => {
    const out = [];
    if (Array.isArray(list)) for (const id of list.slice(0, 200)) if (typeof id === 'string' && Object.prototype.hasOwnProperty.call(TP.TRICKS, id) && TP.trickState(out, id, points) === 'ok') out.push(id);
    return out;
  };
  const suits = (to, id) => (to.all ? !TP.isHero(id) : to.hero ? TP.isHero(id) : to.k ? to.k === id : !TP.isHero(id) && TP.groupOf(id) === to.g);
  // sum of a level wide effect. With a pet it also counts what only helps that pet
  TP.trickSum = (own, key, id) => { let n = 0; for (const q of own || []) { const x = TP.TRICKS[q]; if (x.e[key] && (!x.to || (id && suits(x.to, id)))) n += x.e[key]; } return n; };
  TP.trickMax = (own, key) => Math.max(0, ...(own || []).map(q => TP.TRICKS[q].e[key] || 0));
  const ONLY = { splash: 1, chain: 1, roll: 1, traps: 1, cloudR: 1, cloudT: 1, buff: 1, coin: 1, range: 1 }; // adds only to what is already there
  TP.addTricks = (s, id, own) => {
    for (const q of own || []) {
      const x = TP.TRICKS[q]; if (!x.to || !suits(x.to, id)) continue;
      for (const e in x.e) {
        const v = x.e[e];
        if (e === 'dmg' || e === 'rate' || e === 'big') s[e] *= 1 + v;
        else if (e === 'hits') s.hits = s.hits.concat(v);
        else if (e === 'see' || e === 'air' || e === 'any') s[e] = true;
        else if (e === 'slow') s.slow = Math.min(.8, s.slow + v);
        else if (e === 'knock') s.knock = Math.max(s.knock, v);
        else if (e === 'slowT') { if (s.slow) s.slowT += v; }
        else if (e in s && (!ONLY[e] || s[e])) s[e] += v;
      }
    }
    return s;
  };
  if (typeof module !== 'undefined') module.exports = TP;
})(typeof window !== 'undefined' ? window : globalThis);
