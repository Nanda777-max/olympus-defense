import test from 'node:test';
import assert from 'node:assert/strict';
import { make, run, seen, round1 } from './helpers.mjs';
import { spawn } from '../src/sim/enemies.js';
import { hurtEnemy, hurtStruct, damageOf, cdRate, rangeOf } from '../src/sim/combat.js';

const wave = (g) => { g.phase = 'wave'; g.queue = []; return g; };
const foe = (g, type, r, c, hp = 1e6) => { const e = spawn(g, type, [r, c]); e.stun = 1e6; e.hp = e.max = hp; return e; }; // stands still
const lost = (e) => round1(e.max - e.hp);
const once = (g) => { run(g, 0.05); };

test('damage by level', () => { const g = make(), s = g.place('zeus', 5, 8); assert.deepEqual([1, 2, 3].map((l) => { s.level = l; return round1(damageOf(s)); }), [40, 56, 78.4]); });
test('towers shoot the enemy closest to Olympus, only in range', () => {
  const g = wave(make()); g.place('archer', 5, 8); const back = foe(g, 'infantry', 6, 6), front = foe(g, 'infantry', 6, 10), far = foe(g, 'infantry', 6, 15);
  once(g); assert.deepEqual([lost(back), lost(front), lost(far)], [0, 13, 0]);
});
test('Zeus hits 3 enemies for 40, 28 and 19.6', () => {
  const g = wave(make()); g.place('zeus', 5, 8); const es = [10, 9, 8, 7].map((c) => foe(g, 'infantry', 6, c)); once(g); assert.deepEqual(es.map(lost), [40, 28, 19.6, 0]);
});
test('Poseidon hits a group and slows it by 40% for 2 seconds', () => {
  const g = wave(make()); g.place('poseidon', 5, 8); const a = foe(g, 'infantry', 6, 10), b = foe(g, 'infantry', 6, 9), c = foe(g, 'infantry', 6, 7); once(g);
  assert.deepEqual([a, b, c].map(lost), [22, 22, 0]); assert.equal(a.slow, 0.4); assert.ok(a.slowT > 1.9 && a.slowT <= 2); assert.equal(c.slowT, 0);
});
test('Ares deals 55 to infantry and 82.5 to heavies', () => {
  const g = wave(make()); g.place('ares', 5, 4); g.place('ares', 5, 12); const i = foe(g, 'infantry', 6, 4), h = foe(g, 'heavy', 6, 12); once(g); assert.deepEqual([lost(i), lost(h)], [55, 82.5]);
});
test('Athena cuts 40 damage to 30 and heals 2 per second, and two do no more', () => {
  for (const n of [1, 2]) {
    const g = wave(make()), s = g.place('wall', 5, 8); g.place('athena', 4, 8); if (n > 1) g.place('athena', 4, 9);
    hurtStruct(g, s, 40); assert.equal(s.hp, 90); run(g, 5); assert.equal(round1(s.hp), 100);
  }
  const g = wave(make()), s = g.place('wall', 10, 2); g.place('athena', 4, 8); hurtStruct(g, s, 40); assert.equal(s.hp, 80);
});
test('level 3 Archer Post fires two arrows', () => {
  const g = wave(make()), s = g.place('archer', 5, 8, 3); const a = foe(g, 'infantry', 6, 9), b = foe(g, 'infantry', 6, 8), c = foe(g, 'infantry', 6, 7); once(g);
  assert.deepEqual([a, b, c].map(lost), [25.5, 25.5, 0]); assert.equal(s.level, 3);
});
test('level 3 Athena blocks one hit every 10 seconds', () => {
  const g = wave(make()), s = g.place('wall', 5, 8); g.place('athena', 4, 8, 3); hurtStruct(g, s, 40); assert.equal(s.hp, 120); hurtStruct(g, s, 40); assert.equal(s.hp, 90);
  run(g, 10.1); s.hp = 100; hurtStruct(g, s, 40); assert.equal(s.hp, 100);
});
test('level 3 Ares attacks 50% faster for 5 seconds after a kill', () => {
  const g = wave(make()), s = g.place('ares', 5, 8, 3); const base = cdRate(g, s); foe(g, 'infantry', 6, 8, 10); once(g); assert.equal(round1(cdRate(g, s) / base), 1.5); run(g, 5.1); assert.equal(cdRate(g, s), base);
});
test('level 3 Poseidon pushes back two squares on every fifth shot', () => {
  const g = wave(make()); g.place('poseidon', 5, 8, 3); const e = spawn(g, 'infantry'); e.hp = e.max = 1e6; run(g, 5); e.stun = 1e6; run(g, 0.05); const c = e.c;
  run(g, 12, () => seen(g).some((x) => x.type === 'push')); assert.equal(e.c, c - 2);
});
test('level 3 Zeus hits 5 and stuns the first for 0.4 seconds', () => {
  const g = wave(make()); g.place('zeus', 5, 8, 3); const es = [11, 10, 9, 8, 7, 6].map((c) => foe(g, 'infantry', 6, c)); es[0].stun = 0; once(g);
  assert.equal(es.filter((e) => lost(e) > 0).length, 5); assert.ok(es[0].stun > 0.3 && es[0].stun <= 0.4);
});
test('Storm Surge: wet enemies take 25% more lightning and it jumps further', () => {
  const g = wave(make()); g.place('zeus', 5, 8); const a = foe(g, 'infantry', 6, 10), b = foe(g, 'infantry', 6, 7); a.slow = b.slow = 0.35; a.slowT = b.slowT = 2; once(g);
  assert.deepEqual([lost(a), lost(b)], [50, 35]); assert.ok(seen(g).some((e) => e.type === 'synergy' && e.id === 'surge'));
  const h = wave(make()); h.place('zeus', 5, 8); const c = foe(h, 'infantry', 6, 10), d = foe(h, 'infantry', 6, 7); once(h); assert.deepEqual([lost(c), lost(d)], [40, 0]);
});
test('War Council: Ares beside Athena attacks 15% faster', () => {
  const g = wave(make()), s = g.place('ares', 5, 8), alone = cdRate(g, s); g.place('athena', 4, 8); assert.equal(Math.round((cdRate(g, s) / alone) * 100), 115);
});
test('the storm speeds Zeus up by 30% and takes 1 range from Archer Posts', () => {
  const g = make(), z = g.place('zeus', 5, 8), a = g.place('archer', 7, 8), before = cdRate(g, z); assert.equal(rangeOf(g, a), 4); g.wave = 2; g.phase = 'wave'; assert.equal(round1(cdRate(g, z) / before), 1.3); assert.equal(rangeOf(g, a), 3);
});
test('a kill pays once, even if two towers hit in the same step', () => {
  const g = wave(make()); g.place('ares', 5, 8); g.place('ares', 7, 8); foe(g, 'heavy', 6, 8, 10); foe(g, 'infantry', 12, 19); const had = g.coins; run(g, 0.03); assert.equal(g.coins, had + 14); assert.equal(g.kills, 1);
});
test('a destroyed tower becomes rubble, stops shooting, and can be rebuilt', () => {
  const g = wave(make({ coins: 500 })), s = g.place('zeus', 3, 8, 2); hurtStruct(g, s, 9999); assert.ok(s.rubble); assert.ok(g.events.some((e) => e.type === 'towerDown'));
  const e = foe(g, 'infantry', 4, 8); run(g, 3); assert.equal(lost(e), 0);
  e.x = e.z = 0; assert.ok(g.command({ type: 'rebuild', r: 3, c: 8 }).ok); assert.equal(s.level, 2); assert.equal(s.hp, 113); run(g, 6.1); assert.equal(s.building, 0); assert.equal(s.hp, 225);
});
test('a tower being built, or stunned, does not shoot', () => {
  const g = wave(make({ coins: 500 })); const e = foe(g, 'infantry', 6, 8), s = g.place('archer', 5, 8); s.building = 1; run(g, 0.9); assert.equal(lost(e), 0); run(g, 0.3); assert.ok(lost(e) > 0);
  const was = lost(e); s.stun = 2; run(g, 1.9); assert.equal(lost(e), was);
});
test('the fully upgraded Olympus shoots', () => {
  const g = wave(make({ coins: 999 })); g.command({ type: 'upgradeBase' }); const e = foe(g, 'infantry', 6, 15); once(g); assert.equal(lost(e), 0); g.command({ type: 'upgradeBase' }); once(g); assert.equal(lost(e), 12);
});
test('hurtEnemy reports what it dealt and ignores the dead', () => { const g = wave(make()), e = foe(g, 'infantry', 6, 8, 30); assert.equal(hurtEnemy(g, e, 50), 30); assert.equal(hurtEnemy(g, e, 50), 0); });
