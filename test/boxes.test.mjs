import test from 'node:test';
import assert from 'node:assert/strict';
import { openBox, buyBox, unlocked, due } from '../src/sim/boxes.js';
import { rng } from '../src/sim/rng.js';
import { ODDS, PITY, CARDS, DUPES, UNLOCK_FRAGMENTS, BOX } from '../src/data/boxes.js';
import { TOWERS, KINDS } from '../src/data/towers.js';
const fresh = (boxes) => ({ cards: {}, fragments: {}, sinceEpic: 0, sinceLegendary: 0, boxes, laurels: 0 });
const fixed = (...n) => () => n.shift(); // a dice roll we choose

test('the numbers match the brief', () => {
  assert.deepEqual(ODDS, { common: 65, rare: 25, epic: 8, legendary: 2 }); assert.deepEqual(CARDS, { common: 1, rare: 2, epic: 3, legendary: 1 }); assert.deepEqual(PITY, { epic: 8, legendary: 30 });
});
test('odds match over 100,000 boxes without the guarantees, and gods in a tier are equally likely', () => {
  const n = 100000, c = fresh(n), rand = rng(3), got = {}, each = {};
  for (let i = 0; i < n; i++) { c.sinceEpic = c.sinceLegendary = 0; const b = openBox(c, rand); got[b.rarity] = (got[b.rarity] || 0) + 1; each[b.kind] = (each[b.kind] || 0) + 1; assert.equal(TOWERS[b.kind].rarity, b.rarity); }
  for (const [k, p] of Object.entries(ODDS)) assert.ok(Math.abs((got[k] / n) * 100 - p) < 1, k);
  for (const k of KINDS) assert.ok(Math.abs(each[k] / got[TOWERS[k].rarity] - 1 / 3) < 0.05, k);
});
test('after 8 boxes without an Epic the next is Epic or better, after 30 without a Legendary the next is Legendary', () => {
  const c = fresh(20000), rand = rng(9); let e = 0, l = 0, maxE = 0, maxL = 0;
  while (c.boxes) { const { rarity } = openBox(c, rand); l = rarity === 'legendary' ? 0 : l + 1; e = rarity === 'epic' || rarity === 'legendary' ? 0 : e + 1; maxE = Math.max(maxE, e); maxL = Math.max(maxL, l); }
  assert.equal(maxE, 8); assert.equal(maxL, 30);
});
test('the Legendary guarantee comes first and resets both counters; an Epic resets only its own', () => {
  const c = { ...fresh(5), sinceEpic: 8, sinceLegendary: 30 }, a = openBox(c, fixed(0, 0)); assert.equal(a.rarity, 'legendary'); assert.equal(a.forced, 'legendary'); assert.deepEqual([c.sinceEpic, c.sinceLegendary], [0, 0]);
  c.sinceEpic = 8; c.sinceLegendary = 12; const b = openBox(c, fixed(0, 0)); assert.equal(b.rarity, 'epic'); assert.equal(b.forced, 'epic'); assert.deepEqual([c.sinceEpic, c.sinceLegendary], [0, 13]);
  assert.deepEqual(due(c), { epic: 8, legendary: 17 });
});
test('a Legendary unlocks with one card, a Rare with two, an Epic with three', () => {
  const c = fresh(20), L = openBox(c, fixed(0.99, 0)); assert.equal(L.rarity, 'legendary'); assert.ok(L.unlocked); assert.ok(unlocked(c, L.kind)); assert.equal(c.fragments[L.kind], UNLOCK_FRAGMENTS.legendary);
  for (let i = 1; i <= 2; i++) { const b = openBox(c, fixed(0.7, 0)); assert.equal(b.rarity, 'rare'); assert.equal(b.cards, i); assert.equal(b.need, 2); assert.equal(b.fragments, 0); assert.equal(unlocked(c, b.kind), i === 2); }
  c.sinceEpic = 0; for (let i = 1; i <= 3; i++) { const b = openBox(c, fixed(0.95, 0)); assert.equal(b.rarity, 'epic'); assert.equal(b.unlocked, i === 3); }
});
test('a card for an unlocked tower always becomes fragments', () => {
  const c = fresh(3), a = openBox(c, fixed(0, 0)), b = openBox(c, fixed(0, 0)); assert.equal(a.kind, b.kind); assert.ok(a.unlocked && !b.unlocked); assert.equal(b.fragments, DUPES.common); assert.equal(c.cards[a.kind], 1); assert.equal(c.fragments[a.kind], DUPES.common);
  const d = fresh(3000), rand = rng(4); while (d.boxes) { const before = JSON.stringify([d.cards, d.fragments]); openBox(d, rand); assert.notEqual(JSON.stringify([d.cards, d.fragments]), before); }
});
test('no boxes or too few coins: nothing opens and nothing is taken', () => {
  const c = fresh(0); assert.equal(openBox(c, rng(1)), null); c.laurels = BOX.price - 1; assert.equal(buyBox(c, rng(1)), null); assert.equal(c.laurels, BOX.price - 1); c.laurels = BOX.price + 5; assert.ok(buyBox(c, rng(1))); assert.equal(c.laurels, 5); assert.equal(c.boxes, 0);
});
