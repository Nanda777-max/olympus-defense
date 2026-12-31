// # rock, G west gate, N north gate, O Olympus, . free. Rocks block the middle of the field of level 1, and the south gate of level 2 is buried.
// No square is free here that is not free in level 1, so a base saved here still fits there.
export const LEVEL3 = {
  id: 3, name: 'The Father of the Sun',
  map: [
    '.......N............',
    '.....#..............',
    '.....#......##......',
    '....................',
    '.........#..........',
    '.........#.......OOO',
    'G........#.......OOO',
    '.........#.......OOO',
    '.........#..........',
    '....................',
    '...##.......#.......',
    '............#.......',
    '.........#..........'],
  coins: 300, breakSecs: 30,
  tough: 1.4, // health of everyone but the Titan himself, compared with level 1
  omen: 3,    // from the break before this wave (counted from 0) the ground shows where Hyperion will stand at Dawn
  waves: [
    [{ type: 'infantry', n: 12, gap: 0.8, at: 0 }, { type: 'infantry', n: 10, gap: 0.8, at: 3, gate: 2 }, { type: 'fast', n: 8, gap: 0.6, at: 9, gate: 2 }],
    [{ type: 'heavy', n: 5, gap: 2, at: 0 }, { type: 'infantry', n: 12, gap: 0.8, at: 2 }, { type: 'ker', n: 8, gap: 0.9, at: 10, gate: 2 }],
    [{ type: 'empousa', n: 8, gap: 1.4, at: 0 }, { type: 'fast', n: 12, gap: 0.5, at: 6, gate: 2 }, { type: 'siege', n: 4, gap: 2, at: 10, gate: 2 }],
    [{ type: 'heavy', n: 5, gap: 2, at: 0 }, { type: 'empousa', n: 6, gap: 1.4, at: 4, gate: 2 }, { type: 'siege', n: 3, gap: 2.5, at: 10, gate: 2 }, { type: 'ker', n: 8, gap: 0.8, at: 16 }],
    [{ type: 'hyperion', n: 1, gap: 1, at: 4 }, { type: 'infantry', n: 10, gap: 0.9, at: 0 }, { type: 'empousa', n: 4, gap: 1.5, at: 12, gate: 2 }, { type: 'heavy', n: 3, gap: 2, at: 16, gate: 2 }],
  ],
  bonus: [100, 130, 160, 200, 0],
  boss: 'hyperion',
  events: {},
  // said before each wave
  notes: [
    'Rocks fill the middle now, and the south gate is buried. Enemies come from the west and from a new gate in the north.',
    'Keres come next. They fly to wounded towers. Repair a tower and they leave it alone.',
    'Empousae come next. Towers only see through their disguise from 2 squares away, so put some right beside the route.',
    'Everything at once. The rose mark on the route shows where Hyperion will stand at his first Dawn.',
    'Hyperion heals at Dawn, on the rose mark. Hit him hard there to stop it. In the Moon, only towers inside his ring can hurt him.',
  ],
  // said after losing in each wave
  tips: [
    'The north gate is open from the start. Put towers where both routes meet, near Olympus.',
    'Keres only hurt towers that are below 80% health. Repair during the wave, or build Hestia.',
    'Towers see an Empousa only from 2 squares away. Put some right beside the route.',
    'Repair before the Keres arrive, and keep a few towers right beside the route for the Empousae.',
    'Plan for his first Dawn. Build your strongest towers around the rose mark, repair them while the Moon hides him, and hit him hard at Dawn.',
  ],
  rewardBoxes: 1, replayCoins: 20,
};
