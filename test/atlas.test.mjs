import test from 'node:test';
import assert from 'node:assert/strict';
import { make, maze, run, seen, round1 } from './helpers.mjs';
import { spawn, speedOf } from '../src/sim/enemies.js';
import { hurtEnemy } from '../src/sim/combat.js';
import { queueFor } from '../src/sim/waves.js';
import { LEVEL1 } from '../src/data/level1.js';

const wave = (g) => { g.phase = 'wave'; g.queue = []; return g; };
const types = (g, t) => seen(g).filter((e) => e.type === t);
const boss = (g, r = 6, c = 0) => spawn(g, 'atlas', [r, c]);

test('Atlas appears only in wave 4', () => { assert.deepEqual([0, 1, 2, 3].map((w) => queueFor(LEVEL1, w, () => 0.5).filter((q) => q.type === 'atlas').length), [0, 0, 0, 1]); });
test('he announces himself and breaks straight through walls', () => {
  const g = make(); maze(g, { 5: 12, 9: 0, 12: 12 }); wave(g); boss(g); run(g, 80, () => seen(g).some((e) => e.type === 'olympusHit'));
  assert.equal(types(g, 'bossArrives').length, 1); assert.ok(types(g, 'wallBroken').length >= 3); assert.ok(types(g, 'olympusHit').length);
});
test('a slam warns for 1.5 seconds, then hurts and stuns only what is within 2 squares', () => {
  const g = wave(make()), e = boss(g, 6, 8); run(g, 7.9); const near = g.place('archer', e.r - 1, e.c), far = g.place('archer', e.r - 4, e.c); near.cd = far.cd = 1e6;
  run(g, 0.3); assert.equal(types(g, 'slamWarning').length, 1); assert.equal(near.hp, near.max); run(g, 1.2); assert.equal(types(g, 'slam').length, 0); run(g, 0.3);
  assert.equal(types(g, 'slam').length, 1); assert.equal(near.hp, 110); assert.ok(near.stun > 2.5); assert.equal(far.hp, far.max); assert.equal(far.stun, 0);
});
test('he calls 6 soldiers at 60% and 6 at 40%, worth no coins', () => {
  const g = wave(make()), e = boss(g); hurtEnemy(g, e, 900); run(g, 0.1); assert.equal(g.enemies.length, 1); hurtEnemy(g, e, 50); run(g, 0.1); assert.equal(g.enemies.length, 7); assert.equal(e.phase, 2);
  hurtEnemy(g, e, 440); run(g, 0.1); assert.equal(g.enemies.length, 13); const had = g.coins; hurtEnemy(g, g.enemies.find((x) => x.type === 'infantry'), 999); assert.equal(g.coins, had);
});
test('one huge hit from 100% to 10% still calls both groups once', () => { const g = wave(make()), e = boss(g); hurtEnemy(g, e, e.max * 0.9); run(g, 1); assert.equal(g.enemies.length, 13); assert.equal(e.phase, 3); });
test('below 25% he moves at 0.9 and 100 damage deals 130', () => {
  const g = wave(make()), e = boss(g); assert.equal(round1(speedOf(e)), 0.6); hurtEnemy(g, e, 2000); run(g, 0.05); assert.equal(round1(speedOf(e)), 0.9); assert.equal(round1(hurtEnemy(g, e, 100)), 130);
});
test('below 25% the slams stop', () => { const g = wave(make()), e = boss(g); hurtEnemy(g, e, 2000); run(g, 12); assert.equal(types(g, 'slam').length + types(g, 'slamWarning').length, 0); });
test('he cannot be stunned or pushed, and a 40% slow becomes 20%', () => {
  const g = wave(make()); g.place('poseidon', 5, 3, 3); g.place('zeus', 7, 3, 3); const e = boss(g); let last = e.x; run(g, 10, () => { assert.ok(e.x >= last - 1e-9); last = e.x; assert.equal(e.stun, 0); return false; }); assert.equal(e.slow, 0.2);
});
test('the level is won only when Atlas and every other enemy are dead', () => {
  const g = wave(make()); g.wave = 3; const e = boss(g), i = spawn(g, 'infantry'); hurtEnemy(g, e, 99999); run(g, 0.1); assert.equal(g.phase, 'wave'); for (const x of g.enemies) hurtEnemy(g, x, 9999); hurtEnemy(g, i, 999); run(g, 0.1); assert.equal(g.phase, 'won'); assert.ok(types(g, 'won').length);
});
