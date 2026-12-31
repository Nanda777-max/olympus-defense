import test from 'node:test';
import assert from 'node:assert/strict';
import { openBox } from '../src/sim/boxes.js';
import { rng } from '../src/sim/rng.js';
import { ODDS, DUPES } from '../src/data/boxes.js';
import { TOWERS } from '../src/data/towers.js';
const fresh = (boxes) => ({ fragments: {}, sinceEpic: 0, sinceLegendary: 0, boxes });

test('odds match over 100,000 boxes without the guarantees', () => {
  const n = 100000, c = fresh(n), rand = rng(3), got = {};
  for (let i = 0; i < n; i++) { c.sinceEpic = c.sinceLegendary = 0; const b = openBox(c, rand); got[b.rarity] = (got[b.rarity] || 0) + 1; assert.equal(TOWERS[b.kind].rarity, b.rarity); }
  for (const [k, p] of Object.entries(ODDS)) assert.ok(Math.abs((got[k] / n) * 100 - p) < 1, k);
});
test('never more than 9 boxes in a row without an Epic, or 49 without a Legendary', () => {
  const c = fresh(20000), rand = rng(9); let e = 0, l = 0, maxE = 0, maxL = 0;
  while (c.boxes) { const { rarity } = openBox(c, rand); l = rarity === 'legendary' ? 0 : l + 1; e = rarity === 'epic' || rarity === 'legendary' ? 0 : e + 1; maxE = Math.max(maxE, e); maxL = Math.max(maxL, l); }
  assert.equal(maxE, 9); assert.equal(maxL, 49);
});
test('duplicates give 5, 5, 4 and 3 fragments', () => {
  assert.deepEqual(Object.values(DUPES), [5, 5, 4, 3]);
  const c = fresh(200), sum = {}, rand = rng(1); while (c.boxes) { const b = openBox(c, rand); assert.equal(b.fragments, DUPES[b.rarity]); sum[b.kind] = (sum[b.kind] || 0) + b.fragments; } assert.deepEqual(c.fragments, sum);
});
test('no boxes left: nothing opens', () => { const c = fresh(0); assert.equal(openBox(c, rng(1)), null); assert.equal(c.boxes, 0); });
