// What the win screen lists.
import test from 'node:test';
import assert from 'node:assert/strict';
import { prizesOf } from '../src/ui/prizes.js';
import { fresh, bankWin } from '../src/save.js';
import { make } from './helpers.mjs';
const win = (s, today, part = 1) => { const g = make(); g.olympus.hp = g.olympus.max * part; return prizesOf(bankWin(s, g, false, today)); };
test('a first win shows laurels, the reward box and the Titan Chest', () => { const list = win(fresh(), 100, 0.4); assert.deepEqual(list.map((p) => p.id), ['laurels', 'box', 'chest']); assert.equal(list[0].title, '+14 laurels'); assert.match(list[0].note, /12 for the first win, 2 for/); assert.match(list[2].note, /Atlas/); });
test('a later win shows only what it paid, and nothing once the day is paid', () => { const s = fresh(); win(s, 100); assert.deepEqual(win(s, 100), []); assert.deepEqual(win(s, 101).map((p) => p.title), ['+4 laurels']); const [late] = win(s, 104); assert.equal(late.title, '+12 laurels'); assert.match(late.note, /3 days/); });
