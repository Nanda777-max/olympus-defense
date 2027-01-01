// The collection. Chances in percent, always shown to the player. No real money anywhere.
export const RARITIES = ['common', 'rare', 'epic', 'legendary'];
export const ODDS = { common: 65, rare: 25, epic: 8, legendary: 2 };
export const CARDS = { common: 1, rare: 2, epic: 3, legendary: 1 };              // cards needed to unlock a tower
export const DUPES = { common: 5, rare: 6, epic: 8, legendary: 15 };             // fragments from a card you no longer need
export const UNLOCK_FRAGMENTS = { common: 0, rare: 0, epic: 5, legendary: 10 };  // fragments that come with the unlock
export const PITY = { epic: 8, legendary: 30 };  // after this many boxes without one, the next is guaranteed
export const BOX = { price: 80, perLevel: 3, perReplay: 80 };   // coins, and only coins earned in the level. Each level sells this many, ever: losing and replaying never refill it
// Universal Fragments: every card opened gives perCard, and price of them buy one card of a chosen locked god. A god's own fragments are never swapped.
export const UNIVERSAL = { perCard: 2, price: { rare: 30, epic: 60 } };
// perReplay: the most coins a level won before adds to the treasury, so new levels always fill the collection faster than an old one.
export const START = { cards: { archer: 1 }, boxes: 3 }; // in these boxes a Common card is a god not owned yet, while there is one
export const CHEST = { cards: 3, floor: 'rare' }; // the Titan Chest, once for each boss: if no earlier card reached this rarity, the last one does
export const TITANS = { atlas: { name: 'Atlas' }, iapetus: { name: 'Iapetus' }, hyperion: { name: 'Hyperion' }, cronus: { name: 'Cronus' }, typhon: { name: 'Typhon', chest: "Typhon's chest" } }; // Typhon is no Titan, so his chest has a name of its own
export const chestName = (t) => TITANS[t].chest ?? `${TITANS[t].name}'s Titan Chest`;
