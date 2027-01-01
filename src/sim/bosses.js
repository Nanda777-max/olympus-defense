// One set of rules for each Titan. Returns true while the boss stands still.
import { ENEMIES } from '../data/enemies.js';
import { hurtStruct, attacks, unmend } from './combat.js';
import { key } from './grid.js';
import { spawn, speedOf, wayOf } from './enemies.js';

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

// What Cronus swallowed. belly: in the order he took them. landing: on their way back, until no enemy stands on the square. Both are part of the base, and nobody builds on their squares.
function swallow(game, e, s) { unmend(game, s); game.structs.delete(key(s.r, s.c)); game.dirty = true; s.inside = 0; s.held = 0; s.rage = 0; game.belly.push(s); game.emit('swallow', { id: e.id, kind: s.kind, level: s.level, r: s.r, c: s.c, x: e.x, z: e.z }); }
function giveBack(game, s, share) { game.belly = game.belly.filter((o) => o !== s); s.inside = share; game.landing.push(s); }
export function stepBelly(game, clear = false) { // clear: the level is over, so nobody is in the way
  const e = game.boss; if (!e) { for (const s of game.belly.slice()) giveBack(game, s, 1); for (const s of game.landing) s.inside = 1; } // he is dead: everything returns unhurt
  for (const s of game.landing.slice()) {
    if (!clear && game.crowded(s.r, s.c)) continue; game.landing = game.landing.filter((o) => o !== s);
    s.hp = s.max * s.inside; s.stun = ENEMIES.cronus.numb; s.inside = 0; game.structs.set(key(s.r, s.c), s); game.dirty = true; game.emit('gaveBack', { kind: s.kind, level: s.level, r: s.r, c: s.c, x: e?.x ?? s.c, z: e?.z ?? s.r, full: s.hp === s.max });
  }
}
export function giveStone(game) { const e = game.boss; game.stones--; e.marks = null; e.warnT = 0; e.slamT = pauseOf(e); e.stillT = ENEMIES[e.type].choke; e.choking = true; game.emit('choke', { x: e.x, z: e.z }); }

// The stolen lightning. steal: from the break before the wave the level names, Zeus towers fight with the sickle and bolts strike the base. winBack: Zeus has it again, and the temple throws it too.
// bolt: seconds to the next one, and while it is announced the towers it will strike.
const quiet = (t) => ({ t, warnT: 0, marks: null });
const bossWave = (game) => game.level.waves[game.wave].some((q) => q.type === game.level.boss); // in his own wave Typhon throws them himself
export const resetBolt = (game) => { game.bolt = quiet(bossWave(game) ? ENEMIES.typhon.bolt.first : game.level.theft.first); };
export function steal(game) { game.stolen = true; resetBolt(game); game.emit('theft'); }
export function winBack(game, by) { const e = game.mini ?? game.boss; game.stolen = false; game.prize = true; game.bolt = quiet(0); game.emit('lightningBack', { by, x: e?.x ?? game.grid.centre.c, z: e?.z ?? game.grid.centre.r }); }
const towers = (game) => [...game.structs.values()].filter((s) => s.kind !== 'wall' && !s.rubble), nearest = (list, x, z, reach = Infinity) => { let best = null, far = reach + 1e-9; for (const s of list) { const d = Math.hypot(s.c - x, s.r - z); if (d < far) { best = s; far = d; } } return best; };
export function stepBolts(game) { // before his wave the sky strikes near the enemy closest to Olympus
  const b = game.bolt, B = ENEMIES.typhon.bolt, own = bossWave(game), e = own ? game.boss : game.enemies.filter((x) => !x.dead).sort((x, y) => x.left - y.left || x.id - y.id)[0]; if (own && (!e || e.gone > 0)) return;
  if (b.warnT > 0) {
    b.warnT -= DT; if (b.warnT > 1e-9) return; const marks = b.marks; game.bolt = quiet(own ? B.every : game.level.theft.every); game.emit('bolt', { marks, x: own ? e.x : marks[0].c, z: own ? e.z : marks[0].r });
    for (const m of marks) { const s = game.structs.get(key(m.r, m.c)); if (s?.id !== m.id || s.rubble) continue; hurtStruct(game, s, B.dmg); stunned(s, B.stun); } return;
  }
  b.t -= DT; if (b.t > 1e-9) return; const all = towers(game), hit = []; let s = e && nearest(all, e.x, e.z, own ? B.reach : Infinity); if (!s) { b.t = 0.5; return; } // nobody in reach: look again soon
  while (s && hit.length < B.hits) { const from = s; hit.push(s); s = nearest(all.filter((o) => !hit.includes(o)), from.c, from.r, B.jump); }
  b.marks = hit.map((o) => ({ id: o.id, r: o.r, c: o.c, kind: o.kind })); b.warnT = B.warn; game.emit('boltWarning', { marks: b.marks, secs: B.warn });
}
// Where Typhon comes down next, and the way he will take from there: { gate, side, route, secs }, or null while he is on the field.
export function landing(game) { const e = game.boss; if (!(e?.gone > 0)) return null; const g = [e.r, e.c]; return { gate: g, side: game.grid.side(g), route: game.grid.route(e.path ?? 'open', game.structs, wayOf(game, e), g), secs: e.gone }; }

const pauseOf = (e) => (e.phase > 1 ? ENEMIES[e.type].lastEvery : ENEMIES[e.type].slamEvery);

const RULES = {
  kampe(game, e, D) { // she opens a door one second after she says so
    if (e.warnT > 0) { e.warnT -= DT; if (e.warnT > 1e-9) return false; e.warnT = 0; const f = D.frees[e.called++]; for (let i = 0; i < f.n; i++) spawn(game, f.type, [e.r, e.c], { coins: 0 }); }
    if (D.frees[e.called] && e.hp / e.max <= D.frees[e.called].at) { e.warnT = D.opens; game.emit('opens', { id: e.id, door: e.called }); } e.phase = 1 + e.called; return false;
  },
  // Cronus swallows the best tower he can reach. Damage brings the last one back, Metis's drug all of them, and he never stops walking to swallow: that would only help the towers.
  cronus(game, e, D) {
    const lost = (e.was ?? e.max) - e.hp; e.was = e.hp; newPhase(game, e, D); const need = D.gives[e.phase - 1], belly = game.belly, at = (s) => Math.hypot(s.c - e.x, s.r - e.z);
    e.fed = belly.length ? (e.fed ?? 0) + lost : 0; while (game.belly.length && e.fed >= need - 1e-9) { e.fed -= need; giveBack(game, game.belly.at(-1), D.half); } if (!game.belly.length) e.fed = 0;
    for (const s of game.belly.slice()) if ((s.inside += DT) >= D.keeps) { giveBack(game, s, D.half); if (!game.belly.length) e.fed = 0; }
    if (e.phase > 1 && !e.drugged) { e.drugged = true; for (const s of game.belly.slice().reverse()) giveBack(game, s, D.half); Object.assign(e, { fed: 0, marks: null, aim: null, warnT: 0, slamT: pauseOf(e), stillT: D.drug, choking: false }); game.emit('drug', { x: e.x, z: e.z }); }
    if (e.stillT > 0) { e.stillT -= DT; if (e.stillT > 1e-9) return true; e.stillT = 0; e.choking = false; }
    const free = () => [...game.structs.values()].filter(attacks).length - D.leaves; // how many he may still take
    if (e.warnT > 0) {
      e.warnT -= DT; if (e.warnT > 1e-9) return false; e.warnT = 0; e.slamT = pauseOf(e);
      for (const m of e.marks ?? []) { const s = game.structs.get(key(m.r, m.c)); if (s?.id === m.id && attacks(s) && free() > 0) swallow(game, e, s); }
      if (e.aim) { const s = game.structs.get(key(e.aim.r, e.aim.c)); game.emit('sickle', { r: e.aim.r, c: e.aim.c, x: e.x, z: e.z }); if (s?.id === e.aim.id) hurtStruct(game, s, D.sickle); } e.marks = e.aim = null; return false;
    }
    e.slamT -= DT; if (e.slamT > 1e-9 || game.belly.length >= D.hold[e.phase - 1]) return false;
    const near = [...game.structs.values()].filter((s) => s.kind !== 'wall' && !s.rubble && at(s) <= D.reach + 1e-9).sort((a, b) => at(a) - at(b) || a.id - b.id), point = (s) => ({ id: s.id, r: s.r, c: s.c, kind: s.kind });
    if (free() > 0) { const best = near.filter(attacks).sort((a, b) => b.spent - a.spent).slice(0, Math.min(D.bites[e.phase - 1], D.hold[e.phase - 1] - game.belly.length, free())); if (best.length) { e.marks = best.map(point); e.warnT = D.slamWarn; game.emit('wants', { marks: e.marks, secs: D.slamWarn }); return false; } }
    else if (near[0]) { e.aim = point(near[0]); e.warnT = D.sickleWarn; game.emit('sickleWarning', { ...e.aim, secs: D.sickleWarn }); return false; }
    e.slamT = 0.5; return false; // nobody in reach: look again soon
  },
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
  delphyne() { return false; }, // she only walks: her death is what counts
  // Typhon comes from three gates with one health bar. He leaves at each mark, and nothing touches him until he lands again.
  typhon(game, e, D) {
    if (e.gone > 0) {
      e.gone -= DT; if (e.gone > 1e-9) return true; e.gone = 0; game.emit('lands', { id: e.id, x: e.x, z: e.z, side: game.grid.side([e.r, e.c]), phase: e.phase });
      if (e.phase === 2) { for (const h of D.helpers) for (let i = 0; i < h.n; i++) game.queue.push({ t: game.waveT + D.late + i * h.gap, type: h.type, gate: h.gate, extra: { coins: 0 } }); game.queue.sort((a, b) => a.t - b.t); } return true;
    }
    if (e.phase < 3 && e.hp <= e.max * D.marks[e.phase - 1] + 1e-6) {
      if (e.phase === 2 && game.stolen) winBack(game, 'hermes'); e.phase++; const [r, c] = game.grid.gates[D.gates[e.phase - 1] - 1]; Object.assign(e, { r, c, x: c, z: r, to: null, trail: [], gone: D.away, cd: 0, slow: 0, slowT: 0, burnT: 0, markT: 0, sunT: 0, moonT: 0, warnT: 0, aim: null, slamT: D.mountain.first, path: e.phase === 3 ? 'direct' : null }); game.bolt = quiet(D.bolt.first); e.left = wayOf(game, e).dist(r, c);
      game.emit('leaves', { id: e.id, side: game.grid.side([r, c]), r, c, phase: e.phase }); return true;
    }
    if (e.phase < 3) return false; const M = D.mountain; // his bolts are in stepBolts
    if (e.warnT > 0) { e.warnT -= DT; if (e.warnT > 1e-9) return false; const { r, c } = e.aim; e.warnT = 0; e.aim = null; e.slamT = M.every; game.emit('mountain', { r, c, reach: M.r, x: e.x, z: e.z }); for (const s of [...game.structs.values()]) if (!s.rubble && Math.hypot(s.c - c, s.r - r) <= M.r + 1e-9) hurtStruct(game, s, M.dmg); return false; }
    e.slamT -= DT; if (e.slamT > 1e-9) return false; const all = towers(game), far = (s) => Math.hypot(s.c - e.x, s.r - e.z), crowd = (s) => all.filter((o) => Math.hypot(o.c - s.c, o.r - s.r) <= M.r + 1e-9).length;
    const best = all.filter((s) => far(s) <= M.reach + 1e-9).map((s) => ({ s, n: crowd(s) })).sort((a, b) => b.n - a.n || far(a.s) - far(b.s) || a.s.id - b.s.id)[0]; if (!best) { e.slamT = 0.5; return false; }
    e.aim = { r: best.s.r, c: best.s.c }; e.warnT = M.warn; game.emit('mountainWarning', { ...e.aim, reach: M.r, secs: M.warn }); return false;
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
