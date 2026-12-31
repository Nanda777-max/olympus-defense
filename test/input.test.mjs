import test from 'node:test';
import assert from 'node:assert/strict';
import { Tap } from '../src/ui/input.js';
test('a tap counts, a drag and a pinch do not', () => {
  const t = new Tap({ slop: 10 });
  t.down(1, 100, 100); assert.deepEqual(t.up(1, 104, 103), { x: 104, y: 103 });
  t.down(1, 100, 100); t.move(1, 140, 100); t.move(1, 100, 100); assert.equal(t.up(1, 100, 100), null);
  t.down(1, 100, 100); t.down(2, 200, 100); assert.equal(t.up(2, 200, 100), null); assert.equal(t.up(1, 100, 100), null);
  t.down(1, 100, 100); assert.deepEqual(t.up(1, 100, 100), { x: 100, y: 100 });
});
test('a cancelled touch is never a tap', () => { const t = new Tap(); t.down(1, 5, 5); t.cancel(1); assert.equal(t.up(1, 5, 5), null); });
