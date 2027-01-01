import test from 'node:test';
import assert from 'node:assert/strict';
import { load, store, fresh, bankWin, KEY } from '../src/save.js';
import { make } from './helpers.mjs';
const box = (text) => { const m = new Map(text === undefined ? [] : [[KEY, text]]); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const owned = () => { const s = fresh(); s.collection.cards = { archer: 1, zeus: 1, ares: 2 }; return s; };
const base = (structs, olympus = 1) => JSON.stringify({ ...owned(), base: { olympus, structs } });

test('a new player has the Archer Post and three boxes', () => { const c = fresh().collection; assert.deepEqual(c.cards, { archer: 1 }); assert.equal(c.boxes, 3); assert.equal(c.coins, 0); });
test('a save survives a round trip', () => {
  const g = make({ coins: 9999 }); g.command({ type: 'build', kind: 'zeus', r: 5, c: 8 }); g.command({ type: 'build', kind: 'wall', r: 3, c: 3 }); const s = owned(); s.wins = 2; s.base = { ...g.exportBase(), grew: [1] }; s.collection.fragments.zeus = 13; s.collection.boxes = s.collection.starters = 1; s.collection.coins = 45; s.collection.sinceEpic = 4;
  const b = box(); store(b, s); assert.deepEqual(load(b), s);
});
test('broken, old or wrong-shaped data gives a fresh save', () => { for (const t of ['{', '[]', 'null', '5', '{"v":1}', '{"v":2}', '']) assert.deepEqual(load(box(t)), fresh(), t); });
test('storage that throws gives a fresh save and does not crash', () => { const bad = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }; assert.deepEqual(load(bad), fresh()); store(bad, fresh()); assert.deepEqual(load(null), fresh()); });
test('a base that makes no sense is dropped, the rest is kept', () => {
  const ok = { kind: 'zeus', r: 5, c: 8, level: 1, spent: 160 };
  for (const structs of [[{ ...ok, kind: 'cthulhu' }], [ok, ok], [{ ...ok, level: 9 }], [{ ...ok, r: 1, c: 5 }], [{ ...ok, spent: 'x' }], [{ ...ok, spent: 1e9 }], [{ kind: 'wall', r: 3, c: 3, level: 4, spent: 3 }], 'no']) assert.equal(load(box(base(structs))).base, null);
  assert.equal(load(box(base([ok], 7))).base, null); assert.deepEqual(load(box(base([ok]))).base.structs, [ok]);
});
test('a base with a tower that was never unlocked is dropped', () => { assert.equal(load(box(base([{ kind: 'hades', r: 5, c: 8, level: 1, spent: 170 }]))).base, null); });
test('numbers that make no sense are repaired', () => { const s = fresh(); s.wins = -3; Object.assign(s.collection, { boxes: 'x', coins: -9, fragments: { zeus: -5, nope: 4, ares: 7 }, cards: { ares: 50, nope: 1, zeus: 'x' } }); const l = load(box(JSON.stringify(s))); assert.equal(l.wins, 0); assert.equal(l.collection.boxes, 0); assert.equal(l.collection.coins, 0); assert.deepEqual(l.collection.fragments, { ares: 7 }); assert.deepEqual(l.collection.cards, { archer: 1, ares: 2 }); });
test('a win pays the fragments used, banks the earned coins left and gives a box', () => {
  const s = owned(), g = make({ coins: 9999, fragments: { zeus: 12 } }); s.collection.fragments = { zeus: 12 }; g.command({ type: 'build', kind: 'zeus', r: 5, c: 8 }); for (let i = 0; i < 2; i++) g.command({ type: 'upgrade', r: 5, c: 8 }); g.earned = 500; g.coins = 61.5; g.olympus.hp = 399.2;
  bankWin(s, g); assert.equal(s.collection.fragments.zeus, 2); assert.equal(s.collection.coins, 61); assert.equal(s.collection.boxes, 4); assert.equal(s.wins, 1); assert.equal(s.best[1], 400); assert.equal(s.base.structs.length, 1);
});
