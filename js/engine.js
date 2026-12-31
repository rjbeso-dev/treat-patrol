// Treat Patrol engine: pure game rules, no DOM. Load after data.js.
(function (root) {
  const TP = (root.TP = root.TP || {});
  if (!TP.PETS && typeof require !== 'undefined') Object.assign(TP, require('./data.js'), require('./levels.js'), require('./skills.js'), require('./tricks.js'));

  // ---- tuning ----
  const K = {
    hpWave: .09, hpWave2: .006,            // foe hp growth
    lvl: [2.56,3.05,1.85,2.3,1.52,1.67,1.42,1.25,1.43,0.72,0.79,1.1,2.65,2.59,3.12,2.02,1.79,1.4,1.72,3.19,1.03,1.09,0.75,3.29,10.43,3.37,2.46,3.54,0.98,5.6,2.39,2.3,2.87,1.07,12.37,1.29,3.5,0.85,8.54,3.29,7.54,7.84,4.06,2.6,3.32,2.89,17.51,17.89,11.06,12.05,3.61,10.56,6.02,6.92,6.13,2.19,6.85,15.02,3.36,10.37,9.97,2.36,12.84,4.56,7.95,2.75,3.41,11.22,4.92,5.11,3.28,2.61,1.93,4.48,3.65,2.67,4.09,2.68,5.51,12.26,5.02,5.35,6.88,2.02,7,10.52,10.65,5.04,1.23,32.84,9.99,6.06,30.65,33.37,4.19,6.59,4.25,9.57,4.77,4.21],            // per level hp trim, from --fit
    bud0: 13, budLevel: .55, budWave: 2.5, budWaveLevel: .037, // wave budget: how big the crowds are
    coin: .62,                                            // share of a foe's coins, as there are many of them
    bonus0: 18, bonusWave: 3,                             // wave end coins
    window: 23,                                           // seconds a wave keeps spawning
    abStart: 8, coinPays: 8,
    first: 14, rest: 6,                                   // seconds before the first wave and between waves
  };
  TP.TUNE = K;

  const SHOT_SPD = { yarn: 9, snow: 8, bone: 7, water: 12, star: 11, moon: 8, shuriken: 13, stick: 7, roller: 4.5, tennis: 13, wave: 6, rocket: 9, meteor: 10, cannon: 9 };
  const SCALE = { duck: .8, cucumber: .9, vacuum: 1.25, vet: 1.05, boss: 1.8, bigduck: 1.8, pickle: 1.7, thunder: 1.8 };
  const BOSSES = ['boss', 'bigduck', 'pickle', 'thunder'], isBoss = k => !!TP.FOES[k].boss;
  const CLOUD_TICK = .5, CHAIN_JUMP = 1.7, STUN_REST = 1.1;
  const key = (c, r) => c + ',' + r;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // ---- paths ----
  function buildPaths(level) {
    return TP.LEVELS[level].paths.map(raw => {
      const pts = raw.map(p => [p[0] + .5, p[1] + .5]), at = [0], dir = [];
      const e = pts[pts.length - 1]; e[0] = clamp(e[0], 0, TP.W); e[1] = clamp(e[1], 0, TP.H); // the bowl stands right on the edge
      let len = 0;
      for (let i = 1; i < pts.length; i++) {
        const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1];
        len += Math.abs(dx) + Math.abs(dy);
        at.push(len); dir.push(Math.atan2(dy, dx));
      }
      return { pts, len, at, dir };
    });
  }
  function locate(P, f) {
    const at = P.at, d = clamp(f.d, 0, P.len);
    let i = 1;
    while (i < at.length - 1 && at[i] < d) i++;
    const a = P.pts[i - 1], b = P.pts[i], u = (d - at[i - 1]) / (at[i] - at[i - 1]);
    f.x = a[0] + (b[0] - a[0]) * u; f.y = a[1] + (b[1] - a[1]) * u; f.dir = P.dir[i - 1];
  }
  function buildBlocked(level) {
    const set = new Set();
    for (const p of TP.LEVELS[level].paths) for (let i = 1; i < p.length; i++) {
      let [c, r] = p[i - 1]; const [c2, r2] = p[i];
      for (;;) {
        if (c >= 0 && r >= 0 && c < TP.W && r < TP.H) set.add(key(c, r));
        if (c === c2 && r === r2) break;
        c += Math.sign(c2 - c); r += Math.sign(r2 - r);
      }
    }
    return set;
  }
  function buildProps(level, blocked) {
    const rnd = TP.rng(7001 + level * 97), quiet = [], busy = [];
    for (let r = 0; r < TP.H; r++) for (let c = 0; c < TP.W; c++) {
      if (blocked.has(key(c, r))) continue;
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(o => blocked.has(key(c + o[0], r + o[1]))).length;
      (near > 1 ? busy : quiet).push([c, r]); // keep the best guard spots free
    }
    const want = 5 + Math.floor(rnd() * 3) + Math.floor(level / 30), out = []; // later boards have less room
    while (out.length < want && quiet.length + busy.length) {
      const from = quiet.length ? quiet : busy;
      const [c, r] = from.splice(Math.floor(rnd() * from.length), 1)[0];
      out.push({ c, r, v: rnd() });
    }
    return out;
  }

  // ---- waves ----
  const THEMES = {
    basic:  { mix: [['roomba', .6], ['duck', .4]] },
    swarm:  { mix: [['duck', .8], ['roomba', .2]] },
    rush:   { need: 'cucumber', w: 2, mix: [['cucumber', .7], ['roomba', .3]] },
    air:    { need: 'balloon', w: 2, mix: [['balloon', .65], ['duck', .35]] },
    armor:  { need: 'umbrella', w: 2, mix: [['umbrella', .6], ['cucumber', .4]] },
    heavy:  { need: 'vacuum', w: 3, mix: [['vacuum', .6], ['duck', .4]] },
    clinic: { need: 'vet', w: 5, mix: [['vet', .3], ['umbrella', .3], ['roomba', .4]] },
    storm:  { need: 'vet', w: 5, mix: [['balloon', .35], ['vacuum', .35], ['cucumber', .3]] },
  };
  // every fifth level ends with a boss, and they take turns. The Vroom King has the last word
  TP.bossOf = level => ((level + 1) % 5 ? null : level === 99 ? 'boss' : BOSSES[((level + 1) / 5 - 1) % 4]);
  const isBossLevel = level => !!TP.bossOf(level);
  const grade = level => (level < 12 ? level : 11 + (level - 11) * .2); // crowds grow slower after level 12
  /* The climb. headroom = how many times tougher the foes of a level could be before a strong player loses on Playful.
     It shrinks from level to level, bosses squeeze harder and the level after one is a breather. tools/balance.mjs --fit sets K.lvl to match. */
  TP.headroom = l => (l < 12 ? 2.6 - l * .055 : 1.95 * Math.pow(1.2 / 1.95, (l - 12) / 87)) * (isBossLevel(l) ? .94 : l && isBossLevel(l - 1) ? 1.05 : 1);
  TP.pace = l => 1 + .22 * l / 99; // foes also walk faster
  // 1 to 10, shown before a level starts
  TP.challenge = (l, diff) => clamp(Math.round(1 + 9 * Math.log(TP.DIFF[diff].hp / TP.headroom(l) / .35) / Math.log(.95 / .35)), 1, 10);
  const worldOf = level => TP.WORLDS[TP.LEVELS[level].w];
  const budget = (level, w) => K.bud0 + K.budLevel * grade(level) + (K.budWave + K.budWaveLevel * grade(level)) * w;
  const hpScale = (level, w) => (1 + ((K.lvl[level] || 1) - 1) * Math.min(1, .25 + w / 8)) * (1 + K.hpWave * w + K.hpWave2 * w * w);

  function waveMix(level, w) {
    const total = TP.LEVELS[level].waves, n = level + 1;
    if (w === 0) return { mix: [['roomba', 1]], b: 1 };
    if (w === total - 1) {
      if (isBossLevel(level)) return { mix: level < 4 ? [['roomba', .5], ['duck', .5]] : [['umbrella', .3], ['roomba', .4], ['duck', .3]], b: .5, boss: 1 };
      const all = ['roomba', 'cucumber', 'balloon', 'umbrella', 'vacuum', 'vet'].filter(k => TP.FOES[k].from <= n);
      return { mix: all.map(k => [k, 1 / all.length]), b: 1.2 };
    }
    if (w === 2) {
      const fresh = Object.keys(TP.FOES).find(k => TP.FOES[k].from === n && n > 1 && !TP.FOES[k].boss);
      if (fresh) return { mix: [[fresh, .5], ['roomba', .5]], b: 1 };
    }
    // a seeded order of themes per level, so neighbours in time never repeat
    const names = Object.keys(THEMES), rnd = TP.rng(311 + level * 53);
    for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
    (worldOf(level).waves || []).forEach((t, i) => names.splice(i * 4 + 1, 0, t)); // what this world likes comes round more often
    const ok = names.filter(t => !THEMES[t].need || TP.FOES[THEMES[t].need].from <= n);
    for (let i = 0; i < ok.length; i++) {
      const t = THEMES[ok[(w + i) % ok.length]];
      if (!t.w || w >= t.w) return { mix: t.mix, b: 1 };
    }
    return { mix: THEMES.basic.mix, b: 1 };
  }
  function waveGroups(level, w) {
    const m = waveMix(level, w), b = budget(level, w) * m.b;
    const out = m.mix.map(([k, share]) => ({ k, n: Math.max(1, Math.round(b * share / TP.FOES[k].cost)) }));
    if (m.boss) out.push({ k: TP.bossOf(level), n: 1 });
    return addTraits(level, w, out);
  }
  // traits by wave: new ones arrive one level at a time, and pairs show up late in the game
  const BOSS_TRAITS = { 9: ['muffled'] };
  function addTraits(level, w, out) {
    const n = level + 1, total = TP.LEVELS[level].waves, known = Object.keys(TP.TRAITS).filter(t => TP.TRAITS[t].from <= n);
    const like = worldOf(level).like || [], far = Math.max(0, level - 11) / 88; // far: 0 up to level 12, 1 at level 100
    for (const t of like) known.push(t, t, t);
    const begin = level < 12 ? Math.max(5, Math.round(total * .3)) : 4, fresh = known.find(t => TP.TRAITS[t].from === n);
    for (const q of out) q.tr = [];
    if (known.length && w >= begin) {
      const rnd = TP.rng(907 + level * 131 + w * 17), late = w / total;
      if (w === begin) out[0].tr = [fresh || known[Math.floor(rnd() * known.length)]];
      else for (const q of out) {
        if (isBoss(q.k) || rnd() > .42 + late * .4 + far * .1) continue;
        const a = fresh && rnd() < .4 ? fresh : known[Math.floor(rnd() * known.length)]; q.tr = [a];
        if (n >= 9 && late > .6 - far * .25 && rnd() < .4 + far * .2) { const b = known[Math.floor(rnd() * known.length)]; if (b !== a) q.tr.push(b); }
      }
    }
    for (const q of out) if (isBoss(q.k)) q.tr = level < 12 ? (BOSS_TRAITS[level] || []).slice() : like.slice(0, n % 25 ? 1 : 2);
    // spotting costs a few upgrades, so later levels hold sneaky foes back until wave 9
    if (level >= 12 && w < 8) for (const q of out) if (!isBoss(q.k)) q.tr = q.tr.filter(t => t !== 'sneaky');
    // special foes come in small groups at first, so there is time to answer them
    const most = 4 + Math.max(0, w - begin) * 3;
    const cap = q => (level >= 12 && q.tr.includes('sneaky') ? 4 + (w - 8) * 2 : most);
    return out.flatMap(q => (q.tr.length && q.n > cap(q) ? [{ ...q, n: cap(q) }, { k: q.k, n: q.n - cap(q), tr: [] }] : [q]));
  }
  TP.waveInfo = (level, w) => (w < 0 || w >= TP.LEVELS[level].waves ? [] : waveGroups(level, w));

  function schedule(level, w) {
    const list = [];
    waveGroups(level, w).forEach((q, i) => {
      const start = isBoss(q.k) ? 5 : i * 2.2;
      const gap = Math.min(1.25 / Math.sqrt(TP.FOES[q.k].spd) * (q.k === 'vacuum' ? 1.6 : 1), K.window / q.n);
      for (let j = 0; j < q.n; j++) list.push({ k: q.k, tr: q.tr, at: start + j * gap + i * .13 });
    });
    list.sort((a, b) => a.at - b.at);
    const np = TP.LEVELS[level].paths.length;
    list.forEach((e, i) => { e.path = i % np; });
    return list;
  }

  // ---- game ----
  const sum = (g, key, k) => TP.trickSum(g.tricks, key, k), lower = (n, cut) => Math.max(5, Math.round(n * (1 - cut) / 5) * 5);
  TP.petCost = (g, k) => { const c = TP.def(k).cost, cut = c ? sum(g, 'cheap', k) : 0; return cut ? lower(c, cut) : c; };
  const snap = g => ({
    v: 2, level: g.level, diff: g.diff, team: g.team.slice(), hero: g.hero,
    coins: g.coins, lives: g.lives, wave: g.wave, over: g.over, t: g.t, ab: g.ab, ab2: g.ab2, hxp: g.hxp, hx: 2, nid: g.nid, dust: g.dust, gone: g.gone.slice(),
    pets: g.pets.map(p => ({ id: p.id, k: p.k, c: p.c, r: p.r, up: p.up.slice(), mode: p.mode, face: p.face, spent: p.spent })),
  });
  TP.saveRun = g => JSON.parse(JSON.stringify(g.active ? g.safe : snap(g)));

  TP.newGame = o => {
    const s = o.run, level = s ? s.level : o.level, diff = s ? s.diff : o.diff, D = TP.DIFF[diff];
    const blocked = buildBlocked(level), spots = buildProps(level, blocked), gone = ((s && s.gone) || []).filter((q, i, a) => a.indexOf(q) === i && spots.some(p => key(p.c, p.r) === q));
    const T = o.tricks || [], hearts = D.lives + TP.trickSum(T, 'lives');
    const g = {
      tricks: T, dust: 0, guard: 0,
      level, diff, team: (s ? s.team : o.team).slice(), hero: s ? s.hero : o.hero,
      paths: buildPaths(level), spots, gone, props: spots.filter(p => !gone.includes(key(p.c, p.r))), // spots = every obstacle of the level, props = those still there
      coins: D.coins + TP.trickSum(T, 'coins'), lives: hearts, maxLives: hearts, wave: 0, waves: TP.LEVELS[level].waves,
      active: false, over: 0, t: 0, foes: [], pets: [], shots: [], clouds: [],
      ab: TP.trickMax(T, 'awake') ? 0 : K.abStart, ab2: 0, hxp: TP.HEROLV.xp[Math.max(1, TP.trickMax(T, 'lead')) - 1], rage: 0, fx: [], next: K.first + TP.trickSum(T, 'first'), auto: !!o.auto,
      own: o.own || null, // tiers learned in the skill tree, {id: [a, b]}; null means everything
      nid: 1, queue: [], qi: 0, wt: 0, strikes: null, safe: null,
    };
    if (s) {
      g.coins = s.coins; g.lives = s.lives; g.wave = s.wave; g.over = s.over || 0; g.t = s.t; g.ab = s.ab; g.nid = s.nid; g.ab2 = s.ab2 || 0; g.dust = s.dust || 0;
      g.hxp = s.hxp === undefined ? (s.pets.some(p => TP.isHero(p.k)) ? s.wave / Math.max(g.waves, TP.HEROWAVES) * TP.HEROMAX : 0) : s.hx === 2 ? s.hxp : newSteps(s.hxp); // saves from before heroes had xp, or had other steps
      g.pets = s.pets.map(p => makePet(p));
      // maps can change between versions: whoever would sit on a road now is paid back in full
      g.pets = g.pets.filter(p => { if (toRoad(g, p.c + .5, p.r + .5) >= .6 && !g.props.some(q => Math.hypot(q.c - p.c, q.r - p.r) < .5)) return true; g.coins += p.spent; return false; }); if (g.wave) g.next = K.rest + 4;
      refresh(g);
    }
    return g;
  };
  const worth = k => TP.FOES[k].cost + (TP.FOES[k].kids || []).reduce((n, q) => n + worth(q), 0);
  const newSteps = x => { const A = TP.HEROOLD, B = TP.HEROLV.xp, i = A.filter(q => x >= q).length - 1; return i > 8 ? B[9] : B[i] + (x - A[i]) / (A[i + 1] - A[i]) * (B[i + 1] - B[i]); }; // same level, same part of the bar
  function waveWorth(g) { if (!g.ww || g.ww[0] !== g.wave) g.ww = [g.wave, schedule(g.level, g.wave).reduce((n, e) => n + worth(e.k), 0) || 1]; return g.ww[1]; }
  // xp only counts while the hero is on patrol
  function growHero(g, n) {
    const h = g.pets.find(p => TP.isHero(p.k)); if (!h) return;
    const was = TP.heroLevel(g.hxp); g.hxp += n / waveWorth(g) * TP.HEROMAX / Math.max(g.waves, TP.HEROWAVES) * (1 + sum(g, 'grow')); const now = TP.heroLevel(g.hxp);
    if (now > was) { refresh(g); fx(g, { k: 'heroUp', x: h.c + .5, y: h.r + .5, pet: h, n: now }); }
  }
  const makePet = p => ({
    id: p.id, k: p.k, c: p.c, r: p.r, up: p.up ? p.up.slice() : [0, 0], lv: 1, mode: p.mode || 'first', atk: 0, face: p.face || 1,
    spent: p.spent || 0, buffed: false, cd: 0, pays: 0, mul: 1, st: null,
  });

  function fx(g, e) { if (g.fx.length >= 200) g.fx.shift(); g.fx.push(e); }

  // cached stats and purrs; only the best purr of each sort counts. lv 1..4 is just how grown up the pet looks
  function refresh(g) {
    for (const p of g.pets) {
      if (TP.isHero(p.k)) { p.hl = TP.heroLevel(g.hxp); p.up = [p.hl - 1]; }
      p.st = TP.stats(p.k, p.up, g.tricks); p.mul = 1; p.haste = 1; p.buffed = p.fan = false;
      p.v = TP.lookOf ? TP.lookOf(p.k, p.up) : ''; // what it wears and throws, only used for drawing
      p.lv = TP.isHero(p.k) ? (p.hl > 6 ? 3 : p.hl > 3 ? 2 : 1) : Math.max(...p.up) > 4 ? 4 : Math.max(...p.up) > 2 ? 3 : p.up[0] + p.up[1] ? 2 : 1;
    }
    for (const a of g.pets) {
      if (TP.def(a.k).kind !== 'aura') continue;
      for (const p of g.pets) if (p.st.dmg && Math.hypot(p.c - a.c, p.r - a.r) <= a.st.range + .01) {
        p.mul = Math.max(p.mul, 1 + a.st.buff); p.haste = Math.max(p.haste, 1 + a.st.haste); p.buffed = true;
        if (a.st.shareSee) p.st.see = true;
        if (a.st.shareAny) p.st.any = true;
        if (a.st.shareHits) p.st.hits = p.st.hits.concat(a.st.shareHits);
      }
    }
    const h = g.pets.find(p => TP.isHero(p.k)); // hero buffs reach the whole board and stack with purrs
    if (h) for (const q of TP.HEROSKILLS[h.k]) if (q.to && h.hl >= q.at) for (const p of g.pets) if (p.st.dmg && TP.helps(q.to, p.k)) {
      const e = q.e; p.fan = true;
      if (e.dmg) p.mul *= 1 + e.dmg; if (e.rate) p.haste *= 1 + e.rate; if (e.range) p.st.range += e.range;
      if (e.see) p.st.see = true; if (e.hits) p.st.hits = p.st.hits.concat(e.hits);
    }
  }

  /* Pets stand anywhere, not on tiles. c and r may be fractions, the middle of a pet is c + .5, r + .5.
     Everyone has a round footprint. It may not touch the road, a prop or another footprint, and stays on the board. */
  TP.FOOT = .26; TP.ROADHALF = .52; TP.PROPR = .36; // pets may stand close and overlap a little, like a real crowd
  function toRoad(g, x, y) { // how far a point is from the middle of the nearest road
    let best = 99;
    for (const P of g.paths) for (let i = 1; i < P.pts.length; i++) {
      const a = P.pts[i - 1], b = P.pts[i], dx = b[0] - a[0], dy = b[1] - a[1], u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      best = Math.min(best, Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u));
    }
    return best;
  }
  // why nobody can stand here: 'edge', 'path', 'prop' or 'taken'. Empty when the spot is free
  TP.spotTrouble = (g, c, r) => {
    const x = c + .5, y = r + .5, F = TP.FOOT, e = .001;
    if (!(x >= .42 - e && y >= .48 - e && x <= TP.W - .42 + e && y <= TP.H - .42 + e)) return 'edge'; // heads stay clear of the frame
    if (g.pets.some(p => Math.hypot(p.c - c, p.r - r) < 2 * F - e)) return 'taken';
    if (g.props.some(p => Math.hypot(p.c - c, p.r - r) < F + TP.PROPR - e)) return 'prop';
    return toRoad(g, x, y) < F + TP.ROADHALF - e ? 'path' : '';
  };
  TP.freeCell = (g, c, r) => !TP.spotTrouble(g, c, r);
  // the free spot closest to where the player points, or null when there is none close by
  TP.nearSpot = (g, c, r, reach) => {
    const fine = n => Math.round(n * 1e3) / 1e3; c = fine(c); r = fine(r);
    const why = TP.spotTrouble(g, c, r); if (!why) return { c, r };
    reach = reach || (why === 'taken' ? .85 : .55); // on top of a friend means: right beside that friend
    for (let d = .05; d <= reach; d += .05) for (let i = 0; i < 48; i++) {
      const a = i * Math.PI / 24, at = d => ({ c: fine(c + Math.cos(a) * d), r: fine(r + Math.sin(a) * d) });
      let q = at(d); if (!TP.freeCell(g, q.c, q.r)) continue;
      for (let lo = d - .05, hi = d, n = 0; n < 6; n++) { const m = (lo + hi) / 2, t = at(m); if (TP.freeCell(g, t.c, t.r)) { hi = m; q = t; } else lo = m; } // right up to the edge, so it glides instead of hopping
      return q;
    }
    return null;
  };
  // obstacles can be cleared for coins, each one costs more than the last
  TP.clearCost = g => 80 + 40 * g.gone.length;
  TP.clearProp = (g, p) => {
    const i = g.props.indexOf(p), n = TP.clearCost(g);
    if (i < 0 || g.over || g.coins < n) return false;
    g.coins -= n; g.props.splice(i, 1); g.gone.push(key(p.c, p.r));
    fx(g, { k: 'clear', x: p.c + .5, y: p.r + .5 });
    return true;
  };
  TP.canPlace = (g, k, c, r) => {
    const d = TP.def(k);
    if (!d || g.over || g.coins < TP.petCost(g, k) || !TP.freeCell(g, c, r)) return false;
    return TP.isHero(k) ? k === g.hero && !g.pets.some(p => p.k === k) : g.team.includes(k);
  };
  TP.place = (g, k, c, r) => {
    if (!TP.canPlace(g, k, c, r)) return null;
    const cost = TP.petCost(g, k), p = makePet({ id: g.nid++, k, c, r, spent: cost });
    p.face = c + .5 > TP.W / 2 ? -1 : 1;
    if (TP.def(k).every) p.cd = TP.def(k).every;
    g.coins -= cost; g.pets.push(p); refresh(g);
    fx(g, { k: 'place', x: c + .5, y: r + .5, pet: p });
    return p;
  };
  // 'max' path finished, 'closed' the other path went past 2, so this one stops at 2, 'learn' not bought in the skill tree yet, otherwise 'ok'
  TP.pathState = (g, p, path) => {
    if (p.up[path] >= TP.TIERS) return 'max';
    if (!TP.tierOpen(p.up, path)) return 'closed';
    return g.own && (g.own[p.k] || [1, 1])[path] <= p.up[path] ? 'learn' : 'ok';
  };
  TP.upgradeCost = (g, p, path) => (TP.isHero(p.k) || TP.pathState(g, p, path) !== 'ok' ? null : TP.stepCost(g, p.k, path, p.up[path]));
  TP.stepCost = (g, k, path, i) => { const c = TP.skillCoins(k, path, i), cut = sum(g, 'up', k); return cut ? lower(c, cut) : c; };
  TP.upgrade = (g, p, path) => {
    const cost = TP.upgradeCost(g, p, path);
    if (cost === null || g.over || g.coins < cost || !g.pets.includes(p)) return false;
    g.coins -= cost; p.spent += cost; p.up[path]++; refresh(g);
    fx(g, { k: 'upgrade', x: p.c + .5, y: p.r + .5, pet: p });
    return true;
  };
  TP.sellValue = (p, g) => Math.floor(p.spent * (.7 + (g ? sum(g, 'sell') : 0)));
  TP.sell = (g, p) => {
    const i = g.pets.indexOf(p);
    if (i < 0 || g.over) return false;
    const n = TP.sellValue(p, g);
    g.pets.splice(i, 1); g.coins += n; refresh(g);
    fx(g, { k: 'sell', x: p.c + .5, y: p.r + .5, n });
    return true;
  };
  TP.stars = g => { const h = g.lives / g.maxLives; return h >= .9 ? 3 : h >= .5 ? 2 : 1; };

  TP.startWave = g => {
    if (g.active || g.over || g.wave >= g.waves) return false;
    g.safe = snap(g);
    g.active = true; g.guard = sum(g, 'guard'); g.wt = 0; g.qi = 0; g.queue = schedule(g.level, g.wave);
    g.foes.length = g.shots.length = g.clouds.length = 0; g.strikes = null; g.rage = 0;
    for (const p of g.pets) { p.cd = p.st.every || 0; p.pays = 0; p.hide = 0; }
    fx(g, { k: 'wave', x: TP.W / 2, y: TP.H / 2, n: g.wave + 1 });
    return true;
  };

  function spawn(g, k, path, d, tr) {
    const F = TP.FOES[k], hp = Math.round(F.hp * hpScale(g.level, g.wave) * TP.DIFF[g.diff].hp);
    const f = { id: g.nid++, k, tr: tr || [], sneaky: !!tr && tr.includes('sneaky'), ping: 0, hp, max: hp, d: d || 0, path, x: 0, y: 0, dir: 0, hit: 0, slowT: 0, stunT: 0, scale: SCALE[k] || 1, slow: 0, rest: 0, healCd: 1, dead: false };
    if (F.boss) { f.act = F.act || 0; f.calls = 0; }
    locate(g.paths[path], f);
    g.foes.push(f);
    if (F.boss) fx(g, { k: 'bossIn', x: f.x, y: f.y });
    return f;
  }

  // what makes each boss different
  function bossActs(g, f, F, dt) {
    if (f.dash > 0) f.dash -= dt;
    if (f.stunT > 0 || f.d < 1) return;
    const shout = r => fx(g, { k: 'bossAct', x: f.x, y: f.y, foe: f.k, r });
    if (f.k === 'boss') { // calls help at three quarters, half and a quarter of its health
      if (f.calls < 3 && f.hp / f.max < .75 - f.calls * .25) { f.calls++; for (let i = 0; i < 2 + f.calls; i++) spawn(g, 'roomba', f.path, Math.max(0, f.d - .5 - i * .5), []); shout(1.6); }
      return;
    }
    if ((f.act -= dt) > 0) return;
    f.act = F.act;
    if (f.k === 'bigduck') { for (let i = 0; i < 2; i++) spawn(g, 'duck', f.path, Math.max(0, f.d - .7 - i * .5), []); shout(1.2); }
    else if (f.k === 'pickle') { f.dash = 1; shout(1); }
    else { for (const p of g.pets) if (Math.hypot(p.c + .5 - f.x, p.r + .5 - f.y) <= F.actR) p.hide = 1.6; shout(F.actR); }
  }

  // ---- damage and targeting ----
  function earn(g, n, x, y, v) { g.coins += n; fx(g, { k: 'coin', x, y, n, v }); }
  // st = the attacker's stats, or nothing for hero abilities, which work on everyone. Returns false when immune
  function hurt(g, f, dmg, pierce, st) {
    if (f.dead) return false;
    if (st && TP.immune(st, f.tr)) { if (f.ping <= 0) { f.ping = 1.4; fx(g, { k: 'immune', x: f.x, y: f.y }); } return false; }
    if (st && st.big > 1 && (isBoss(f.k) || f.k === 'vacuum')) dmg *= st.big;
    const arm = TP.FOES[f.k].arm;
    if (arm && !pierce) dmg = Math.max(dmg * .3, dmg - arm);
    f.hp -= dmg; f.hit = .12;
    if (f.hp > 0) return true;
    f.hp = 0; f.dead = true;
    fx(g, { k: 'pop', x: f.x, y: f.y, foe: f.k });
    g.dust += TP.FOES[f.k].coin * K.coin * (1 + sum(g, 'pay'));
    if (g.dust >= 1) { const n = Math.floor(g.dust); g.dust -= n; earn(g, n, f.x, f.y); }
    growHero(g, TP.FOES[f.k].cost);
    (TP.FOES[f.k].kids || []).forEach((k, i) => spawn(g, k, f.path, Math.max(0, f.d - i * .4), f.tr));
    return true;
  }
  function stun(f, s, force) {
    if (!force) { if (f.rest > 0) return; f.rest = s + STUN_REST; }
    f.stunT = Math.max(f.stunT, TP.FOES[f.k].boss ? s / 2 : s);
  }
  function shove(g, f, n) { if (f.shoved > 0) return; f.shoved = 1; f.d = Math.max(0, f.d - n * (TP.FOES[f.k].boss ? .3 : 1)); locate(g.paths[f.path], f); }
  // everything a landed hit does besides damage
  function effects(g, f, st) { if (f.dead) return; if (st.slow) chill(f, st.slow, st.slowT); if (st.stun) stun(f, st.stun); if (st.knock) shove(g, f, st.knock); }
  function chill(f, amount, s) {
    if (TP.FOES[f.k].boss) amount /= 2;
    f.slow = f.slowT > 0 ? Math.max(f.slow, amount) : amount;
    f.slowT = Math.max(f.slowT, s);
  }
  const canHit = (f, st) => !f.dead && f.d >= .4 && (st.air || !TP.FOES[f.k].air) && (st.see || !f.sneaky);
  const MODES = {
    first: (f, left) => -left, last: (f, left) => left,
    strong: (f, left) => f.hp * 1000 - left, close: (f, left, dd) => -dd,
  };
  TP.MODES = Object.keys(MODES);
  // best target the pet can really hurt, skipping those in `not`
  function pick(g, p, x, y, not) {
    let best = null, score = -Infinity, wall = null; const st = p.st, rank = MODES[p.mode] || MODES.first, rr = st.range * st.range;
    for (const f of g.foes) {
      const dx = f.x - x, dy = f.y - y, dd = dx * dx + dy * dy;
      if (dd > rr || !canHit(f, st) || (not && not.includes(f))) continue;
      if (TP.immune(st, f.tr)) { wall = f; continue; }
      const v = rank(f, g.paths[f.path].len - f.d, dd);
      if (v > score) { score = v; best = f; }
    }
    if (!best && wall && !not) hurt(g, wall, 0, false, st); // shows the player why nothing happens
    return best;
  }
  function area(g, x, y, r, st, fn) {
    for (let i = 0, n = g.foes.length; i < n; i++) { // n is fixed: boss splits join later
      const f = g.foes[i], dx = f.x - x, dy = f.y - y;
      if (dx * dx + dy * dy <= r * r && canHit(f, st)) fn(f);
    }
  }

  function attack(g, p) {
    const d = TP.def(p.k), st = p.st, x = p.c + .5, y = p.r + .5, dmg = st.dmg * p.mul;
    if (d.kind === 'trap') return setToy(g, p, st, d, dmg);
    const f = pick(g, p, x, y);
    if (!f) return false;
    if (Math.abs(f.x - x) > .1) p.face = f.x < x ? -1 : 1;
    p.atk = 1;
    if (d.kind === 'pulse') {
      area(g, x, y, st.range, st, q => { if (hurt(g, q, dmg, false, st)) effects(g, q, st); });
      fx(g, { k: 'pulse', x, y, r: st.range, pr: d.pr, v: p.v });
      return true;
    }
    const seen = [];
    for (let q = f, i = 0; q && i < st.multi; i++) { fire(g, p, d, st, x, y, dmg, q); seen.push(q); q = i + 1 < st.multi ? pick(g, p, x, y, seen) : null; }
    return true;
  }
  // toys wait on the path until somebody the pet can hurt walks into them; each new one goes where there is the most room
  function setToy(g, p, st, d, dmg) {
    const mine = g.clouds.filter(c => c.trap === p.id);
    if (mine.length >= st.traps) return false;
    if (p.spotR !== st.range) {
      p.spotR = st.range; p.spots = [];
      for (const P of g.paths) for (let q = 1; q < P.len - .5; q += .5) { const o = { d: q }; locate(P, o); if (Math.hypot(o.x - p.c - .5, o.y - p.r - .5) <= st.range) p.spots.push(o); }
    }
    let best = null, room = .3;
    for (const o of p.spots) { let near = 9 - Math.hypot(o.x - p.c - .5, o.y - p.r - .5) * .01; for (const c of g.clouds) if (c.trap) near = Math.min(near, Math.hypot(c.x - o.x, c.y - o.y)); if (near > room) { room = near; best = o; } }
    if (!best) return false;
    if (Math.abs(best.x - p.c - .5) > .1) p.face = best.x < p.c + .5 ? -1 : 1;
    p.atk = 1;
    g.clouds.push({ trap: p.id, pr: d.pr, v: p.v, x: best.x, y: best.y, r: .4, t: 1, max: 1, age: 0, dmg, st });
    return true;
  }
  function stepOn(g, c, dt) { // true once the toy has gone off
    c.age += dt;
    if (c.age < .25) return false;
    let go = false;
    area(g, c.x, c.y, c.r, c.st, f => { if (TP.immune(c.st, f.tr)) hurt(g, f, 0, false, c.st); else go = true; });
    if (!go) return false;
    fx(g, { k: 'burst', x: c.x, y: c.y, r: c.st.splash, pr: c.pr, v: c.v });
    area(g, c.x, c.y, c.st.splash, c.st, f => { if (hurt(g, f, c.dmg, false, c.st)) effects(g, f, c.st); });
    return true;
  }
  function fire(g, p, d, st, x, y, dmg, f) {
    const a = Math.atan2(f.y - y, f.x - x);
    switch (d.kind) {
      case 'beam':
        fx(g, { k: 'beam', x, y, x2: f.x, y2: f.y, pr: d.pr, v: p.v });
        if (hurt(g, f, dmg, st.pierceArmor, st)) effects(g, f, st);
        break;
      case 'chain': {
        const pts = [[x, y]], done = []; let q = f, n = dmg;
        while (q && done.length < st.chain) {
          pts.push([q.x, q.y]); done.push(q); if (hurt(g, q, n, false, st)) effects(g, q, st); n *= .88;
          let next = null, near = CHAIN_JUMP * CHAIN_JUMP;
          for (const o of g.foes) {
            const dd = (o.x - q.x) ** 2 + (o.y - q.y) ** 2;
            if (dd < near && canHit(o, st) && !done.includes(o) && !TP.immune(st, o.tr)) { near = dd; next = o; }
          }
          q = next;
        }
        fx(g, { k: 'chain', x, y, pts, pr: d.pr, v: p.v });
        break;
      }
      case 'ray': { // straight through everyone on the line
        const ux = Math.cos(a), uy = Math.sin(a);
        area(g, x, y, st.range, st, q => {
          const dx = q.x - x, dy = q.y - y, along = dx * ux + dy * uy;
          if (along > 0 && Math.abs(dx * uy - dy * ux) < .5 && hurt(g, q, dmg, false, st)) effects(g, q, st);
        });
        fx(g, { k: 'beam', x, y, x2: x + ux * st.range, y2: y + uy * st.range, pr: d.pr, v: p.v, wide: 1 });
        break;
      }
      case 'roll':
        g.shots.push({ pr: d.pr, v: p.v, x: f.x, y: f.y, a: 0, t: 0, path: f.path, d: Math.min(g.paths[f.path].len, f.d + .5), left: st.roll, seen: [], dmg, st });
        break;
      case 'drop':
        g.shots.push({ pr: d.pr, v: p.v, x: f.x - 1.4, y: f.y - 4, a: Math.atan2(4, 1.4), t: 0, foe: f, tx: f.x, ty: f.y, dmg, st });
        break;
      case 'cloud': {
        const lead = { d: f.stunT > 0 ? f.d : f.d + TP.FOES[f.k].spd * .6 };
        locate(g.paths[f.path], lead);
        g.clouds.push({ x: lead.x, y: lead.y, r: st.cloudR, t: st.cloudT, max: st.cloudT, tick: 0, pr: d.pr, v: p.v, dmg, st });
        break;
      }
      case 'boom':
        g.shots.push({ pr: d.pr, v: p.v, x, y, a, t: 0, boom: 1, ox: x, oy: y, vx: Math.cos(a), vy: Math.sin(a), far: st.range, go: 0, seen: [], dmg, st });
        break;
      default:
        g.shots.push({ pr: d.pr, v: p.v, x, y, a, t: 0, foe: f, tx: f.x, ty: f.y, dmg, st });
    }
  }

  function moveShot(g, s, dt) { // returns true when finished
    s.t += dt;
    const step = (SHOT_SPD[s.pr] || 9) * dt;
    if (s.left !== undefined) { // a ball rolling back up the path
      s.d -= step; s.left -= step; locate(g.paths[s.path], s);
      area(g, s.x, s.y, .55, s.st, f => {
        if (s.seen.includes(f.id)) return;
        s.seen.push(f.id); if (hurt(g, f, s.dmg, false, s.st)) { effects(g, f, s.st); fx(g, { k: 'hit', x: f.x, y: f.y, pr: s.pr, v: s.v }); }
      });
      return s.left <= 0 || s.d <= .4;
    }
    if (s.boom) {
      const was = s.go; s.go += step;
      if (was < s.far && s.go >= s.far) s.seen.length = 0; // turning around: everyone can be hit again
      const at = s.go < s.far ? s.go : 2 * s.far - s.go;
      s.x = s.ox + s.vx * at; s.y = s.oy + s.vy * at;
      area(g, s.x, s.y, .55, s.st, f => {
        if (s.seen.includes(f.id)) return;
        s.seen.push(f.id); if (hurt(g, f, s.dmg, false, s.st)) { effects(g, f, s.st); fx(g, { k: 'hit', x: f.x, y: f.y, pr: s.pr, v: s.v }); }
      });
      return s.go >= 2 * s.far;
    }
    if (s.foe && !s.foe.dead) { s.tx = s.foe.x; s.ty = s.foe.y; }
    const dx = s.tx - s.x, dy = s.ty - s.y, dist = Math.hypot(dx, dy);
    if (dist > step) { s.a = Math.atan2(dy, dx); s.x += dx / dist * step; s.y += dy / dist * step; return false; }
    s.x = s.tx; s.y = s.ty;
    const splash = s.st.splash, land = f => { if (hurt(g, f, s.dmg, false, s.st)) effects(g, f, s.st); };
    if (splash) { area(g, s.x, s.y, splash, s.st, land); fx(g, { k: 'burst', x: s.x, y: s.y, r: splash, pr: s.pr, v: s.v }); }
    else if (!s.foe.dead) { land(s.foe); fx(g, { k: 'hit', x: s.x, y: s.y, pr: s.pr, v: s.v }); }
    return true;
  }

  // ---- hero abilities ----
  // the n places where most foes stand together, counted by health
  function crowds(g, r, n) {
    const left = g.foes.filter(f => !f.dead && f.d >= .4), out = [];
    while (out.length < n && left.length) {
      let best = left[0], top = -1;
      for (const f of left) { let v = 0; for (const o of left) if ((o.x - f.x) ** 2 + (o.y - f.y) ** 2 <= r * r) v += 1 + o.hp / f.max * .1; if (v > top) { top = v; best = f; } }
      const { x, y } = best; out.push([x, y]);
      for (let i = left.length - 1; i >= 0; i--) if ((left[i].x - x) ** 2 + (left[i].y - y) ** 2 <= r * r) left.splice(i, 1);
    }
    return out;
  }
  function secondPower(g, h, pow) {
    const q = TP.HEROSKILLS[h.k][2], b = q.b, at = crowds(g, b.r, b.n || 1);
    if (h.hl < q.at || g.ab2 > 0 || !at.length) return false;
    g.ab2 = q.cd * (1 - sum(g, 'cool2')); h.atk = 1;
    const st = { ...h.st, any: true, see: true, air: true, slow: b.slow || 0, slowT: b.t ? .8 : 3, stun: b.stun || 0, knock: b.knock || 0, big: 1 }, dmg = b.dmg * pow;
    fx(g, { k: 'blast', x: h.c + .5, y: h.r + .5, at, r: b.r, h: h.k, t: b.t || 0 });
    for (const [x, y] of at) {
      if (b.t) g.clouds.push({ x, y, r: b.r, t: b.t, max: b.t, tick: 0, pr: h.k === 'shadow' ? 'smoke' : 'soup', v: h.k === 'shadow' ? '' : h.v, dmg, st });
      else area(g, x, y, b.r, st, f => { hurt(g, f, dmg, true); if (f.dead) return; if (b.slow) chill(f, b.slow, 3); if (b.stun) stun(f, b.stun, true); if (b.knock) { f.shoved = 0; shove(g, f, b.knock); } });
    }
    keep(g.foes, f => f.dead);
    return true;
  }
  TP.useAbility = (g, second) => {
    if (!g.active || g.over) return false;
    const h = g.pets.find(p => p.k === g.hero);
    if (!h) return false;
    const pow = (1 + sum(g, 'power')) * hpScale(g.level, g.wave) * (1 + .155 * (h.hl - 1)), grown = 1 + (h.hl - 1) / 4.5, top = h.hl >= 10;
    if (second) return secondPower(g, h, pow);
    if (g.ab > 0) return false;
    const d = TP.def(h.k);
    const all = g.foes.filter(f => !f.dead);
    g.ab = d.cd * (1 - sum(g, 'cool')); h.atk = 1;
    fx(g, { k: 'ability', x: h.c + .5, y: h.r + .5, ab: d.ab });
    if (d.ab === 'howl') all.forEach(f => { hurt(g, f, 26 * pow, true); if (top) stun(f, 1.5, true); });
    else if (d.ab === 'freeze') all.forEach(f => { stun(f, 2.8 + .5 * grown, true); if (top) hurt(g, f, 22 * pow, true); });
    else if (d.ab === 'charge') { if (top) g.lives = Math.min(g.maxLives, g.lives + 2); all.forEach(f => {
      hurt(g, f, 8 * pow, true);
      f.d = Math.max(0, f.d - (3.2 + .6 * grown) * (TP.FOES[f.k].boss ? .5 : 1)); locate(g.paths[f.path], f);
    }); }
    else if (d.ab === 'strike') g.strikes = { n: top ? 20 : 12, t: 0, dmg: 30 * pow };
    else if (d.ab === 'treats') { earn(g, Math.round(15 + 10 * grown + 2 * g.wave), h.c + .5, h.r + .5); g.rage = top ? 12 : 6; }
    else if (d.ab === 'volley') g.strikes = { n: top ? 24 : 14, t: 0, dmg: 9 * pow, r: .8 };
    else if (d.ab === 'feast') { g.lives = Math.min(g.maxLives, g.lives + (top ? 8 : Math.round(grown))); all.forEach(f => hurt(g, f, 9 * pow, true)); }
    else if (d.ab === 'shrink') all.forEach(f => hurt(g, f, f.hp * (.22 + .1 * grown) * (top ? 1.5 : 1) * (TP.FOES[f.k].boss ? .4 : 1), true));
    else if (d.ab === 'blaze') g.strikes = { n: top ? 20 : 10, t: 0, dmg: 3.4 * pow, all: 1, gap: .5 };
    keep(g.foes, f => f.dead);
    return true;
  };

  // ---- main loop ----
  function keep(list, gone) { let n = 0; for (let i = 0; i < list.length; i++) if (!gone(list[i])) list[n++] = list[i]; list.length = n; }

  TP.step = (g, dt) => {
    g.t += dt;
    for (const p of g.pets) if (p.atk > 0) p.atk = Math.max(0, p.atk - dt * 3.5);
    if (g.over) return;
    if (!g.active) { // the next wave comes by itself once somebody is on patrol
      if (g.auto && (g.pets.length || g.wave) && (g.next -= dt) <= 0) TP.startWave(g);
      return;
    }
    g.wt += dt;
    if (g.ab > 0) g.ab = Math.max(0, g.ab - dt);
    if (g.ab2 > 0) g.ab2 = Math.max(0, g.ab2 - dt);
    if (g.rage > 0) g.rage = Math.max(0, g.rage - dt);
    while (g.qi < g.queue.length && g.queue[g.qi].at <= g.wt) { const e = g.queue[g.qi++]; spawn(g, e.k, e.path, 0, e.tr); }

    for (let fi = 0, fn = g.foes.length; fi < fn; fi++) { // fn is fixed: whoever a boss calls moves from the next step
      const f = g.foes[fi], F = TP.FOES[f.k];
      if (f.hit > 0) f.hit = Math.max(0, f.hit - dt);
      if (f.rest > 0) f.rest -= dt;
      if (f.ping > 0) f.ping -= dt;
      if (f.shoved > 0) f.shoved -= dt;
      if (f.slowT > 0) f.slowT = Math.max(0, f.slowT - dt);
      if (f.stunT > 0) f.stunT = Math.max(0, f.stunT - dt);
      else {
        f.d += F.spd * TP.pace(g.level) * (f.dash > 0 ? 3.6 : 1) * (f.slowT > 0 ? 1 - f.slow : 1) * dt;
        locate(g.paths[f.path], f);
      }
      if (F.boss) bossActs(g, f, F, dt);
      if (F.heal && (f.healCd -= dt) <= 0) {
        f.healCd += 1; let any = false;
        for (const o of g.foes) {
          if (o === f || o.dead || o.hp >= o.max || (o.x - f.x) ** 2 + (o.y - f.y) ** 2 > F.healR * F.healR) continue;
          o.hp = Math.min(o.max, o.hp + o.max * F.heal * (TP.FOES[o.k].boss ? .2 : 1)); any = true;
        }
        if (any) fx(g, { k: 'heal', x: f.x, y: f.y, r: F.healR });
      }
      if (f.d >= g.paths[f.path].len) {
        const kept = Math.min(g.guard, F.hurt), n = F.hurt - kept; g.guard -= kept; f.dead = true; g.lives = Math.max(0, g.lives - n);
        fx(g, n ? { k: 'leak', x: f.x, y: f.y, n } : { k: 'kept', x: f.x, y: f.y });
      }
    }
    if (g.lives <= 0) {
      keep(g.foes, f => f.dead);
      g.over = -1; g.active = false; g.rage = 0; g.strikes = null;
      fx(g, { k: 'lose', x: TP.W / 2, y: TP.H / 2 });
      return;
    }

    for (const p of g.pets) {
      if (p.hide > 0) { p.hide -= dt; continue; }
      const kind = TP.def(p.k).kind;
      if (kind === 'aura') continue;
      if (kind === 'coin') {
        if ((p.cd -= dt) <= 0 && p.pays < K.coinPays) { p.cd += p.st.every; p.pays++; p.atk = 1; earn(g, p.st.coin, p.c + .5, p.r + .5, p.v); }
        continue;
      }
      p.cd -= (g.rage > 0 ? dt * 2 : dt) * p.haste;
      if (p.cd <= 0) p.cd = attack(g, p) ? p.cd + 1 / p.st.rate : .05;
    }
    keep(g.shots, s => moveShot(g, s, dt));
    keep(g.clouds, c => {
      if (c.trap) return stepOn(g, c, dt);
      c.t -= dt; c.tick -= dt;
      if (c.tick <= 0) { c.tick += CLOUD_TICK; area(g, c.x, c.y, c.r, c.st, f => { if (hurt(g, f, c.dmg, false, c.st)) effects(g, f, c.st); }); }
      return c.t <= 0;
    });
    const q = g.strikes;
    if (q && (q.t -= dt) <= 0) {
      let f = null;
      const n = g.foes.length; // splits join later
      if (q.all) { for (let i = 0; i < n; i++) if (!g.foes[i].dead) { fx(g, { k: 'hit', x: g.foes[i].x, y: g.foes[i].y, pr: 'flame' }); hurt(g, g.foes[i], q.dmg, true); } }
      else if (q.r) { // cannonballs walk through the crowd
        const o = n && g.foes[(q.n * 7) % n];
        if (o) { const { x, y } = o; fx(g, { k: 'burst', x, y, r: q.r, pr: 'cannon' }); for (let i = 0; i < n; i++) { const e = g.foes[i]; if (!e.dead && Math.hypot(e.x - x, e.y - y) <= q.r) hurt(g, e, q.dmg, true); } }
      } else for (const o of g.foes) if (!o.dead && (!f || o.hp > f.hp)) f = o;
      if (f) { fx(g, { k: 'burst', x: f.x, y: f.y, r: .6, pr: 'shuriken' }); hurt(g, f, q.dmg, true); }
      q.t += q.gap || .12;
      if (--q.n <= 0) g.strikes = null;
    }
    keep(g.foes, f => f.dead);

    if (g.qi >= g.queue.length && !g.foes.length) {
      let bonus = K.bonus0 + K.bonusWave * g.wave + sum(g, 'wave'); const mend = TP.trickMax(g.tricks, 'mend');
      if (mend && (g.wave + 1) % mend === 0) g.lives = Math.min(g.maxLives, g.lives + 1);
      for (const p of g.pets) { bonus += p.st.bonus; if (p.st.life) g.lives = Math.min(g.maxLives, g.lives + p.st.life); }
      g.active = false; g.wave++; g.coins += bonus; g.rage = 0; g.strikes = null; g.next = K.rest;
      g.shots.length = g.clouds.length = 0;
      fx(g, { k: 'waveEnd', x: TP.W / 2, y: TP.H / 2, n: g.wave, bonus });
      if (g.wave >= g.waves) { g.over = 1; fx(g, { k: 'win', x: TP.W / 2, y: TP.H / 2 }); }
    }
  };

  if (typeof module !== 'undefined') module.exports = TP;
})(typeof window !== 'undefined' ? window : globalThis);
