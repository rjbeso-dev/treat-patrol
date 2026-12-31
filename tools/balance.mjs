// Headless balance check: node tools/balance.mjs [--pets] [--waves]
import { createRequire } from 'module';
import assert from 'node:assert';
const require = createRequire(import.meta.url);
require('../js/data.js'); require('../js/levels.js'); require('../js/skills.js'); require('../js/tricks.js'); require('../js/engine.js');
const TP = globalThis.TP, DT = 1 / 60;
const unlocked = (set, level) => Object.keys(set).filter(k => set[k].u <= level);

// strongest five by role that a player could own at this level
export function teamFor(level) {
  const have = unlocked(TP.PETS, level);
  const pick = ['mochi', 'pixel', 'salem', 'nori', 'duchess', 'mango', 'storm', 'pepper', 'duke', 'latte', 'biscuit'].filter(k => have.includes(k));
  const core = ['pixel', 'salem', 'biscuit'].filter(k => have.includes(k));
  return [...new Set([...core, ...pick.reverse()])].slice(0, 5);
}
// a second sensible team for the later levels: one pet of every attack type
export const MIXED = ['pixel', 'salem', 'pepper', 'mango', 'storm'];
export const teamsFor = level => (level < 12 ? [teamFor(level)] : [teamFor(level), MIXED]);
export const heroFor = level => unlocked(TP.HEROES, level).pop();

function samples(g) { // points along every path
  return g.paths.flatMap(P => {
    const out = [];
    for (let i = 1; i < P.pts.length; i++) {
      const [x1, y1] = P.pts[i - 1], [x2, y2] = P.pts[i], n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) * 2;
      for (let j = 0; j < n; j++) out.push([x1 + (x2 - x1) * j / n, y1 + (y2 - y1) * j / n]);
    }
    return out;
  });
}
// tiers a steady player has learned by each level
export function ownFor(level) { const t = level < 1 ? 1 : level < 4 ? 2 : level < 8 ? 3 : level < 16 ? 4 : 5; return Object.fromEntries(Object.keys(TP.SKILLS).map(k => [k, [t, t]])); }
// tricks a steady player owns by each level: about 2.5 stars a level, spread over the trees from the top down
const PLAN = [0, 1, 3, 5, 2, 4], known = {};
export function tricksFor(level) {
  if (known[level]) return known[level];
  const points = Math.floor(level * 1.7), own = [];
  for (;;) {
    let best = null;
    for (const [i, t] of PLAN.entries()) for (const id of TP.TREES[t].list) if (TP.trickState(own, id, points) === 'ok') { const v = TP.TRICKS[id].r * 10 + i; if (!best || v < best[0]) best = [v, id]; }
    if (!best) return (known[level] = own); own.push(best[1]);
  }
}
function upcoming(g) { // what the next waves are made of, by weight
  const out = [];
  for (let w = g.wave; w < Math.min(g.waves, g.wave + 5); w++) for (const q of TP.waveInfo(g.level, w)) out.push({ tr: q.tr, air: !!TP.FOES[q.k].air, big: !!TP.FOES[q.k].boss || q.k === 'vacuum', m: q.n * TP.FOES[q.k].hp * (w === g.wave ? 1.5 : 1) });
  const sum = out.reduce((a, q) => a + q.m, 0); out.forEach(q => { q.m /= sum; });
  return out;
}
const hurts = (s, q) => (s.air || !q.air) && (s.see || !q.tr.includes('sneaky')) && !TP.immune(s, q.tr);
function worth(g, k, s, cover, next) {
  if (!s.dmg) return 0;
  const kind = TP.def(k).kind, crowd = kind === 'pulse' ? 2.2 : kind === 'chain' ? 1 + (s.chain - 1) * .45 : kind === 'cloud' ? s.cloudT * 2 * (.8 + s.cloudR) * .75 : kind === 'boom' ? 3.2 : kind === 'ray' ? 1.9 : kind === 'roll' ? 1.2 + s.roll * .25 : kind === 'trap' ? 1.6 + s.splash : 1 + s.splash * 1.5;
  const control = 1 + s.slow * .5 + s.stun * .5 + s.knock * .4;
  let share = 0; for (const q of next) if (hurts(s, q)) share += q.m * q.need * (q.big ? s.big : 1);
  return s.dmg * s.rate * crowd * Math.sqrt(s.multi) * (s.multi > 1 ? 1.15 : 1) * control * cover * share / g.paths.length;
}
function choose(g, pts, o) {
  const memo = pts.memo || (pts.memo = new Map());
  const cover = (c, r, range) => { const id = c + ',' + r + ',' + range; let n = memo.get(id); if (n === undefined) { n = pts.reduce((n, p) => n + ((p[0] - c - .5) ** 2 + (p[1] - r - .5) ** 2 <= range * range), 0); memo.set(id, n); } return n; };
  const count = {}; for (const p of g.pets) count[p.k] = (count[p.k] || 0) + 1;
  const next = upcoming(g), opts = [], cells = [];
  const total = g.pets.reduce((n, p) => n + p.st.dmg * p.st.rate, 1);
  for (const q of next) { const have = g.pets.reduce((n, p) => n + (hurts(p.st, q) ? p.st.dmg * p.st.rate : 0), 0) / total; q.need = o.blind ? 1 : 1 + 4 * Math.max(0, .5 - have); }
  const heroIn = g.pets.some(p => p.k === g.hero);
  // spots are fixed for a level apart from the pets in them, so the open ones are worked out once
  const open = pts.open || (pts.open = (() => { const out = [], pets = g.pets; g.pets = []; for (let r = 0; r <= TP.H - 1; r += .25) for (let c = 0; c <= TP.W - 1; c += .25) if (TP.freeCell(g, c, r)) out.push([c, r, cover(c, r, 2.3)]); g.pets = pets; return out.sort((a, b) => b[2] - a[2]); })());
  for (const q of open) if (!g.pets.some(p => Math.hypot(p.c - q[0], p.r - q[1]) < 2 * TP.FOOT - .001)) cells.push(q);
  for (const k of heroIn ? g.team : [g.hero]) {
    const d = TP.def(k), st = TP.stats(k, null, g.tricks), price = TP.petCost(g, k);
    if (d.kind === 'coin') { if (!count[k] && g.wave < g.waves / 2 && g.pets.length > 3) { const e = cells[cells.length - 1]; opts.push({ k, c: e[0], r: e[1], cost: price, v: 1e4 }); } continue; }
    if (d.kind === 'aura') {
      if (g.pets.length < 6 || count[k]) continue;
      let best = null;
      for (const [c, r] of cells.filter((q, i) => i % 4 === 0)) { const v = g.pets.reduce((n, p) => n + (p.st.dmg && Math.hypot(p.c - c, p.r - r) <= d.range ? worth(g, p.k, p.st, cover(p.c, p.r, p.st.range), next) : 0), 0) * d.buff; if (!best || v > best.v) best = { k, c, r, cost: price, v }; }
      if (best) opts.push(best); continue;
    }
    let best = null;
    for (const [c, r] of cells.slice(0, 24)) { const v = worth(g, k, st, cover(c, r, d.range), next); if (!best || v > best.v) best = { k, c, r, cost: price, v }; }
    if (!best) continue;
    best.v *= (o.only ? (k === o.only ? 3 : 1) : 1 / (1 + .3 * (count[k] || 0))) * (k === 'pixel' && !count.pixel && g.wave ? 2.5 : 1);
    opts.push(best);
  }
  if (!o.noUpgrades) for (const p of g.pets) {
    if (TP.isHero(p.k) || !p.st.dmg) continue;
    const now = worth(g, p.k, p.st, cover(p.c, p.r, p.st.range), next);
    for (const path of o.path === undefined ? [0, 1] : [o.path]) for (let ahead = 1; ahead <= (o.ahead || 5); ahead++) { // looks up the whole path
      const up = p.up.slice(); let cost = 0, ok = true;
      for (let i = 0; i < ahead; i++) { if (!TP.tierOpen(up, path) || g.own[p.k][path] <= up[path]) { ok = false; break; } cost += TP.stepCost(g, p.k, path, up[path]); up[path]++; }
      if (!ok) break;
      const n = TP.stats(p.k, up, g.tricks); opts.push({ p, path, cost: TP.upgradeCost(g, p, path), full: cost, v: worth(g, p.k, n, cover(p.c, p.r, n.range), next) - now });
    }
  }
  return opts.sort((a, b) => b.v / Math.max(1, b.full || b.cost) - a.v / Math.max(1, a.full || a.cost));
}
const cover = (g, pts, p) => pts.filter(q => (q[0] - p.c - .5) ** 2 + (q[1] - p.r - .5) ** 2 <= p.st.range ** 2).length;
function spend(g, pts, o) {
  for (let guard = 0; guard < 40; guard++) {
    if (o.maxPets && g.pets.length >= o.maxPets) return;
    const opts = choose(g, pts, o), top = opts[0];
    if (!top || top.v <= 0) return;
    // save up for the best idea when it is nearly affordable
    if (o.focus && g.pets.length > o.focus && !g.leaked) { // a player who saves up for one legend after another
      const p = g.pets.filter(p => p.st.dmg && !TP.isHero(p.k) && Math.max(...p.up) < TP.TIERS).map(p => [Math.max(...p.up) * 1e6 + p.st.dmg * p.st.rate * cover(g, pts, p), p]).sort((a, b) => b[0] - a[0])[0];
      const q = p && opts.filter(x => x.p === p[1]).sort((a, b) => b.v - a.v)[0];
      if (q) { if (q.cost > g.coins) return; assert(TP.upgrade(g, q.p, q.path)); continue; }
    }
    const act = top.cost <= g.coins ? top : top.cost > g.coins * 1.6 ? opts.find(x => x.cost <= g.coins) : null;
    if (!act) return;
    if (act.p) assert(TP.upgrade(g, act.p, act.path));
    else { const p = TP.place(g, act.k, act.c, act.r); assert(p); if (act.k === 'salem' || act.k === 'queen') p.mode = 'strong'; }
  }
}
export function play(level, diff, o = {}) {
  const g = TP.newGame({ level, diff, team: o.team || teamFor(level), hero: o.hero || heroFor(level), own: o.own || ownFor(level), tricks: o.tricks || tricksFor(level) }), pts = samples(g);
  let busy = 0, peak = 0, longest = 0;
  const log = [];
  while (!g.over) {
    spend(g, pts, o);
    const run = TP.saveRun(g);
    if (o.check) {
      const twin = TP.newGame({ run: JSON.parse(JSON.stringify(run)), own: g.own, tricks: g.tricks });
      assert.deepStrictEqual(TP.saveRun(twin), run, 'save round trip');
    }
    assert(TP.startWave(g)); assert(!TP.startWave(g), 'no double start');
    if (o.check) assert.deepStrictEqual(TP.saveRun(g), run, 'mid wave save');
    const before = g.lives, t0 = busy;
    let i = 0; if (o.fast && g.lives < g.maxLives * .5) return { won: false, lives: 0 };
    while (g.active) {
      TP.step(g, DT); busy += DT; g.fx.length = 0;
      if (++i % 120 === 0 && g.active) {
        spend(g, pts, o);
        const danger = g.foes.some(f => g.paths[f.path].len - f.d < 9);
        if (!o.noAbility && g.ab <= 0 && (danger || g.foes.length > 10)) TP.useAbility(g);
        if (!o.noAbility && !o.oneSkill && g.ab2 <= 0 && (danger || g.foes.length > 10)) TP.useAbility(g, true);
        if (o.levels) o.levels[g.wave] = TP.heroLevel(g.hxp);
      }
      if (o.check) {
        assert(g.coins >= 0 && Number.isFinite(g.coins + g.lives), 'coins');
        for (const f of g.foes) assert(Number.isFinite(f.x + f.y + f.hp + f.d + f.dir) && f.hp > 0, 'foe ' + JSON.stringify(f));
        for (const s of g.shots) assert(Number.isFinite(s.x + s.y + s.a), 'shot');
      }
      peak = Math.max(peak, g.foes.length);
      assert(i < 60 * 300, `wave ${g.wave} on level ${level + 1} never ends`);
    }
    longest = Math.max(longest, busy - t0);
    log.push(before - g.lives); g.leaked = before > g.lives;
    if (o.each && g.over >= 0) o.each(g, g.wave - 1); // the campaign tool pays xp here
  }
  return { won: g.over === 1, lives: g.lives, max: g.maxLives, stars: g.over === 1 ? TP.stars(g) : 0, min: (busy + g.waves * 4) / 60, wave: g.wave, waves: g.waves, peak, longest, log, g };
}
// how much tougher foes could be before this setup loses: a smooth measure of strength
export function margin(level, o = {}) {
  const D = TP.DIFF[1], keep = D.hp, lo = .5, step = 1.15; let wins = 0;
  for (let i = 0; i < 14; i++) { D.hp = lo * step ** i; wins += play(level, 1, o).won; }
  D.hp = keep; return lo * step ** (wins - .5);
}
// the same measure by halving: far fewer games, good enough to fit with (the full table checks the result)
export function quick(level, o) {
  const D = TP.DIFF[1], keep = D.hp; let a = .5, b = 3.5;
  for (let i = 0; i < 5; i++) { const m = Math.sqrt(a * b); D.hp = m; if (play(level, 1, o).won) a = m; else b = m; }
  D.hp = keep; return Math.sqrt(a * b);
}
const args = process.argv[1]?.endsWith('balance.mjs') ? process.argv.slice(2) : ['--none'];
if (args.includes('--none')) { /* imported as a module */ }
else if (args.includes('--fit')) { // finds the hp trim that leaves each level the headroom we want
  // --fit from to   (level numbers, so parts can run side by side)
  const n = args.filter(x => /^\d+$/.test(x)).map(Number), from = (n[0] || 1) - 1, to = n[1] || 100;
  const want = TP.headroom;
  const out = {};
  for (let l = from; l < to; l++) { let v = TP.TUNE.lvl[l] || 2; let team, focus; for (let i = 0; i < 3; i++) {
    TP.TUNE.lvl[l] = v; let m;
    const hero = l < 12 ? heroFor(l) : 'shadow'; // later heroes are a reward, so levels do not ask for them
    if (i) m = quick(l, { team, hero, focus }); else { const all = teamsFor(l).flatMap(t => (l < 20 ? [0] : [0, 8]).map(f => [quick(l, { team: t, hero, focus: f }), t, f])).sort((a, b) => b[0] - a[0]); [m, team, focus] = all[0]; }
    v = Math.max(.3, v * m / want(l));
  } out[l] = +v.toFixed(2); }
  console.log(JSON.stringify(out));
}
else if (args.includes('--waves')) for (let l = 0; l < TP.LEVELS.length; l++) { console.log(`Level ${l + 1}`); for (let w = 0; w < TP.LEVELS[l].waves; w++) console.log('  ', w + 1, TP.waveInfo(l, w).map(q => `${q.n} ${q.tr.join('+')} ${q.k}`).join(', ')); }
else if (args.includes('--pets')) {
  for (const level of [8, 11]) {
    console.log(`Level ${level + 1}: tolerated hp with mochi, pixel and mostly the named pet`);
    for (const k of Object.keys(TP.PETS)) console.log('  ', k.padEnd(9), margin(level, { team: [...new Set(['mochi', 'pixel', k])], hero: 'captain', only: TP.PETS[k].dmg ? k : undefined }).toFixed(2));
    console.log('  heroes'); for (const h of Object.keys(TP.HEROES)) console.log('  ', h.padEnd(9), margin(level, { hero: h }).toFixed(2), 'no ability', margin(level, { hero: h, noAbility: true }).toFixed(2));
  }
} else {
  const cell = r => `${r.won ? '*'.repeat(r.stars).padEnd(3) : 'L' + String(r.wave).padEnd(2)} ${String(r.lives).padStart(2)}/${r.max} ${r.min.toFixed(1)}m`;
  console.log('level                Cozy            Playful         Zoomies         lazy bot   margin  peak  longest  playful leaks');
  const n = args.filter(x => /^\d+$/.test(x)).map(Number); // node tools/balance.mjs 13 23
  for (let l = (n[0] || 1) - 1; l < (n[1] || 100); l++) {
    const best = d => teamsFor(l).map(team => play(l, d, { check: true, team })).sort((a, b) => b.lives - a.lives || b.wave - a.wave)[0];
    const r = [0, 1, 2].map(best), lazy = play(l, 1, { maxPets: 3, noUpgrades: true });
    console.log(`${String(l + 1).padStart(3)} ${TP.LEVELS[l].n.padEnd(17)} ${r.map(cell).join('  ')}  ${lazy.won ? 'won ' + lazy.lives : 'lost w' + (lazy.wave + 1)}   ${args.includes('--margin') ? margin(l).toFixed(2) : ''}   ${Math.max(...r.map(x => x.peak))}   ${Math.max(...r.map(x => x.longest)).toFixed(0)}s   ${r[1].log.join(' ')}`);
  }
}
