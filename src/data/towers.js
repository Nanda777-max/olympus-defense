// The god towers. Damage, health and prices are level 1 values.
// cd = seconds between shots, range = squares. `special` comes at level 3, `top` at level 4.
export const TOWERS = {
  archer:   { name: 'Archer Post', rarity: 'common', title: 'Mortal defenders', cost: 50, hp: 150, dmg: 13, cd: 1.0, range: 4,
    text: 'Cheap and reliable.', special: 'Two arrows per shot.', arrows: 2 },
  tyche:    { name: 'Tyche', rarity: 'common', title: 'Goddess of fortune', cost: 70, hp: 150, dmg: 15, cd: 1.0, range: 3.5,
    text: '15% chance to deal triple damage.', special: 'The chance rises to 30%.', luck: 0.15, luckMax: 0.3, lucky: 3 },
  hestia:   { name: 'Hestia', rarity: 'common', title: 'Goddess of the hearth', cost: 60, hp: 220, dmg: 0, cd: 0, range: 3,
    text: 'Heals walls and towers near her. Does not attack.', special: 'Heals twice as fast, and Olympus regains 60 health after each wave.', heal: 4, healMax: 8, mend: 60 },
  athena:   { name: 'Athena', rarity: 'rare', title: 'Goddess of strategy', cost: 100, hp: 300, dmg: 16, cd: 1.5, range: 2.5,
    text: 'Nearby walls and towers take 25% less damage and slowly heal.', special: 'Each nearby structure ignores one hit every 10 seconds.', guard: 0.25, heal: 2, shieldEvery: 10 },
  ares:     { name: 'Ares', rarity: 'rare', title: 'God of war', cost: 130, hp: 260, dmg: 55, cd: 1.3, range: 2.5,
    text: 'One heavy hit. +50% against heavies and Titans. Cannot hit flyers.', ground: true, special: 'A kill makes him attack 50% faster for 5 seconds.', vsBig: 1.5, rage: 1.5, rageSecs: 5 },
  hephaestus: { name: 'Hephaestus', rarity: 'rare', title: 'God of the forge', cost: 110, hp: 240, dmg: 14, cd: 1.2, range: 3,
    text: 'Sets enemies on fire: 18 damage a second for 3 seconds.', special: 'Burning enemies take 20% more damage from everyone.', burn: 18, burnSecs: 3, melt: 1.2 },
  apollo:   { name: 'Apollo', rarity: 'epic', title: 'God of light', cost: 140, hp: 180, dmg: 19, cd: 1.1, range: 5,
    text: 'A beam that hits every enemy in a line.', special: 'Every third beam deals double damage.', beam: 0.6, sunEvery: 3, sun: 2 },
  artemis:  { name: 'Artemis', rarity: 'epic', title: 'Goddess of the hunt', cost: 120, hp: 160, dmg: 50, cd: 2.0, range: 6.5,
    text: 'Very long range. Hits the fastest enemy first.', special: 'Marks her target: it takes 25% more damage for 4 seconds.', mark: 1.25, markSecs: 4 },
  hermes:   { name: 'Hermes', rarity: 'epic', title: 'God of trade and speed', cost: 90, hp: 140, dmg: 8, cd: 0.35, range: 3.5,
    text: 'Very fast hits. His kills pay 2 extra coins.', special: 'Hits two enemies at once.', tip: 2 },
  zeus:     { name: 'Zeus', rarity: 'legendary', title: 'King of the gods', cost: 160, hp: 180, dmg: 40, cd: 1.8, range: 4.5,
    text: 'Lightning that jumps between 3 enemies.', special: 'Lightning hits 5 enemies and stuns the first.', top: 'Lightning hits 8 enemies.', hits: 3, hitsMax: 5, hitsTop: 8, jump: 2, fade: 0.7, stun: 0.4,
    sickle: { range: 2.5, share: 2 } }, // while the lightning is stolen: one enemy this close, and this many times his damage
  poseidon: { name: 'Poseidon', rarity: 'legendary', title: 'Lord of the sea', cost: 150, hp: 220, dmg: 22, cd: 1.4, range: 3.5,
    text: 'Splash that slows a group by 40% for 2 seconds.', special: 'Every fifth shot is a wave that pushes enemies back two squares.', top: 'Every third shot is a wave.', splash: 1.4, slow: 0.4, slowSecs: 2, pushEvery: 5, pushTop: 3, push: 2 },
  hades:    { name: 'Hades', rarity: 'legendary', title: 'Ruler of the underworld', cost: 170, hp: 240, dmg: 32, cd: 1.6, range: 3.5,
    text: 'Enemies killed near him rise as shades and fight for you. Up to 4.', special: 'Up to 8 shades, and they hit twice as hard.', top: 'Up to 12 shades, and they last twice as long.', shades: 4, shadesMax: 8, shadesTop: 12, shadeSecs: 8, shadeDmg: 14, shadeCd: 0.8, shadeSpeed: 2.4, shadeSees: 5 },
};
export const KINDS = Object.keys(TOWERS);
export const MAX_LEVEL = 4;
// What each level multiplies the level 1 value by.
export const LEVEL_DMG = [1, 1.4, 1.96, 2.74];
export const LEVEL_HP = [1, 1.25, 1.25, 1.5];
export const TOP_RANGE = 0.5; // extra squares at level 4
