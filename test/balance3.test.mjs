// Level 3 with bases carried over from levels 1 and 2.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PLANS, NEXT, THIRD, CARELESS3, play } from './plans.mjs';
import { LEVEL2 } from '../src/data/level2.js';
import { LEVEL3 } from '../src/data/level3.js';
const bases = Object.fromEntries(Object.keys(THIRD).map((n) => { const r = play(NEXT[n], { seed: 1, level: LEVEL2, base: play(PLANS[n], { seed: 1 }).base }); assert.equal(r.phase, 'won', n); return [n, r.base]; }));
const five = (plan, base, opts, seeds = [1, 2, 3, 4, 5]) => seeds.map((seed) => play(plan, { seed, level: LEVEL3, base, tend: true, ...opts })), wins = (rs) => rs.filter((r) => r.phase === 'won').length;
test('gods and a maze can each win level 3', () => { for (const n of ['openMix', 'maze2']) assert.equal(wins(five(THIRD[n], bases[n])), 5, n); });
test('common gods and archers alone win it without a single fragment to spend', () => { for (const n of ['commons', 'archersOpen']) assert.equal(wins(five(THIRD[n], bases[n], { frags: {} })), 5, n); });
test('a base from level 2 does not win level 3 by itself, nor with the same coins spent carelessly', () => { for (const [n, b] of Object.entries(bases)) { assert.equal(wins(five([], b, {}, [1, 2])), 0, n); assert.equal(wins(five(CARELESS3, b, { tend: false }, [1, 2])), 0, `${n}, careless`); } });
test('level 3 gives more coins than level 2, and most of them before the Titan', () => { const r = play(THIRD.openMix, { level: LEVEL3, base: bases.openMix }); assert.ok(r.earned > 1300 && r.earned < 1600, String(r.earned)); assert.ok(LEVEL3.bonus.slice(0, -1).every((n, i) => n > (LEVEL2.bonus[i] || 0))); });
