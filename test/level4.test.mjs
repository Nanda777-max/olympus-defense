// Level 4: Karkinos, Kampê, and Cronus who swallows towers and gives them back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, DT } from '../src/sim/game.js';
import { spawn, pushBack } from '../src/sim/enemies.js';
import { hurtEnemy, hurtStruct, synergiesOf } from '../src/sim/combat.js';
import { LEVELS } from '../src/data/levels.js';
import { LEVEL2 } from '../src/data/level2.js';
import { LEVEL4 } from '../src/data/level4.js';
import { ENEMIES } from '../src/data/enemies.js';
import { rng } from '../src/sim/rng.js';
import { load, store, fresh, bankWin, keepLayout, entry, startOf } from '../src/save.js';
import { run, seen, round1, build, FRAGS } from './helpers.mjs';
const K = ENEMIES.cronus, make = (opts = {}) => { const { coins, ...rest } = opts, g = new Game({ level: LEVEL4, fragments: { ...FRAGS }, ...rest }); if (coins !== undefined) g.coins = coins; return g; };
const wave = (g, n = 5) => { g.phase = 'wave'; g.wave = n; g.queue = []; return g; };
const types = (g, t) => seen(g).filter((e) => e.type === t), last = (g, t) => types(g, t).at(-1);
const idle = (s) => { s.cd = 1e9; return s; }, put = (g, k, r, c, level = 1, spent) => idle(g.place(k, r, c, level, spent)), on = (g, s) => g.structs.get(`${s.r},${s.c}`) === s;
// Cronus in the open at (6, 3), with spare archers far away so that he may always take one
const fight = (opts) => { const g = wave(make(opts)); put(g, 'archer', 0, 0); put(g, 'archer', 0, 1); return [g, spawn(g, 'cronus', [6, 3])]; };
const swallow = (g, n = 1, max = 60) => assert.ok(run(g, max, () => types(g, 'swallow').length >= n), `swallowed ${types(g, 'swallow').length} of ${n}`);
const hold = (e) => { e.slamT = 1e9; return e; }; // no more swallowing in this test

test('the numbers in the design', () => {
  assert.deepEqual(['karkinos', 'kampe', 'cronus'].map((k) => [ENEMIES[k].hp, ENEMIES[k].speed, ENEMIES[k].dmg, ENEMIES[k].cd, ENEMIES[k].coins, ENEMIES[k].path]), [[110, 1, 10, 1.2, 10, 'open'], [1300, 0.8, 40, 1.4, 60, 'open'], [10000, 0.65, 70, 1.6, 0, 'open']]);
  assert.deepEqual([K.hp, K.reach, K.first, K.slamEvery, K.lastEvery, K.slamWarn, K.bites, K.hold, K.gives, K.phase2, K.phase3, K.weak, K.drug, K.choke, K.keeps, K.numb, K.sickle, K.sickleWarn, K.leaves], [10000, 3, 5, 5, 4, 3, [1, 2, 2], [2, 3, 3], [2000, 2000, 1200], 0.6, 0.25, 1.2, 1, 1, 20, 3, 60, 1.5, 2]);
  assert.equal(LEVEL4.coins, 300); assert.equal(LEVEL4.stones, 1); assert.equal(LEVEL4.waves.length, 6);
});
test('the field is the field of level 2, and the south gate opens for wave 2', () => { assert.deepEqual(LEVEL4.map, LEVEL2.map); const g = make(); assert.deepEqual(g.route().routes.map((w) => w.route.length - 1), [17]); g.phase = 'break'; g.wave = 1; assert.deepEqual(g.route().routes.map((w) => w.route.length - 1), [17, 13]); });
test('Cronus comes in the last wave only, from the south, and the Keres are back', () => {
  const where = LEVEL4.waves.flatMap((w, i) => w.filter((q) => q.type === 'cronus').map((q) => [i, q.gate])); assert.deepEqual(where, [[5, 2]]); assert.ok(LEVEL4.waves[4].some((q) => q.type === 'ker') && LEVEL4.waves[5].some((q) => q.type === 'ker'));
});

// ---------------------------------------------------------------- Karkinos
test('a crab stops, holds the first attacking tower within 1.5 squares and hurts it by 8 a second', () => {
  const g = wave(make()), e = spawn(g, 'karkinos', [6, 2]), s = put(g, 'zeus', 5, 6), w = put(g, 'wall', 7, 5), h = put(g, 'hestia', 5, 2); s.cd = 0; run(g, 6, () => types(g, 'gripped').length > 0); assert.deepEqual([last(g, 'gripped').r, last(g, 'gripped').c], [5, 6]);
  const x = e.x, shots = types(g, 'shot').length; run(g, 3.05); assert.equal(e.x, x); assert.equal(types(g, 'shot').length, shots, 'a held tower cannot shoot'); assert.equal(round1(s.max - s.hp), 24); assert.equal(w.hp, w.max); assert.equal(h.hp, h.max);
});
test('when the crab dies the tower shoots again at once, and the crab lets go when its tower falls', () => {
  const g = wave(make()), e = spawn(g, 'karkinos', [6, 5]), s = put(g, 'archer', 5, 6); spawn(g, 'heavy', [6, 7]).stun = 1e6; run(g, 2); assert.ok(s.held); assert.equal(types(g, 'shot').length, 0); s.cd = 0; hurtEnemy(g, e, 9999); run(g, 0.1); assert.ok(!s.held); assert.equal(types(g, 'shot').length, 1);
  const g2 = wave(make()), e2 = spawn(g2, 'karkinos', [6, 5]), t = put(g2, 'archer', 5, 6); run(g2, 2); const x = e2.x; hurtStruct(g2, t, 9999); assert.ok(t.rubble); run(g2, 1); assert.ok(e2.x > x, 'it walks on'); assert.equal(e2.grip, null);
});
test('one crab holds one tower and a tower is held by one crab', () => {
  const g = wave(make()), a = put(g, 'archer', 5, 6), b = put(g, 'archer', 7, 6); for (let i = 0; i < 3; i++) spawn(g, 'karkinos', [6, 5]); run(g, 2); assert.ok(a.held && b.held); assert.notEqual(a.held, b.held); assert.equal(g.enemies.filter((e) => e.grip).length, 2); assert.ok(g.enemies.some((e) => e.x > 6.5), 'the third walks on');
});
test('a wave of Poseidon tears a crab off its tower', () => { const g = wave(make()), e = spawn(g, 'karkinos', [6, 2]), s = put(g, 'archer', 5, 7); run(g, 6, () => s.held > 0); pushBack(g, e, 2); run(g, 0.1); assert.ok(!s.held); });

// ---------------------------------------------------------------- Kampê
test('Kampê says so a second before she lets out 4 harpies at 66% and 2 heavies at 33%, worth no coins', () => {
  const g = wave(make(), 3), e = spawn(g, 'kampe', [6, 2]), count = (t) => g.enemies.filter((x) => x.type === t).length; hurtEnemy(g, e, e.max * 0.35); run(g, 0.9); assert.equal(types(g, 'opens').length, 1); assert.equal(count('harpy'), 0); run(g, 0.2); assert.equal(count('harpy'), 4);
  hurtEnemy(g, e, e.max * 0.35); run(g, 0.9); assert.equal(count('heavy'), 0); run(g, 0.2); assert.equal(count('heavy'), 2); assert.equal(types(g, 'opens').length, 2); const had = g.coins; hurtEnemy(g, g.enemies.find((x) => x.type === 'heavy'), 9999); assert.equal(g.coins, had); run(g, 3); assert.equal(types(g, 'opens').length, 2);
});
test('one hit past both marks still opens both doors, one after the other', () => { const g = wave(make(), 3), e = spawn(g, 'kampe', [6, 2]); hurtEnemy(g, e, e.max * 0.8); run(g, 2.1); assert.equal(g.enemies.length, 7); });
test('when Kampê falls everything that stands is repaired, and rubble is not rebuilt', () => {
  const g = wave(make(), 3), e = spawn(g, 'kampe', [6, 2]), a = put(g, 'archer', 3, 11), w = put(g, 'wall', 3, 12), r = put(g, 'archer', 3, 13); a.hp = 20; w.hp = 20; hurtStruct(g, r, 9999); hurtEnemy(g, e, 99999); assert.deepEqual([a.hp, w.hp, r.hp, r.rubble], [a.max, w.max, 0, true]); assert.ok(g.events.some((x) => x.type === 'cyclopes'));
});

// ---------------------------------------------------------------- Cronus chooses
test('he takes the attacking tower with the most coins in it within 3 squares, 5 seconds after he arrives', () => {
  const [g, e] = fight(); g.stones = 0; const poor = put(g, 'archer', 5, 7), rich = put(g, 'archer', 5, 8, 3, 145), wall = put(g, 'wall', 7, 7, 3, 999), hestia = put(g, 'hestia', 7, 8, 4, 999), far = put(g, 'zeus', 1, 7, 4, 900); run(g, 4.9); assert.equal(types(g, 'wants').length, 0); run(g, 0.2); assert.deepEqual(last(g, 'wants').marks.map((m) => [m.r, m.c]), [[5, 8]]);
  run(g, 2.8); assert.ok(on(g, rich)); run(g, 0.3); assert.ok(!on(g, rich)); assert.deepEqual(g.belly, [rich]); for (const s of [poor, wall, hestia, far]) assert.ok(on(g, s)); assert.ok(e.hp > 0);
});
test('of two equal towers he takes the nearer one', () => { const [g] = fight(); const a = put(g, 'archer', 7, 8), b = put(g, 'archer', 5, 7); swallow(g); assert.deepEqual(g.belly, [b]); assert.ok(on(g, a)); });
test('rubble and a tower being built are never chosen', () => { const [g] = fight(); const r = put(g, 'zeus', 5, 7), b = put(g, 'zeus', 7, 7); hurtStruct(g, r, 9999); b.building = 1e6; run(g, 12); assert.equal(types(g, 'wants').length, 0); });
test('he walks on while he warns for 3 seconds, and his choice does not change', () => {
  const [g, e] = fight(); g.stones = 0; const a = put(g, 'archer', 5, 7); run(g, 5.1); assert.equal(types(g, 'wants').length, 1); const x = e.x, rich = put(g, 'zeus', 7, 7, 4, 900); run(g, 2.5); assert.ok(e.x > x + 1.5); swallow(g); assert.deepEqual(g.belly, [a]); assert.ok(on(g, rich)); assert.ok(g.enemies.includes(e));
});
test('with nobody in reach he looks again every half second', () => { const [g] = fight(); run(g, 7); const s = put(g, 'archer', 5, 9); run(g, 0.6); assert.equal(types(g, 'wants').length, 1); assert.ok(s); });
test('with two attacking towers he takes none and uses his sickle: 60 damage after 1.5 seconds, no stun', () => {
  const g = wave(make()); spawn(g, 'cronus', [6, 3]); const a = put(g, 'ares', 5, 7), b = put(g, 'ares', 1, 1); put(g, 'hestia', 1, 2); run(g, 5.1); assert.equal(types(g, 'wants').length, 0); assert.equal(types(g, 'sickleWarning').length, 1); run(g, 1.3); assert.equal(a.hp, a.max); run(g, 0.3); assert.equal(a.max - a.hp, 60); assert.equal(a.stun, 0); assert.equal(g.belly.length, 0); assert.equal(b.hp, b.max);
});
test('with three he takes one at most, also in the last phase', () => {
  const g = wave(make()), e = spawn(g, 'cronus', [6, 3]); e.hp = e.max * 0.2; e.drugged = true; for (const c of [6, 7, 8]) put(g, 'zeus', 5, c, 4, 900); run(g, 5.2); assert.equal(last(g, 'wants').marks.length, 1); run(g, 3.1); e.slamT = 0; e.x = e.c = 7; e.to = null; run(g, 2); assert.equal(types(g, 'swallow').length, 1); assert.equal(g.structs.size, 2); assert.ok(types(g, 'sickleWarning').length);
});
test('a tower that falls during the warning is not swallowed', () => { const [g] = fight(); g.stones = 0; const a = put(g, 'archer', 5, 7); run(g, 6); hurtStruct(g, a, 9999); run(g, 3); assert.equal(types(g, 'swallow').length, 0); assert.ok(a.rubble); });
test('he lets go of a tower he wanted when too few would be left', () => { const g = wave(make()); spawn(g, 'cronus', [6, 3]); put(g, 'zeus', 5, 7); const b = put(g, 'archer', 1, 1); put(g, 'archer', 1, 2); run(g, 6); assert.equal(types(g, 'wants').length, 1); hurtStruct(g, b, 9999); run(g, 3); assert.equal(g.belly.length, 0); });

// ---------------------------------------------------------------- the belly
test('2000 damage brings back the last one first, as it was but with half its health, and it shoots after 3 seconds', () => {
  const [g, e] = fight(); g.stones = 0; const a = put(g, 'zeus', 5, 7, 3, 464), b = put(g, 'archer', 5, 10, 2, 85), was = { ...b }; swallow(g); e.slamT = 0; swallow(g, 2); hold(e); assert.deepEqual(g.belly, [a, b]); hurtEnemy(g, e, 1990); run(g, 0.1); assert.equal(g.belly.length, 2); hurtEnemy(g, e, 20); run(g, 0.05); assert.deepEqual(g.belly, [a]); assert.ok(on(g, b));
  assert.deepEqual([b.kind, b.level, b.spent, b.hp, b.max, b.id], [was.kind, 2, 85, was.max / 2, was.max, was.id]); b.cd = 0; spawn(g, 'heavy', [5, 11]).stun = 1e6; seen(g).length = 0; run(g, 2.8); assert.equal(types(g, 'shot').filter((x) => x.r === b.r && x.c === b.c).length, 0); run(g, 0.4); assert.ok(types(g, 'shot').some((x) => x.r === b.r && x.c === b.c));
  hurtEnemy(g, e, 1980); run(g, 0.1); assert.ok(on(g, a)); assert.equal(g.belly.length, 0);
});
test('he holds two at most in the first phase, three later', () => {
  const [g, e] = fight(); g.stones = 0; for (let c = 5; c < 16; c++) put(g, 'archer', 5, c); const often = (secs) => run(g, secs, () => { if (!e.marks) e.slamT = Math.min(e.slamT, 0.1); return false; }); often(14); assert.equal(g.belly.length, 2); e.hp = e.was = e.max * 0.5; e.drugged = true; often(4); assert.equal(g.belly.length, 3); often(5); assert.equal(types(g, 'swallow').length, 3);
});
test('at 60% the drug empties the belly, cancels a warning and stops him for a second, once', () => {
  const [g, e] = fight(); g.stones = 0; const a = put(g, 'zeus', 5, 7), b = put(g, 'archer', 5, 9), c = put(g, 'archer', 7, 10); swallow(g); e.slamT = 0; run(g, 1); assert.ok(e.marks); hurtEnemy(g, e, e.max * 0.41); run(g, 0.05); assert.equal(g.belly.length, 0); assert.ok([a, b, c].every((s) => on(g, s))); assert.equal(a.hp, a.max / 2); assert.equal(e.marks, null); assert.equal(types(g, 'drug').length, 1);
  const x = e.x; run(g, 0.8); assert.equal(e.x, x); run(g, 0.5); assert.ok(e.x > x); hurtEnemy(g, e, 100); run(g, 3); assert.equal(types(g, 'drug').length, 1);
});
test('one hit from 61% to 20% still triggers the drug', () => { const [g, e] = fight(); g.stones = 0; const a = put(g, 'zeus', 5, 7); swallow(g); e.hp = e.max * 0.61; run(g, 0.05); const b = g.belly.length; assert.ok(b <= 1); hurtEnemy(g, e, e.max * 0.41); run(g, 0.05); assert.equal(types(g, 'drug').length, 1); assert.equal(e.phase, 3); assert.equal(g.belly.length, 0); assert.ok(on(g, a)); });
test('below 25% he takes two at once, 1200 damage brings one back, and he takes 20% more', () => {
  const [g, e] = fight(); g.stones = 0; e.hp = e.max * 0.2; e.drugged = true; const a = put(g, 'zeus', 5, 7), b = put(g, 'ares', 7, 7); put(g, 'archer', 5, 8); run(g, 0.1); assert.equal(round1(hurtEnemy(g, e, 100)), 120); swallow(g, 2, 9); hold(e); assert.deepEqual(new Set(g.belly), new Set([a, b])); assert.equal(types(g, 'wants').length, 1); hurtEnemy(g, e, 990); run(g, 0.05); assert.equal(g.belly.length, 2); hurtEnemy(g, e, 20); run(g, 0.05); assert.equal(g.belly.length, 1);
});
test('a tower comes back by itself after 20 seconds', () => { const [g, e] = fight(); g.stones = 0; const a = put(g, 'archer', 5, 7); swallow(g); hold(e); run(g, 19.8); assert.equal(g.belly.length, 1); run(g, 0.4); assert.ok(on(g, a)); assert.equal(a.hp, a.max / 2); });
test('his death brings everything back with full health', () => { const [g, e] = fight(); g.stones = 0; const a = put(g, 'zeus', 5, 7), b = put(g, 'archer', 5, 10); swallow(g); e.slamT = 0; swallow(g, 2); b.hp = 10; hurtEnemy(g, e, 1e6); run(g, 0.05); assert.ok(on(g, a) && on(g, b)); assert.deepEqual([a.hp, b.hp], [a.max, b.max]); assert.equal(g.phase, 'won'); });
test('what was not yet repaired is paid back, and is not earned again', () => {
  const [g] = fight({ coins: 500 }); g.stones = 0; const a = put(g, 'zeus', 5, 7); a.hp = 20; run(g, 7.9); assert.ok(g.command({ type: 'repair', r: 5, c: 7 }).ok); assert.equal(g.coins, 500 - 72); const earned = g.earned; swallow(g); assert.ok(g.coins > 500 - 5 && g.coins <= 500, String(g.coins)); assert.equal(g.earned, earned); assert.equal(a.mend, 0);
});
test('nobody builds on the square of a swallowed tower, and the way through it opens', () => {
  const [g, e] = fight({ coins: 999 }); g.stones = 0; const a = put(g, 'archer', 6, 9); const before = g.version; swallow(g); hold(e); g.field('open'); assert.notEqual(g.version, before); assert.match(build(g, 'archer', 6, 9).reason, /Cronus/); assert.match(g.can({ type: 'upgrade', r: 6, c: 9 }).reason, /Cronus/); assert.ok(a);
});
test('a tower waits until the enemy on its square has left', () => {
  const [g, e] = fight(); g.stones = 0; const a = put(g, 'archer', 5, 7); swallow(g); hold(e); const x = spawn(g, 'infantry', [5, 7]); x.stun = 1e6; hurtEnemy(g, e, 2000); run(g, 1); assert.ok(!on(g, a)); assert.deepEqual(g.landing, [a]); assert.equal(g.exportBase().structs.length, 3); assert.match(build(g, 'archer', 5, 7).reason, /Cronus|coins|way/); x.dead = true; run(g, 0.1); assert.ok(on(g, a)); assert.equal(g.landing.length, 0);
});
test('a flyer above the square does not keep the tower away', () => { const [g, e] = fight(); g.stones = 0; const a = put(g, 'archer', 5, 7); swallow(g); hold(e); spawn(g, 'harpy', [5, 7]).stun = 1e6; hurtEnemy(g, e, 2000); run(g, 0.1); assert.ok(on(g, a)); });
test('Athena does not stop him, synergies rest while a partner is away, and the shades of Hades stay', () => {
  const [g, e] = fight(); g.stones = 0; const a = put(g, 'athena', 5, 8, 1, 10), z = put(g, 'hades', 5, 7), p = put(g, 'ares', 6, 9, 1, 10); g.shades.push({ id: 999, by: z.id, x: 0, z: 0, t: 30, cd: 0, dmg: 1, type: 'infantry' }); swallow(g); hold(e); assert.deepEqual(g.belly, [z]); run(g, 1); assert.equal(g.shades.length, 1);
  assert.ok(synergiesOf(g, p).some((y) => y.id === 'council' && y.on)); e.slamT = 0; swallow(g, 2); assert.ok([a, p].some((s) => g.belly.includes(s))); assert.ok(!synergiesOf(g, on(g, a) ? a : p).some((y) => y.on));
});
test('a crab lets go when Cronus swallows its tower', () => { const [g] = fight(); g.stones = 0; const a = put(g, 'zeus', 5, 7), k = spawn(g, 'karkinos', [6, 6]); run(g, 1.5); assert.equal(k.grip?.id, a.id); swallow(g); run(g, 0.1); assert.equal(k.grip, null); assert.ok(!a.held); });

// ---------------------------------------------------------------- the stone
test('the stone works once, only during a warning: the tower stays and he chokes for a second', () => {
  const [g, e] = fight(); const a = put(g, 'zeus', 5, 7); put(g, 'archer', 5, 11); assert.match(g.can({ type: 'stone' }).reason, /Cronus/); run(g, 6); assert.ok(g.command({ type: 'stone' }).ok); assert.equal(g.log.at(-1).cmd.type, 'stone'); assert.equal(g.stones, 0); assert.equal(e.marks, null); const x = e.x; run(g, 0.8); assert.equal(e.x, x); run(g, 0.4); assert.ok(e.x > x); assert.ok(on(g, a));
  run(g, 20, () => e.marks); assert.ok(e.marks); assert.match(g.command({ type: 'stone' }).reason, /no stone/i);
});
test('in the last phase the stone saves both towers', () => { const [g, e] = fight(); e.hp = e.max * 0.2; e.drugged = true; const a = put(g, 'zeus', 5, 7), b = put(g, 'ares', 7, 7); run(g, 6); assert.equal(e.marks.length, 2); assert.ok(g.command({ type: 'stone' }).ok); run(g, 4); assert.ok(on(g, a) && on(g, b)); assert.equal(g.belly.length, 0); });
test('the stone is no answer to the sickle, and no other level has one', () => { const g = wave(make()); spawn(g, 'cronus', [6, 3]); put(g, 'ares', 5, 7); run(g, 5.5); assert.equal(types(g, 'sickleWarning').length, 1); assert.equal(g.can({ type: 'stone' }).ok, false); for (const l of LEVELS) if (l !== LEVEL4) assert.equal(new Game({ level: l }).stones, 0); });

// ---------------------------------------------------------------- the saved base
const own = () => { const s = fresh(); s.cleared = [1, 2, 3]; s.titans = ['atlas', 'iapetus', 'hyperion']; s.wins = 3; s.collection.cards = { archer: 1, zeus: 1, ares: 2 }; s.base = { olympus: 1, grew: [1, 2, 3], structs: [['zeus', 5, 7, 2, 272], ['archer', 0, 0, 1, 50], ['archer', 0, 1, 1, 50], ['wall', 3, 3, 1, 3]].map(([kind, r, c, level, spent]) => ({ kind, r, c, level, spent })) }; return s; };
const disk = (text) => ({ getItem: () => text, setItem(k, v) { this.last = v; } }), reload = (s) => { const d = disk(null); store(d, s); return load(disk(d.last)); };
test('level 4 opens after the first win over Hyperion, and an old save keeps everything', () => {
  const s = own(), l = reload(s); assert.deepEqual(l, s); assert.equal(entry(l, LEVEL4).open, true); assert.equal(entry({ ...s, cleared: [1, 2] }, LEVEL4).open, false); assert.match(entry({ ...s, cleared: [1, 2] }, LEVEL4).why, /level 3/);
});
test('a tower that was in the belly when he died is in the saved base, and the win pays his chest', () => {
  const s = own(), g = new Game({ level: LEVEL4, ...startOf(s, LEVEL4, true) }); wave(g); g.stones = 0; for (const x of g.structs.values()) idle(x); const e = spawn(g, 'cronus', [6, 3]); swallow(g); assert.equal(g.belly[0].kind, 'zeus'); assert.equal(g.exportBase().structs.length, 4, 'it counts even inside'); hurtEnemy(g, e, 1e6); run(g, 0.1); assert.equal(g.phase, 'won');
  const pay = bankWin(s, g, true); assert.deepEqual([pay.kept, pay.boxes, pay.chest], [true, 1, 'cronus']); assert.deepEqual(s.base.structs.map((x) => [x.kind, x.r, x.c, x.level, x.spent]).sort(), own().base.structs.map((x) => [x.kind, x.r, x.c, x.level, x.spent]).sort()); assert.deepEqual(s.base.grew, [1, 2, 3, 4]); assert.deepEqual(reload(s), s);
});
test('after a replay the layout keeps a tower that was inside', () => { const s = own(); s.cleared.push(4); s.base.grew.push(4); const g = new Game({ level: LEVEL4, ...startOf(s, LEVEL4, true) }); g.command({ type: 'move', r: 5, c: 7, tr: 5, tc: 8 }); wave(g); g.stones = 0; for (const x of g.structs.values()) idle(x); const e = spawn(g, 'cronus', [6, 3]); swallow(g); hurtEnemy(g, e, 1e6); run(g, 0.1); bankWin(s, g, true); keepLayout(s, g); assert.ok(s.base.structs.some((x) => x.kind === 'zeus' && x.r === 5 && x.c === 8)); assert.equal(s.base.structs.length, 4); });
test('losing with a tower in the belly leaves the saved base as it was when the level began', () => {
  const s = own(), before = JSON.stringify(s), g = new Game({ level: LEVEL4, ...startOf(s, LEVEL4, true) }); wave(g); g.stones = 0; for (const x of g.structs.values()) idle(x); spawn(g, 'cronus', [6, 3]); swallow(g); g.olympus.hp = 1; run(g, 60, () => g.phase === 'lost'); assert.equal(g.phase, 'lost'); assert.equal(JSON.stringify(s), before); assert.equal(new Game({ level: LEVEL4, ...startOf(s, LEVEL4, true) }).structs.size, 4);
});

// ---------------------------------------------------------------- ways
test('nobody is ever stuck when towers leave and return, in 500 random mazes, closed ones too', () => {
  let closed = 0, out = 0, slow = 0;
  for (let n = 0; n < 500; n++) {
    const rand = rng(3000 + n), g = wave(make({ seed: n + 1 })), cols = [[9, 12], [12], [5, 9, 12], [14], [7, 11, 15], []][n % 6], shut = n % 5 === 0; g.stones = 0; g.olympus.hp = g.olympus.max = 1e9; let gap = rand() < 0.5 ? 0 : 12;
    for (const c of cols) { for (let r = 0; r < 13; r++) if (g.grid.free(r, c) && (r !== gap || shut)) put(g, rand() < 0.35 ? 'archer' : 'wall', r, c); gap = 12 - gap; } for (let i = 0; i < 14; i++) { const r = Math.floor(rand() * 13), c = Math.floor(rand() * 17); if (g.grid.free(r, c) && !g.structs.has(`${r},${c}`)) put(g, 'archer', r, c); } // some barriers are made of towers, which are what he takes
    if (g.route().closed) closed++; const e = spawn(g, 'cronus', g.grid.gates[1]); e.max = e.hp = 1e6; if (n % 3 === 1) e.hp = 0.5e6; if (n % 3 === 2) e.hp = 0.2e6; for (let i = 0; i < 4; i++) { spawn(g, 'infantry', g.grid.gates[i % 2]); spawn(g, 'fast', g.grid.gates[i % 2]); }
    const there = new Set(), at = (x) => g.grid.olympus.some(([r, c]) => Math.hypot(r - x.z, c - x.x) < 1.05); let t = 0; for (; t < 240 / DT && there.size < 9; t++) { if (t % 30 === 0) hurtEnemy(g, e, 120 + 200 * rand()); g.step(); for (const x of g.events.splice(0)) if (x.type === 'swallow') out++; for (const x of g.enemies) if (at(x)) there.add(x.id); } // about what a good base does to him
    assert.equal(there.size, 9, `maze ${n}: ${g.enemies.filter((x) => !there.has(x.id)).map((x) => `${x.type} ${x.r},${x.c} ${x.left}`)}`); if (t > 90 / DT) slow++; for (const s of [...g.belly, ...g.landing]) assert.ok(!g.structs.has(`${s.r},${s.c}`));
  }
  assert.ok(closed > 100 && out > 600, `${closed} closed, ${out} swallowed`); assert.ok(slow < 50, `${slow} slow`);
});
test('the same seed and commands play the whole fight the same way, and the snapshot holds the belly', () => {
  const once = () => { const g = make({ seed: 7, coins: 3000 }); for (const c of [11, 12, 13, 14, 15]) { build(g, 'archer', 9, c); build(g, 'tyche', 7, c); build(g, 'archer', 10, c - 4); } g.wave = 5; g.phase = 'break'; g.command({ type: 'startWave' }); run(g, 20); let used = false, full = false; run(g, 70, () => { if (!used && g.command({ type: 'stone' }).ok) used = true; if (g.belly.length) full ||= JSON.parse(JSON.stringify(g.snapshot())).belly.length > 0; return false; }); return [JSON.stringify(g.snapshot()), used, full]; };
  const a = once(); assert.deepEqual(a, once()); assert.ok(a[1], 'the stone was used'); assert.ok(a[2], 'something was swallowed');
});
