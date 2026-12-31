// The god towers. Damage, health and prices are level 1 values.
// cd = seconds between shots, range = squares.
export const TOWERS = {
  archer:   { name: 'Archer Post', rarity: 'common',    cost: 50,  hp: 150, dmg: 9,  cd: 1.0, range: 4,
    text: 'Cheap and reliable.', special: 'Two arrows per shot.', arrows: 2 },
  athena:   { name: 'Athena',      rarity: 'rare',      cost: 100, hp: 300, dmg: 8,  cd: 1.5, range: 2.5,
    text: 'Nearby walls and towers take 25% less damage and slowly heal.', special: 'Each nearby structure ignores one hit every 10 seconds.', guard: 0.25, heal: 2, shieldEvery: 10 },
  ares:     { name: 'Ares',        rarity: 'rare',      cost: 130, hp: 260, dmg: 55, cd: 1.3, range: 2.5,
    text: 'One heavy hit. +50% against heavies and Titans.', special: 'A kill makes him attack 50% faster for 5 seconds.', vsBig: 1.5, rage: 1.5, rageSecs: 5 },
  poseidon: { name: 'Poseidon',    rarity: 'epic',      cost: 110, hp: 200, dmg: 16, cd: 1.4, range: 3.5,
    text: 'Splash that slows enemies by 35% for 2 seconds.', special: 'Every fifth shot pushes enemies back two squares.', splash: 1.2, slow: 0.35, slowSecs: 2, pushEvery: 5, push: 2 },
  zeus:     { name: 'Zeus',        rarity: 'legendary', cost: 160, hp: 180, dmg: 40, cd: 1.8, range: 4.5,
    text: 'Lightning that hits 3 enemies.', special: 'Lightning hits 5 enemies and stuns the first.', hits: 3, hitsMax: 5, jump: 2, fade: 0.7, stun: 0.4 },
};
export const KINDS = Object.keys(TOWERS);
export const MAX_LEVEL = 3;
// What each level multiplies the level 1 value by.
export const LEVEL_DMG = [1, 1.4, 1.96];
export const LEVEL_HP = [1, 1.25, 1.25];
