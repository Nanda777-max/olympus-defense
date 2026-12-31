// Progress lives in this browser. The game still works if storage is blocked.
import { KINDS, TOWERS, MAX_LEVEL } from './data/towers.js';
import { OLYMPUS, WALL } from './data/economy.js';
import { START, DUPES, UNLOCK_FRAGMENTS, TITANS, BOX } from './data/boxes.js';
import { need, draw } from './sim/boxes.js';
import { LEVEL1 } from './data/level1.js';
export const KEY = 'olympus.v2';
export const fresh = () => ({ v: 2, collection: { cards: { ...START.cards }, fragments: {}, sinceEpic: 0, sinceLegendary: 0, boxes: START.boxes, coins: 0, universal: 0, chests: [] }, cleared: [], titans: [], bought: {}, base: null, wins: 0, best: 0 });
const count = (n) => (Number.isInteger(n) && n > 0 ? n : 0);
const LEVELS = [LEVEL1], pickFrom = (list, known) => (Array.isArray(list) ? known.filter((x) => list.includes(x)) : []);
const isKind = (k) => k === 'wall' || KINDS.includes(k);
const topSpend = (k) => (k === 'wall' ? WALL.cost + WALL.upgrade[0] + WALL.upgrade[1] : TOWERS[k].cost * 6), topLevel = (k) => (k === 'wall' ? WALL.hp.length : MAX_LEVEL);

function goodBase(b, cards) {
  if (!b || !Array.isArray(b.structs) || !OLYMPUS.hp[b.olympus - 1]) return null;
  const seen = new Set(); let walls = 0;
  for (const s of b.structs) {
    const at = `${s?.r},${s?.c}`; if (!s || !isKind(s.kind) || seen.has(at) || LEVEL1.map[s.r]?.[s.c] !== '.' || !(Number.isInteger(s.level) && s.level >= 1 && s.level <= topLevel(s.kind)) || !(Number.isFinite(s.spent) && s.spent >= 0 && s.spent <= topSpend(s.kind))) return null;
    if (s.kind !== 'wall' && (cards[s.kind] || 0) < need(s.kind)) return null; // a tower that was never unlocked
    seen.add(at); if (s.kind === 'wall' && ++walls > WALL.limit) return null;
  }
  return { olympus: b.olympus, structs: b.structs.map(({ kind, r, c, level, spent }) => ({ kind, r, c, level, spent })) };
}
// Saves from before 31 December 2026: a Rare took 3 cards and an Epic 5, and no first wins were noted.
// Afterwards they hold what they would have held under the new numbers, and a player who beat Atlas gets his chest.
const OLD = { rare: 3, epic: 5 };
function bringUpToDate(s) {
  const c = s.collection, cards = { ...c.cards }, fragments = { ...c.fragments };
  for (const k of KINDS) { const was = OLD[TOWERS[k].rarity], had = Math.min(was, count(cards[k])), now = need(k); if (!was || had < now) continue; cards[k] = now; const more = (had - now) * DUPES[TOWERS[k].rarity] + (had < was ? UNLOCK_FRAGMENTS[TOWERS[k].rarity] : 0); if (more) fragments[k] = count(fragments[k]) + more; }
  const won = count(s.wins) > 0; return { ...s, cleared: won ? [LEVEL1.id] : [], titans: won ? [LEVEL1.boss] : [], collection: { ...c, cards, fragments, chests: won ? [LEVEL1.boss] : [] } };
}
export function load(storage) {
  try {
    let s = JSON.parse(storage.getItem(KEY)); if (s?.v !== 2 || typeof s.collection !== 'object' || !s.collection) return fresh(); if (!Array.isArray(s.titans)) s = bringUpToDate(s);
    const titans = pickFrom(s.titans, Object.keys(TITANS)), c = s.collection, fragments = {}, cards = { ...START.cards }; for (const k of KINDS) { if (count(c.fragments?.[k])) fragments[k] = c.fragments[k]; if (count(c.cards?.[k])) cards[k] = Math.min(need(k), c.cards[k]); }
    return { v: 2, collection: { cards, fragments, sinceEpic: count(c.sinceEpic), sinceLegendary: count(c.sinceLegendary), boxes: count(c.boxes), coins: count(c.coins), universal: count(c.universal), chests: pickFrom(c.chests, titans) }, cleared: pickFrom(s.cleared, LEVELS.map((l) => l.id)), titans, bought: Object.fromEntries(LEVELS.map((l) => [l.id, Math.min(BOX.perLevel, count(s.bought?.[l.id]))]).filter(([, n]) => n)), base: goodBase(s.base, cards), wins: count(s.wins), best: count(s.best) };
  } catch { return fresh(); }
}
export function store(storage, save) { try { storage.setItem(KEY, JSON.stringify(save)); } catch { /* private window: play on without saving */ } }

// Boxes sold in a level. The count belongs to the save, not to one try at the level, so losing, leaving and reloading keep it.
export const boxesLeft = (save, level) => Math.max(0, BOX.perLevel - (save.bought[level] || 0));
export function buyInLevel(save, game, rand) { // the caller stores the save before showing the card
  if (!game.command({ type: 'buyBox' }).ok) return null; const id = game.level.id; save.bought[id] = (save.bought[id] || 0) + 1; return draw(save.collection, rand);
}
// A won level: bank the coins, and on the first win the free box and the boss's Titan Chest. A better base is never replaced without asking,
// so a win from an empty field keeps the old one until the player calls keepBase. Returns what was paid and whether this base was saved.
export function bankWin(save, game, sameBase = false) {
  const c = save.collection, keep = sameBase || !save.base; if (keep) keepBase(save, game);
  const { id, boss, rewardBoxes, replayCoins } = game.level, coins = game.paysBoxes ? game.boxCoins : replayCoins, boxes = save.cleared.includes(id) ? 0 : rewardBoxes, chest = TITANS[boss] && !save.titans.includes(boss) ? boss : null;
  if (boxes) save.cleared.push(id); if (chest) { save.titans.push(chest); c.chests.push(chest); }
  c.coins += coins; c.boxes += boxes; save.wins++; save.best = Math.max(save.best, Math.ceil(game.olympus.hp)); return { kept: keep, boxes, chest, coins };
}
export function keepBase(save, game) { // its upgrades are kept, so their fragments are paid now
  const f = save.collection.fragments; for (const [k, n] of Object.entries(game.used)) f[k] = Math.max(0, (f[k] || 0) - n); save.base = game.exportBase();
}
