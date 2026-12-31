import test from 'node:test';
import assert from 'node:assert/strict';
import { TOWERS } from '../src/data/towers.js';
import { ENEMIES } from '../src/data/enemies.js';
import { LEVEL1 } from '../src/data/level1.js';
import { ODDS } from '../src/data/boxes.js';
import { EVENTS } from '../src/data/events.js';
import { SYNERGIES } from '../src/data/synergies.js';
import { rng } from '../src/sim/rng.js';

test('data matches the approved draft', () => {
  assert.deepEqual(['archer', 'athena', 'ares', 'zeus'].map((k) => [k, TOWERS[k]]).map(([k, t]) => [k, t.cost, t.hp, t.dmg, t.cd, t.range]), [
    ['archer', 50, 150, 13, 1.0, 4], ['athena', 100, 300, 16, 1.5, 2.5], ['ares', 130, 260, 55, 1.3, 2.5], ['zeus', 160, 180, 40, 1.8, 4.5]]);
  assert.deepEqual(['infantry', 'fast', 'heavy', 'siege', 'atlas'].map((k) => [ENEMIES[k].hp, ENEMIES[k].speed, ENEMIES[k].dmg, ENEMIES[k].coins]),
    [[60, 1.6, 6, 5], [35, 2.8, 4, 5], [220, 0.9, 16, 14], [160, 1.1, 30, 12], [2300, 0.6, 60, 0]]);
  const earned = (w) => w.reduce((sum, g) => sum + g.n * ENEMIES[g.type].coins, 0);
  assert.deepEqual(LEVEL1.waves.map(earned), [50, 90, 170, 76]);
  assert.equal(LEVEL1.map.length, 13);
  assert.ok(LEVEL1.map.every((row) => row.length === 20));
});
test('every name a level uses exists', () => {
  for (const id of Object.values(LEVEL1.events)) assert.ok(EVENTS[id]);
  for (const s of Object.values(SYNERGIES)) for (const k of s.gods) assert.ok(TOWERS[k]);
  assert.equal(Object.values(ODDS).reduce((a, b) => a + b, 0), 100);
});
test('the same seed gives the same numbers', () => {
  const a = rng(7), b = rng(7); for (let i = 0; i < 50; i++) { const v = a(); assert.equal(v, b()); assert.ok(v >= 0 && v < 1); }
});
