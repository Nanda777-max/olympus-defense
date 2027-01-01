import test from 'node:test';
import assert from 'node:assert/strict';
import { listen, lineOf, carry } from '../src/ui/input.js';
import { make, build } from './helpers.mjs';
const fake = () => { const on = {}; return { on, addEventListener: (k, f) => { on[k] = f; }, setPointerCapture() {} }; };
const ev = (x, y, more = {}) => ({ button: 0, pointerId: 1, clientX: x, clientY: y, pointerType: 'mouse', preventDefault() {}, ...more });

test('a dragged line is straight, along the longer side, in both directions', () => {
  assert.deepEqual(lineOf({ r: 2, c: 3 }, { r: 3, c: 6 }), [3, 4, 5, 6].map((c) => ({ r: 2, c }))); assert.deepEqual(lineOf({ r: 5, c: 3 }, { r: 3, c: 4 }), [5, 4, 3].map((r) => ({ r, c: 3 }))); assert.deepEqual(lineOf({ r: 1, c: 1 }, { r: 1, c: 1 }), [{ r: 1, c: 1 }]);
});
test('a row of walls skips what is in the way, and ends where coins or the limit end', () => {
  const g = make({ coins: 200 }), row = lineOf({ r: 0, c: 0 }, { r: 0, c: 5 }); build(g, 'archer', 0, 2); g.coins = 13; assert.deepEqual(g.fence(row).cells.map((p) => p.c), [0, 1, 3, 4]); assert.match(g.fence(row).reason, /coins/);
  g.coins = 999; assert.deepEqual(g.fence(row).cells.map((p) => p.c), [0, 1, 3, 4, 5]); assert.equal(g.fence(row).reason, '');
  for (let n = 0, r = 9; r < 13 && g.walls < 38; r++) for (let c = 0; c < 20 && g.walls < 38; c++) if (g.can({ type: 'build', kind: 'wall', r, c }).ok) { build(g, 'wall', r, c); n++; }
  assert.equal(g.fence(row).cells.length, 2); assert.match(g.fence(row).reason, /limit/); g.command({ type: 'startWave' }); assert.equal(g.fence(row).cells.length, 0); assert.match(g.fence(row).reason, /between waves/);
});
test('a row never clears a ruin away without asking', () => { const g = make({ coins: 999 }); build(g, 'archer', 0, 1); g.structs.get('0,1').rubble = true; assert.deepEqual(g.fence(lineOf({ r: 0, c: 0 }, { r: 0, c: 2 })).cells.map((p) => p.c), [0, 2]); });
test('the routes can be seen for a whole row before it is built', () => {
  const g = make({ coins: 999 }), col = lineOf({ r: 0, c: 9 }, { r: 12, c: 9 }), { cells } = g.fence(col), seen = g.plan(cells.map((p) => ({ kind: 'wall', ...p }))); assert.equal(g.walls, 0);
  for (const p of cells) build(g, 'wall', p.r, p.c); assert.deepEqual(seen, g.route());
});
test('a drag draws when something is being drawn, and moves the view when not', () => {
  for (const drawing of [true, false]) {
    const el = fake(), seen = [], view = { pan: () => seen.push('pan'), zoom: () => seen.push('zoom') };
    listen(el, view, { tap: () => seen.push('tap'), hover() {}, leave() {}, draw: { start: () => drawing, move: () => seen.push('move'), end: () => seen.push('end'), cancel: () => seen.push('cancel') } });
    el.on.pointerdown(ev(0, 0)); el.on.pointerup(ev(2, 2)); assert.deepEqual(seen, ['tap']); seen.length = 0; // a small wobble is still a tap
    el.on.pointerdown(ev(0, 0)); el.on.pointermove(ev(40, 0)); el.on.pointerup(ev(40, 0)); assert.deepEqual(seen, drawing ? ['move', 'end'] : ['pan']);
  }
});
test('a second finger drops the drawing and moves the view, and the first finger does not draw again', () => {
  const el = fake(), seen = [], t = { pointerType: 'touch' }; listen(el, { pan: () => seen.push('pan'), zoom() {} }, { tap: () => seen.push('tap'), hover() {}, leave() {}, draw: { start: () => true, move: () => seen.push('move'), end: () => seen.push('end'), cancel: () => seen.push('cancel') } });
  el.on.pointerdown(ev(0, 0, t)); el.on.pointermove(ev(30, 0, t)); el.on.pointerdown(ev(90, 0, { ...t, pointerId: 2 })); el.on.pointermove(ev(40, 0, t)); el.on.pointerup(ev(90, 0, { ...t, pointerId: 2 })); el.on.pointermove(ev(60, 0, t)); el.on.pointerup(ev(60, 0, t));
  assert.deepEqual(seen, ['move', 'cancel', 'pan', 'pan']);
});
test('the right mouse button moves the view and never draws, and a lost pointer cancels', () => {
  const el = fake(), seen = []; listen(el, { pan: () => seen.push('pan') }, { tap: () => seen.push('tap'), hover() {}, leave() {}, draw: { start: () => true, move: () => seen.push('move'), end: () => seen.push('end'), cancel: () => seen.push('cancel') } });
  el.on.pointerdown(ev(0, 0, { button: 2 })); el.on.pointermove(ev(40, 0)); el.on.pointerup(ev(40, 0)); el.on.pointerdown(ev(0, 0, { button: 2 })); el.on.pointerup(ev(0, 0)); assert.deepEqual(seen, ['pan']);
  el.on.pointerdown(ev(0, 0)); el.on.pointermove(ev(40, 0)); el.on.pointercancel(ev(40, 0)); assert.deepEqual(seen, ['pan', 'move', 'cancel']);
});
test('a building is carried from the bar only once it has left the bar', () => {
  const bar = { ...fake(), getBoundingClientRect: () => ({ top: 600 }) }, win = fake(), seen = []; bar.addEventListener = (k, f) => { bar.on[k] = f; }; win.addEventListener = (k, f) => { win.on[k] = f; };
  const button = { dataset: { kind: 'wall' } }, down = (more) => bar.on.pointerdown(ev(50, 650, { target: { closest: () => button }, ...more }));
  carry(bar, win, { start: (k) => seen.push(k), move: (x, y) => seen.push(y), drop: (x, y) => seen.push(`drop ${y}`), cancel: () => seen.push('cancel') });
  down(); win.on.pointermove(ev(90, 640)); win.on.pointerup(ev(90, 640)); assert.deepEqual(seen, []); win.on.pointermove(ev(90, 300)); assert.deepEqual(seen, []); // not pressed
  down(); win.on.pointermove(ev(60, 500)); win.on.pointerup(ev(60, 480)); assert.deepEqual(seen, ['wall', 500, 'drop 480']); seen.length = 0;
  down({ pointerType: 'touch' }); win.on.pointermove(ev(60, 500, { pointerType: 'touch' })); win.on.pointercancel(ev(60, 500)); assert.deepEqual(seen, ['wall', 452, 'cancel']); // drawn above the finger, where it can be seen
});
