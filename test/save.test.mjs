import test from 'node:test';
import assert from 'node:assert/strict';
import { load, store, fresh, runFragments, KEY } from '../src/save.js';
import { make } from './helpers.mjs';
const box = (text) => { const m = new Map(text === undefined ? [] : [[KEY, text]]); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const base = (structs, olympus = 1) => JSON.stringify({ ...fresh(), base: { olympus, structs } });

test('a save survives a round trip', () => {
  const g = make({ coins: 9999 }); g.command({ type: 'build', kind: 'zeus', r: 5, c: 8 }); g.command({ type: 'build', kind: 'wall', r: 3, c: 3 }); const s = fresh(); s.wins = 2; s.base = g.exportBase(); s.collection.fragments.zeus = 13; s.collection.boxes = 1;
  const b = box(); store(b, s); assert.deepEqual(load(b), s);
});
test('broken, old or wrong-shaped data gives a fresh save', () => { for (const t of ['{', '[]', 'null', '5', '{"v":0}', '{"v":1}', '']) assert.deepEqual(load(box(t)), fresh(), t); });
test('storage that throws gives a fresh save and does not crash', () => { const bad = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }; assert.deepEqual(load(bad), fresh()); store(bad, fresh()); assert.deepEqual(load(null), fresh()); });
test('a base that makes no sense is dropped, the rest is kept', () => {
  const ok = { kind: 'zeus', r: 5, c: 8, level: 1, spent: 160 };
  for (const structs of [[{ ...ok, kind: 'cthulhu' }], [ok, ok], [{ ...ok, level: 9 }], [{ ...ok, r: 1, c: 5 }], [{ ...ok, spent: 'x' }], [{ ...ok, spent: 1e9 }], 'no']) assert.equal(load(box(base(structs))).base, null);
  assert.equal(load(box(base([ok], 7))).base, null); assert.deepEqual(load(box(base([ok]))).base.structs, [ok]);
});
test('numbers that make no sense are repaired', () => { const s = fresh(); s.wins = -3; s.collection.boxes = 'x'; s.collection.fragments = { zeus: -5, nope: 4, ares: 7 }; const l = load(box(JSON.stringify(s))); assert.equal(l.wins, 0); assert.equal(l.collection.boxes, 0); assert.deepEqual(l.collection.fragments, { ares: 7 }); });
test('each run starts with at least 10 fragments of every tower', () => { const s = fresh(); s.collection.fragments = { zeus: 14, ares: 2 }; assert.deepEqual(runFragments(s), { archer: 10, athena: 10, ares: 10, poseidon: 10, zeus: 14 }); });
