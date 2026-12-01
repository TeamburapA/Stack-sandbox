import { createRng } from './rng';
import { rateAt } from './traffic';
import { hitRate } from './cache';
import type { UsersConfig } from './types';

const users = (pattern: UsersConfig['pattern'], rps: number): UsersConfig => ({
  kind: 'users',
  rps,
  pattern,
  readRatio: 0.9,
});

describe('rng', () => {
  test('same seed gives same sequence in [0,1)', () => {
    const a = createRng(42);
    const b = createRng(42);
    for (let i = 0; i < 5; i++) {
      const v = a();
      expect(v).toBe(b());
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('rateAt', () => {
  test('constant', () => {
    expect(rateAt(users('constant', 300), 0)).toBe(300);
    expect(rateAt(users('constant', 300), 50_000)).toBe(300);
  });
  test('ramp', () => {
    expect(rateAt(users('ramp', 300), 0)).toBe(0);
    expect(rateAt(users('ramp', 300), 15_000)).toBe(150);
    expect(rateAt(users('ramp', 300), 60_000)).toBe(300);
  });
  test('spike', () => {
    const u = users('spike', 1000);
    expect(rateAt(u, 5_000)).toBe(200);
    expect(rateAt(u, 12_000)).toBe(1000);
    expect(rateAt(u, 26_000)).toBe(200);
    expect(rateAt(u, 52_000)).toBe(1000);
  });
});

describe('hitRate', () => {
  test('starts cold', () => expect(hitRate('large', 0)).toBe(0));
  test('approaches max', () => expect(hitRate('medium', 1e6)).toBeCloseTo(0.75, 3));
  test('warm-up curve', () => expect(hitRate('small', 200)).toBeCloseTo(0.5 * (1 - Math.exp(-1)), 6));
});
