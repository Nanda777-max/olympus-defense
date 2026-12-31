import test from 'node:test';
import assert from 'node:assert/strict';
import { PLANS, play } from './plans.mjs';
const all = (name) => [1, 2, 3, 4, 5].map((seed) => play(PLANS[name], { seed })), wins = (rs) => rs.filter((r) => r.phase === 'won').length;

test('nothing, walls alone and careless archers always lose', () => { for (const n of ['nothing', 'wallsOnly', 'careless']) assert.equal(wins(all(n)), 0, n); });
test('an open layout and mazes of one, two and three barriers can all win', () => {
  for (const n of ['openMix', 'maze1', 'maze2', 'maze3']) { const rs = all(n); assert.ok(wins(rs) >= 4, `${n} ${wins(rs)}`); assert.ok(rs.some((r) => r.olympus < 1000), `${n} was never hurt`); assert.ok(rs.every((r) => r.coins <= 200), `${n} had ${rs[0].coins} coins to spare`); }
});
