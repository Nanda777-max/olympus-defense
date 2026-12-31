// The exact chance of holding a Legendary after each box, worked out state by state with no random numbers.
// share = 1 counts any Legendary, 1/3 counts one named Legendary. Run this file to print the table.
import { ODDS, PITY } from '../src/data/boxes.js';
export function chanceBy(n, share = 1, pity = PITY) {
  let states = new Map([['0,0', 1]]), hit = 0; const by = [0];
  for (let i = 1; i <= n; i++) {
    const next = new Map(), add = (k, p) => p && next.set(k, (next.get(k) || 0) + p);
    for (const [k, p] of states) {
      const [e, l] = k.split(',').map(Number), sure = l >= pity.legendary, epic = !sure && e >= pity.epic, both = ODDS.epic + ODDS.legendary;
      const L = sure ? 1 : ODDS.legendary / (epic ? both : 100), E = sure ? 0 : ODDS.epic / (epic ? both : 100);
      hit += p * L * share; add('0,0', p * L * (1 - share)); add(`0,${l + 1}`, p * E); add(`${e + 1},${l + 1}`, p * (1 - L - E));
    }
    states = next; by.push(hit);
  }
  return by;
}
// How the first Legendary comes: by plain luck, by the Epic guarantee, or by the 30-box guarantee.
export function firstBy(pity = PITY) {
  let states = new Map([['0,0', 1]]); const by = { luck: 0, epic: 0, sure: 0 }, both = ODDS.epic + ODDS.legendary;
  for (let i = 1; i <= pity.legendary + 1; i++) {
    const next = new Map(), add = (k, p) => p && next.set(k, (next.get(k) || 0) + p);
    for (const [k, p] of states) { const [e, l] = k.split(',').map(Number), way = l >= pity.legendary ? 'sure' : e >= pity.epic ? 'epic' : 'luck', L = way === 'sure' ? 1 : ODDS.legendary / (way === 'epic' ? both : 100), E = way === 'sure' ? 0 : ODDS.epic / (way === 'epic' ? both : 100); by[way] += p * L; add(`0,${l + 1}`, p * E); add(`${e + 1},${l + 1}`, p * (1 - L - E)); }
    states = next;
  }
  return by;
}
export const average = (chances) => chances.reduce((a, x) => a + 1 - x, 0); // boxes until the first one. A Legendary resets both counters, so 1 / average is also the long-run rate
if (process.argv[1]?.endsWith('odds.mjs')) { const w = firstBy(), pc = (x) => `${(x * 100).toFixed(1)}%`; console.log(`first Legendary: plain luck ${pc(w.luck)}, the Epic guarantee ${pc(w.epic)}, the 30-box guarantee ${pc(w.sure)}`); }
if (process.argv[1]?.endsWith('odds.mjs')) for (const [name, share, pity] of [['no guarantees', 1, { epic: 1e9, legendary: 1e9 }], ['only the 30-box guarantee', 1, { epic: 1e9, legendary: PITY.legendary }], ['the game: any Legendary', 1, PITY], ['the game: one named Legendary', 1 / 3, PITY]]) {
  const b = chanceBy(900, share, pity); console.log(name.padEnd(30), `by box 10: ${(b[10] * 100).toFixed(1)}%  by 22: ${(b[22] * 100).toFixed(1)}%  by 30: ${(b[30] * 100).toFixed(1)}%  half of players by box ${b.findIndex((x) => x >= 0.5)}, 90% by ${b.findIndex((x) => x >= 0.9)}, average ${average(b).toFixed(1)}, long run ${(100 / average(b)).toFixed(2)}% a box`);
}
