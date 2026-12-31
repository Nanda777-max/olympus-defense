// The campaign: which level is open, how a base grows, what a replay keeps, and what level 2 pays.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/sim/game.js';
import { LEVELS } from '../src/data/levels.js';
import { TITANS } from '../src/data/boxes.js';
import { openChest } from '../src/sim/boxes.js';
import { rng } from '../src/sim/rng.js';
import { load, store, fresh, bankWin, keepBase, keepLayout, entry, startOf, worth, KEY } from '../src/save.js';
import { build } from './helpers.mjs';
const [ONE, TWO] = LEVELS, disk = (text) => ({ getItem: () => text, setItem(k, v) { this.last = v; } }), reload = (s) => { const d = disk(null); store(d, s); return load(disk(d.last)); };
const enter = (s, level, saved) => { const g = new Game({ level, ...startOf(s, level, saved) }); g.coins += 9000; return g; };
const own = () => { const s = fresh(); s.collection.cards = { archer: 1, zeus: 1 }; s.collection.fragments = { zeus: 40 }; return s; };
const winOne = (s = own()) => { const g = enter(s, ONE, false); build(g, 'zeus', 5, 14); build(g, 'wall', 3, 3); return [s, bankWin(s, g, false)]; };

test('level 2 opens after the first win on level 1 and is played with the saved base', () => {
  const s = fresh(); assert.deepEqual(entry(s, ONE), { open: true, empty: true, saved: false, why: '' }); assert.equal(entry(s, TWO).open, false); assert.match(entry(s, TWO).why, /level 1/);
  winOne(s); assert.deepEqual(entry(s, ONE), { open: true, empty: true, saved: true, why: '' }); assert.deepEqual(entry(s, TWO), { open: true, empty: false, saved: true, why: '' });
  s.base = null; assert.equal(entry(s, TWO).open, false); assert.match(entry(s, TWO).why, /save a base/);
});
test('every level names a Titan who has a chest, and has a line for each wave', () => { for (const l of LEVELS) { assert.ok(TITANS[l.boss], l.name); assert.equal(l.bonus.length, l.waves.length); assert.equal(l.tips.length, l.waves.length); } });
test('the first level 2 win grows the base, pays a box, a chest and the earned coins', () => {
  const [s] = winOne(), g = enter(s, TWO, true); assert.equal(g.structs.size, 2); assert.equal(g.coins, 9250); assert.equal(g.paysBoxes, true); g.earn(70); build(g, 'archer', 9, 9);
  assert.deepEqual(bankWin(s, g, true), { kept: true, boxes: 1, chest: 'iapetus', coins: 70 }); assert.equal(s.base.structs.length, 3); assert.deepEqual(s.base.grew, [1, 2]); assert.deepEqual(s.collection.chests, ['atlas', 'iapetus']); assert.equal(openChest(s.collection, rng(1)).titan, 'atlas');
});
test('replaying a level with the saved base never makes the base richer', () => {
  const [s] = winOne(), had = worth(s.base), before = JSON.stringify(s.base); for (let i = 0; i < 5; i++) { const g = enter(s, ONE, true); assert.equal(g.paysBoxes, false); build(g, 'zeus', 7, 14); g.command({ type: 'upgrade', r: 5, c: 14 }); g.command({ type: 'upgradeBase' }); const pay = bankWin(s, g, true); assert.equal(pay.kept, false); assert.equal(pay.coins, 20); }
  assert.equal(JSON.stringify(s.base), before); assert.equal(worth(s.base), had); assert.equal(s.collection.fragments.zeus, 40);
});
test('after a replay the new places can be saved, but nothing bought, sold or upgraded in it', () => {
  const [s] = winOne(), g = enter(s, ONE, true); g.command({ type: 'move', r: 5, c: 14, tr: 7, tc: 14 }); for (let i = 0; i < 2; i++) g.command({ type: 'upgrade', r: 7, c: 14 }); g.command({ type: 'sell', r: 3, c: 3 }); build(g, 'archer', 3, 3); bankWin(s, g, true); keepLayout(s, g);
  assert.deepEqual(s.base.structs.map(({ kind, r, c, level, spent }) => [kind, r, c, level, spent]).sort(), [['wall', 3, 3, 1, 3], ['zeus', 7, 14, 1, 160]]); assert.equal(s.base.olympus, 1); assert.equal(s.collection.fragments.zeus, 40); assert.deepEqual(s.base.grew, [1]); assert.deepEqual(reload(s).base, s.base);
});
test('a sold piece whose square was taken goes to the nearest free one', () => { const [s] = winOne(), g = enter(s, ONE, true); g.command({ type: 'sell', r: 3, c: 3 }); g.command({ type: 'move', r: 5, c: 14, tr: 3, tc: 3 }); keepLayout(s, g); assert.equal(s.base.structs.length, 2); const w = s.base.structs.find((x) => x.kind === 'wall'); assert.equal(Math.abs(w.r - 3) + Math.abs(w.c - 3), 1); assert.deepEqual(reload(s).base, s.base); });
test('a base that was swapped in later may still grow once in each level', () => {
  const [s] = winOne(); bankWin(s, enter(s, TWO, true), true); assert.deepEqual(s.base.grew, [1, 2]); const g = enter(s, ONE, false); build(g, 'archer', 4, 4); bankWin(s, g, false); keepBase(s, g); assert.deepEqual(s.base.grew, [1]);
  const again = enter(s, TWO, true); assert.equal(again.paysBoxes, false, 'level 2 itself was won before'); build(again, 'archer', 8, 8); const pay = bankWin(s, again, true); assert.deepEqual(pay, { kept: true, boxes: 0, chest: null, coins: 20 }); assert.equal(s.base.structs.length, 2); assert.deepEqual(s.base.grew, [1, 2]);
});
test('losing level 2 changes nothing but the boxes that were bought', () => { const [s] = winOne(), before = JSON.stringify(s), g = enter(s, TWO, true); build(g, 'zeus', 7, 14); g.phase = 'lost'; assert.equal(JSON.stringify(s), before); });
test('fragments from a tower cleared off the south gate are paid back only by a win', () => {
  const s = own(), g = enter(s, ONE, false); build(g, 'zeus', 12, 9); for (let i = 0; i < 2; i++) g.command({ type: 'upgrade', r: 12, c: 9 }); bankWin(s, g, false); assert.equal(s.collection.fragments.zeus, 30); const two = enter(s, TWO, true); assert.equal(two.fragments.zeus, 40); assert.equal(s.collection.fragments.zeus, 30); bankWin(s, two, true); assert.equal(s.collection.fragments.zeus, 40); assert.equal(s.base.structs.length, 0);
});
test('a save from before level 2 keeps its base and its record', () => {
  const s = own(); s.wins = 4; s.best = 812; s.cleared = [1]; s.titans = ['atlas']; s.base = { olympus: 2, structs: [{ kind: 'zeus', r: 5, c: 8, level: 3, spent: 464 }] }; const l = load(disk(JSON.stringify(s))); assert.deepEqual(l.best, { 1: 812 }); assert.deepEqual(l.base, { ...s.base, grew: [1] }); assert.equal(entry(l, TWO).open, true); assert.deepEqual(reload(l), l);
});
test('the best result is kept for each level', () => { const [s] = winOne(), g = enter(s, TWO, true); g.olympus.hp = 333.2; bankWin(s, g, true); assert.deepEqual(s.best, { 1: 1000, 2: 334 }); assert.deepEqual(reload(s), s); });
