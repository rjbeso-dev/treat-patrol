// Plays level after level like a new player: picks pets, earns xp, learns skills with it. node tools/campaign.mjs [diff] [levels] [seed] [casual]
// casual 1 is a player who never plans for special foes and forgets the hero's powers, casual 2 does use the first one
// seed 0 follows the default pick order, other seeds pick at random
import { play } from './balance.mjs';
const main = process.argv[1].endsWith('campaign.mjs'), TP = globalThis.TP, [diff = 1, upto = 30, seed = 0, casual = 0] = main ? process.argv.slice(2).map(Number) : [1, 0, 0];
const rnd = TP.rng(seed), START = ['mochi', 'biscuit'], have = START.slice(), xp = {}, tree = {}, log = []; let treats = 15, tries = 0;
for (const k in TP.PETS) { xp[k] = 0; tree[k] = [1, 1]; }
// a team that suits the special foes of a level, as the plan in the level popup shows them
export function teamsOf(have, tree, l, rnd, n) {
  const traits = new Set(); let air = false;
  for (let w = 0; w < TP.LEVELS[l].waves; w++) for (const q of TP.waveInfo(l, w)) { q.tr.forEach(t => traits.add(t)); air = air || !!TP.FOES[q.k].air; }
  const score = t => { let v = 0; for (const x of traits) v += Math.min(2, t.filter(k => TP.counters(k, x, tree[k])).length) * (x === 'sneaky' ? 3 : 1);
    return v + Math.min(4, t.filter(k => TP.PETS[k].dmg).length) + (air ? Math.min(3, t.filter(k => TP.PETS[k].air).length) : 0) + new Set(t.map(k => TP.PETS[k].ty)).size * .5; };
  const all = new Map(); for (let i = 0; i < 150; i++) { const t = have.slice().sort(() => rnd() - .5).slice(0, 5).sort(); all.set(t + '', t); }
  return [...all.values()].sort((a, b) => score(b) - score(a)).slice(0, n);
}
const snaps = [], lost = [];
for (let l = 0; l < upto; l++) {
  const teams = teamsOf(have, tree, l, rnd, 4); let won = false, n = 0;
  snaps.push(JSON.parse(JSON.stringify({ have, tree })));
  while (!won && n < 4) {
    const team = teams[Math.min(n, teams.length - 1)];
    const heroes = ['captain', 'luna', 'bark', 'shadow'].filter(k => TP.HEROES[k].u <= l);
    const r = play(l, diff, { team, hero: heroes[heroes.length - 1], own: tree, blind: !!casual, noAbility: casual === 1, oneSkill: !!casual, each: (g, w) => { const got = TP.waveXP(g, w); for (const k in got) xp[k] += got[k]; treats += diff + 1; learn(); } });
    n++; tries++; won = r.won; if (n === 1) lost.push(1 - r.lives / r.max); if (won) treats += 24;
  }
  log.push(won ? n : 'X');
  for (const s of TP.SLOTS) if (s.at === l + 1) { const left = TP.GROUPS[s.g].pets.filter(k => !have.includes(k)); have.push(seed ? left[Math.floor(rnd() * left.length)] : left.sort((a, b) => TP.PETS[a].u - TP.PETS[b].u)[0]); }
}
function learn() { for (const k of have) for (;;) { const t = tree[k], p = t[0] >= t[1] && t[0] < TP.TIERS ? 0 : 1; if (t[p] >= TP.TIERS || xp[k] < TP.skillXP(t[p])) break; xp[k] -= TP.skillXP(t[p]); t[p]++; } }
if (process.env.SNAP) (await import('node:fs')).writeFileSync(process.env.SNAP, JSON.stringify(snaps));
if (main) console.log(`diff ${diff} seed ${seed}: tries ${log.join(' ')} | treats ${treats} | full paths ${Object.values(tree).flat().filter(x => x >= TP.TIERS).length} | ${have.slice(2).join(' ')}`);
if (main) { const by = (a, f) => Array.from({ length: Math.ceil(a.length / 10) }, (_, i) => f(a.slice(i * 10, i * 10 + 10))).join(' '); // per ten levels
  console.log(`  hearts lost % ${by(lost, q => Math.round(q.reduce((n, x) => n + x, 0) / q.length * 100))} | needed a retry ${by(log, q => q.filter(x => x !== 1).length)} | stuck ${log.map((x, i) => (x === 'X' ? i + 1 : 0)).filter(Boolean).join(',') || 'none'}`); }
