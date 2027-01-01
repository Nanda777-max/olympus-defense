# Status

Updated 31 December 2026. Two levels are playable: level 1 and level 2.

## Done

- The battlefield, walls, mazes and route finding, including closed routes.
- Twelve towers in four rarities, four upgrade levels, rubble and rebuilding.
- Moving, selling, repairing and upgrading from a panel on each building.
- Three synergies: Storm Surge, War Council and Moonlit Hunt.
- Level 1: four enemy types, four waves, a storm in wave 3, and Atlas with his three phases.
- Level 2: a second (south) gate from wave 2, harpies, five waves, and Iapetus with his spear and his son Menoetius. It opens after the first win on level 1, is played with the saved base, and the menu shows both levels.
- A saved base grows once in each level. A later win with it adds nothing bought to the base. The win screen can save just the layout, and anything sold comes back.
- A piece standing on the south gate square is refunded in coins, and its fragments return with a win.
- Cards, reward boxes, visible odds, both guarantees, fragments, and the collection screen.
- A jackpot spin before every card.
- A guided first game on level 1. It shows a new player what to press, one step at a time, and the clock between waves waits. It stops after a win or a skip, and How to play in the menu starts it again. A player who only follows it wins every test game.
- A win screen that shows each prize, and the cards once a box or chest is opened.
- Laurels for winning, which buy boxes: once for a first win, then once a day for each level. Coins stay in the level.
- Universal Fragments that swap for a chosen Rare or Epic card.
- First-win rewards and the Titan Chest. Older saves are brought up to date, and a player who had already beaten Atlas gets his chest.
- Win and loss screens, a saved base, and saving in the browser.
- Mouse and touch, with keyboard shortcuts. On a tall screen the battlefield turns so it fits.
- Automatic tests for the rules, balance, saving and touch handling.

## Not built yet

- Level 3 and later, heroes, monsters, the other gods and the other events.
- Google sign-in and Drive backup.
- Multiplayer. Its design has to be approved first.
- Final models, animation and sound. Everything on screen is a placeholder shape.

## Numbers changed after testing

| What | Was | Now | Why |
|---|---|---|---|
| Wall | 5 coins | 3 | Mazes with several barriers could never win |
| Atlas | 3,000 health | 2,300 | Common towers alone could not beat him |
| Archer Post | 9 damage | 13 | Same reason |
| Athena | 8 damage | 16 | She was not worth her price |
| Tyche | 6 damage | 15 | Too weak even when lucky |
| Poseidon | Epic, 110 coins, 16 damage, 35% slow | Legendary, 150 coins, 22 damage, 40% slow | He moved up a tier |
| Apollo | 26 damage | 19 | He won more often than some Legendaries |
| Repairs in a wave | Instant | Up to 8 seconds | One cheap wall, repaired without pause, won the level by itself |
| Moving | 25% of what was spent | Free | The owner's request |

## The four worries

These come from scripted players who follow a fixed plan. Real players will find things they did not.

| Worry | What the tests show |
|---|---|
| 40 walls may be too strong | No. Layouts with no walls, one barrier and two barriers all win five runs out of five. Three barriers win four out of five. Walls alone never win. Holding one closed line of walls with constant repairs did win at first, so repairs now take time during a wave |
| Towers placed during waves may be abused | A tower cannot stand on the enemy route during a wave, and takes 6 seconds to build |
| 790 coins may be too generous | Doing nothing, only walls, and careless placement always lose. Common towers alone can win, with less of Olympus left |
| Free changes between levels may remove commitment | Partly answered. Moving is still free, but a saved base grows only once in each level, and a base from level 1 does not win level 2 by itself or by upgrades alone. Real play has to judge it |

Box price: over 80 scripted games, buying no box won 78, one 58, two 44 and three 33. So a box is a real choice against a tower.

Level 2 balance, checked with the finished rules on 137 bases from level 1, with 16 random plans each: 28% of plans win, 72% of bases have a winning plan, and 59% of bases with only Common gods have one. Spending nothing never wins. Four scripted styles (mixed gods, a two-barrier maze, common gods, archers alone) each win 5 runs of 5. Upgrades alone win 0 of 5.

Level 2 was also run in a browser by a script on 31 December 2026, at desktop and phone size: the move from level 1, both gates, harpies, the spear and its warning, Menoetius, the Titan Chest, a replay and a loss. There were no errors.

## Known limits

- Progress is in one browser only, and clearing its data removes it.
- Boxes are drawn in the browser, so a player could edit their own save. That is harmless alone, but multiplayer will need a check.
- On a phone a square is about 15 to 20 pixels wide. The first tap only previews, and pinching zooms in.
- Balance is tested only by scripted and random players. Nobody has play-tested level 2 by hand.
- Harpies carry stolen coins until they are shot. A wave only ends when every enemy is dead, so a cleared wave always returns the coins. Theft only hurts during the wave, when there are fewer coins for repairs and towers.
- Collecting is slow with two levels, because a replay pays one box a day for each level. New levels and Titans will add more.
- Squares cannot be chosen with the keyboard.
- If the browser blocks storage, the win screen still says the base is saved.
- While a box is being opened, Shift+Tab can reach the page behind it.
- With every route closed, the wall enemies aim for can be chosen from slightly old wall health. The command log also does not store the starting state. Both must be fixed before multiplayer.
- A malformed address can stop the local test server.
- Restarting many times leaves a few small graphics objects in memory.
