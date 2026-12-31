// # rock, G west gate, H south gate, O Olympus, . free. The field of level 1 with one square changed, so a saved base fits.
export const LEVEL2 = {
  id: 2, name: 'The Piercer',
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
    '.........H..........'],
  coins: 250, breakSecs: 30,
  tough: 1.1, // health of everyone but the Titan himself, compared with level 1
  // gate 2 is the south gate. It opens in the first wave that uses it
  waves: [
    [{ type: 'infantry', n: 14, gap: 0.8, at: 0 }, { type: 'fast', n: 6, gap: 0.6, at: 6 }],
    [{ type: 'infantry', n: 10, gap: 0.8, at: 0 }, { type: 'infantry', n: 10, gap: 0.7, at: 4, gate: 2 }, { type: 'fast', n: 6, gap: 0.6, at: 9, gate: 2 }],
    [{ type: 'harpy', n: 12, gap: 0.7, at: 3 }, { type: 'infantry', n: 12, gap: 0.8, at: 0 }, { type: 'heavy', n: 3, gap: 2, at: 6, gate: 2 }],
    [{ type: 'heavy', n: 5, gap: 1.8, at: 0 }, { type: 'siege', n: 4, gap: 2, at: 5, gate: 2 }, { type: 'fast', n: 10, gap: 0.5, at: 8, gate: 2 }, { type: 'harpy', n: 8, gap: 0.6, at: 12, gate: 2 }],
    [{ type: 'iapetus', n: 1, gap: 1, at: 4 }, { type: 'infantry', n: 10, gap: 0.9, at: 0 }, { type: 'harpy', n: 6, gap: 0.9, at: 14, gate: 2 }, { type: 'heavy', n: 3, gap: 2, at: 8, gate: 2 }],
  ],
  bonus: [60, 80, 100, 120, 0],
  boss: 'iapetus',
  events: {},
  // said before each wave
  notes: [
    'Your base from before still stands. From wave 2, enemies also come through a gate in the south.',
    'The south gate opens in this wave. The way from there is shorter.',
    'Harpies come next. They fly over walls and steal coins until you shoot them down. Ares cannot reach them.',
    'Everything at once: rams and runners from the south, harpies above.',
    'Prometheus warns you: his father Iapetus throws a spear through everything in a line. Do not let your towers stand in a row.',
  ],
  // said after losing in each wave
  tips: [
    null,
    'Enemies from the south gate have a shorter way. Put towers where both routes meet.',
    'Harpies fly over your maze. Put towers that can hit them near Olympus. Ares cannot.',
    'Rams ignore the maze and harpies fly over it. Strong towers near Olympus reach both.',
    'Spread your towers, so that one spear cannot hit several. Shoot Menoetius first: while he lives, Iapetus takes 40% less damage.',
  ],
  rewardBoxes: 1, replayCoins: 20,
};
