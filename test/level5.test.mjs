// Level 5: storm winds, Hydras, the stolen lightning, Delphyne, and Typhon who comes three times.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, DT } from '../src/sim/game.js';
import { spawn } from '../src/sim/enemies.js';
import { hurtEnemy, hurtStruct, synergiesOf, rangeOf, powerOf, damageOf } from '../src/sim/combat.js';
import { landing, steal, winBack } from '../src/sim/bosses.js';
import { tipOf } from '../src/sim/waves.js';
import { LEVELS } from '../src/data/levels.js';
import { LEVEL1 } from '../src/data/level1.js';
import { LEVEL5 } from '../src/data/level5.js';
import { ENEMIES } from '../src/data/enemies.js';
import { TOWERS } from '../src/data/towers.js';
import { OLYMPUS } from '../src/data/economy.js';
import { TITANS } from '../src/data/boxes.js';
import { openChest } from '../src/sim/boxes.js';
import { rng } from '../src/sim/rng.js';
import { load, store, fresh, bankWin, entry, startOf } from '../src/save.js';
import { run, seen, round1, build, FRAGS } from './helpers.mjs';
const T = ENEMIES.typhon, B = T.bolt, M = T.mountain, make = (opts = {}) => { const { coins, ...rest } = opts, g = new Game({ level: LEVEL5, fragments: { ...FRAGS }, ...rest }); if (coins !== undefined) g.coins = coins; return g; };
const LAST = LEVEL5.waves.length - 1, wave = (g, n = LAST) => { g.phase = 'wave'; g.wave = n; g.queue = []; return g; };
const types = (g, t) => seen(g).filter((e) => e.type === t), last = (g, t) => types(g, t).at(-1);
const idle = (s) => { s.cd = 1e9; return s; }, put = (g, k, r, c, level = 1, spent) => idle(g.place(k, r, c, level, spent)), still = (e) => { e.stun = 1e9; return e; };
const at = (marks) => marks.map((m) => `${m.r},${m.c}`);
// Typhon in the last wave with the lightning in his hand
const fight = (opts, where = [6, 3]) => { const g = wave(make(opts)); steal(g); return [g, spawn(g, 'typhon', where)]; };
const toPart = (g, e, n) => { while (e.phase < n || e.gone > 0) { if (!(e.gone > 0)) hurtEnemy(g, e, 1e9); run(g, 0.1); } return e; };

test('the numbers in the design', () => {
  assert.deepEqual(['wind', 'hydra', 'head', 'delphyne', 'typhon'].map((k) => [ENEMIES[k].hp, ENEMIES[k].speed, ENEMIES[k].dmg, ENEMIES[k].cd, ENEMIES[k].coins, ENEMIES[k].path]), [[70, 2, 8, 1, 8, 'direct'], [240, 0.9, 16, 1.2, 14, 'open'], [80, 1.3, 8, 1.2, 3, 'open'], [790, 0.8, 30, 1.4, 0, 'open'], [17000, 0.65, 80, 1.6, 0, 'open']]);
  assert.deepEqual([T.marks, T.phase2, T.phase3, T.away, T.rush, T.weak, T.slowed], [[0.65, 0.3], 0.65, 0.3, 5, 1.3, 1.25, 0.5]); assert.deepEqual([B.reach, B.hits, B.jump, B.warn, B.dmg, B.stun, B.first, B.every], [6, 3, 2, 2, 60, 4, 4, 8]); assert.deepEqual([M.reach, M.r, M.warn, M.dmg, M.every], [6, 1.5, 2.5, 150, 4]);
  assert.deepEqual([OLYMPUS.lightning.dmg, OLYMPUS.lightning.cd, OLYMPUS.lightning.range, OLYMPUS.lightning.hits, OLYMPUS.lightning.fade], [78, 1.8, 4.5, 3, 0.7]); assert.equal(LEVEL5.coins, 300); assert.equal(LEVEL5.waves.length, 7); assert.equal(LEVEL5.theft.wave, 5); assert.ok(!LEVEL5.events || !Object.keys(LEVEL5.events).length);
});
test('three gates: the north one opens for wave 2, the south one for wave 3, and every free square is free in level 1', () => {
  const g = make(), far = () => g.route().routes.map((w) => w.route.length - 1); assert.deepEqual(g.grid.gates.map((p) => g.grid.side(p)), ['west', 'north', 'south']); assert.deepEqual(far(), [17]); g.phase = 'break'; g.wave = 1; assert.deepEqual(far(), [17, 15]); g.wave = 2; assert.deepEqual(far(), [17, 15, 13]);
  LEVEL5.map.forEach((row, r) => [...row].forEach((x, c) => { if (x === '.') assert.equal(LEVEL1.map[r][c], '.'); })); assert.deepEqual(LEVEL5.waves.flatMap((w, i) => w.filter((q) => q.type === 'typhon').map((q) => [i, q.gate ?? 1])), [[LAST, 1]]);
});
test('every note says which side is coming, and each part of the last wave has its own tip', () => {
  assert.equal(LEVEL5.notes.length, 7); LEVEL5.waves.forEach((w, i) => { const sides = new Set(w.map((q) => ['west', 'north', 'south'][(q.gate ?? 1) - 1])); for (const s of sides) assert.match(LEVEL5.notes[i], new RegExp(`${s}|three|every side`, 'i'), `wave ${i + 1}, ${s}`); });
  const g = wave(make()); g.queue = [{ t: 99, type: 'typhon', gate: 1 }]; assert.match(tipOf(g), /west/); g.queue = []; const e = spawn(g, 'typhon', [6, 3]); assert.match(tipOf(g), /west/); toPart(g, e, 2); assert.match(tipOf(g), /Delphyne/); toPart(g, e, 3); assert.match(tipOf(g), /straight/); e.hp = 0; e.dead = true; run(g, DT); g.phase = 'lost'; assert.match(tipOf(g), /Delphyne/, 'only she is left');
  for (const l of LEVELS.slice(0, 4)) l.tips.forEach((t, i) => { const x = new Game({ level: l }); x.wave = i; assert.equal(tipOf(x), t); });
});

// ---------------------------------------------------------------- storm winds
test('a storm wind stops every tower within 1 square of her path for 2 seconds, once each, and hurts no building', () => {
  const g = wave(make(), 2), e = spawn(g, 'wind', [6, 3]), a = put(g, 'archer', 5, 7), h = put(g, 'hestia', 7, 8), w = put(g, 'wall', 6, 9), far = put(g, 'archer', 4, 7); run(g, 6, () => types(g, 'gust').length === 2); assert.deepEqual(new Set(at(types(g, 'gust'))), new Set(['5,7', '7,8'])); assert.ok(a.stun > 0 || h.stun > 0); assert.equal(far.stun, 0);
  const g2 = wave(make(), 2), b = put(g2, 'archer', 5, 7), e2 = spawn(g2, 'wind', [6, 7]); run(g2, 0.1); assert.ok(b.stun > 1.7 && b.stun <= 2); still(e2); run(g2, 3); assert.ok(b.stun <= 0); assert.equal(types(g2, 'gust').length, 1, 'once'); run(g, 20, () => g.olympus.hp < g.olympus.max); for (const s of [a, h, w, far]) assert.equal(s.hp, s.max); assert.ok(g.olympus.hp < g.olympus.max); assert.ok(e.hp > 0);
});
test('a second wind stops the same tower again, and Ares cannot hit her', () => { const g = wave(make(), 2), a = put(g, 'ares', 5, 7); a.cd = 0; still(spawn(g, 'wind', [6, 7])); run(g, 2.5); assert.ok(a.stun <= 0); assert.equal(types(g, 'shot').length, 0); still(spawn(g, 'wind', [6, 7])); g.enemies[1].stun = 0; run(g, 0.1); assert.ok(a.stun > 1.5); });

// ---------------------------------------------------------------- Hydra
test('a Hydra leaves two heads where she died, they do not split again, and together they have two thirds of her health', () => {
  const g = wave(make(), 3), e = spawn(g, 'hydra', [6, 3]); spawn(g, 'heavy', [6, 0]).stun = 1e9; assert.equal(e.max, Math.round(240 * LEVEL5.tough)); run(g, 2); const x = e.x; hurtEnemy(g, e, 1e6); const heads = g.enemies.filter((o) => o.type === 'head'); assert.equal(heads.length, 2); for (const h of heads) { assert.equal(h.x, x); assert.equal(h.max, Math.round(80 * LEVEL5.tough)); } run(g, 1); assert.ok(heads.every((h) => h.x > x)); for (const h of heads) hurtEnemy(g, h, 1e6); run(g, 0.1); assert.equal(g.enemies.length, 1);
});
test('no heads come from a Hydra who burns', () => { const g = wave(make(), 3), e = spawn(g, 'hydra', [6, 3]); spawn(g, 'heavy', [6, 0]).stun = 1e9; e.burn = 18; e.burnT = 2; hurtEnemy(g, e, 1e6); assert.equal(g.enemies.filter((o) => o.type === 'head').length, 0); const f = spawn(g, 'hydra', [6, 3]); f.hp = 0.3; f.burn = 18; f.burnT = 2; run(g, 0.2); assert.ok(f.dead); assert.equal(g.enemies.length, 1, 'also when the fire itself kills her'); });
test('the wave waits for the heads', () => { const g = wave(make(), 3), e = spawn(g, 'hydra', [6, 3]); hurtEnemy(g, e, 1e6); run(g, 0.2); assert.equal(g.phase, 'wave'); for (const h of g.enemies.slice()) hurtEnemy(g, h, 1e6); run(g, 0.2); assert.equal(g.phase, 'break'); });

// ---------------------------------------------------------------- the theft
test('the lightning is stolen in the break before wave 6, in every game, and no other level has a thief', () => {
  const g = wave(make(), 3); run(g, 0.1); assert.equal(g.wave, 4); assert.equal(g.stolen, false); wave(g, 4); run(g, 0.1); assert.equal(g.wave, 5); assert.equal(g.phase, 'break'); assert.equal(g.stolen, true); assert.equal(types(g, 'theft').length, 1); assert.equal(g.prize, false); assert.ok(JSON.parse(JSON.stringify(g.snapshot())).stolen);
  for (const l of LEVELS) { const x = new Game({ level: l }); assert.equal(x.stolen, false); assert.equal(x.prize, false); if (l !== LEVEL5) assert.equal(l.theft, undefined); }
});
test('without lightning a Zeus hits one enemy within 2.5 squares twice as hard at every level, without jumps or a stun, and gets it all back', () => {
  for (const level of [1, 2, 3, 4]) {
    const g = wave(make(), 5), z = put(g, 'zeus', 5, 7, level), near = [[5, 8], [5, 9]].map((p) => still(spawn(g, 'heavy', p))), far = still(spawn(g, 'heavy', [5, 10])); for (const e of [...near, far]) e.hp = e.max = 1e6; const shoot = () => { for (const e of g.enemies) { e.hp = 1e6; e.stun = 1e9; } z.cd = 0; z.stun = 0; seen(g).length = 0; run(g, DT * 2); return last(g, 'shot'); };
    const full = rangeOf(g, z), dmg = damageOf(z); assert.equal(powerOf(g, z), dmg); assert.ok(shoot().to.length >= 3); steal(g); g.bolt.t = 1e9; assert.equal(rangeOf(g, z), 2.5); assert.equal(round1(powerOf(g, z)), round1(dmg * 2)); near[0].stun = 0.01; const s = shoot(); assert.equal(s.to.length, 1); assert.equal(round1(1e6 - g.enemies.find((e) => e.id === s.to[0].id).hp), round1(dmg * 2)); assert.ok(z.hp === z.max);
    near.forEach((e) => { e.dead = true; }); g.enemies = [far]; assert.equal(shoot(), undefined, 'nobody within 2 squares'); winBack(g, 'delphyne'); g.olympus.sky = 1e9; assert.equal(rangeOf(g, z), full); assert.equal(powerOf(g, z), dmg); assert.equal(shoot().to.length, 1);
  }
});
test('a grey Zeus can be moved, repaired, upgraded and sold, and Storm Surge rests', () => {
  const g = make({ coins: 2000 }); g.wave = 5; g.phase = 'break'; g.breakT = 1e6; const z = put(g, 'zeus', 5, 7); put(g, 'poseidon', 5, 8); const on = () => synergiesOf(g, z).find((y) => y.id === 'surge').on; assert.ok(on()); steal(g); assert.ok(!on()); z.hp = 50; for (const c of [{ type: 'repair', r: 5, c: 7 }, { type: 'upgrade', r: 5, c: 7 }, { type: 'move', r: 5, c: 7, tr: 4, tc: 7 }]) assert.ok(g.command(c).ok, c.type); const had = g.coins; assert.ok(g.command({ type: 'sell', r: 4, c: 7 }).ok); assert.equal(g.coins - had, Math.floor(z.spent / 2)); winBack(g, 'delphyne');
});

// ---------------------------------------------------------------- the stolen bolt
test('in wave 6 a bolt strikes the tower nearest to the enemy who is closest to Olympus, after 2 seconds of warning, and again 10 seconds later', () => {
  const g = wave(make(), 5); steal(g); still(spawn(g, 'heavy', [6, 3])); still(spawn(g, 'heavy', [6, 9])); const far = put(g, 'archer', 6, 2), near = put(g, 'archer', 5, 11); run(g, LEVEL5.theft.first - 0.1); assert.equal(types(g, 'boltWarning').length, 0); run(g, 0.2); assert.deepEqual(at(last(g, 'boltWarning').marks), ['5,11']); run(g, 1.8); assert.equal(near.hp, near.max); run(g, 0.2); assert.equal(near.max - near.hp, 60); assert.ok(near.stun > 3.7 && near.stun <= 4); assert.equal(far.hp, far.max);
  run(g, LEVEL5.theft.every - 0.2); assert.equal(types(g, 'boltWarning').length, 1); run(g, 0.3); assert.equal(types(g, 'boltWarning').length, 2); assert.equal(LEVEL5.theft.every, 10);
});
test('a bolt jumps to the nearest tower within 2 squares, three towers at most, and never further than 2', () => {
  const mark = (spots, kind = 'archer') => { const g = wave(make(), 5); steal(g); still(spawn(g, 'heavy', [6, 4])); for (const [r, c] of spots) put(g, kind, r, c); g.bolt.t = 0.01; run(g, 0.1); return at(last(g, 'boltWarning').marks); };
  assert.deepEqual(mark([[6, 6], [6, 8], [6, 10], [6, 12]]), ['6,6', '6,8', '6,10']); assert.deepEqual(mark([[5, 6], [7, 7], [5, 9]]), ['5,6'], '2.2 squares apart'); assert.deepEqual(mark([[6, 6], [6, 9]]), ['6,6']); assert.deepEqual(mark([[6, 6], [6, 7], [6, 8], [5, 6]]).length, 3); assert.equal(new Set(mark([[6, 6], [6, 7]])).size, 2);
});
test('bolts skip walls, rubble and Olympus, and Athena softens them', () => {
  const g = wave(make(), 5); steal(g); still(spawn(g, 'heavy', [6, 4])); const w = put(g, 'wall', 6, 5), r = put(g, 'archer', 5, 5), a = put(g, 'archer', 6, 7), h = put(g, 'hestia', 6, 9); hurtStruct(g, r, 9999); g.bolt.t = 0.01; run(g, 2.2); assert.deepEqual(at(last(g, 'bolt').marks), ['6,7', '6,9']); assert.equal(w.hp, w.max); assert.equal(r.hp, 0); assert.ok(h.stun > 0); assert.equal(round1(a.max - a.hp), 60); assert.equal(g.olympus.hp, g.olympus.max);
  const g2 = wave(make(), 5); steal(g2); still(spawn(g2, 'heavy', [6, 4])); const b = put(g2, 'archer', 6, 6); put(g2, 'athena', 8, 6).stun = 0; g2.bolt.t = 0.01; run(g2, 2.1); assert.ok(b.max - b.hp <= 45.01 && b.max - b.hp > 40);
});
test('a tower that fell during the warning is not struck again, and with no tower nothing happens', () => { const g = wave(make(), 5); steal(g); still(spawn(g, 'heavy', [6, 4])); run(g, 12); assert.equal(types(g, 'boltWarning').length, 0); const a = put(g, 'archer', 6, 6); run(g, 1); assert.equal(types(g, 'boltWarning').length, 1); hurtStruct(g, a, 9999); run(g, 2); assert.ok(a.rubble); assert.equal(a.stun, 0); });
test('Typhon throws his first bolt 4 seconds after he arrives, at the tower nearest to him within 6 squares, then one every 8 seconds', () => {
  const g = wave(make()); steal(g); g.queue = [{ t: 1e6, type: 'heavy', gate: 1 }]; const a = put(g, 'archer', 5, 8), b = put(g, 'archer', 9, 12); still(spawn(g, 'heavy', [9, 11])); run(g, 9); assert.equal(types(g, 'boltWarning').length, 0, 'not before he is there'); const e = spawn(g, 'typhon', [6, 3]); run(g, 3.9); assert.equal(types(g, 'boltWarning').length, 0); run(g, 0.2); assert.deepEqual(at(last(g, 'boltWarning').marks), ['5,8']); run(g, 2); assert.equal(a.max - a.hp, 60); assert.equal(b.hp, b.max); const x = e.x; run(g, 7.8); assert.equal(types(g, 'boltWarning').length, 1); assert.ok(e.x > x, 'he keeps walking'); run(g, 0.3); assert.equal(types(g, 'boltWarning').length, 2);
  const [g2] = fight(); put(g2, 'archer', 0, 15); run(g2, 5); assert.equal(types(g2, 'boltWarning').length, 0, 'out of his reach');
});

// ---------------------------------------------------------------- Typhon's three attacks
test('his health never falls below a mark before he has left, however hard he is hit', () => {
  const [g, e] = fight(); hurtEnemy(g, e, 1e9); assert.equal(round1(e.hp), 11050); hurtEnemy(g, e, 1e9); assert.equal(round1(e.hp), 11050); assert.equal(e.dead, false); toPart(g, e, 2); assert.equal(round1(e.hp), 11050); hurtEnemy(g, e, 1e9); assert.equal(round1(e.hp), 5100); assert.equal(hurtEnemy(g, e, 50), 0); toPart(g, e, 3); assert.equal(round1(hurtEnemy(g, e, 100)), 125); hurtEnemy(g, e, 1e9); assert.ok(e.dead);
});
test('he is gone for 5 seconds: nobody hits him, nothing of his lands, and then he stands at the north gate and later at the south gate', () => {
  const [g, e] = fight(); const a = put(g, 'archer', 5, 7), z = put(g, 'apollo', 6, 12); run(g, 4.5); assert.ok(g.bolt.marks); e.burn = 50; e.burnT = 3; e.slow = 0.2; e.slowT = 2; hurtEnemy(g, e, 1e9); run(g, 0.1); assert.ok(e.gone > 4.8); assert.equal(g.bolt.marks, null); assert.equal(last(g, 'leaves').side, 'north'); const hp = e.hp; a.cd = z.cd = 0; assert.equal(hurtEnemy(g, e, 500), 0); run(g, 4.7); assert.equal(e.hp, hp); assert.equal(a.hp, a.max); assert.equal(types(g, 'shot').length, 0); assert.equal(g.phase, 'wave', 'the wave goes on without him'); assert.equal(types(g, 'bolt').length, 0);
  run(g, 0.3); assert.equal(e.gone, 0); assert.ok(Math.hypot(e.x - 7, e.z - 0) < 0.3); assert.equal(types(g, 'lands').length, 1); hurtEnemy(g, e, 1e9); run(g, 0.1); assert.equal(last(g, 'leaves').side, 'south'); run(g, 5.1); assert.ok(Math.hypot(e.x - 9, e.z - 12) < 0.4); assert.equal(e.phase, 3);
});
test('while he is away the screen can be told where he lands, when, and which way he takes from there', () => {
  const [g, e] = fight(); assert.equal(landing(g), null); hurtEnemy(g, e, 1e9); run(g, 1); let l = landing(g); assert.deepEqual([l.side, l.gate], ['north', [0, 7]]); assert.ok(Math.abs(l.secs - 4) < 0.1); assert.deepEqual(l.route[0], [0, 7]); assert.ok(g.grid.isOlympus(...l.route.at(-1)));
  toPart(g, e, 2); assert.equal(landing(g), null); hurtEnemy(g, e, 1e9); run(g, 1); l = landing(g); assert.deepEqual([l.side, l.route[0]], ['south', [12, 9]]); assert.ok(g.grid.isOlympus(...l.route.at(-1)));
});
test('he finds both gates and walks on when every route is closed', () => { const [g, e] = fight({}, [6, 10]); for (let r = 0; r < 13; r++) put(g, 'wall', r, 14, 3); g.olympus.hp = g.olympus.max = 1e9; assert.equal(g.route().closed, 3); toPart(g, e, 2); run(g, 1); assert.ok(Math.hypot(e.x - 7, e.z) > 0.5); toPart(g, e, 3); run(g, 1); assert.ok(Math.hypot(e.x - 9, e.z - 12) > 0.8); run(g, 60, () => g.olympus.hp < 1e9); assert.ok(g.olympus.hp < 1e9, 'he breaks through'); });
test('in parts 1 and 2 he walks the maze, in part 3 straight through walls and 30% faster', () => {
  const [g, e] = fight(); for (let r = 0; r < 12; r++) if (g.grid.free(r, 12)) put(g, 'wall', r, 12, 3); g.olympus.hp = g.olympus.max = 1e9; const tr = (s) => { const x = e.x, z = e.z; run(g, s); return Math.hypot(e.x - x, e.z - z); }; assert.equal(round1(tr(1) * 100), 65); run(g, 25); assert.ok(e.z > 8, 'around the wall'); toPart(g, e, 3); run(g, 0.5); const r = e.z, c = e.x; run(g, 2); assert.equal(round1((Math.abs(e.z - r) + Math.abs(e.x - c)) * 10), round1(0.845 * 20));
});
test('if he reaches Olympus in part 1 he hits it, and still leaves at his mark', () => { const [g, e] = fight({}, [6, 15]); run(g, 5); assert.ok(g.olympus.hp < g.olympus.max); const hp = g.olympus.hp; hurtEnemy(g, e, 1e9); run(g, 4); assert.equal(g.olympus.hp, hp); });
test('part 2 brings four storm winds from the north and Delphyne from the south, 3 seconds after he lands', () => {
  const [g, e] = fight(); toPart(g, e, 2); const n = (t) => g.enemies.filter((x) => x.type === t); run(g, 2.5); assert.equal(n('delphyne').length, 0); assert.equal(g.left, 6, 'they are counted'); run(g, 0.6); assert.equal(n('delphyne').length, 1); assert.ok(n('delphyne')[0].z > 11); assert.ok(n('wind')[0].z < 1.5); run(g, 3.5); assert.equal(seen(g).filter((x) => x.type === 'spawn' && x.enemy === 'wind').length, 4); const had = g.coins; hurtEnemy(g, n('wind')[0], 1e6); assert.equal(g.coins, had, 'helpers pay nothing'); assert.equal(g.mini.type, 'delphyne');
});
test('a player who ends part 2 before they arrive still meets them', () => { const [g, e] = fight(); toPart(g, e, 2); run(g, 1); toPart(g, e, 3); run(g, 3); assert.equal(g.enemies.filter((x) => x.type === 'delphyne').length, 1); });
test('a mountain falls where most towers stand together within 6 squares, 2.5 seconds after the circle appears, on walls and towers', () => {
  const [g, e] = fight(); toPart(g, e, 3); winBack(g, 'x'); g.olympus.sky = 1e9; still(g.enemies.find((x) => x.type === 'delphyne') ?? e); e.stun = 0; const alone = put(g, 'archer', 9, 5), a = put(g, 'archer', 9, 13), b = put(g, 'zeus', 8, 13, 2), w = put(g, 'wall', 8, 12, 3), c = put(g, 'archer', 9, 14), out = put(g, 'archer', 7, 15); run(g, 20, () => types(g, 'mountainWarning').length); const m = last(g, 'mountainWarning'); assert.deepEqual([m.r, m.c, m.reach], [9, 13, 1.5]); const x = e.x; run(g, 2.4); assert.equal(a.hp, a.max); assert.ok(Math.abs(e.x - x) > 1.5, 'he keeps walking'); run(g, 0.2);
  assert.ok(a.rubble && c.rubble, 'a level 1 Archer Post falls'); assert.equal(b.max - b.hp, 150); assert.equal(w.max - w.hp, 150); assert.equal(b.stun, 0); assert.equal(alone.hp, alone.max); assert.equal(out.hp, out.max); run(g, 3.8); assert.equal(types(g, 'mountainWarning').length, 1); run(g, 0.4); assert.equal(types(g, 'mountainWarning').length, 2);
});
test('only one big attack in each part: no mountains before part 3, no bolts in it', () => { const [g, e] = fight(); g.olympus.hp = g.olympus.max = 1e9; for (let c = 3; c < 16; c += 3) put(g, 'archer', 5, c); run(g, 20); assert.equal(types(g, 'mountainWarning').length, 0); assert.ok(types(g, 'boltWarning').length > 1); toPart(g, e, 2); run(g, 5); toPart(g, e, 3); const n = types(g, 'boltWarning').length; run(g, 15); assert.equal(types(g, 'boltWarning').length, n); assert.ok(types(g, 'mountainWarning').length > 0); });

// ---------------------------------------------------------------- winning the lightning back
test('killing Delphyne ends the theft at once, for a player without Zeus too, and then the temple throws the lightning', () => {
  const [g, e] = fight(); toPart(g, e, 2); run(g, 3.2); const d = g.enemies.find((x) => x.type === 'delphyne'); assert.equal(g.prize, false); put(g, 'archer', 2, 8); run(g, 1, () => g.bolt.marks); g.bolt.t = 0; run(g, 0.1); hurtEnemy(g, d, 1e6); assert.equal(g.stolen, false); assert.equal(g.prize, true); assert.equal(g.bolt.marks, null); assert.deepEqual([last(g, 'lightningBack') ?? g.events.find((x) => x.type === 'lightningBack')].map((x) => x.by), ['delphyne']);
  g.enemies.forEach((x) => { x.dead = x.type !== 'typhon'; }); g.queue = []; e.stun = 1e9; const three = [[6, 14], [6, 13], [6, 12], [6, 11]].map((p) => still(spawn(g, 'heavy', p))); for (const x of three) x.hp = x.max = 1e5; seen(g).length = 0; run(g, 1.85); const s = types(g, 'shot').filter((x) => x.kind === 'temple'); assert.ok(s.length >= 1); assert.equal(s[0].to.length, 3); run(g, 0.05); const hit = three.map((x) => Math.round((1e5 - x.hp) / s.length * 10) / 10); assert.deepEqual(hit, [78, 54.6, 38.2, 0]); assert.equal(types(g, 'boltWarning').length, 0);
});
test('if Delphyne lives, the end of part 2 brings the lightning back, and she must still die for the win', () => {
  const [g, e] = fight(); toPart(g, e, 2); run(g, 4); assert.equal(g.stolen, true); hurtEnemy(g, e, 1e9); run(g, 0.1); assert.equal(g.stolen, false); assert.equal(g.prize, true); assert.equal(last(g, 'lightningBack').by, 'hermes'); toPart(g, e, 3); hurtEnemy(g, e, 1e9); g.enemies.forEach((x) => { if (x.type === 'wind') x.dead = true; }); run(g, 0.2); assert.equal(g.phase, 'wave'); const d = g.enemies.find((x) => x.type === 'delphyne'); hurtEnemy(g, d, 1e6); run(g, 0.2); assert.equal(g.phase, 'won');
});
test('losing, leaving and starting again never leave a Zeus grey, and the prize is not saved', () => {
  const s = own(), before = JSON.stringify(s), g = new Game({ level: LEVEL5, ...startOf(s, LEVEL5, true) }); wave(g); steal(g); spawn(g, 'typhon', [6, 16]); g.olympus.hp = 1; run(g, 30, () => g.over); assert.equal(g.phase, 'lost'); assert.equal(JSON.stringify(s), before); const again = new Game({ level: LEVEL5, ...startOf(s, LEVEL5, true) }); assert.equal(again.stolen, false); assert.equal(rangeOf(again, again.structs.get('5,7')), TOWERS.zeus.range); assert.ok(!/stolen|prize/.test(JSON.stringify(g.exportBase())));
});
test('the same things happen in the same order with and without a Zeus tower', () => {
  const story = (kind) => { const [g, e] = fight({ seed: 3 }); put(g, kind, 5, 8); run(g, 5); toPart(g, e, 2); run(g, 4); hurtEnemy(g, g.enemies.find((x) => x.type === 'delphyne'), 1e6); toPart(g, e, 3); run(g, 3); return seen(g).filter((x) => ['boltWarning', 'leaves', 'lands', 'lightningBack', 'bossArrives', 'mountainWarning'].includes(x.type)).map((x) => x.type); }; assert.deepEqual(story('zeus'), story('archer'));
});

// ---------------------------------------------------------------- the campaign
const own = () => { const s = fresh(); s.cleared = [1, 2, 3, 4]; s.titans = ['atlas', 'iapetus', 'hyperion', 'cronus']; s.wins = 4; s.best = { 1: 900, 4: 700 }; s.bought = { 4: 2 }; s.collection.cards = { archer: 1, zeus: 1, ares: 2 }; s.collection.fragments = { zeus: 12 }; s.collection.universal = 24; s.collection.chests = ['cronus']; s.base = { olympus: 2, grew: [1, 2, 3, 4], structs: [['zeus', 5, 7, 2, 272], ['archer', 0, 7, 1, 50], ['archer', 12, 9, 2, 85], ['wall', 3, 3, 1, 3]].map(([kind, r, c, level, spent]) => ({ kind, r, c, level, spent })) }; return s; };
const disk = (text) => ({ getItem: () => text, setItem(k, v) { this.last = v; } }), reload = (s) => { const d = disk(null); store(d, s); return load(disk(d.last)); };
test('level 5 opens after the first win over Cronus, and a save from level 4 keeps everything', () => { const s = own(), l = reload(s); assert.deepEqual(l, s); assert.equal(entry(l, LEVEL5).open, true); const early = { ...s, cleared: [1, 2, 3] }; assert.equal(entry(early, LEVEL5).open, false); assert.match(entry(early, LEVEL5).why, /level 4/); assert.equal(LEVELS.at(-1), LEVEL5); });
test('pieces on the two gate squares are paid back in full', () => { const s = own(), g = new Game({ level: LEVEL5, ...startOf(s, LEVEL5, true) }); assert.equal(g.coins, 300 + 50 + 85); assert.equal(g.structs.size, 2); assert.equal(g.boxStock, 3); });
test('the first win pays a box and his chest, which follows the rules of a Titan Chest, and the base grows once', () => {
  const s = own(), g = new Game({ level: LEVEL5, ...startOf(s, LEVEL5, true) }); g.earn(40); g.phase = 'won'; assert.deepEqual(bankWin(s, g, true), { kept: true, boxes: 1, chest: 'typhon', coins: 40 }); assert.deepEqual(s.base.grew, [1, 2, 3, 4, 5]); assert.deepEqual(s.collection.chests, ['cronus', 'typhon']); assert.deepEqual(reload(s), s); openChest(s.collection, rng(1)); const c = openChest(s.collection, rng(2)); assert.equal(c.titan, 'typhon'); assert.equal(c.cards.length, 3); assert.ok(c.cards.some((x) => x.rarity !== 'common')); assert.equal(TITANS.typhon.chest, "Typhon's chest");
  const again = new Game({ level: LEVEL5, ...startOf(s, LEVEL5, true) }); assert.equal(again.paysBoxes, false); again.phase = 'won'; assert.deepEqual(bankWin(s, again, true), { kept: false, boxes: 0, chest: null, coins: 20 });
});

// ---------------------------------------------------------------- ways
test('nobody is ever stuck in 500 random mazes with three gates, closed ones too', () => {
  let closed = 0, back = 0;
  for (let n = 0; n < 500; n++) {
    const rand = rng(5000 + n), g = wave(make({ seed: n + 1 })), cols = [[9, 12], [12], [5, 9, 12], [14], [7, 11, 15], []][n % 6], shut = n % 5 === 0; steal(g); g.olympus.hp = g.olympus.max = 1e9; let gap = rand() < 0.5 ? 0 : 12;
    for (const c of cols) { for (let r = 0; r < 13; r++) if (g.grid.free(r, c) && (r !== gap || shut)) put(g, rand() < 0.35 ? 'archer' : 'wall', r, c); gap = 12 - gap; } for (let i = 0; i < 14; i++) { const r = Math.floor(rand() * 13), c = Math.floor(rand() * 17); if (g.grid.free(r, c) && !g.structs.has(`${r},${c}`)) put(g, 'archer', r, c); }
    if (g.route().closed) closed++; const e = spawn(g, 'typhon', g.grid.gates[0]); for (let i = 0; i < 3; i++) for (const t of ['infantry', 'hydra', 'wind', 'siege']) spawn(g, t, g.grid.gates[i]);
    const there = new Set(), near = (x) => g.grid.olympus.some(([r, c]) => Math.hypot(r - x.z, c - x.x) < 1.05), want = () => g.enemies.filter((x) => !(x.gone > 0)).every((x) => there.has(x.id) || x === e) && !g.queue.length; let t = 0, part = 1;
    for (; t < 260 / DT; t++) { g.step(); g.events.length = 0; if (t === 200) for (const x of g.enemies.filter((y) => y.type === 'hydra').slice(0, 2)) hurtEnemy(g, x, 1e9); for (const x of g.enemies) if (!(x.gone > 0) && near(x)) there.add(x.id); if (there.has(e.id) && !(e.gone > 0)) { if (part === 3) { if (want()) break; } else { part++; there.delete(e.id); hurtEnemy(g, e, 1e9); } } }
    assert.equal(part, 3, `maze ${n}: part ${part}, he is at ${e.r},${e.c}`); assert.ok(want() && there.has(e.id), `maze ${n}: ${g.enemies.filter((x) => !there.has(x.id)).map((x) => `${x.type} ${x.r},${x.c} ${x.left}`)}`); if (!g.stolen) back++;
  }
  assert.ok(closed > 90, `${closed} closed`); assert.equal(back, 500);
});
test('the same seed and commands play the whole fight the same way, and the snapshot holds the theft', () => {
  const once = () => { const g = make({ seed: 9, coins: 6000 }); g.olympus.hp = g.olympus.max = 1e5; for (const c of [11, 12, 13, 14, 15]) for (const r of [4, 8, 10]) build(g, c % 2 ? 'zeus' : 'archer', r, c); g.wave = 5; steal(g); g.phase = 'break'; g.command({ type: 'startWave' }); run(g, 240, () => g.over); const s = JSON.stringify(g.snapshot()); return [s, seen(g).filter((x) => x.type === 'bolt').length, g.phase]; }; const a = once(); assert.deepEqual(a, once()); assert.ok(a[1] > 2); for (const k of ['stolen', 'prize', 'bolt']) assert.ok(k in JSON.parse(a[0]), k);
});
