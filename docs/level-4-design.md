# Level 4: The Devourer

Status: designed on 31 December 2026 and built on 1 January 2027. The owner asked for levels to be built one after the other without approving each proposal first. The owner has not played it yet. Every number below is the one in the game. Where building changed a number, section 9 says why.

## 1. Summary

Cronus swallowed his own children. In level 4 he swallows your towers. They are not destroyed. Hurt him enough and he brings them back up, last one first.

| | Level 3 | Level 4 |
|---|---|---|
| Start | Saved Olympus, 300 coins | Saved Olympus, 300 coins |
| Gates | West, north | West, south |
| Waves | 5 | 6 |
| New enemies | Ker, Empousa | Karkinos, and Kampê as a mini-boss |
| Titan | Hyperion | Cronus, who comes from the south |
| Main lesson | Damage at the right moment | Go on fighting while a tower is missing, and get it back |

**What no earlier level asked:**

1. Your best tower is the target. So where it stands matters as much as what it does.
2. Losing a tower is not the end of it. You win it back by doing damage.
3. One choice made live, during the boss fight: when to use Rhea's stone.
4. The Titan comes from the shorter side. The strong side of the old base faces the wrong way.

**Three decisions for the owner to judge after playing:**

1. A swallowed tower is always given back. Nothing is ever lost for good (section 6).
2. Rhea's stone is a new button. It works once, and only in this fight (section 5).
3. Cronus comes from the south gate, not the west gate (section 3).

## 2. Rules this design uses

Boxes, odds, prices, fragments, rarities and guarantees stay as they are in `collection-design.md`. Level 4 adds no currency and no tower.

## 3. Battlefield

The rocks that filled the middle in level 3 are gone, and the south gate of level 2 is open again. The north gate is shut. This is exactly the field of level 2.

```
 0 ....................      G  west gate, 17 squares from Olympus
 1 .....#..............      H  south gate, 13 squares from Olympus
 2 .....#......##......      #  rock
 3 ....................      O  Olympus
 4 .........#..........      .  free
 5 .................OOO
 6 G................OOO      Columns run from 0 to 19, left to right.
 7 .................OOO
 8 .........#..........
 9 ....................
10 ...##.......#.......
11 ............#.......
12 .........H..........
```

- Every square that is free in level 1 is free here, except the south gate at row 12, column 9. A piece standing there is given back at full price when the level begins, as in level 2.
- The south gate is shut in wave 1 and opens in wave 2, as in level 2. The break before wave 2 draws its route.
- **Cronus walks in from the south.** The Titans fought from Mount Othrys, which lies south of Olympus. Without walls he has 13 squares to walk, not 17 as from the west. That is 20 seconds instead of 26.
- Level 3 makes its own rule that no level frees a square that level 1 blocks. This map keeps it.
- There is no storm or other battlefield event.

**Other ways considered.**

- A pit of Tartarus in the middle of the map: it would look good, but level 3 has just blocked the middle.
- Three gates: saved for the last level.
- Cronus from the west: the base is already strong there after three levels, so the player would change nothing.

## 4. Enemies and waves

Ordinary enemies have 2.1 times their level 1 health (level 3 uses 1.4): infantry 126, runner 74, heavy 462, siege ram 336, harpy 116, Ker 126. Speed and damage stay the same.

### New enemies

Values are written as in `src/data/enemies.js`, before the 2.1.

| Enemy | hp | In this level | speed | dmg | cd | coins | path |
|---|---|---|---|---|---|---|---|
| **Karkinos**, giant crab | 110 | 231 | 1.0 | 10 | 1.2 | 10 | open |
| **Kampê**, jailer of Tartarus | 1300 | 2,730 | 0.8 | 40 | 1.4 | 60 | open |

**Karkinos** teaches the boss before the boss comes.

- It follows the maze. It grabs the first attacking tower that comes within 1.5 squares and holds on.
- While it holds, the crab stands still. The tower cannot shoot and loses 8 health a second.
- Kill the crab and the tower shoots again at once.
- One crab holds one tower, and a tower can only be held by one crab. It never grabs walls or Hestia.
- Counter: towers that cover each other. A tower standing alone cannot free itself.

**Kampê** is a mini-boss with her own health bar. She counts as a big enemy, so Ares hits her harder.

- She follows the maze and hits towers she passes, like a heavy.
- At 66% health she lets out 4 harpies. At 33% she lets out 2 heavies. They pay no coins. A line of text says so one second before.
- When she falls, the Cyclopes are free. They repair every standing wall and tower at once, for nothing. Rubble is not rebuilt.

### Waves

| Wave | West gate | South gate | Enemies | Coins from kills | Bonus |
|---|---|---|---|---|---|
| 1 | 16 infantry, 8 runners | | 24 | 120 | 80 |
| 2 | 12 infantry | 4 Karkinoi, 8 runners | 24 | 140 | 100 |
| 3 | 6 heavies, 10 harpies | 12 infantry | 28 | 214 | 130 |
| 4 | 14 infantry | Kampê | 15 | 130 | 160 |
| 5 | 5 Karkinoi | 7 siege rams, 6 heavies, 12 runners, 8 Keres | 38 | 334 | 190 |
| 6 | 3 Karkinoi | Cronus, 12 infantry, 4 heavies, 6 Keres | 26 | 188 | Level reward |

Start times and gaps, in the form the level files use (seconds):

| Wave | Groups |
|---|---|
| 1 | infantry at 0 gap 0.7; runners at 6 gap 0.5 |
| 2 | infantry at 0 gap 0.7; Karkinoi at 3 gap 2; runners at 10 gap 0.5 |
| 3 | heavies at 0 gap 1.6; infantry at 3 gap 0.7; harpies at 6 gap 0.6 |
| 4 | infantry at 0 gap 0.7; Kampê at 4 |
| 5 | rams at 0 gap 1.8; heavies at 2 gap 1.6; Karkinoi at 4 gap 1.5; runners at 6 gap 0.45; Keres at 12 gap 0.6 |
| 6 | infantry at 0 gap 0.8; heavies at 3 gap 2; Cronus at 5; Karkinoi at 10 gap 3; Keres at 16 gap 0.8 |

- Wave 1 is a warm-up.
- Wave 2 teaches the crab with four of them and little else.
- Wave 3 is a rest from new rules.
- Wave 4 tests the south side with one strong enemy. The next Titan comes the same way.
- Wave 5 is the real test before Cronus. Most of waves 5 and 6 comes through the south, where a base from level 3 is weakest. That is what stops an old base from winning without spending.
- **The Keres of level 3 come back in waves 5 and 6.** They fly to towers below 80% health. A tower that Cronus gives back has half its health, so it is just what they look for. Repair it, or let Hestia heal it. This ties the lesson of level 3 to this fight.

### What the notes say before each wave

1. "The rocks in the middle are gone and the north gate is shut. Moving is free, so move your northern towers to the south side. The south gate opens in the next wave, and Cronus will come that way."
2. "Giant crabs come next. A crab holds one tower so it cannot shoot. Kill the crab to free it."
3. "Heavies from the west, harpies above, soldiers from the south."
4. "Kampê comes from the south. She guards the prison of Tartarus, and she opens its doors when she is hurt."
5. "Everything at once, most of it from the south. After this comes Cronus, the same way."
6. "Cronus swallows your most valuable tower near him. Hurt him and he gives it back. Rhea has left you one stone."

## 5. Cronus

### The fight

10,000 health, 0.65 squares a second, 70 damage every 1.6 seconds to what he strikes by hand. He follows the maze. Slows work half as well on him, as on the other Titans.

| Phase | Health | Swallows | Can hold | Damage that brings one tower back |
|---|---|---|---|---|
| 1. The hunger | 100% to 60% | One tower, 5 seconds after the last | 2 | 2,000 |
| Metis's drug | At 60%, once | | | Everything comes back at once |
| 2. Hungrier | 60% to 25% | Two at once, 4 seconds after the last | 3 | 2,000 |
| 3. Nothing fills him | Below 25% | Two at once, 4 seconds after the last | 3 | 1,200 |

In phase 3 he takes 20% more damage. He does not walk faster.

### Step by step

1. **He arrives.** The first swallow is marked 5 seconds later, so nothing happens at the gate itself.
2. **He chooses.** He takes the tower you spent the most coins on, out of all attacking towers within 3 squares of him. If two are equal, he takes the nearer one. If none is in reach, he looks again every half second.
3. **The warning, 3 seconds.** A gold ring closes around the tower, his mouth opens, and the bar says "Cronus wants your Ares". He keeps walking. The choice does not change after it is shown.
4. **The swallow.** The tower lifts off and goes into his belly. Its square stays marked with its icon and nobody can build there.
5. **The belly.** Up to three icons show beside his health bar. The last one has a ring that fills as you hurt him.
6. **He gives one back.** When the ring is full, the last tower swallowed flies back to its own square with half its health. It starts shooting after 3 seconds. Then the ring starts again for the next tower.
7. **Metis's drug.** The first time he falls to 60% health, everything in the belly comes back. He stands still for 1 second. A swallow being prepared at that moment is cancelled.
8. **He dies.** Every tower still inside comes back with full health.

**A time limit.** A tower also comes back by itself after 20 seconds in the belly. It is there for a player who has fallen behind.

### Rhea's stone

In the myth Rhea gave Cronus a stone wrapped in cloth in place of Zeus.

- You have one stone in this fight. It costs nothing.
- During any 3-second warning a large button appears at the bottom of the screen: **"Give him the stone"**. Tapping the marked tower or pressing S does the same.
- He swallows the stone and your tower stays. He chokes and stands still for 1 second.
- When two towers are marked, from phase 2 on, the stone saves both. So keeping it can pay.
- It cannot be saved for another level, bought or found.

The button is at the bottom because a square on a phone is only 15 to 20 pixels wide. One tap on a wide button within 3 seconds is fair. A tap on a square is not.

A player who never sees the button can still win. The tests without the stone show this.

### How he differs from the other Titans

| | Atlas | Iapetus | Hyperion | Cronus |
|---|---|---|---|---|
| Way in | Straight | Maze, from the west | Maze, from the west | Maze, from the south |
| Attack | Circle around him | Line from him | Ring that burns or hides him | One tower, the most valuable |
| Damages towers | Yes | Yes | Yes | No, he takes them away |
| Bad layout | Towers packed near his path | Towers in a row | Nothing beside his Dawn spot | Your best tower within 3 squares of the south route |
| Good layout | Strong towers by the straight line | Spread around the route | Strength around one spot | Long arms far back, cheap towers in front |
| Key moment | Below 25% | Menoetius at 65% | Dawn | The stone, and the drug at 60% |

## 6. What exactly happens to a tower

This is the part that must feel fair. These are the full rules.

| Question | Answer |
|---|---|
| Is anything lost? | No. Level, coins spent and fragments all stay with the tower |
| Is anything refunded? | No, because nothing is lost |
| How much health does it have when it comes back? | Half. Full if Cronus has died |
| What if it was being repaired? | The part of the repair not yet done is paid back |
| Can he swallow a wall? | No |
| Can he swallow Hestia? | No. He only takes towers that attack |
| Can he swallow rubble, or a tower still being built? | No |
| Does the square stay closed to enemies? | No. It opens, as it does when a tower is destroyed. The dotted route changes at once |
| What if an enemy stands there when the tower returns? | It waits until the square is clear |
| Does Athena's protection stop him? | No. It stops damage, and this is not damage |
| Do Hades's shades vanish? | No. They stay until their time runs out |
| Do synergies stop? | Yes, while one of the pair is in the belly |
| **What if I had only that tower?** | **He leaves it. He never takes a tower if fewer than three attacking towers stand, and he always leaves two standing.** Instead he hits the nearest tower in reach with his sickle: 60 damage after a 1.5 second warning, no stun |
| What if I lose the level? | The base goes back to how it was when the level began, as in every level |
| What if I win while towers are inside? | They cannot be. He must die for you to win, and then they all come back |
| What if I leave or reload? | The same as losing |

## 7. Counterplay

| Player has | What works |
|---|---|
| Any base | Keep the most valuable tower more than 3 squares from the south route. It is then never chosen |
| Any base | Use the stone on the tower you need most, not on the first one marked |
| Any base | A longer south route. Each extra square is about 1.5 seconds |
| **Only common towers** | He takes one Archer Post out of 15 or so. That is a small loss. An Archer Post reaches 4 squares and Tyche 3.5, so both can shoot from outside his reach |
| Ares or Athena | They only reach 2.5 squares, so Ares must stand in danger to hit. That is the gamble: he does the most damage to Cronus and is an obvious meal |
| Apollo, Artemis, Zeus | They reach 5, 6.5 and 4.5 squares. They can stay out of danger |
| Poseidon | Half the usual slow still gives more seconds |
| Hestia | Heals the returned tower from half health, so the Keres leave it alone. Crabs also hurt less |
| Any base | Repair the returned tower at once. A repair during a wave takes up to 8 seconds |

Cheap bait does not work, because he takes the most valuable tower in reach. But a middling tower in reach, with the best one outside it, does work. That is the intended answer, and a player can find it.

A base with towers of equal value loses the least. So being swallowed costs a common base little each time. What makes the fight hard for such a base is that it does less damage (section 9).

## 8. Economy, rewards and what carries over

- Starting coins: 300. Before the Titan wave 1,898 coins are available in all: 300 at the start, 938 from kills and 660 in bonuses. Level 3 gives 1,622 counted the same way, and level 2 gives 1,250.
- A base that beats level 3 is worth about 3,400 coins. A winning level 4 base is worth about 4,800. (Measured on test bases.)
- Box price stays at 80. Level 4 sells its own 3 boxes.

| Reward | First win | Later wins |
|---|---|---|
| Reward box | 1 | 0 |
| Cronus's Titan Chest, 3 cards, at least one Rare or better | 1 | 0 |
| Leftover earned coins to the treasury | Yes | No |
| Set payment | | 20 coins |
| Base grows | Yes | No |

The chest opening: the stone comes up first, then the lid opens.

**Carries over from level 3:** walls, towers, their levels and places, Olympus upgrades, cards, fragments, treasury and guarantees. Everything starts repaired. The base grows once in this level.

**Does not carry over:** coins, damage, and Rhea's stone.

**The old base in the new field.** After level 3 most bases are strong in the west and north. The north gate is shut now, so towers built only for it are idle. Moving is free before wave 1 and in every break. The first note says this.

Level 4 opens after the first win over Hyperion.

### Tips after a loss

| Lost in wave | Tip |
|---|---|
| 1 | "The north gate is shut now. Move the towers that guarded it to the south side. Moving is free." |
| 2 | "A crab holds one tower. Let a second tower cover the first, so it can shoot the crab." |
| 3 | "Soldiers come from the south while heavies come from the west. Put towers where both routes meet." |
| 4 | "Kampê walks in from the south. Build there now: Cronus comes the same way." |
| 5 | "Rams ignore the maze and crabs hold towers. Keep several towers near Olympus that cover each other." |
| 6 | "Keep your most valuable tower more than 3 squares from the southern route. Cronus takes the best one he can reach. Keep the stone for the tower you cannot do without." |

## 9. Can he be beaten in the time?

### By hand

**What he takes.** 75% of 10,000 is 7,500. The last 2,500 only need 2,083, because he takes 20% more. Together **9,583 damage**.

**How long you have**, with no maze at all:

| Part | Seconds |
|---|---|
| Walking 13 squares at 0.65 | 20 |
| Standing still after the drug | 1 |
| Choking on the stone | 1 |
| Breaking Olympus: 70 damage every 1.6 seconds is 44 a second | 23 with 1,000 health, 30 with 1,300, 39 with 1,700 |
| **Total** | **45, 52 or 61** |

**What you need:** 9,583 / 45 = 213 damage a second if Olympus is not upgraded, 184 with one upgrade, 157 with both. A maze that adds 15 squares on the south route adds 23 seconds. With one upgrade that brings it down to 9,583 / 75 = 128.

**What towers give against him**, at level 2, one target:

| Tower | Sum | A second |
|---|---|---|
| Archer Post | 13 x 1.4 / 1.0 | 18 |
| Tyche | 15 x 1.4 x 1.3 (average luck) / 1.0 | 27 |
| Athena | 16 x 1.4 / 1.5 | 15 |
| Ares | 55 x 1.4 x 1.5 / 1.3 | 89 |
| Hephaestus | 14 x 1.4 / 1.2, plus fire 18 x 1.4 | 42 |
| Apollo | 19 x 1.4 / 1.1 | 24 |
| Artemis | 50 x 1.4 / 2.0 | 35 |
| Hermes | 8 x 1.4 / 0.35 | 32 |
| Zeus | 40 x 1.4 / 1.8 | 31 |
| Poseidon | 22 x 1.4 / 1.4 | 22 |
| Hades, without shades | 32 x 1.4 / 1.6 | 28 |

**Measured in the built game**, over 645 wins by planned bases: the fight lasts 39 seconds on average, and 41 for the 258 wins with common gods only. That is about 230 damage a second. It works only when the towers stand where he walks. Towers left at the old north gate do nothing.

**What the swallowing costs.** He takes 4.6 towers in a won fight and keeps each for about 5 seconds. A tower he takes from a common base has cost 99 coins on average, from a base with Zeus 186.

### How the built game was tested

- 335 different bases that had won levels 1, 2 and 3 in the real game without any fragments. They come from 409 bases that were tried, and the first winning try was kept, so weaker ones are in. They are worth 2,666 to 3,600 coins. 178 of them have only common gods.
- No fragments and no boxes in level 4. The stone goes to the first warning. Repairs at 60% health, except where nothing is spent.
- "Planned" means: move idle towers to where both routes meet, keep the dear ones out of his reach, and spend the coins there. The details are random. "Scattered" means random spending around Olympus without moving anything.

| Player | All bases | Common gods only |
|---|---|---|
| Spends nothing | 9 of 2,868 (0.3%), from 2 of 335 bases | 0 of 1,543 |
| Spends nothing, but moves towers (free) | 48 of 466 (10%) | 27 of 237 (11%) |
| Upgrades to level 2 only | 8 of 466 (2%) | 3 of 237 (1%) |
| Scattered spending | 33 of 466 (7%) | 3 of 237 (1%) |
| Planned | 298 of 466 (64%) | 140 of 237 (59%) |

**Bases with a winning plan in 16 tries**, common gods only: 175 of 178 (98%) with planned tries, 58% of the single tries. Among the 60 weakest of these bases it is 57. With scattered tries it is only 8 of 113 (7%). So the level asks the player to move the old base, and the first note says so.

**Scripted players:** mixed gods, a maze, common gods alone and archers alone each win 5 runs of 5, the last two without a fragment. They also win without the stone (2 runs each). The same four bases lose every run when they do nothing or spend carelessly.

**Does the swallowing matter?** The same 643 plans with the same luck, 338 of them with common gods only:

| Version | Wins | Common gods only | Olympus health left |
|---|---|---|---|
| No swallowing, no pauses | 70.6% | 67.2% | 375 |
| As built, stone on the first warning | 62.4% | 59.2% | 328 |
| As built, stone never used | 61.3% | 58.0% | 308 |
| As built, but without the two pauses | 60.8% | 58.0% | 295 |

So swallowing makes the fight harder by about 8 points, and the stone is worth about 1 point. The stone saves one tower. It does not decide the fight.

### What changed while building, and why

| What | Proposal | Built | Why |
|---|---|---|---|
| Waves 5 and 6 | 5 rams west, 5 heavies south; infantry west with Cronus | 7 rams and 6 heavies south; infantry and 4 heavies south with Cronus | With the proposal's waves, spending nothing won 18% of 350 runs. The new waves alone brought it to about 3% |
| Ordinary enemies | 1.9 times | 2.1 times | Brought it down to 0.3%, and cut wins by moving alone |
| Cronus | 8,000 health | 10,000 | The same |
| Time between swallows | 9 and 7 seconds | 5 and 4 | At first swallowing made the fight easier: see below |
| Towers at once | One, two in phase 3 | One, two from phase 2 on | The same |
| Damage that brings one back | 900, 450 in phase 3 | 2,000, 1,200 in phase 3 | The same, and he has more health |
| Pause after a return | 2 seconds | 3 | The same |
| Drug | He stands still for 4 seconds | 1 second | The same |
| Stone | He stands still for 3 seconds | 1 second | The same |

**The mistake the test caught.** With the proposal's numbers and the new waves, planned bases won 74% with the swallowing and 68% without it (234 plans). Seven seconds of standing still were worth more to the towers than the swallowed ones cost. The same happened in the proposal's own test when he stood still during the warning. So he now hardly stops at all.

### What the tests do not show

- All players in the tests are scripts. Nobody has played it. The 3-second warning, the button and the look of a tower in the belly need a hand test on a phone.
- Moving towers is free, so a player who only moves still wins 1 run in 10. That takes some thought, so it was left.
- A player who never moves the old base will lose nearly always. If that feels unfair by hand, lower the 2.1 first.
- The bases have no fragments. A player with many duplicate cards will find it easier.

## 10. Risks

| Risk | Plan |
|---|---|
| Losing the best tower feels like a punishment for good play | It always comes back, the icon stays in view, and one stone is free. Watch the first hand test for this above all |
| An old base wins without spending | Done: most of waves 5 and 6 comes through the south, and health went up a little after that |
| A returning tower closes a route and traps enemies or makes Cronus walk back and forth | Automatic test with random mazes. If he can be made to walk back and forth, his next swallow should not open a wall of the maze: skip towers that stand in a closed line |
| Players leave everything within 3 squares of the south route empty | Allowed. It is the intended answer, and it costs Ares, Athena and Hephaestus their targets |
| The button is missed | It is wide, at the bottom, and explained in the note before the wave. It is not needed to win |
| Crabs hold up common bases for long | They did: 45 seconds in all in half of the runs, against 15 for bases with Zeus. Lower the crab's health before anything else if common bases struggle |
| Kampê reaches Olympus in most tests | She did 29 damage a second there. Acceptable for a mini-boss, but watch it |

## 11. Myth

| From myth | Source |
|---|---|
| Cronus swallowed each child at birth, because he feared one would overthrow him | Hesiod, *Theogony* 453 onwards; Apollodorus 1.1.5 |
| Hestia first, then Demeter, Hera, Hades and Poseidon | Apollodorus 1.1.5 |
| Rhea gave him a stone in swaddling clothes instead of Zeus | Hesiod; Apollodorus 1.1.7 |
| Metis gave him a drug. The stone came up first, then the children | Apollodorus 1.2.1 |
| The stone came up first and the children in reverse order | Nonnus, *Dionysiaca* 12.43 and 41.65, as cited by Theoi |
| The Titans fought from Othrys for ten years | Hesiod, *Theogony* 617 onwards |
| Kampê guarded the Cyclopes and the Hundred-Handers in Tartarus. Zeus killed her and freed them | Apollodorus 1.2.1 |
| He used a sickle, against his father Uranus | Hesiod, *Theogony* 147 onwards |
| A giant crab helped the Hydra and bit Heracles's foot | Apollodorus, as cited by Theoi, "Karkinos" |

**Invented for the game:** swallowing towers, every number, the limit of three, the choice of the most valuable tower, Kampê letting out harpies and heavies, the Cyclopes repairing the base, and crabs in the army of Cronus. In the myth there is one crab, it belongs to a later story, and it bites a foot.

In the myth the drug comes before the war. Here it comes during the battle.

One thing to avoid: Cronus the Titan and Chronos, Time, were mixed up already in ancient times. This design uses the Titan only. He has no time powers.

## 12. Place in the campaign

| Order | Titan | What the level teaches |
|---|---|---|
| 1 | Atlas | Walls, mazes, and why a maze alone is not enough |
| 2 | Iapetus | Two fronts, flyers, spacing |
| 3 | Hyperion | Damage at the right moment |
| 4 | **Cronus** | Losing towers and winning them back |
| Final | Typhon | Everything together, with Zeus's lightning stolen |

Level 4 prepares level 5. There, too, something is taken and won back.

## 13. What building it involves

1. **Level data:** `level4.js`, the level list, and Cronus in the list of Titan Chests.
2. **Karkinos:** the hold, and its release when it dies.
3. **Kampê:** a second health bar, two releases, the free repair.
4. **Cronus:** the choice, the warning, the belly, giving back, the drug, the sickle when few towers stand.
5. **The belly in the save and rules:** a swallowed tower must still count as part of the base. Its square must be reserved. A layout saved after a win must have every tower.
6. **The stone:** one new command, `stone`, recorded like every other command.
7. **Screen:** belly icons with a ring, the gold ring on the marked tower, the button.
8. **Placeholder models:** crab, Kampê, Cronus, the stone.

### Test plan

Rules:
- He takes the most expensive attacking tower within 3 squares, and the nearer one when two are equal.
- He never takes a wall, Hestia, rubble or a tower being built.
- With two attacking towers he takes none. With three he takes at most one, also when he takes two at once.
- The warning lasts 3 seconds, he keeps walking, and the target does not change.
- 2,000 damage (1,200 in phase 3) gives back the last tower swallowed, with the same level, coins spent and fragments, at half health.
- The drug at 60% empties the belly and cancels a warning. It works even if one hit takes him from 61% to 20%.
- After 20 seconds a tower returns by itself.
- His death returns everything at full health, and the saved base has every tower.
- Losing gives the base from the start of the level.
- Nothing can be built on a reserved square. A tower waits for an enemy to leave it.
- The stone works once, only during a warning, and saves both towers when two are marked.
- A crab lets go when it dies, when its tower is destroyed, and when Cronus swallows its tower.
- An enemy is never stuck after a tower leaves or returns, in 500 random mazes, including closed ones.

Balance:
- Spending nothing does not win. (Measured: 0.3% of runs, and none with common gods only.)
- Common gods alone, mixed gods and one maze each win 5 runs of 5 with a scripted plan.
- At least 40% of common bases have a winning plan in 16 tries. (Measured: 98% with planned tries, 7% with scattered ones.)
- Swallowing makes the fight harder than no swallowing.

By hand:
- Desktop and phone: can you see which tower is marked, reach the button in time, and tell what is in the belly?
- Ask one question afterwards: did losing a tower feel tense or unfair?

Not included: final art, sound, heroes and new gods.

## Sources

- [Cronus, Theoi](https://www.theoi.com/Titan/TitanKronos.html)
- [Apollodorus, Library, book 1, Theoi](https://www.theoi.com/Text/Apollodorus1.html)
- [Kampê, Theoi](https://www.theoi.com/Ther/DrakainaKampe.html)
- [Kouretes, Theoi](https://www.theoi.com/Georgikos/Kouretes.html), for the stone
- [Karkinos, Theoi](https://www.theoi.com/Ther/Karkinos.html)
- [Mount Othrys, Wikipedia](https://en.wikipedia.org/wiki/Mount_Othrys), for the Titans' base. The page as read does not say that Othrys lies south of Olympus. That is from general geography
