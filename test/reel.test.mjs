// The jackpot spin: it always lands on the real reward, and what rolls past is honest.
import test from 'node:test';
import assert from 'node:assert/strict';
import { strip, LAND } from '../src/ui/reel.js';
import { rng } from '../src/sim/rng.js';
import { ODDS } from '../src/data/boxes.js';
import { TOWERS, KINDS } from '../src/data/towers.js';
const others = (s) => s.filter((k, i) => i !== LAND);

test('the reward is always on the square where the spin stops, with more squares after it', () => {
  for (const kind of KINDS) { const s = strip({ kind, forced: null }, rng(4)); assert.equal(s[LAND], kind); assert.ok(s.length >= LAND + 4); assert.ok(s.every((k) => TOWERS[k])); }
});
test('what rolls past follows the real odds, also right next to the reward', () => {
  const rand = rng(6), all = {}, near = {}; let n = 0, m = 0; for (let i = 0; i < 3000; i++) { const s = strip({ kind: 'archer', forced: null }, rand); for (const k of others(s)) { all[TOWERS[k].rarity] = (all[TOWERS[k].rarity] || 0) + 1; n++; } for (const k of [s[LAND - 1], s[LAND + 1]]) { near[TOWERS[k].rarity] = (near[TOWERS[k].rarity] || 0) + 1; m++; } }
  for (const [r, p] of Object.entries(ODDS)) { assert.ok(Math.abs((all[r] / n) * 100 - p) < 1, r); assert.ok(Math.abs((near[r] / m) * 100 - p) < 2.5, `near ${r}`); }
});
test('a guaranteed card only rolls past what it could really be', () => { assert.ok(others(strip({ kind: 'zeus', forced: 'epic' }, rng(1))).every((k) => ['epic', 'legendary'].includes(TOWERS[k].rarity))); assert.ok(strip({ kind: 'zeus', forced: 'legendary' }, rng(1)).every((k) => TOWERS[k].rarity === 'legendary')); });
