import { RAMP_MS, SPIKE } from './defaults';
import type { UsersConfig } from './types';

/** Requests per second the Users node emits at a given simulated time. */
export function rateAt(cfg: UsersConfig, timeMs: number): number {
  switch (cfg.pattern) {
    case 'constant':
      return cfg.rps;
    case 'ramp':
      return cfg.rps * Math.min(1, timeMs / RAMP_MS);
    case 'spike': {
      const s = (timeMs / 1000) % SPIKE.periodS;
      const inSpike = s >= SPIKE.startS && s < SPIKE.startS + SPIKE.durationS;
      return inSpike ? cfg.rps : cfg.rps * SPIKE.baseFactor;
    }
  }
}
