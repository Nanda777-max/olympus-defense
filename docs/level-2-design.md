# Level 2: The Piercer

> Since January 2027 boxes cost laurels, not coins. Where this page speaks of buying boxes with coins, or of the treasury, see [collection-design.md](collection-design.md).

Status: approved and built locally on 31 December 2026. Nobody has play-tested it by hand yet. The numbers were first tested in a throwaway copy of the game, outside this project.

## 1. Summary

Level 2 brings the saved Olympus into a harder fight. A second gate opens in the south, harpies fly over the maze, and Iapetus throws a spear that hits every structure in a line. Halfway through his fight his son Menoetius charges in to protect him.

| | Level 1 | Level 2 |
|---|---|---|
| Start | Empty field, 300 coins | Saved Olympus, 250 coins |
| Gates | 1 | 2 |
| Waves | 4 | 5 |
| New enemy | | Harpy |
| Titan | Atlas | Iapetus, with Menoetius |
| Main lesson | Build a maze, but do not rely on it | Cover two sides, and do not line towers up |

**Three decisions were approved:**

1. The saved base grows only on the first win of each level (section 8). Without this rule, replaying level 1 beats level 2 for free.
2. Iapetus calls only Menoetius, not all his sons (section 5). The gameplay draft said "his sons".
3. Boxes can be bought in level 2 while playing with the saved base, until the level is won (section 7). Before level 2, a saved base could not buy boxes.

## 2. Collection rules this design uses

The rules live in the game now, and level 2 changes none of the numbers.

- One reward box. Rarity first (65 / 25 / 8 / 2), then a random god of that rarity.
- Cards to unlock: Common 1, Rare 2, Epic 3, Legendary 1.
- Duplicates of an unlocked god become that god's fragments: 5 / 6 / 8 / 15. Fragments pay for tower levels 3 and 4.
- Guarantees: Epic or better after 8 boxes without one, Legendary after 30.
- Three boxes sold per level, ever. One Titan Chest per Titan.
- Universal Fragments: 2 per card opened. 30 buy a card of a chosen locked Rare god, 60 a chosen locked Epic god, never a Legendary.

## 3. Battlefield

The same field as level 1, so the saved base fits without moving anything. One square changes: a second gate at the bottom.

```
 0 ....................      G  west gate, 17 squares from Olympus
 1 .....#..............      H  south gate, 13 squares from Olympus
 2 .....#......##......      #  rock
 3 ....................      O  Olympus
 4 .........#..........      .  free
 5 .................OOO
 6 G................OOO
 7 .................OOO
 8 .........#..........
 9 ....................
10 ...##.......#.......
11 ............#.......
12 .........H..........
```

- The south gate is shut in wave 1 and opens in wave 2. The break before wave 2 says so and draws the new route.
- The south route is shorter, so a base built only for the west has less time to shoot.
- Anything already standing on the south gate's square is given back at full price when the level begins.
- There is no storm or other battlefield event. A second gate and flyers are enough new rules for one level.

**Other ways considered.** A completely new map would look fresher, but the saved base would not fit and the carry-over would lose its point. The old map with only stronger enemies would be cheap, but it would teach nothing new. The second gate keeps the base and still asks for a new plan.

## 4. Enemies and waves

Ordinary enemies have 10% more health than in level 1: infantry 66, fast 39, heavy 242, siege 176. Their speed and damage stay the same.

**New: Harpy.** 61 health, speed 2.2, 6 damage, 7 coins.

- She flies straight to Olympus over walls and towers.
- Each hit on Olympus also steals 5 coins, up to 15 for each harpy. Killing her gives the stolen coins back.
- She steals only coins in hand during the level. She never touches the treasury, cards or fragments.
- Ares cannot hit her, because he fights with a blade. Every other attacking god can.
- Coins that she drops back do not count as earned coins, so they cannot be used to buy extra boxes.

| Wave | West gate | South gate | Coins from kills | Bonus |
|---|---|---|---|---|
| 1 | 14 infantry, 6 fast | | 100 | 60 |
| 2 | 10 infantry | 10 infantry, 6 fast | 130 | 80 |
| 3 | 12 infantry, 12 harpies | 3 heavy | 186 | 100 |
| 4 | 5 heavy | 4 siege, 10 fast, 8 harpies | 224 | 120 |
| 5 | Iapetus, 10 infantry | 3 heavy, 6 harpies | 134 | Level reward |

- Wave 1 is a familiar warm-up for the saved base.
- Wave 2 teaches the south gate with enemies the player knows.
- Wave 3 teaches harpies.
- Wave 4 mixes everything and is the real test before the Titan.

## 5. Iapetus

### The myth

- Iapetus is a Titan, a child of Gaia and Uranus. His sons are Atlas, Prometheus, Epimetheus and Menoetius.
- His name is explained as "the piercer". Theoi links it to a wound from a spear. That is a modern reading, and Theoi names no ancient author who gives him a spear.
- Homer's *Iliad* (8.479) places him beside Cronus in Tartarus.
- Hesiod calls Menoetius insolent. Zeus struck him down with a thunderbolt for his pride. Apollodorus sets this in the Titan war.
- In *Prometheus Bound*, Prometheus takes Zeus's side against the Titans.

This is why the plan changes. Prometheus helped Zeus, so he would not fight for his father here. Atlas was beaten in level 1. Menoetius is the son who fits.

Prometheus can still appear in one line of text before wave 5: he warns the player about the spear. This explains the attack and fits his side in the war.

**Taken from myth:** the family, the name, Menoetius's pride and side, Prometheus's side. **Invented for the game:** the spear throw, the charge, the protection and every number.

### The fight

3,300 health, 0.65 squares a second, 60 damage to what he strikes by hand. Slows work half as well on him, as they do on Atlas.

| Phase | Health | What happens |
|---|---|---|
| 1. The Piercer | 100% to 65% | He walks the maze like an ordinary enemy. Every 5 seconds he throws his spear |
| 2. The proud son | 65% to 30% | Menoetius charges from the south gate, once. While he lives, Iapetus takes 40% less damage |
| 3. Last stand | Below 30% | The spear comes every 3 seconds, but he takes 20% more damage |

**The spear.** He stops and aims at the nearest tower within 5 squares. A red line shows the throw for 1.2 seconds. Then every wall and tower along that line, 5 squares long, takes 110 damage. Towers on it stop shooting for 4 seconds. Athena reduces the damage as usual.

**Menoetius.** 550 health, speed 1.5, 35 damage. He ignores the maze and runs straight for Olympus. He is worth no coins. If he is killed early, Iapetus loses his protection early.

If every route is closed, Iapetus breaks through a wall, as ordinary enemies do.

### How he differs from Atlas

| | Atlas | Iapetus |
|---|---|---|
| Way in | Straight line, through walls | Follows the maze |
| Attack | A circle around him | A line from him |
| Bad layout | Towers packed close to his path | Towers standing in a row |
| Good layout | Strong towers near the straight line | Towers spread around the route, at different angles |
| Helpers | 6 infantry, twice | One strong son who protects him |
| Key moment | Below 25% he speeds up | At 65% you choose: Menoetius or Iapetus first |
| Maze | Does not slow him | Gives your towers more time |

A layout made only for Atlas has its strong towers in a row beside the straight line. That is the row a spear can hit.

## 6. New decisions for the player

1. **Split or gather?** Defend both gates, or lead both routes together near Olympus.
2. **Upgrade or build?** Upgrading only the old towers won 0 of 32 test games. New towers are needed for the south.
3. **Ares or something else?** He is strong against Iapetus and Menoetius, and useless against harpies.
4. **Long or short maze?** A long maze gives more time against Iapetus, but its rows can be hit by his spear, and Menoetius and harpies ignore it.
5. **Who to stop at 65%?** Menoetius near Olympus is urgent. Towers choose targets by themselves, so the player decides this beforehand, by where towers stand.
6. **Boxes or defence?** 240 coins on three boxes is about a fifth of what is available before the Titan.

## 7. Economy and rewards

- Starting coins: 250. Before the Titan wave, 1,250 coins are available in all, counting the start, kills and bonuses. Level 1 gives 790.
- A base saved after level 1 is worth about 780 coins. A winning level 2 base is worth about 1,830.
- Box price stays 80 coins, with 3 new boxes for this level.
- **Boxes can be bought with the saved base while level 2 is not yet won.** The level 1 rule blocked a saved base from buying boxes to stop farming. In level 2 everyone plays with a saved base, so that rule would close the shop completely. The 3-box limit already stops farming by losing.

| Reward | First win | Later wins |
|---|---|---|
| Reward box | 1 | 0 |
| Iapetus's Titan Chest, 3 cards, at least one Rare or better | 1 | 0 |
| Leftover earned coins to the treasury | Yes | No |
| Set payment | | 20 coins |
| Base grows | Yes | No |

In the tests, winners had about 320 coins left, which is about 4 treasury boxes. This happens once, so it cannot be farmed. If it turns out to be too generous, a cap is a one-number change.

After both levels a player has opened 11 free cards, and up to 6 more from boxes bought in the levels.

## 8. What carries over

| Carries over | Does not |
|---|---|
| Walls, towers, their levels and places | Coins from the last level |
| Olympus upgrades | Damage: everything starts repaired |
| Cards, fragments, Universal Fragments, treasury, guarantees | |

- Moving is free before wave 1, so the old base can be rearranged for the south gate.
- Gods unlocked after level 1 can be built at once.
- If the player loses, the base returns to how it was when the level began. Cards and boxes already opened are kept.
- Level 2 unlocks after the first win against Atlas. It needs a saved base: starting from an empty field won 0 of 90 test games. The empty-field button therefore stays on level 1.

### The rule that has to change

Before level 2, every win with the saved base also saved the coins spent on it. With one level this did no harm. With two levels it breaks the campaign:

| Extra level 1 wins with the saved base | Base worth | Bases that beat level 2 without spending a coin |
|---|---|---|
| 0 | 778 | 0 of 12 |
| 1 | 1,572 | 4 of 12 |
| 2 | 2,376 | 9 of 12 |
| 3 | 3,190 | 11 of 12 |
| 4 | 3,944 | 12 of 12 |

**The rule: the saved base grows once in each level.** Replays with the saved base still pay their 20 coins and are good for practice. They sell no boxes once the level is won. The win screen can save just the new layout. Nothing bought in the replay is added to the base, and anything sold comes back.

This is tracked for each base, so a new base saved later from an empty field on level 1 may also grow once in level 2. This is a small addition made while building, because otherwise someone who replaced their base could never grow it again.

Someone who is stuck on level 2 still has ways forward:

- Rearrange the base for free.
- Win level 1 again from an empty field with newly unlocked gods, and save that base instead.
- Put the leftover coins from that win towards treasury boxes.

Players who already improved their base by replaying keep it. Level 2 will be easy for them.

## 9. Difficulty tests

An automatic player won level 1 with 272 different bases, took each into level 2, and tried 16 random ways to spend the coins.

| Bases | A random plan wins | A winning plan was found | Olympus health after the best win |
|---|---|---|---|
| All 272 | 26% | 63% | 457 |
| Only Common gods (82) | 6% | 43% | 182 |
| With a Legendary god (122) | 37% | 76% | 540 |
| With walls (156) | 25% | 56% | 519 |
| Without walls (116) | 27% | 72% | 392 |

- Spending nothing never won.
- A winning plan won again in 97% of repeat games with different luck.
- Common gods alone can win, but it is hard. Good cards help without being required.
- Most losses happened against Iapetus (76%) or in wave 4 (19%).
- A run takes about 4 minutes, without breaks.

**The finished rules** were checked again with 137 level 1 bases and 16 random plans each. 28% of plans won, 72% of bases had a winning plan, and 59% of bases with only Common gods had one. Spending nothing never won. Four scripted styles (mixed gods, a two-barrier maze, common gods, archers alone) each won 5 runs of 5. Upgrades alone won 0 of 5.

**Do both parts of the boss matter?** Yes. These were measured with his health at 3,000, a slightly easier version:

| Version | Random plans that win |
|---|---|
| Full fight | 40% |
| Without the spear | 53% |
| Without Menoetius | 79% |

### What the tests do not show

- The plans were random. A thinking player should do better, and a new player who does not know the spear may do worse on the first try.
- For 57% of Common-only bases no winning plan was found in 16 tries. That does not prove that those bases cannot win.
- No fragments were used, so towers stopped at level 2. A player with fragments will be stronger.
- Nobody has played it. Health, the spear's warning time and theft should be judged again by hand.

## 10. Place in the campaign

| Order | Titan | What the level teaches |
|---|---|---|
| 1 | Atlas | Walls, mazes, and why a maze alone is not enough |
| 2 | **Iapetus** | Two fronts, flyers, spacing, and a base that carries over |
| 3 | Hyperion | Timing: he hides and heals, so damage must come at the right moment |
| 4 | Cronus | Losing towers and winning them back |
| Final | Typhon | Everything together, with Zeus's lightning stolen |

- Harpies and the south gate can return in later levels.
- Level 2 is the first real test of carrying a base forward. Its result decides how much stronger level 3 has to be.
- Five levels are planned. The earlier progression figures for "30 new levels" assumed a much longer campaign. With five levels, most players will not collect all twelve towers from first wins alone. Whether to add levels between the Titans is best decided after level 2 has been played.

## 11. What building it involves

1. **Levels:** a level list and a level choice in the menu. The start, end screen and save checks name level 1 directly today.
2. **Second gate:** waves that name a gate, two drawn routes, and the rule against blocking a route during a wave for both.
3. **Harpy:** flight, theft, and Ares unable to hit flyers.
4. **Iapetus and Menoetius:** the line attack with its warning, the protection, the phases.
5. **Saves:** the new base rule, boxes with a saved base, the chest for Iapetus. Old saves must open without loss.
6. **Placeholder models** for the harpy, Iapetus and Menoetius.
7. **Tests** for each of these, all current tests still passing, a play-through in the browser, and updated documents.

Not included: final art, sound, heroes, new gods, other events and multiplayer.

## Sources

- [Iapetus, Theoi](https://www.theoi.com/Titan/TitanIapetos.html)
- [Menoetius, Theoi](https://www.theoi.com/Titan/TitanMenoitios.html)
- [Prometheus, Theoi](https://www.theoi.com/Titan/TitanPrometheus.html)
