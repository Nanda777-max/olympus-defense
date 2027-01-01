// Reward boxes: rarity first, then a tower in that rarity, with two guarantees.
import { ODDS, PITY, CARDS, DUPES, UNLOCK_FRAGMENTS, RARITIES, BOX, CHEST, UNIVERSAL } from '../data/boxes.js';
import { TOWERS, KINDS } from '../data/towers.js';

export const need = (kind) => CARDS[TOWERS[kind].rarity];
export const unlocked = (c, kind) => (c.cards[kind] || 0) >= need(kind);
export const collected = (c) => KINDS.filter((k) => unlocked(c, k));
export const due = (c) => ({ epic: Math.max(0, PITY.epic - c.sinceEpic), legendary: Math.max(0, PITY.legendary - c.sinceLegendary) }); // boxes to go before the guaranteed one

// Rarity first, then a tower in it. lowest: nothing below this rarity.
export function rollKind(rand, lowest = null, owned = null) { // owned: says which commons to pass over, in a starter box
  const pool = RARITIES.slice(lowest ? RARITIES.indexOf(lowest) : 0); let roll = rand() * pool.reduce((a, k) => a + ODDS[k], 0), rarity = pool.at(-1);
  for (const k of pool) { if (roll < ODDS[k]) { rarity = k; break; } roll -= ODDS[k]; }
  const all = KINDS.filter((k) => TOWERS[k].rarity === rarity), fresh = owned && rarity === 'common' ? all.filter((k) => !owned(k)) : [], kinds = fresh.length ? fresh : all; return { rarity, kind: kinds[Math.floor(rand() * kinds.length)] };
}
// Puts one card in the collection: a card for a locked tower, fragments for one already owned.
function give(c, kind) {
  const { rarity } = TOWERS[kind], had = unlocked(c, kind); if (!had) c.cards[kind] = (c.cards[kind] || 0) + 1;
  const now = !had && unlocked(c, kind), fragments = had ? DUPES[rarity] : now ? UNLOCK_FRAGMENTS[rarity] : 0; if (fragments) c.fragments[kind] = (c.fragments[kind] || 0) + fragments;
  return { kind, rarity, fragments, unlocked: now, duplicate: had, cards: c.cards[kind], need: need(kind) };
}
// Draws one reward. Paying for the box is the caller's job. floor: the lowest rarity it may give, used by the Titan Chest.
export function draw(c, rand, floor = null, starter = false) {
  const forced = c.sinceLegendary >= PITY.legendary ? 'legendary' : c.sinceEpic >= PITY.epic ? 'epic' : floor, { rarity, kind } = rollKind(rand, forced, starter ? (k) => unlocked(c, k) : null), got = give(c, kind);
  c.sinceLegendary = rarity === 'legendary' ? 0 : c.sinceLegendary + 1; c.sinceEpic = rarity === 'epic' || rarity === 'legendary' ? 0 : c.sinceEpic + 1; c.universal = (c.universal || 0) + UNIVERSAL.perCard;
  return { ...got, forced, universal: UNIVERSAL.perCard };
}
// One card of a chosen god for Universal Fragments. Only locked Rare and Epic gods. It is not a box, so both guarantees stay where they are.
export function canSwap(c, kind) {
  const price = Object.hasOwn(TOWERS, kind ?? '') ? UNIVERSAL.price[TOWERS[kind].rarity] : 0, short = price - (c.universal || 0);
  return !price ? { ok: false, reason: 'Only Rare and Epic gods can be swapped for' } : unlocked(c, kind) ? { ok: false, reason: 'Already unlocked' } : short > 0 ? { ok: false, reason: `${short} more Universal Fragments needed`, price } : { ok: true, price };
}
export function swap(c, kind) { const can = canSwap(c, kind); if (!can.ok) return null; c.universal -= can.price; return { ...give(c, kind), forced: null, universal: 0, swapped: can.price }; }
export function openBox(c, rand) { if (!(c.boxes > 0)) return null; c.boxes--; const starter = c.starters > 0; if (starter) c.starters--; return draw(c, rand, null, starter); }
export function openChest(c, rand) { // each card is an ordinary draw, so it also moves the guarantees
  if (!c.chests?.length) return null; const titan = c.chests.shift(), cards = [], low = RARITIES.indexOf(CHEST.floor);
  for (let i = 1; i <= CHEST.cards; i++) cards.push(draw(c, rand, i === CHEST.cards && !cards.some((b) => RARITIES.indexOf(b.rarity) >= low) ? CHEST.floor : null)); return { titan, cards };
}
export function buyBox(c, rand) { if (!(c.laurels >= BOX.price)) return null; c.laurels -= BOX.price; return draw(c, rand); }
