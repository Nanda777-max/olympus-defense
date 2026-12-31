// The collection. Chances in percent, always shown to the player. No real money anywhere.
export const RARITIES = ['common', 'rare', 'epic', 'legendary'];
export const ODDS = { common: 65, rare: 25, epic: 8, legendary: 2 };
export const CARDS = { common: 1, rare: 3, epic: 5, legendary: 1 };              // cards needed to unlock a tower
export const DUPES = { common: 5, rare: 6, epic: 8, legendary: 15 };             // fragments from a card you no longer need
export const UNLOCK_FRAGMENTS = { common: 0, rare: 0, epic: 5, legendary: 10 };  // fragments that come with the unlock
export const PITY = { epic: 8, legendary: 30 };  // after this many boxes without one, the next is guaranteed
export const BOX = { price: 80 };                // coins, and only coins earned in the level
export const START = { cards: { archer: 1 }, boxes: 3 };
