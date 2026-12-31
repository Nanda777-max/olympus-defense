// Reward boxes: rarity first, then a tower in that rarity, with two guarantees.
import { ODDS, PITY, CARDS, DUPES, UNLOCK_FRAGMENTS, RARITIES, BOX } from '../data/boxes.js';
import { TOWERS, KINDS } from '../data/towers.js';

export const need = (kind) => CARDS[TOWERS[kind].rarity];
export const unlocked = (c, kind) => (c.cards[kind] || 0) >= need(kind);
export const collected = (c) => KINDS.filter((k) => unlocked(c, k));
export const due = (c) => ({ epic: Math.max(0, PITY.epic - c.sinceEpic), legendary: Math.max(0, PITY.legendary - c.sinceLegendary) }); // boxes to go before the guaranteed one

// Draws one reward and puts it in the collection. Paying for the box is the caller's job.
export function draw(c, rand) {
  const forced = c.sinceLegendary >= PITY.legendary ? 'legendary' : c.sinceEpic >= PITY.epic ? 'epic' : null, pool = RARITIES.slice(forced ? RARITIES.indexOf(forced) : 0);
  let roll = rand() * pool.reduce((a, k) => a + ODDS[k], 0), rarity = pool.at(-1);
  for (const k of pool) { if (roll < ODDS[k]) { rarity = k; break; } roll -= ODDS[k]; }
  const kinds = KINDS.filter((k) => TOWERS[k].rarity === rarity), kind = kinds[Math.floor(rand() * kinds.length)], had = unlocked(c, kind);
  if (!had) c.cards[kind] = (c.cards[kind] || 0) + 1;
  const now = !had && unlocked(c, kind), fragments = had ? DUPES[rarity] : now ? UNLOCK_FRAGMENTS[rarity] : 0; if (fragments) c.fragments[kind] = (c.fragments[kind] || 0) + fragments;
  c.sinceLegendary = rarity === 'legendary' ? 0 : c.sinceLegendary + 1; c.sinceEpic = rarity === 'epic' || rarity === 'legendary' ? 0 : c.sinceEpic + 1;
  return { kind, rarity, fragments, unlocked: now, duplicate: had, cards: c.cards[kind], need: need(kind), forced };
}
export function openBox(c, rand) { if (!(c.boxes > 0)) return null; c.boxes--; return draw(c, rand); }
export function buyBox(c, rand) { if (!(c.coins >= BOX.price)) return null; c.coins -= BOX.price; return draw(c, rand); }
