// Runs every road out through the edge of the board, like the entrance, so the treat bowl stands at the exit.
// Ends that already leave the board are kept, so running it twice changes nothing. Use after tools/make-levels.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const TP = createRequire(import.meta.url)('../js/levels.js'), W = 9, H = 11, dry = process.argv.includes('--dry');
const key = (c, r) => c + ',' + r, inside = (c, r) => c >= 0 && c < W && r >= 0 && r < H, DIRS = [[0, 1], [1, 0], [-1, 0], [0, -1]];
const cells = p => { const out = [p[0]]; for (let i = 1; i < p.length; i++) { let [c, r] = p[i - 1]; while (c !== p[i][0] || r !== p[i][1]) { c += Math.sign(p[i][0] - c); r += Math.sign(p[i][1] - r); out.push([c, r]); } } return out; };
const corners = q => q.filter((b, i) => !i || i === q.length - 1 || b[0] - q[i - 1][0] !== q[i + 1][0] - b[0] || b[1] - q[i - 1][1] !== q[i + 1][1] - b[1]);
// every way out from the end of a road, the shortest to each exit; they keeps a tile of grass to every other road
function waysOut(from, before, road) {
  const outs = [], seen = new Set([key(...from)]), line = [[from, before, []]];
  while (line.length) {
    const [at, prev, way] = line.shift();
    const dir = [at[0] - prev[0], at[1] - prev[1]];
    for (const d of [...DIRS].sort((a, b) => (b[0] === dir[0] && b[1] === dir[1]) - (a[0] === dir[0] && a[1] === dir[1]))) {
      const to = [at[0] + d[0], at[1] + d[1]]; if (to[0] === prev[0] && to[1] === prev[1]) continue;
      if (!inside(...to)) { outs.push([...way, to]); continue; }
      if (seen.has(key(...to)) || road.has(key(...to))) continue;
      if (DIRS.some(q => { const n = [to[0] + q[0], to[1] + q[1]]; return !(n[0] === at[0] && n[1] === at[1]) && road.has(key(...n)); })) continue;
      seen.add(key(...to)); line.push([to, at, [...way, to]]);
    }
  }
  return outs;
}
let text = { 'data.js': 0, 'levels.js': 0 }; for (const f in text) text[f] = readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
const diffs = [], stuck = [], weak = [], gap = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
TP.LEVELS.forEach((L, i) => {
  let all = L.paths.map(cells); const old = JSON.stringify(L.paths), was = all.map(p => p.length);
  const exits = [];
  for (const end of new Set(all.map(p => key(...p.at(-1))))) {
    const mine = all.filter(p => key(...p.at(-1)) === end); if (!inside(...mine[0].at(-1))) { exits.push(mine[0].at(-1)); continue; }
    // the last stretch may be cut back a little when that gives a shorter way out; roads that share the bowl share the cut
    let best = null;
    const same = n => mine.every(p => p.length > n + 6 && key(...p.at(-1 - n)) === key(...mine[0].at(-1 - n)) && key(...p.at(-2 - n)) === key(...mine[0].at(-2 - n)));
    for (let cut = 0; cut <= 7 && (cut === 0 || same(cut)); cut++) {
      const road = new Set(all.flatMap(p => (mine.includes(p) ? p.slice(0, p.length - cut) : p)).map(c => key(...c))), p = mine[0];
      for (const out of waysOut(p.at(-1 - cut), p.at(-2 - cut), road)) {
        // a road should leave the way it comes in: straight through the edge, and not beside an entrance
        const all2 = [...p.slice(0, p.length - cut), ...out], e = all2.at(-1), d = [e[0] - all2.at(-2)[0], e[1] - all2.at(-2)[1]];
        let run = 0; while (run < 9 && all2.at(-2 - run)[0] - all2.at(-3 - run)[0] === d[0] && all2.at(-2 - run)[1] - all2.at(-3 - run)[1] === d[1]) run++;
        const close = all.some(o => gap(o[0], e) < 4), beside = [...exits].some(x => gap(x, e) < 4);
        const cost = Math.abs(out.length - 1 - cut) + cut * .6 + (run < 1 ? 9 : run < 2 ? 3 : 0) + (close || beside ? 8 : 0);
        if (!best || cost < best.cost) best = { cut, out, cost, run, close };
      }
    }
    if (!best) { stuck.push(i + 1); continue; }
    exits.push(best.out.at(-1)); if (best.run < 1 || best.close) weak.push(i + 1);
    all = all.map(p => (mine.includes(p) ? [...p.slice(0, p.length - best.cut), ...best.out] : p));
  }
  const now = JSON.stringify(all.map(corners)); if (now === old) return;
  diffs.push(...all.map((p, k) => [i + 1, p.length - 1 - was[k]]));
  const f = i < 3 ? 'data.js' : 'levels.js'; if (text[f].split(old).length !== 2) throw new Error('level ' + (i + 1) + ' not found once');
  text[f] = text[f].replace(old, now);
});
const n = {}; for (const [, d] of diffs) n[d] = (n[d] || 0) + 1;
console.log('tiles added per road', JSON.stringify(n), '| no way out:', stuck.join() || 'none', '| short or close exits:', weak.join() || 'none', '| changed most:', diffs.filter(d => Math.abs(d[1]) > 3).map(d => d.join(':')).join(' '));
if (!dry && !stuck.length) for (const f in text) writeFileSync(new URL('../js/' + f, import.meta.url), text[f]);
