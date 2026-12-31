// Makes the paths of levels 4 to 100 and writes js/levels.js. Same seed, same levels.
// Do not rerun after release without a reason: saved games remember where pets stand.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const TP = createRequire(import.meta.url)('../js/data.js'), W = 9, H = 11;
const rnd = TP.rng(20261231), R = n => Math.floor(rnd() * n), key = (c, r) => c + ',' + r;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]], inside = (c, r) => c >= 0 && c < W && r >= 0 && r < H;
function corners(cells) { const out = [cells[0]]; for (let i = 1; i < cells.length - 1; i++) { const [a, b, c] = [cells[i - 1], cells[i], cells[i + 1]]; if (b[0] - a[0] !== c[0] - b[0] || b[1] - a[1] !== c[1] - b[1]) out.push(b); } out.push(cells[cells.length - 1]); return out; }
function entry() { const s = R(4); return s === 0 ? [[-1, R(10)], [1, 0]] : s === 1 ? [[9, R(10)], [-1, 0]] : [[R(9), -1], [0, 1]]; }

// One road over a board that may already hold others. occ says what lies on a cell: h or v for a straight piece, c corner, x crossing, e end.
// Roads keep a cell of grass between them, except where they cross at a right angle or (join) meet another road for good.
function road(occ, start, dir, { want, join, from = 0 }) {
  const cells = [start]; let [c, r] = start, d = dir, cross = 0;
  const straight = (x, y, d) => occ.get(key(x, y)) === (d[0] ? 'v' : 'h');
  const beside = (x, y, a, b, d) => DIRS.some(q => { const X = x + q[0], Y = y + q[1]; return occ.has(key(X, Y)) && !(X === a && Y === b) && !(q[0] === d[0] && q[1] === d[1] && straight(X, Y, d)); });
  const hop = (x, y, d) => { const X = x + d[0], Y = y + d[1]; return straight(x, y, d) && inside(X, Y) && !occ.has(key(X, Y)) && !beside(X, Y, x, y, d); };
  const room = q => { let m = 0, x = c + q[0], y = r + q[1]; while (inside(x, y) && !occ.has(key(x, y)) && !beside(x, y, x - q[0], y - q[1], q)) { m++; x += q[0]; y += q[1]; } if (inside(x, y) && m > 0 && hop(x, y, q)) m += 5; return m; };
  for (let turn = 0; turn < 40; turn++) {
    let n = 2 + R(6), moved = 0;
    for (;;) {
      const x = c + d[0], y = r + d[1], k = key(x, y);
      if (!inside(x, y)) break;
      if (occ.has(k)) {
        if (join && cells.length >= from && join.has(k) && straight(x, y, d)) { cells.push([x, y]); return { cells, met: k, cross }; }
        if (!hop(x, y, d)) return null;
        occ.set(k, 'x'); cells.push([x, y]); cross++; c = x + d[0]; r = y + d[1];
        cells.push([c, r]); occ.set(key(c, r), d[0] ? 'h' : 'v'); moved += 2; n = Math.max(n, moved + (rnd() < .5 ? 0 : 1)); continue;
      }
      if (beside(x, y, c, r, d)) break;
      const ahead = occ.has(key(x + d[0], y + d[1]));
      if (moved >= n && !ahead && turn) break;
      if (ahead && !hop(x + d[0], y + d[1], d) && !(join && cells.length + 1 >= from && join.has(key(x + d[0], y + d[1])))) break;
      cells.push([x, y]); occ.set(k, d[0] ? 'h' : 'v'); c = x; r = y; moved++;
      if (!ahead && moved >= n && moved >= 2) break;
    }
    if (moved < 2) return null;
    if (want && cells.length >= want && occ.get(key(c, r)) !== 'x' && r >= 2) { occ.set(key(c, r), 'e'); return { cells, cross }; }
    const side = (d[0] ? [[0, 1], [0, -1]] : [[1, 0], [-1, 0]]).map(q => [room(q), q]).filter(q => q[0] >= 2);
    if (!side.length) return null;
    occ.set(key(c, r), 'c'); d = side.length > 1 && rnd() * (side[0][0] + side[1][0]) > side[0][0] ? side[1][1] : side[0][1];
  }
  return null;
}
const bends = p => corners(p).length - 2, last = p => p[p.length - 1], gap = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const far = (e, all) => all.every(o => gap(e[0], o) >= 5);
// the kinds of map. Ideas borrowed from the genre: long bends, crossings, several entrances, forks, separate bowls
const KIND = {
  long()  { const w = road(new Map(), ...entry(), { want: 36 + R(12) }); return w && !w.cross && bends(w.cells) >= 8 ? [w.cells] : null; },
  cross() { const w = road(new Map(), ...entry(), { want: 36 + R(14) }); return w && w.cross >= 1 && bends(w.cells) >= 7 ? [w.cells] : null; },
  knot()  { const w = road(new Map(), ...entry(), { want: 40 + R(14) }); return w && w.cross >= 2 && bends(w.cells) >= 8 ? [w.cells] : null; },
  merge(n = 1) {
    const occ = new Map(), a = road(occ, ...entry(), { want: 24 + R(12) }); if (!a || bends(a.cells) < 5) return null;
    const out = [a.cells];
    for (let i = 0; i < n; i++) {
      const e = entry(); if (!far(e, out.map(p => p[0]))) return null;
      const b = road(occ, ...e, { join: new Set(a.cells.slice(5, -2).map(c => key(...c))), from: n > 1 ? 6 : 11 }); if (!b || !b.met) return null;
      out.push([...b.cells, ...a.cells.slice(a.cells.findIndex(c => key(...c) === b.met) + 1)]);
    }
    return out.every(p => p.length >= 18 && bends(p) >= 4) ? out : null;
  },
  three() { return KIND.merge(2); },
  split() {
    const occ = new Map(), a = road(occ, ...entry(), { want: 30 + R(14) }); if (!a || a.cross || bends(a.cells) < 6) return null;
    const i = 3 + R(8), p = a.cells[i], o = occ.get(key(...p)); if (o !== 'h' && o !== 'v') return null;
    const d = o === 'h' ? [0, rnd() < .5 ? 1 : -1] : [rnd() < .5 ? 1 : -1, 0], x = p[0] + d[0], y = p[1] + d[1]; if (!inside(x, y) || occ.has(key(x, y))) return null;
    occ.set(key(...p), 'c'); const b = road(occ, p, d, { join: new Set(a.cells.slice(i + 8, -2).map(c => key(...c))), from: 6 }); if (!b || !b.met) return null;
    const all = [...a.cells.slice(0, i), ...b.cells, ...a.cells.slice(a.cells.findIndex(c => key(...c) === b.met) + 1)];
    return all.length >= 20 && Math.abs(all.length - a.cells.length) <= 14 ? [a.cells, all] : null;
  },
  bowls() {
    const occ = new Map(), a = road(occ, ...entry(), { want: 20 + R(12) }), e = entry(); if (!a || !far(e, [a.cells[0]])) return null;
    const b = road(occ, ...e, { want: 20 + R(12) }); if (!b || a.cross + b.cross < 1) return null;
    return gap(last(a.cells), last(b.cells)) >= 5 && Math.abs(a.cells.length - b.cells.length) <= 7 && bends(a.cells) + bends(b.cells) >= 8 ? [a.cells, b.cells] : null;
  },
};
const sig = ps => { const s = new Set(); ps.forEach(p => p.forEach(c => { if (inside(...c)) s.add(key(...c)); })); return s; };
const flip = s => new Set([...s].map(k => { const [c, r] = k.split(',').map(Number); return key(8 - c, r); }));
const alike = (a, b) => { let n = 0; for (const k of a) if (b.has(k)) n++; return n / (a.size + b.size - n); };
const pools = {}; let worst = 0; const taken = [];
for (const k in KIND) { const out = pools[k] = []; for (let i = 0; i < 400000 && out.length < 1500; i++) { const p = KIND[k](); if (p) { const s = sig(p); if (s.size >= 36 && s.size <= 56) out.push({ p, s, f: flip(s), m: 0 }); } } }
console.log('pools', Object.entries(pools).map(([k, p]) => k + ' ' + p.length).join(', '));
function take(kind) { // the map least like the ones chosen so far
  const P = pools[kind]; let b = 0; P.forEach((q, i) => { if (q.m < P[b].m) b = i; });
  const [q] = P.splice(b, 1); worst = Math.max(worst, q.m); taken.push(q);
  for (const O of Object.values(pools)) for (const o of O) o.m = Math.max(o.m, alike(o.s, q.s), alike(o.s, q.f));
  return JSON.stringify(q.p.map(corners));
}
const early = ['long', 'cross', 'merge', 'long', 'cross', 'bowls', 'split', 'merge', 'bowls'].map(take); // levels 4 to 12
const SLOTS = ['long', 'cross', 'merge', 'split', 'knot', 'bowls', 'long', 'merge', 'cross', 'three', 'bowls'], ODD = { 3: 'knot', 6: 'split', 8: 'three' }; // every second world shuffles a few
const rows = []; for (let i = 0; i < 88; i++) { const s = i % 11, w = i / 11 | 0; rows.push(take((w % 2 && ODD[s]) || SLOTS[s])); }
[rows[5], rows[10]] = [rows[10], rows[5]]; // level 23 is long, so it gets the longer roads
// two short roads to two bowls are too much this early, and for the boss on 45: swap them with calmer maps
[early[5], rows[8]] = [rows[8], early[5]]; [early[8], rows[25]] = [rows[25], early[8]]; [rows[5], rows[23]] = [rows[23], rows[5]]; [rows[32], rows[33]] = [rows[33], rows[32]];
const file = new URL('../js/levels.js', import.meta.url);
writeFileSync(file, `// Treat Patrol: worlds 5 to 12 and levels 13 to 100. Load after data.js. The paths come from tools/make-levels.mjs.
(function (root) {
  const TP = (root.TP = root.TP || {});
  if (!TP.PETS && typeof require !== 'undefined') Object.assign(TP, require('./data.js'));
  // tex and road pick the ground and path style; like = foe traits and waves this world is fond of
  const worlds = [
    { id:'autumn', n:'Autumn woods', g1:'#f3cd78', g2:'#edc168', path:'#c99763', edge:'#8c5a35', deco:'#c9762f', sky:'#f6d9a0', tex:'yard',  road:'gravel', like:['sneaky'],            waves:['rush','armor'],
      names:['Leaf pile','Acorn alley','Two trails','Pumpkin patch','Foggy hollow','Harvest moon','Squirrel run','Mossy fork','Crunchy path','Mushroom ring','Old oak'] },
    { id:'desert', n:'Sunny desert', g1:'#f8cb8a', g2:'#f3be78', path:'#fcebc4', edge:'#c98a4b', deco:'#d08c48', sky:'#ffe0b0', tex:'beach', road:'gravel', like:['metal'],             waves:['heavy','basic'],
      names:['Warm sand','Cactus bend','Dry river','Lizard lane','Hot rocks','Dust storm','Lost oasis','Twin dunes','Mirage','Canyon meet','Sun temple'] },
    { id:'farm',   n:'Happy farm',   g1:'#c9df74', g2:'#bdd565', path:'#c4925f', edge:'#7d5232', deco:'#6fa03c', sky:'#b4e4f2', tex:'yard',  road:'gravel', like:['muffled'],           waves:['rush','swarm'],
      names:['Morning chores','Hay maze','Muddy boots','Sunflower row','Duck pond','Barn dance','Tractor loop','Apple cart','Corn field','Milk run','County fair'] },
    { id:'candy',  n:'Candy town',   g1:'#ffd9e2', g2:'#ffcbd8', path:'#fff6e3', edge:'#d98aa0', deco:'#f07f9c', sky:'#ffe6ee', tex:'snow',  road:'slabs',  like:['shiny'],             waves:['air','swarm'],
      names:['Sugar street','Gumdrop hill','Sprinkle split','Lollipop lane','Fizzy falls','Cake walk','Toffee twist','Jelly junction','Mint corner','Syrup streams','Candy castle'] },
    { id:'toys',   n:'Toy room',     g1:'#abd9ec', g2:'#9ccfe6', path:'#ffe39a', edge:'#d99b3c', deco:'#4b94b8', sky:'#d8eff8', tex:'plain', road:'slabs',  like:['metal','muffled'],   waves:['basic','armor'],
      names:['Block town','Marble run','Train tracks','Puzzle piece','Under the bed','Robot parade','Crayon curve','Teddy crossing','Card house','Race day','Toy box'] },
    { id:'reef',   n:'Coral reef',   g1:'#7fd0d8', g2:'#70c5d0', path:'#f9e8bf', edge:'#c9a05e', deco:'#2f8fa6', sky:'#4aa9bd', tex:'beach', road:'gravel', like:['frosty'],            waves:['swarm','clinic'],
      names:['Shallow end','Bubble bend','Split current','Clam cove','Kelp forest','Whale song','Pearl path','Tide twins','Sunken ship','Eel alley','Deep blue'] },
    { id:'ember',  n:'Ember caves',  g1:'#a98795', g2:'#9d7b8a', path:'#f7c595', edge:'#5b3a48', deco:'#ff8a4c', sky:'#5a3d4e', tex:'plain', road:'slabs',  like:['muffled','sneaky'],  waves:['heavy','storm'],
      names:['Cave mouth','Glow worm way','Forked tunnel','Crystal bend','Warm stones','Bat bridge','Lava loop','Echo chamber','Coal cart','Magma meet','Dragon nap'] },
    { id:'moon',   n:'Paw moon',     g1:'#c4c1e6', g2:'#b7b4dd', path:'#f6f1ff', edge:'#7f7ab5', deco:'#8b86c4', sky:'#3a3868', tex:'snow',  road:'dash',   like:['sneaky','shiny'],    waves:['storm','air','clinic'],
      names:['Soft landing','Crater walk','Twin orbits','Moon cheese','Star dust','Rocket yard','Dark side','Comet trail','Zero gravity','Last signal','Vroom King returns'] },
  ];
  const waves = [14, 15, 16, 18, 20, 22, 18, 20, 22, 24, 28];
  const early = [ // levels 4 to 12
    ${early.join(',\n    ')},
  ];
  early.forEach((p, i) => { TP.LEVELS[3 + i].paths = p; });
  const paths = [
    ${rows.join(',\n    ')},
  ];
  worlds.forEach((W, i) => {
    TP.WORLDS.push(W);
    W.names.forEach((n, s) => TP.LEVELS.push({ n, w: 4 + i, slot: s, waves: waves[s] + (s > 0 && i > 3 ? 2 : 0), paths: paths[i * 11 + s] }));
  });
  // one map page each: the first trail crosses four worlds, then every world has its own
  TP.MAPS = [{ n: 'Home trail', from: 0, to: 11, worlds: [0, 1, 2, 3] }, ...worlds.map((W, i) => ({ n: W.n, from: 12 + i * 11, to: 22 + i * 11, worlds: [4 + i] }))];
  if (typeof module !== 'undefined') module.exports = TP;
})(typeof window !== 'undefined' ? window : globalThis);
`);
console.log('most alike pair', worst.toFixed(2));
