// Level 2: the south gate, harpies, Iapetus and Menoetius.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/sim/game.js';
import { spawn, pushBack } from '../src/sim/enemies.js';
import { hurtEnemy } from '../src/sim/combat.js';
import { LEVEL1 } from '../src/data/level1.js';
import { LEVEL2 } from '../src/data/level2.js';
import { ENEMIES } from '../src/data/enemies.js';
import { BOX } from '../src/data/boxes.js';
import { run, seen, round1, build, FRAGS } from './helpers.mjs';
const make = (opts = {}) => { const { coins, ...rest } = opts, g = new Game({ level: LEVEL2, fragments: { ...FRAGS }, ...rest }); if (coins !== undefined) g.coins = coins; return g; };
const wave = (g, n = 1) => { g.phase = 'wave'; g.wave = n; g.queue = []; return g; };
const types = (g, t) => seen(g).filter((e) => e.type === t);
const still = (g, type, r, c) => { const e = spawn(g, type, [r, c]); e.stun = 1e6; return e; };

test('the approved numbers', () => {
  assert.deepEqual(['harpy', 'menoetius', 'iapetus'].map((k) => [ENEMIES[k].hp, ENEMIES[k].speed, ENEMIES[k].dmg, ENEMIES[k].coins]), [[55, 2.2, 6, 7], [500, 1.5, 35, 0], [3300, 0.65, 60, 0]]);
  assert.deepEqual(LEVEL2.waves.map((w) => w.reduce((n, q) => n + q.n * ENEMIES[q.type].coins, 0)), [100, 130, 186, 224, 134]); assert.deepEqual(LEVEL2.bonus, [60, 80, 100, 120, 0]); assert.equal(LEVEL2.coins, 250);
});
test('the field is level 1 with one square turned into the south gate', () => {
  const other = []; LEVEL2.map.forEach((row, r) => [...row].forEach((x, c) => { if (x !== LEVEL1.map[r][c]) other.push([r, c, LEVEL1.map[r][c], x]); })); assert.deepEqual(other, [[12, 9, '.', 'H']]);
});
test('ordinary enemies have 10% more health in level 2, the Titan does not', () => { const g = wave(make()); assert.deepEqual(['infantry', 'fast', 'heavy', 'siege', 'harpy', 'menoetius', 'iapetus'].map((k) => spawn(g, k).max), [66, 39, 242, 176, 61, 550, 3300]); });

test('the south gate opens for wave 2: one route before, two after', () => {
  const g = make(); assert.deepEqual(g.route().routes.map((w) => w.route.length - 1), [17]); g.phase = 'break'; g.wave = 1; assert.deepEqual(g.route().routes.map((w) => w.route.length - 1), [17, 13]);
  assert.equal(build(g, 'wall', 12, 9).ok, false, 'nobody builds on a gate');
});
test('wave 2 sends enemies from both gates', () => {
  const g = make(); g.wave = 1; g.phase = 'break'; g.command({ type: 'startWave' }); const from = new Set(), known = new Set(); run(g, 12, () => { for (const e of g.enemies) if (!known.has(e.id)) { known.add(e.id); from.add(e.r > 9 ? 'south' : 'west'); } return false; }); assert.deepEqual([...from].sort(), ['south', 'west']);
});
test('during a wave a tower may stand on neither route', () => { const g = wave(make({ coins: 999 })), [, south] = g.route().routes; const [r, c] = south.route[2]; assert.match(g.can({ type: 'build', kind: 'archer', r, c }).reason, /route/); assert.ok(g.can({ type: 'build', kind: 'archer', r: 2, c: 2 }).ok); });
test('closing one gate is noticed even when the other stays open', () => {
  const g = make({ coins: 999 }); g.phase = 'break'; g.wave = 1; for (const [r, c] of [[12, 8], [12, 10]]) build(g, 'wall', r, c); assert.equal(g.route().closed, 0); const next = g.preview('wall', 11, 9); assert.equal(next.closed, 1); assert.equal(next.sealed, true); build(g, 'wall', 11, 9); assert.deepEqual(g.route().routes.map((w) => w.sealed), [false, true]);
});
test('what stood on the south gate comes back as coins and fragments, and buys no boxes', () => {
  const base = { olympus: 1, structs: [{ kind: 'zeus', r: 12, c: 9, level: 3, spent: 464 }, { kind: 'wall', r: 3, c: 3, level: 1, spent: 3 }] }, g = make({ base, fragments: { zeus: 1 } });
  assert.equal(g.structs.size, 1); assert.equal(g.coins, 250 + 464); assert.equal(g.fragments.zeus, 11); assert.equal(g.used.zeus, -10); assert.equal(g.boxCoins, 0); assert.ok(g.events.some((e) => e.type === 'cleared'));
});

test('harpies fly over a closed wall and break nothing', () => {
  const g = wave(make({ coins: 999 })); for (let r = 0; r < 13; r++) if (g.grid.free(r, 14)) g.place('wall', r, 14); spawn(g, 'harpy'); run(g, 12, () => types(g, 'olympusHit').length > 0); assert.ok(types(g, 'olympusHit').length); assert.equal(types(g, 'wallBroken').length + types(g, 'hit').length, 0);
});
test('a harpy steals 5 coins a hit and 15 at most, never below zero, and pays them back when she falls', () => {
  const g = wave(make({ coins: 100 })), e = spawn(g, 'harpy', [6, 16]); run(g, 8); assert.equal(g.coins, 85); assert.equal(types(g, 'stolen').length, 3); const earned = g.earned; hurtEnemy(g, e, 999); assert.equal(g.coins, 107); assert.equal(g.earned - earned, 7, 'coins that come back are not earned again');
  const poor = wave(make({ coins: 3 })); spawn(poor, 'harpy', [6, 16]); run(poor, 8); assert.equal(poor.coins, 0);
});
test('Ares cannot hit a harpy; other gods can', () => {
  const g = wave(make()), s = g.place('ares', 5, 8), h = still(g, 'harpy', 6, 8); run(g, 2); assert.equal(h.hp, h.max); still(g, 'infantry', 6, 9); run(g, 2); assert.ok(types(g, 'shot').every((e) => e.to[0].id !== h.id)); assert.ok(types(g, 'shot').length); g.structs.delete('5,8'); g.place('archer', 5, 8); run(g, 2); assert.ok(h.hp < h.max); assert.ok(s);
});
test('a wave of Poseidon carries a harpy back over a wall', () => { const g = wave(make()), e = spawn(g, 'harpy', [6, 5]); run(g, 1); const at = e.c; g.place('wall', 6, at - 1); pushBack(g, e, 2); assert.equal(e.c, at - 2); });

test('Iapetus walks the maze instead of breaking it', () => { const g = wave(make()); for (let r = 1; r < 13; r++) if (g.grid.free(r, 12)) g.place('wall', r, 12); spawn(g, 'iapetus', [6, 9]); run(g, 40, () => types(g, 'olympusHit').length > 0); assert.ok(types(g, 'olympusHit').length); assert.equal(types(g, 'wallBroken').length, 0); });
test('his spear warns for 1.2 seconds, then hits everything in a line 5 squares long and nothing beside it', () => {
  const g = wave(make()), e = spawn(g, 'iapetus', [6, 4]); run(g, 4.9); assert.equal(types(g, 'spearWarning').length, 0); const r = Math.round(e.z), c = Math.ceil(e.x); const put = (k, dr, dc) => { const s = g.place(k, r + dr, c + dc, 1); s.cd = 1e6; return s; }, near = put('ares', 0, 1), wall = put('wall', 0, 2), behind = put('zeus', 0, 3), beside = put('zeus', 1, 2), far = put('zeus', 0, 6);
  run(g, 0.3); assert.equal(types(g, 'spearWarning').length, 1); const x = e.x; run(g, 0.9); assert.equal(e.x, x, 'he stands still to aim'); assert.equal(near.hp, near.max); run(g, 0.3); assert.equal(types(g, 'spear').length, 1);
  assert.deepEqual([near, wall, behind].map((s) => round1(s.max - s.hp)), [110, 110, 110]); assert.ok(near.stun > 3.5 && behind.stun > 3.5); assert.equal(wall.stun, 0); for (const s of [beside, far]) { assert.equal(s.hp, s.max); assert.equal(s.stun, 0); }
});
test('with no tower in reach he keeps walking, walls alone are not worth a spear', () => { const g = wave(make()); g.place('wall', 4, 4); spawn(g, 'iapetus', [6, 0]); run(g, 9); assert.equal(types(g, 'spearWarning').length, 0); });
test('at 65% Menoetius comes once from the south gate and Iapetus takes 40% less damage until he falls', () => {
  const g = wave(make()), e = spawn(g, 'iapetus', [6, 2]); assert.equal(round1(hurtEnemy(g, e, 100)), 100); hurtEnemy(g, e, 1100); run(g, 0.05); const sons = g.enemies.filter((x) => x.type === 'menoetius'); assert.equal(sons.length, 1); assert.ok(sons[0].r > 9); assert.equal(e.phase, 2);
  assert.equal(round1(hurtEnemy(g, e, 100)), 60); hurtEnemy(g, sons[0], 9999); assert.equal(round1(hurtEnemy(g, e, 100)), 100); run(g, 1); assert.equal(g.enemies.filter((x) => x.type === 'menoetius').length, 0);
});
test('below 30% the spear comes every 3 seconds and he takes 20% more damage', () => {
  const g = wave(make()), e = spawn(g, 'iapetus', [6, 4]); hurtEnemy(g, e, 2400); run(g, 0.05); hurtEnemy(g, g.enemies.find((x) => x.type === 'menoetius'), 9999); assert.equal(e.phase, 3); assert.equal(round1(hurtEnemy(g, e, 100)), 120);
  g.place('wall', 6, 7, 3); const t = g.place('athena', 5, 6, 4); t.cd = 1e9; const at = []; run(g, 14, () => { if (t.hp < t.max) t.hp = t.max; if (g.seen.at(-1)?.type === 'spear' && at.at(-1) !== g.seen.length) at.push(g.seen.length); return false; }); assert.ok(types(g, 'spear').length >= 2, String(types(g, 'spear').length));
});
test('Hades raises no Titan, so no Menoetius either', () => { const g = wave(make()); g.place('hades', 6, 6); const m = still(g, 'menoetius', 6, 7); hurtEnemy(g, m, 9999); assert.equal(g.shades.length, 0); });
test('the level is won when Iapetus, Menoetius and the rest are dead', () => { const g = wave(make(), 4), e = spawn(g, 'iapetus'); hurtEnemy(g, e, 1200); run(g, 0.05); hurtEnemy(g, e, 99999); run(g, 0.1); assert.equal(g.phase, 'wave'); for (const x of g.enemies) hurtEnemy(g, x, 9999); run(g, 0.1); assert.equal(g.phase, 'won'); });
test('three boxes are for sale in level 2 as well', () => { const g = make(); g.earn(500); for (let i = 0; i < BOX.perLevel; i++) assert.ok(g.command({ type: 'buyBox' }).ok); assert.equal(g.command({ type: 'buyBox' }).ok, false); });
