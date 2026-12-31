// The limit on boxes sold in a level, Universal Fragments, and what survives a loss or a reload.
import test from 'node:test';
import assert from 'node:assert/strict';
import { swap, canSwap, openBox, openChest, buyBox, unlocked } from '../src/sim/boxes.js';
import { load, store, fresh, bankWin, boxesLeft, buyInLevel } from '../src/save.js';
import { rng } from '../src/sim/rng.js';
import { BOX, UNIVERSAL, UNLOCK_FRAGMENTS, ODDS, CARDS, DUPES, PITY } from '../src/data/boxes.js';
import { TOWERS, KINDS } from '../src/data/towers.js';
import { make, build } from './helpers.mjs';
const disk = () => { let v = null; return { getItem: () => v, setItem: (k, x) => { v = x; } }; }, reload = (s) => { const d = disk(); store(d, s); return load(d); };
const level = (s, opts = {}) => { const g = make({ fragments: s.collection.fragments, boxStock: boxesLeft(s, 1), ...opts }); g.earn(2000); return g; };
const buyAll = (s, g, rand) => { let n = 0; while (buyInLevel(s, g, rand)) n++; return n; };

test('the approved numbers: 3 boxes a level, 30 for a Rare card, 60 for an Epic, never a Legendary; nothing else moved', () => {
  assert.equal(BOX.perLevel, 3); assert.equal(BOX.price, 80); assert.deepEqual(UNIVERSAL.price, { rare: 30, epic: 60 });
  assert.deepEqual([ODDS, CARDS, DUPES, UNLOCK_FRAGMENTS, PITY], [{ common: 65, rare: 25, epic: 8, legendary: 2 }, { common: 1, rare: 2, epic: 3, legendary: 1 }, { common: 5, rare: 6, epic: 8, legendary: 15 }, { common: 0, rare: 0, epic: 5, legendary: 10 }, { epic: 8, legendary: 30 }]);
});
test('a level sells three boxes, then says why it sells no more', () => {
  const s = fresh(), g = level(s), had = g.coins; assert.equal(buyAll(s, g, rng(1)), 3); assert.equal(g.coins, had - 240); assert.equal(boxesLeft(s, 1), 0); assert.match(g.can({ type: 'buyBox' }).reason, /all 3 boxes/i); assert.equal(g.command({ type: 'buyBox' }).ok, false);
});
test('losing, leaving, restarting and reloading 200 times gives three boxes in all', () => {
  let s = fresh(), n = 0; const rand = rng(2); for (let i = 0; i < 200; i++) { const g = level(s); if (buyInLevel(s, g, rand)) n++; if (i % 2) g.phase = 'lost'; s = reload(s); } assert.equal(n, 3); assert.equal(boxesLeft(s, 1), 0); assert.equal(s.collection.universal, 3 * UNIVERSAL.perCard); assert.equal(s.collection.boxes, 3); assert.equal(s.collection.coins, 0);
});
test('a purchase is remembered when the page is reloaded in the middle of a level', () => { let s = fresh(); const g = level(s); buyInLevel(s, g, rng(3)); s = reload(s); assert.equal(boxesLeft(s, 1), 2); assert.equal(buyAll(s, level(s), rng(4)), 2); });
test('winning again does not refill a level, but the next level has its own three', () => {
  const s = fresh(); buyAll(s, level(s), rng(5)); bankWin(s, level(s)); bankWin(s, level(s)); bankWin(s, level(s, { base: s.base, paysBoxes: false }), true); assert.equal(boxesLeft(s, 1), 0); assert.equal(boxesLeft(s, 2), 3);
});
test('the saved base sells no boxes and uses up none', () => { const s = fresh(), g = level(s, { paysBoxes: false }); assert.equal(buyInLevel(s, g, rng(1)), null); assert.equal(boxesLeft(s, 1), 3); });
test('free boxes, Titan Chests and the treasury do not use up the three', () => {
  const s = fresh(), c = s.collection, rand = rng(6); c.chests = ['atlas']; c.coins = 800; while (c.boxes) openBox(c, rand); openChest(c, rand); for (let i = 0; i < 10; i++) assert.ok(buyBox(c, rand)); assert.equal(boxesLeft(s, 1), 3); assert.equal(c.universal, 16 * UNIVERSAL.perCard);
});

const rich = (universal, cards = {}) => ({ ...fresh().collection, universal, cards: { archer: 1, ...cards } });
test('a swap gives one card of the chosen god for the right price', () => {
  const c = rich(100), got = swap(c, 'ares'); assert.equal(c.universal, 70); assert.equal(c.cards.ares, 1); assert.deepEqual([got.kind, got.unlocked, got.cards, got.need], ['ares', false, 1, 2]);
  assert.ok(swap(c, 'ares').unlocked); assert.equal(c.universal, 40); assert.equal(swap(c, 'hermes'), null); assert.equal(c.universal, 40); assert.match(canSwap(c, 'hermes').reason, /20 more/);
});
test('the last Epic card by swap unlocks the god with the usual fragments', () => { const c = rich(60, { hermes: 2 }), got = swap(c, 'hermes'); assert.ok(got.unlocked && unlocked(c, 'hermes')); assert.equal(c.fragments.hermes, UNLOCK_FRAGMENTS.epic); assert.equal(c.universal, 0); });
test('Legendary, Common, owned and unknown towers cannot be swapped for', () => {
  const c = rich(1000, { ares: 2 }); for (const k of ['zeus', 'poseidon', 'hades', 'tyche', 'archer', 'ares', 'nope', undefined]) { assert.equal(canSwap(c, k).ok, false, k); assert.equal(swap(c, k), null, k); } assert.equal(c.universal, 1000); assert.deepEqual(c.cards, { archer: 1, ares: 2 });
});
test('a swap leaves the fragments of every god and both guarantees alone', () => { const c = rich(60); c.fragments = { zeus: 12, archer: 40 }; c.sinceEpic = 5; c.sinceLegendary = 17; swap(c, 'apollo'); assert.deepEqual(c.fragments, { zeus: 12, archer: 40 }); assert.deepEqual([c.sinceEpic, c.sinceLegendary], [5, 17]); });
test('with swaps, a chosen Epic never takes more than 90 cards and a chosen Rare never more than 30', () => {
  for (const [kind, most] of [['hermes', 90], ['ares', 30]]) for (let i = 1; i <= 400; i++) { const c = rich(0), rand = rng(i * 31); let n = 0; while (!unlocked(c, kind)) { c.boxes = 1; openBox(c, rand); n++; swap(c, kind); assert.ok(n <= most, `${kind} ${n}`); } }
});
test('fragments: a loss costs nothing, a win that keeps the base charges once, universal ones never move', () => {
  let s = fresh(); s.collection.cards.zeus = 1; s.collection.fragments = { zeus: 12 }; s.collection.universal = 44; const lift = (opts) => { const g = level(s, opts); g.coins = 9999; if (!opts?.base) build(g, 'zeus', 5, 8); while (g.command({ type: 'upgrade', r: 5, c: 8 }).ok); return g; };
  for (let i = 0; i < 100; i++) { lift().phase = 'lost'; s = reload(s); } assert.equal(s.collection.fragments.zeus, 12); bankWin(s, lift()); s = reload(s); assert.equal(s.collection.fragments.zeus, 2); assert.equal(s.base.structs[0].level, 3);
  for (let i = 0; i < 5; i++) { bankWin(s, lift({ base: s.base, paysBoxes: false }), true); s = reload(s); } assert.equal(s.collection.fragments.zeus, 2); assert.equal(s.collection.universal, 44);
});
test('the guarantees count on across sessions: reloading after every box changes no draw', () => {
  const run = (again) => { let s = fresh(); const rand = rng(12), out = []; for (let i = 0; i < 150; i++) { s.collection.boxes = 1; out.push(openBox(s.collection, rand).kind); if (again) s = reload(s); } return [out, s]; }; assert.deepEqual(run(true), run(false));
});
test('an older save starts with three boxes to buy and no Universal Fragments; odd numbers are repaired', () => {
  const s = fresh(); delete s.bought; delete s.collection.universal; const l = reload(s); assert.deepEqual(l.bought, {}); assert.equal(l.collection.universal, 0); assert.equal(boxesLeft(l, 1), 3);
  l.bought = { 1: 99, 7: 2, x: 1 }; l.collection.universal = -4; const m = reload(l); assert.deepEqual(m.bought, { 1: 3 }); assert.equal(m.collection.universal, 0); assert.ok(KINDS.every((k) => TOWERS[k]));
});
