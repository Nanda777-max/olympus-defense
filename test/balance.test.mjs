import test from 'node:test';
import assert from 'node:assert/strict';
import { PLANS, play } from './plans.mjs';
import { LEVEL1 } from '../src/data/level1.js';
const none = {}, all = (name, opts) => [1, 2, 3, 4, 5].map((seed) => play(PLANS[name], { seed, ...opts })), wins = (rs) => rs.filter((r) => r.phase === 'won').length;

test('nothing, walls alone and careless archers always lose', () => { for (const n of ['nothing', 'wallsOnly', 'careless']) assert.equal(wins(all(n)), 0, n); });
test('an open layout and mazes of one, two and three barriers can all win', () => {
  for (const n of ['openMix', 'maze1', 'maze2', 'maze3']) { const rs = all(n); assert.ok(wins(rs) >= 4, `${n} ${wins(rs)}`); assert.ok(rs.some((r) => r.olympus < 1000), `${n} was never hurt`); }
});
test('luck never blocks level 1: a new player with only archers can win, in the open or with a maze', () => {
  for (const n of ['archersOpen', 'archersMaze', 'commons']) assert.ok(wins(all(n, { frags: none })) >= 4, n);
});
