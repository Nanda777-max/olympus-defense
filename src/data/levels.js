// The campaign, in order. Each level opens once the one before it is won.
import { LEVEL1 } from './level1.js';
import { LEVEL2 } from './level2.js';
import { LEVEL3 } from './level3.js';
import { LEVEL4 } from './level4.js';
import { LEVEL5 } from './level5.js';
export const LEVELS = [LEVEL1, LEVEL2, LEVEL3, LEVEL4, LEVEL5];
export const levelOf = (id) => LEVELS.find((l) => l.id === id) ?? null;
