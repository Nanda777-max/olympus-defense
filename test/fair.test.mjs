import test from 'node:test';
import assert from 'node:assert/strict';
import { openBox, collected } from '../src/sim/boxes.js';
import { rng } from '../src/sim/rng.js';
import { fresh, load, store, bankWin, KEY } from '../src/save.js';
import { BOX, ODDS } from '../src/data/boxes.js';
import { make } from './helpers.mjs';
const fixed = (...v) => () => v.shift() ?? 0, disk = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('a common card in a starter box is a god you do not have, and later boxes may repeat', () => {
  for (const r of [0, 0.5, 0.99]) { const c = fresh().collection, got = [0, 1, 2].map(() => openBox(c, fixed(0, r))); assert.deepEqual(got.slice(0, 2).map((b) => b.kind).sort(), ['hestia', 'tyche']); assert.ok(got[0].unlocked && got[1].unlocked && !got[2].unlocked); assert.equal(c.starters, 0); }
  const c = fresh().collection; c.starters = 0; assert.equal(openBox(c, fixed(0, 0)).kind, 'archer');
});
test('starter boxes keep the same chance for every rarity', () => {
  const rand = rng(5), got = {}, n = 30000; for (let i = 0; i < n; i++) { const { rarity } = openBox(fresh().collection, rand); got[rarity] = (got[rarity] || 0) + 1; } for (const k of Object.keys(ODDS)) assert.ok(Math.abs(got[k] / n * 100 - ODDS[k]) < 1, `${k} ${got[k]}`);
});
test('few new players open all three starter boxes and unlock nobody', () => { const rand = rng(9); let none = 0; for (let i = 0; i < 10000; i++) { const c = fresh().collection; while (c.boxes) openBox(c, rand); if (collected(c).length === 1) none++; } assert.ok(none / 10000 < 0.035, String(none)); });
test('an older save keeps the starter boxes it has not opened, and never gains any', () => {
  const back = (change) => { const d = disk(), s = fresh(); delete s.collection.starters; change(s); store(d, s); return load(d).collection.starters; };
  assert.equal(back(() => {}), 3); assert.equal(back((s) => { s.collection.boxes = 1; }), 1); assert.equal(back((s) => { s.collection.boxes = 1; s.cleared = [1]; s.titans = ['atlas']; }), 0); assert.equal(back((s) => { s.collection.boxes = 4; s.cleared = [1]; s.titans = ['atlas']; }), 3);
  const d = disk(), s = fresh(); openBox(s.collection, rng(1)); store(d, s); assert.equal(load(d).collection.starters, 2); d.setItem(KEY, d.getItem(KEY).replace('"starters":2', '"starters":99')); assert.equal(load(d).collection.starters, 2); // never more than the boxes there are
});
test('the first win banks everything, and a replay from an empty field at most one box', () => {
  const s = fresh(), win = (n) => { const g = make(); g.earn(n); return bankWin(s, g); }; assert.equal(win(344).coins, 344); assert.equal(s.collection.coins, 344);
  const again = win(344); assert.equal(again.coins, BOX.price); assert.equal(again.full, true); assert.equal(s.collection.coins, 344 + BOX.price); const small = win(30); assert.equal(small.coins, 30); assert.ok(!small.full);
});
