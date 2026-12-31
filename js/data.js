// Treat Patrol: all shared game data. Classic script; also loadable in Node.
(function (root) {
  const TP = (root.TP = root.TP || {});
  TP.W = 9; TP.H = 11; // board size in cells. Cell (c,r) has its center at x=c+.5, y=r+.5

  // u = for heroes, the level that must be beaten (0 = from the start). For pets it marks when a pick of that pet's group opens,
  // see TP.SLOTS: the player chooses anyone left in the group
  // cost in coins; dmg per hit; rate in attacks per second; range in cells
  TP.PETS = {
    mochi:   { n:'Mochi',   sp:'cat', breed:'Orange tabby',     u:0,  cost:60,  dmg:11, rate:1.25,range:2.5, kind:'shot',  pr:'yarn',  air:1, d:'Throws yarn balls at one target. A great first pick.' },
    biscuit: { n:'Biscuit', sp:'dog', breed:'Corgi',            u:0,  cost:85,  dmg:12, rate:.8,  range:1.7, kind:'pulse', pr:'bark',  air:1, d:'Barks at everything close by, all at once.' },
    pixel:   { n:'Pixel',   sp:'cat', breed:'Russian blue',     u:1,  cost:80,  dmg:5,  rate:1,   range:2.3, kind:'shot',  pr:'snow',  air:1, slow:.45, slowT:1.8, splash:.7, d:'Snowballs slow down a small group.' },
    duke:    { n:'Duke',    sp:'dog', breed:'Bulldog',          u:2,  cost:120, dmg:30, rate:.6,  range:2.8, kind:'shot',  pr:'bone',  air:0, splash:1.1, d:'Lobs bones that burst. Cannot reach flying things.' },
    salem:   { n:'Salem',   sp:'cat', breed:'Black cat',        u:4,  cost:140, dmg:62, rate:.5,  range:4.6, kind:'beam',  pr:'laser', air:1, pierceArmor:1, d:'Laser pointer sniper. Long range and ignores armor.' },
    pepper:  { n:'Pepper',  sp:'dog', breed:'Dalmatian',        u:5,  cost:130, dmg:8,  rate:4.2, range:2.2, kind:'shot',  pr:'water', air:1, d:'Sprays the fire hose very quickly.' },
    goldie:  { n:'Goldie',  sp:'dog', breed:'Golden retriever', u:6,  cost:100, coin:6, every:6, range:0,   kind:'coin',  pr:'coin',  d:'Fetches coins during every wave.' },
    latte:   { n:'Latte',   sp:'cat', breed:'Siamese',          u:7,  cost:110, buff:.25, range:1.8,        kind:'aura',  pr:'purr',  d:'Sleepy purrs make nearby friends hit harder.' },
    nori:    { n:'Nori',    sp:'cat', breed:'Calico',           u:8,  cost:150, dmg:24, rate:.9,  range:2.5, kind:'chain', pr:'zap',   chain:4, air:1, d:'Static fur zaps jump between four targets.' },
    duchess: { n:'Duchess', sp:'cat', breed:'Persian',          u:9,  cost:150, dmg:20, rate:.4,  range:2.6, kind:'cloud', pr:'perfume', cloudR:1, cloudT:2.6, air:1, d:'Leaves perfume clouds that keep hurting.' },
    storm:   { n:'Storm',   sp:'dog', breed:'Husky',            u:10, cost:170, dmg:26, rate:.42, range:2,   kind:'pulse', pr:'howl',  stun:.8, air:1, d:'A big howl hurts and stuns everyone near.' },
    mango:   { n:'Mango',   sp:'dog', breed:'Shiba',            u:11, cost:180, dmg:30, rate:.7,  range:3.2, kind:'boom',  pr:'stick', air:1, d:'Throws a stick that hits everything going out and back.' },
    // later friends, each the reward for beating a boss
    maple:   { n:'Maple',   sp:'dog', breed:'Dachshund',        u:20, cost:190, dmg:56, rate:.4,  range:2.3, kind:'roll',  pr:'roller', roll:5, air:0, d:'Rolls a ball back up the path, bowling over everyone it meets. Too low for flying things.' },
    cleo:    { n:'Cleo',    sp:'cat', breed:'Sphynx',           u:30, cost:200, dmg:42, rate:.7,  range:3.2, kind:'ray',   pr:'sun',    air:1, d:'Catches the sun in a mirror. The ray goes through a whole line of foes.' },
    clover:  { n:'Clover',  sp:'dog', breed:'Border collie',    u:40, cost:190, dmg:58, rate:.6,  range:2.1, kind:'trap',  pr:'squeak', traps:4, splash:.9, air:0, d:'Leaves squeaky carrots on the path. They go off when somebody steps on them.' },
    toffee:  { n:'Toffee',  sp:'cat', breed:'Scottish fold',    u:50, cost:200, dmg:19, rate:.4,  range:2.6, kind:'cloud', pr:'caramel', cloudR:1, cloudT:3, slow:.35, slowT:.7, air:1, d:'Spills warm caramel that slows and hurts everyone in it.' },
    tinker:  { n:'Tinker',  sp:'dog', breed:'French bulldog',   u:60, cost:210, dmg:16, rate:4,   range:2.7, kind:'shot',  pr:'tennis', air:1, d:'Built a machine that fires tennis balls very quickly.' },
    pearl:   { n:'Pearl',   sp:'cat', breed:'Turkish van',      u:70, cost:220, dmg:48, rate:.65, range:3,   kind:'boom',  pr:'wave',   slow:.3, slowT:1.2, air:1, d:'A cat who loves to swim. Her wave rolls out and back, slowing everyone.' },
    cinder:  { n:'Cinder',  sp:'dog', breed:'Rottweiler',       u:80, cost:230, dmg:54, rate:.65, range:3.2, kind:'shot',  pr:'rocket', splash:1.2, air:1, d:'Fires rockets that burst over a big crowd.' },
    nova:    { n:'Nova',    sp:'cat', breed:'Lilac shorthair',  u:90, cost:260, dmg:50, rate:.5,  range:14,  kind:'drop',  pr:'meteor', splash:.8, air:1, d:'Calls down little meteors anywhere on the board.' },
  };
  // Heroes: one per run, free to place once, they grow with the waves. Without `treats` they join for free, the others are bought with treats once level u is beaten. Ability `ab` recharges in `cd` seconds of wave time.
  TP.HEROES = {
    captain: { n:'Captain Paws',  sp:'dog', breed:'Beagle superhero', u:0,  cost:0, up:90, dmg:18, rate:1.3, range:2.6, kind:'shot', pr:'star',  air:1, ab:'howl',   abn:'Super howl',   cd:28, abd:'Damages every enemy on the board.', d:'A brave beagle in a red cape.' },
    luna:    { n:'Luna',          sp:'cat', breed:'Moon mage',        u:3,  cost:0, up:90, dmg:17, rate:1.1, range:2.8, kind:'shot', pr:'moon',  air:1, splash:.8, ab:'freeze', abn:'Moon freeze', cd:32, abd:'Freezes every enemy for a few seconds.', d:'A white cat who borrowed the moon.' },
    bark:    { n:'Sir Barksalot', sp:'dog', breed:'Knight schnauzer', u:6,  cost:0, up:90, dmg:26, rate:1.1, range:1.7, kind:'pulse',pr:'slash', air:1, ab:'charge', abn:'Shield charge',cd:34, abd:'Pushes every enemy back down the path.', d:'A noble knight with a very shiny helmet.' },
    shadow:  { n:'Shadow Paw',    sp:'cat', breed:'Ninja cat',        u:9,  cost:0, up:90, dmg:20, rate:1.9, range:2.8, kind:'shot', pr:'shuriken', air:1, ab:'strike', abn:'Twelve strikes', cd:26, abd:'Twelve heavy hits on the strongest enemies.', d:'You will not hear these paws coming.' },
    queen:   { n:'Queen Purrsia', sp:'cat', breed:'Royal ragdoll',    u:15, treats:500, cost:0, up:90, dmg:46, rate:.8,  range:3.4, kind:'beam', pr:'royal', air:1, ab:'treats', abn:'Treat rain', cd:36, abd:'Rains coins and doubles attack speed for a while.', d:'Everyone works harder when she is watching.' },
    sue:     { n:'Salty Sue',     sp:'cat', breed:'Pirate maine coon', u:25, treats:800, cost:0, up:90, dmg:30, rate:.8, range:3,   kind:'shot', pr:'cannon', air:1, splash:.8, ab:'volley', abn:'Cannon volley', cd:26, abd:'Fourteen cannonballs land all over the path.', d:'Found treasure once. Buried it again for fun.' },
    miso:    { n:'Chef Miso',     sp:'dog', breed:'Samoyed chef',     u:45, treats:1100, cost:0, up:90, dmg:14, rate:.45, range:2.7, kind:'cloud',pr:'soup',  air:1, cloudR:1, cloudT:2.6, ab:'feast', abn:'Second helping', cd:36, abd:'Gives back hearts and spills hot soup on every enemy.', d:'Nobody leaves the kitchen hungry.' },
    puff:    { n:'Professor Puff',sp:'dog', breed:'Poodle inventor',  u:65, treats:1400, cost:0, up:90, dmg:35, rate:.9,  range:3.3, kind:'ray',  pr:'frost', air:1, slow:.3, slowT:1.2, ab:'shrink', abn:'Shrink ray', cd:32, abd:'Every enemy loses a big part of its health.', d:'Has a plan, a spare plan, and very good hair.' },
    ryu:     { n:'Ryu',           sp:'cat', breed:'Dragon cat',       u:85, treats:1700, cost:0, up:90, dmg:46, rate:.95, range:2.2, kind:'pulse',pr:'roar',  air:1, ab:'blaze', abn:'Dragon fire', cd:28, abd:'Every enemy burns for five seconds.', d:'Mostly cat. The roar is real though.' },
  };
  TP.GROUPS = [
    { n:'Throwers',  one:'thrower',  lead:'mochi',   d:'Toss, lob and roll things at foes.',         pets:['mochi','duke','mango','maple','tinker'] },
    { n:'Splashers', one:'splasher', lead:'pixel',   d:'Snow, water and puddles that hit a crowd.',  pets:['pixel','pepper','duchess','toffee','pearl'] },
    { n:'Dazzlers',  one:'dazzler',  lead:'salem',   d:'Lasers, sparks and rockets with long reach.', pets:['salem','nori','cleo','cinder','nova'] },
    { n:'Helpers',   one:'helper',   lead:'biscuit', d:'Herd, stun, boost and fetch coins.',         pets:['biscuit','goldie','latte','storm','clover'] },
  ];
  TP.groupOf = id => TP.GROUPS.findIndex(q => q.pets.includes(id));
  // beating level `at` lets the player choose one more pet of group g
  TP.SLOTS = Object.keys(TP.PETS).filter(k => TP.PETS[k].u).map(k => ({ at: TP.PETS[k].u, g: TP.groupOf(k) })).sort((a, b) => a.at - b.at);
  TP.def = id => TP.PETS[id] || TP.HEROES[id];
  TP.isHero = id => !!TP.HEROES[id];

  // hp base, spd cells/s, coin reward, hurt = hearts lost, arm = flat armor, air = flying, cost = wave budget, from = first level it shows up in
  TP.FOES = {
    roomba:   { n:'Robo vac',      hp:36,  spd:1,   coin:5,  hurt:1, cost:1,   from:1, d:'Beeps a lot. Never gives up.' },
    duck:     { n:'Bath duck',     hp:17,  spd:1.15,coin:3,  hurt:1, cost:.55, from:1, d:'Comes in big groups. Means bath time.' },
    cucumber: { n:'Cucumber',      hp:24,  spd:1.9, coin:4,  hurt:1, cost:.8,  from:2, d:'Very fast and very scary.' },
    balloon:  { n:'Balloon',       hp:42,  spd:.9,  coin:4, kids:['duck'],  hurt:1, cost:1.3, from:3, air:1, d:'Flies out of reach of some pets. Drops a bath duck.' },
    umbrella: { n:'Umbrella',      hp:70,  spd:.85, coin:6, kids:['cucumber'],  hurt:2, cost:2.2, from:4, arm:5, d:'Blocks part of every hit. A cucumber hides under it.' },
    vacuum:   { n:'Big vacuum',    hp:175, spd:.6,  coin:10, kids:['roomba','roomba'], hurt:3, cost:4,   from:5, d:'Slow and very tough. Bursts into two robo vacs.' },
    vet:      { n:'Vet bag',       hp:95,  spd:.8,  coin:9, kids:['duck','duck'], hurt:2, cost:3,   from:7, heal:.06, healR:1.6, d:'Heals others nearby. Two bath ducks inside.' },
    boss:     { n:'Vroom King',    hp:1050,spd:.45, coin:60, kids:['vacuum','roomba','roomba','vacuum'], hurt:10,cost:20,  from:5, boss:1, d:'The loudest vacuum of all. Calls robo vacs when hurt and is packed with more.' },
    bigduck:  { n:'Queen Quack',   hp:980, spd:.45, coin:60, kids:['duck','duck','duck','duck','duck','duck'], hurt:10,cost:20, from:10, boss:1, act:4.5, d:'A bath duck the size of a bath. Drops little ducks as she waddles.' },
    pickle:   { n:'Colonel Cucumber', hp:900, spd:.45, coin:60, kids:['cucumber','cucumber','cucumber','cucumber'], hurt:10,cost:20, from:15, boss:1, act:6, d:'Marches slowly, then suddenly charges.' },
    thunder:  { n:'Grumble Cloud', hp:760, spd:.42, coin:60, kids:['balloon','balloon'], hurt:10,cost:20, from:20, boss:1, air:1, act:5.5, actR:2.3, d:'Flies. Its thunder makes nearby pets hide for a moment.' },
  };

  TP.DIFF = [
    { id:'cozy',    n:'Cozy',    hp:.72, coins:220, lives:25, d:'Relaxed, with softer enemies.' },
    { id:'playful', n:'Playful', hp:1,   coins:190, lives:20, d:'The normal challenge.' },
    { id:'zoomies', n:'Zoomies', hp:1.2,coins:180, lives:12, d:'Tough enemies and fewer hearts.' },
  ];

  TP.WORLDS = [
    { id:'yard',  n:'Backyard',        g1:'#a9dc72', g2:'#9fd467', path:'#f6dfa8', edge:'#d8b26f', deco:'#5fae4c', sky:'#8edff0' },
    { id:'beach', n:'Sandy beach',     g1:'#fbe3a4', g2:'#f7da93', path:'#d79f69', edge:'#a86d42', deco:'#38bdb4', sky:'#5fd0dd' },
    { id:'snow',  n:'Snowy hill',      g1:'#eaf6fb', g2:'#dceef7', path:'#a9cbe3', edge:'#7ba7c9', deco:'#3f9a86', sky:'#bfe2f5' },
    { id:'roof',  n:'Moonlit rooftops',g1:'#c9654f', g2:'#bd5a46', path:'#f0c9a0', edge:'#8a3a32', deco:'#ffd45e', sky:'#28566b' },
  ];
  // paths: corner points in cell coordinates. The first is off the board (entry), and so is the last: the treat bowl stands where the road leaves the board.
  TP.LEVELS = [
    { n:'First patrol',   w:0, waves:10,  paths:[[[-1,1],[7,1],[7,4],[1,4],[1,7],[7,7],[7,11]]] },
    { n:'Garden gate',    w:0, waves:12,  paths:[[[1,-1],[1,8],[4,8],[4,2],[7,2],[7,11]]] },
    { n:'Kennel corner',  w:0, waves:14,  paths:[[[9,1],[2,1],[2,3],[6,3],[6,6],[1,6],[1,9],[9,9]]] },
    { n:'Boardwalk',      w:1, waves:16,  paths:[[[4,-1],[4,2],[1,2],[1,5],[7,5],[7,8],[3,8],[3,10]]] },
    { n:'Vroom arrives',     w:1, waves:18, paths:[[[-1,2],[3,2],[3,5],[1,5],[1,8],[5,8],[5,3],[7,3],[7,9]]] },
    { n:'Two umbrellas',  w:1, waves:20, paths:[[[-1,1],[4,1],[4,5],[1,5],[1,9],[4,9]],[[9,2],[7,2],[7,7],[4,7],[4,9]]] },
    { n:'Snow day',       w:2, waves:22, paths:[[[1,-1],[1,3],[4,3],[4,1],[7,1],[7,6],[1,6],[1,9],[6,9]]] },
    { n:'Frozen swirl',   w:2, waves:24, paths:[[[-1,1],[7,1],[7,9],[1,9],[1,4],[5,4],[5,7],[3,7]]] },
    { n:'Twin slopes',    w:2, waves:26, paths:[[[1,-1],[1,2],[3,2],[3,5],[1,5],[1,8],[4,8],[4,10]],[[7,-1],[7,2],[5,2],[5,5],[7,5],[7,8],[4,8],[4,10]]] },
    { n:'Chimney run',    w:3, waves:28, paths:[[[-1,9],[1,9],[1,1],[3,1],[3,8],[5,8],[5,1],[7,1],[7,9]]] },
    { n:'Laundry lines',  w:3, waves:30, paths:[[[-1,1],[7,1],[7,4],[1,4],[1,7],[4,7],[4,9]],[[9,6],[6,6],[6,9],[4,9]]] },
    { n:'Rooftop finale', w:3, waves:32, paths:[[[4,-1],[4,2],[1,2],[1,4],[7,4],[7,6],[1,6],[1,8],[7,8],[7,10],[4,10]]] },
  ];
  // what beating level number n (1-based) opens: groups to pick from, and heroes
  TP.rewards = n => ({ picks: TP.SLOTS.filter(q => q.at === n).map(q => q.g), heroes: Object.keys(TP.HEROES).filter(k => TP.HEROES[k].u === n) });
  // seeded random, 0..1
  TP.rng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  if (typeof module !== 'undefined') module.exports = TP;
})(typeof window !== 'undefined' ? window : globalThis);
