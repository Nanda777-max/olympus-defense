// node test/search.mjs <barriers 0-3> [tries] [coins] [wall price]: looks for the strongest layout with that many full barriers
// env KINDS=archer,tyche limits the towers, BOXES=2 also buys that many boxes, FRAGS=0 sets the fragments
import { play } from './plans.mjs';
import { LEVEL1 } from '../src/data/level1.js';
import { Grid } from '../src/sim/grid.js';
import { WALL } from '../src/data/economy.js';
import { ENEMIES } from '../src/data/enemies.js';
import { KINDS, TOWERS } from '../src/data/towers.js';
import { BOX } from '../src/data/boxes.js';
import { rng } from '../src/sim/rng.js';
const n = Number(process.argv[2]), tries = Number(process.argv[3] || 300), coins = Number(process.argv[4] || 300), price = Number(process.argv[5] || WALL.cost), rand = rng(77 + n), grid = new Grid(LEVEL1.map), pick = (a) => a[Math.floor(rand() * a.length)];
for (const [k, d] of (process.env.DMG || '').split(',').filter(Boolean).map((x) => x.split(':'))) TOWERS[k].dmg = Number(d); WALL.cost = price; if (process.env.PRICE) BOX.price = Number(process.env.PRICE); if (process.env.ATLAS) ENEMIES.atlas.hp = Number(process.env.ATLAS);
const ROSTER = process.env.KINDS ? process.env.KINDS.split(',') : KINDS, boxes = Number(process.env.BOXES || 0), frags = Object.fromEntries(KINDS.map((k) => [k, Number(process.env.FRAGS ?? 10)]));
const SETS = { 0: [[]], 1: [[12], [9], [14], [15]], 2: [[9, 12], [12, 15], [6, 10], [11, 14]], 3: [[5, 9, 12], [9, 12, 15], [6, 10, 14]] };
const make = () => {
  const cols = pick(SETS[n]), taken = new Set(), rows = [], towers = []; let gap = pick([0, 12]);
  for (const c of cols) { const walls = []; rows.push(walls); for (let r = 0; r < 13; r++) if (r !== gap && grid.free(r, c)) { walls.push({ type: 'build', kind: 'wall', r, c }); taken.add(`${r},${c}`); } taken.add(`${gap},${c}`); gap = 12 - gap; }
  const kinds = []; for (let left = 550 + rand() * 250; left > 0; left -= TOWERS[kinds.at(-1)].cost) kinds.push(pick(ROSTER)); // about what a level pays for
  for (const kind of kinds) for (let i = 0; i < 50; i++) { const r = pick([3, 4, 5, 5, 7, 7, 8, 9]), c = pick([7, 8, 10, 11, 12, 13, 13, 14, 14, 15, 15, 16]); if (grid.free(r, c) && !taken.has(`${r},${c}`)) { taken.add(`${r},${c}`); towers.push({ type: 'build', kind, r, c }); break; } }
  const list = [], at = rows.map(() => Math.floor(rand() * 4)).sort(); let k = 0; // each barrier is bought after some number of towers
  for (let i = 0; i <= towers.length; i++) { while (k < rows.length && at[k] === i) list.push(...rows[k++]); if (towers[i]) { list.push(towers[i]); if (i > 1 && rand() < 0.6) { const u = towers[Math.floor(rand() * Math.min(i + 1, 4))]; list.push({ type: 'upgrade', r: u.r, c: u.c }); } } }
  for (let i = 0; i < 3; i++) { const u = pick(towers.slice(0, 4)); list.push({ type: 'upgrade', r: u.r, c: u.c }); }
  return { cols, list };
};
const score = (r) => (r.phase === 'won' ? 1000 + r.olympus : r.wave * 100 - r.boss / 100), best = []; let wins = 0, bad = 0;
for (let i = 0; i < tries; i++) { const p = make(); try { const r = play(p.list, { seed: 1, coins, boxes, frags }); if (r.phase === 'won') wins++; best.push([score(r), p]); } catch { bad++; } }
best.sort((a, b) => b[0] - a[0]);
const top = best.slice(0, 5).map(([, p]) => { const rs = [1, 2, 3, 4, 5].map((seed) => { try { return play(p.list, { seed, coins, boxes, frags }); } catch { return { phase: 'bad', olympus: 0 }; } }); return `${p.cols.join('+') || 'none'}: ${rs.filter((r) => r.phase === 'won').length}/5, ${Math.round(rs.reduce((a, r) => a + (r.phase === 'won' ? r.olympus : 0), 0) / 5)}`; });
console.log(`${process.env.KINDS || 'all'} b${boxes}: ${n} barriers, ${coins}c, walls ${price}c: ${wins} of ${tries - bad} random layouts won. Best (wins, Olympus left): ${top.join(' | ')}`);
if (process.env.DUMP && best[0][0] >= 1000) console.log(JSON.stringify(best[0][1].list.map((c) => [c.kind || 'up', c.r, c.c])));
