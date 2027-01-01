// Laurels: what a win pays, once a day for each level, and what becomes of the old treasury.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buyBox } from '../src/sim/boxes.js';
import { rng } from '../src/sim/rng.js';
import { fresh, load, store, bankWin, waiting, day, KEY } from '../src/save.js';
import { BOX, LAURELS } from '../src/data/boxes.js';
import { LEVEL2 } from '../src/data/level2.js';
import { make } from './helpers.mjs';
const disk = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; }, reload = (s, today) => { const d = disk(); store(d, s); return load(d, today); };
const win = (s, today, { part = 1, saved = false, ...opts } = {}) => { const g = make(opts); g.olympus.hp = g.olympus.max * part; return bankWin(s, g, saved, today); };

test('the numbers from the simulation', () => { assert.deepEqual(LAURELS, { first: 12, health: 4, daily: 4, wait: 3 }); assert.equal(BOX.price, 4); });
test('a first win pays 12, and up to 4 more for the health of Olympus', () => {
  for (const [part, pay] of [[1, 16], [0.4, 14], [0.01, 12]]) { const s = fresh(), got = win(s, 100, { part }); assert.equal(got.laurels, pay); assert.equal(got.first, true); assert.equal(s.collection.laurels, pay); }
});
test('a replay pays once a day, with either base, and the day after again', () => {
  const s = fresh(); win(s, 100); const had = s.collection.laurels; for (let i = 0; i < 50; i++) assert.equal(win(s, 100, { saved: i % 2 === 0 }).laurels, 0); assert.equal(s.collection.laurels, had);
  assert.equal(waiting(s, 1, 101), 1); assert.equal(win(s, 101, { saved: true }).laurels, 4); assert.equal(win(s, 101).laurels, 0); assert.equal(s.collection.laurels, had + 4); assert.equal(win(s, 102).laurels, 4);
});
test('missed days wait, three at most, and one win collects them', () => {
  const s = fresh(); win(s, 100); for (const [today, n] of [[100, 0], [101, 1], [102, 2], [103, 3], [140, 3]]) assert.equal(waiting(s, 1, today), n); const got = win(s, 140); assert.equal(got.laurels, 12); assert.equal(got.days, 3); assert.equal(waiting(s, 1, 140), 0); assert.equal(waiting(s, 1, 141), 1);
});
test('each level has its own day, and a level not yet won has none', () => { const s = fresh(); win(s, 100); assert.equal(waiting(s, 2, 105), 0); win(s, 105, { level: LEVEL2, saved: true }); assert.equal(waiting(s, 1, 105), 3); assert.equal(waiting(s, 2, 105), 0); });
test('coins left in a level pay nothing, and a level sells nothing for coins', () => { const s = fresh(), g = make({ coins: 5000 }); g.earn(1490); g.olympus.hp = 1; assert.equal(bankWin(s, g, false, 100).laurels, 12); assert.equal(s.collection.coins, undefined); assert.equal(g.can({ type: 'buyBox' }).ok, false); });
test('a box costs 4 laurels', () => { const c = fresh().collection; c.laurels = 3; assert.equal(buyBox(c, rng(1)), null); assert.equal(c.laurels, 3); c.laurels = 9; assert.ok(buyBox(c, rng(1)) && buyBox(c, rng(1))); assert.equal(buyBox(c, rng(1)), null); assert.equal(c.laurels, 1); });
test('an old treasury becomes laurels, 20 coins each and rounded up, once', () => {
  for (const [coins, laurels] of [[99, 5], [0, 0], [1, 1], [324, 17], [-4, 0], ['x', 0]]) { const s = fresh(); delete s.collection.laurels; delete s.paid; s.collection.coins = coins; s.collection.fragments = { archer: 15 }; s.collection.cards.hestia = 1; s.cleared = [1]; s.titans = ['atlas'];
    const l = reload(s, 200); assert.equal(l.collection.laurels, laurels, String(coins)); assert.equal(l.collection.coins, undefined); assert.deepEqual([l.collection.fragments, l.collection.cards], [{ archer: 15 }, { archer: 1, hestia: 1 }]); assert.equal(waiting(l, 1, 200), 1, 'a level won before laurels pays today'); assert.equal(reload(l, 200).collection.laurels, laurels); }
});
test('the day a level paid is kept over a reload, and odd values are repaired', () => {
  const s = fresh(); win(s, 100); assert.equal(waiting(reload(s, 100), 1, 100), 0); assert.deepEqual(reload(s, 100), s);
  s.paid = { 1: 9999, 2: 50, 7: 3 }; const l = reload(s, 100); assert.deepEqual(l.paid, { 1: 100 }, 'a clock that was ahead does not lock the level'); assert.equal(waiting(l, 1, 101), 1);
  const d = disk(); d.setItem(KEY, JSON.stringify({ ...fresh(), paid: 'x' })); assert.deepEqual(load(d, 100).paid, {});
});
test('a clock set back pays nothing', () => { const s = fresh(); win(s, 100); assert.equal(waiting(s, 1, 90), 0); assert.equal(win(s, 90).laurels, 0); assert.equal(s.paid[1], 100); });
test('a day changes at midnight where the player is', () => { const a = new Date(2027, 0, 5, 23, 59), b = new Date(2027, 0, 6, 0, 1); assert.equal(day(b) - day(a), 1); assert.equal(day(new Date(2027, 0, 5, 0, 1)), day(a)); });
