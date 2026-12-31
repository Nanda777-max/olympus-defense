// First-win rewards and the Titan Chest.
import test from 'node:test';
import assert from 'node:assert/strict';
import { openChest, openBox } from '../src/sim/boxes.js';
import { load, store, fresh, bankWin, KEY } from '../src/save.js';
import { rng } from '../src/sim/rng.js';
import { RARITIES, DUPES } from '../src/data/boxes.js';
import { LEVEL1 } from '../src/data/level1.js';
import { make } from './helpers.mjs';
import { chanceBy, firstBy } from './odds.mjs';
const col = (chests = ['atlas']) => ({ cards: {}, fragments: {}, sinceEpic: 0, sinceLegendary: 0, boxes: 0, coins: 0, chests });
const fixed = (...n) => () => n.shift(), disk = (text) => ({ getItem: () => text, setItem(k, v) { this.last = v; } });
const good = (b) => RARITIES.indexOf(b.rarity) >= 1;

test('a Titan Chest gives three cards, and the last is Rare or better only when the first two were not', () => {
  const c = col(), got = openChest(c, fixed(0, 0, 0, 0, 0, 0)); assert.equal(got.titan, 'atlas'); assert.deepEqual(got.cards.map((b) => b.rarity), ['common', 'common', 'rare']); assert.equal(got.cards[2].forced, 'rare'); assert.deepEqual(c.chests, []);
  const d = openChest(col(), fixed(0.7, 0, 0, 0, 0, 0)); assert.deepEqual(d.cards.map((b) => b.rarity), ['rare', 'common', 'common']); assert.equal(d.cards[2].forced, null);
});
test('over 5,000 chests every one has a Rare or better, and the first two cards follow the normal odds', () => {
  const rand = rng(8), first = {}; for (let i = 0; i < 5000; i++) { const { cards } = openChest(col(), rand); assert.equal(cards.length, 3); assert.ok(cards.some(good)); for (const b of cards.slice(0, 2)) first[b.rarity] = (first[b.rarity] || 0) + 1; }
  assert.ok(Math.abs(first.common / 100 - 65) < 2); assert.ok(Math.abs(first.legendary / 100 - 2) < 0.7);
});
test('chest cards follow the normal rules: repeats become fragments and each card moves the guarantees', () => {
  const c = col(), { cards } = openChest(c, fixed(0, 0, 0, 0, 0, 0)); assert.ok(cards[0].unlocked && cards[1].duplicate); assert.equal(c.fragments[cards[0].kind], DUPES.common); assert.deepEqual([c.sinceEpic, c.sinceLegendary], [3, 3]);
  const d = { ...col(), sinceLegendary: 30 }; assert.equal(openChest(d, fixed(0, 0, 0, 0, 0, 0)).cards[0].rarity, 'legendary');
});
test('no chest, nothing opens', () => { const c = col([]); assert.equal(openChest(c, rng(1)), null); assert.deepEqual(c.cards, {}); });

test('the first win pays a box and the Titan Chest; later wins pay coins only', () => {
  const s = fresh(), win = (opts) => { const g = make(opts); g.earn(50); return bankWin(s, g); };
  assert.deepEqual(win(), { kept: true, boxes: 1, chest: 'atlas', coins: 50 }); assert.equal(s.collection.boxes, 4); assert.deepEqual(s.collection.chests, ['atlas']);
  assert.deepEqual(win(), { kept: false, boxes: 0, chest: null, coins: 50 }); assert.deepEqual(win({ paysBoxes: false }), { kept: false, boxes: 0, chest: null, coins: LEVEL1.replayCoins });
  assert.equal(s.collection.boxes, 4); assert.deepEqual(s.collection.chests, ['atlas']); assert.equal(s.collection.coins, 100 + LEVEL1.replayCoins); assert.equal(s.wins, 3);
});
test('a chest that was opened stays opened after a reload, and beating Atlas again gives no other', () => {
  const s = fresh(); bankWin(s, make()); openChest(s.collection, rng(2)); const d = disk(null); store(d, s); const l = load(disk(d.last)); assert.deepEqual(l, s); assert.equal(bankWin(l, make()).chest, null); assert.deepEqual(l.collection.chests, []);
});
test('a chest waiting to be opened survives a reload; made-up ones do not', () => {
  const s = fresh(); bankWin(s, make()); assert.deepEqual(load(disk(JSON.stringify(s))).collection.chests, ['atlas']);
  s.collection.chests = ['atlas', 'atlas', 'kronos', 7]; assert.deepEqual(load(disk(JSON.stringify(s))).collection.chests, ['atlas']); s.titans = []; assert.deepEqual(load(disk(JSON.stringify(s))).collection.chests, []);
});
const old = (wins, cards) => { const s = fresh(); delete s.cleared; delete s.titans; delete s.collection.chests; s.wins = wins; s.collection.cards = cards; return load(disk(JSON.stringify(s))); };
test('a save from before this change: a past win already used the first box but still gets the chest', () => {
  const s = old(2, { archer: 1 }); assert.deepEqual([s.cleared, s.titans, s.collection.chests], [[1], ['atlas'], ['atlas']]); assert.equal(bankWin(s, make()).boxes, 0);
  const none = old(0, { archer: 1 }); assert.deepEqual([none.cleared, none.titans, none.collection.chests], [[], [], []]);
});
test('a save from before this change: extra cards become fragments, as if the new numbers had always been in place', () => {
  const f = (kind, n) => { const c = old(0, { archer: 1, [kind]: n }).collection; return [c.cards[kind], c.fragments[kind] || 0]; };
  assert.deepEqual(f('ares', 1), [1, 0]); assert.deepEqual(f('ares', 2), [2, 0]); assert.deepEqual(f('ares', 3), [2, 6]);
  assert.deepEqual(f('apollo', 2), [2, 0]); assert.deepEqual(f('apollo', 3), [3, 5]); assert.deepEqual(f('apollo', 4), [3, 13]); assert.deepEqual(f('apollo', 5), [3, 16]);
});
test('exact odds: half of all players hold a Legendary by box 22, and real draws agree', () => {
  const any = chanceBy(31), players = 6000; assert.ok(any[21] < 0.5 && any[22] > 0.5); assert.ok(Math.abs(any[31] - 1) < 1e-9);
  let by = 0; for (let i = 1; i <= players; i++) { const c = { ...col([]), boxes: 22 }, rand = rng(i * 7919); while (c.boxes) if (openBox(c, rand).rarity === 'legendary') { by++; break; } }
  assert.ok(Math.abs(by / players - any[22]) < 0.025, `${by / players} against ${any[22]}`);
});
test('exact odds: how the first Legendary comes adds up, and real draws agree', () => {
  const by = firstBy(), n = 6000, got = { luck: 0, epic: 0, sure: 0 }; assert.ok(Math.abs(by.luck + by.epic + by.sure - 1) < 1e-9); assert.ok(Math.abs(by.sure - (1 - chanceBy(30)[30])) < 1e-9);
  for (let i = 1; i <= n; i++) { const c = { ...col([]), boxes: 31 }, rand = rng(i * 104729); for (;;) { const b = openBox(c, rand); if (b.rarity === 'legendary') { got[{ legendary: 'sure', epic: 'epic' }[b.forced] ?? 'luck']++; break; } } } for (const k in by) assert.ok(Math.abs(got[k] / n - by[k]) < 0.025, k);
});
