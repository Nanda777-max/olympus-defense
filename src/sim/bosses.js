// One set of rules for each Titan. Returns true while the boss stands still.
import { ENEMIES } from '../data/enemies.js';
import { hurtStruct } from './combat.js';
import { spawn } from './enemies.js';

const DT = 1 / 30;
export function stepBoss(game, e) {
  const D = ENEMIES[e.type], part = e.hp / e.max, phase = part < D.phase3 ? 3 : part <= D.phase2 ? 2 : 1;
  if (phase > e.phase) { e.phase = phase; game.emit('bossPhase', { id: e.id, phase }); }
  while (e.called < D.callAt.length && part <= D.callAt[e.called]) { e.called++; for (let i = 0; i < D.call.n; i++) spawn(game, D.call.type, [e.r, e.c], { coins: 0 }); }
  if (e.phase === 3) { if (e.warnT > 0) { e.warnT = 0; game.emit('slamOff'); } return false; }
  if (e.warnT > 0) {
    e.warnT -= DT; if (e.warnT > 1e-9) return true;
    e.warnT = 0; e.slamT = D.slamEvery; game.emit('slam', { x: e.x, z: e.z, r: D.slamR });
    for (const s of [...game.structs.values()]) {
      if (s.rubble || Math.hypot(s.c - e.x, s.r - e.z) > D.slamR + 1e-9) continue;
      hurtStruct(game, s, D.slamDmg); if (s.kind !== 'wall' && !s.rubble) s.stun = Math.max(s.stun, D.slamStun);
    }
    return true;
  }
  e.slamT -= DT; if (e.slamT > 1e-9) return false;
  e.warnT = D.slamWarn; game.emit('slamWarning', { x: e.x, z: e.z, r: D.slamR, secs: D.slamWarn }); return true;
}
