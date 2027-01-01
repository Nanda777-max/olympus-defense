// How enemies walk and what they hit.
import { ENEMIES } from '../data/enemies.js';
import { key } from './grid.js';
import { hurtEnemy, hurtStruct, hurtOlympus, attacks } from './combat.js';
import { stepBoss } from './bosses.js';

const DT = 1 / 30;
const solid = (game, r, c) => { const s = game.structs.get(key(r, c)); return s && !s.rubble ? s : null; };

// An enemy stands on square (r, c) or is walking from it to `to`.
export function spawn(game, type, [r, c] = game.grid.gate, extra = {}) {
  const D = ENEMIES[type], e = { id: game.uid++, type, r, c, x: c, z: r, to: null, trail: [], hp: D.hp, max: D.hp, cd: 0, slow: 0, slowT: 0, burn: 0, burnT: 0, melt: false, markT: 0, sunT: 0, moonT: 0, stun: 0, left: 0, coins: D.coins, bag: 0, phase: 1, dead: false, pace: 0.95 + game.rand() * 0.1, lane: game.rand() - 0.5, ...extra };
  if (!D.boss) e.hp = e.max = Math.round(D.hp * (game.level.tough ?? 1));
  if (D.boss || D.mini) { e.pace = 1; e.lane = 0; e.called = 0; e.slamT = D.first ?? D.slamEvery; e.warnT = 0; }
  if (D.grip) { e.grip = null; e.pinch = 1; }
  if (D.gust) e.blown = [];
  e.left = wayOf(game, e).dist(r, c); game.enemies.push(e); game.emit(D.boss || D.mini ? 'bossArrives' : 'spawn', { id: e.id, enemy: type }); return e;
}
export const speedOf = (e) => { const D = ENEMIES[e.type]; return D.speed * e.pace * (e.slowT > 0 ? 1 - e.slow : 1) * (D.boss && e.phase === 3 ? D.rush : 1); };

export function pushBack(game, e, squares) { // back along the squares it came from
  for (let i = 0; i < squares && e.trail.length; i++) { const [r, c] = e.trail.at(-1); if (!ENEMIES[e.type].fly && solid(game, r, c)) break; e.trail.pop(); e.r = r; e.c = c; }
  e.x = e.c; e.z = e.r; e.to = null; e.left = wayOf(game, e).dist(e.r, e.c);
}
const pathOf = (e) => e.path ?? ENEMIES[e.type].path; // Typhon changes his in the last part
export function wayOf(game, e) {
  if (pathOf(e) === 'direct') return game.field('direct');
  const open = game.field('open'); return open.dist(e.r, e.c) < Infinity ? open : game.field('breach');
}
function strike(game, e, hit) { if (e.cd > 0) return; const D = ENEMIES[e.type]; e.cd = D.cd; e.swing = game.tick; hit(D.dmg); }
function steal(game, e, D) { // she carries the coins until she is shot down
  const n = Math.min(D.steal, D.bag - e.bag, Math.floor(game.coins)); if (n <= 0) return; e.bag += n; game.coins -= n; game.emit('stolen', { id: e.id, coins: n });
}

function walk(game, e, D) {
  let reach = speedOf(e) * DT;
  for (let guard = 0; reach > 1e-9 && guard < 4; guard++) {
    if (!e.to) { const way = wayOf(game, e); e.to = way.next(e.r, e.c); e.left = way.dist(e.r, e.c); if (!e.to) return; }
    const [r, c] = e.to;
    if (game.grid.isOlympus(r, c)) return strike(game, e, (dmg) => { hurtOlympus(game, dmg); if (D.steal) steal(game, e, D); });
    const block = D.fly ? null : solid(game, r, c), centred = Math.abs(e.x - e.c) + Math.abs(e.z - e.r) < 1e-6;
    if (block) {
      if (pathOf(e) === 'open' && !(r === e.r && c === e.c)) { // it may have closed after the choice was made: look again
        const way = wayOf(game, e), n = way.next(e.r, e.c); if (n && (n[0] !== r || n[1] !== c)) { e.to = centred ? n : [e.r, e.c]; continue; }
      }
      return strike(game, e, (dmg) => hurtStruct(game, block, dmg));
    }
    const dx = c - e.x, dz = r - e.z, d = Math.hypot(dx, dz), go = Math.min(d, reach);
    if (d > 1e-9) { e.x += (dx / d) * go; e.z += (dz / d) * go; e.left -= go; } reach -= go;
    if (d - go < 1e-9) { if (r !== e.r || c !== e.c) e.trail.push([e.r, e.c]); e.r = r; e.c = c; e.x = c; e.z = r; e.to = null; }
  }
}

// A Ker flies freely, over rocks too, to the nearest wounded tower. With none she goes for Olympus.
function hunt(game, e, D) {
  let prey = null, far = Infinity; const near = (r, c) => Math.hypot(c - e.x, r - e.z);
  for (const s of game.structs.values()) if (s.kind !== 'wall' && !s.rubble && !(s.building > 0) && s.hp < s.max * D.hunts && near(s.r, s.c) < far) { prey = s; far = near(s.r, s.c); }
  let home = null, left = Infinity; for (const [r, c] of game.grid.olympus) if (near(r, c) < left) { home = { r, c }; left = near(r, c); }
  const goal = prey ?? home; if (!prey) far = left; e.left = left; e.to = [goal.r, goal.c];
  if (far > 0.75) { const go = Math.min(far - 0.7, speedOf(e) * DT); e.x += ((goal.c - e.x) / far) * go; e.z += ((goal.r - e.z) / far) * go; const r = Math.round(e.z), c = Math.round(e.x); if (r !== e.r || c !== e.c) { e.trail.push([e.r, e.c]); e.r = r; e.c = c; } return; }
  strike(game, e, (dmg) => { if (prey) { game.emit('preys', { r: prey.r, c: prey.c }); hurtStruct(game, prey, dmg); } else hurtOlympus(game, dmg); });
}

// A Karkinos stops beside the first attacking tower it reaches and holds it. One crab to a tower. Returns true while it holds.
function hold(game, e, D) {
  const far = (s) => Math.hypot(s.c - e.x, s.r - e.z), fits = (s) => s && attacks(s) && far(s) <= D.grip + 1e-9; let s = e.grip && game.structs.get(key(e.grip.r, e.grip.c)); if (!fits(s) || s.id !== e.grip.id) { s = null; e.grip = null; }
  if (!s && !(e.stun > 0)) { let best = D.grip + 1e-9; for (const t of game.structs.values()) if (!t.held && fits(t) && far(t) <= best && !game.enemies.some((o) => o !== e && !o.dead && o.grip?.id === t.id)) { s = t; best = far(t) - 1e-9; } if (s) { e.grip = { id: s.id, r: s.r, c: s.c }; e.pinch = 1; game.emit('gripped', { r: s.r, c: s.c, kind: s.kind }); } }
  if (!s) return false;
  s.held = e.id; e.pinch -= DT; if (e.pinch <= 1e-9) { e.pinch = 1; e.swing = game.tick; hurtStruct(game, s, D.squeeze); } return true;
}

// A storm wind stops every tower she passes, once each. She hurts no building. The 0.01 is for a tower exactly one square beside her, whom she passes between two steps.
function blow(game, e, D) { for (const s of game.structs.values()) if (s.kind !== 'wall' && !s.rubble && !e.blown.includes(s.id) && Math.hypot(s.c - e.x, s.r - e.z) <= D.gust + 0.01) { e.blown.push(s.id); s.stun = Math.max(s.stun, D.lull); game.emit('gust', { r: s.r, c: s.c }); } }

export function stepEnemies(game) {
  for (const s of game.structs.values()) s.held = 0; // the crabs that still live take hold again below
  for (const e of game.enemies.slice()) {
    if (e.dead || game.over) continue; const D = ENEMIES[e.type];
    if (e.cd > 0) e.cd -= DT; if (e.slowT > 0) e.slowT -= DT; if (e.markT > 0) e.markT -= DT; if (e.sunT > 0) e.sunT -= DT; if (e.moonT > 0) e.moonT -= DT;
    if (e.burnT > 1e-9) { hurtEnemy(game, e, e.burn * DT, 'fire'); e.burnT -= DT; if (e.dead) continue; }
    const holds = D.grip && hold(game, e, D); if (e.stun > 0) { e.stun -= DT; continue; }
    if (holds || ((D.boss || D.mini) && stepBoss(game, e))) continue;
    if (D.hunts) hunt(game, e, D); else walk(game, e, D); if (D.gust) blow(game, e, D);
    if (D.hitsTowers && e.cd <= 0) {
      const y = Math.round(e.z), x = Math.round(e.x); let best = null;
      for (let r = y - 1; r <= y + 1; r++) for (let c = x - 1; c <= x + 1; c++) { const s = solid(game, r, c); if (s && s.kind !== 'wall' && (!best || Math.hypot(s.r - e.z, s.c - e.x) < Math.hypot(best.r - e.z, best.c - e.x) - 1e-9)) best = s; }
      if (best) strike(game, e, (dmg) => hurtStruct(game, best, dmg));
    }
  }
}
