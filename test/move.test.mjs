import test from 'node:test';
import assert from 'node:assert/strict';
import { make, build, maze } from './helpers.mjs';
const move = (g, r, c, tr, tc) => g.command({ type: 'move', r, c, tr, tc });

test('moving is free and keeps level, health and what was spent', () => {
  const g = make({ coins: 999 }); build(g, 'zeus', 5, 8); g.command({ type: 'upgrade', r: 5, c: 8 }); const s = g.structs.get('5,8'); s.hp = 100; const coins = g.coins;
  assert.ok(move(g, 5, 8, 3, 10).ok); assert.equal(g.coins, coins); assert.equal(g.structs.has('5,8'), false); const m = g.structs.get('3,10'); assert.deepEqual([m.id, m.r, m.c, m.level, m.hp, m.spent, m.building], [s.id, 3, 10, 2, 100, 272, 0]);
  g.command({ type: 'sell', r: 3, c: 10 }); assert.equal(g.coins, coins + 136);
});
test('walls and towers move only between waves', () => { const g = make(); build(g, 'wall', 3, 3); build(g, 'archer', 4, 4); g.command({ type: 'startWave' }); for (const [r, c] of [[3, 3], [4, 4]]) assert.match(move(g, r, c, 9, 9).reason, /between waves/); g.phase = 'break'; assert.ok(move(g, 3, 3, 9, 9).ok); });
test('it cannot move onto rocks, Olympus, the gate, outside, or another building', () => {
  const g = make(); build(g, 'wall', 3, 3); build(g, 'archer', 4, 4); for (const [r, c] of [[1, 5], [6, 18], [6, 0], [-1, 3], [13, 3], [4, 4], [3, 3]]) assert.equal(move(g, 3, 3, r, c).ok, false, `${r},${c}`);
  assert.equal(move(g, 8, 8, 9, 9).ok, false); assert.ok(g.structs.has('3,3')); g.structs.get('4,4').rubble = true; assert.equal(move(g, 4, 4, 9, 9).ok, false); assert.equal(move(g, 3, 3, 4, 4).ok, false);
});
test('a full set of walls can still be moved, and the route follows', () => {
  const g = make({ coins: 999 }); maze(g, { 9: 0 }); const before = g.route(); assert.equal(before.sealed, false); assert.deepEqual(g.preview('wall', 0, 9, [12, 9]).sealed, false);
  assert.ok(move(g, 12, 9, 0, 9).ok); const after = g.route(); assert.equal(after.sealed, false); assert.ok(after.route.some(([r, c]) => r === 12 && c === 9)); assert.ok(before.route.some(([r, c]) => r === 0 && c === 9));
});
