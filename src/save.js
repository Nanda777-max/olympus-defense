// Progress lives in this browser. The game still works if storage is blocked.
import { KINDS, TOWERS, MAX_LEVEL } from './data/towers.js';
import { OLYMPUS, WALL } from './data/economy.js';
import { START } from './data/boxes.js';
import { need } from './sim/boxes.js';
import { LEVEL1 } from './data/level1.js';
export const KEY = 'olympus.v2';
export const fresh = () => ({ v: 2, collection: { cards: { ...START.cards }, fragments: {}, sinceEpic: 0, sinceLegendary: 0, boxes: START.boxes, coins: 0 }, base: null, wins: 0, best: 0 });
const count = (n) => (Number.isInteger(n) && n > 0 ? n : 0);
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
export function load(storage) {
  try {
    const s = JSON.parse(storage.getItem(KEY)); if (s?.v !== 2 || typeof s.collection !== 'object' || !s.collection) return fresh();
    const c = s.collection, fragments = {}, cards = { ...START.cards }; for (const k of KINDS) { if (count(c.fragments?.[k])) fragments[k] = c.fragments[k]; if (count(c.cards?.[k])) cards[k] = Math.min(need(k), c.cards[k]); }
    return { v: 2, collection: { cards, fragments, sinceEpic: count(c.sinceEpic), sinceLegendary: count(c.sinceLegendary), boxes: count(c.boxes), coins: count(c.coins) }, base: goodBase(s.base, cards), wins: count(s.wins), best: count(s.best) };
  } catch { return fresh(); }
}
export function store(storage, save) { try { storage.setItem(KEY, JSON.stringify(save)); } catch { /* private window: play on without saving */ } }

// A won level: bank the earned coins that are left and the free box. A better base is never replaced without asking,
// so a win from an empty field keeps the old one until the player calls keepBase. Returns whether this base was saved.
export function bankWin(save, game, sameBase = false) {
  const c = save.collection, keep = sameBase || !save.base; if (keep) keepBase(save, game);
  c.coins += game.boxCoins; c.boxes += game.level.rewardBoxes; save.wins++; save.best = Math.max(save.best, Math.ceil(game.olympus.hp)); return keep;
}
export function keepBase(save, game) { // its upgrades are kept, so their fragments are paid now
  const f = save.collection.fragments; for (const [k, n] of Object.entries(game.used)) f[k] = Math.max(0, (f[k] || 0) - n); save.base = game.exportBase();
}
