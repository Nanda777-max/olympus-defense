# Olympus Defense: gameplay draft

Status: approved on 31 December 2026, with Three.js and the base carrying over between levels. Level 1 is built.

All numbers are starting guesses. The live values are in `src/data/`, and changes from this draft are listed in `docs/status.md`.

## 1. The game in short

You defend Mount Olympus from the Titans. Enemies march from the gate to your temple. You build god towers to kill them and walls to decide where they walk. Survive the waves, beat the Titan at the end, and your Olympus grows stronger. Later, you take that same Olympus into battle against a friend.

**It works if** players change their maze between waves because they saw a weak spot.
**It fails if** one maze is always best, or if walls feel like a chore.

### Decided by the project owner

- Browser game on GitHub Pages, free, no Firebase.
- Single player is tower defence. Multiplayer is two players attacking each other's bases.
- Walls can be built as mazes, however the player likes.
- Isometric 3D, placeholder models first, final art later.
- Progress saves in the browser, with Google Drive as backup.
- No multiplayer code until its own design is approved.
- Gods that work well together get synergies, and battlefield events change a level for a while.
- Four worries to answer by testing: 40 walls may be too strong, towers placed during waves may be abused, 790 coins may be too generous, and free rebuilding between levels may remove commitment.
- Tower rarity will be discussed later. The table in section 5 is a placeholder.

Everything else here is a proposal.

## 2. The battlefield

A grid of 20 by 13 squares. The gate is on the left and Olympus is on the right, in the same place in every level. Rocks block both walls and towers.

```
G gate   O Olympus   # rock   * enemy route

No walls: 17 steps           Three barriers, 29 walls: 52 steps
....................         .....w..****w.......
.....#..............         .....#..*w.*w.......
.....#......##......         .....#..*w.*##......
....................         .....w..*w.*w.......
.........#..........         .....w..*#.*w.......
.................OOO         .....w..*w.*w....OOO
G****************OOO         G**..w..*w.*w....OOO
.................OOO         ..*..w..*w.*w....OOO
.........#..........         ..*..w..*#.*w....*..
....................         ..*..w..*w.*w....*..
...##.......#.......         ..*##w..*w.*#....*..
............#.......         ..***w..*w.*#....*..
....................         ....*****w.*******..
```

Both routes come from a real path search on this map.

## 3. Maze rules

1. **Build walls on any free square**, up to **40 walls**. That is enough for three full barriers but not four.
2. **Towers block squares too**, so they can be part of the maze.
3. **Enemies take the shortest open route.** The route is drawn on the ground and updates as you place a wall, before you pay.
4. **You may close every route.** The game warns you first. Enemies then break through at the weakest wall on the way to Olympus.
5. **A broken wall is a hole.** Enemies use it at once if it makes their route shorter.
6. **Siege enemies and Titans ignore the maze.** They go straight for Olympus and smash what is in the way. A maze alone never wins.
7. **Walls are placed and sold only between waves.** You can repair at any time. This stops players opening and closing a gap to make enemies walk back and forth forever.
8. **Towers can be placed during a wave**, with two limits. They may not change the enemy route at all, and they take 6 seconds to build, during which they do not shoot and have half health. Rebuilding a destroyed tower takes 6 seconds too.

| Wall | Value |
|---|---|
| Cost | 3 coins (was 5: full mazes could never win at that price) |
| Health | 120, then 240 and 400 when upgraded (10 and 20 coins) |
| Repair | Half the build cost, scaled to the damage |
| Sell | Half of what was spent |

The choice this creates: a full maze costs 87 of your first 300 coins, which is most of a tower.

## 4. One level

1. **Prepare.** Start with 300 coins. There is no timer before wave 1.
2. **Wave.** Press Start. Towers fire on their own. You repair, upgrade and add towers.
3. **Break.** 30 seconds. Start early for 1 coin per second skipped.
4. **Repeat**, harder each time.
5. **Titan wave.** A warning, a large health bar, then the boss.
6. **Win** when the Titan and every remaining enemy are dead. **Lose** when Olympus reaches 0.

Always on screen: coins, wave number, enemies left, countdown and Olympus health.

### Level 1: The Sky Bearer

| Wave | Enemies | Coins for kills | Wave bonus |
|---|---|---|---|
| 1 | 10 infantry | 50 | 40 |
| 2 | 10 infantry, 8 fast | 90 | 60 |
| 3 | 12 infantry, 6 fast, 4 heavy, 2 siege | 170 | 80 |
| 4 | Atlas, 8 infantry, 3 siege | 76 | Level reward |

Starting coins, kills and wave bonuses add up to 790 before the boss, plus anything earned by starting waves early.

### Battlefield events

Events are announced in the break before they happen, so you can prepare. Each lasts one wave and helps one side as well as hurting the other.

| Event | Effect | In the demo |
|---|---|---|
| **Storm** | Zeus attacks 30% faster. Archer Posts lose 1 square of range | Yes, in wave 3 |
| Earthquake | A few walls crack and lose 40% health. Enemies are stunned for 2 seconds | Later |
| Eruption | Lava closes some squares for a wave. Enemies next to it burn | Later |
| Eclipse | All towers see 1 square less. Hades and Hecate deal +30% | Later |
| Blessing of the Muses | Repairs are free for one break | Later |

### Olympus

1,000 health. Upgrades: 1,300 for 120 coins, then 1,700 for 220 coins. The second upgrade also makes the temple shoot nearby enemies.

## 5. Towers

Speed is seconds between shots. Range is in squares.

### In the first demo

| Tower | Rarity | Cost | Health | Damage | Speed | Range | What it does |
|---|---|---|---|---|---|---|---|
| Archer Post | Common | 50 | 150 | 9 | 1.0 | 4 | Cheap and reliable |
| Athena | Rare | 100 | 300 | 8 | 1.5 | 2.5 | Nearby walls and towers take 25% less damage and slowly heal |
| Ares | Rare | 130 | 260 | 55 | 1.3 | 2.5 | One heavy hit, +50% against heavies and Titans |
| Poseidon | Epic | 110 | 200 | 16 | 1.4 | 3.5 | Splash that slows by 35% for 2 seconds |
| Zeus | Legendary | 160 | 180 | 40 | 1.8 | 4.5 | Lightning that jumps to 3 enemies |

| Upgrade | Cost | Effect |
|---|---|---|
| Level 2 | 70% of build cost | +40% damage, +25% health |
| Level 3 | 120% of build cost and 10 of that god's fragments | +40% damage again, and a special |

Level 3 specials:
- **Archer Post:** two arrows per shot.
- **Athena:** a shield absorbs the first hit on each nearby structure every 10 seconds.
- **Ares:** each kill makes him attack faster for 5 seconds.
- **Poseidon:** every fifth shot is a wave that pushes enemies back two squares.
- **Zeus:** lightning jumps to 5 enemies and briefly stuns the first.

A destroyed tower leaves rubble. Rebuild it there for 60% of the price and it keeps its level.

### Synergies

A synergy works when both gods are in play and close enough to hit or cover the same spot. The game shows its name when it first happens.

| Synergy | Gods | Effect | In the demo |
|---|---|---|---|
| **Storm Surge** | Poseidon + Zeus | Enemies slowed by Poseidon are wet. Lightning deals +25% to them and jumps one square further | Yes |
| **War Council** | Athena + Ares | An Ares tower inside Athena's range attacks 15% faster | Yes |
| Moonlit Hunt | Artemis + Apollo | Enemies hit by both within 2 seconds take +20% damage | Later |
| Divine Forge | Hephaestus + any tower | Burning enemies lose their armour | Later |
| Final Rest | Hypnos + Thanatos | Sleeping enemies can be finished below 25% health instead of 15% | Later |
| Underworld Court | Hades + Persephone | Shades last twice as long in winter | Later |

Synergies help good placement. They must never be needed to win.

### Gods for later

| God | Rarity | Cost | Damage | Speed | Range | What it does |
|---|---|---|---|---|---|---|
| Hestia | Common | 60 | 0 | - | 3 | Hearth that slowly heals structures |
| Demeter | Common | 80 | 0 | - | - | Harvest: 15 coins at the end of each wave |
| Tyche | Common | 70 | 6 | 1.0 | 3.5 | Lucky hits: a 15% chance of triple damage |
| Hermes | Rare | 90 | 7 | 0.35 | 3.5 | Very fast shots, and extra coins from kills |
| Artemis | Rare | 120 | 48 | 2.0 | 6.5 | Long range, hits the fastest enemy first |
| Hephaestus | Rare | 110 | 14 | 1.2 | 2.5 | Fire that burns, and cheaper repairs nearby |
| Dionysus | Rare | 100 | 5 | 2.0 | 3 | Drunk enemies stumble backwards for a moment |
| Nike | Rare | 110 | 0 | - | 2.5 | Nearby towers deal +20% damage |
| Boreas | Rare | 105 | 8 | 1.6 | 3.5 | North wind, freezes on every fourth hit |
| Asclepius | Rare | 105 | 0 | - | 3 | Heals nearby towers and your hero much faster than Hestia |
| Triton | Rare | 100 | 12 | 1.8 | 3.5 | Horn blast that pushes a group back one square |
| Britomartis | Rare | 95 | 4 | 3.0 | 4 | Net that holds one enemy still for 2 seconds, and pulls flyers down |
| Apollo | Epic | 140 | 26 | 1.1 | 5 | Piercing light that hits everything in a line |
| Aphrodite | Epic | 130 | 0 | 6.0 | 3 | Charms one enemy to fight for you for 4 seconds |
| Hera | Epic | 135 | 18 | 1.5 | 3.5 | Marks an enemy to take +30% damage from everyone |
| Hecate | Epic | 140 | 20 | 1.5 | 3.5 | Curse that spreads when the target dies |
| Nemesis | Epic | 125 | 0 | - | 2.5 | Returns 60% of damage dealt to nearby structures |
| Hypnos | Epic | 120 | 0 | 7.0 | 3 | Puts a small group to sleep; damage wakes them |
| Ariadne | Epic | 120 | 0 | - | 3 | Lost in the labyrinth: enemies near her sometimes take a wrong turn and walk back a few squares |
| Circe | Epic | 135 | 0 | 8.0 | 3 | Turns one enemy into a harmless pig for 5 seconds |
| Persephone | Epic | 130 | 15 | 1.5 | 3 | Changes each wave: spring heals structures, winter slows enemies |
| Hades | Legendary | 170 | 30 | 1.6 | 3.5 | Enemies killed in range rise once as your shades |
| Thanatos | Legendary | 165 | 25 | 1.5 | 3 | Instantly kills enemies below 15% health, never Titans |

## 6. Heroes (after the demo)

You bring **one hero** into a level. They stand on a square, fight on their own, and can be moved between waves. Each has one skill you trigger yourself and one flaw taken from their myth.

| Hero | Rarity | Health | Damage | Skill | Flaw |
|---|---|---|---|---|---|
| Atalanta | Rare | 300 | 22 | Sprint: moves anywhere during a wave | Stops to pick up coins that land nearby |
| Jason | Rare | 400 | 20 | Argonauts: calls 4 fighters for 15 seconds | Weak when alone |
| Odysseus | Epic | 380 | 26 | Trojan Horse: a decoy that enemies attack | Fast enemies target him first |
| Orpheus | Epic | 220 | 0 | Song: all enemies in range slow down | Stops if anything hits him |
| Theseus | Epic | 480 | 34 | Thread: +50% damage inside your maze for 10 seconds | Normal strength outside the maze |
| Bellerophon | Epic | 340 | 38 | Pegasus: flies over the field, striking a line | Out of action for 10 seconds afterwards |
| Perseus | Legendary | 420 | 36 | Medusa's head: turns enemies ahead to stone for 4 seconds | Long wait between uses |
| Achilles | Legendary | 700 | 48 | Rage: cannot be hurt for 6 seconds | Archers do triple damage to him |
| Heracles | Legendary | 800 | 60 | Labour: throws the nearest heavy enemy back to the gate | Sometimes hits your own walls |

## 7. Enemies

Speed is squares per second.

| Enemy | Health | Speed | Damage | Coins | Behaviour |
|---|---|---|---|---|---|
| Infantry | 60 | 1.6 | 6 | 5 | Follows the route, attacks Olympus, or a wall if every route is closed |
| Fast | 35 | 2.8 | 4 | 5 | Follows the route, hard to hit |
| Heavy | 220 | 0.9 | 16 | 14 | Follows the route, attacks towers it passes |
| Siege | 160 | 1.1 | 30 to structures | 12 | Goes straight through walls |

### Monsters for later levels

| Monster | Trick | Counter |
|---|---|---|
| Harpies | Fly over the maze and steal coins | Artemis, Archer Posts |
| Minotaur | Speeds up on long straight paths | Mazes with many turns |
| Cyclops | Throws rocks at towers from range | Long-range towers |
| Hydra | Splits into two smaller hydras when killed | Fire from Hephaestus |
| Medusa | Turns the nearest tower to stone for a while | Kill her first, or use Perseus |
| Chimera | Breathes fire along a row of walls | Break up long walls |
| Cerberus | Three health bars, one per head | Slow and focused fire |
| Sirens | Nearby towers stop shooting | Orpheus |
| Stymphalian birds | A flock that drops metal feathers | Splash damage |
| Empousa | Looks like infantry until she is close | Towers near Olympus |
| Lamia | Heals by hitting structures | Athena |
| Keres | Attack only damaged structures | Repair in time |
| Erinyes | Hunt the tower with the most kills | Spread your damage |
| Talos | Bronze giant, armoured except from behind | Towers after a turn |
| Antaeus | Heals while standing still | Push or keep him moving |
| Graeae | Three sisters who share one eye; only one can attack at a time | Kill the one with the eye |
| Nemean Lion | Hide that arrows cannot pierce | Ares, Zeus or a hero |
| Colchis Bulls | Bronze bulls that charge in a straight line and breathe fire | Turns, and Poseidon |
| Sown Warriors | Skeletons that rise again once after dying | Splash damage |
| Myrmekes | Giant ants that dig under one wall | A second wall behind the first |
| Teumessian Fox | So fast that most shots miss | Nets, slows and stuns |
| Gegeines | Six-armed giants who hit three structures at once | Space your towers out |
| Telchines | Sea smiths who armour the enemies around them | Kill them first |
| Karkinos | Giant crab that clamps a tower so it cannot fire | Athena, or quick damage |
| Arachne | Spins webs that slow nearby towers | Hephaestus |

## 8. Titans

| Order | Boss | What makes the fight different |
|---|---|---|
| 1 | **Atlas** | Carries the sky. Slams break walls and stun towers |
| 2 | **Iapetus** | Calls his sons to fight beside him |
| 3 | **Hyperion** | Three phases: Sun burns, Moon hides him, Dawn heals him |
| 4 | **Cronus** | Swallows your towers. Hurt him enough and he gives them back |
| Final | **Typhon** | Storm monster. Steals Zeus's lightning until you win it back |

**Mini-bosses** for the middle of longer levels: **Python**, whose poison spreads along your walls, **Ladon**, a many-headed dragon that guards a pile of coins, and **Kampê**, the jailer of Tartarus, who frees a random monster when hurt. Two more Titans, **Krios** and **Koios**, are spares if the campaign grows.

Typhon is not a Titan. In the myths he attacks Zeus after the Titans have fallen, so he makes a natural last boss. The myths say little about Iapetus and Hyperion, so their fights are mostly invented.

### Atlas in the demo

2,600 health (was 3,000), 0.6 squares per second, 60 damage to structures.

1. **Full health to 60%:** walks straight at Olympus. Every 8 seconds he slams the ground, damaging structures within 2 squares and stunning towers there for 3 seconds. A red circle shows where, 1.5 seconds before.
2. **60% to 25%:** calls 6 infantry, twice.
3. **Below 25%:** drops the sky. He walks 50% faster but takes 30% more damage.

## 9. Collecting towers

- **The demo gives you all five towers**, so nothing is locked while you test.
- A **test reward box** shows how collecting will work. Boxes come from playing. There is no real money anywhere.

| Rarity | Chance | Fragments from a duplicate |
|---|---|---|
| Common | 60% | 5 |
| Rare | 27% | 5 |
| Epic | 10% | 4 |
| Legendary | 3% | 3 |

- **Guarantee:** an Epic or better within 10 boxes, and a Legendary within 50.
- The odds are shown on the box.
- Each god can also be unlocked directly by finishing set levels, so luck never blocks the campaign.
- The demo starts you with 10 fragments for each tower, enough to try one level 3 upgrade of each.

## 10. Your base carries over

Every level uses the same battlefield, so **your Olympus stays built from one level to the next**. After a win, your walls, towers and upgrades are saved and repaired. In the next preparation phase you can move things around. If you lose, you go back to how the base was when the level began.

**Changed after feedback:** moving is not free. Moving a structure costs 25% of what was spent on it, so where you build is a real decision. Repairs after a win are still free.

This gives "I'm on level 5 and you're on level 2" a real meaning: the level 5 base has more in it. It is also the base you would bring to multiplayer.

The demo has one level, so it only needs to save the layout. The full carry-over comes with level 2.

## 11. Multiplayer direction (not in the demo)

- One player creates a room and sends a link. The browsers connect directly, with a free matchmaking service introducing them.
- Each player brings their saved Olympus. Both defend and attack at the same time.
- Kills earn **favour**. Spend it to send monsters into the other player's maze.
- The first Olympus to fall loses. The loser keeps everything.
- Two modes: **Show of strength** uses your real bases. **Fair fight** gives both players the same budget.

After the demo, this gets its own design covering connections, lag, dropped players and cheating.

To keep that possible, the demo runs its rules in fixed time steps with seeded randomness, and every player action is a small recorded command.

## 12. How it is built

**Three.js in the browser, no build step.** The rules never touch the drawing code, so whole levels can be tested without a screen.

| Option | Cost | Why or why not |
|---|---|---|
| **Three.js** (proposed) | Free | Small download, runs directly on GitHub Pages, easy to test automatically |
| Godot | Free, open source, no royalties | Good editor. Larger download, its docs warn about Safari issues, and C# projects cannot be exported to the web in Godot 4 |
| Unity | Free under US$200,000 a year in revenue and funding | Strongest editor and asset store. Heaviest choice for a small browser game |

| Part | Job |
|---|---|
| `data/` | Towers, enemies, bosses, levels, prices, box odds |
| `sim/grid` | Squares, placement rules, route finding |
| `sim/waves` | Spawning, breaks, countdown |
| `sim/combat` | Targeting, damage, slows, stuns, destruction |
| `sim/economy` | Coins, repairs, upgrades, fragments |
| `sim/bosses` | One behaviour per Titan |
| `sim/game` | Runs a level and decides win or loss |
| `view/` | 3D scene, camera, placeholder models |
| `ui/` | Buttons, health bars, messages |
| `save` | Browser storage |

Screens send commands to `sim/game`. It updates the parts and sends back events, such as "wall broken", which the 3D view shows.

### Risks

| Risk | Plan |
|---|---|
| One maze is always best | Siege enemies, flyers and Titans each punish a different layout |
| Enemies get stuck when the maze changes | Automatic tests with random mazes, including closed ones |
| Coins are too easy or too tight | A test player runs the level many times with different plans |
| Slow on phones | Limit enemies on screen and use simple shapes |

## 13. The first demo

**In:** level 1 from start to finish, five towers with three upgrade levels, mazes, repair, four enemy types, four waves, Atlas, win and loss screens, the test reward box, saving the layout.

**Not in:** other gods, heroes, later monsters, sign-in, Drive backup, multiplayer, final art, sound.

**Done when:**
- The level can be won and lost by playing it in the browser.
- Building nothing loses.
- At least two clearly different layouts can win, one of them without a full maze.
- Placement, routes, attacks, upgrades, repairs, destruction and every Atlas phase have passing tests.
- A status document lists what is done, what is left and any known bugs.

## 14. Research notes

Gods, Titans, heroes and creatures were checked against Wikipedia's mythology pages. Some monster counters and every number are invented for this game.

The Riordan (Percy Jackson) wiki's monster and god lists were used to find more names. Only figures from the original Greek stories were taken, and their abilities here are our own. Greek myths are free for anyone to use. The books' own characters and ideas, such as Camp Half-Blood, celestial bronze, Festus or Mrs. O'Leary, are not, so they stay out.

The Greek Myth wiki's page on deities was read too. Its monster page asked for a human check, so it was not read. The extra names have not been checked one by one against a second source.

Sources: [Titans](https://en.wikipedia.org/wiki/Titans), [Titanomachy](https://en.wikipedia.org/wiki/Titanomachy), [Typhon](https://en.wikipedia.org/wiki/Typhon), [Greek deities](https://en.wikipedia.org/wiki/List_of_Greek_deities), [Greek creatures](https://en.wikipedia.org/wiki/List_of_Greek_mythological_creatures), [Riordan wiki monsters](https://riordan.fandom.com/wiki/Monsters), [Riordan wiki gods](https://riordan.fandom.com/wiki/Greek_Gods), [Greek Myth wiki deities](https://greek-myth.fandom.com/wiki/Deities), [Unity plans](https://unity.com/products), [Unity fee cancellation](https://unity.com/blog/unity-is-canceling-the-runtime-fee), [Godot licence](https://godotengine.org/license/), [Godot web export](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html).
