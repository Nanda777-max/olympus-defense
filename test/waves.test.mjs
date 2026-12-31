import test from 'node:test';
import assert from 'node:assert/strict';
import { make, build, maze, run, seen } from './helpers.mjs';
import { spawn } from '../src/sim/enemies.js';
import { Game } from '../src/sim/game.js';
import { LEVEL1 } from '../src/data/level1.js';

const start = (g) => g.command({ type: 'startWave' });
const wave = (g) => { g.phase = 'wave'; g.queue = []; return g; };
const has = (g, type) => seen(g).some((e) => e.type === type);
const timeTo = (g, type, max = 200) => { const t0 = g.tick; run(g, max, () => has(g, type)); return (g.tick - t0) / 30; };

test('wave 1 waits until it is started', () => { const g = make(); run(g, 120); assert.equal(g.phase, 'prep'); });
test('infantry reach Olympus along the open route', () => {
  const g = wave(make()); spawn(g, 'infantry'); const t = timeTo(g, 'olympusHit'); assert.ok(t > 9 && t < 12, `${t}`);
});
test('a maze delays them without a wall being broken', () => {
  const g = make(); maze(g, { 5: 12, 9: 0, 12: 12 }); wave(g); spawn(g, 'infantry'); const t = timeTo(g, 'olympusHit');
  assert.ok(t >= 30, `${t}`); assert.equal(has(g, 'wallBroken'), false);
});
test('a closed field makes them break one wall and pour through', () => {
  const g = make(); maze(g, { 9: null }); wave(g); for (let i = 0; i < 5; i++) spawn(g, 'infantry');
  timeTo(g, 'olympusHit'); assert.equal(seen(g).filter((e) => e.type === 'wallBroken').length, 1); assert.equal(g.walls, 10);
});
test('siege rams ignore the maze', () => {
  const g = make(); maze(g, { 5: 12, 9: 0, 12: 12 }); wave(g); spawn(g, 'siege'); timeTo(g, 'olympusHit');
  assert.equal(seen(g).filter((e) => e.type === 'wallBroken').length, 3);
});
test('a trapped enemy breaks out', () => {
  const g = wave(make()); spawn(g, 'infantry', [3, 3]); for (const [r, c] of [[2, 3], [4, 3], [3, 2], [3, 4]]) g.place('archer', r, c);
  g.structs.forEach((s) => { s.stun = 1e6; }); assert.ok(timeTo(g, 'olympusHit', 120) < 120); assert.ok(has(g, 'towerDown'));
});
test('an enemy walking into a square that closes turns back and finds another way', () => {
  const g = wave(make()); const e = spawn(g, 'infantry'); run(g, 2.8); const [r, c] = e.to; g.place('wall', r, c);
  timeTo(g, 'olympusHit'); assert.equal(has(g, 'wallBroken'), false);
});
test('heavies hit towers beside the road', () => {
  const g = wave(make()); const s = g.place('archer', 5, 6); s.stun = 1e6; spawn(g, 'heavy'); run(g, 15); assert.ok(s.hp < s.max);
});
test('starting twice starts one wave and pays nothing extra', () => {
  const g = make(); assert.ok(start(g).ok); run(g, 0.1); const n = g.queue.length + g.enemies.length; assert.equal(start(g).ok, false);
  assert.equal(g.queue.length + g.enemies.length, n); assert.equal(n, 10); assert.equal(g.coins, 300);
});
test('clearing a wave pays its bonus once and starts a 30 second break', () => {
  const g = make(); start(g); run(g, 0.1); g.queue = []; g.enemies = []; run(g, 0.1); assert.equal(g.phase, 'break'); assert.equal(g.coins, 340); assert.equal(g.wave, 1); assert.ok(g.breakT > 29);
  run(g, 31); assert.equal(g.phase, 'wave'); assert.equal(g.coins, 340);
});
test('an early start pays 1 coin per full second', () => { const g = make(); g.phase = 'break'; g.wave = 1; g.breakT = 12.7; start(g); assert.equal(g.coins, 312); });
test('the storm is announced in the break and lasts one wave', () => {
  const g = make(); g.phase = 'break'; g.wave = 2; g.breakT = 9; assert.equal(g.forecast, 'storm'); assert.equal(g.weather, null);
  start(g); assert.equal(g.weather, 'storm'); assert.equal(g.forecast, null); g.wave = 3; assert.equal(g.weather, null);
});
test('no defence loses the level, and everything stops there', () => {
  const g = make(); run(g, 600, () => { if (g.resting) start(g); return g.over; }); assert.equal(g.phase, 'lost'); assert.equal(g.olympus.hp, 0);
  const t = g.tick; g.step(); assert.equal(g.tick, t);
});
test('the same seed and commands give the same result', () => {
  const play = (g, log) => { for (let i = 0; i < 1800; i++) { for (const l of log) if (l.tick === g.tick) g.command(l.cmd); g.step(); g.events.length = 0; } return JSON.stringify(g.snapshot()); };
  const a = make({ seed: 5 }); build(a, 'zeus', 5, 8); build(a, 'archer', 7, 6); start(a); for (let i = 0; i < 200; i++) { a.step(); a.events.length = 0; } build(a, 'archer', 5, 10); a.events.length = 0; while (a.tick < 1800) { a.step(); a.events.length = 0; }
  const b = new Game({ level: LEVEL1, seed: 5, fragments: make().fragments }); assert.equal(play(b, a.log), JSON.stringify(a.snapshot()));
});
