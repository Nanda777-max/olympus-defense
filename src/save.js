// Progress lives in this browser. The game still works if storage is blocked.
import { KINDS, TOWERS, MAX_LEVEL } from './data/towers.js';
import { OLYMPUS, WALL } from './data/economy.js';
import { START, DUPES, UNLOCK_FRAGMENTS, TITANS, LAURELS } from './data/boxes.js';
import { need, collected } from './sim/boxes.js';
import { LEVELS } from './data/levels.js';
export const KEY = 'olympus.v2';
export const fresh = () => ({ v: 2, collection: { cards: { ...START.cards }, fragments: {}, sinceEpic: 0, sinceLegendary: 0, boxes: START.boxes, starters: START.boxes, laurels: 0, universal: 0, chests: [] }, cleared: [], titans: [], paid: {}, base: null, wins: 0, best: {}, guided: false });
const count = (n) => (Number.isInteger(n) && n > 0 ? n : 0);
const LEVEL1 = LEVELS[0], pickFrom = (list, known) => (Array.isArray(list) ? known.filter((x) => list.includes(x)) : []);
const isKind = (k) => k === 'wall' || KINDS.includes(k);
const topSpend = (k) => (k === 'wall' ? WALL.cost + WALL.upgrade[0] + WALL.upgrade[1] : TOWERS[k].cost * 6), topLevel = (k) => (k === 'wall' ? WALL.hp.length : MAX_LEVEL);

const bests = (b) => { const old = count(b), out = old ? { [LEVELS[0].id]: old } : {}; for (const { id } of LEVELS) if (count(b?.[id])) out[id] = b[id]; return out; }; // one number before there was a second level

function goodBase(b, cards) {
  if (!b || !Array.isArray(b.structs) || !OLYMPUS.hp[b.olympus - 1]) return null;
  const seen = new Set(); let walls = 0;
  for (const s of b.structs) {
    const at = `${s?.r},${s?.c}`; if (!s || !isKind(s.kind) || seen.has(at) || LEVEL1.map[s.r]?.[s.c] !== '.' /* the first field has the most free squares */ || !(Number.isInteger(s.level) && s.level >= 1 && s.level <= topLevel(s.kind)) || !(Number.isFinite(s.spent) && s.spent >= 0 && s.spent <= topSpend(s.kind))) return null;
    if (s.kind !== 'wall' && (cards[s.kind] || 0) < need(s.kind)) return null; // a tower that was never unlocked
    seen.add(at); if (s.kind === 'wall' && ++walls > WALL.limit) return null;
  }
  const grew = pickFrom(b.grew, LEVELS.map((l) => l.id)); return { olympus: b.olympus, grew: grew.length ? grew : [LEVEL1.id], structs: b.structs.map(({ kind, r, c, level, spent }) => ({ kind, r, c, level, spent })) };
}
// Saves from before 31 December 2026: a Rare took 3 cards and an Epic 5, and no first wins were noted.
// Afterwards they hold what they would have held under the new numbers, and a player who beat Atlas gets his chest.
const OLD = { rare: 3, epic: 5 };
function bringUpToDate(s) {
  const c = s.collection, cards = { ...c.cards }, fragments = { ...c.fragments };
  for (const k of KINDS) { const was = OLD[TOWERS[k].rarity], had = Math.min(was, count(cards[k])), now = need(k); if (!was || had < now) continue; cards[k] = now; const more = (had - now) * DUPES[TOWERS[k].rarity] + (had < was ? UNLOCK_FRAGMENTS[TOWERS[k].rarity] : 0); if (more) fragments[k] = count(fragments[k]) + more; }
  const won = count(s.wins) > 0; return { ...s, cleared: won ? [LEVEL1.id] : [], titans: won ? [LEVEL1.boss] : [], collection: { ...c, cards, fragments, chests: won ? [LEVEL1.boss] : [] } };
}
// Older saves did not count the starter boxes: what is left after taking off one box for each win is what was there at the start.
const startersOf = (c, wins) => Math.min(START.boxes, count(c.boxes), c.starters === undefined ? Math.max(0, count(c.boxes) - wins) : count(c.starters));
// Before laurels, coins left after a win went to a treasury that bought boxes for 80. 20 of them are one laurel, rounded up.
const laurelsOf = (c) => (c.laurels === undefined ? Math.ceil(count(c.coins) / 20) : count(c.laurels));
// The days of the calendar where the player is, counted. A replay pays once in each.
export const day = (now = new Date()) => Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 864e5);
export function load(storage, today = day()) {
  try {
    let s = JSON.parse(storage.getItem(KEY)); if (s?.v !== 2 || typeof s.collection !== 'object' || !s.collection) return fresh(); if (!Array.isArray(s.titans)) s = bringUpToDate(s);
    const titans = pickFrom(s.titans, Object.keys(TITANS)), c = s.collection, fragments = {}, cards = { ...START.cards }; for (const k of KINDS) { if (count(c.fragments?.[k])) fragments[k] = c.fragments[k]; if (count(c.cards?.[k])) cards[k] = Math.min(need(k), c.cards[k]); }
    return { v: 2, collection: { cards, fragments, sinceEpic: count(c.sinceEpic), sinceLegendary: count(c.sinceLegendary), boxes: count(c.boxes), starters: startersOf(c, pickFrom(s.cleared, LEVELS.map((l) => l.id)).length), laurels: laurelsOf(c), universal: count(c.universal), chests: pickFrom(c.chests, titans) }, cleared: pickFrom(s.cleared, LEVELS.map((l) => l.id)), titans, paid: Object.fromEntries(pickFrom(s.cleared, LEVELS.map((l) => l.id)).filter((id) => count(s.paid?.[id])).map((id) => [id, Math.min(today, s.paid[id])])), base: goodBase(s.base, cards), wins: count(s.wins), best: bests(s.best), guided: s.guided === true || count(s.wins) > 0 };
  } catch { return fresh(); }
}
export function store(storage, save) { try { storage.setItem(KEY, JSON.stringify(save)); } catch { /* private window: play on without saving */ } }

// ---------------------------------------------------------------- the campaign
const beaten = (save, id) => save.cleared.includes(id);
// How a level may be entered: from an empty field, with the saved base, or not yet.
export function entry(save, level) {
  const at = LEVELS.indexOf(level), before = LEVELS[at - 1]; if (!before) return { open: true, empty: true, saved: !!save.base, why: '' };
  const why = !beaten(save, before.id) ? `Win level ${before.id} to open it.` : !save.base ? 'Win level 1 to save a base first.' : ''; return { open: !why, empty: false, saved: !why, why };
}
// How many days of pay wait on a level. A level that was won before laurels existed has one.
export const waiting = (save, id, today = day()) => (!beaten(save, id) ? 0 : save.paid[id] === undefined ? 1 : Math.min(LAURELS.wait, Math.max(0, today - save.paid[id])));
export const startOf = (save, level, saved) => ({ fragments: save.collection.fragments, unlocked: collected(save.collection), base: saved ? save.base : null });
export const worth = (base) => base.structs.reduce((n, s) => n + s.spent, 0) + OLYMPUS.upgrade.slice(0, base.olympus - 1).reduce((a, b) => a + b, 0);

// A won level: pay the laurels, and on the first win the free box and the boss's Titan Chest. saved: it was played with the saved base.
// A base grows once in each level. Otherwise replaying an easy level would build one that wins every later level by itself.
// A win from an empty field keeps the old base until the player calls keepBase. Returns what was paid and whether this base was saved.
export function bankWin(save, game, saved = false, today = day()) {
  const c = save.collection, { id, boss, rewardBoxes } = game.level, kept = !save.base || (saved && !save.base.grew.includes(id)); if (kept) keepBase(save, game, saved);
  const first = !beaten(save, id), days = waiting(save, id, today), health = first ? Math.round(LAURELS.health * Math.max(0, game.olympus.hp / game.olympus.max)) : 0, laurels = first ? LAURELS.first + health : LAURELS.daily * days, boxes = first ? rewardBoxes : 0, chest = TITANS[boss] && !save.titans.includes(boss) ? boss : null;
  if (first) save.cleared.push(id); if (laurels) save.paid[id] = today; if (chest) { save.titans.push(chest); c.chests.push(chest); }
  c.laurels += laurels; c.boxes += boxes; save.wins++; save.guided = true; save.best[id] = Math.max(save.best[id] || 0, Math.ceil(game.olympus.hp)); return { kept, first, boxes, chest, laurels, health, days };
}
export function keepBase(save, game, saved = false) { // its upgrades are kept, so their fragments are paid now
  const f = save.collection.fragments; for (const [k, n] of Object.entries(game.used)) f[k] = Math.max(0, (f[k] || 0) - n);
  save.base = { ...game.exportBase(), grew: [...(saved && save.base ? save.base.grew : []), game.level.id] };
}
// After a replay only the places are kept. Levels and prices stay as they were, new buildings go, and what was sold comes back.
export function keepLayout(save, game) {
  const old = save.base, at = (s) => `${s.r},${s.c}`, taken = new Set(), now = new Map(); for (const s of game.structs.values()) if (s.home) { now.set(at(s.home), s); taken.add(at(s)); }
  const spot = (s) => { // its own square, or the nearest free one
    let best = null, far = Infinity; LEVEL1.map.forEach((row, r) => [...row].forEach((t, c) => { const d = Math.abs(r - s.r) + Math.abs(c - s.c); if (t === '.' && d < far && !taken.has(`${r},${c}`)) { best = { r, c }; far = d; } })); taken.add(at(best)); return best;
  };
  save.base = { ...old, structs: old.structs.map((s) => { const { r, c } = now.get(at(s)) ?? spot(s); return { ...s, r, c }; }) };
}
