// Walls, Olympus and prices.
export const WALL = { name: 'Wall', cost: 3, hp: [120, 240, 400], upgrade: [10, 20], limit: 40 };
export const OLYMPUS = { hp: [1000, 1300, 1700], upgrade: [120, 220], shoot: { level: 3, dmg: 12, cd: 1, range: 4 },
  lightning: { dmg: 78, cd: 1.8, range: 4.5, hits: 3, jump: 2, fade: 0.7 } }; // what the temple throws once the stolen lightning is won back, until the level ends: a Zeus of level 3 without the stun
export const PRICES = {
  upgrade: [0.7, 1.2, 1.8], // share of the build cost for levels 2, 3 and 4
  fragments: [0, 10, 25],   // fragments for levels 2, 3 and 4
  repair: 0.5,           // share of what was spent, for a full repair
  sell: 0.5,
  rebuild: 0.6,
};
export const MEND_SECS = 8;         // a full repair while a wave is running. Between waves it is instant
export const BUILD_SECS = 6;        // building a tower while a wave is running
export const BUILDING_HP = 0.5;     // health while it is being built
export const EARLY_COIN = 1;        // coins per second skipped
