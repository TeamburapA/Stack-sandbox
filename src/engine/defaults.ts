import type { CacheSize, NodeConfig, NodeKind } from './types';

export const TICK_MS = 10;
export const REQUEST_TIMEOUT_MS = 5000;
export const CRASH_AFTER_MS = 3000;
export const DOWNTIME_MS = 5000;
export const HISTORY_SECONDS = 60;
export const MAX_RPS = 20000;

export const CACHE_MAX_HIT: Record<CacheSize, number> = { small: 0.5, medium: 0.75, large: 0.9 };
export const CACHE_WARMUP_READS = 200;

export const RAMP_MS = 30000;
export const SPIKE = { baseFactor: 0.2, startS: 10, durationS: 15, periodS: 40 };

export const COST = {
  users: 0,
  loadBalancer: 50,
  server: 100,
  database: 200,
  cache: { small: 50, medium: 100, large: 150 } as Record<CacheSize, number>,
};

export function defaultConfig(kind: NodeKind): NodeConfig {
  switch (kind) {
    case 'users':
      return { kind, rps: 100, pattern: 'constant', readRatio: 0.9 };
    case 'loadBalancer':
      return { kind };
    case 'server':
      return { kind, concurrency: 10, serviceMs: 20, queueLimit: 40 };
    case 'database':
      return { kind, concurrency: 10, serviceMs: 10, writeServiceMs: 20, queueLimit: 100 };
    case 'cache':
      return { kind, size: 'medium', serviceMs: 1 };
  }
}
