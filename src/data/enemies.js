// path 'open' follows the maze. 'direct' walks straight at Olympus and smashes what is in the way.
// speed = squares per second, cd = seconds between hits.
export const ENEMIES = {
  infantry: { name: 'Infantry', hp: 60,   speed: 1.6, dmg: 6,  cd: 1,   coins: 5,  path: 'open',   text: 'Follows the route.' },
  fast:     { name: 'Runner',   hp: 35,   speed: 2.8, dmg: 4,  cd: 1,   coins: 5,  path: 'open',   text: 'Quick and fragile.' },
  heavy:    { name: 'Heavy',    hp: 220,  speed: 0.9, dmg: 16, cd: 1.2, coins: 14, path: 'open',   text: 'Hits towers as it passes.', hitsTowers: true, big: true },
  siege:    { name: 'Siege ram', hp: 160, speed: 1.1, dmg: 30, cd: 1.5, coins: 12, path: 'direct', text: 'Ignores the maze and breaks through.' },
  atlas:    { name: 'Atlas, the Sky Bearer', hp: 2300, speed: 0.6, dmg: 60, cd: 1.6, coins: 0, path: 'direct', big: true, boss: true,
    slamEvery: 8, slamWarn: 1.5, slamR: 2, slamDmg: 40, slamStun: 3, slowed: 0.5,
    callAt: [0.6, 0.4], call: { type: 'infantry', n: 6 }, phase2: 0.6, phase3: 0.25, rush: 1.5, weak: 1.3 },
};
