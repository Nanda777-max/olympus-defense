import test from 'node:test';
import assert from 'node:assert/strict';
import { Grid } from '../src/sim/grid.js';
import { LEVEL1 } from '../src/data/level1.js';
import { rng } from '../src/sim/rng.js';

const grid = new Grid(LEVEL1.map), none = new Map();
export const barriers = (cols) => { const m = new Map(); for (const [c, gap] of Object.entries(cols)) for (let r = 0; r < 13; r++) if (r !== gap && grid.free(r, +c)) m.set(`${r},${c}`, { kind: 'wall', hp: 120, r, c: +c }); return m; };

test('empty field takes 17 steps', () => assert.equal(grid.route('open', none).length - 1, 17));
test('three barriers take 52 steps and 29 walls', () => {
  const walls = barriers({ 5: 12, 9: 0, 12: 12 });
  assert.equal(walls.size, 29);
  assert.equal(grid.route('open', walls).length - 1, 52);
  assert.equal(grid.route('direct', walls).length - 1, 17);
});
test('a closed field has no open route, and breach picks the weak wall', () => {
  const walls = barriers({ 9: null });
  walls.get('5,9').hp = 10;
  assert.equal(grid.route('open', walls), null);
  assert.ok(grid.route('breach', walls).some(([r, c]) => r === 5 && c === 9));
});
test('rubble never blocks', () => {
  const m = new Map([['6,8', { kind: 'zeus', hp: 0, rubble: true }]]);
  assert.equal(grid.route('open', m).length - 1, 17);
});
test('200 random mazes always give an open or a breach route', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const rand = rng(seed), m = new Map(), n = Math.floor(rand() * 41);
    while (m.size < n) { const r = Math.floor(rand() * 13), c = Math.floor(rand() * 20); if (grid.free(r, c)) m.set(`${r},${c}`, { kind: 'wall', hp: 120 }); }
    const way = grid.route('open', m) ?? grid.route('breach', m);
    assert.deepEqual(way[0], [6, 0]);
    const [er, ec] = way.at(-1); assert.equal(LEVEL1.map[er][ec], 'O');
    for (let i = 1; i < way.length; i++) assert.equal(Math.abs(way[i][0] - way[i - 1][0]) + Math.abs(way[i][1] - way[i - 1][1]), 1);
  }
});
