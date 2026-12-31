// The campaign, in order. Each level opens once the one before it is won.
import { LEVEL1 } from './level1.js';
import { LEVEL2 } from './level2.js';
export const LEVELS = [LEVEL1, LEVEL2];
export const levelOf = (id) => LEVELS.find((l) => l.id === id) ?? null;
