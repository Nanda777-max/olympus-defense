// path 'open' follows the maze. 'direct' walks straight at Olympus and smashes what is in the way.
// speed = squares per second, cd = seconds between hits. fly: over walls and towers. big: Ares deals more to them.
// hunts: flies to the nearest tower below this share of health, and to Olympus when there is none. veil: towers only see it from this many squares away.
// says: the Titan's lines when he arrives, on each new phase, and under his health bar.
export const ENEMIES = {
  infantry: { name: 'Infantry', hp: 60,   speed: 1.6, dmg: 6,  cd: 1,   coins: 5,  path: 'open',   text: 'Follows the route.' },
  fast:     { name: 'Runner',   hp: 35,   speed: 2.8, dmg: 4,  cd: 1,   coins: 5,  path: 'open',   text: 'Quick and fragile.' },
  heavy:    { name: 'Heavy',    hp: 220,  speed: 0.9, dmg: 16, cd: 1.2, coins: 14, path: 'open',   text: 'Hits towers as it passes.', hitsTowers: true, big: true },
  siege:    { name: 'Siege ram', hp: 160, speed: 1.1, dmg: 30, cd: 1.5, coins: 12, path: 'direct', text: 'Ignores the maze and breaks through.' },
  harpy:    { name: 'Harpy',    hp: 55,   speed: 2.2, dmg: 6,  cd: 1,   coins: 7,  path: 'direct', fly: true, steal: 5, bag: 15, text: 'Flies over everything and steals coins.' },
  ker:      { name: 'Ker',      hp: 60,   speed: 1.9, dmg: 14, cd: 1,   coins: 7,  path: 'direct', fly: true, hunts: 0.8, text: 'Flies to towers below 80% health.' },
  empousa:  { name: 'Empousa',  hp: 110,  speed: 1.4, dmg: 12, cd: 1,   coins: 9,  path: 'open', veil: 2.3, text: 'Towers only see her from 2 squares away.' },
  menoetius: { name: 'Menoetius', hp: 500, speed: 1.5, dmg: 35, cd: 1.2, coins: 0,  path: 'direct', big: true, titan: true, text: 'Charges at Olympus and protects his father.' },
  atlas:    { name: 'Atlas, the Sky Bearer', hp: 2300, speed: 0.6, dmg: 60, cd: 1.6, coins: 0, path: 'direct', big: true, boss: true,
    slamEvery: 8, slamWarn: 1.5, slamR: 2, slamDmg: 40, slamStun: 3, slowed: 0.5,
    callAt: [0.6, 0.4], call: { type: 'infantry', n: 6 }, phase2: 0.6, phase3: 0.25, rush: 1.5, weak: 1.3,
    says: { arrives: 'He ignores your maze', phases: ['Atlas calls his soldiers', 'Atlas drops the sky'], aims: 'About to slam the ground', bar: ['Walks straight at Olympus and slams the ground', 'Calling soldiers to his side', 'He dropped the sky: faster, but easier to hurt'] } },
  iapetus:  { name: 'Iapetus, the Piercer', hp: 3300, speed: 0.65, dmg: 60, cd: 1.6, coins: 0, path: 'open', big: true, boss: true,
    slamEvery: 5, lastEvery: 3, slamWarn: 1.2, reach: 5, width: 0.6, spear: 110, pin: 4, slowed: 0.5,
    son: 'menoetius', shielded: 0.6, phase2: 0.65, phase3: 0.3, rush: 1, weak: 1.2,
    says: { arrives: 'He walks your maze and throws his spear', phases: ['Menoetius charges from the south', 'Iapetus makes his last stand'], aims: 'Aiming his spear', guarded: 'Menoetius protects him: 40% less damage', bar: ['His spear hits everything in a line', 'His spear hits everything in a line', 'Throws more often, but is easier to hurt'] } },
  // The sky turns on a clock: sun, moon, dawn, in seconds. ring: squares around him that burn in the Sun, and the only squares that see him in the Moon.
  hyperion: { name: 'Hyperion, Father of the Sun', hp: 7000, speed: 0.6, dmg: 60, cd: 1.6, coins: 0, path: 'open', big: true, boss: true,
    sun: 12, moon: 8, dawn: 6, daze: 4, skyWarn: 3, ring: 2.3, lastRing: 3, burn: 24, heal: 140, breakAt: 700, dazed: 1.5, slowed: 0.5,
    call: { type: 'ker', n: 5 }, phase2: 0.6, phase3: 0.25, rush: 1, weak: 1.2,
    says: { arrives: 'Everything inside his ring burns', phases: ['The Keres smell burnt towers', 'His last light'], more: ['Repair wounded towers before they arrive', 'He cannot hide or heal now, but his ring is wider'],
      // {s} seconds to go, {n} damage still needed
      bar: { sun: 'Sun: his ring burns. Moon in {s}s', moon: 'Moon: only towers in his ring can hit him. Dawn in {s}s', dawn: 'Dawn: he heals. {n} more damage stops it', dazed: 'Dazed: takes 50% more damage. Sun in {s}s', last: 'Last light: a wider ring, but easier to hurt' },
      next: { moon: ['Night is falling', 'Only towers in his ring can hit him. Repair now'], dawn: ['Dawn is coming', 'He will stand still and heal. Get ready to strike'], sun: ['The Sun is rising', 'Towers and walls inside his ring will burn'] },
      now: { dawn: ['Dawn', 'Strike now! Enough damage stops the healing'], dazed: ['You broke his Dawn', 'He takes 50% more damage for a moment'] } } },
};
