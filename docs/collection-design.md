# Towers, rarity and reward boxes

Status: the rules come from the project owner's brief of 31 December 2026. The choice of gods, the numbers marked "ours" and the two economy rules were left to the builder. This replaces section 9 and the rarities in section 5 of the [gameplay draft](gameplay-draft.md).

## The gods

Three towers in each tier, so a box is never the same reward two times out of three.

| Tier | Tower | Role | Level 3 special |
|---|---|---|---|
| Common | **Archer Post** | Cheap, steady damage | Two arrows |
| Common | **Tyche**, fortune | 15% chance of triple damage | 30% chance |
| Common | **Hestia**, the hearth | Heals nearby walls and towers | Olympus regains 60 health after each wave |
| Rare | **Athena**, strategy | Nearby structures take less damage | Blocks a hit every 10 seconds |
| Rare | **Ares**, war | Heavy hit, best against big enemies | Kills speed him up |
| Rare | **Hephaestus**, the forge | Sets enemies on fire | Burning enemies take 20% more damage |
| Epic | **Apollo**, light | A beam that hits everything in a line | Every third beam does double damage |
| Epic | **Artemis**, the hunt | Very long range, fastest enemy first | Marked enemies take 25% more damage |
| Epic | **Hermes**, trade and speed | Rapid hits, extra coins for kills | Hits two enemies at once |
| Legendary | **Zeus**, sky | Lightning that jumps between enemies | 5 enemies, and a stun |
| Legendary | **Poseidon**, sea | Splash that slows a group | Waves that push enemies back |
| Legendary | **Hades**, underworld | Enemies killed near him rise and fight for you | Twice as many shades, twice as strong |

Why these: Zeus, Poseidon and Hades are the three brothers who divided the world, so they are the natural top tier. Artemis and Apollo are twins, which gives the Epic tier a pair with its own synergy, **Moonlit Hunt**: an enemy hit by both within 2 seconds takes 20% more damage. Hestia and Tyche rarely fight in the myths, so they suit support and luck roles in the lowest tier.

Lower tiers stay useful because they are cheaper per square, and because healing, guarding and burning do not exist higher up.

## Boxes

One kind of box. It picks the rarity first, then a tower in that rarity, each equally likely.

| Rarity | Chance | Cards to unlock | Fragments from a duplicate (ours) | Fragments with the unlock (ours) |
|---|---|---|---|---|
| Common | 65% | 1 | 5 | 0 |
| Rare | 25% | 2 | 6 | 0 |
| Epic | 8% | 3 | 8 | 5 |
| Legendary | 2% | 1 | 15 | 10 |

- After 8 boxes without an Epic or Legendary, the next is Epic or better.
- After 30 boxes without a Legendary, the next is Legendary. This one comes first if both are due.
- A Legendary resets both counters. An Epic resets only its own.
- Every box gives a card or fragments. Nothing is wasted.

### Legendary odds

These are exact, worked out by `test/odds.mjs` with no random numbers. Real draws agree with them in the tests.

| | Any Legendary | One named Legendary, such as Zeus |
|---|---|---|
| An ordinary box | 2% | 0.67% |
| A box given by the Epic guarantee | 20% | 6.67% |
| A box given by the 30-box guarantee | 100% | 33.3% |
| Average per box in the long run | 4.9% | 1.6% |
| Got one by box 10 | 26.5% | 9.3% |
| Got one by box 22 | 50.9% | 20.2% |
| Got one by box 30 | 63.1% | 27.0% |
| Half of players by, average, 90% by | 22, 20.4, 31 | 45, 61.2, 130 |

The first Legendary comes by plain luck for 37.5% of players, from the Epic guarantee for 25.6%, and from the 30-box guarantee for 36.9%. The Epic guarantee draws from Epic and Legendary at 8 to 2, which is why its boxes have a 20% chance. The game says so beside the odds.

## Universal Fragments

A second kind of fragment, kept apart from the fragments of each god.

| | A god's own fragments | Universal Fragments |
|---|---|---|
| Come from | Extra cards of that god, and unlocking an Epic or Legendary | 2 for every card opened, from any box or Titan Chest (ours) |
| Used for | Levels 3 and 4 of that god only | One card of a chosen god: 30 for a Rare, 60 for an Epic |
| Can be swapped | Never | Only for locked Rare and Epic gods, never a Legendary |

- The player picks the god and taps twice, as a swap cannot be undone. In a level it works between waves only.
- A swapped card counts like any other, so the last one unlocks the god with the usual fragments. It gives no Universal Fragments and does not move either guarantee.
- They cannot be farmed. They only come from cards, and the ways to get cards are limited below. Winning or losing a level neither gives nor takes any.
- A player who saves for one Epic god has them after about 40 cards, not 65, and never after more than 90. A chosen Rare takes about 15, not 22, and never more than 30.

## The spin

Every card is revealed by a jackpot spin: gods roll past for about 3.5 seconds, slow down and stop on the reward. The reward is drawn and saved first, so the spin cannot change it. What rolls past follows the real odds, with no staged near misses, and nothing hints at the rarity before it stops. Skip shows the card at once, and a device set to reduced motion goes straight to it.

## Titan Chest

- One for each Titan, the first time that Titan is beaten. Never on a replay.
- Three cards, each an ordinary draw. If neither of the first two is Rare or better, the third one is.
- Repeats become fragments, and each card counts towards both guarantees.
- Each Titan has its own opening. Atlas's chest has the sky resting on the lid until he puts it down.
- It can be opened from the win screen, or later from the collection.

## Upgrades

| Level | Coins | Fragments of that tower | Gives |
|---|---|---|---|
| 2 | 70% of its price | 0 | +40% damage, +25% health |
| 3 | 120% | 10 | +40% damage and the special |
| 4 | 180% | 25 | +40% damage, more health, half a square more range. Legendaries also get a second step of their special |

A god's fragments are spent when a win saves the base. After a loss they come back, because the upgrade is lost too.

## Laurels

Coins build a base and stay in the level they were earned in. Laurels are won, are kept for good, and buy boxes: **4 laurels a box**.

| Win | Laurels |
|---|---|
| The first win on a level | 12, and up to 4 more for the health Olympus has left |
| One later win a day on that level, with the saved base or from an empty field | 4 |
| The same after missed days | 4 for each day, 12 at most |
| More wins on that level the same day | 0 |

- **The first win on a level also gives one free box**, and the first win over a Titan gives the Titan Chest.
- Boxes can be opened in the menu, or between waves, and a new tower can be placed straight away. The countdown waits while the box screen is open.
- A day changes at midnight where the player is. A clock that is set ahead can collect more, which is harmless alone. Multiplayer needs a check.
- A new player has the Archer Post and three free boxes.
- **In those three starter boxes, a Common card is a tower the player does not have yet.** The chance of each rarity is the same as in every other box. Before, 13% of new players opened all three and unlocked nobody. Now it is 2%. After 20 boxes both ways give the same number of towers, 5.1. The box screen says so.
- **Old saves:** before laurels, leftover coins went to a treasury. 20 of those coins become one laurel, rounded up. A level won before laurels pays on the first day.

There is no real money anywhere.

**Why not coins.** Boxes used to cost 80 coins, in the level or from a treasury. Players did not see why most of their coins did not reach it, building less paid more, and replaying level 1 for three hours a day gave every tower within a week. Cards in the first week, from a simulation of 1,500 players of each kind. Their play time and chance to win are guesses:

| Player | Two levels: coins | Two levels: laurels | Five levels: coins | Five levels: laurels |
|---|---|---|---|---|
| Casual: 3 days, 20 minutes | 26 | 27 | 29 | 45 |
| Daily: 30 minutes a day | 66 | 30 | 74 | 68 |
| Three hours a day | 316 | 30 | 333 | 71 |
| Three hours a day, level 1 only | 309 | 16 | 309 | 16 |

Without waiting days a casual player fell to 21, so three of them wait.

**Pace, without swaps.** Boxes until a player has the tower:

| Tower | Half of players by | Average | 90% by |
|---|---|---|---|
| Tyche, Hestia | 3 | 5 | 10 |
| Athena, Ares, Hephaestus | 22 | 26 | 49 |
| Apollo, Artemis, Hermes | 65 | 71 | 121 |
| Zeus, Poseidon, Hades | 45 | 61 | 130 |
| All twelve | 125 | 136 | 198 |

Collecting is slow, because only new levels and Titans give free boxes. There are two levels now. Judge the pace again after level 2 has been played by hand.

## Fairness

Level 1 must be winnable with Common towers only, so luck never blocks anyone. An automatic test checks this. On level 1, three good layouts with only the Archer Post won 120 games of 120. Careless layouts mostly lose, so a beginner will need a few tries. Every new level needs the same check.

On level 2, a scripted player with only Common gods won 5 runs of 5. In a check of 137 bases with 16 random plans each, 59% of the bases with only Common gods had a winning plan.
