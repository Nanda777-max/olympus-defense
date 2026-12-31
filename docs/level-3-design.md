# Level 3: The Father of the Sun

Status: designed and built on 31 December 2026. The owner asked for it to be built without approving a proposal first. Nobody has play-tested it by hand yet.

## 1. Summary

Level 3 is about timing. Hyperion carries the sky with him, and it turns on a clock: in the Sun he burns what stands near him, in the Moon he hides, and at Dawn he stands still and heals. A rose mark on the ground shows where he will stand at his next Dawn, so the player can prepare the strike. Before him come two enemies who each teach one part of the fight.

| | Level 1 | Level 2 | Level 3 |
|---|---|---|---|
| Start | Empty field, 300 coins | Saved Olympus, 250 coins | Saved Olympus, 300 coins |
| Gates | West | West, south from wave 2 | West and north |
| Middle of the field | Open | Open | Blocked by rocks |
| Waves | 4 | 5 | 5 |
| New enemies | | Harpy | Ker, Empousa |
| Titan | Atlas | Iapetus | Hyperion |
| Main lesson | Build a maze, but do not rely on it | Cover two sides, spread out | Hit, repair and wait at the right moment |

**Choices made while building**, which the owner has not seen yet:

1. The south gate is closed and a north gate opens, so a base from level 2 faces the wrong way at first. Moving is free.
2. The sky turns by time, not by his health. The gameplay draft only said "three phases". A clock is what makes timing possible to plan.
3. In the Moon he can still be hit, but only from close by. If nobody could hit him, the player would only wait.

## 2. Collection rules this design uses

Nothing changes: the same box, odds, cards, fragments, guarantees, prices, three boxes for sale per level, and one Titan Chest per Titan. There is no new tower, rarity or currency.

## 3. Battlefield

The same 13 by 20 field, so squares stay as large as before on a phone. Five squares differ from level 1.

```
 0 .......N............      G  west gate, 22 squares from Olympus
 1 .....#..............      N  north gate, 15 squares from Olympus
 2 .....#......##......      #  rock
 3 ....................      O  Olympus
 4 .........#..........      .  free
 5 .........#.......OOO
 6 G........#.......OOO
 7 .........#.......OOO
 8 .........#..........
 9 ....................
10 ...##.......#.......
11 ............#.......
12 .........#..........      the buried south gate
```

- Three new rocks join two old ones into a ridge in the middle. The straight road from the west is gone: enemies pass above or below the ridge, and walls decide which.
- The north gate is open from wave 1. Wave 1 is easy, so the player learns it before it matters.
- Anything that stood on a changed square is paid back in full, with its fragments after a win, as in level 2.
- No square is free here that was not free in level 1. A base saved here therefore still fits levels 1 and 2.
- There is no battlefield event. The sky is enough.

**Other ways considered.** A wider map would make phone squares too small. Closing the west gate instead would throw away most of a level 2 base. Real day and night in every wave would be a rule for each enemy, and too much to read.

## 4. Enemies and waves

Everyone but the Titan has 40% more health than in level 1: infantry 84, runners 49, heavies 308, rams 224.

**New: Ker** (plural Keres). 84 health, speed 1.9, 14 damage, 7 coins.

- She flies over everything to the nearest tower below 80% health. When it is repaired, she turns to the next, and with none left she goes for Olympus.
- She ignores walls, rubble and towers that are still being built.
- She teaches: repair in time.
- Answers with common towers: repairing during the wave, Hestia, and Archer Posts. Ares cannot hit flyers.

**New: Empousa** (plural Empousae). 154 health, speed 1.4, 12 damage, 9 coins.

- She walks the maze in disguise. A tower only sees her from about 2 squares away (2.3). She is drawn see-through.
- Splash, chains and beams of a tower that is too far away do not reach her either.
- She teaches: some towers must stand right beside the route. That is what the Moon asks later.
- Answers with common towers: any tower beside the route.

| Wave | West gate | North gate | Coins from kills | Bonus |
|---|---|---|---|---|
| 1 | 12 infantry | 10 infantry, 8 runners | 150 | 100 |
| 2 | 5 heavies, 12 infantry | 8 Keres | 186 | 130 |
| 3 | 8 Empousae | 12 runners, 4 rams | 180 | 160 |
| 4 | 5 heavies, 8 Keres | 6 Empousae, 3 rams | 216 | 200 |
| 5 | Hyperion, 10 infantry | 4 Empousae, 3 heavies | 128 | Level reward |

In wave 2 the heavies wound towers first, and the Keres arrive 10 seconds later.

## 5. Hyperion

### The myth

- Hyperion is a Titan, a child of Uranus and Gaia. In Hesiod's *Theogony* (371) he and Theia are the parents of Helios, Selene and Eos: the Sun, the Moon and the Dawn. The three parts of the fight are his three children.
- Diodorus (5.67) says that he was the first to understand how the sun, the moon and the stars move. That is why his fight runs on a clock.
- His name is explained as "he who goes above". That is a modern reading.
- The Keres are daughters of Night. In the *Shield of Heracles* and the *Iliad* (18.535) they roam the battlefield and seize the newly wounded.
- In Aristophanes' *Frogs* the Empousa keeps changing shape, has one leg of bronze, and a face that blazes with fire. Later sources say that Hecate sends her.

**Taken from myth:** the family, the knowledge of the sky, the Keres and the wounded, the Empousa's disguise, leg and face. **Invented for the game:** the burning ring, hiding, healing at Dawn, the last light, Keres that fly, and every number. The myths tell of no fight with Hyperion, and none of these enemies serves him. Nothing comes from modern novels.

### The fight

7,000 health, 0.6 squares a second, 60 damage to what he strikes. He walks the maze like Iapetus. Slows work half as well on him. A ring of 2.3 squares goes with him all the time, and its meaning changes with the sky.

| Sky | Seconds | What happens | What to do |
|---|---|---|---|
| **Sun** | 12 | Walls and towers inside his ring lose 24 health a second. Every tower can hit him | Shoot from outside the ring. Repair those inside, or let Hestia or Athena help |
| **Moon** | 8 | Nothing burns, but only towers inside the ring can hit him | Repair. A tower built now is ready for Dawn, as it takes 6 seconds |
| **Dawn** | 6 | He stands still and heals 140 a second. Everyone can hit him | Hit him for 700 damage. That breaks the Dawn |
| **Dazed** | 4 | Only after a broken Dawn. He stands still, does not heal, and takes 50% more damage | Keep hitting |

After that the Sun rises again. An unbroken Dawn gives back up to 840 health.

| Health | What happens |
|---|---|
| 60% | Five Keres come once, from both gates. They go for the towers that he burnt |
| 25% | **His last light.** No Moon and no Dawn any more. His ring grows to 3 squares, and he takes 20% more damage |

So the same towers are in danger in the Sun and needed in the Moon. Far towers do well in the Sun and nothing in the Moon. A good base has both, and its best damage around the rose mark.

### Warnings

| Moment | Words | On the field |
|---|---|---|
| Any change of the sky | A banner 3 seconds before, saying what comes and what to do | The ring blinks |
| All the time | Under his health bar: what the sky does now and the seconds to the next change | The ring's colour, the light over the whole field, and a sun or moon behind his head |
| Dawn | "Dawn: he heals. 430 more damage stops it", counting down | The rose fill of the ring shrinks as he is hurt, and his health bar turns rose |
| Where Dawn will find him | The text before waves 4 and 5 | The rose mark on the route. It moves when walls change the route or something slows him |
| Keres | A banner, and a message the first time one attacks a tower | Dark wings, and the health bars of wounded towers |

The mark appears from the break before wave 4, so there are two breaks and a wave to prepare.

### How he differs from the others

| | Atlas | Iapetus | Hyperion |
|---|---|---|---|
| Way in | Straight, through walls | The maze | The maze |
| Danger | A circle, every 8 seconds | A line, every 5 seconds | A ring that is always there and changes meaning |
| Bad layout | Everything close to his path | Towers in a row | All near, or all far |
| Key moment | Below 25% | Menoetius at 65% | Every Dawn |
| Maze | Does not slow him | Gives more time | Decides where he stands at Dawn |

## 6. New decisions for the player

1. **Where should Dawn find him?** Bring towers to the mark, or bend the route so that the mark comes to the towers.
2. **Near or far?** Near towers burn in the Sun and are the only ones that work in the Moon.
3. **Repair now or later?** In the Sun it holds a burning tower up. In the Moon it is cheaper than losing the tower, and it keeps the Keres away.
4. **Keep some coins?** Repairs and a tower placed during the Moon need them.
5. **Which side of the ridge?** One wall can send the west route the other way.

## 7. Economy and rewards

- 1,622 coins are there before the Titan, counting the start, kills and bonuses. Level 2 gives 1,250.
- The box price stays 80, and this level sells its own three boxes.

| Reward | First win | Later wins |
|---|---|---|
| Reward box | 1 | 0 |
| Hyperion's Titan Chest, 3 cards, at least one Rare or better | 1 | 0 |
| Leftover earned coins to the treasury | Yes | No |
| Set payment | | 20 coins |
| Base grows | Yes | No |

## 8. What carries over

The rules are those of level 2. Walls, towers, levels, places and Olympus upgrades carry over, repaired. Coins do not. The level opens after the first win over Iapetus and is played with the saved base, which grows once here. After a loss the base is as it was before, and boxes already opened are kept.

## 9. Difficulty tests

An automatic player won levels 1 and 2 without any fragments and ended with 409 different bases. Each run below takes one of them into level 3 with no fragments and no boxes.

| How it plays | Wins | Olympus health after a win |
|---|---|---|
| Spends nothing | 6% (8 of 144) | 216 |
| Only upgrades | 12% (17 of 144) | 347 |
| Spends 1,500 coins at random in the middle and near Olympus | 22% (32 of 144) | 514 |
| Moves up to six towers to the rose mark and spends around it | 44% (64 of 144) | 576 |
| The same, and repairs during waves | 48% (69 of 144) | 551 |

**With common gods only:**

| How it plays | Wins | Olympus health after a win |
|---|---|---|
| Spends nothing | 0 of 124 | |
| Only upgrades | 6% (8 of 124) | 259 |
| Spends at random | 4% (5 of 124) | 260 |
| Plans for Dawn | 40% (50 of 124) | 402 |
| Plans for Dawn and repairs during waves | 39% (48 of 124) | 427 |

So planning for Dawn matters more than good cards. Most losses are against Hyperion, and most others in wave 4.

**Scripted players**, with the bases they won level 2 with, five runs each:

| Player | Wins | Olympus health left | Spends nothing | Spends carelessly |
|---|---|---|---|---|
| Archers alone, no fragments to spend | 5 of 5 | 170 to 712 | 0 of 5 | 0 of 5 |
| Common gods, no fragments to spend | 5 of 5 | 976 to 1,000 | 0 of 5 | 0 of 5 |
| A maze with Zeus, Ares and Poseidon | 5 of 5 | 1,300 of 1,300 | 0 of 5 | 0 of 5 |
| Mixed gods, no maze | 5 of 5 | 1,004 to 1,072 of 1,300 | 0 of 5 | 0 of 5 |

These plans were picked as the best of 13 to 29 tries, so they show what is possible, not what is usual. "Carelessly" means archers in the far corners and no repairs during waves.

**Does each part of the sky matter?**

| Version | Random | Plans for Dawn and repairs |
|---|---|---|
| Full fight | 20% of 219 | 51% of 219 |
| Without the burning | 28% | 54% |
| Without the Moon | 28% | 42% |
| Without the healing | 29% | 61% |
| Without the Dawn | 14% | 34% |

Dawn is a chance more than a danger: players who prepare lose a third of their wins without it. Leaving out the Moon or the Dawn also changes where he is at each moment, so those two rows are not a clean comparison.

### What the tests do not show

- The plans are random and never react to what happens, except for repairs. A person who watches the sky should do better. A new player may do worse the first time.
- Repairing during waves helped archers and did almost nothing for others. The computer repairs everything below half health, wherever it stands, and has less left for towers. Whether well-timed repairs pay off has to be judged by hand.
- About 6% of the bases beat the level without spending a coin. They are strong ones, mostly more than 25 Archer Posts or several Epic and Legendary gods.
- Players with many fragments will find it easier.
- A run takes about 4 and a half minutes, without breaks.

## 10. Place in the campaign

| Order | Titan | What the level teaches |
|---|---|---|
| 1 | Atlas | Walls, mazes, and why a maze alone is not enough |
| 2 | Iapetus | Two fronts, flyers, spacing, and a base that carries over |
| 3 | **Hyperion** | Timing, near and far towers, repairs in time |
| 4 | Cronus | Losing towers and winning them back |
| Final | Typhon | Everything together, with Zeus's lightning stolen |

Keres suit level 4, where towers will be damaged all the time. A winning base is worth about 2,700 to 3,400 coins after this level, so level 4 has to start from there.

## 11. How it is tested

1. `test/level3.test.mjs`: every rule above, one by one, and that the same seed plays out the same way.
2. `test/balance3.test.mjs`: the four scripted players win, and idle or careless ones lose.
3. A browser run at desktop and phone size, with real touches on the phone: from level 2 to level 3, the whole fight, the win, the chest, a replay and a loss.

Not included: final art, sound, heroes, new gods, events and multiplayer.

## Sources

- [Hyperion, Theoi](https://www.theoi.com/Titan/TitanHyperion.html)
- [Keres, Theoi](https://www.theoi.com/Daimon/Keres.html)
- [Empousai, Theoi](https://www.theoi.com/Phasma/Empousai.html)
