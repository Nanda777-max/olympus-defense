// The jackpot spin: gods roll past, slow down, and stop on the reward, which was drawn and saved before.
// What rolls past is only for show, but it follows the real odds, so it never pretends a Legendary was close.
import { rollKind } from '../sim/boxes.js';
export const LAND = 34, AFTER = 5;
export const strip = (got, rand = Math.random) => Array.from({ length: LAND + 1 + AFTER }, (_, i) => (i === LAND ? got.kind : rollKind(rand, got.forced).kind));
