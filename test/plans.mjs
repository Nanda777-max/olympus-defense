// Scripted players. Each works through a shopping list in order and never starts a wave early.
import { Game, DT } from '../src/sim/game.js';
import { LEVEL1 } from '../src/data/level1.js';
import { Grid } from '../src/sim/grid.js';
import { FRAGS } from './helpers.mjs';

const grid = new Grid(LEVEL1.map);
const wall = (c, gap) => { const out = []; for (let r = 0; r < 13; r++) if (r !== gap && grid.free(r, c)) out.push({ type: 'build', kind: 'wall', r, c }); return out; };
const t = (kind, r, c) => ({ type: 'build', kind, r, c }), up = (r, c) => ({ type: 'upgrade', r, c }), base = { type: 'upgradeBase' };

export const PLANS = {
  nothing: [],
  wallsOnly: [...wall(5, 12), ...wall(9, 0), ...wall(12, 12), ...wall(15, 0)].slice(0, 40),
  careless: [t('archer', 5, 2), t('archer', 7, 2), t('archer', 2, 9), t('archer', 9, 3), t('archer', 11, 8), t('archer', 1, 14), t('archer', 5, 6), t('archer', 7, 10), t('archer', 5, 12), t('archer', 7, 14), t('archer', 5, 15), t('archer', 8, 4), t('archer', 3, 4)],
  huddle: [t('archer', 5, 15), t('archer', 7, 15), t('archer', 5, 13), t('archer', 7, 13), t('archer', 5, 14), t('archer', 7, 14), t('archer', 4, 15), t('archer', 8, 15), t('archer', 4, 13), t('archer', 8, 13), t('archer', 5, 11), t('archer', 7, 11), ...[[5, 15], [7, 15], [5, 13], [7, 13]].map((p) => up(...p))],
  open: [t('zeus', 5, 14), t('ares', 7, 15), t('ares', 5, 15), t('poseidon', 7, 14), up(5, 14), up(7, 15), t('archer', 5, 12), t('athena', 4, 15), up(5, 15), up(5, 14), up(7, 15)],
  openMix: [t('archer', 5, 15), t('archer', 7, 15), t('zeus', 5, 14), t('ares', 7, 14), t('poseidon', 7, 13), t('ares', 5, 13), up(5, 14), up(7, 14), up(5, 13), t('athena', 4, 14), up(5, 14)],
  maze1: [t('zeus', 5, 14), ...wall(12, 0), t('ares', 5, 15), t('poseidon', 7, 14), t('ares', 7, 15), up(5, 14), up(5, 15), up(7, 15), up(7, 14), up(5, 14)],
  // these were found by test/search.mjs
  maze2: [t('zeus', 4, 8), t('ares', 5, 15), t('poseidon', 8, 15), ...wall(11, 0), ...wall(14, 12), t('ares', 7, 13), up(5, 15), t('archer', 7, 8), up(7, 13), t('archer', 9, 8), t('athena', 7, 7), up(7, 13), up(8, 15), up(5, 15), up(7, 13)],
  maze3: [t('hermes', 8, 13), ...wall(9, 0), ...wall(12, 12), t('hermes', 7, 10), t('apollo', 4, 13), up(8, 13), ...wall(15, 0), t('tyche', 5, 10), up(5, 10), t('apollo', 8, 14), t('hephaestus', 4, 16), up(8, 13), up(4, 13), up(8, 13)],
  // only towers a new player is sure to have or gets quickly
  archersOpen: [t('archer', 9, 13), t('archer', 4, 13), t('archer', 8, 14), t('archer', 4, 16), t('archer', 5, 15), up(8, 14), t('archer', 8, 12), t('archer', 7, 7), t('archer', 9, 14), up(4, 13), t('archer', 7, 15), t('archer', 7, 14), t('archer', 5, 12), t('archer', 9, 15), t('archer', 7, 13), t('archer', 5, 14), up(4, 13), up(4, 13), up(4, 16), up(9, 13)],
  archersMaze: [t('archer', 9, 8), t('archer', 4, 14), ...wall(15, 0), t('archer', 7, 12), up(4, 14), t('archer', 7, 13), t('archer', 4, 13), t('archer', 4, 11), t('archer', 5, 14), t('archer', 9, 16), t('archer', 5, 7), up(7, 12), t('archer', 4, 16), t('archer', 9, 10), up(7, 13), t('archer', 9, 11), t('archer', 3, 11), up(7, 12), t('archer', 8, 10), up(7, 13), up(4, 14), up(7, 13)],
  commons: [t('tyche', 7, 16), t('archer', 5, 12), ...wall(14, 12), t('archer', 8, 15), t('archer', 4, 12), up(8, 15), t('archer', 5, 15), t('tyche', 5, 11), up(4, 12), t('tyche', 7, 15), t('archer', 8, 13), up(7, 16), t('archer', 3, 13), t('tyche', 7, 7), t('hestia', 8, 11), up(5, 12), up(4, 12), up(5, 12), up(7, 16)],
};

// What the same players do in level 2 with the base they won level 1 with. Found by trying random plans.
export const NEXT = {
  archersOpen: [up(7, 13), up(4, 13), up(7, 14), up(9, 13), t('archer', 9, 11), t('archer', 10, 13), t('archer', 9, 10), t('archer', 5, 10), t('archer', 4, 14), t('archer', 7, 16), t('archer', 7, 10), t('archer', 8, 15), t('archer', 9, 16)],
  commons: [t('tyche', 8, 12), up(8, 13), t('tyche', 3, 15), up(8, 15), t('archer', 10, 15), up(7, 15), up(5, 11), t('tyche', 9, 12), t('tyche', 10, 13), t('archer', 9, 10), t('tyche', 7, 10), up(9, 10), up(9, 12)],
  maze2: [up(8, 15), t('zeus', 9, 12), t('zeus', 9, 16), t('zeus', 7, 15), up(9, 16), t('archer', 8, 10), up(9, 12), t('zeus', 5, 13), t('ares', 4, 12), t('ares', 9, 15), t('archer', 7, 16), t('poseidon', 8, 12), up(5, 15)],
  openMix: [up(5, 14), up(5, 15), t('poseidon', 9, 16), t('zeus', 8, 11), up(5, 15), up(7, 14), t('poseidon', 9, 15), up(5, 13), t('zeus', 7, 12), up(7, 15), t('ares', 4, 13), t('archer', 7, 10), up(7, 10)],
};

// boxes: how many reward boxes this player also buys, as soon as they can
export function play(plan, { seed = 1, level = LEVEL1, base = null, coins = level.coins, boxes = 0, frags = FRAGS, trace } = {}) {
  const g = new Game({ level: { ...level, coins }, base, seed, fragments: { ...frags } }), list = plan.slice(); let started = false, wasBreak = false;
  const shop = () => { while (boxes > 0 && g.command({ type: 'buyBox' }).ok) boxes--; while (list.length) { const res = g.can(list[0]); if (!res.ok) { if (/coins|wave|route|enemy|built|fragments/.test(res.reason) && !/already/.test(res.reason)) return; throw new Error(`${JSON.stringify(list[0])}: ${res.reason}`); } g.command(list.shift()); } };
  const mend = () => { for (const s of [...g.structs.values()]) { if (s.rubble) g.command({ type: 'rebuild', r: s.r, c: s.c }); else if (s.hp < s.max / 2) g.command({ type: 'repair', r: s.r, c: s.c }); } };
  while (!g.over && g.tick < 900 / DT) {
    if (g.tick % 15 === 0) { if (g.phase === 'break' && !wasBreak) { mend(); trace?.(g); } wasBreak = g.phase === 'break'; shop(); }
    if (!started) { started = true; g.command({ type: 'startWave' }); }
    g.step(); g.events.length = 0;
  }
  return { phase: g.phase, wave: g.wave + 1, olympus: Math.round(g.olympus.hp), coins: g.coins, secs: Math.round(g.tick * DT), bought: plan.length - list.length, boss: g.boss ? Math.round(g.boss.hp) : 0, earned: g.earned, boxes: boxes, base: g.exportBase() };
}

// Holds the enemy at one closed column of walls, with archers right behind it, and repairs whatever is scratched all through the wave.
export function turtle(seed, col = 14) {
  const g = new Game({ level: LEVEL1, seed, fragments: {} }), list = [[6, 1], [5, 1], [7, 1], [4, 1], [8, 1], [6, 2], [5, 2], [7, 2]].map(([r, d]) => t('archer', r, col + d)); let repairs = 0;
  const walls = () => { for (const w of wall(col, -1)) g.command(w); }, shop = () => { while (list.length && g.command(list[0]).ok) list.shift(); }; walls(); shop(); g.command({ type: 'startWave' });
  while (!g.over && g.tick < 900 / DT) {
    if (g.tick % 5 === 0) { if (g.resting) walls(); for (const s of g.structs.values()) if (s.rubble ? g.command({ type: 'rebuild', r: s.r, c: s.c }).ok : s.hp < s.max * 0.9 && g.command({ type: 'repair', r: s.r, c: s.c }).ok) repairs++; shop(); }
    g.step(); g.events.length = 0;
  }
  return { col, phase: g.phase, wave: g.wave + 1, olympus: Math.round(g.olympus.hp), repairs };
}
