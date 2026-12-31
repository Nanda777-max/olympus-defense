// Level 2 with bases carried over from level 1.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PLANS, NEXT, play } from './plans.mjs';
import { LEVEL1 } from '../src/data/level1.js';
import { LEVEL2 } from '../src/data/level2.js';
const bases = Object.fromEntries(Object.keys(NEXT).map((n) => [n, play(PLANS[n], { seed: 1 }).base])), five = (plan, base) => [1, 2, 3, 4, 5].map((seed) => play(plan, { seed, level: LEVEL2, base })), wins = (rs) => rs.filter((r) => r.phase === 'won').length;
test('gods, a maze, common gods and archers alone can each win level 2', () => { for (const n of Object.keys(NEXT)) assert.equal(wins(five(NEXT[n], bases[n])), 5, n); });
test('a base from level 1 does not win level 2 by itself, nor by upgrades alone', () => {
  for (const [n, b] of Object.entries(bases)) { assert.equal(wins(five([], b)), 0, n); const t = b.structs.filter((s) => s.kind !== 'wall' && s.level < 2).map((s) => ({ type: 'upgrade', r: s.r, c: s.c })); assert.equal(wins(five(t, b)), 0, `${n}, upgrades`); }
});
test('level 2 gives more coins than level 1, and most of them before the Titan', () => { const r = play(NEXT.openMix, { level: LEVEL2, base: bases.openMix }); assert.ok(r.earned > 1100 && r.earned < 1300, String(r.earned)); assert.ok(LEVEL2.bonus.slice(0, -1).every((n, i) => n > (LEVEL1.bonus[i] || 0))); });
