// One set of rules for each Titan. Returns true while the boss stands still.
import { ENEMIES } from '../data/enemies.js';
import { hurtStruct } from './combat.js';
import { spawn } from './enemies.js';

const DT = 1 / 30;
const stunned = (s, secs) => { if (s.kind !== 'wall' && !s.rubble) s.stun = Math.max(s.stun, secs); };
export const stepBoss = (game, e) => RULES[e.type](game, e, ENEMIES[e.type]);
function newPhase(game, e, D) { // the share of health left, after moving to the phase it belongs to
  const part = e.hp / e.max, phase = part < D.phase3 ? 3 : part <= D.phase2 ? 2 : 1;
  if (phase > e.phase) { e.phase = phase; game.emit('bossPhase', { id: e.id, phase }); } return part;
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
};
