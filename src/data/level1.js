// # rock, G gate, O Olympus, . free
export const LEVEL1 = {
  id: 1, name: 'The Sky Bearer',
  map: [
    '....................',
    '.....#..............',
    '.....#......##......',
    '....................',
    '.........#..........',
    '.................OOO',
    'G................OOO',
    '.................OOO',
    '.........#..........',
    '....................',
    '...##.......#.......',
    '............#.......',
    '....................'],
  coins: 300, breakSecs: 30,
  // at = seconds after the wave starts, gap = seconds between two of them
  waves: [
    [{ type: 'infantry', n: 10, gap: 0.9, at: 0 }],
    [{ type: 'infantry', n: 10, gap: 0.9, at: 0 }, { type: 'fast', n: 8, gap: 0.6, at: 6 }],
    [{ type: 'infantry', n: 12, gap: 0.9, at: 0 }, { type: 'fast', n: 6, gap: 0.6, at: 8 }, { type: 'heavy', n: 4, gap: 2, at: 5 }, { type: 'siege', n: 2, gap: 3, at: 10 }],
    [{ type: 'infantry', n: 8, gap: 0.9, at: 0 }, { type: 'siege', n: 3, gap: 3, at: 4 }, { type: 'atlas', n: 1, gap: 1, at: 8 }],
  ],
  bonus: [40, 60, 80, 0],
  boss: 'atlas',
  events: { 2: 'storm' },
  // said after losing in each wave
  tips: [null, null, null, 'Atlas ignores mazes. Put strong towers near the straight line to Olympus.'],
  rewardBoxes: 1,   // for the first win only. Beating the boss for the first time also gives the Titan Chest
  replayCoins: 20,  // what a win with the saved base pays, as that base wins almost by itself
};
