// One level from start to finish. No drawing and no clock, so it also runs in Node.
// The screen reads this state, sends commands, and drains `events`.
import { TOWERS } from '../data/towers.js';
import { WALL, OLYMPUS, BUILD_SECS, BUILDING_HP, EARLY_COIN } from '../data/economy.js';
import { Grid, key } from './grid.js';
import { rng } from './rng.js';
import { queueFor } from './waves.js';
import { spawn, stepEnemies } from './enemies.js';
import { stepTowers } from './combat.js';
import { buildCost, maxHp, upgradeCost, repairCost, sellValue, rebuildCost } from './economy.js';

export const DT = 1 / 30;
const no = (reason) => ({ ok: false, reason }), yes = (cost = 0) => ({ ok: true, cost });

export class Game {
  constructor({ level, seed = 1, fragments = {}, base = null }) {
    this.level = level; this.grid = new Grid(level.map); this.rand = rng(seed);
    this.tick = 0; this.phase = 'prep'; this.coins = level.coins; this.wave = 0; this.breakT = 0; this.waveT = 0;
    this.fragments = { ...fragments }; this.structs = new Map(); this.enemies = []; this.queue = []; this.events = []; this.log = [];
    this.uid = 1; this.met = new Set(); this.kills = 0; this.dirty = true;
    const lv = base?.olympus ?? 1, hp = OLYMPUS.hp[lv - 1]; this.olympus = { hp, max: hp, level: lv, cd: 0 };
    for (const s of base?.structs ?? []) this.place(s.kind, s.r, s.c, s.level, s.spent);
  }
  get over() { return this.phase === 'won' || this.phase === 'lost'; }
  get resting() { return this.phase === 'prep' || this.phase === 'break'; }
  get weather() { return this.phase === 'wave' ? this.level.events?.[this.wave] ?? null : null; }
  get forecast() { return this.resting ? this.level.events?.[this.wave] ?? null : null; }
  get walls() { let n = 0; for (const s of this.structs.values()) if (s.kind === 'wall') n++; return n; }

  place(kind, r, c, level = 1, spent = buildCost(kind)) {
    const max = maxHp(kind, level), s = { id: this.uid++, kind, r, c, level, hp: max, max, spent, cd: 0, stun: 0, building: 0, rubble: false, shield: 0, shots: 0, rage: 0 };
    this.structs.set(key(r, c), s); this.dirty = true; return s;
  }
  emit(type, data = {}) { this.events.push({ type, ...data }); }

  // ---------------------------------------------------------------- ways through the field
  field(mode) {
    if (this.dirty) { this.fields = {}; this.dirty = false; this.version = (this.version || 0) + 1; }
    return this.fields[mode] ??= this.grid.field(mode, this.structs);
  }
  route() {
    const open = this.grid.route('open', this.structs, this.field('open'));
    return open ? { route: open, sealed: false } : { route: this.grid.route('breach', this.structs, this.field('breach')), sealed: true };
  }
  preview(kind, r, c) { // the route if this were built
    const trial = new Map(this.structs); trial.set(key(r, c), { kind, hp: maxHp(kind, 1) });
    const open = this.grid.route('open', trial);
    return open ? { route: open, sealed: false } : { route: this.grid.route('breach', trial), sealed: true };
  }

  // ---------------------------------------------------------------- commands
  can(cmd) {
    if (this.over) return no('The level is over');
    const { type, r, c } = cmd, s = this.structs.get(key(r, c));
    if (type === 'startWave') return this.resting ? yes() : no('A wave is already running');
    if (type === 'upgradeBase') {
      if (this.olympus.level >= OLYMPUS.hp.length) return no('Olympus is at its highest level');
      return this.pay(OLYMPUS.upgrade[this.olympus.level - 1]);
    }
    if (type === 'build') return this.canBuild(cmd, s);
    if (!s) return no('Nothing is built here');
    if (type === 'rebuild') return !s.rubble ? no('It is still standing') : this.fits(r, c) ?? this.pay(rebuildCost(s));
    if (s.rubble) return no('It was destroyed. Rebuild it first');
    if (type === 'sell') return this.resting ? yes() : no('You can only sell between waves');
    if (type === 'repair') return s.building ? no('It is still being built') : s.hp >= s.max ? no('It is not damaged') : this.pay(repairCost(s));
    if (type === 'upgrade') {
      const up = upgradeCost(s);
      if (!up) return no('It is at its highest level');
      if (s.building) return no('It is still being built');
      if (up.fragments > (this.fragments[s.kind] ?? 0)) return no(`Needs ${up.fragments} ${TOWERS[s.kind].name} fragments`);
      return this.pay(up.coins);
    }
    return no('Unknown command');
  }
  pay(cost) { return this.coins >= cost ? yes(cost) : no('Not enough coins'); }
  canBuild({ kind, r, c }, s) {
    if (kind !== 'wall' && !Object.hasOwn(TOWERS, kind)) return no('Unknown building');
    if (!this.grid.free(r, c)) return no('You cannot build here');
    if (s && !s.rubble) return no('Something is already built here');
    if (kind === 'wall' && !this.resting) return no('Walls can only be built between waves');
    if (kind === 'wall' && this.walls >= WALL.limit) return no('Wall limit reached');
    return this.fits(r, c) ?? this.pay(buildCost(kind));
  }
  fits(r, c) { // during a wave a new tower must leave the enemies' way alone
    if (this.resting) return null;
    if (this.enemies.some((e) => Math.abs(e.x - c) < 0.8 && Math.abs(e.z - r) < 0.8)) return no('An enemy is in the way');
    return this.route().route.some(([y, x]) => y === r && x === c) ? no('This would change the enemy route during a wave') : null;
  }

  command(cmd) {
    const res = this.can(cmd); if (!res.ok) return res;
    const { type, kind, r, c } = cmd, s = this.structs.get(key(r, c));
    this.log.push({ tick: this.tick, cmd: { ...cmd } }); this.coins -= res.cost;
    if (type === 'build') { this.raise(this.place(kind, r, c)); this.emit('built', { kind, r, c }); }
    else if (type === 'rebuild') { s.rubble = false; s.hp = s.max; s.cd = s.stun = 0; this.dirty = true; this.raise(s); this.emit('built', { kind: s.kind, r, c }); }
    else if (type === 'sell') { this.coins += sellValue(s); this.structs.delete(key(r, c)); this.dirty = true; this.emit('sold', { r, c }); }
    else if (type === 'repair') { s.hp = s.max; this.emit('repaired', { r, c }); }
    else if (type === 'upgrade') {
      const up = upgradeCost(s); if (up.fragments) this.fragments[s.kind] -= up.fragments;
      s.level++; s.spent += up.coins; const max = maxHp(s.kind, s.level); s.hp += max - s.max; s.max = max; this.emit('upgraded', { r, c, level: s.level });
    } else if (type === 'upgradeBase') {
      const o = this.olympus, max = OLYMPUS.hp[o.level]; o.level++; o.hp += max - o.max; o.max = max; this.emit('upgraded', { base: true, level: o.level });
    } else if (type === 'startWave') { if (this.phase === 'break') this.coins += Math.floor(this.breakT) * EARLY_COIN; this.beginWave(); }
    return res;
  }
  raise(s) { if (!this.resting && s.kind !== 'wall') { s.building = BUILD_SECS; s.hp = Math.round(s.max * BUILDING_HP); } }
  beginWave() {
    this.phase = 'wave'; this.waveT = 0; this.breakT = 0; this.queue = queueFor(this.level, this.wave, this.rand);
    this.emit('waveStart', { wave: this.wave, last: this.wave === this.level.waves.length - 1, weather: this.weather });
  }

  // ---------------------------------------------------------------- time
  step() { // one fixed step of DT seconds
    if (this.over) return;
    this.tick++;
    if (this.phase === 'break') { this.breakT -= DT; if (this.breakT <= 0) this.beginWave(); }
    if (this.phase === 'wave') { this.waveT += DT; while (this.queue.length && this.queue[0].t <= this.waveT) spawn(this, this.queue.shift().type); }
    stepEnemies(this); if (this.over) return;
    stepTowers(this);
    this.enemies = this.enemies.filter((e) => !e.dead);
    if (this.phase === 'wave' && !this.queue.length && !this.enemies.length) this.endWave();
  }
  endWave() {
    const bonus = this.level.bonus[this.wave] ?? 0; this.coins += bonus; this.emit('waveClear', { wave: this.wave, bonus });
    if (this.wave === this.level.waves.length - 1) { this.phase = 'won'; this.emit('won'); return; }
    this.wave++; this.phase = 'break'; this.breakT = this.level.breakSecs;
  }
  get left() { return this.queue.length + this.enemies.length; }
  get boss() { return this.enemies.find((e) => e.type === this.level.boss) ?? null; }
  snapshot() { // plain data: everything another player's screen would need
    const { tick, phase, coins, wave, breakT, waveT, olympus, fragments, kills, queue } = this;
    return { tick, phase, coins, wave, breakT, waveT, olympus: { ...olympus }, fragments: { ...fragments }, kills, queue: queue.slice(), structs: [...this.structs.values()].map((s) => ({ ...s })), enemies: this.enemies.map((e) => ({ ...e })) };
  }

  exportBase() {
    return { olympus: this.olympus.level, structs: [...this.structs.values()].filter((s) => !s.rubble).map(({ kind, r, c, level, spent }) => ({ kind, r, c, level, spent })) };
  }
}
