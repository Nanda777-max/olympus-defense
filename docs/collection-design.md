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
| Rare | 25% | 3 | 6 | 0 |
| Epic | 8% | 5 | 8 | 5 |
| Legendary | 2% | 1 | 15 | 10 |

- After 8 boxes without an Epic or Legendary, the next is Epic or better.
- After 30 boxes without a Legendary, the next is Legendary. This one comes first if both are due.
- A Legendary resets both counters. An Epic resets only its own.
- Every box gives a card or fragments. Nothing is wasted.

## Upgrades

| Level | Coins | Fragments of that tower | Gives |
|---|---|---|---|
| 2 | 70% of its price | 0 | +40% damage, +25% health |
| 3 | 120% | 10 | +40% damage and the special |
| 4 | 180% | 25 | +40% damage, more health, half a square more range. Legendaries also get a second step of their special |

Fragments are spent when a level is won. After a loss they come back, because the upgrade is lost too.

## Coins

- **Only coins earned in the level can buy boxes.** Kills, wave bonuses and early starts count. The starting coins do not. Without this, a player could start, buy boxes, leave, and repeat for ever.
- **Boxes can be bought between waves**, and the new tower can be placed straight away. The countdown waits while the box screen is open.
- **Earned coins left after a win go to a treasury** that only buys boxes. They do not come into the next level, which would make it too easy.
- **A replay with the saved base pays only its win box.** A finished base wins by itself in under a minute, so its coins would fill the collection in one evening.
- A win also gives one free box. A new player has the Archer Post and three free boxes.
- Boxes bought in a level are kept even if the level is lost. A bad run still moves you forward.

There is no real money anywhere.

## Fairness

Level 1 must be winnable with Common towers only, so luck never blocks anyone. An automatic test checks this.
