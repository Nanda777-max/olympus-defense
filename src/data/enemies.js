// path 'open' follows the maze. 'direct' walks straight at Olympus and smashes what is in the way.
// speed = squares per second, cd = seconds between hits. fly: over walls and towers. big: Ares deals more to them.
// hunts: flies to the nearest tower below this share of health, and to Olympus when there is none. veil: towers only see it from this many squares away.
// grip: holds the first attacking tower this close, so that it cannot shoot, and hurts it by squeeze a second. mini: a boss with a health bar of its own. frees: who it lets out below each share of health.
// gust: stops every tower this close to her path for lull seconds, once each. splits: who crawls on from where she dies, unless she burns. guards: her death brings the stolen lightning back.
// says: the Titan's lines when he arrives, on each new phase, and under his health bar.
export const ENEMIES = {
  infantry: { name: 'Infantry', hp: 60,   speed: 1.6, dmg: 6,  cd: 1,   coins: 5,  path: 'open',   text: 'Follows the route.' },
  fast:     { name: 'Runner',   hp: 35,   speed: 2.8, dmg: 4,  cd: 1,   coins: 5,  path: 'open',   text: 'Quick and fragile.' },
  heavy:    { name: 'Heavy',    hp: 220,  speed: 0.9, dmg: 16, cd: 1.2, coins: 14, path: 'open',   text: 'Hits towers as it passes.', hitsTowers: true, big: true },
  siege:    { name: 'Siege ram', hp: 160, speed: 1.1, dmg: 30, cd: 1.5, coins: 12, path: 'direct', text: 'Ignores the maze and breaks through.' },
  harpy:    { name: 'Harpy',    hp: 55,   speed: 2.2, dmg: 6,  cd: 1,   coins: 7,  path: 'direct', fly: true, steal: 5, bag: 15, text: 'Flies over everything and steals coins.' },
  ker:      { name: 'Ker',      hp: 60,   speed: 1.9, dmg: 14, cd: 1,   coins: 7,  path: 'direct', fly: true, hunts: 0.8, text: 'Flies to towers below 80% health.' },
  empousa:  { name: 'Empousa',  hp: 110,  speed: 1.4, dmg: 12, cd: 1,   coins: 9,  path: 'open', veil: 2.3, text: 'Towers only see her from 2 squares away.' },
  karkinos: { name: 'Karkinos', hp: 110,  speed: 1.0, dmg: 10, cd: 1.2, coins: 10, path: 'open', grip: 1.5, squeeze: 8, text: 'Holds one tower so that it cannot shoot.' },
  wind:     { name: 'Storm wind', hp: 70, speed: 2.0, dmg: 8, cd: 1,   coins: 8,  path: 'direct', fly: true, gust: 1, lull: 2, text: 'Blows every tower she flies past off aim for 2 seconds.' },
  hydra:    { name: 'Hydra',    hp: 240,  speed: 0.9, dmg: 16, cd: 1.2, coins: 14, path: 'open', hitsTowers: true, big: true, splits: { type: 'head', n: 2 }, text: 'Leaves two heads when she dies, unless she is on fire.' },
  head:     { name: "Hydra's head", hp: 80, speed: 1.3, dmg: 8, cd: 1.2, coins: 3, path: 'open', text: 'Crawls on after the Hydra has fallen.' },
  delphyne: { name: 'Delphyne', hp: 790,  speed: 0.8, dmg: 30, cd: 1.4, coins: 0,  path: 'open', hitsTowers: true, big: true, titan: true, mini: true, guards: true, phase2: 0, phase3: 0, text: 'Guards the stolen lightning.',
    says: { arrives: 'She carries the lightning, from the south. Shoot her down', bar: ['She carries the lightning'] } },
  kampe:    { name: 'Kampê, the Jailer', hp: 1300, speed: 0.8, dmg: 40, cd: 1.4, coins: 60, path: 'open', hitsTowers: true, big: true, titan: true, mini: true, text: 'Lets out prisoners when she is hurt.',
    frees: [{ at: 0.66, type: 'harpy', n: 4, says: ['Kampê opens a door', 'Four harpies fly out'] }, { at: 0.33, type: 'heavy', n: 2, says: ['Kampê opens the last door', 'Two heavies come out'] }], opens: 1, phase2: 0.66, phase3: 0.33,
    says: { arrives: 'She guards Tartarus, and hits every tower she passes', bar: ['She opens a door of Tartarus at each mark', 'One more door to open', 'Bring her down to free the Cyclopes'] } },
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
  // He swallows the attacking tower with the most coins in it. bites, hold and gives: how many he takes at once, how many fit, and the damage that brings the last one back, in each phase.
  // leaves: attacking towers he never takes. With no more than these he strikes the nearest tower with his sickle.
  cronus:   { name: 'Cronus, the Devourer', hp: 10000, speed: 0.65, dmg: 70, cd: 1.6, coins: 0, path: 'open', big: true, boss: true,
    first: 5, slamEvery: 5, lastEvery: 4, slamWarn: 3, reach: 3, bites: [1, 2, 2], hold: [2, 3, 3], gives: [2000, 2000, 1200], half: 0.5, numb: 3, keeps: 20, leaves: 2, sickle: 60, sickleWarn: 1.5, drug: 1, choke: 1, slowed: 0.5,
    phase2: 0.6, phase3: 0.25, rush: 1, weak: 1.2,
    says: { arrives: 'He swallows your most valuable tower near him', phases: ["Metis's drug works", 'Nothing fills him'], more: ['Everything he swallowed comes back. From now on he takes two towers at once', 'He is easier to hurt, and gives towers back sooner'], choke: ['He swallowed the stone', 'Your tower is safe, and he chokes for a moment'],
      // {t} a tower, {n} damage still needed
      wants: 'Cronus wants your {t}', aims: 'Raising his sickle against your {t}', drugged: "Metis's drug: he stands still", choking: 'Choking on the stone: he stands still', belly: '{n} more damage brings back your {t}', bar: ['He swallows the best tower within 3 squares', 'Hungrier: he takes two towers at once', 'Still takes two at once, but is easier to hurt'] } },
  // He comes three times, and each time he leaves at his mark: a share of his health that no hit can take him below. gates: where each part starts, counted from 1. away: seconds he is gone in between.
  // bolt: the stolen lightning, thrown at the tower nearest to him within reach and then on to others. mountain: where most towers stand together. helpers: who comes with part 2, late seconds after he lands.
  typhon:   { name: 'Typhon, Father of Storms', hp: 17000, speed: 0.65, dmg: 80, cd: 1.6, coins: 0, path: 'open', big: true, boss: true,
    marks: [0.65, 0.3], gates: [1, 2, 3], away: 5, slowed: 0.5, phase2: 0.65, phase3: 0.3, rush: 1.3, weak: 1.25,
    bolt: { reach: 6, hits: 3, jump: 2, warn: 2, dmg: 60, stun: 4, first: 4, every: 8 }, mountain: { reach: 6, r: 1.5, warn: 2.5, dmg: 150, first: 2, every: 4 },
    late: 3, helpers: [{ type: 'wind', n: 4, gap: 0.8, gate: 2 }, { type: 'delphyne', n: 1, gap: 0, gate: 3 }],
    says: { coming: 'Typhon comes from the west first', arrives: 'He comes from the west and throws your lightning',
      // {g} a side, {s} seconds to go
      leaves: ['Typhon is gone. Next: {g}', { north: 'He lands there in 5 seconds. Repair now', south: 'From there straight at Olympus. Repair now' }], lands: [['Typhon is back, from the north', 'Shoot Delphyne in the south to win the lightning back'], ['Typhon is back, from the south', 'He ate the fruit of the Fates: faster, but easier to hurt']],
      gone: 'Gone. He lands in the {g} in {s}s', bolt: 'Lightning is about to strike', aims: 'Throwing a mountain at the dark circle', bar: ['Part 1, from the west: he throws the stolen lightning', 'Part 2, from the north: shoot Delphyne in the south', 'Part 3, from the south: straight through walls'], free: 'Part 2, from the north: his lightning is gone' } },
};
