// # rock, G west gate, H south gate, O Olympus, . free. The field of level 2: the rocks of level 3 are gone and its north gate is shut.
import { LEVEL2 } from './level2.js';
export const LEVEL4 = {
  id: 4, name: 'The Devourer', map: LEVEL2.map,
  coins: 300, breakSecs: 30,
  tough: 2.1, // health of everyone but the Titan himself, compared with level 1
  stones: 1,  // Rhea's stone: once in this level Cronus swallows it in place of a tower
  waves: [
    [{ type: 'infantry', n: 16, gap: 0.7, at: 0 }, { type: 'fast', n: 8, gap: 0.5, at: 6 }],
    [{ type: 'infantry', n: 12, gap: 0.7, at: 0 }, { type: 'karkinos', n: 4, gap: 2, at: 3, gate: 2 }, { type: 'fast', n: 8, gap: 0.5, at: 10, gate: 2 }],
    [{ type: 'heavy', n: 6, gap: 1.6, at: 0 }, { type: 'infantry', n: 12, gap: 0.7, at: 3, gate: 2 }, { type: 'harpy', n: 10, gap: 0.6, at: 6 }],
    [{ type: 'infantry', n: 14, gap: 0.7, at: 0 }, { type: 'kampe', n: 1, gap: 1, at: 4, gate: 2 }],
    [{ type: 'siege', n: 7, gap: 1.8, at: 0, gate: 2 }, { type: 'heavy', n: 6, gap: 1.6, at: 2, gate: 2 }, { type: 'karkinos', n: 5, gap: 1.5, at: 4 }, { type: 'fast', n: 12, gap: 0.45, at: 6, gate: 2 }, { type: 'ker', n: 8, gap: 0.6, at: 12, gate: 2 }],
    [{ type: 'infantry', n: 12, gap: 0.8, at: 0, gate: 2 }, { type: 'heavy', n: 4, gap: 2, at: 3, gate: 2 }, { type: 'cronus', n: 1, gap: 1, at: 5, gate: 2 }, { type: 'karkinos', n: 3, gap: 3, at: 10 }, { type: 'ker', n: 6, gap: 0.8, at: 16, gate: 2 }],
  ],
  bonus: [80, 100, 130, 160, 190, 0],
  boss: 'cronus',
  events: {},
  // said before each wave
  notes: [
    'The rocks in the middle are gone and the north gate is shut. Moving is free, so move your northern towers to the south side. The south gate opens in the next wave, and Cronus will come that way.',
    'Giant crabs come next. A crab holds one tower so it cannot shoot. Kill the crab to free it.',
    'Heavies from the west, harpies above, soldiers from the south.',
    'Kampê comes from the south. She guards the prison of Tartarus, and she opens its doors when she is hurt.',
    'Everything at once, most of it from the south. After this comes Cronus, the same way.',
    'Cronus swallows your most valuable tower near him. Hurt him and he gives it back. Rhea has left you one stone.',
  ],
  // said after losing in each wave
  tips: [
    'The north gate is shut now. Move the towers that guarded it to the south side. Moving is free.',
    'A crab holds one tower. Let a second tower cover the first, so it can shoot the crab.',
    'Soldiers come from the south while heavies come from the west. Put towers where both routes meet.',
    'Kampê walks in from the south. Build there now: Cronus comes the same way.',
    'Rams ignore the maze and crabs hold towers. Keep several towers near Olympus that cover each other.',
    'Keep your most valuable tower more than 3 squares from the southern route. Cronus takes the best one he can reach. Keep the stone for the tower you cannot do without.',
  ],
  rewardBoxes: 1, replayCoins: 20,
};
