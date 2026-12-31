// Progress lives in this browser. The game still works if storage is blocked.
import { KINDS, TOWERS, MAX_LEVEL } from './data/towers.js';
import { OLYMPUS, WALL } from './data/economy.js';
import { START_BOXES, START_FRAGMENTS } from './data/boxes.js';
import { LEVEL1 } from './data/level1.js';
export const KEY = 'olympus.v1';
export const fresh = () => ({ v: 1, collection: { fragments: {}, sinceEpic: 0, sinceLegendary: 0, boxes: START_BOXES }, base: null, wins: 0, best: 0 });
const count = (n) => (Number.isInteger(n) && n > 0 ? n : 0);
const isKind = (k) => k === 'wall' || KINDS.includes(k);
const topSpend = (k) => (k === 'wall' ? WALL.cost + WALL.upgrade[0] + WALL.upgrade[1] : TOWERS[k].cost * 6);

function goodBase(b) {
  if (!b || !Array.isArray(b.structs) || !OLYMPUS.hp[b.olympus - 1]) return null;
  const seen = new Set(); let walls = 0;
  for (const s of b.structs) {
    const at = `${s?.r},${s?.c}`; if (!s || !isKind(s.kind) || seen.has(at) || LEVEL1.map[s.r]?.[s.c] !== '.' || !(Number.isInteger(s.level) && s.level >= 1 && s.level <= MAX_LEVEL) || !(Number.isFinite(s.spent) && s.spent >= 0 && s.spent <= topSpend(s.kind))) return null;
    seen.add(at); if (s.kind === 'wall' && ++walls > WALL.limit) return null;
  }
  return { olympus: b.olympus, structs: b.structs.map(({ kind, r, c, level, spent }) => ({ kind, r, c, level, spent })) };
}
export function load(storage) {
  try {
    const s = JSON.parse(storage.getItem(KEY)); if (s?.v !== 1 || typeof s.collection !== 'object' || !s.collection) return fresh();
    const c = s.collection, fragments = {}; for (const k of KINDS) if (count(c.fragments?.[k])) fragments[k] = c.fragments[k];
    return { v: 1, collection: { fragments, sinceEpic: count(c.sinceEpic), sinceLegendary: count(c.sinceLegendary), boxes: count(c.boxes) }, base: goodBase(s.base), wins: count(s.wins), best: count(s.best) };
  } catch { return fresh(); }
}
export function store(storage, save) { try { storage.setItem(KEY, JSON.stringify(save)); } catch { /* private window: play on without saving */ } }
export const runFragments = (save) => Object.fromEntries(KINDS.map((k) => [k, Math.max(START_FRAGMENTS, save.collection.fragments[k] || 0)]));
