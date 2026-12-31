// One test for each fault the final review found.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as saving from '../src/save.js';
import * as input from '../src/ui/input.js';
import { make, build, run } from './helpers.mjs';
import { turtle } from './plans.mjs';
const { fresh, bankWin } = saving;

test('starting coins never reach the treasury', () => { const s = fresh(), g = make(); g.earn(40); bankWin(s, g); assert.equal(s.collection.coins, 40); });
test('a replay with a finished base pays a few set coins, and its own coins buy no boxes', () => {
  const s = fresh(), g = make({ paysBoxes: false }); g.earn(500); assert.equal(g.boxCoins, 0); assert.match(g.can({ type: 'buyBox' }).reason, /saved base/); s.cleared = [1]; bankWin(s, g); assert.equal(s.collection.coins, g.level.replayCoins); assert.equal(s.collection.boxes, 3);
});
test('a repair during a wave takes time, one between waves does not', () => {
  const g = make({ coins: 9999 }); build(g, 'zeus', 2, 2); const s = g.structs.get('2,2'); s.hp = 10; g.command({ type: 'repair', r: 2, c: 2 }); assert.equal(s.hp, s.max);
  s.hp = 10; g.command({ type: 'startWave' }); g.command({ type: 'repair', r: 2, c: 2 }); assert.equal(s.hp, 10); assert.match(g.can({ type: 'repair', r: 2, c: 2 }).reason, /being repaired/);
  run(g, 1); assert.ok(s.hp > 10 && s.hp < s.max); run(g, 12); assert.equal(s.hp, s.max);
});
test('a repair under way is finished when the wave ends, and stops when the tower falls', () => {
  const g = make({ coins: 9999 }); build(g, 'zeus', 2, 2); const s = g.structs.get('2,2'); g.command({ type: 'startWave' }); s.hp = 10; g.command({ type: 'repair', r: 2, c: 2 }); g.queue = []; g.enemies = []; g.step(); assert.equal(g.phase, 'break'); assert.equal(s.hp, s.max); assert.equal(s.mend, 0);
});
test('holding one cheap wall with endless repairs does not win the level', () => { const rs = [11, 12, 13, 14, 15].flatMap((col) => [1, 2].map((seed) => turtle(seed, col))); assert.ok(rs.filter((r) => r.phase === 'won').length === 0, JSON.stringify(rs)); });
test('winning from an empty field keeps the old base until the player swaps it', () => {
  const s = fresh(); s.collection.cards.zeus = 1; s.collection.fragments = { zeus: 12 }; const old = { olympus: 3, structs: [] }; s.base = old;
  const g = make({ coins: 9999, fragments: { zeus: 12 } }); build(g, 'zeus', 5, 8); for (let i = 0; i < 2; i++) g.command({ type: 'upgrade', r: 5, c: 8 });
  bankWin(s, g); assert.equal(s.base, old); assert.equal(s.collection.fragments.zeus, 12, 'the upgrade was not kept, so neither is its price');
  saving.keepBase(s, g); assert.equal(s.base.structs.length, 1); assert.equal(s.collection.fragments.zeus, 2);
});
test('a tower in ruins comes back repaired in the saved base', () => { const g = make({ coins: 9999 }); build(g, 'zeus', 5, 8); const s = g.structs.get('5,8'); s.rubble = true; s.hp = 0; assert.equal(g.exportBase().structs.length, 1); });
test('a mouse click gives up focus so Space does not press the button again; the keyboard keeps it', () => {
  let blurred = 0; const doc = { activeElement: { blur: () => blurred++ } }; input.letGo({ detail: 0 }, doc); assert.equal(blurred, 0); input.letGo({ detail: 1 }, doc); assert.equal(blurred, 1);
});
