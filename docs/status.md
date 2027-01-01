# Status

Updated 1 January 2027. Five levels are playable, which is the whole campaign. The owner has not played level 5 yet.

## Done

- The battlefield, walls, mazes and route finding, including closed routes.
- Twelve towers in four rarities, four upgrade levels, rubble and rebuilding.
- Moving, selling, repairing and upgrading from a panel on each building.
- Three synergies: Storm Surge, War Council and Moonlit Hunt.
- Level 1: four enemy types, four waves, a storm in wave 3, and Atlas with his three phases.
- Level 2: a second (south) gate from wave 2, harpies, five waves, and Iapetus with his spear and his son Menoetius. It opens after the first win on level 1, is played with the saved base, and the menu shows all levels.
- Level 3: rocks across the middle, a north gate in place of the south one, Keres, Empousae, five waves, and Hyperion with his Sun, Moon and Dawn. A mark on the ground shows where he will stand at Dawn. It opens after the first win on level 2.
- Level 4: the field of level 2 again, Karkinos crabs that hold a tower, Kampê as a mini-boss, six waves, and Cronus, who swallows towers and gives them back when he is hurt. Rhea's stone saves a tower once. It opens after the first win on level 3.
- Level 5, the last: all three gates, storm winds, Hydras, Delphyne as a mini-boss, seven waves, and Typhon. He steals the lightning before wave 6, so Zeus towers fight up close and bolts strike the player's towers until it is won back. Then the temple throws it at him. Typhon attacks from the west, the north and the south with one health bar. It opens after the first win on level 4.
- After the last win, the screen shows the best result of every level, the worth of the base and a few harder ways to play. Nothing new is paid for them.
- A saved base grows once in each level. A later win with it pays 20 coins, sells no boxes and adds nothing bought to the base. The win screen can save just the layout, and anything sold comes back.
- Boxes can be bought with the saved base until that level is won.
- A piece standing on the south gate square is refunded in coins, and its fragments return with a win.
- Cards, reward boxes, visible odds, both guarantees, fragments, the treasury and the collection screen.
- A jackpot spin before every card.
- A limit of three boxes sold per level, and Universal Fragments that swap for a chosen Rare or Epic card.
- First-win rewards and the Titan Chest. Older saves are brought up to date, and a player who had already beaten Atlas gets his chest.
- Win and loss screens, a saved base, and saving in the browser.
- Mouse and touch, with keyboard shortcuts. On a tall screen the battlefield turns so it fits.
- Automatic tests for the rules, balance, saving and touch handling.

## Not built yet

- Levels after 5, heroes, monsters, the other gods and the other events.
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

Level 3 balance, with 409 bases that had won levels 1 and 2 without fragments: spending nothing wins 6%, upgrades alone 12%, random spending 22%, and planning for Hyperion's Dawn 44%, or 48% with repairs during waves. With common gods only, spending nothing wins 0 of 124, random spending 4%, and planning for Dawn 40%. Four scripted styles each win 5 runs of 5, two of them with common towers and no fragments to spend. The same four bases never win when they do nothing or build carelessly. Details are in `level-3-design.md`.

Level 3 was also run in a browser by a script on 31 December 2026, at desktop and phone size: the move from level 2, the first tower and wall by mouse and by touch, the whole Hyperion fight with its warnings, the Titan Chest, a replay that was won and one that was lost, and a loss. The earlier waves were played at high speed by the script. There were no errors.

Level 4 balance, with 335 bases that had won levels 1 to 3 without fragments: spending nothing wins 9 of 2,868 runs (0.3%), moving towers without spending 10%, upgrades alone 2%, scattered spending 7%, and a planned defence of the south 64%. With common gods only, spending nothing wins 0 of 1,543 and planning 59%, and 175 of 178 bases have a winning plan in 16 tries. Four scripted styles each win 5 runs of 5, two of them with common towers and no fragments. Swallowing costs a planning player about 8 wins in 100. Details are in `level-4-design.md`.

Level 4 was also run in a browser by a script on 1 January 2027, at desktop and phone size: the move from level 3, a crab, Kampê, the whole Cronus fight with the stone given by button, by tapping the tower and by key, a swallow, a return, the drug, the sickle, the Titan Chest, a replay that was won, and a loss. The earlier waves were played at high speed by the script. There were no errors.

Level 5 balance, with 326 bases that had won levels 1 to 4 without fragments: spending nothing wins 18 of 1,304 runs (1.4%), all with rarer gods, moving towers without spending 5%, upgrades alone 4%, scattered spending 11%, and a planned defence of three sides 27%. With common gods only, spending nothing wins 0 of 684, scattered spending 1.5% and planning 19%, and 99 of 171 bases have a winning plan in 16 tries. Five scripted styles each win 5 runs of 5, two of them with common towers and no fragments. It is clearly harder than level 4. The theft costs a player with Zeus about 15 wins in 100, and he still wins more often than one with common gods. Details are in `level-5-design.md`.

Level 5 was also run in a browser by a script on 1 January 2027, at desktop and phone size, with a common base and with a base that has Zeus: the theft, the bolts, the grey Zeus, the whole Typhon fight with its three attacks, Delphyne and the return of the lightning, the chest, the last win screen, a replay that was won, and a loss. Waves 1 to 5 were played at high speed by the script. With a whole wave on the field at once (36 enemies) it ran at 90 frames a second on this computer. A real phone was not tried. There were no errors.

## Known limits

- Progress is in one browser only, and clearing its data removes it.
- Boxes are drawn in the browser, so a player could edit their own save. That is harmless alone, but multiplayer will need a check.
- On a phone a square is about 15 to 20 pixels wide. The first tap only previews, and pinching zooms in.
- Balance is tested only by scripted and random players. Nobody has play-tested levels 2 to 5 by hand.
- Harpies carry stolen coins until they are shot. A wave only ends when every enemy is dead, so a cleared wave always returns the coins. Theft only hurts during the wave, when there are fewer coins for repairs and towers.
- Collecting is slow with five levels, because replays no longer give boxes. New levels would add more.
- Level 5 is a large step up from level 4. In the tests 42% of the common bases found no winning plan in 16 random tries.
- Squares cannot be chosen with the keyboard.
- If the browser blocks storage, the win screen still says the base is saved.
- While a box is being opened, Shift+Tab can reach the page behind it.
- With every route closed, the wall enemies aim for can be chosen from slightly old wall health. The command log also does not store the starting state. Both must be fixed before multiplayer.
- A malformed address can stop the local test server.
- Restarting many times leaves a few small graphics objects in memory.
