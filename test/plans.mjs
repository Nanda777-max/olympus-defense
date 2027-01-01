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

// What they do in level 3 with the base they won level 2 with: first some towers move to the spot where Hyperion stands at Dawn. Found by trying random plans.
const go = (r, c, tr, tc) => ({ type: 'move', r, c, tr, tc });
export const THIRD = {
  archersOpen: [go(9, 11, 3, 7), go(5, 14, 2, 9), go(7, 14, 2, 11), go(5, 12, 1, 8), go(4, 16, 4, 7), go(8, 15, 2, 7), up(4, 14), up(3, 7), t('archer', 5, 14), t('archer', 5, 13), up(9, 15), up(5, 15), up(7, 7), t('archer', 4, 16), t('archer', 1, 10), t('archer', 8, 15), t('archer', 5, 11), t('archer', 2, 8), t('archer', 4, 12), t('archer', 6, 15), up(9, 16), t('archer', 8, 16), t('archer', 6, 13), up(4, 16), up(4, 7), t('archer', 4, 11), up(2, 8), t('archer', 1, 11), up(5, 10), up(2, 7), t('archer', 7, 11), up(1, 11), up(4, 12), t('archer', 1, 9), up(7, 11), t('archer', 1, 7), up(7, 16)],
  commons: [go(4, 12, 2, 9), go(7, 16, 4, 7), go(7, 10, 2, 7), go(7, 15, 1, 9), go(10, 13, 3, 11), go(10, 15, 2, 11), t('hestia', 7, 16), t('hestia', 9, 15), t('archer', 3, 12), t('tyche', 7, 11), up(3, 13), t('tyche', 5, 16), up(3, 11), up(2, 11), up(8, 12), up(3, 12), t('archer', 7, 13), up(8, 11), up(5, 12), up(3, 15), up(9, 15), t('tyche', 3, 7), t('tyche', 3, 6), t('tyche', 4, 11), up(7, 16), t('tyche', 8, 16), up(3, 7), up(8, 16), t('tyche', 1, 8)],
  maze2: [go(7, 16, 1, 9), go(7, 8, 1, 8), go(7, 15, 2, 8), go(9, 15, 2, 7), go(9, 12, 2, 9), t('archer', 4, 16), t('archer', 8, 16), t('archer', 5, 16), up(4, 12), t('poseidon', 5, 8), up(5, 16), base, t('zeus', 8, 13), up(8, 13), up(8, 16), t('ares', 3, 15), up(2, 7), t('poseidon', 8, 12), up(5, 13), t('ares', 9, 15)],
  openMix: [t('ares', 6, 16), t('archer', 4, 12), t('zeus', 3, 15), up(9, 16), t('archer', 7, 11), t('poseidon', 7, 16), base, t('archer', 6, 12), up(6, 16), t('poseidon', 9, 7), t('archer', 11, 7), up(3, 15), t('archer', 10, 8), t('athena', 5, 12), up(7, 13)],
};
// What they do in level 4 with the base they won level 3 with: towers that guarded the north gate move to where the western and the southern route meet. Found by trying random plans.
export const FOURTH = {
  archersOpen: [go(2, 8, 9, 19), go(7, 7, 10, 19), go(3, 7, 11, 14), go(5, 13, 11, 18), go(6, 13, 4, 18), go(4, 13, 6, 14), go(2, 9, 10, 10), go(1, 9, 11, 11), go(1, 8, 9, 11), go(1, 11, 10, 14), go(8, 12, 10, 11), go(4, 11, 11, 15), go(2, 7, 8, 18), go(1, 10, 7, 14), go(5, 11, 9, 12), go(4, 12, 11, 13), go(4, 7, 6, 16), go(7, 13, 8, 19), go(1, 7, 5, 16), up(10, 13), up(7, 10), up(11, 18), up(9, 14), up(10, 10), up(11, 15), up(4, 18), t('archer', 10, 18), up(10, 11), base, up(8, 15), t('hestia', 12, 7), t('archer', 11, 7), t('archer', 11, 10), up(12, 7), t('archer', 12, 19), t('archer', 11, 19), up(7, 14), base, t('archer', 10, 15), up(11, 10), t('archer', 10, 7), t('archer', 12, 18), up(12, 19), up(6, 15), t('archer', 10, 9), up(5, 14)],
  commons: [go(4, 11, 10, 13), go(3, 7, 10, 11), go(2, 7, 11, 13), go(1, 8, 11, 19), go(7, 11, 10, 16), go(7, 7, 8, 18), go(2, 11, 9, 16), go(5, 12, 11, 15), go(3, 12, 4, 18), go(5, 11, 9, 13), go(3, 6, 9, 11), go(8, 12, 10, 18), go(3, 15, 8, 19), go(1, 9, 10, 15), go(8, 11, 10, 19), go(7, 13, 7, 15), go(2, 9, 9, 18), go(3, 13, 4, 17), go(3, 11, 11, 11), t('hestia', 11, 9), t('tyche', 10, 7), t('archer', 11, 7), up(9, 11), t('hestia', 9, 19), t('tyche', 10, 9), base, up(9, 19), base, t('tyche', 4, 16), t('archer', 12, 19), t('tyche', 11, 18), up(8, 18), up(10, 7), up(7, 15), up(10, 9), up(5, 16), up(12, 19), t('archer', 11, 10), up(10, 13), t('tyche', 11, 8), up(5, 15), t('archer', 10, 10), t('archer', 12, 7), t('tyche', 10, 8)],
  maze2: [go(4, 8, 4, 18), go(5, 15, 10, 13), go(4, 12, 11, 15), go(1, 9, 11, 18), go(7, 13, 10, 18), go(8, 10, 9, 10), go(1, 8, 9, 18), go(3, 15, 10, 15), go(2, 7, 11, 19), t('ares', 10, 16), t('zeus', 9, 13), t('archer', 8, 18), t('zeus', 10, 8), base, up(8, 18), t('ares', 11, 16), up(10, 16), t('poseidon', 9, 19), t('zeus', 10, 9), t('athena', 11, 9), up(10, 8), t('ares', 9, 8), t('ares', 9, 9), t('archer', 11, 8), up(9, 15), t('ares', 10, 19)],
  openMix: [go(7, 12, 4, 18), go(4, 12, 6, 15), go(3, 15, 6, 14), go(5, 13, 10, 14), go(7, 11, 9, 10), go(4, 13, 8, 18), go(7, 10, 11, 16), go(5, 12, 10, 16), go(6, 12, 10, 11), t('poseidon', 11, 19), t('zeus', 9, 19), t('poseidon', 12, 18), up(9, 7), base, t('archer', 12, 19), t('archer', 10, 19), up(8, 11), up(12, 19), t('poseidon', 10, 10), t('zeus', 8, 15), t('zeus', 8, 16), up(10, 11), t('poseidon', 9, 14), up(9, 19), up(11, 19), up(8, 15)],
};
// What they do in level 5 with the base they won level 4 with: towers that see only one way move to where all three meet near Olympus, and most of the coins go there too. mixed is the player of openMix who never found Zeus and has Athena in his place. Found by trying random plans, and the one for commons by changing a losing plan step by step.
export const FIFTH = {
  archersOpen: [go(10, 14, 2, 19), go(11, 10, 1, 16), go(12, 18, 1, 15), go(10, 13, 4, 15), go(5, 10, 2, 15), go(12, 19, 3, 19), go(11, 7, 3, 18), go(11, 19, 2, 16), go(11, 13, 1, 18), go(11, 11, 1, 14), go(7, 11, 2, 18), go(11, 15, 3, 11), go(10, 9, 4, 19), go(11, 14, 3, 12), go(10, 11, 1, 12), go(9, 19, 9, 9), go(10, 10, 3, 10), go(7, 10, 1, 10), go(9, 16, 2, 14), up(10, 15), up(9, 10), t('hestia', 1, 19), t('archer', 1, 13), up(5, 16), up(3, 18), up(2, 16), up(10, 7), t('hestia', 0, 18), up(4, 19), t('archer', 2, 10), up(0, 18), t('archer', 1, 11), up(1, 11), up(2, 10), up(1, 14), up(1, 19), up(7, 15)],
  commons: [go(7, 14, 12, 8), go(4, 16, 1, 16), go(9, 19, 10, 17), go(12, 7, 6, 12), go(11, 15, 5, 11), go(11, 13, 7, 13), go(10, 11, 3, 18), go(10, 15, 3, 17), go(11, 11, 4, 12), go(11, 10, 4, 19), go(10, 18, 7, 11), go(10, 9, 4, 10), go(12, 19, 3, 7), go(10, 13, 3, 15), go(10, 7, 6, 11), go(4, 7, 3, 9), go(11, 18, 9, 9), go(10, 8, 3, 8), up(11, 8), up(3, 8), t('archer', 3, 16), up(10, 16), t('archer', 10, 18), t('archer', 5, 9), t('archer', 3, 10), t('hestia', 4, 15), t('tyche', 5, 10), t('archer', 12, 19), t('tyche', 5, 12), up(11, 9), t('hestia', 4, 11), up(3, 10), t('archer', 1, 11), up(5, 12), t('archer', 6, 13), up(5, 10), up(4, 11), up(5, 10)],
  maze2: [go(11, 19, 1, 12), go(11, 8, 4, 13), go(11, 18, 4, 10), go(10, 9, 3, 18), go(9, 9, 7, 11), go(9, 8, 8, 19), go(9, 19, 4, 17), go(9, 15, 7, 12), go(11, 15, 7, 15), go(2, 8, 2, 16), go(10, 18, 4, 15), go(11, 16, 11, 18), go(10, 13, 3, 13), go(10, 15, 12, 18), up(7, 11), t('archer', 3, 15), up(9, 13), t('ares', 3, 16), up(9, 10), t('zeus', 7, 13), t('zeus', 4, 11), up(12, 18), t('zeus', 8, 11), up(4, 11), t('archer', 4, 19), t('poseidon', 8, 10), up(9, 18), up(11, 9), t('archer', 7, 10), t('poseidon', 9, 15), t('poseidon', 7, 16), up(4, 17), t('zeus', 5, 15), t('ares', 5, 10), up(8, 12), up(5, 10)],
  mixed: [go(10, 19, 3, 16), go(10, 10, 8, 14), go(8, 16, 10, 19), go(10, 8, 2, 15), go(6, 14, 3, 13), go(5, 14, 11, 15), go(9, 16, 2, 14), go(7, 13, 6, 14), go(9, 19, 5, 10), go(11, 19, 3, 14), go(7, 14, 8, 16), go(9, 7, 2, 16), go(8, 15, 5, 12), go(10, 11, 3, 15), go(12, 19, 1, 13), up(3, 16), up(4, 18), t('ares', 5, 16), up(12, 18), up(5, 16), up(10, 16), t('archer', 7, 14), t('poseidon', 1, 18), t('poseidon', 1, 16), t('ares', 2, 19), t('athena', 4, 19), up(9, 15), up(10, 19), up(8, 14), up(2, 15), t('archer', 1, 14), t('archer', 1, 15), up(11, 7), t('ares', 3, 18), up(1, 16), t('ares', 5, 14), up(6, 15), up(7, 16), up(1, 15), up(4, 19)],
  openMix: [go(7, 14, 1, 15), go(10, 8, 3, 12), go(9, 16, 1, 18), go(12, 18, 3, 16), go(9, 7, 3, 15), go(7, 13, 2, 19), go(11, 7, 1, 12), go(9, 10, 9, 12), go(8, 18, 5, 11), go(11, 19, 2, 14), go(10, 10, 3, 13), go(12, 19, 1, 16), t('zeus', 8, 18), up(10, 16), up(3, 12), up(4, 18), up(9, 14), t('archer', 2, 11), t('zeus', 3, 18), t('zeus', 1, 13), up(1, 12), up(6, 15), up(9, 12), t('athena', 9, 13), up(11, 16), up(8, 16), up(9, 15), t('zeus', 3, 19), up(3, 13), up(3, 19), t('ares', 2, 16), up(2, 16), t('ares', 2, 18), up(7, 16), t('archer', 2, 15), up(2, 18), t('athena', 8, 14)],
};
export const noZeus = (plan) => plan.map((c) => (c.kind === 'zeus' ? { ...c, kind: 'athena' } : c));
// spends as much, but far from every route and with no eye on Dawn
export const CARELESS3 = [[11, 2], [12, 4], [11, 5], [12, 7], [11, 8], [10, 1], [12, 1], [11, 0], [1, 1], [2, 2], [1, 3], [12, 6], [11, 6], [1, 0], [2, 0], [12, 2]].map(([r, c]) => t('archer', r, c));

// boxes: how many reward boxes this player also buys, as soon as they can. tend: also repairs and rebuilds during the waves, as an awake player does: true below half health, or the share given. stone: gives Cronus the stone the first time he wants a tower
export function play(plan, { seed = 1, level = LEVEL1, base = null, coins = level.coins, boxes = 0, frags = FRAGS, tend = false, stone = false, trace } = {}) {
  const g = new Game({ level: { ...level, coins }, base, seed, fragments: { ...frags } }), list = plan.slice(); let started = false, wasBreak = false;
  const shop = () => { while (boxes > 0 && g.command({ type: 'buyBox' }).ok) boxes--; while (list.length) { const res = g.can(list[0]); if (!res.ok) { if (/coins|wave|route|enemy|built|fragments|destroyed|swallowed/.test(res.reason) && !/already/.test(res.reason)) return; throw new Error(`${JSON.stringify(list[0])}: ${res.reason}`); } g.command(list.shift()); } };
  const mend = () => { for (const s of [...g.structs.values()]) { if (s.rubble) g.command({ type: 'rebuild', r: s.r, c: s.c }); else if (s.hp < s.max / 2) g.command({ type: 'repair', r: s.r, c: s.c }); } };
  const nurse = () => { for (const s of [...g.structs.values()]) if (s.kind !== 'wall') { if (s.rubble) g.command({ type: 'rebuild', r: s.r, c: s.c }); else if (s.hp < s.max * (tend === true ? 0.5 : tend)) g.command({ type: 'repair', r: s.r, c: s.c }); } };
  while (!g.over && g.tick < 900 / DT) {
    if (g.tick % 15 === 0) { if (g.phase === 'break' && !wasBreak) { mend(); trace?.(g); } wasBreak = g.phase === 'break'; if (tend && g.phase === 'wave') nurse(); if (stone && g.boss?.marks) g.command({ type: 'stone' }); shop(); }
    if (!started) { started = true; g.command({ type: 'startWave' }); }
    g.step(); g.events.length = 0;
  }
  return { phase: g.phase, wave: g.wave + 1, olympus: Math.round(g.olympus.hp), coins: g.coins, secs: Math.round(g.tick * DT), bought: plan.length - list.length, boss: g.boss ? Math.round(g.boss.hp) : 0, part: g.boss?.phase ?? 0, earned: g.earned, boxes: boxes, base: g.exportBase() };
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
