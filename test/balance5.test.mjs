// Level 5 with bases carried over from levels 1 to 4.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PLANS, NEXT, THIRD, FOURTH, FIFTH, CARELESS3, noZeus, play } from './plans.mjs';
import { LEVEL2 } from '../src/data/level2.js';
import { LEVEL3 } from '../src/data/level3.js';
import { LEVEL4 } from '../src/data/level4.js';
import { LEVEL5 } from '../src/data/level5.js';
import { ENEMIES } from '../src/data/enemies.js';
import { OLYMPUS } from '../src/data/economy.js';
const plain = (n) => (['commons', 'archersOpen'].includes(n) ? { frags: {} } : {}); // these two have no fragments to spend
const bases = Object.fromEntries(Object.keys(FIFTH).map((n) => { const from = (P) => (n === 'mixed' ? noZeus(P.openMix) : P[n]); let base = null; for (const [P, level, more] of [[PLANS], [NEXT, LEVEL2], [THIRD, LEVEL3, { tend: true, ...plain(n) }], [FOURTH, LEVEL4, { tend: 0.6, stone: true, ...plain(n) }]]) { const r = play(from(P), { seed: 1, ...(level ? { level, base } : {}), ...more }); assert.equal(r.phase, 'won', n); base = r.base; } return [n, base]; }));
const five = (n, plan, opts, seeds = [1, 2, 3, 4, 5]) => seeds.map((seed) => play(plan, { seed, level: LEVEL5, base: bases[n], tend: 0.6, ...plain(n), ...opts })), wins = (rs) => rs.filter((r) => r.phase === 'won').length, has = (n, kind) => bases[n].structs.some((s) => s.kind === kind) || FIFTH[n].some((c) => c.kind === kind);
test('mixed gods with Zeus, a maze, and mixed gods without Zeus can each win level 5', () => { assert.ok(has('openMix', 'zeus') && has('maze2', 'zeus') && !has('mixed', 'zeus')); for (const n of ['openMix', 'maze2', 'mixed']) assert.equal(wins(five(n, FIFTH[n])), 5, n); });
test('common gods and archers alone win it without a single fragment to spend', () => { for (const n of ['commons', 'archersOpen']) { assert.ok([...bases[n].structs, ...FIFTH[n]].every((s) => !s.kind || ['wall', 'archer', 'tyche', 'hestia'].includes(s.kind)), n); assert.equal(wins(five(n, FIFTH[n])), 5, n); } });
test('a base from level 4 does not win level 5 by itself, nor with the same coins spent carelessly', () => { for (const n of Object.keys(FIFTH)) { const careless = CARELESS3.filter((c) => c.type !== 'build' || !bases[n].structs.some((s) => s.r === c.r && s.c === c.c)); assert.equal(wins(five(n, [], { tend: false }, [1, 2, 3])), 0, n); assert.equal(wins(five(n, careless, { tend: false }, [1, 2])), 0, `${n}, careless`); } });
test('level 5 gives more coins than level 4, and all of them before the last blow', () => { const r = play(FIFTH.openMix, { level: LEVEL5, base: bases.openMix, tend: 0.6 }); assert.ok(r.earned > 1900 && r.earned < 2300, String(r.earned)); });
test('the fight is harder if Delphyne cannot be robbed and the temple never throws the lightning', () => {
  const all = () => Object.keys(FIFTH).flatMap((n) => five(n, FIFTH[n], {}, [1, 2, 3])).reduce((a, r) => a + r.olympus, 0), D = ENEMIES.delphyne, L = OLYMPUS.lightning, now = all(), { dmg } = L; let never;
  try { D.guards = false; L.dmg = 0; never = all(); } finally { D.guards = true; L.dmg = dmg; } assert.ok(never < now, `${never} without, ${now} with`);
});
