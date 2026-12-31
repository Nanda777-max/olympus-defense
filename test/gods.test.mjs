// The seven towers added with the collection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, build, run, seen } from './helpers.mjs';
import { spawn } from '../src/sim/enemies.js';
import { hurtEnemy, hurtStruct, rangeOf } from '../src/sim/combat.js';
import { TOWERS, KINDS } from '../src/data/towers.js';
const near = (a, b, d = 0.01) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b}`);
const put = (kind, r, c, level = 1, opts = {}) => { const g = make({ coins: 9999, ...opts }), s = g.place(kind, r, c, level); g.phase = 'wave'; g.queue = [{ t: 1e9, type: 'infantry' }]; return { g, s }; };
const foe = (g, type, r, c, hp = 1e6) => { const e = spawn(g, type, [r, c]); e.hp = e.max = hp; e.stun = 1e6; return e; }; // stands still

test('three towers in every tier', () => { for (const t of ['common', 'rare', 'epic', 'legendary']) assert.equal(KINDS.filter((k) => TOWERS[k].rarity === t).length, 3, t); });
test('Tyche lands triple hits about 15% of the time, 30% at level 3', () => {
  for (const [level, p] of [[1, 0.15], [3, 0.3]]) { const { g, s } = put('tyche', 5, 6, level), e = foe(g, 'infantry', 6, 6), base = TOWERS.tyche.dmg * [1, 0, 1.96][level - 1]; let big = 0; const n = 1200; for (let i = 0; i < n; i++) { const h = e.hp; s.cd = 0; g.step(); const d = h - e.hp; if (d > base * 2) big++; } near(big / n, p, 0.04); }
});
test('Hestia heals nearby structures, not far ones, and Olympus after a wave at level 3', () => {
  const { g } = put('hestia', 5, 6, 3), a = g.place('wall', 5, 8), b = g.place('wall', 5, 14); a.hp = b.hp = 20; run(g, 2); near(a.hp, 20 + 2 * TOWERS.hestia.healMax, 0.5); assert.equal(b.hp, 20);
  g.olympus.hp = 500; g.queue = []; g.step(); assert.equal(g.olympus.hp, 560); g.olympus.hp = g.olympus.max - 5; g.phase = 'wave'; g.step(); assert.equal(g.olympus.hp, g.olympus.max);
});
test('Hephaestus sets an enemy on fire; at level 3 it takes 20% more from everyone', () => {
  const T = TOWERS.hephaestus, { g, s } = put('hephaestus', 5, 6), e = foe(g, 'infantry', 6, 6); g.step(); near(e.max - e.hp, T.dmg); s.stun = 99; run(g, T.burnSecs + 1); near(e.max - e.hp, T.dmg + T.burn * T.burnSecs, T.burn / 15);
  const h = put('hephaestus', 5, 6, 3), f = foe(h.g, 'infantry', 6, 6); h.g.step(); h.s.stun = 99; const hp = f.hp; hurtEnemy(h.g, f, 100); near(hp - f.hp, 120);
});
test('Hephaestus looks for an enemy that is not burning yet', () => { const { g, s } = put('hephaestus', 5, 6), a = foe(g, 'infantry', 6, 7), b = foe(g, 'infantry', 6, 6); g.step(); s.cd = 0; g.step(); assert.ok(a.burnT > 0 && b.burnT > 0); });
test('fire can kill and pays the coins', () => { const { g } = put('hephaestus', 5, 6), e = foe(g, 'infantry', 6, 6, TOWERS.hephaestus.dmg + 5); const c = g.coins; run(g, 1); assert.ok(e.dead); assert.equal(g.coins, c + 5); });
test('Apollo hits everything in a line and nothing beside it; every third beam doubles at level 3', () => {
  const T = TOWERS.apollo, { g } = put('apollo', 6, 6), a = foe(g, 'infantry', 6, 8), b = foe(g, 'infantry', 6, 10), side = foe(g, 'infantry', 8, 8), back = foe(g, 'infantry', 6, 4); g.step(); near(a.max - a.hp, T.dmg); near(b.max - b.hp, T.dmg); assert.equal(side.hp, side.max); assert.equal(back.hp, back.max);
  const h = put('apollo', 6, 6, 3), e = foe(h.g, 'infantry', 6, 8), hits = []; for (let i = 0; i < 6; i++) { const hp = e.hp; h.s.cd = 0; h.g.step(); hits.push(Math.round((hp - e.hp) / (T.dmg * 1.96))); } assert.deepEqual(hits, [1, 1, 2, 1, 1, 2]);
});
test('Artemis reaches 6.5 squares, picks the fastest enemy, and marks at level 3', () => {
  const T = TOWERS.artemis, { g } = put('artemis', 6, 6), slow = foe(g, 'heavy', 6, 9), fast = foe(g, 'fast', 6, 1); g.step(); near(fast.max - fast.hp, T.dmg); assert.equal(slow.hp, slow.max);
  const h = put('artemis', 6, 6, 3), e = foe(h.g, 'infantry', 6, 9); h.g.step(); const hp = e.hp; hurtEnemy(h.g, e, 100); near(hp - e.hp, 125); h.s.stun = 99; run(h.g, T.markSecs + 0.1); const later = e.hp; hurtEnemy(h.g, e, 100); near(later - e.hp, 100);
});
test('Hermes earns 2 extra coins for a kill and hits two enemies at level 3', () => {
  const { g } = put('hermes', 5, 6), e = foe(g, 'infantry', 6, 6, 1), c = g.coins; g.step(); assert.ok(e.dead); assert.equal(g.coins, c + 5 + TOWERS.hermes.tip);
  const h = put('hermes', 5, 6, 3), a = foe(h.g, 'infantry', 6, 6), b = foe(h.g, 'infantry', 6, 7); h.g.step(); assert.ok(a.hp < a.max && b.hp < b.max);
});
test('Hades raises the fallen near him; they fight, then fade', () => {
  const T = TOWERS.hades, { g, s } = put('hades', 5, 6); s.stun = 0; s.cd = 99; const dead = foe(g, 'infantry', 6, 7, 1), far = foe(g, 'infantry', 6, 14, 1), e = foe(g, 'heavy', 6, 9); hurtEnemy(g, dead, 9); hurtEnemy(g, far, 9); assert.equal(g.shades.length, 1);
  run(g, 4); assert.ok(e.hp < e.max); run(g, T.shadeSecs); assert.equal(g.shades.length, 0); assert.ok(seen(g).some((x) => x.type === 'shade'));
});
test('Hades has a limit on shades, never raises a Titan, and does nothing as rubble', () => {
  const { g, s } = put('hades', 5, 6); s.cd = 99; for (let i = 0; i < 20; i++) hurtEnemy(g, foe(g, 'infantry', 6, 7, 1), 9); assert.equal(g.shades.length, TOWERS.hades.shades);
  g.shades = []; hurtEnemy(g, foe(g, 'atlas', 6, 7, 1), 9); assert.equal(g.shades.length, 0); hurtStruct(g, s, 9999); hurtEnemy(g, foe(g, 'infantry', 6, 7, 1), 9); assert.equal(g.shades.length, 0);
});
test('Moonlit Hunt: an enemy hit by both twins within 2 seconds takes 20% more', () => {
  const { g } = put('artemis', 6, 6), e = foe(g, 'infantry', 6, 9); g.place('apollo', 4, 9); g.step(); g.step(); const hp = e.hp; hurtEnemy(g, e, 100); near(hp - e.hp, 120); assert.ok(g.met.has('hunt')); for (const s of g.structs.values()) s.stun = 99; run(g, 2.2); const later = e.hp; hurtEnemy(g, e, 100); near(later - e.hp, 100);
});
test('level 4 reaches half a square further, and Legendaries grow again', () => {
  const { g, s } = put('archer', 6, 6, 4); near(rangeOf(g, s), TOWERS.archer.range + 0.5);
  const z = put('zeus', 5, 6, 4); for (let i = 0; i < 10; i++) foe(z.g, 'infantry', 6, 4 + (i % 5) + i / 100); z.g.step(); const shot = z.g.events.find((e) => e.type === 'shot'); assert.equal(shot.to.length, TOWERS.zeus.hitsTop);
});
