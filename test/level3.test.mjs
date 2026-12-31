// Level 3: the north gate, Keres, Empousae and Hyperion's sky.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/sim/game.js';
import { spawn, pushBack, speedOf } from '../src/sim/enemies.js';
import { hurtEnemy, veilOf } from '../src/sim/combat.js';
import { dawnSpot, ringOf } from '../src/sim/bosses.js';
import { LEVELS } from '../src/data/levels.js';
import { LEVEL1 } from '../src/data/level1.js';
import { LEVEL3 } from '../src/data/level3.js';
import { ENEMIES } from '../src/data/enemies.js';
import { run, seen, round1, build, FRAGS } from './helpers.mjs';
const H = ENEMIES.hyperion, make = (opts = {}) => { const { coins, ...rest } = opts, g = new Game({ level: LEVEL3, fragments: { ...FRAGS }, ...rest }); if (coins !== undefined) g.coins = coins; return g; };
const wave = (g, n = 1) => { g.phase = 'wave'; g.wave = n; g.queue = []; return g; };
const types = (g, t) => seen(g).filter((e) => e.type === t), skies = (g) => types(g, 'sky').map((e) => e.sky);
const still = (g, type, r, c) => { const e = spawn(g, type, [r, c]); e.stun = 1e6; return e; };
const until = (g, sky, max = 60) => assert.ok(run(g, max, () => g.boss?.sky === sky), `never ${sky}`);
const idle = (s) => { s.cd = 1e9; return s; };

test('the numbers in the design', () => {
  assert.deepEqual(['ker', 'empousa', 'hyperion'].map((k) => [ENEMIES[k].hp, ENEMIES[k].speed, ENEMIES[k].dmg, ENEMIES[k].coins]), [[60, 1.9, 14, 7], [110, 1.4, 12, 9], [7000, 0.6, 60, 0]]);
  assert.deepEqual([H.sun, H.moon, H.dawn, H.daze, H.ring, H.lastRing, H.burn, H.heal, H.breakAt, H.dazed], [12, 8, 6, 4, 2.3, 3, 24, 140, 700, 1.5]);
  assert.deepEqual(LEVEL3.waves.map((w) => w.reduce((n, q) => n + q.n * ENEMIES[q.type].coins, 0)), [150, 186, 180, 216, 128]); assert.deepEqual(LEVEL3.bonus, [100, 130, 160, 200, 0]); assert.equal(LEVEL3.coins, 300);
});
test('no enemy is missing a number, or coins would turn into nonsense', () => { for (const [k, D] of Object.entries(ENEMIES)) for (const n of ['hp', 'speed', 'dmg', 'cd', 'coins']) assert.ok(Number.isFinite(D[n]), `${k} ${n}`); });
test('every level has the same size, and no free square that level 1 does not have, so a base fits everywhere', () => {
  for (const l of LEVELS) { assert.equal(l.map.length, 13); l.map.forEach((row, r) => { assert.equal(row.length, 20); [...row].forEach((x, c) => { if (x === '.') assert.equal(LEVEL1.map[r][c], '.', `level ${l.id} ${r},${c}`); }); }); assert.equal(l.notes?.length ?? l.waves.length, l.waves.length); }
});
test('enemies come from the west and the north from the start, and the rocks in the middle turn both routes', () => {
  const g = make(); assert.deepEqual(g.gates.map((x) => g.grid.side(x)), ['west', 'north']); assert.deepEqual(g.route().routes.map((w) => w.route.length - 1), [22, 15]); assert.equal(build(g, 'wall', 0, 7).ok, false); assert.equal(build(g, 'wall', 6, 9).ok, false);
});
test('what stood where rocks fell comes back as coins', () => { const base = { olympus: 1, structs: [{ kind: 'archer', r: 6, c: 9, level: 1, spent: 50 }, { kind: 'wall', r: 0, c: 7, level: 1, spent: 3 }, { kind: 'archer', r: 5, c: 14, level: 1, spent: 50 }] }, g = make({ base }); assert.equal(g.structs.size, 1); assert.equal(g.coins, 353); assert.deepEqual(g.events.filter((e) => e.type === 'cleared').map((e) => e.gate), [false, true]); });

// ---------------------------------------------------------------- Keres
test('a Ker flies to the nearest tower below 80% health and leaves the healthy ones alone', () => {
  const g = wave(make()), whole = idle(g.place('archer', 6, 5)), hurt = idle(g.place('archer', 3, 11)); hurt.hp = 100; spawn(g, 'ker', [6, 0]); run(g, 8, () => types(g, 'preys').length > 0); assert.deepEqual([types(g, 'preys')[0].r, types(g, 'preys')[0].c], [3, 11]); run(g, 0.1); assert.equal(whole.hp, whole.max); assert.ok(hurt.hp < 100);
});
test('repairing the tower sends her away, and with none wounded she goes for Olympus', () => {
  const g = wave(make({ coins: 999 })), s = idle(g.place('archer', 6, 5)); s.hp = 100; spawn(g, 'ker', [6, 3]); run(g, 3); assert.ok(types(g, 'preys').length); s.hp = s.max; const n = types(g, 'preys').length; run(g, 12, () => types(g, 'olympusHit').length > 0); assert.equal(types(g, 'preys').length, n); assert.ok(types(g, 'olympusHit').length);
});
test('walls, rubble and towers under construction do not call her', () => { const g = wave(make()); g.place('wall', 6, 3).hp = 10; const r = g.place('archer', 6, 4); r.rubble = true; r.hp = 0; const b = idle(g.place('archer', 6, 5)); b.building = 1e6; b.hp = 20; spawn(g, 'ker', [6, 0]); run(g, 12); assert.equal(types(g, 'preys').length, 0); });
test('a Ker crosses rocks, is a flyer for Ares, and survives being pushed back', () => {
  const g = wave(make()), a = g.place('ares', 5, 10), k = spawn(g, 'ker', [6, 6]); run(g, 3); assert.ok(k.x > 10); assert.equal(k.hp, k.max); pushBack(g, k, 2); run(g, 6); assert.ok(types(g, 'olympusHit').length); assert.ok(a);
});

// ---------------------------------------------------------------- hiding
test('towers see an Empousa only from about 2 squares away', () => {
  const g = wave(make()), e = still(g, 'empousa', 9, 12), far = g.place('archer', 9, 9); run(g, 3); assert.equal(e.hp, e.max); g.structs.delete('9,9'); g.place('archer', 7, 11); run(g, 1.5); assert.ok(e.hp < e.max); assert.ok(far); // 7,11 is 2.24 squares away
});
test('lightning, splash and beams from too far away do not reach a hidden enemy either', () => {
  for (const kind of ['zeus', 'poseidon', 'apollo']) { const g = wave(make()), bait = still(g, 'heavy', 9, 12), e = still(g, 'empousa', 9, 13); g.place(kind, 9, 9); run(g, 5); assert.ok(bait.hp < bait.max, kind); assert.equal(e.hp, e.max, kind); assert.equal(e.slowT > 0, false, kind); }
});

// ---------------------------------------------------------------- Hyperion
test('the sky turns on a clock: 12 seconds of Sun, 8 of Moon, 6 of Dawn, with 3 seconds of warning each time', () => {
  const g = wave(make()), at = {}, told = {}; spawn(g, 'hyperion'); run(g, 40, () => { const t = g.tick / 30; for (const e of seen(g).splice(0)) { if (e.type === 'sky') (at[e.sky] ??= []).push(Math.round(t)); if (e.type === 'skyWarning') (told[e.sky] ??= []).push(Math.round(t)); } return false; });
  assert.deepEqual(at, { sun: [0, 26], moon: [12, 38], dawn: [20] }); assert.deepEqual(told, { moon: [9, 35], dawn: [17], sun: [23] });
});
test('in the Sun everything inside his ring burns once a second, walls too, and nothing outside', () => {
  const g = wave(make()), e = spawn(g, 'hyperion', [6, 2]), put = (k, r, c) => idle(g.place(k, r, c, 1)), a = put('ares', 5, 3), w = put('wall', 7, 2), far = put('ares', 2, 3); run(g, 1.1); assert.equal(round1(a.max - a.hp), 24); assert.equal(round1(w.max - w.hp), 24); assert.equal(far.hp, far.max); assert.equal(ringOf(e), 2.3); assert.equal(types(g, 'scorch').length, 2);
});
test('Athena softens the burn', () => { const g = wave(make()); spawn(g, 'hyperion', [6, 2]); idle(g.place('athena', 4, 3)); const a = idle(g.place('ares', 5, 3)); run(g, 1.05); assert.ok(a.max - a.hp < 19 && a.max - a.hp > 15, String(a.max - a.hp)); });
test('in the Moon nothing burns, and only towers inside the ring can hit him', () => {
  const g = wave(make()), e = spawn(g, 'hyperion', [6, 0]); until(g, 'moon'); const hp = e.hp, r = Math.round(e.z), c = Math.round(e.x), far = g.place('artemis', r - 4, c + 3), had = far.hp; run(g, 3); assert.equal(e.hp, hp); assert.equal(far.hp, had); assert.equal(veilOf(e), 2.3); g.place('archer', Math.round(e.z) - 2, Math.round(e.x)); run(g, 1.2); assert.ok(e.hp < hp); assert.equal(types(g, 'scorch').length, 0);
});
test('fire that already burns keeps hurting him in the Moon', () => { const g = wave(make()), e = spawn(g, 'hyperion'); until(g, 'moon'); e.burn = 18; e.burnT = 3; const hp = e.hp; run(g, 1); assert.equal(Math.round(hp - e.hp), 18); });
test('at Dawn he stands still and heals 140 a second, but never above full health', () => {
  const g = wave(make()), e = spawn(g, 'hyperion'); hurtEnemy(g, e, 2000); until(g, 'dawn'); const x = e.x, hp = e.hp; run(g, 1); assert.equal(e.x, x); assert.equal(Math.round(e.hp - hp), 140); e.hp = e.max - 50; until(g, 'sun'); assert.equal(e.hp, e.max); run(g, 1); assert.notEqual(e.x, x);
});
test('700 damage breaks the Dawn: he stops healing, stands dazed for 4 seconds and takes 50% more damage', () => {
  const g = wave(make()), e = spawn(g, 'hyperion'); hurtEnemy(g, e, 2000); until(g, 'dawn'); hurtEnemy(g, e, 650); run(g, 0.5); assert.equal(e.sky, 'dawn'); hurtEnemy(g, e, 60); run(g, 0.05); assert.equal(e.sky, 'dazed'); const hp = e.hp, x = e.x; assert.equal(round1(hurtEnemy(g, e, 100)), 150); run(g, 3.8); assert.equal(e.sky, 'dazed'); assert.equal(e.x, x); assert.equal(e.hp, hp - 150); run(g, 0.3); assert.equal(e.sky, 'sun');
});
test('at 60% five Keres come once, from both gates, worth no coins', () => {
  const g = wave(make()), e = spawn(g, 'hyperion'); hurtEnemy(g, e, 2900); run(g, 0.05); const k = g.enemies.filter((x) => x.type === 'ker'); assert.equal(k.length, 5); assert.equal(e.phase, 2); assert.deepEqual([...new Set(k.map((x) => (x.z < 1 ? 'north' : 'west')))].sort(), ['north', 'west']); const had = g.coins; hurtEnemy(g, k[0], 999); assert.equal(g.coins, had); run(g, 1); assert.equal(g.enemies.filter((x) => x.type === 'ker').length, 4);
});
test('below 25% it is the last light: no hiding, no healing, a wider ring, and 20% more damage', () => {
  const g = wave(make()), e = spawn(g, 'hyperion'); until(g, 'moon'); hurtEnemy(g, e, 5400); run(g, 0.05); assert.equal(e.sky, 'last'); assert.equal(ringOf(e), 3); assert.equal(veilOf(e), 0); assert.equal(round1(hurtEnemy(g, e, 100)), 120); const hp = e.hp; for (const k of g.enemies) if (k.type === 'ker') k.dead = true; run(g, 20); assert.equal(e.hp, hp); assert.equal(e.sky, 'last'); assert.equal(round1(speedOf(e)), 0.6);
});
test('the rose mark is where he really stands at Dawn', () => {
  const g = wave(make()); g.phase = 'break'; g.wave = 2; assert.equal(dawnSpot(g), null); g.wave = 3; const plan = dawnSpot(g); g.phase = 'wave'; assert.equal(dawnSpot(g), null, 'not while other waves run'); g.wave = 4; spawn(g, 'hyperion'); run(g, 5); const later = dawnSpot(g); until(g, 'dawn'); for (const s of [plan, later]) assert.ok(Math.hypot(s.x - g.boss.x, s.z - g.boss.z) < 0.15, JSON.stringify([s, g.boss.x, g.boss.z])); assert.equal(dawnSpot(g), null);
});
test('walls move the mark, a slow brings it closer, and it never lies inside Olympus', () => {
  const g = make({ coins: 9999 }); g.phase = 'break'; g.wave = 4; const a = dawnSpot(g); for (let r = 3; r < 13; r++) if (g.grid.free(r, 7)) assert.ok(build(g, 'wall', r, 7).ok); const b = dawnSpot(g); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 1, JSON.stringify([a, b]));
  wave(g, 4); const e = spawn(g, 'hyperion'); run(g, 1); const far = dawnSpot(g); e.slow = 0.2; e.slowT = 9; assert.notDeepEqual(dawnSpot(g), far); e.slowT = 0; Object.assign(e, { x: 15, z: 6, r: 6, c: 15, to: null }); assert.ok(dawnSpot(g).x <= 16.01);
});
test('the level is won when Hyperion and the rest are dead, and the same seed plays the same', () => {
  const g = wave(make(), 4), e = spawn(g, 'hyperion'); run(g, 1); hurtEnemy(g, e, 99999); run(g, 0.1); assert.equal(g.phase, 'won'); assert.ok(Number.isFinite(g.coins));
  const once = () => { const x = make({ seed: 7, coins: 900 }); for (const c of [11, 12, 13, 14]) build(x, 'archer', 9, c); x.wave = 4; x.phase = 'break'; x.command({ type: 'startWave' }); run(x, 45); return JSON.stringify(x.snapshot()); }; assert.equal(once(), once());
});
