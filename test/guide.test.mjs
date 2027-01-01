// The guided first game. The player here does only what the guide says.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lesson, SPOTS } from '../src/ui/guide.js';
import { Game } from '../src/sim/game.js';
import { LEVEL1 } from '../src/data/level1.js';
import { openBox } from '../src/sim/boxes.js';
import { rng } from '../src/sim/rng.js';
import { fresh, load, store, bankWin, startOf, KEY } from '../src/save.js';
import { build, make } from './helpers.mjs';
const disk = () => { let v = null; return { getItem: () => v, setItem: (k, x) => { v = x; } }; }, reload = (s) => { const d = disk(); store(d, s); return load(d); };
function start(seed = 1, save = fresh()) { return { save, g: new Game({ level: LEVEL1, seed, ...startOf(save, LEVEL1, false) }), mode: 'play', tool: null, sel: null, read: new Set(), opened: false, rand: rng(seed) }; }
function obey(p, l) { // one thing the guide asks for
  if (l.button) { p.read.add(l.id); return; } if (l.spot) { assert.ok(p.tool, `${l.id} shows a square with nothing chosen`); assert.ok(build(p.g, p.tool, l.spot.r, l.spot.c).ok, l.id); if (p.tool !== 'wall') p.tool = null; return; } if (/undefined|NaN/.test(l.text)) assert.fail(l.text); if (l.tap) { p.tool = null; p.sel = l.tap; return; }
  const kind = l.at?.match(/data-kind=(\w+)/)?.[1]; if (kind) p.tool = kind; else if (l.at === '#start') { p.tool = p.sel = null; assert.ok(p.g.command({ type: 'startWave' }).ok); } else if (l.at === '#towers') p.mode = 'collection'; else if (l.at === '#colBack') p.mode = 'play';
  else if (l.at === '#openFree') { const b = openBox(p.save.collection, p.rand); p.g.command({ type: 'reward', kind: b.kind, unlock: b.unlocked, fragments: b.fragments }); p.opened = true; } else assert.fail(`${l.id} asks for nothing`);
}
function follow(p, log = []) { for (let i = 0; i < 90000 && !p.g.over; i++) { const l = lesson(p); if (l && log.at(-1) !== l.id) log.push(l.id); if (l && p.g.resting) { obey(p, l); continue; } assert.ok(!p.g.resting, 'the guide leaves the player alone between waves'); p.g.step(); p.g.events.length = 0; } return log; }

test('a new player who only does what the guide says beats Atlas', () => { for (let seed = 1; seed <= 12; seed++) { const p = start(seed); follow(p); assert.equal(p.g.phase, 'won', `seed ${seed}`); assert.ok(p.g.olympus.hp > 300, `seed ${seed}: ${p.g.olympus.hp}`); } });
test('it teaches the goal, towers, walls, upgrades, the start, boxes and the Titan, in that order', () => {
  const log = follow(start()), first = ['goal', 'tower', 'second', 'wall', 'look', 'more', 'start', 'watch', 'boxes', 'open', 'back', 'titan'].map((id) => log.indexOf(id)); assert.ok(first.every((n) => n >= 0), String(first)); assert.deepEqual(first, [...first].sort((a, b) => a - b));
});
test('it follows what the player does, in any order', () => {
  const p = start(); p.read.add('goal'); assert.match(lesson(p).at, /archer/); p.tool = 'archer'; assert.deepEqual(lesson(p).spot, SPOTS[0]); p.tool = null; assert.match(lesson(p).at, /archer/, 'letting go of the tower asks for it again');
  build(p.g, 'archer', 2, 2); build(p.g, 'archer', 2, 3); build(p.g, 'wall', 3, 3); assert.equal(lesson(p).id, 'look'); p.read.add('look'); assert.equal(lesson(p).id, 'more'); p.g.coins = 10; assert.equal(lesson(p).id, 'start'); p.g.command({ type: 'sell', r: 2, c: 2 }); p.g.coins = 60; assert.equal(lesson(p).id, 'second');
});
test('it never points at a square that is taken', () => { const p = start(); p.read.add('goal'); p.tool = 'archer'; build(p.g, 'wall', SPOTS[0].r, SPOTS[0].c); assert.deepEqual(lesson(p).spot, SPOTS[1]); p.g.coins = 5000; for (const s of SPOTS) build(p.g, 'archer', s.r, s.c); build(p.g, 'wall', 3, 3); p.read.add('look'); assert.equal(lesson(p).id, 'start'); });
test('a player without the coins for a step is not stuck on it', () => { const p = start(); p.read.add('goal'); build(p.g, 'archer', 5, 15); p.g.coins = 1; p.read.add('look'); assert.equal(lesson(p).id, 'start'); });
test('no boxes left: the box lesson is skipped', () => { const p = start(); p.g.phase = 'break'; p.g.wave = 1; p.save.collection.boxes = 0; assert.notEqual(lesson(p).id, 'boxes'); p.mode = 'collection'; assert.equal(lesson(p).id, 'back'); });
test('it is silent in other screens, in later waves and when the game is over', () => { const p = start(); p.mode = 'paused'; assert.equal(lesson(p), null); p.mode = 'play'; p.g.phase = 'wave'; p.g.wave = 2; assert.equal(lesson(p), null); p.g.phase = 'lost'; assert.equal(lesson(p), null); });
test('a save remembers the guide: on for a new player and after a loss, off after a win or a skip', () => {
  let s = fresh(); assert.equal(s.guided, false); s = reload(s); assert.equal(s.guided, false); bankWin(s, make()); assert.equal(s.guided, true); assert.deepEqual(reload(s), s); s = fresh(); s.guided = true; assert.equal(reload(s).guided, true);
});
test('a player who won before there was a guide is not shown it', () => { for (const [wins, guided] of [[1, true], [0, false]]) { const s = fresh(); delete s.guided; s.wins = wins; const d = disk(); d.setItem(KEY, JSON.stringify(s)); assert.equal(load(d).guided, guided); } });
