// One level from start to finish. No drawing and no clock, so it also runs in Node.
// The screen reads this state, sends commands, and drains `events`.
import { TOWERS, KINDS } from '../data/towers.js';
import { ENEMIES } from '../data/enemies.js';
import { BOX } from '../data/boxes.js';
import { WALL, OLYMPUS, PRICES, BUILD_SECS, BUILDING_HP, MEND_SECS, EARLY_COIN } from '../data/economy.js';
import { Grid, key } from './grid.js';
import { rng } from './rng.js';
import { queueFor } from './waves.js';
import { spawn, stepEnemies } from './enemies.js';
import { stepTowers, stepShades, mendOlympus } from './combat.js';
import { stepBelly, giveStone, steal, resetBolt, stepBolts } from './bosses.js';
import { buildCost, maxHp, upgradeCost, repairCost, sellValue, rebuildCost } from './economy.js';

export const DT = 1 / 30;
const no = (reason) => ({ ok: false, reason }), yes = (cost = 0) => ({ ok: true, cost });

export class Game {
  constructor({ level, seed = 1, fragments = {}, base = null, unlocked = KINDS, paysBoxes = true, boxStock = BOX.perLevel }) {
    this.level = level; this.grid = new Grid(level.map); this.rand = rng(seed);
    this.tick = 0; this.phase = 'prep'; this.coins = level.coins; this.wave = 0; this.breakT = 0; this.waveT = 0;
    this.fragments = { ...fragments }; this.unlocked = new Set(unlocked); this.used = {}; this.earned = 0; this.paysBoxes = paysBoxes; this.boxSpent = 0; this.boxStock = boxStock; this.shades = []; this.structs = new Map(); this.enemies = []; this.queue = []; this.events = []; this.log = [];
    this.belly = []; this.landing = []; this.stones = level.stones ?? 0; // towers that Cronus swallowed, towers on their way back, and Rhea's stone
    this.stolen = false; this.prize = false; this.bolt = null; // Typhon has the lightning, the temple throws it after it was won back, and the next stolen bolt
    this.uid = 1; this.met = new Set(); this.kills = 0; this.dirty = true;
    const lv = base?.olympus ?? 1, hp = OLYMPUS.hp[lv - 1]; this.olympus = { hp, max: hp, level: lv, cd: 0 };
    for (const s of base?.structs ?? []) { // home: what the saved base holds, so a replay can save where things stand and nothing else
      if (this.grid.free(s.r, s.c)) { this.place(s.kind, s.r, s.c, s.level, s.spent).home = { r: s.r, c: s.c }; continue; }
      const n = s.kind === 'wall' ? 0 : PRICES.fragments.slice(0, s.level - 1).reduce((a, b) => a + b, 0); this.coins += s.spent; if (n) { this.fragments[s.kind] = (this.fragments[s.kind] || 0) + n; this.used[s.kind] = (this.used[s.kind] || 0) - n; } this.emit('cleared', { kind: s.kind, coins: s.spent, gate: this.grid.at(s.r, s.c) !== '#' }); // a gate or a rock of this level stands here
    }
  }
  get over() { return this.phase === 'won' || this.phase === 'lost'; }
  get resting() { return this.phase === 'prep' || this.phase === 'break'; }
  get weather() { return this.phase === 'wave' ? this.level.events?.[this.wave] ?? null : null; }
  get forecast() { return this.resting ? this.level.events?.[this.wave] ?? null : null; }
  get boxCoins() { return !this.paysBoxes ? 0 : Math.max(0, Math.floor(Math.min(this.coins, this.earned - this.boxSpent))); } // the starting coins cannot buy boxes
  get walls() { let n = 0; for (const s of this.structs.values()) if (s.kind === 'wall') n++; return n; }

  get all() { return [...this.structs.values(), ...this.belly, ...this.landing]; } // everything the base owns, also what is not standing right now
  away(r, c) { return [...this.belly, ...this.landing].some((s) => s.r === r && s.c === c); }
  crowded(r, c) { return this.enemies.some((e) => !e.dead && !ENEMIES[e.type].fly && Math.abs(e.x - c) < 0.8 && Math.abs(e.z - r) < 0.8); }

  place(kind, r, c, level = 1, spent = buildCost(kind)) {
    const max = maxHp(kind, level), s = { id: this.uid++, kind, r, c, level, hp: max, max, spent, cd: 0, stun: 0, building: 0, mend: 0, rubble: false, shield: 0, shots: 0, rage: 0 };
    this.structs.set(key(r, c), s); this.dirty = true; return s;
  }
  earn(n) { this.coins += n; this.earned += n; }
  emit(type, data = {}) { this.events.push({ type, ...data }); }

  // ---------------------------------------------------------------- ways through the field
  field(mode) {
    if (this.dirty) { this.fields = {}; this.dirty = false; this.version = (this.version || 0) + 1; }
    return this.fields[mode] ??= this.grid.field(mode, this.structs);
  }
  get gates() { return this.grid.gates.filter((g, i) => !i || this.level.waves.slice(0, this.wave + 1).some((w) => w.some((q) => q.gate === i + 1))); } // those open by this wave
  ways(field, structs) { // one route from each open gate. The first is also given by itself
    const routes = this.gates.map((g) => { const open = this.grid.route('open', structs, field('open'), g); return open ? { route: open, sealed: false } : { route: this.grid.route('breach', structs, field('breach'), g), sealed: true }; });
    const closed = routes.filter((w) => w.sealed).length; return { route: routes[0].route, sealed: closed > 0, closed, routes };
  }
  route() { return this.ways((mode) => this.field(mode), this.structs); }
  preview(kind, r, c, from = null) { return this.plan([{ kind, r, c }], from); } // the routes if this were built here, or moved here
  plan(pieces, from = null) { // the same for several at once
    const trial = new Map(this.structs), made = {}; if (from) trial.delete(key(...from)); for (const { kind, r, c } of pieces) trial.set(key(r, c), { kind, hp: maxHp(kind, 1) });
    return this.ways((mode) => made[mode] ??= this.grid.field(mode, trial), trial);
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
    if (type === 'buyBox') return !this.resting ? no('Boxes can only be opened between waves') : !this.paysBoxes ? no('You have won this level before, so a replay with your saved base sells no boxes') : this.boxStock < 1 ? no(`You have bought all ${BOX.perLevel} boxes this level sells`) : this.coins < BOX.price ? no('Not enough coins') : this.boxCoins < BOX.price ? no(`Earn ${BOX.price - this.boxCoins} more coins from kills and waves`) : yes(BOX.price);
    if (type === 'reward') return Object.hasOwn(TOWERS, cmd.kind) ? yes() : no('Unknown tower'); // what the box held
    if (type === 'stone') return this.stones < 1 ? no('You have no stone') : !this.boss?.marks ? no('Cronus only takes the stone while he wants a tower') : yes();
    if (!s && this.away(r, c)) return no('Cronus has swallowed the tower that stands here');
    if (type === 'build') return this.canBuild(cmd, s);
    if (!s) return no('Nothing is built here');
    if (type === 'rebuild') return !s.rubble ? no('It is still standing') : this.fits(r, c) ?? this.pay(rebuildCost(s));
    if (s.rubble) return no('It was destroyed. Rebuild it first');
    if (type === 'sell') return this.resting ? yes() : no('You can only sell between waves');
    if (type === 'move') {
      if (!this.resting) return no('You can only move things between waves');
      if (!this.grid.free(cmd.tr, cmd.tc)) return no('You cannot build here');
      return this.structs.has(key(cmd.tr, cmd.tc)) || this.away(cmd.tr, cmd.tc) ? no('Something is already here') : yes();
    }
    if (type === 'repair') return s.building ? no('It is still being built') : s.mend > 0 ? no('It is being repaired') : s.hp >= s.max ? no('It is not damaged') : this.pay(repairCost(s));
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
  fence(line) { // which squares of a dragged row get a wall, and why the others do not. Ruins are left alone
    const why = (p) => this.can({ type: 'build', kind: 'wall', ...p }), open = line.filter((p) => !this.structs.has(key(p.r, p.c)) && this.grid.free(p.r, p.c)), ok = open.filter((p) => why(p).ok), coins = Math.floor(this.coins / WALL.cost), left = WALL.limit - this.walls, cells = ok.slice(0, Math.min(coins, left));
    return { cells, reason: cells.length === open.length ? (open.length ? '' : 'Nothing can be built here') : ok.length < open.length ? why(open.find((p) => !why(p).ok)).reason : left <= coins ? 'Wall limit reached' : 'Not enough coins' };
  }
  canBuild({ kind, r, c }, s) {
    if (kind !== 'wall' && !Object.hasOwn(TOWERS, kind)) return no('Unknown building');
    if (kind !== 'wall' && !this.unlocked.has(kind)) return no(`${TOWERS[kind].name} is not unlocked yet`);
    if (!this.grid.free(r, c)) return no('You cannot build here');
    if (s && !s.rubble) return no('Something is already built here');
    if (kind === 'wall' && !this.resting) return no('Walls can only be built between waves');
    if (kind === 'wall' && this.walls >= WALL.limit) return no('Wall limit reached');
    return this.fits(r, c) ?? this.pay(buildCost(kind));
  }
  fits(r, c) { // during a wave a new tower must leave the enemies' way alone
    if (this.resting) return null;
    if (this.enemies.some((e) => Math.abs(e.x - c) < 0.8 && Math.abs(e.z - r) < 0.8)) return no('An enemy is in the way');
    return this.route().routes.some((w) => w.route.some(([y, x]) => y === r && x === c)) ? no('This would change the enemy route during a wave') : null;
  }

  command(cmd) {
    const res = this.can(cmd); if (!res.ok) return res;
    const { type, kind, r, c } = cmd, s = this.structs.get(key(r, c));
    this.log.push({ tick: this.tick, cmd: { ...cmd } }); this.coins -= res.cost;
    if (type === 'build') { this.raise(this.place(kind, r, c)); this.emit('built', { kind, r, c }); }
    else if (type === 'rebuild') { s.rubble = false; s.hp = s.max; s.cd = s.stun = s.mend = 0; this.dirty = true; this.raise(s); this.emit('built', { kind: s.kind, r, c }); }
    else if (type === 'sell') { this.coins += sellValue(s); this.structs.delete(key(r, c)); this.dirty = true; this.emit('sold', { r, c }); }
    else if (type === 'move') { this.structs.delete(key(r, c)); s.r = cmd.tr; s.c = cmd.tc; this.structs.set(key(s.r, s.c), s); this.dirty = true; this.emit('moved', { r: s.r, c: s.c }); }
    else if (type === 'repair') { if (this.resting) s.hp = s.max; else s.mend = s.max - s.hp; this.emit('repaired', { r, c }); }
    else if (type === 'upgrade') {
      const up = upgradeCost(s); if (up.fragments) { this.fragments[s.kind] -= up.fragments; this.used[s.kind] = (this.used[s.kind] || 0) + up.fragments; }
      s.level++; s.spent += up.coins; const max = maxHp(s.kind, s.level); s.hp += max - s.max; s.max = max; this.emit('upgraded', { r, c, level: s.level });
    } else if (type === 'upgradeBase') {
      const o = this.olympus, max = OLYMPUS.hp[o.level]; o.level++; o.hp += max - o.max; o.max = max; this.emit('upgraded', { base: true, level: o.level });
    } else if (type === 'startWave') { if (this.phase === 'break') this.earn(Math.floor(this.breakT) * EARLY_COIN); this.beginWave(); }
    else if (type === 'stone') giveStone(this);
    else if (type === 'buyBox') { this.boxSpent += res.cost; this.boxStock--; }
    else if (type === 'reward') { if (cmd.unlock) this.unlocked.add(kind); this.fragments[kind] = (this.fragments[kind] || 0) + (cmd.fragments || 0); }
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
    if (this.phase === 'wave') { this.waveT += DT; while (this.queue.length && this.queue[0].t <= this.waveT) { const { type, gate, extra } = this.queue.shift(); spawn(this, type, this.grid.gates[gate - 1], extra); } }
    stepEnemies(this); if (this.over) return; if (this.stolen && this.phase === 'wave') stepBolts(this);
    this.stepRepairs(DT); stepTowers(this); stepShades(this);
    this.enemies = this.enemies.filter((e) => !e.dead); if (this.belly.length || this.landing.length) stepBelly(this);
    if (this.phase === 'wave' && !this.queue.length && !this.enemies.length) this.endWave();
  }
  stepRepairs(secs) { // `mend` is the health a repair still has to give back
    for (const s of this.structs.values()) if (s.mend > 0) { if (s.rubble) { s.mend = 0; continue; } const n = Math.min(s.mend, (s.max / MEND_SECS) * secs); s.mend -= n; s.hp = Math.min(s.max, s.hp + n); if (s.mend < 1e-6) s.mend = 0; }
  }
  endWave() {
    stepBelly(this, true); this.stepRepairs(MEND_SECS);
    const bonus = this.level.bonus[this.wave] ?? 0; this.earn(bonus); this.shades = []; mendOlympus(this); this.emit('waveClear', { wave: this.wave, bonus });
    if (this.wave === this.level.waves.length - 1) { this.phase = 'won'; this.emit('won'); return; }
    this.wave++; this.phase = 'break'; this.breakT = this.level.breakSecs; if (this.level.theft?.wave === this.wave) steal(this); else if (this.stolen) resetBolt(this);
  }
  get left() { return this.queue.length + this.enemies.length; }
  get boss() { return this.enemies.find((e) => e.type === this.level.boss) ?? null; }
  get mini() { return this.enemies.find((e) => ENEMIES[e.type].mini) ?? null; }
  snapshot() { // plain data: everything another player's screen would need
    const { tick, phase, coins, earned, boxSpent, boxStock, wave, breakT, waveT, olympus, fragments, kills, queue } = this;
    return { tick, phase, coins, earned, boxSpent, boxStock, unlocked: [...this.unlocked], shades: this.shades.map((s) => ({ ...s })), wave, breakT, waveT, olympus: { ...olympus }, fragments: { ...fragments }, kills, stones: this.stones, stolen: this.stolen, prize: this.prize, bolt: this.bolt && { ...this.bolt }, belly: this.belly.map((s) => ({ ...s })), landing: this.landing.map((s) => ({ ...s })), queue: queue.slice(), structs: [...this.structs.values()].map((s) => ({ ...s })), enemies: this.enemies.map((e) => ({ ...e })) };
  }

  exportBase() { // ruins come back repaired
    return { olympus: this.olympus.level, structs: this.all.map(({ kind, r, c, level, spent }) => ({ kind, r, c, level, spent })) };
  }
}
