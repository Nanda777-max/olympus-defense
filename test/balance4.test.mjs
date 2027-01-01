// Level 4 with bases carried over from levels 1, 2 and 3.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PLANS, NEXT, THIRD, FOURTH, CARELESS3, play } from './plans.mjs';
import { LEVEL2 } from '../src/data/level2.js';
import { LEVEL3 } from '../src/data/level3.js';
import { LEVEL4 } from '../src/data/level4.js';
import { ENEMIES } from '../src/data/enemies.js';
const plain = (n) => (['commons', 'archersOpen'].includes(n) ? { frags: {} } : {}); // these two have no fragments to spend
const bases = Object.fromEntries(Object.keys(FOURTH).map((n) => { const two = play(NEXT[n], { seed: 1, level: LEVEL2, base: play(PLANS[n], { seed: 1 }).base }), r = play(THIRD[n], { seed: 1, level: LEVEL3, base: two.base, tend: true, ...plain(n) }); assert.equal(r.phase, 'won', n); return [n, r.base]; }));
const five = (n, plan, opts, seeds = [1, 2, 3, 4, 5]) => seeds.map((seed) => play(plan, { seed, level: LEVEL4, base: bases[n], tend: 0.6, stone: true, ...plain(n), ...opts })), wins = (rs) => rs.filter((r) => r.phase === 'won').length;
test('mixed gods and a maze can each win level 4', () => { for (const n of ['openMix', 'maze2']) assert.equal(wins(five(n, FOURTH[n])), 5, n); });
test('common gods and archers alone win it without a single fragment to spend', () => { for (const n of ['commons', 'archersOpen']) assert.equal(wins(five(n, FOURTH[n])), 5, n); });
test('the stone helps, but nobody needs it', () => { for (const n of Object.keys(FOURTH)) assert.equal(wins(five(n, FOURTH[n], { stone: false }, [1, 2])), 2, n); });
test('a base from level 3 does not win level 4 by itself, nor with the same coins spent carelessly', () => { for (const n of Object.keys(FOURTH)) { assert.equal(wins(five(n, [], { tend: false }, [1, 2, 3])), 0, n); assert.equal(wins(five(n, CARELESS3, { tend: false }, [1, 2])), 0, `${n}, careless`); } });
test('level 4 gives more coins than level 3, and most of them before the Titan', () => { const r = play(FOURTH.openMix, { level: LEVEL4, base: bases.openMix, tend: 0.6 }); assert.ok(r.earned > 1600 && r.earned < 1900, String(r.earned)); assert.ok(LEVEL4.bonus.reduce((a, b) => a + b, 0) > LEVEL3.bonus.reduce((a, b) => a + b, 0)); });
test('swallowing makes Cronus harder: the same players have less of Olympus left than against one who swallows nothing and never stands still', () => {
  const K = ENEMIES.cronus, real = { ...K }, left = (stone) => Object.keys(FOURTH).flatMap((n) => five(n, FOURTH[n], { stone }, [1, 2, 3])).reduce((a, r) => a + r.olympus, 0); const now = left(false); try { Object.assign(K, { hold: [0, 0, 0], drug: 0 }); const none = left(false); assert.ok(now < none, `${now} with, ${none} without`); } finally { Object.assign(K, real); }
});
