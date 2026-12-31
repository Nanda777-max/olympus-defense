// One set of rules for each Titan. Returns true while the boss stands still.
import { ENEMIES } from '../data/enemies.js';
import { hurtStruct } from './combat.js';
import { spawn, speedOf } from './enemies.js';

const DT = 1 / 30;
const stunned = (s, secs) => { if (s.kind !== 'wall' && !s.rubble) s.stun = Math.max(s.stun, secs); };
export const stepBoss = (game, e) => RULES[e.type](game, e, ENEMIES[e.type]);
function newPhase(game, e, D) { // the share of health left, after moving to the phase it belongs to
  const part = e.hp / e.max, phase = part < D.phase3 ? 3 : part <= D.phase2 ? 2 : 1;
  if (phase > e.phase) { e.phase = phase; game.emit('bossPhase', { id: e.id, phase }); } return part;
}

// Hyperion's sky. Sun: his ring burns. Moon: only towers inside it can hit him. Dawn: he stands and heals until he is hurt enough, which leaves him dazed.
const NEXT_SKY = { sun: 'moon', moon: 'dawn', dawn: 'sun', dazed: 'sun' };
function turn(game, e, D, sky) {
  const from = e.sky ?? null;
  Object.assign(e, { sky, skyT: { sun: D.sun, moon: D.moon, dawn: D.dawn, dazed: D.daze }[sky] ?? 0, told: false, scorch: 1, light: sky === 'dawn' ? D.breakAt : 0, healed: sky === 'dawn' ? 0 : e.healed ?? 0 }); game.emit('sky', { sky, from, x: e.x, z: e.z, healed: Math.round(e.healed) });
}
export const ringOf = (e) => { const D = ENEMIES[e.type]; return !D.ring ? 0 : e.sky === 'last' ? D.lastRing : D.ring; };
// Where he will stand at his next Dawn if nothing slows him: { x, z }, or null when there is nothing to show.
export function dawnSpot(game) {
  const D = ENEMIES[game.level.boss], e = game.boss; if (!D?.dawn) return null;
  if (e ? !(e.sky === 'sun' || e.sky === 'moon') : !(game.resting ? game.wave >= game.level.omen : game.queue.some((q) => q.type === game.level.boss))) return null;
  let [r, c] = e ? e.to ?? [e.r, e.c] : game.grid.gate, x = e ? e.x : c, z = e ? e.z : r, reach = e ? (e.skyT + (e.sky === 'sun' ? D.moon : 0)) * speedOf(e) : (D.sun + D.moon) * D.speed;
  const open = game.field('open'), way = open.dist(r, c) < Infinity ? open : game.field('breach');
  for (let i = 0; i < 400; i++) {
    if (game.grid.isOlympus(r, c)) return { x, z }; const d = Math.hypot(c - x, r - z); if (d >= reach) return d ? { x: x + ((c - x) / d) * reach, z: z + ((r - z) / d) * reach } : { x, z };
    reach -= d; x = c; z = r; const n = way.next(r, c); if (!n) return { x, z }; [r, c] = n;
  }
  return null;
}

const RULES = {
  atlas(game, e, D) {
    const part = newPhase(game, e, D);
    while (e.called < D.callAt.length && part <= D.callAt[e.called]) { e.called++; for (let i = 0; i < D.call.n; i++) spawn(game, D.call.type, [e.r, e.c], { coins: 0 }); }
    if (e.phase === 3) { if (e.warnT > 0) { e.warnT = 0; game.emit('slamOff'); } return false; }
    if (e.warnT > 0) {
      e.warnT -= DT; if (e.warnT > 1e-9) return true;
      e.warnT = 0; e.slamT = D.slamEvery; game.emit('slam', { x: e.x, z: e.z, r: D.slamR });
      for (const s of [...game.structs.values()]) { if (s.rubble || Math.hypot(s.c - e.x, s.r - e.z) > D.slamR + 1e-9) continue; hurtStruct(game, s, D.slamDmg); stunned(s, D.slamStun); }
      return true;
    }
    e.slamT -= DT; if (e.slamT > 1e-9) return false;
    e.warnT = D.slamWarn; game.emit('slamWarning', { x: e.x, z: e.z, r: D.slamR, secs: D.slamWarn }); return true;
  },
  // Iapetus throws his spear along a line at the nearest tower, and calls one son who protects him.
  iapetus(game, e, D) {
    const part = newPhase(game, e, D);
    if (!e.called && part <= D.phase2) { e.called = 1; spawn(game, D.son, game.grid.gates[1] ?? game.grid.gate, { coins: 0 }); }
    if (e.warnT > 0) {
      e.warnT -= DT; if (e.warnT > 1e-9) return true;
      const { dx, dz } = e.aim; e.warnT = 0; e.slamT = e.phase === 3 ? D.lastEvery : D.slamEvery; game.emit('spear', { x: e.x, z: e.z, dx, dz, reach: D.reach });
      for (const s of [...game.structs.values()]) {
        const x = s.c - e.x, z = s.r - e.z, along = x * dx + z * dz; if (s.rubble || along <= 0 || along > D.reach + 1e-9 || Math.abs(x * dz - z * dx) > D.width + 1e-9) continue;
        hurtStruct(game, s, D.spear); stunned(s, D.pin);
      }
      return true;
    }
    e.slamT -= DT; if (e.slamT > 1e-9) return false;
    let best = null, far = D.reach; for (const s of game.structs.values()) { const d = Math.hypot(s.c - e.x, s.r - e.z); if (!s.rubble && s.kind !== 'wall' && d > 0 && d <= far) { best = s; far = d; } }
    if (!best) { e.slamT = 0.5; return false; } // nobody in reach: look again soon
    e.aim = { dx: (best.c - e.x) / far, dz: (best.r - e.z) / far }; e.warnT = D.slamWarn; game.emit('spearWarning', { x: e.x, z: e.z, ...e.aim, reach: D.reach, width: D.width, secs: D.slamWarn }); return true;
  },
  hyperion(game, e, D) {
    const part = newPhase(game, e, D); if (!e.sky) turn(game, e, D, 'sun');
    if (!e.called && part <= D.phase2) { e.called = 1; for (let i = 0; i < D.call.n; i++) spawn(game, D.call.type, game.grid.gates[i % game.grid.gates.length], { coins: 0 }); }
    if (e.phase === 3 && e.sky !== 'last') turn(game, e, D, 'last');
    if (e.sky === 'dawn') { if (e.light <= 1e-9) turn(game, e, D, 'dazed'); else { const n = Math.min(D.heal * DT, e.max - e.hp); e.hp += n; e.healed += n; } }
    if (e.sky !== 'last') {
      e.skyT -= DT; if (!e.told && e.skyT <= D.skyWarn) { e.told = true; game.emit('skyWarning', { sky: NEXT_SKY[e.sky], secs: D.skyWarn }); }
      if (e.skyT <= 1e-9) turn(game, e, D, NEXT_SKY[e.sky]);
    }
    if (e.sky === 'sun' || e.sky === 'last') { // it burns once a second
      e.scorch -= DT; if (e.scorch <= 1e-9) { e.scorch = 1; const R = ringOf(e); for (const s of [...game.structs.values()]) if (!s.rubble && Math.hypot(s.c - e.x, s.r - e.z) <= R + 1e-9) { game.emit('scorch', { r: s.r, c: s.c }); hurtStruct(game, s, D.burn); } }
    }
    return e.sky === 'dawn' || e.sky === 'dazed';
  },
};
