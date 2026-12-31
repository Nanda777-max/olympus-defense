// Locked towers, boxes inside a level, and fragments.
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, build, run, seen, FRAGS } from './helpers.mjs';
import { BOX } from '../src/data/boxes.js';
import { hurtEnemy } from '../src/sim/combat.js';
import { spawn } from '../src/sim/enemies.js';
const upgrade = (g, r, c) => g.command({ type: 'upgrade', r, c });

test('a locked tower cannot be built until its reward arrives, then at once', () => {
  const g = make({ unlocked: ['archer'], coins: 999 }); assert.match(build(g, 'zeus', 5, 8).reason, /not unlocked/i); assert.ok(build(g, 'archer', 5, 9).ok);
  assert.ok(g.command({ type: 'reward', kind: 'zeus', unlock: true, fragments: 10 }).ok); assert.ok(build(g, 'zeus', 5, 8).ok); assert.equal(g.fragments.zeus, FRAGS.zeus + 10);
  assert.equal(g.command({ type: 'reward', kind: 'cthulhu', unlock: true, fragments: 1 }).ok, false);
});
test('only coins earned in this level buy boxes', () => {
  const g = make(); assert.equal(g.coins, 300); assert.match(g.can({ type: 'buyBox' }).reason, /earn/i);
  g.earn(BOX.price - 1); assert.equal(g.can({ type: 'buyBox' }).ok, false); g.earn(1); const had = g.coins; assert.ok(g.command({ type: 'buyBox' }).ok); assert.equal(g.coins, had - BOX.price); assert.equal(g.can({ type: 'buyBox' }).ok, false);
  g.earn(BOX.price); g.coins = BOX.price - 1; assert.match(g.can({ type: 'buyBox' }).reason, /coins/); assert.equal(g.boxCoins, BOX.price - 1);
});
test('kills, wave bonuses and early starts count as earned; selling does not', () => {
  const g = make(), e = spawn(g, 'infantry', [6, 0]); hurtEnemy(g, e, 999); assert.equal(g.earned, 5); build(g, 'archer', 5, 5); g.command({ type: 'sell', r: 5, c: 5 }); assert.equal(g.earned, 5);
  g.phase = 'break'; g.breakT = 10.5; g.command({ type: 'startWave' }); assert.equal(g.earned, 15); g.queue = []; g.enemies = []; g.step(); assert.equal(g.earned, 15 + 40);
});
test('no boxes during a wave', () => { const g = make(); g.earn(500); g.command({ type: 'startWave' }); assert.match(g.can({ type: 'buyBox' }).reason, /between waves/); });
test('upgrades need 0, 10 and 25 fragments, and what was used is counted', () => {
  const g = make({ coins: 9999, fragments: { archer: 34 } }); build(g, 'archer', 5, 5); assert.ok(upgrade(g, 5, 5).ok); assert.deepEqual(g.used, {}); assert.ok(upgrade(g, 5, 5).ok); assert.equal(g.fragments.archer, 24);
  assert.match(upgrade(g, 5, 5).reason, /25 Archer Post fragments/); g.fragments.archer = 25; assert.ok(upgrade(g, 5, 5).ok); assert.equal(g.structs.get('5,5').level, 4); assert.deepEqual(g.used, { archer: 35 }); assert.equal(upgrade(g, 5, 5).ok, false);
});
test('walls still stop at level 3', () => { const g = make({ coins: 999 }); build(g, 'wall', 3, 3); assert.ok(upgrade(g, 3, 3).ok); assert.ok(upgrade(g, 3, 3).ok); assert.equal(upgrade(g, 3, 3).ok, false); });
test('the same commands give the same game, boxes and shades included', () => {
  const go = () => { const g = make({ seed: 5, coins: 2000 }); for (const [k, r, c] of [['hades', 5, 6], ['tyche', 7, 6], ['hephaestus', 5, 8], ['apollo', 7, 10], ['hermes', 5, 10], ['artemis', 8, 8]]) build(g, k, r, c); g.command({ type: 'startWave' }); run(g, 30); g.command({ type: 'buyBox' }); g.command({ type: 'reward', kind: 'zeus', unlock: true, fragments: 3 }); run(g, 40); return JSON.stringify(g.snapshot()); };
  assert.equal(go(), go());
});
