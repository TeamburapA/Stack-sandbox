import type { Level } from '../types';
import { level1 } from './level1';
import { level2 } from './level2';
import { level3 } from './level3';

export const LEVELS: Level[] = [level1, level2, level3];

export function getLevel(id: number): Level | undefined {
  return LEVELS.find((l) => l.id === id);
}
