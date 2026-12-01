import { CACHE_MAX_HIT, CACHE_WARMUP_READS } from './defaults';
import type { CacheSize } from './types';

/** Current hit probability: rises from 0 toward the size's ceiling as reads are seen. */
export function hitRate(size: CacheSize, readsSeen: number): number {
  return CACHE_MAX_HIT[size] * (1 - Math.exp(-readsSeen / CACHE_WARMUP_READS));
}
