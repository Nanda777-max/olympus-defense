// What things cost, and what they are worth.
import { TOWERS, MAX_LEVEL, LEVEL_HP } from '../data/towers.js';
import { WALL, PRICES } from '../data/economy.js';

export const buildCost = (kind) => (kind === 'wall' ? WALL.cost : TOWERS[kind].cost);
export const maxHp = (kind, level) => (kind === 'wall' ? WALL.hp[level - 1] : Math.round(TOWERS[kind].hp * LEVEL_HP[level - 1]));
// null when it is already at the top level
export function upgradeCost(s) {
  if (s.level >= (s.kind === 'wall' ? WALL.hp.length : MAX_LEVEL)) return null;
  if (s.kind === 'wall') return { coins: WALL.upgrade[s.level - 1], fragments: 0 };
  return { coins: Math.round(TOWERS[s.kind].cost * PRICES.upgrade[s.level - 1]), fragments: PRICES.fragments[s.level - 1] };
}
export const repairCost = (s) => Math.ceil(s.spent * PRICES.repair * (1 - s.hp / s.max) - 1e-9);
export const sellValue = (s) => Math.floor(s.spent * PRICES.sell);
export const rebuildCost = (s) => Math.round(s.spent * PRICES.rebuild);
