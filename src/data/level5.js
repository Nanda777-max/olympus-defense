// # rock, G west gate, N north gate, H south gate, O Olympus, . free. The open field of level 4 with all three gates of the campaign.
export const LEVEL5 = {
  id: 5, name: 'The Storm',
  map: [
    '.......N............',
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
  coins: 300, breakSecs: 30,
  tough: 3.8, // health of everyone but Typhon himself, compared with level 1
  theft: { wave: 5, first: 6, every: 10 }, // in the break before this wave (counted from 0) the lightning is stolen. Seconds to the first bolt of that wave, and between bolts
  // gate 2 is the north gate, gate 3 the south gate. Each opens in the first wave that uses it
  waves: [
    [{ type: 'infantry', n: 18, gap: 0.65, at: 0 }, { type: 'fast', n: 10, gap: 0.5, at: 6 }],
    [{ type: 'infantry', n: 12, gap: 0.7, at: 0 }, { type: 'infantry', n: 12, gap: 0.7, at: 4, gate: 2 }, { type: 'karkinos', n: 4, gap: 2, at: 6, gate: 2 }],
    [{ type: 'heavy', n: 6, gap: 1.6, at: 0 }, { type: 'wind', n: 8, gap: 0.8, at: 5, gate: 2 }, { type: 'fast', n: 12, gap: 0.45, at: 8, gate: 3 }],
    [{ type: 'hydra', n: 4, gap: 2.5, at: 0 }, { type: 'infantry', n: 12, gap: 0.7, at: 3, gate: 3 }, { type: 'siege', n: 4, gap: 2, at: 6, gate: 2 }],
    [{ type: 'infantry', n: 14, gap: 0.7, at: 0 }, { type: 'hydra', n: 2, gap: 3, at: 2, gate: 3 }, { type: 'heavy', n: 4, gap: 1.8, at: 4 }, { type: 'wind', n: 6, gap: 0.8, at: 8, gate: 2 }],
    [{ type: 'siege', n: 4, gap: 1.8, at: 0, gate: 2 }, { type: 'heavy', n: 4, gap: 1.6, at: 3 }, { type: 'fast', n: 12, gap: 0.45, at: 4, gate: 3 }, { type: 'harpy', n: 10, gap: 0.5, at: 6, gate: 2 }, { type: 'hydra', n: 2, gap: 3, at: 8, gate: 3 }, { type: 'wind', n: 4, gap: 0.8, at: 14, gate: 2 }],
    [{ type: 'infantry', n: 10, gap: 0.8, at: 0, gate: 2 }, { type: 'typhon', n: 1, gap: 1, at: 5 }, { type: 'heavy', n: 3, gap: 2, at: 8, gate: 3 }, { type: 'harpy', n: 6, gap: 0.8, at: 12, gate: 3 }, { type: 'siege', n: 8, gap: 2, at: 9, gate: 2 }, { type: 'heavy', n: 4, gap: 2, at: 10, gate: 2 }],
  ],
  bonus: [80, 90, 100, 120, 130, 140, 0],
  boss: 'typhon',
  events: {},
  // said before each wave
  notes: [
    'The last battle comes from three sides. This wave is from the west only, then the north gate opens, then the south gate. Moving is free, so spread your towers now: every side needs some, close to Olympus.',
    'The north gate opens in this wave: crabs and soldiers from the north, soldiers from the west. Put towers on the north side now.',
    'The south gate opens too: runners from the south, heavies from the west. Storm winds from the north blow every tower they fly past off aim, so do not build in one straight line.',
    'Siege rams from the north break through walls, so put towers on the north side. Hydras come from the west, soldiers from the south. Kill a Hydra and two heads crawl on, unless she is on fire.',
    'All three sides: soldiers and heavies from the west, storm winds from the north, Hydras from the south. Cover the side where you have the fewest towers.',
    'Typhon has stolen the lightning! Bolts will strike your towers and jump up to 2 squares. Move your best towers 3 squares apart. Rams and harpies come from the north, runners and Hydras from the south, heavies from the west.',
    'Typhon comes from the west, then the north, then straight at Olympus from the south. Rams and heavies march from the north, so make that side strong. Shoot Delphyne in the south to win the lightning back.',
  ],
  // said after losing in each wave. The last wave has one line for each part of the fight
  tips: [
    'This wave comes from the west only. Move towers from the south to the west side before you start. Moving is free.',
    'The north gate is open now. Put towers where the northern route meets the western one.',
    'Runners come from the south and storm winds from the north. Keep towers on both sides, and not all in one straight line.',
    'Rams from the north walk through your walls, so only towers stop them. A Hydra leaves two heads: keep towers near Olympus for them.',
    'Three gates are open. Put your towers near Olympus, where all three routes meet.',
    'The stolen lightning jumps between towers up to 2 squares apart. Move your best towers 3 squares away from each other, and keep some on the north side for the rams.',
    ['Typhon starts in the west while rams and heavies come from the north. Move towers to the north side of Olympus, and keep a long maze in the west.', 'Shoot Delphyne down to win the lightning back. She walks in from the south while Typhon comes from the north, so cover both sides.', 'At the end Typhon walks straight at Olympus from the south, through walls. Put your strongest towers near that line, and not all in one place.'],
  ],
  rewardBoxes: 1, replayCoins: 20,
};
