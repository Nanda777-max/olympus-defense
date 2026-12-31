// Towers, damage and everything that changes it.
import { TOWERS, LEVEL_DMG } from '../data/towers.js';
import { ENEMIES } from '../data/enemies.js';
import { OLYMPUS, BUILDING_HP } from '../data/economy.js';
import { EVENTS } from '../data/events.js';
import { SYNERGIES } from '../data/synergies.js';
import { key } from './grid.js';
import { pushBack } from './enemies.js';

const DT = 1 / 30, near = (s, x, z, r) => Math.hypot(s.c - x, s.r - z) <= r + 1e-9;
export const active = (s) => s.kind !== 'wall' && !s.rubble && !s.building && s.stun <= 0;
export const damageOf = (s) => TOWERS[s.kind].dmg * LEVEL_DMG[s.level - 1];
export const rangeOf = (game, s) => TOWERS[s.kind].range + (EVENTS[game.weather]?.range[s.kind] ?? 0);
function* athenas(game, s) { for (const a of game.structs.values()) if (a.kind === 'athena' && a !== s && active(a) && near(a, s.c, s.r, rangeOf(game, a))) yield a; }
export const guarded = (game, s) => !athenas(game, s).next().done;

// How fast a tower attacks, 1 being normal
export function cdRate(game, s) {
  let rate = EVENTS[game.weather]?.speed[s.kind] ?? 1;
  if (s.rage > 0) rate *= TOWERS.ares.rage;
  if (s.kind === 'ares' && guarded(game, s)) rate *= SYNERGIES.council.speed;
  return rate;
}
// Which synergies a tower is part of right now
export function synergiesOf(game, s) {
  return Object.entries(SYNERGIES).filter(([, y]) => y.gods.includes(s.kind)).map(([id, y]) => {
    const other = y.gods.find((k) => k !== s.kind); let on = false;
    for (const o of game.structs.values()) {
      if (o.kind !== other || !active(o)) continue; const d = Math.hypot(o.r - s.r, o.c - s.c);
      if (d <= (id === 'council' ? rangeOf(game, s.kind === 'athena' ? s : o) : rangeOf(game, o) + rangeOf(game, s))) on = true;
    }
    return { id, on };
  });
}
function meet(game, id, x, z) { if (!game.met.has(id)) { game.met.add(id); game.emit('synergy', { id, x, z }); } }

// ---------------------------------------------------------------- damage
export function hurtEnemy(game, e, amount, from = null) {
  if (e.dead) return 0;
  const D = ENEMIES[e.type], dealt = Math.min(e.hp, amount * (D.boss && e.phase === 3 ? D.weak : 1)); e.hp -= dealt; e.flash = game.tick;
  if (e.hp <= 1e-9) {
    e.hp = 0; e.dead = true; game.coins += e.coins; game.kills++; game.emit('kill', { id: e.id, enemy: e.type, x: e.x, z: e.z, coins: e.coins });
    if (from?.kind === 'ares' && from.level === 3) from.rage = TOWERS.ares.rageSecs;
  }
  return dealt;
}
export function hurtStruct(game, s, amount) {
  if (s.rubble) return;
  let guard = 1;
  for (const a of athenas(game, s)) {
    guard = 1 - TOWERS.athena.guard;
    if (a.level === 3 && s.shield <= 0) { s.shield = TOWERS.athena.shieldEvery; game.emit('shield', { r: s.r, c: s.c }); return; }
  }
  s.hp -= amount * guard; s.flash = game.tick; game.emit('hit', { r: s.r, c: s.c });
  if (s.hp > 1e-9) return;
  s.hp = 0; game.dirty = true;
  if (s.kind === 'wall') { game.structs.delete(key(s.r, s.c)); game.emit('wallBroken', { r: s.r, c: s.c }); } else { s.rubble = true; s.building = 0; s.stun = s.rage = 0; game.emit('towerDown', { r: s.r, c: s.c, kind: s.kind }); }
}
export function hurtOlympus(game, amount) {
  if (game.over) return;
  const o = game.olympus; o.hp = Math.max(0, o.hp - amount); game.emit('olympusHit', { amount });
  if (o.hp <= 0) { game.phase = 'lost'; game.emit('lost'); }
}

// ---------------------------------------------------------------- shooting
const targets = (game, x, z, range) => game.enemies.filter((e) => !e.dead && Math.hypot(e.x - x, e.z - z) <= range).sort((a, b) => a.left - b.left || a.id - b.id);

const SHOOT = {
  archer(game, s, T, list) { const n = s.level === 3 ? T.arrows : 1, hit = []; for (let i = 0; i < n; i++) { const e = list[i] ?? list[0]; hit.push(e); hurtEnemy(game, e, damageOf(s), s); } return hit; },
  athena(game, s, T, list) { hurtEnemy(game, list[0], damageOf(s), s); return [list[0]]; },
  ares(game, s, T, list) { const e = list[0]; hurtEnemy(game, e, damageOf(s) * (ENEMIES[e.type].big ? T.vsBig : 1), s); return [e]; },
  poseidon(game, s, T, list) {
    const { x, z } = list[0], hit = game.enemies.filter((e) => !e.dead && Math.hypot(e.x - x, e.z - z) <= T.splash), wave = s.level === 3 && ++s.shots % T.pushEvery === 0;
    for (const e of hit) {
      hurtEnemy(game, e, damageOf(s), s); const D = ENEMIES[e.type]; e.slow = T.slow * (D.slowed ?? 1); e.slowT = T.slowSecs;
      if (wave && !D.boss && !e.dead) pushBack(game, e, T.push);
    }
    if (wave) game.emit('push', { x, z }); return hit;
  },
  zeus(game, s, T, list) {
    const Y = SYNERGIES.surge, hit = []; let e = list[0], dmg = damageOf(s);
    for (let i = 0; e && i < (s.level === 3 ? T.hitsMax : T.hits); i++) {
      const wet = e.slowT > 0; if (wet) meet(game, 'surge', e.x, e.z);
      hurtEnemy(game, e, dmg * (wet ? Y.dmg : 1), s); hit.push(e); dmg *= T.fade;
      if (i === 0 && s.level === 3 && !ENEMIES[e.type].boss) e.stun = Math.max(e.stun, T.stun);
      const from = e, reach = T.jump + (wet ? Y.jump : 0), d = (o) => Math.hypot(o.x - from.x, o.z - from.z);
      e = game.enemies.filter((o) => !o.dead && !hit.includes(o) && d(o) <= reach + 1e-9).sort((a, b) => d(a) - d(b) || a.id - b.id)[0];
    }
    return hit;
  },
};

export function stepTowers(game) {
  for (const s of game.structs.values()) {
    if (s.rubble) continue;
    if (s.shield > 0) s.shield -= DT;
    if (s.building > 0) { s.building -= DT; if (s.building > 1e-9) continue; s.building = 0; s.hp = Math.min(s.max, s.hp + s.max - Math.round(s.max * BUILDING_HP)); game.emit('ready', { r: s.r, c: s.c }); }
    if (s.hp < s.max && guarded(game, s)) s.hp = Math.min(s.max, s.hp + TOWERS.athena.heal * DT);
    if (s.kind === 'wall') continue;
    if (s.rage > 0) s.rage -= DT;
    if (s.stun > 0) { s.stun -= DT; continue; }
    if (s.cd > 0) s.cd -= DT * cdRate(game, s);
    if (s.cd > 1e-9) continue;
    const T = TOWERS[s.kind], list = targets(game, s.c, s.r, rangeOf(game, s)); if (!list.length) continue;
    if (s.kind === 'ares' && guarded(game, s)) meet(game, 'council', s.c, s.r);
    const hit = SHOOT[s.kind](game, s, T, list); s.cd = T.cd; game.emit('shot', { kind: s.kind, r: s.r, c: s.c, level: s.level, to: hit.map((e) => ({ id: e.id, x: e.x, z: e.z })) });
  }
  const o = game.olympus, S = OLYMPUS.shoot; if (o.level < S.level) return;
  o.cd -= DT; if (o.cd > 1e-9) return;
  const { r, c } = game.grid.centre, [e] = targets(game, c, r, S.range); if (!e) return;
  o.cd = S.cd; hurtEnemy(game, e, S.dmg); game.emit('shot', { kind: 'olympus', r, c, to: [{ id: e.id, x: e.x, z: e.z }] });
}
