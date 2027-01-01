# Olympus Defense

An isometric 3D tower defence game for the browser. Build mazes and god towers to hold Mount Olympus, then beat the Titan who comes for it.

**[Play it in your browser](https://nanda777-max.github.io/olympus-defense/)**

This is an early demo: five full levels with placeholder shapes. The final look comes later.

## Run it on your computer

You need [Node.js](https://nodejs.org). There is nothing to install and no build step.

    npm start

Then open http://localhost:5240.

## Play

1. Choose a building at the bottom, then click a square. On a phone, tap once to preview and again to build.
2. The dotted line is where enemies will walk. Walls and towers bend it.
3. Press **Start wave** when you are ready. After that you get 30 seconds between waves, and starting early pays a coin per second.
4. Click a building to upgrade, repair, move, sell or rebuild it. Moving is free, and selling returns half. Both only work between waves. Repairs are instant between waves and take up to 8 seconds during one. Click the temple to strengthen Olympus.
5. Beat Atlas in wave 4 of level 1. If Olympus reaches 0 health, the level is lost.
6. The menu shows all levels. Level 2 opens after your first win on level 1 and is played with your saved base. A second gate in the south opens in wave 2, harpies fly over the maze, and you must beat Iapetus in wave 5. Level 3 opens after that. Rocks block the middle, a north gate replaces the south one, and Hyperion waits in wave 5. Level 4 opens after Hyperion: the south gate is back, giant crabs hold towers, Kampê guards wave 4, and Cronus comes from the south in wave 6. Level 5 opens after Cronus and is the last: all three gates open, Typhon steals the lightning before wave 6, and in wave 7 he attacks from the west, then the north, then the south.
7. **Towers and boxes** opens your collection. You start with the Archer Post and three free boxes. In a level, coins you earned there can buy up to three boxes between waves, and a new tower can be placed at once.

| Key | Action |
| --- | --- |
| 1 to 9 | Choose a building |
| C | Towers and boxes |
| Space | Start the wave |
| S | Give Cronus the stone |
| P | Pause |
| Esc | Cancel |
| Drag, scroll, pinch | Move and zoom the view |

### Good to know

- You can close every route. Enemies then break through a wall.
- Siege rams and Atlas ignore the maze and walk straight at Olympus. Iapetus walks the maze, and harpies fly over it.
- Iapetus throws a spear through everything in a line, and his son Menoetius protects him.
- Hyperion turns the sky. In the Sun, his ring burns walls and towers. In the Moon, only towers inside the ring can hit him. At Dawn he stands on the rose mark and heals, until you hurt him enough to stop it.
- Cronus swallows your most valuable tower within 3 squares of him. Nothing is lost: hurt him and it comes back with half its health. A gold ring warns you 3 seconds before. Once in the level, **Give him the stone** saves the tower. Towers that stay out of his reach are safe.
- A Karkinos, a giant crab, holds one tower so it cannot shoot. Kill the crab to free it. Kampê lets prisoners out when she is hurt, and when she falls the Cyclopes repair what still stands.
- Typhon throws the stolen lightning. Rings mark the towers 2 seconds before, and it jumps at most 2 squares, so keep your best towers 3 squares apart. Until you win it back, a Zeus tower fights up close with his sickle.
- When Typhon is hurt enough he leaves, and a violet arrow shows the gate he comes from next. Shoot Delphyne in the second part and the lightning is yours again: the temple then throws it at him. In the last part he ignores the maze, and a dark circle shows where a mountain will fall.
- A storm wind stops one tower for a moment. A Hydra leaves two heads when she dies, unless she is burning.
- Keres fly to towers below 80% health and leave them when you repair them. Towers see an Empousa only from about 2 squares away.
- Harpies steal coins until you shoot them. Ares cannot hit them.
- Upgrades to levels 3 and 4 need fragments, which come from duplicate cards. They are used up when you win and come back when you lose.
- Walls can only be built between waves. A tower built during a wave takes 6 seconds, and may not stand on the enemy route.
- Poseidon and Zeus work well together. So do Athena and Ares, and Artemis and Apollo.
- Winning saves your base. A saved base grows once in each level. A later win with it pays 20 coins and adds nothing you bought to it, but you can save the new layout, and anything you sold comes back. After a win from an empty field, you choose which base to keep. Coins you earned and did not spend go to a treasury that buys boxes. Your first win on a level gives a reward box, and the first win over a Titan gives a Titan Chest with three cards (Typhon's chest in level 5). Each level sells three boxes, and losing or replaying never refills them. With your saved base you can buy them until that level is won. Every card also gives 2 Universal Fragments, which swap for a card of a locked Rare or Epic god you choose. Later wins pay coins only. You can play level 1 again with your saved base, or from an empty field.
- Progress is saved in this browser only.

## Change the numbers

Everything that affects balance is in `src/data/`: towers, enemies, prices, the levels, events, synergies and box odds.

    npm test                              # rules, balance, saving, touch handling
    npm run balance                       # how the scripted players do
    node test/search.mjs 2 300            # best layouts with 2 full barriers, out of 300 random ones

## Code

| Path | Job |
| --- | --- |
| `src/data/` | All numbers and names |
| `src/sim/` | The rules. No drawing, so they also run in Node |
| `src/view/` | The 3D battlefield, shapes and effects |
| `src/ui/` | Counters, build bar, panels, collection, mouse and touch |
| `src/save.js` | Browser storage |
| `src/main.js` | Screens and the play loop |
| `docs/` | Design, build plan and status |

Three.js is MIT licensed. Its licence text is in `vendor/`.
