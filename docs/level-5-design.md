# Level 5: The Storm

Status: designed on 31 December 2026 and built on 1 January 2027. The owner asked for levels to be built one after the other without approving each proposal first. The owner has not played it yet. Every number below is the one in the game. Where building changed a number, section 10 says why.

## 1. Summary

The Titans have fallen. Now Typhon comes, the storm monster. He steals Zeus's lightning and uses it against you. You win it back, and then the temple itself throws it at him. He attacks three times, from three gates, and each time he fights in a different way.

| | Level 4 | Level 5 |
|---|---|---|
| Start | Saved Olympus, 300 coins | Saved Olympus, 300 coins |
| Gates | West, south | West, north, south |
| Waves | 6 | 7 |
| New enemies | Karkinos, Kampê | Storm wind, Hydra, and Delphyne as a mini-boss |
| Boss | Cronus | Typhon |
| Main lesson | Win lost towers back | Hold every side, and win the lightning back |

**What no earlier level asked:**

1. One boss tests the whole base: first the west, then the north, then the south.
2. The enemy uses one of your own weapons, and you can take it back in the middle of the fight.
3. For a player with Zeus, a tower changes what it can do for a while. It is not lost.

**Three decisions the owner has not commented on yet:**

1. The stolen lightning matters to everyone, not only to players with Zeus. Most players will not own him by then (section 5).
2. Typhon comes three times, from three gates, with one health bar (section 6).
3. A Zeus without lightning still fights, up close, with his sickle (section 5).

## 2. Rules this design uses

Boxes, odds, prices, fragments, rarities and guarantees stay as they are in `collection-design.md`. No new currency and no new tower.

Typhon is not a Titan. His reward follows the rules of the Titan Chest and is called "Typhon's chest" on screen.

## 3. Battlefield

The middle is open, as in level 4. All three gates the player has met are used.

```
 0 .......N............      G  west gate, 17 squares from Olympus
 1 .....#..............      N  north gate, 15 squares from Olympus
 2 .....#......##......      H  south gate, 13 squares from Olympus
 3 ....................      #  rock
 4 .........#..........      O  Olympus
 5 .................OOO      .  free
 6 G................OOO
 7 .................OOO      Columns run from 0 to 19, left to right.
 8 .........#..........
 9 ....................
10 ...##.......#.......
11 ............#.......
12 .........H..........
```

- The north gate is where level 3 had it (row 0, column 7). The south gate is where levels 2 and 4 had it (row 12, column 9). Nobody has to learn a new place.
- Every other free square of level 1 is free, so the saved base fits. A piece on a gate square is given back at full price, with its fragments, when the level begins.
- The north gate opens in wave 2 and the south gate in wave 3. The break before each one draws the new route.
- There is no battlefield event. The storm of level 1 would take a square of range from Archer Posts for a whole wave, which is hard on players with only common towers, and "storm" would then mean two things.

**Other ways considered.**

- A wider field for the last fight: phone squares are only 15 to 20 pixels wide already, and the saved base would sit in a corner.
- A cave on the map that hides the lightning, guarded by Delphyne, for the player to attack with forward towers. This was tried. Towers built that far west were destroyed, and bases that tried it did not win more often. Delphyne now walks to the player instead.

## 4. Enemies and waves

Ordinary enemies have 3.8 times their level 1 health (level 4 uses 2.1): infantry 228, runner 133, heavy 836, siege ram 608, harpy 209, Karkinos 418. Speed and damage stay the same. This looks like a big step. The reason is that a base grows by about 1,500 coins in every level, so it meets this level worth about 4,800 coins. After level 1 it was worth about 780.

### New enemies

Values are written as in `src/data/enemies.js`, before the 3.8.

| Enemy | hp | In this level | speed | dmg | cd | coins | path |
|---|---|---|---|---|---|---|---|
| **Storm wind** | 70 | 266 | 2.0 | 8 | 1 | 8 | direct, flies |
| **Hydra** | 240 | 912 | 0.9 | 16 | 1.2 | 14 | open |
| Hydra's head | 80 | 304 | 1.3 | 8 | 1.2 | 3 | open |
| **Delphyne** | 790 | 3,002 | 0.8 | 30 | 1.4 | 0 | open |

**Storm wind.** A flying gust, one of Typhon's children.

- She flies straight to Olympus. Every tower within 1 square of her path is blown off aim and stops shooting for 2 seconds. Each wind does this once to each tower.
- She does no damage to buildings.
- Counter: long range, and towers not packed in the straight line from a gate. Ares cannot hit her.
- She teaches the stun that the stolen lightning brings later.

**Hydra.** Also Typhon's child.

- She follows the maze and hits towers she passes, like a heavy. She counts as a big enemy.
- When she dies, two heads crawl on from the same spot. Heads do not split again.
- If she is burning when she dies, no heads come. That is Hephaestus's work.
- Without Hephaestus nothing special is needed. The two heads together have two thirds of her health.

**Delphyne** comes only in the last wave. See section 6.

### Waves

| Wave | West gate | North gate | South gate | Enemies | Coins from kills | Bonus |
|---|---|---|---|---|---|---|
| 1 | 18 infantry, 10 runners | | | 28 | 140 | 80 |
| 2 | 12 infantry | 12 infantry, 4 Karkinoi | | 28 | 160 | 90 |
| 3 | 6 heavies | 8 storm winds | 12 runners | 26 | 208 | 100 |
| 4 | 4 Hydras | 4 siege rams | 12 infantry | 20 | 188 | 120 |
| 5 | 14 infantry, 4 heavies | 6 storm winds | 2 Hydras | 26 | 214 | 130 |
| 6 | 4 heavies | 4 siege rams, 10 harpies, 4 storm winds | 12 runners, 2 Hydras | 36 | 306 | 140 |
| 7 | Typhon | 10 infantry, 8 siege rams, 4 heavies | 6 harpies, 3 heavies | 32 | 286 | Level reward |

The coins for a Hydra count her two heads.

Start times and gaps, in the form the level files use (seconds):

| Wave | Groups |
|---|---|
| 1 | infantry at 0 gap 0.65; runners at 6 gap 0.5 |
| 2 | west infantry at 0 gap 0.7; north infantry at 4 gap 0.7; Karkinoi at 6 gap 2 |
| 3 | heavies at 0 gap 1.6; winds at 5 gap 0.8; runners at 8 gap 0.45 |
| 4 | Hydras at 0 gap 2.5; infantry at 3 gap 0.7; rams at 6 gap 2 |
| 5 | infantry at 0 gap 0.7; Hydras at 2 gap 3; heavies at 4 gap 1.8; winds at 8 gap 0.8 |
| 6 | rams at 0 gap 1.8; heavies at 3 gap 1.6; runners at 4 gap 0.45; harpies at 6 gap 0.5; Hydras at 8 gap 3; winds at 14 gap 0.8 |
| 7 | infantry at 0 gap 0.8; Typhon at 5; southern heavies at 8 gap 2; rams at 9 gap 2; northern heavies at 10 gap 2; harpies at 12 gap 0.8 |

- Wave 1 is a warm-up.
- Waves 2 and 3 open one gate each.
- Wave 4 teaches the Hydra.
- Wave 5 uses all three sides with everything taught so far.
- Wave 6 is played without Zeus's lightning. It is the hardest wave before the boss.
- Siege rams come from the north from wave 4 on. They walk through walls, so a strong maze in the west does not stop them. That is what asks a player to defend the north.

At most 36 enemies come in one wave. Heads can add a few. That is close to the largest wave of level 4, so phones should cope.

### What the notes say before each wave

Level 4 was lost by nearly everyone who left his base as it was, and its first note did not say so plainly. So each note here names the sides and what to do.

1. "The last battle comes from three sides. This wave is from the west only, then the north gate opens, then the south gate. Moving is free, so spread your towers now: every side needs some, close to Olympus."
2. "The north gate opens in this wave: crabs and soldiers from the north, soldiers from the west. Put towers on the north side now."
3. "The south gate opens too: runners from the south, heavies from the west. Storm winds from the north blow every tower they fly past off aim, so do not build in one straight line."
4. "Siege rams from the north break through walls, so put towers on the north side. Hydras come from the west, soldiers from the south. Kill a Hydra and two heads crawl on, unless she is on fire."
5. "All three sides: soldiers and heavies from the west, storm winds from the north, Hydras from the south. Cover the side where you have the fewest towers."
6. "Typhon has stolen the lightning! Bolts will strike your towers and jump up to 2 squares. Move your best towers 3 squares apart. Rams and harpies come from the north, runners and Hydras from the south, heavies from the west."
7. "Typhon comes from the west, then the north, then straight at Olympus from the south. Rams and heavies march from the north, so make that side strong. Shoot Delphyne in the south to win the lightning back."

## 5. The stolen lightning

### When

| Moment | What happens |
|---|---|
| Break before wave 6 | A short scene: a clawed hand of cloud pulls the lightning out of the temple roof. The note explains it. The player has the whole break to react, and moving is free |
| Wave 6 | Stolen bolts strike the field |
| Wave 7, first part | Typhon throws the bolts himself |
| Wave 7, second part | Delphyne walks in. Killing her wins the lightning back |
| End of the second part | If she still lives, Hermes and Pan steal it back. The player gets it in any case |

So the lightning is gone for one wave and one or two parts of the boss fight. That is about 1.5 to 2 minutes.

### The stolen bolt

It works like the Zeus tower, turned around.

1. It picks a tower. In wave 6 that is the tower nearest to the enemy who is closest to Olympus. In wave 7 it is the tower nearest to Typhon, within 6 squares.
2. It jumps to the nearest tower within 2 squares, and once more in the same way. So it hits three towers at most.
3. **Warning: 2 seconds.** A white line joins the marked towers, each with a flickering ring.
4. Each takes 60 damage and stops shooting for 4 seconds. Athena reduces the damage as usual.
5. The next one comes 10 seconds later in wave 6, and 8 seconds later from Typhon.

It never hits walls or Olympus.

Counter: leave more than 2 squares between towers. Then a bolt hits one tower, not three. On this map not every tower can stand alone, so the player chooses which ones deserve room.

### What a player with Zeus sees

- His Zeus towers go grey. They are not destroyed, and they can still be moved, repaired and upgraded.
- **Zeus fights on with his sickle.** In Apollodorus he uses one against Typhon at close quarters. He hits one enemy within 2.5 squares for twice his usual damage (80 at level 1), at his usual speed. No jumps and no stun.
- The panel says: "His lightning is stolen. He gets it back in the last wave. Until then he fights up close with his sickle."
- Storm Surge does not work in this time, because it needs lightning.
- Selling pays half, as always. Before selling a grey Zeus the game asks once more: "He gets his lightning back. Sell him anyway?"
- When the lightning returns, every Zeus tower has all its power back at once.

**If Zeus is the only tower that attacks:** he still fights with the sickle, and the player has the break before wave 6 and the coins from wave 5 (344) for another tower. No base in the tests got this far in that state.

### What a player without Zeus sees

This is the usual case. By this level a player has opened 19 free cards and up to 15 from boxes bought in levels. The odds table gives about a 20% chance of having Zeus after 22 boxes and 27% after 30. So about three players in four do not have him.

They see the same story:

- The same scene. The lightning comes out of the **temple**, not out of a tower. It is Olympus that was robbed.
- The same bolts, with the same counter.
- The same guard and the same way to win it back.
- The same prize. See below.

Nothing on screen says that they lack a card.

### Winning it back

**The temple throws the lightning, for everyone**, from that moment until the level ends:

- 78 damage every 1.8 seconds to the enemy furthest along within 4.5 squares of the middle of the temple, then on to two more enemies at 70% each time. That is a Zeus tower at level 3, without the stun.
- Typhon has no bolts left.
- Zeus towers work again.

It is free, it is gone after the level, and it is not a new kind of tower. It uses the shot that the temple already has at its highest upgrade.

## 6. Typhon

### The fight

17,000 health, 0.65 squares a second, 80 damage every 1.6 seconds to what he strikes by hand. Slows work half as well on him. Ares hits him harder.

He has one health bar with two marks on it, at 65% and 30%. Each part ends when his health reaches the mark. Damage beyond the mark is lost, so no part can be skipped.

| Part | Health | Comes from | Way | What he does |
|---|---|---|---|---|
| 1. The thief | 100% to 65% | West | Follows the maze | Throws the stolen lightning every 8 seconds |
| 2. The storm | 65% to 30% | North | Follows the maze | Goes on with the lightning. Four storm winds fly ahead of him. Delphyne enters from the south |
| 3. The mountains | 30% to 0 | South | Straight at Olympus, through walls | Throws mountains every 4 seconds. Walks 30% faster and takes 25% more damage |

### Step by step

1. **He arrives in the west**, 5 seconds into the wave. The first bolt is marked 4 seconds later.
2. **At 65% he breaks away.** He turns into a cloud and is gone for **5 seconds**. Nobody can hit him. A violet arrow shows the gate he will use, and his way is drawn in the same colour. This is the time to repair and to place a tower.
3. **He comes down in the north.** Three seconds later, four storm winds fly from the north gate, and Delphyne walks in from the south.
4. **Delphyne** follows the maze to Olympus and hits towers she passes. She has her own health bar with a lightning sign on it. Kill her and the lightning comes back at once.
5. **At 30% he breaks away again**, for 5 seconds. If Delphyne still lives, Hermes and Pan bring the lightning back now. She fights on, and she must still be killed to win.
6. **He eats the fruit of the Fates.** He believes it makes him strong, and it makes him weak. That is why he takes 25% more damage from here.
7. **He comes from the south, straight at Olympus**, and throws mountains.
8. **He falls.** The temple throws one last bolt, and Etna comes down on him.

**The mountain.** He picks the place within 6 squares where most towers stand close together. A dark circle with a violet edge and a radius of 1.5 squares grows there for **2.5 seconds**. Then every wall and tower in it takes 150 damage. There is no stun. He keeps walking while he throws. An Archer Post at level 1 has exactly 150 health, so an unhurt one is destroyed by one mountain and one at level 2 survives (188 health). Rebuilding costs 60%, as always.

If Typhon reaches Olympus in part 1 or 2, he hits it until his health reaches the mark. Then he goes away as usual. So a weak side costs Olympus health, but does not lose the level by itself.

### Warnings in one place

| Attack | Warning | How it looks |
|---|---|---|
| Stolen bolt | 2 seconds | White line between the marked towers |
| New gate | 5 seconds | Arrow at the gate, route drawn, line of text |
| Storm winds and Delphyne | 3 seconds after he lands | Line of text, second health bar |
| Mountain | 2.5 seconds | Dark circle that grows |

Only one kind of big attack is active in each part. That keeps a phone screen readable.

### How he differs from the Titans

| | Atlas | Iapetus | Hyperion | Cronus | Typhon |
|---|---|---|---|---|---|
| Comes from | West | West | West | South | West, north, south |
| Attack | Circle around him | Line | Ring that follows him | Takes one tower | A chain of towers, then circles far from him |
| Bad layout | Packed near his path | In a row | All near or all far | Best tower too close | Packed anywhere, or one weak side |
| Helper | 6 infantry, twice | Menoetius | 5 Keres | None | Delphyne |
| Key moment | Below 25% | 65% | Every Dawn | The stone | Delphyne |

Each part looks back at an earlier fight: a stunning attack and a helper to kill first (Iapetus), something stolen and won back (Cronus), and a last straight run (Atlas).

## 7. Counterplay

| Player has | What works |
|---|---|
| Any base | Gather the three routes near Olympus, and cover the north. In the tests the north part cost the most Olympus health |
| Any base | Leave more than 2 squares between the towers that matter most |
| Any base | Typhon is gone for 5 seconds between parts. Repair then |
| Any base | Upgrade Olympus. Typhon does 50 damage a second to it. The last upgrade gives 8 more seconds in all |
| **Only common towers** | Many cheap towers spread out lose less to one bolt than a few strong ones. Archer Posts reach storm winds, Delphyne and all three routes. Hestia heals after bolts and mountains. The temple's lightning is worth more to this player than to anyone, because it adds about 43 damage a second near Olympus |
| Athena | Her protection works against bolts and mountains |
| Ares | Strong against Typhon, Delphyne and Hydras. Useless against winds |
| Hephaestus | Stops the Hydra's heads |
| Artemis | Shoots winds first, because they are fast |
| Zeus | Keep one near a route where the sickle reaches, or move him to the edge until he is needed again |

## 8. Economy, rewards and what carries over

- Starting coins: 300. Before the boss wave 2,176 coins are available in all: 300 at the start, 1,216 from kills and 660 in bonuses. Level 4 gives 1,898.
- A base that beats level 4 is worth about 3,400 to 5,300 coins on the test bases. After level 5 a common one is worth about 5,500 and one with rarer gods about 6,700.
- The bonuses are the same in total as in level 4. A first version paid 900 and the level became too easy.
- Box price stays at 80. Level 5 sells its own 3 boxes.

| Reward | First win | Later wins |
|---|---|---|
| Reward box | 1 | 0 |
| Typhon's chest, 3 cards, at least one Rare or better | 1 | 0 |
| Leftover earned coins to the treasury | Yes | No |
| Set payment | | 20 coins |
| Base grows | Yes | No |

The chest opening: smoke comes from the lid, as from Etna, and then it goes quiet.

**Carries over from level 4:** walls, towers, levels, places, Olympus upgrades, cards, fragments, treasury and guarantees. Everything starts repaired.

**Does not carry over:** coins, damage and the temple's lightning.

The level opens after the first win over Cronus. After a loss the base is as it was when the level began, Zeus towers have their lightning, and boxes already opened are kept.

### Tips after a loss

| Lost in wave | Tip |
|---|---|
| 1 | "This wave comes from the west only. Move towers from the south to the west side before you start. Moving is free." |
| 2 | "The north gate is open now. Put towers where the northern route meets the western one." |
| 3 | "Runners come from the south and storm winds from the north. Keep towers on both sides, and not all in one straight line." |
| 4 | "Rams from the north walk through your walls, so only towers stop them. A Hydra leaves two heads: keep towers near Olympus for them." |
| 5 | "Three gates are open. Put your towers near Olympus, where all three routes meet." |
| 6 | "The stolen lightning jumps between towers up to 2 squares apart. Move your best towers 3 squares away from each other, and keep some on the north side for the rams." |
| 7, part 1 | "Typhon starts in the west while rams and heavies come from the north. Move towers to the north side of Olympus, and keep a long maze in the west." |
| 7, part 2 | "Shoot Delphyne down to win the lightning back. She walks in from the south while Typhon comes from the north, so cover both sides." |
| 7, part 3 | "At the end Typhon walks straight at Olympus from the south, through walls. Put your strongest towers near that line, and not all in one place." |

One tip for each part of the last wave is new. The other levels have one tip per wave.

## 9. Myth

Two ancient versions tell of the theft, and they differ. This design uses both and says which is which.

| From myth | Source |
|---|---|
| Typhon is the child of Gaia and Tartarus. Gaia was angry about the defeat of her children | Hesiod, *Theogony* 820 onwards; Apollodorus 1.6.3 |
| He attacks after the Titans and the Giants have been beaten | The same |
| **He steals the lightning itself** from the cave where Zeus had hidden it, and cannot handle it well | Nonnus, *Dionysiaca* book 1, from about line 145 |
| Zeus takes the lightning back while Cadmus charms Typhon with pipes. Pan helps with the plan | Nonnus, books 1 and 2 |
| In the other version he takes not the lightning but Zeus's **sinews**, with Zeus's own sickle | Apollodorus 1.6.3 |
| He hides them in the Corycian cave under a bearskin. Delphyne, half girl and half beast, guards them | Apollodorus 1.6.3 |
| Hermes and Aegipan steal them back. Theoi treats Aegipan as Pan. Apollodorus does not say so | Apollodorus 1.6.3 |
| Zeus fought him with thunderbolts from afar and with a sickle up close | Apollodorus 1.6.3 |
| The Fates tricked him with fruit. He ate it because he believed it would make him stronger | Apollodorus 1.6.3 |
| He threw whole mountains | Apollodorus 1.6.3 |
| The chase goes from land to land, and ends when Zeus throws Etna on him | Apollodorus 1.6.3; Pindar, *Pythian* 1 |
| Destructive storm winds come from him | Hesiod, *Theogony* 869 onwards |
| The Hydra is his child with Echidna. Iolaus burned her necks so that no heads grew back | Hesiod, *Theogony* 306 onwards; Theoi, "Hydra" |
| The Harpies are his daughters, in one late source | Valerius Flaccus 4.514, as cited by Theoi |

**Invented for the game:** the three gates, the bolts against towers, the temple throwing lightning, Delphyne walking into battle and guarding the lightning, killing her to win it back, a Hydra that leaves two walking heads, winds that stop towers, and every number. In the myth Delphyne guards the sinews, not the lightning, and nobody is said to kill her in that passage. In the myth the Hydra grows new heads when one is cut off.

The gameplay draft puts Typhon after the Titans. That is right.

## 10. Can he be beaten in the time?

### By hand

**What he takes.** Part 1: 5,950. Part 2: 5,950. Part 3: 5,100 / 1.25 = 4,080. Together **15,980 damage**.

**How long you have**, with no maze at all:

| Part | Walk | Seconds |
|---|---|---|
| 1 | 17 squares at 0.65 | 26 |
| 2 | 15 squares at 0.65 | 23 |
| 3 | 13 squares at 0.65 x 1.3 = 0.845 | 15 |
| All | | **64** |

After that he hits Olympus: 80 damage every 1.6 seconds is 50 a second. That gives 20 seconds more with 1,000 health, 26 with 1,300 and 34 with 1,700, shared between the three parts.

**What you need:** 15,980 / (64 + 26) = 178 damage a second with one Olympus upgrade, or 15,980 / 98 = 163 with both. A maze that adds 10 squares to the west and north routes adds 31 seconds, which brings it to 15,980 / 129 = 124 with both upgrades. The rams and heavies from the north take some of that fire.

**The temple's lightning** adds 78 / 1.8 = 43 a second against Typhon near Olympus. Over 25 seconds that is about 1,000 damage. It does not decide the fight, but it can be seen.

### How the built game was tested

335 bases that had won levels 1 to 3 went through the finished level 4 with planned tries. 326 won it. Each kept its **first** win, so weak bases stay in the test. They are worth 3,431 to 5,334 coins, and 171 have only common gods. No fragments were used and no boxes were bought.

Kinds of player:

- **Nothing:** the base as it was, no spending, no moves, no repairs in a wave.
- **Moves only:** the planned moves below, and no spending.
- **Upgrades only:** every tower to level 2.
- **Scattered:** the coins go to random places within 6 squares of the west side of Olympus.
- **Planned:** towers that see only one of the three ways move to where they see two, near Olympus, and most of the coins go to such places. Within that the choices are random.

| Runs that win | All | Only common gods | Rare and Epic gods | With Zeus | Another Legendary |
|---|---|---|---|---|---|
| Nothing (4 runs for each base) | 1.4% (18 of 1,304) | 0% (0 of 684) | 6% (17 of 264) | 1% (1 of 192) | 0% (0 of 164) |
| Moves only | 5% (21 of 463) | 2% (5 of 245) | 7% (7 of 98) | 8% (5 of 64) | 7% (4 of 56) |
| Upgrades only | 4% (20 of 463) | 2% (4 of 245) | 9% (9 of 98) | 3% (2 of 64) | 9% (5 of 56) |
| Scattered | 11% (53 of 463) | 1% (3 of 245) | 22% (22 of 98) | 19% (12 of 64) | 29% (16 of 56) |
| **Planned** | **27%** (125 of 463) | **17%** (42 of 245) | 36% (35 of 98) | 36% (23 of 64) | 45% (25 of 56) |

**Common bases with a winning plan in 16 tries**, all 171 of them:

| | Bases | Runs |
|---|---|---|
| Planned | **58%** (99 of 171) | 19% (515 of 2,736) |
| Scattered | 11% (19 of 171) | 1.5% (41 of 2,736) |

For comparison, planned tries win 64% in level 4, and 175 of its 178 common bases have a winning plan. So level 5 is clearly harder.

**The bases that win without doing anything.** 6 of 326, five of them with Rare towers and one with Zeus. The four that win most often have 12 to 19 Artemis towers that reach every side. Making them lose too would need numbers that no common base can beat.

**Scripted players.** Five styles win 5 runs of 5: common gods, archers alone (both without fragments), a maze with Zeus, mixed gods with Zeus, and the same mixed base with Athena in every place where it had Zeus. They also won all 240 runs in which waves were started early or late and the player looked at the field more or less often. The same five bases never win when they do nothing or build carelessly.

**A weak common base.** The scripted common player arrives with a base worth 4,308 coins and many Tyche towers. Random planned tries never won with it (0 of 469). Eight searches that changed the last plan a little after each loss all found a win, after 3 to 60 improvements. So that player is not locked out, but he has to learn from his losses.

### Does the theft matter?

The same plan and the same seed in each version, 378 plans:

| Version | All | Common | Rare and Epic | With Zeus | Another Legendary |
|---|---|---|---|---|---|
| No theft at all | 34% | 23% | 37% | 57% | 49% |
| **As built** | **31%** | **21%** | **37%** | **42%** | **49%** |
| Delphyne gives nothing back and the temple never throws lightning | 26% | 18% | 35% | 32% | 43% |

Plans tried: 200 common, 78 Rare and Epic, 53 with Zeus, 47 another Legendary. Differences of a few points are too small to be sure of. What is clear: the theft costs a player with Zeus something, he still does as well as a player with Rare gods and better than one with common gods, and winning the lightning back helps everyone.

Zeus and Athena in the same mixed base: 26 of 50 planned tries won with Zeus and 48 of 83 with Athena.

### What changed while building, and why

| What | Proposal | Built | Why |
|---|---|---|---|
| Typhon | 20,000 health | 17,000 | With the rams below, common bases won too rarely |
| Wave 4 | Infantry north, rams south | Rams north, infantry south | Teaches the ram from the north early |
| Wave 6 | 5 rams from the west | 4 from the north | The same |
| Wave 7 | Nothing more from the north | 8 rams and 4 heavies as well | As proposed, 9% of bases won without doing anything. Rams ignore the western maze that those bases lean on, and a player who plans hardly feels them. More health, more damage or faster mountains hurt common bases more than idle ones |
| Zeus without lightning | 60% damage within 2 squares | 200% within 2.5 squares | As proposed, owning him was a handicap: 28% of planned runs won, and 74% without the theft |
| Notes and tips | Short and dark | Name the sides and what to do | Level 4 showed that players need it |
| The whole base from above on the last win screen | Yes | Left out | The card covers the field on a phone. It can come with the final look |

More bonus coins were tried (790 and 900 in place of 660). They changed almost nothing, so the bonuses stayed.

### What the tests do not show

- Nobody has played it by hand. Scripted players know the whole level before they start.
- 42% of the common bases found no winning plan in 16 tries. A careful player does better than random tries, but how much better is not known.
- The jump from level 4 is large. If it feels too hard, lower Typhon's health first: on 689 common plans, 17,000 health gives 20%, 16,000 gives 23% and 15,000 gives 26%. Bases that win with seed 1 without doing anything go from 4 to 7 and 8.
- The bolts, the change of gates and the grey Zeus were checked on screenshots, not by a person in the middle of a fight.

## 11. Risks

| Risk | Plan |
|---|---|
| **A strong base snowballs.** Each level adds about 1,500 coins of base, so good bases pull away from weak ones, and the last level is too easy for the first and too hard for the second | Rams from the north made it smaller: they hurt strong mazes more than common bases. It is still there: planned runs win 17% with common gods and 36 to 45% with others. None of these runs used fragments |
| Players with Zeus feel cheated of their best card | He never goes away, still fights, and comes back in the best moment. The note tells them before the wave. If it still feels bad, let him keep his lightning in wave 6 and steal it only when Typhon arrives |
| Players without Zeus do not understand why the lightning matters | The temple is robbed, not a tower. Test this with someone who does not own him |
| Too much happens in part 2: Typhon, winds, Delphyne, bolts and other enemies | One new attack in each part. If it is still too much, drop the winds first |
| A long fight on a phone | About 85 seconds for the boss and 7 minutes for the level, breaks included. The game saves nothing in the middle of a level, so a closed browser loses the try. This is so in every level, but the last one is the longest |
| Damage beyond a mark is lost, and strong players notice | The marks are on the bar from the start |
| Enemies with 3.8 times the health feel like sponges | Check how it feels that a level 1 Archer Post needs 18 shots for one soldier. If it is dull, use 3.2 times and more enemies, as long as the phone keeps up |
| Three new enemies and a boss are much work | The storm wind can be drawn as a grey harpy at first. The Hydra can be cut: replace her with heavies |

## 12. After the campaign

Everything here uses what the game already has.

- **Replays.** Every level can be played again with the saved base. A win pays the set 20 coins. The new layout can be saved. Nothing bought is added.
- **Best result.** The game already keeps the most Olympus health left for each level and shows it in the menu. After the last win the text should point to it: "Best: 812. Can you lose less?"
- **A second campaign.** Level 1 can be started from an empty field at any time. By then the player has more gods, so it plays differently. The new base can grow once in each level, up to level 5. One warning is needed: there is only one saved base, and keeping the new one replaces the old one for good. The game says so today.
- **Harder runs that the player sets.** Only common gods. No walls. No boxes. No Olympus upgrades. The game does not check or reward these. A short list on the last win screen is enough.
- **The collection.** Treasury coins buy boxes, and Universal Fragments buy a chosen Rare or Epic god. With five levels most players will not have all twelve towers. That is known and stays so.
- **No rewards beyond this.** No endless waves, no daily tasks, no new coins. A replay should be played because it is fun.

A real "hard" setting is **not** part of this. The level files have one number for enemy health, but it leaves out the bosses, and there is no way to choose it on screen. It would be new work and a new decision.

The last win screen: Typhon lies under Etna, the sky clears, and the player sees the worth of his base, the number of towers, the five best results and the short list of harder runs. The view from above is not built (section 10).

## 13. What building it involves

1. **Level data:** `level5.js`, three gates, Typhon in the list of chests.
2. **Storm wind and Hydra.**
3. **The theft:** a flag in the game state that changes Zeus towers and turns on the bolts. It must be part of the snapshot and the command log.
4. **Typhon:** one health bar with two marks, leaving and arriving, a way that changes from maze to straight, the bolt and the mountain.
5. **Delphyne:** a second health bar and the return of the lightning.
6. **The temple's lightning.**
7. **Tips** for parts of a wave.
8. **Last win screen.** The button for the next level already hides when there is none.
9. **Placeholder models:** storm wind, Hydra, head, Delphyne, Typhon, mountain.

### Test plan

Rules:
- Typhon's health never falls below a mark before he has left, however hard he is hit.
- He cannot be hit while he is away, and no attack of his lands in that time. A bolt or mountain being prepared is cancelled.
- He arrives at the north gate and then at the south gate, also when every route is closed.
- The bolt marks three towers at most, each within 2 squares of the one before. Two towers 2.1 squares apart are never hit together.
- The bolt never hits walls, rubble or Olympus.
- During the theft a Zeus tower hits one enemy within 2.5 squares for twice the damage at every level. Before and after it has its normal values.
- Losing, leaving and starting again never leave Zeus towers grey.
- Killing Delphyne ends the theft at once. If she lives, the end of part 2 ends it.
- The level is not won while Delphyne lives.
- With no Zeus tower, everything above happens the same way, and the temple throws lightning.
- The temple's lightning ends with the level and is not saved.
- A Hydra leaves two heads, or none if she is burning.
- A storm wind stops a tower once.
- The same seed gives the same fight.

Balance:
- Spending nothing does not win.
- Common gods alone, mixed gods without Zeus, mixed gods with Zeus and one maze each win 5 runs of 5 with a scripted plan.
- At least 40% of common bases have a winning plan in 16 tries.
- Owning Zeus must not make this level harder. Compare bases with and without him.
- The fight is harder if the lightning never comes back.

By hand:
- Desktop and phone: is it clear which gate is next, who Delphyne is and why she matters?
- Someone without Zeus explains the story back after one try.
- The whole campaign once from level 1 to level 5 with one save.

Not included: final art, sound, heroes and new gods.

## Sources

- [Typhoeus, Theoi](https://www.theoi.com/Gigante/Typhoeus.html)
- [Apollodorus, Library, book 1, Theoi](https://www.theoi.com/Text/Apollodorus1.html)
- [Nonnus, Dionysiaca, book 1, Theoi](https://www.theoi.com/Text/NonnusDionysiaca1.html) and [book 2](https://www.theoi.com/Text/NonnusDionysiaca2.html)
- [Winds and storm winds, Theoi](https://www.theoi.com/Titan/Anemoi.html)
- [Hydra, Theoi](https://www.theoi.com/Ther/DrakonHydra.html)
