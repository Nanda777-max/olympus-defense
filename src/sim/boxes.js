// Reward boxes: fixed odds with two guarantees.
import { ODDS, PITY, DUPES, RARITIES } from '../data/boxes.js';
import { TOWERS, KINDS } from '../data/towers.js';

export function openBox(c, rand) {
  if (!(c.boxes > 0)) return null;
  const legend = c.sinceLegendary + 1 >= PITY.legendary, epic = c.sinceEpic + 1 >= PITY.epic, pool = RARITIES.slice(legend ? 3 : epic ? 2 : 0);
  let roll = rand() * pool.reduce((a, k) => a + ODDS[k], 0), rarity = pool.at(-1);
  for (const k of pool) { if (roll < ODDS[k]) { rarity = k; break; } roll -= ODDS[k]; }
  const kinds = KINDS.filter((k) => TOWERS[k].rarity === rarity), kind = kinds[Math.floor(rand() * kinds.length)], fragments = DUPES[rarity];
  c.boxes--; c.fragments[kind] = (c.fragments[kind] || 0) + fragments;
  c.sinceLegendary = rarity === 'legendary' ? 0 : c.sinceLegendary + 1; c.sinceEpic = rarity === 'epic' || rarity === 'legendary' ? 0 : c.sinceEpic + 1;
  return { kind, rarity, fragments, forced: legend || epic };
}
