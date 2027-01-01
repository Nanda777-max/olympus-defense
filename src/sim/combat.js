// Towers, damage and everything that changes it.
import { TOWERS, LEVEL_DMG, TOP_RANGE } from '../data/towers.js';
import { ENEMIES } from '../data/enemies.js';
import { OLYMPUS, BUILDING_HP, PRICES } from '../data/economy.js';
import { EVENTS } from '../data/events.js';
import { SYNERGIES } from '../data/synergies.js';
import { key } from './grid.js';
import { pushBack, spawn } from './enemies.js';
import { winBack } from './bosses.js';

const DT = 1 / 30, near = (s, x, z, r) => Math.hypot(s.c - x, s.r - z) <= r + 1e-9;
export const active = (s) => s.kind !== 'wall' && !s.rubble && !s.building && s.stun <= 0 && !s.held;
export const attacks = (s) => s.kind !== 'wall' && !s.rubble && !(s.building > 0) && TOWERS[s.kind].dmg > 0; // a finished tower that deals damage, even while it is stunned or held
export const damageOf = (s) => TOWERS[s.kind].dmg * LEVEL_DMG[s.level - 1];
export const grey = (game, s) => game.stolen && s.kind === 'zeus'; // a Zeus whose lightning is stolen fights with his sickle
export const powerOf = (game, s) => damageOf(s) * (grey(game, s) ? TOWERS.zeus.sickle.share : 1);
export const rangeOf = (game, s) => grey(game, s) ? TOWERS.zeus.sickle.range : TOWERS[s.kind].range + (s.level === 4 ? TOP_RANGE : 0) + (EVENTS[game.weather]?.range[s.kind] ?? 0);
function* athenas(game, s) { for (const a of game.structs.values()) if (a.kind === 'athena' && a !== s && active(a) && near(a, s.c, s.r, rangeOf(game, a))) yield a; }
function hearth(game, s) { let best = 0; for (const h of game.structs.values()) if (h.kind === 'hestia' && h !== s && active(h) && near(h, s.c, s.r, rangeOf(game, h))) best = Math.max(best, h.level >= 3 ? TOWERS.hestia.healMax : TOWERS.hestia.heal); return best; }
export const guarded = (game, s) => !athenas(game, s).next().done;

// How fast a tower attacks, 1 being normal
export function cdRate(game, s) {
  let rate = EVENTS[game.weather]?.speed[s.kind] ?? 1;
  if (s.rage > 0) rate *= TOWERS.ares.rage;
  if (s.kind === 'ares' && guarded(game, s)) rate *= SYNERGIES.council.speed;
  return rate;
}
// Some enemies are hidden: only towers this close can hit them. 0 means every tower can.
export const veilOf = (e) => ENEMIES[e.type].veil ?? (e.sky === 'moon' ? ENEMIES[e.type].ring : 0);
const sees = (e, x, z) => { if (e.gone > 0) return false; const v = veilOf(e); return !v || Math.hypot(e.x - x, e.z - z) <= v + 1e-9; };
// Which synergies a tower is part of right now
export function synergiesOf(game, s) {
  return Object.entries(SYNERGIES).filter(([, y]) => y.gods.includes(s.kind)).map(([id, y]) => {
    const other = y.gods.find((k) => k !== s.kind); let on = false; if (id === 'surge' && game.stolen) return { id, on }; // it needs lightning
    for (const o of game.structs.values()) {
      if (o.kind !== other || !active(o)) continue; const d = Math.hypot(o.r - s.r, o.c - s.c);
      if (d <= (id === 'council' ? rangeOf(game, s.kind === 'athena' ? s : o) : rangeOf(game, o) + rangeOf(game, s))) on = true;
    }
    return { id, on };
  });
}
function meet(game, id, x, z) { if (!game.met.has(id)) { game.met.add(id); game.emit('synergy', { id, x, z }); } }

// ---------------------------------------------------------------- damage
export const protectedBy = (game, D) => !!D.son && game.enemies.some((o) => o.type === D.son && !o.dead);
export function hurtEnemy(game, e, amount, from = null) {
  if (e.dead || e.gone > 0) return 0;
  const D = ENEMIES[e.type]; let more = D.boss && e.phase === 3 ? D.weak : 1; if (protectedBy(game, D)) more *= D.shielded; if (e.sky === 'dazed') more *= D.dazed;
  if (e.markT > 1e-9) more *= TOWERS.artemis.mark;
  if (e.melt && e.burnT > 1e-9 && from !== 'fire') more *= TOWERS.hephaestus.melt;
  if (e.sunT > 1e-9 && e.moonT > 1e-9) { more *= SYNERGIES.hunt.dmg; meet(game, 'hunt', e.x, e.z); }
  const mark = D.marks?.[e.phase - 1] ?? 0, dealt = Math.min(Math.max(0, e.hp - e.max * mark), amount * more); e.hp -= dealt; if (e.sky === 'dawn') e.light -= dealt; if (from !== 'fire') e.flash = game.tick;
  if (e.hp <= 1e-9) {
    e.hp = 0; e.dead = true; const coins = e.coins + (from?.kind === 'hermes' ? TOWERS.hermes.tip : 0); game.earn(coins); game.coins += e.bag; game.kills++; game.emit('kill', { id: e.id, enemy: e.type, x: e.x, z: e.z, coins: coins + e.bag });
    if (!D.boss && !D.titan) raise(game, e); if (D.frees) freeCyclopes(game); if (D.guards && game.stolen) winBack(game, e.type); if (D.splits && !(e.burnT > 1e-9)) for (let i = 0; i < D.splits.n; i++) spawn(game, D.splits.type, [e.r, e.c], { x: e.x, z: e.z, to: e.to && [...e.to], trail: e.trail.slice() });
    if (from?.kind === 'ares' && from.level >= 3) from.rage = TOWERS.ares.rageSecs;
  }
  return dealt;
}
// ---------------------------------------------------------------- Hades and his shades
const step3 = (s, one, three, four) => (s.level === 4 ? four : s.level === 3 ? three : one);
function raise(game, e) {
  const T = TOWERS.hades, h = [...game.structs.values()].find((s) => s.kind === 'hades' && active(s) && near(s, e.x, e.z, rangeOf(game, s)) && game.shades.filter((x) => x.by === s.id).length < step3(s, T.shades, T.shadesMax, T.shadesTop)); if (!h) return;
  const shade = { id: game.uid++, by: h.id, x: e.x, z: e.z, t: T.shadeSecs * (h.level === 4 ? 2 : 1), cd: 0, dmg: T.shadeDmg * (h.level >= 3 ? 2 : 1), type: e.type }; game.shades.push(shade); game.emit('shade', { id: shade.id, x: e.x, z: e.z });
}
export function stepShades(game) {
  const T = TOWERS.hades;
  for (const s of game.shades) {
    s.t -= DT; if (s.cd > 0) s.cd -= DT; let best = null, far = T.shadeSees;
    for (const e of game.enemies) { const d = Math.hypot(e.x - s.x, e.z - s.z); if (!e.dead && !(e.gone > 0) && d <= far) { best = e; far = d; } }
    if (!best) continue;
    if (far > 0.6) { const go = Math.min(T.shadeSpeed * DT, far - 0.5); s.x += ((best.x - s.x) / far) * go; s.z += ((best.z - s.z) / far) * go; } else if (s.cd <= 1e-9) { s.cd = T.shadeCd; hurtEnemy(game, best, s.dmg); }
  }
  game.shades = game.shades.filter((s) => s.t > 1e-9);
}
export function mendOlympus(game) { const o = game.olympus; for (const s of game.structs.values()) if (s.kind === 'hestia' && s.level >= 3 && active(s)) { o.hp = Math.min(o.max, o.hp + TOWERS.hestia.mend); return; } }
// Coins for the part of a repair that will not happen
export const unmend = (game, s) => { if (s.mend > 0) game.coins += Math.floor(s.spent * PRICES.repair * (s.mend / s.max) + 1e-9); s.mend = 0; };
function freeCyclopes(game) { for (const s of game.structs.values()) if (!s.rubble && !(s.building > 0)) { unmend(game, s); s.hp = s.max; } game.emit('cyclopes'); } // Kampê's prisoners repair what still stands
export function hurtStruct(game, s, amount) {
  if (s.rubble) return;
  let guard = 1;
  for (const a of athenas(game, s)) {
    guard = 1 - TOWERS.athena.guard;
    if (a.level >= 3 && s.shield <= 0) { s.shield = TOWERS.athena.shieldEvery; game.emit('shield', { r: s.r, c: s.c }); return; }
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
const targets = (game, x, z, range) => game.enemies.filter((e) => !e.dead && Math.hypot(e.x - x, e.z - z) <= range && sees(e, x, z)).sort((a, b) => a.left - b.left || a.id - b.id);

const SHOOT = {
  archer(game, s, T, list) { const n = s.level >= 3 ? T.arrows : 1, hit = []; for (let i = 0; i < n; i++) { const e = list[i] ?? list[0]; hit.push(e); hurtEnemy(game, e, damageOf(s), s); } return hit; },
  athena(game, s, T, list) { hurtEnemy(game, list[0], damageOf(s), s); return [list[0]]; },
  ares(game, s, T, list) { const e = list[0]; hurtEnemy(game, e, damageOf(s) * (ENEMIES[e.type].big ? T.vsBig : 1), s); return [e]; },
  poseidon(game, s, T, list) {
    const { x, z } = list[0], hit = game.enemies.filter((e) => !e.dead && Math.hypot(e.x - x, e.z - z) <= T.splash && sees(e, s.c, s.r)), wave = s.level >= 3 && ++s.shots % (s.level === 4 ? T.pushTop : T.pushEvery) === 0;
    for (const e of hit) {
      hurtEnemy(game, e, damageOf(s), s); const D = ENEMIES[e.type]; e.slow = T.slow * (D.slowed ?? 1); e.slowT = T.slowSecs;
      if (wave && !D.boss && !e.dead) pushBack(game, e, T.push);
    }
    if (wave) game.emit('push', { x, z }); return hit;
  },
  zeus(game, s, T, list) {
    if (game.stolen) { hurtEnemy(game, list[0], powerOf(game, s), s); return [list[0]]; }
    const Y = SYNERGIES.surge, hit = []; let e = list[0], dmg = damageOf(s);
    for (let i = 0; e && i < step3(s, T.hits, T.hitsMax, T.hitsTop); i++) {
      const wet = e.slowT > 0; if (wet) meet(game, 'surge', e.x, e.z);
      hurtEnemy(game, e, dmg * (wet ? Y.dmg : 1), s); hit.push(e); dmg *= T.fade;
      if (i === 0 && s.level >= 3 && !ENEMIES[e.type].boss) e.stun = Math.max(e.stun, T.stun);
      const from = e, reach = T.jump + (wet ? Y.jump : 0), d = (o) => Math.hypot(o.x - from.x, o.z - from.z);
      e = game.enemies.filter((o) => !o.dead && !hit.includes(o) && sees(o, s.c, s.r) && d(o) <= reach + 1e-9).sort((a, b) => d(a) - d(b) || a.id - b.id)[0];
    }
    return hit;
  },
  tyche(game, s, T, list) { const e = list[0], lucky = game.rand() < (s.level >= 3 ? T.luckMax : T.luck); hurtEnemy(game, e, damageOf(s) * (lucky ? T.lucky : 1), s); if (lucky) game.emit('lucky', { x: e.x, z: e.z }); return [e]; },
  hephaestus(game, s, T, list) { const e = list.find((o) => !(o.burnT > 1e-9)) ?? list[0]; hurtEnemy(game, e, damageOf(s), s); e.burn = T.burn * LEVEL_DMG[s.level - 1]; e.burnT = T.burnSecs; e.melt = s.level >= 3; return [e]; },
  apollo(game, s, T, list) {
    const e = list[0], d = Math.hypot(e.x - s.c, e.z - s.r) || 1, ux = (e.x - s.c) / d, uz = (e.z - s.r) / d, dmg = damageOf(s) * (s.level >= 3 && ++s.shots % T.sunEvery === 0 ? T.sun : 1);
    const hit = list.filter((o) => { const x = o.x - s.c, z = o.z - s.r; return o === e || (x * ux + z * uz > 0 && Math.abs(x * uz - z * ux) <= T.beam); });
    for (const o of hit) { hurtEnemy(game, o, dmg, s); o.sunT = SYNERGIES.hunt.secs; } return hit;
  },
  artemis(game, s, T, list) { const e = list.slice().sort((a, b) => ENEMIES[b.type].speed - ENEMIES[a.type].speed || a.left - b.left || a.id - b.id)[0]; hurtEnemy(game, e, damageOf(s), s); e.moonT = SYNERGIES.hunt.secs; if (s.level >= 3) e.markT = T.markSecs; return [e]; },
  hermes(game, s, T, list) { const hit = list.slice(0, s.level >= 3 ? 2 : 1); for (const e of hit) hurtEnemy(game, e, damageOf(s), s); return hit; },
  hades(game, s, T, list) { hurtEnemy(game, list[0], damageOf(s), s); return [list[0]]; },
};

export function stepTowers(game) {
  for (const s of game.structs.values()) {
    if (s.rubble) continue;
    if (s.shield > 0) s.shield -= DT;
    if (s.building > 0) { s.building -= DT; if (s.building > 1e-9) continue; s.building = 0; s.hp = Math.min(s.max, s.hp + s.max - Math.round(s.max * BUILDING_HP)); game.emit('ready', { r: s.r, c: s.c }); }
    if (s.hp < s.max) s.hp = Math.min(s.max, s.hp + (hearth(game, s) + (guarded(game, s) ? TOWERS.athena.heal : 0)) * DT);
    if (s.kind === 'wall') continue;
    if (s.rage > 0) s.rage -= DT;
    if (s.stun > 0) { s.stun -= DT; continue; } if (s.held) continue;
    if (s.cd > 0) s.cd -= DT * cdRate(game, s);
    if (s.cd > 1e-9 || !TOWERS[s.kind].dmg) continue;
    const T = TOWERS[s.kind], list = targets(game, s.c, s.r, rangeOf(game, s)).filter((e) => !T.ground || !ENEMIES[e.type].fly); if (!list.length) continue;
    if (s.kind === 'ares' && guarded(game, s)) meet(game, 'council', s.c, s.r);
    const hit = SHOOT[s.kind](game, s, T, list); s.cd = T.cd; game.emit('shot', { kind: s.kind, r: s.r, c: s.c, level: s.level, to: hit.map((e) => ({ id: e.id, x: e.x, z: e.z })) });
  }
  const o = game.olympus, S = OLYMPUS.shoot; if (game.prize) throwLightning(game, o); if (o.level < S.level) return;
  o.cd -= DT; if (o.cd > 1e-9) return;
  const { r, c } = game.grid.centre, [e] = targets(game, c, r, S.range); if (!e) return;
  o.cd = S.cd; hurtEnemy(game, e, S.dmg); game.emit('shot', { kind: 'olympus', r, c, to: [{ id: e.id, x: e.x, z: e.z }] });
}
function throwLightning(game, o) { // the temple, once the lightning is won back: it jumps as the lightning of Zeus does
  const L = OLYMPUS.lightning, { r, c } = game.grid.centre; o.sky = (o.sky ?? 0) - DT; if (o.sky > 1e-9) return; let [e] = targets(game, c, r, L.range), dmg = L.dmg; if (!e) return; const hit = []; o.sky = L.cd;
  while (e && hit.length < L.hits) { const from = e, d = (x) => Math.hypot(x.x - from.x, x.z - from.z); hurtEnemy(game, e, dmg); hit.push(e); dmg *= L.fade; e = game.enemies.filter((x) => !x.dead && !hit.includes(x) && sees(x, c, r) && d(x) <= L.jump + 1e-9).sort((a, b) => d(a) - d(b) || a.id - b.id)[0]; }
  game.emit('shot', { kind: 'temple', r, c, to: hit.map((x) => ({ id: x.id, x: x.x, z: x.z })) });
}
