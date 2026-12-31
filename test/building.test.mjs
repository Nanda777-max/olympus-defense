import test from 'node:test';
import assert from 'node:assert/strict';
import { make, build, maze } from './helpers.mjs';
import { upgradeCost, repairCost, sellValue, rebuildCost } from '../src/sim/economy.js';

const at = (g, r, c) => g.structs.get(`${r},${c}`);
const rich = (o) => make({ coins: 9999, ...o });

test('building charges coins and blocks the square', () => {
  const g = make();
  assert.ok(build(g, 'zeus', 5, 8).ok);
  assert.equal(g.coins, 140);
  assert.equal(build(g, 'wall', 5, 8).ok, false);
  assert.equal(build(g, 'zeus', 5, 9).reason, 'Not enough coins');
});
test('rock, gate, Olympus and outside are refused and cost nothing', () => {
  const g = make();
  for (const [r, c] of [[1, 5], [6, 0], [6, 18], [-1, 3], [3, 20]]) assert.equal(build(g, 'wall', r, c).ok, false);
  assert.equal(build(g, 'nonsense', 3, 3).ok, false);
  assert.equal(g.coins, 300);
});
test('the 41st wall is refused', () => {
  const g = rich(); let n = 0;
  for (let r = 0; r < 13 && n < 40; r++) for (let c = 1; c < 5 && n < 40; c++) if (build(g, 'wall', r, c).ok) n++;
  assert.equal(n, 40);
  assert.equal(build(g, 'wall', 0, 8).reason, 'Wall limit reached');
});
test('upgrade, repair, sell and rebuild prices', () => {
  const g = rich(); build(g, 'zeus', 5, 8); build(g, 'wall', 3, 3);
  const z = at(g, 5, 8), w = at(g, 3, 3);
  assert.deepEqual(upgradeCost(z), { coins: 112, fragments: 0 });
  assert.equal(sellValue(z), 80); assert.equal(rebuildCost(z), 96);
  g.command({ type: 'upgrade', r: 5, c: 8 });
  assert.equal(z.max, 225); assert.equal(z.hp, 225);
  assert.deepEqual(upgradeCost(z), { coins: 192, fragments: 10 });
  w.hp = 60; assert.equal(repairCost(w), 1);
  g.command({ type: 'repair', r: 3, c: 3 }); assert.equal(w.hp, 120);
  assert.equal(g.command({ type: 'repair', r: 3, c: 3 }).ok, false);
});
test('wall upgrades: 240 health for 10, 400 for 20, then refused', () => {
  const g = rich(); build(g, 'wall', 3, 3); const w = at(g, 3, 3), up = () => g.command({ type: 'upgrade', r: 3, c: 3 });
  up(); assert.equal(w.max, 240); up(); assert.equal(w.max, 400); assert.equal(up().ok, false);
  assert.equal(g.coins, 9999 - 33);
});
test('level 3 needs 10 fragments and spends them', () => {
  const g = rich(); build(g, 'zeus', 5, 8); const up = () => g.command({ type: 'upgrade', r: 5, c: 8 }); up();
  g.fragments.zeus = 9; assert.equal(up().ok, false);
  g.fragments.zeus = 10; assert.ok(up().ok); assert.equal(g.fragments.zeus, 0); assert.equal(up().ok, false);
});
test('selling returns half of everything spent and frees the square', () => {
  const g = make(); build(g, 'archer', 5, 8); assert.ok(g.command({ type: 'sell', r: 5, c: 8 }).ok);
  assert.equal(g.coins, 275); assert.equal(at(g, 5, 8), undefined);
});
test('during a wave: no walls, no selling, repairs allowed', () => {
  const g = rich(); build(g, 'wall', 3, 3); g.phase = 'wave';
  assert.equal(build(g, 'wall', 3, 4).ok, false);
  assert.equal(g.command({ type: 'sell', r: 3, c: 3 }).ok, false);
  at(g, 3, 3).hp = 10; assert.ok(g.command({ type: 'repair', r: 3, c: 3 }).ok);
});
test('during a wave a tower may not change the route or land on an enemy, and takes 6 seconds at half health to finish', () => {
  const g = rich(); g.phase = 'wave';
  assert.match(build(g, 'archer', 6, 8).reason, /route/);
  g.enemies.push({ id: 1, r: 4, c: 4, x: 4, z: 4 }); assert.match(build(g, 'archer', 4, 4).reason, /enemy/i);
  assert.ok(build(g, 'archer', 5, 8).ok);
  assert.equal(at(g, 5, 8).building, 6); assert.equal(at(g, 5, 8).hp, 75);
});
test('rubble can be rebuilt at its level for 60% of what was spent', () => {
  const g = rich(); build(g, 'zeus', 5, 8); g.command({ type: 'upgrade', r: 5, c: 8 }); const z = at(g, 5, 8); z.rubble = true; z.hp = 0; g.coins = 1000;
  assert.ok(g.command({ type: 'rebuild', r: 5, c: 8 }).ok);
  assert.equal(g.coins, 1000 - Math.round(272 * 0.6)); assert.equal(z.level, 2); assert.equal(z.hp, 225); assert.equal(z.rubble, false);
});
test('closing the route in prep is allowed and previewed as sealed', () => {
  const g = rich(); maze(g, { 9: 0 });
  assert.equal(g.preview('wall', 0, 9).sealed, true);
  assert.equal(g.preview('wall', 0, 1).sealed, false);
  assert.ok(build(g, 'wall', 0, 9).ok); assert.equal(g.route().sealed, true);
});
test('Olympus upgrades: 1000 to 1300 for 120, then 1700 for 220, then refused', () => {
  const g = make({ coins: 400 }), up = () => g.command({ type: 'upgradeBase' });
  g.olympus.hp = 900; up(); assert.deepEqual([g.olympus.max, g.olympus.hp, g.coins], [1300, 1200, 280]);
  up(); assert.deepEqual([g.olympus.max, g.coins], [1700, 60]); assert.equal(up().ok, false);
});
test('an exported base loads back with the same squares, kinds and levels, at full health, ruins included', () => {
  const g = rich(); build(g, 'zeus', 5, 8); g.command({ type: 'upgrade', r: 5, c: 8 }); build(g, 'wall', 3, 3); build(g, 'ares', 7, 7); at(g, 7, 7).rubble = true; at(g, 3, 3).hp = 5; g.command({ type: 'upgradeBase' });
  const h = make({ base: JSON.parse(JSON.stringify(g.exportBase())) });
  assert.deepEqual([...h.structs.values()].map((s) => [s.kind, s.r, s.c, s.level, s.hp === s.max]), [['zeus', 5, 8, 2, true], ['wall', 3, 3, 1, true], ['ares', 7, 7, 1, true]]);
  assert.equal(h.olympus.max, 1300); assert.equal(h.coins, 300); assert.equal(at(h, 5, 8).spent, 272);
});
test('nothing works once the level is over', () => { const g = make(); g.phase = 'won'; assert.equal(build(g, 'wall', 3, 3).ok, false); });
