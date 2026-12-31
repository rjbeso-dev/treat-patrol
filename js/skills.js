// Treat Patrol: attack types, foe traits and the two upgrade paths of every pet. Load after data.js.
(function (root) {
  const TP = (root.TP = root.TP || {});
  if (!TP.PETS && typeof require !== 'undefined') Object.assign(TP, require('./data.js'), require('./levels.js'));

  TP.TYPES = { toss: 'Thrown', sound: 'Sound', cold: 'Cold and water', light: 'Light and sparks', scent: 'Scent' };
  // not = attack types that do nothing; from = first level it shows up in
  TP.TRAITS = {
    sneaky:  { n: 'Sneaky',  from: 3, not: [],                d: 'Almost invisible. Only pets that can spot sneaky foes will attack.' },
    metal:   { n: 'Metal',   from: 4, not: ['toss', 'scent'], d: 'Thrown things and scents bounce off.' },
    muffled: { n: 'Muffled', from: 5, not: ['sound'],         d: 'Wears earmuffs. Barks and howls do nothing.' },
    frosty:  { n: 'Frosty',  from: 6, not: ['cold'],          d: 'Already frozen. Snow and water do nothing.' },
    shiny:   { n: 'Shiny',   from: 7, not: ['light'],         d: 'Polished like a mirror. Lasers and sparks bounce off.' },
  };
  const ty = { mochi: 'toss', biscuit: 'sound', pixel: 'cold', duke: 'toss', salem: 'light', pepper: 'cold', nori: 'light', duchess: 'scent', storm: 'sound', mango: 'toss', captain: 'toss', luna: 'light', bark: 'toss', shadow: 'toss', queen: 'light',
    maple: 'toss', cleo: 'light', clover: 'sound', toffee: 'scent', tinker: 'toss', pearl: 'cold', cinder: 'light', nova: 'toss', sue: 'toss', miso: 'scent', puff: 'cold', ryu: 'sound' };
  for (const k in ty) TP.def(k).ty = ty[k];
  TP.HEROES.shadow.see = 1;

  /* Effects. dmg, rate, every, big multiply. range, splash, chain, multi, roll, traps, cloudR, cloudT, coin, bonus, life, buff, haste add.
     slow, stun, knock keep the best. see, air, any, shareSee, shareAny switch on. hits lists traits it gets through. */
  const U = (n, d, e, x) => ({ n, d, e, x: x || 1 });
  TP.SKILLS = {
    mochi: [
      { n: 'Tangle', t: [U('Thick yarn', 'Hits 40% harder', { dmg: 1.4 }), U('Loose threads', 'Yarn bursts into a small group', { dmg: 1.6, splash: .7 }), U('Triple toss', 'Throws at three foes at once', { multi: 2, dmg: 1.3 }), U('Mega yarn ball', 'Huge damage, crushes metal', { dmg: 3, splash: .5, hits: ['metal'] })] },
      { n: 'Hunter', t: [U('Long throw', 'Reaches further', { range: .5 }), U('Night eyes', 'Spots sneaky foes', { see: 1, dmg: 1.2 }), U('Quick paws', 'Throws twice as fast', { rate: 2 }), U('Top hunter', 'Hits every kind of foe, much harder', { dmg: 2.6, any: 1 })] },
    ],
    biscuit: [
      { n: 'Big voice', t: [U('Deep breath', 'Barks reach further', { range: .3 }), U('Louder bark', 'Hits 70% harder', { dmg: 1.7 }), U('Mega bark', 'Hits twice as hard and stuns', { dmg: 2, stun: .4 }), U('Thunder bark', 'Shakes even muffled foes', { dmg: 2.4, range: .5, hits: ['muffled'] })] },
      { n: 'Good nose', t: [U('Eager pup', 'Barks 25% faster', { rate: 1.25 }), U('Super sniffer', 'Spots sneaky foes', { see: 1, dmg: 1.2 }), U('Herding', 'Pushes foes back', { knock: .35, rate: 1.4 }), U('Pack leader', 'Barks twice as fast, hits harder', { rate: 2, dmg: 1.6 })] },
    ],
    pixel: [
      { n: 'Deep freeze', t: [U('Bigger snowballs', 'Covers a wider group', { splash: .3 }), U('Slush', 'Slows foes much more', { slow: .6, dmg: 1.4 }), U('Frostbite', 'Snow hurts four times more', { dmg: 4 }), U('Blizzard', 'Freezes foes solid, even frosty ones', { stun: .7, splash: .4, dmg: 2.2, hits: ['frosty'] })] },
      { n: 'Snow day', t: [U('Quick rolls', 'Throws 30% faster', { rate: 1.3 }), U('Icicles', 'Hits 2.5 times harder', { dmg: 2.5 }), U('Ski goggles', 'Spots sneaky foes, reaches further', { see: 1, range: .5, dmg: 1.5 }), U('Snow machine', 'A storm of snowballs', { rate: 2.4, dmg: 1.6 })] },
    ],
    duke: [
      { n: 'Bone buster', t: [U('Heavy bones', 'Hits 40% harder', { dmg: 1.4 }), U('Big burst', 'Bones burst wider', { splash: .4, dmg: 1.2 }), U('Iron bones', 'Smashes metal, hits twice as hard', { dmg: 2, hits: ['metal'] }), U('Dino bone', 'Enormous burst that stuns', { dmg: 2.8, splash: .5, stun: .5 })] },
      { n: 'Good aim', t: [U('Strong arm', 'Throws further', { range: .5 }), U('High lob', 'Can hit flying foes', { air: 1, dmg: 1.2 }), U('Twin bones', 'Two bones, and spots sneaky foes', { multi: 1, see: 1 }), U('Bone barrage', 'Throws 2.5 times faster', { rate: 2.5 })] },
    ],
    salem: [
      { n: 'Sniper', t: [U('Focus', 'Hits 50% harder', { dmg: 1.5 }), U('Night vision', 'Spots sneaky foes', { see: 1, dmg: 1.2 }), U('Giant hunter', 'Triple damage to big foes', { dmg: 1.5, big: 3 }), U('Eclipse beam', 'Hits every kind of foe, massive damage', { dmg: 3.2, any: 1 })] },
      { n: 'Light show', t: [U('Fresh batteries', 'Fires 30% faster', { rate: 1.3 }), U('Split beam', 'Hits two foes at once', { multi: 1 }), U('Mirror trick', 'Four beams, works on shiny foes', { multi: 2, hits: ['shiny'] }), U('Disco ball', 'Fires 2.5 times faster', { rate: 2.5, dmg: 1.3 })] },
    ],
    pepper: [
      { n: 'Fire crew', t: [U('High pressure', 'Hits 40% harder', { dmg: 1.4 }), U('Hot water', 'Melts frosty foes', { dmg: 1.3, hits: ['frosty'] }), U('Power washer', 'Splashes a group', { splash: .6, dmg: 1.4 }), U('Fire truck', 'Blasts foes and pushes them back', { dmg: 2.4, knock: .07, range: .4 })] },
      { n: 'Rescue', t: [U('Long hose', 'Reaches further', { range: .5 }), U('Spotlight', 'Spots sneaky foes', { see: 1, dmg: 1.2 }), U('Second hose', 'Sprays two foes at once', { multi: 1, dmg: 1.2 }), U('Hydrant', 'Three jets that also slow', { multi: 1, rate: 1.6, dmg: 1.4, slow: .3 })] },
    ],
    goldie: [
      { n: 'Fetcher', t: [U('Good fetch', '3 more coins each time', { coin: 3 }), U('Zoomies', 'Fetches 25% faster', { every: .8 }), U('Coin nose', '8 more coins each time', { coin: 8 }), U('Treasure hunter', '20 more coins each time', { coin: 20 })] },
      { n: 'Best friend', t: [U('Happy tail', '12 coins after every wave', { bonus: 12 }), U('Waving', '18 more coins after every wave', { bonus: 18 }), U('Lucky collar', '40 more coins after every wave', { bonus: 40 }), U('Best friend', '80 more coins and a heart after every wave', { bonus: 80, life: 1 })] },
    ],
    latte: [
      { n: 'Sweet dreams', t: [U('Louder purr', 'Reaches more friends', { range: .4 }), U('Cosy naps', 'Friends hit 15% harder still', { buff: .15 }), U('Second wind', 'Friends attack 25% faster', { haste: .25 }), U('Dream team', 'Friends hit much harder and faster', { buff: .4, haste: .25 })] },
      { n: 'Wide awake', t: [U('Big yawn', 'Reaches more friends', { range: .4 }), U('One eye open', 'Friends can spot sneaky foes', { shareSee: 1 }), U('Tuning fork', 'Friends get through metal and shiny foes', { shareHits: ['metal', 'shiny'] }), U('Catnip dream', 'Friends hit every kind of foe', { shareAny: 1, range: .5, buff: .15 })] },
    ],
    nori: [
      { n: 'Static', t: [U('Fluffed up', 'Sparks jump to one more foe', { chain: 1 }), U('Crackle', 'Hits 50% harder', { dmg: 1.5 }), U('Long sparks', 'Jumps to three more foes', { chain: 3, dmg: 1.4 }), U('Storm coat', 'Huge sparks through a whole crowd', { chain: 4, dmg: 2.4 })] },
      { n: 'Shock', t: [U('Quick rub', 'Zaps 30% faster', { rate: 1.3 }), U('Night sparks', 'Spots sneaky foes', { see: 1, dmg: 1.2 }), U('Overload', 'Stuns, and works on shiny foes', { stun: .35, dmg: 1.4, hits: ['shiny'] }), U('Power nap', 'Hits far harder and faster', { dmg: 2.4, rate: 1.4 })] },
    ],
    duchess: [
      { n: 'Strong scent', t: [U('Extra spritz', 'Hits 40% harder', { dmg: 1.4 }), U('Lingering mist', 'Clouds stay longer', { cloudT: 1.4 }), U('Rusty rose', 'Eats through metal', { dmg: 1.7, hits: ['metal'] }), U('Royal stink', 'Nobody can stand it', { dmg: 2.6, cloudR: .4 })] },
      { n: 'Party mist', t: [U('Wide spray', 'Bigger clouds', { cloudR: .25 }), U('Glitter mist', 'Spots sneaky foes', { see: 1, dmg: 1.2 }), U('Sticky mist', 'Clouds slow everyone inside', { slow: .4, dmg: 1.4 }), U('Perfume party', 'Two clouds, nearly twice as fast', { multi: 1, rate: 1.7, dmg: 1.4 })] },
    ],
    storm: [
      { n: 'Big howl', t: [U('Full lungs', 'Howls reach further', { range: .3 }), U('Cold front', 'Hits 70% harder', { dmg: 1.7 }), U('Brain freeze', 'Stuns for longer, hits harder', { stun: 1.3, dmg: 1.5 }), U('Avalanche', 'A howl that shakes the whole hill', { dmg: 2.8, range: .5, hits: ['muffled'] })] },
      { n: 'Sled pack', t: [U('Team spirit', 'Howls 30% faster', { rate: 1.3 }), U('Tracker', 'Spots sneaky foes', { see: 1, dmg: 1.2 }), U('Low rumble', 'Gets through earmuffs', { hits: ['muffled'], rate: 1.4 }), U('Lead dog', 'Howls faster and pushes foes back', { rate: 1.7, dmg: 1.6, knock: .4 })] },
    ],
    mango: [
      { n: 'Big stick', t: [U('Hard wood', 'Hits 40% harder', { dmg: 1.4 }), U('Long fetch', 'Throws further', { range: .5, dmg: 1.1 }), U('Steel pipe', 'Knocks through metal', { dmg: 1.8, hits: ['metal'] }), U('Whole log', 'Hits three times as hard', { dmg: 3 })] },
      { n: 'Trick throws', t: [U('Wrist flick', 'Throws 30% faster', { rate: 1.3 }), U('Sharp eyes', 'Spots sneaky foes', { see: 1, dmg: 1.2 }), U('Two sticks', 'Throws two at once', { multi: 1 }), U('Stick storm', 'Four sticks, even faster', { multi: 2, rate: 1.4 })] },
    ],
    maple: [
      { n: 'Bowling', t: [U('Heavy ball', 'Hits 50% harder', { dmg: 1.5 }), U('Long lane', 'Rolls much further', { roll: 2.5, dmg: 1.2 }), U('Bowling ball', 'Rolls right through metal', { dmg: 2, hits: ['metal'] }), U('Perfect strike', 'A giant ball that stuns', { dmg: 2.8, stun: .5 })] },
      { n: 'Low rider', t: [U('Short legs', 'Rolls 30% faster', { rate: 1.3 }), U('Nose down', 'Spots sneaky foes', { see: 1, dmg: 1.2 }), U('Bouncy ball', 'Bounces up to flying foes too', { air: 1, dmg: 1.6 }), U('Ball pit', 'Twice as many balls, and they push', { rate: 2, dmg: 1.6, knock: .35 })] },
    ],
    cleo: [
      { n: 'Hot sun', t: [U('Polished mirror', 'Hits 40% harder', { dmg: 1.4 }), U('Long rays', 'Reaches further', { range: .6, dmg: 1.2 }), U('Magnifying glass', 'Burns even shiny foes', { dmg: 2, hits: ['shiny'] }), U('High noon', 'Hits every kind of foe, massive damage', { dmg: 2.8, any: 1 })] },
      { n: 'Riddles', t: [U('Quick turn', 'Shines 30% faster', { rate: 1.3 }), U('Third eye', 'Spots sneaky foes', { see: 1, dmg: 1.2 }), U('Dazzle', 'Stuns for a moment', { stun: .4, dmg: 1.6 }), U('Two suns', 'Two rays, much faster', { multi: 1, rate: 1.6, dmg: 1.2 })] },
    ],
    clover: [
      { n: 'Toy box', t: [U('Louder squeak', 'Hits 50% harder', { dmg: 1.5 }), U('More toys', 'Keeps three more on the path', { traps: 3, rate: 1.3 }), U('Mega squeak', 'Bursts wider and harder', { splash: .4, dmg: 1.8 }), U('Air horn', 'Shakes even muffled foes', { dmg: 2.6, hits: ['muffled'] })] },
      { n: 'Sheepdog', t: [U('Quick paws', 'Sets out toys 30% faster', { rate: 1.3 }), U('Keen eye', 'Works on sneaky foes', { see: 1, dmg: 1.2 }), U('Jumping toys', 'Reach flying foes and push back', { air: 1, knock: .4, dmg: 1.6 }), U('Top dog', 'Twice as fast, and stuns', { rate: 2, traps: 3, stun: .5, dmg: 1.5 })] },
    ],
    toffee: [
      { n: 'Hot sugar', t: [U('Extra hot', 'Hits 50% harder', { dmg: 1.5 }), U('Slow cooked', 'Puddles stay longer', { cloudT: 1.4 }), U('Toffee hammer', 'Cracks metal', { dmg: 1.7, hits: ['metal'] }), U('Sugar volcano', 'Bigger and far hotter', { dmg: 2.5, cloudR: .4 })] },
      { n: 'Sticky floor', t: [U('Big spill', 'Bigger puddles', { cloudR: .25 }), U('Sweet tooth', 'Works on sneaky foes', { see: 1, dmg: 1.2 }), U('Stuck fast', 'Slows foes much more', { slow: .6, dmg: 1.6 }), U('Candy flood', 'Two puddles, much faster', { multi: 1, rate: 1.6, dmg: 1.4 })] },
    ],
    tinker: [
      { n: 'Power serve', t: [U('Tight springs', 'Hits 40% harder', { dmg: 1.4 }), U('Steel balls', 'Dents metal', { dmg: 1.3, hits: ['metal'] }), U('Double barrel', 'Fires at two foes at once', { multi: 1 }), U('Grand slam', 'Balls hit hard and burst', { dmg: 2.4, splash: .5 })] },
      { n: 'Tune up', t: [U('Oiled gears', 'Fires 30% faster', { rate: 1.3 }), U('Goggles', 'Spots sneaky foes', { see: 1, dmg: 1.2 }), U('Long barrel', 'Reaches further, hits harder', { range: .6, dmg: 1.6 }), U('Full speed', 'More than twice as fast', { rate: 2.2, dmg: 1.3 })] },
    ],
    pearl: [
      { n: 'Big surf', t: [U('Salt water', 'Hits 40% harder', { dmg: 1.4 }), U('Undertow', 'Slows foes much more', { slow: .5, dmg: 1.3 }), U('Warm current', 'Melts frosty foes', { dmg: 1.8, hits: ['frosty'] }), U('Tidal wave', 'Hits hard and sweeps foes back', { dmg: 2.6, knock: .4 })] },
      { n: 'Deep dive', t: [U('Long swim', 'Waves go further', { range: .5 }), U('Snorkel', 'Spots sneaky foes', { see: 1, dmg: 1.3 }), U('Twin waves', 'Two waves at once', { multi: 1 }), U('High tide', 'Nearly twice as fast, hits harder', { rate: 1.8, dmg: 1.6 })] },
    ],
    cinder: [
      { n: 'Big bang', t: [U('More sparkle', 'Hits 40% harder', { dmg: 1.4 }), U('Wide burst', 'Rockets burst wider', { splash: .4, dmg: 1.2 }), U('Black powder', 'Too smoky for shiny foes', { dmg: 1.8, hits: ['shiny'] }), U('Grand finale', 'Enormous burst that stuns', { dmg: 2.6, splash: .4, stun: .5 })] },
      { n: 'Night show', t: [U('Short fuse', 'Fires 30% faster', { rate: 1.3 }), U('Flares', 'Light up sneaky foes', { see: 1, dmg: 1.2 }), U('Twin rockets', 'Fires two at once', { multi: 1 }), U('Full show', 'Hits every kind of foe, much faster', { rate: 1.7, dmg: 1.4, any: 1 })] },
    ],
    nova: [
      { n: 'Comet', t: [U('Heavier rocks', 'Hits 40% harder', { dmg: 1.4 }), U('Telescope', 'Spots sneaky foes anywhere', { see: 1, dmg: 1.2 }), U('Iron comet', 'Smashes metal', { dmg: 1.8, hits: ['metal'] }), U('Giant finder', 'Triple damage to big foes', { dmg: 1.8, big: 3 })] },
      { n: 'Star shower', t: [U('Clear night', 'Calls 30% faster', { rate: 1.3 }), U('Stardust', 'Meteors burst wider', { splash: .3, dmg: 1.2 }), U('Shooting stars', 'Three meteors at once', { multi: 2 }), U('Star rain', 'Hits every kind of foe, much faster', { rate: 1.6, dmg: 1.3, any: 1 })] },
    ],
  };
  // the fifth upgrade: the last one of a path, very expensive and very strong
  const LAST = {
    mochi: [U('Yarn planet', 'A yarn ball as big as the sun', { dmg: 3.6, splash: .6, stun: .4 }), U('Legend of the hunt', 'Three arrows at once, never misses a foe', { multi: 2, dmg: 1.8, range: .8 })],
    biscuit: [U('Voice of legends', 'A bark heard in every garden', { dmg: 3.4, range: .6, stun: .7 }), U('Top dog', 'Barks nonstop and hits every kind of foe', { rate: 2, dmg: 1.9, any: 1 })],
    pixel: [U('Ice age', 'Everything in reach freezes over', { dmg: 3.4, splash: .6, stun: 1.1, slow: .75 }), U('Avalanche cannon', 'Fires a wall of icicles', { multi: 2, dmg: 1.7, rate: 1.3 })],
    duke: [U('King of bones', 'One bone flattens a whole parade', { dmg: 3.6, splash: .7, stun: .9 }), U('Bone air force', 'Four bones at once, hits every kind of foe', { multi: 2, dmg: 1.7, any: 1 })],
    salem: [U('Total eclipse', 'Bosses melt in one long beam', { dmg: 2.8, big: 1.8, range: 1.5 }), U('Mirror palace', 'Seven beams dance over every foe', { multi: 3, dmg: 1.7, any: 1 })],
    pepper: [U('Water dragon', 'A roaring jet nothing can stand up to', { dmg: 3.2, splash: .5, any: 1 }), U('Fire chief', 'Five hoses, all of them soaking', { multi: 2, dmg: 1.9, range: .5, slow: .5 })],
    goldie: [U('Golden mountain', '45 more coins each time', { coin: 45 }), U('Friend of everyone', '170 more coins and 2 hearts after every wave', { bonus: 170, life: 2 })],
    latte: [U('Queen of dreams', 'Friends hit twice as hard and much faster', { buff: .5, haste: .5, range: .5 }), U('Midnight coffee', 'Friends see everything and never slow down', { buff: .45, haste: .5, range: .7 })],
    nori: [U('Thunder god', 'Lightning that finds the whole crowd', { chain: 8, dmg: 2.6 }), U('Power station', 'Zaps every kind of foe and stuns for longer', { dmg: 2.4, rate: 1.4, stun: .7, any: 1 })],
    duchess: [U('Empress of stink', 'A royal cloud over half the road', { dmg: 3.2, cloudR: .7, any: 1 }), U('Grand ball', 'Four clouds at once, and nobody leaves', { multi: 2, dmg: 1.8, slow: .65 })],
    storm: [U('Winter king', 'A howl that stops the whole road', { dmg: 3.2, range: .7, stun: 1.8 }), U('Leader of the pack', 'Howls twice as fast, hits every kind of foe', { rate: 2, dmg: 1.8, any: 1 })],
    mango: [U('World tree', 'A trunk that rolls over everything', { dmg: 3.6, any: 1 }), U('Boomerang master', 'Eight boomerangs in the air', { multi: 4, dmg: 1.6, rate: 1.2 })],
    maple: [U('Meteor bowl', 'A burning ball that clears the lane', { dmg: 3.4, roll: 3, stun: .9 }), U('Champion of the park', 'Three balls at once, hits every kind of foe', { multi: 2, dmg: 1.6, any: 1 })],
    cleo: [U('Sun queen', 'A ray as bright as the sun itself', { dmg: 3.2, range: 1 }), U('Riddle of the ages', 'Four suns that freeze foes in place', { multi: 2, dmg: 1.7, stun: .9, any: 1 })],
    clover: [U('Toy king', 'One squeak and the road is empty', { dmg: 3.2, splash: .7, stun: .6 }), U('Queen of the meadow', 'A whole flock, on every kind of foe', { traps: 5, rate: 1.7, dmg: 1.8, any: 1 })],
    toffee: [U('Heart of the volcano', 'Melts every kind of foe', { dmg: 3.2, cloudR: .6, any: 1 }), U('Candy kingdom', 'Four puddles, nearly impossible to cross', { multi: 2, dmg: 1.8, slow: .75 })],
    tinker: [U('Center court legend', 'Three huge fireballs with every serve', { multi: 1, dmg: 2.6, splash: .5 }), U('Machine of the future', 'So fast you only see a blur', { rate: 2.2, dmg: 1.7, any: 1 })],
    pearl: [U('Ruler of the tides', 'A wave that washes the road clean', { dmg: 3.2, knock: .7, any: 1 }), U('Deep sea legend', 'Four waves, one after another', { multi: 2, dmg: 1.7, range: .8 })],
    cinder: [U('Supernova', 'The biggest bang anyone has seen', { dmg: 3.4, splash: .7, stun: .9 }), U('New year forever', 'Five rockets at once, all night long', { multi: 3, dmg: 1.6, rate: 1.2 })],
    nova: [U('End of the dinosaurs', 'A comet that no boss walks away from', { dmg: 2.8, big: 1.8, splash: .5 }), U('Galaxy', 'Six meteors with every wish', { multi: 3, dmg: 1.7, rate: 1.2 })],
  };
  for (const k in LAST) LAST[k].forEach((u, p) => TP.SKILLS[k][p].t.push(u));
  const COIN = [.6, .95, 2.1, 4.8, 9], XP = [0, 120, 360, 900, 2000];
  TP.TIERS = 5;
  TP.skillCoins = (k, path, i) => Math.round(TP.PETS[k].cost * COIN[i] * TP.SKILLS[k][path].t[i].x / 5) * 5; // paid during a level
  TP.skillXP = i => XP[i];                                          // paid once, with the pet's own xp
  // xp for clearing wave w (0 based), shared by the pets on the board by how many coins went into them
  TP.waveXP = (g, w) => {
    const pets = g.pets.filter(p => !TP.isHero(p.k)), sum = pets.reduce((n, p) => n + p.spent, 0), out = {};
    const pool = (30 + 2 * w) * (1 + g.level / 12) * (1 + .25 * g.diff);
    if (sum > 0) for (const p of pets) out[p.k] = (out[p.k] || 0) + pool * p.spent / sum;
    for (const k in out) out[k] = Math.max(1, Math.round(out[k] * (1 + TP.trickSum(g.tricks, 'xp'))));
    return out;
  };
  // like Bloons: one path can go all the way, the other stops at TP.SIDE upgrades. Very old saves with two tall paths keep growing the taller one
  TP.SIDE = 2;
  TP.tierOpen = (up, path) => { const n = up[path], m = up[1 - path] || 0; return n < TP.TIERS && (n < TP.SIDE || m <= TP.SIDE || n > m || (n === m && !path)); };
  /* Heroes start every level at level 1 and grow to 10 with the xp of beaten foes. Like in Bloons the pace is steady:
     every wave is worth the same, TP.HEROMAX over the waves of the level, and short levels (under TP.HEROWAVES) do not reach the top.
     Skills come at 1, 3, 5, 7 and 10: a power, a buff, a second power, another buff, and the final form.
     to = who a buff helps: sp (cat or dog), g (group) or all. e = dmg, rate, range (added), see, hits. pic = the face shown for it.
     b = the second power: it lands on the n biggest crowds, r wide. t = seconds a cloud stays. */
  TP.HEROMAX = 2000; TP.HEROWAVES = 16; TP.HEROOLD = [0, 20, 60, 130, 230, 360, 530, 740, 980, 1260]; // HEROOLD = the steps before 31 Dec 2026, for saved levels
  TP.HEROLV = { xp: [0, 80, 300, 540, 760, 970, 1190, 1410, 1630, 1850], dmg: [1, 1.35, 1.75, 2.15, 2.6, 3.1, 3.7, 4.2, 4.7, 5.4], rate: [1, 1.03, 1.06, 1.1, 1.13, 1.17, 1.2, 1.24, 1.27, 1.32], range: [0, 0, .1, .2, .3, .3, .4, .5, .5, .6] };
  const HS = (n1, d1, to1, e1, pic1, n2, d2, cd, b, n3, d3, to3, e3, pic3, n4, d4) => [
    { at: 1, act: 0 }, { at: 3, n: n1, d: d1, to: to1, e: e1, pic: pic1 }, { at: 5, act: 1, n: n2, d: d2, cd, b }, { at: 7, n: n3, d: d3, to: to3, e: e3, pic: pic3 }, { at: 10, n: n4, d: d4, top: 1 }];
  TP.HEROSKILLS = {
    captain: HS('Top dogs', 'Dogs hit 15% harder', { sp: 'dog' }, { dmg: .15 }, 'biscuit', 'Hero landing', 'Slams the biggest crowd and stuns it', 24, { dmg: 26, r: 1.7, stun: 1.2 },
      'Team throw', 'Throwers attack 20% faster', { g: 0 }, { rate: .2 }, 'mochi', 'Superhero', 'Super howl also stuns every enemy'),
    luna: HS('Moonlight', 'Cats can spot sneaky foes', { sp: 'cat' }, { see: 1 }, 'mochi', 'Falling moon', 'A moon lands on the biggest crowd and slows it', 26, { dmg: 30, r: 1.8, slow: .5 },
      'Magic dust', 'Dazzlers hit 25% harder', { g: 2 }, { dmg: .25 }, 'salem', 'Full moon', 'Moon freeze also hurts every enemy'),
    bark: HS('Brave hearts', 'Helpers hit 25% harder', { g: 3 }, { dmg: .25 }, 'biscuit', 'Giant sword', 'Drops on the biggest crowd and knocks it back', 24, { dmg: 32, r: 1.6, knock: 1.6 },
      'Knight school', 'Dogs attack 20% faster', { sp: 'dog' }, { rate: .2 }, 'duke', 'Knight\u2019s oath', 'Shield charge also gives back 2 hearts'),
    shadow: HS('Quick shadows', 'Cats attack 15% faster', { sp: 'cat' }, { rate: .15 }, 'salem', 'Smoke bomb', 'Smoke hurts and slows the biggest crowd', 24, { dmg: 8, r: 1.6, slow: .5, t: 4 },
      'Sharp claws', 'Throwers get through metal', { g: 0 }, { hits: ['metal'] }, 'mochi', 'Shadow twins', 'Twelve strikes become twenty'),
    queen: HS('Royal favor', 'Cats hit 20% harder', { sp: 'cat' }, { dmg: .2 }, 'mochi', 'Falling crowns', 'Heavy crowns land on three crowds', 26, { dmg: 26, r: 1.2, n: 3 },
      'Golden light', 'Dazzlers attack 20% faster', { g: 2 }, { rate: .2 }, 'salem', 'Long live the queen', 'Treat rain lasts twice as long'),
    sue: HS('All paws', 'Throwers hit 20% harder', { g: 0 }, { dmg: .2 }, 'duke', 'Whirlpool', 'Spins the biggest crowd back and slows it', 25, { dmg: 27, r: 1.8, knock: 1.4, slow: .4 },
      'Sea legs', 'Splashers attack 20% faster', { g: 1 }, { rate: .2 }, 'pixel', 'Full broadside', 'Cannon volley fires 24 cannonballs'),
    miso: HS('Hot meals', 'Splashers hit 25% harder', { g: 1 }, { dmg: .25 }, 'pixel', 'Boil over', 'Spills hot soup on three crowds', 26, { dmg: 7, r: 1.2, n: 3, t: 4 },
      'Snack break', 'Every pet attacks 10% faster', { all: 1 }, { rate: .1 }, 'goldie', 'Chef\u2019s special', 'Second helping gives back 8 hearts'),
    puff: HS('Better lenses', 'Dazzlers reach further', { g: 2 }, { range: .5 }, 'salem', 'Frost bomb', 'Freezes and hurts the biggest crowd', 25, { dmg: 28, r: 1.8, stun: 1.6 },
      'Cold science', 'Splashers get through frosty', { g: 1 }, { hits: ['frosty'] }, 'pixel', 'Overcharge', 'Shrink ray takes half as much again'),
    ryu: HS('Dragon pride', 'Cats hit 20% harder', { sp: 'cat' }, { dmg: .2 }, 'mochi', 'Fireball', 'One giant burst on the biggest crowd', 24, { dmg: 46, r: 1.9 },
      'Warm glow', 'Helpers attack 25% faster', { g: 3 }, { rate: .25 }, 'biscuit', 'Great dragon', 'Dragon fire burns twice as long'),
  };
  for (const k in TP.HEROSKILLS) Object.assign(TP.HEROSKILLS[k][0], { n: TP.HEROES[k].abn, d: TP.HEROES[k].abd.replace(/\.$/, ''), cd: TP.HEROES[k].cd });
  TP.heroLevel = xp => TP.HEROLV.xp.filter(q => xp >= q).length;
  TP.helps = (to, k) => !TP.isHero(k) && (to.all || (to.sp ? TP.PETS[k].sp === to.sp : TP.groupOf(k) === to.g));

  // final numbers for a pet (up = [a, b]) or a hero (up = [level - 1])
  TP.stats = (k, up, tricks) => {
    const d = TP.def(k), s = { dmg: d.dmg || 0, rate: d.rate || 0, every: d.every || 0, range: d.range || 0, splash: d.splash || 0, chain: d.chain || 0, multi: 1, roll: d.roll || 0, traps: d.traps || 0, cloudR: d.cloudR || 0, cloudT: d.cloudT || 0,
      coin: d.coin || 0, bonus: 0, life: 0, buff: d.buff || 0, haste: 0, slow: d.slow || 0, slowT: d.slowT || 1.2, stun: d.stun || 0, knock: 0, big: 1, see: !!d.see, air: !!d.air, any: false, hits: [], ty: d.ty, pierceArmor: !!d.pierceArmor };
    up = up || [0, 0];
    if (TP.isHero(k)) {
      const i = up[0] || 0, H = TP.HEROLV;
      s.dmg *= H.dmg[i]; s.rate *= H.rate[i]; s.range += H.range[i];
      if (i >= 3) s.see = true; if (i >= 6) s.any = true; // from level 4 and level 7
      return tricks ? TP.addTricks(s, k, tricks) : s;
    }
    TP.SKILLS[k].forEach((P, p) => { for (let i = 0; i < up[p]; i++) for (const [e, v] of Object.entries(P.t[i].e)) {
      if (e === 'dmg' || e === 'rate' || e === 'every' || e === 'big') s[e] *= v;
      else if (e === 'slow' || e === 'stun' || e === 'knock') s[e] = Math.max(s[e], v);
      else if (e === 'hits' || e === 'shareHits') s[e] = [...(s[e] || []), ...v];
      else if (typeof s[e] === 'number') s[e] += v; else s[e] = true;
    } });
    return tricks ? TP.addTricks(s, k, tricks) : s;
  };
  // does an attack with these stats do nothing to a foe with these traits?
  TP.immune = (st, tr) => { if (st.any || !tr.length) return false; for (const t of tr) if (TP.TRAITS[t].not.includes(st.ty) && !st.hits.includes(t)) return true; return false; };
  // can this pet ever deal with a trait, given the tiers it has learned? 0 no, 1 with an upgrade, 2 right away
  TP.counters = (k, trait, own, tricks) => {
    const can = s => s.dmg > 0 && (trait === 'sneaky' ? s.see : !TP.immune(s, [trait]));
    if (can(TP.stats(k, null, tricks))) return 2;
    if (TP.isHero(k)) return 1;
    for (const p of [0, 1]) { const up = [0, 0]; for (let i = 1; i <= own[p]; i++) { up[p] = i; const s = TP.stats(k, up, tricks); if (can(s) || (trait === 'sneaky' && s.shareSee) || s.shareAny || (s.shareHits || []).includes(trait)) return 1; } }
    return 0;
  };
  if (typeof module !== 'undefined') module.exports = TP;
})(typeof window !== 'undefined' ? window : globalThis);
