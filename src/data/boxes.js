// The collection. Chances in percent, always shown to the player. No real money anywhere.
export const RARITIES = ['common', 'rare', 'epic', 'legendary'];
export const ODDS = { common: 65, rare: 25, epic: 8, legendary: 2 };
export const CARDS = { common: 1, rare: 2, epic: 3, legendary: 1 };              // cards needed to unlock a tower
export const DUPES = { common: 5, rare: 6, epic: 8, legendary: 15 };             // fragments from a card you no longer need
export const UNLOCK_FRAGMENTS = { common: 0, rare: 0, epic: 5, legendary: 10 };  // fragments that come with the unlock
export const PITY = { epic: 8, legendary: 30 };  // after this many boxes without one, the next is guaranteed
export const BOX = { price: 4 };                  // laurels. Coins never buy a box: they stay in the level they were earned in
// Laurels for winning. first: the first win on a level, and up to health more for the health Olympus has left.
// daily: one later win a day on each level. Up to wait missed days are kept and collected by one win.
export const LAURELS = { first: 12, health: 4, daily: 4, wait: 3 };
// Universal Fragments: every card opened gives perCard, and price of them buy one card of a chosen locked god. A god's own fragments are never swapped.
export const UNIVERSAL = { perCard: 2, price: { rare: 30, epic: 60 } };
export const START = { cards: { archer: 1 }, boxes: 3 }; // in these boxes a Common card is a god not owned yet, while there is one
export const CHEST = { cards: 3, floor: 'rare' }; // the Titan Chest, once for each Titan: if no earlier card reached this rarity, the last one does
export const TITANS = { atlas: { name: 'Atlas' }, iapetus: { name: 'Iapetus' } };
