import { evaluateObjective } from './objectives';
import type { SecondSample, SimSnapshot } from '../engine/types';

const sample = (t: number, arrived: number, errorRate: number): SecondSample => {
  const failed = Math.round(arrived * errorRate);
  return { t, arrived, succeeded: arrived - failed, rejected: failed, timedOut: 0, errorRate, avgLatencyMs: 30, p95LatencyMs: 40 };
};

const snap = (history: SecondSample[], anyDownEver = false): SimSnapshot => ({
  timeMs: (history.at(-1)?.t ?? 0) * 1000,
  nodes: {},
  edgeRps: {},
  edgeFailRps: {},
  history,
  anyDownEver,
});

const sustain = { type: 'sustain', minRps: 600, maxErrorRate: 0.01, holdSeconds: 10 } as const;

describe('causeCrash', () => {
  test('passes once something went down', () => {
    expect(evaluateObjective({ type: 'causeCrash' }, snap([], true), 0).passed).toBe(true);
    expect(evaluateObjective({ type: 'causeCrash' }, snap([]), 0).passed).toBe(false);
  });
});

describe('sustain', () => {
  test('half-way progress after 5 good seconds', () => {
    const h = Array.from({ length: 5 }, (_, i) => sample(i + 1, 600, 0));
    expect(evaluateObjective(sustain, snap(h), 0)).toEqual({ passed: false, failed: false, progress: 0.5, overBudget: false });
  });
  test('passes after holdSeconds', () => {
    const h = Array.from({ length: 12 }, (_, i) => sample(i + 1, 600, 0));
    expect(evaluateObjective(sustain, snap(h), 0).passed).toBe(true);
  });
  test('a bad second resets the streak', () => {
    const h = [...Array.from({ length: 8 }, (_, i) => sample(i + 1, 600, 0)), sample(9, 600, 0.2), sample(10, 600, 0)];
    expect(evaluateObjective(sustain, snap(h), 0).progress).toBeCloseTo(0.1);
  });
  test('low traffic does not count', () => {
    const h = Array.from({ length: 12 }, (_, i) => sample(i + 1, 100, 0));
    expect(evaluateObjective(sustain, snap(h), 0).progress).toBe(0);
  });
  test('over budget never passes', () => {
    const h = Array.from({ length: 12 }, (_, i) => sample(i + 1, 600, 0));
    expect(evaluateObjective(sustain, snap(h), 1200, 1150)).toMatchObject({ passed: false, overBudget: true });
  });
});

describe('surviveWindow', () => {
  const o = { type: 'surviveWindow', fromS: 10, toS: 25, maxErrorRate: 0.01 } as const;
  const run = (bad: number) => Array.from({ length: 26 }, (_, i) => sample(i + 1, 1000, i + 1 === 15 ? bad : 0));

  test('not decided before the window ends', () => {
    const r = evaluateObjective(o, snap(run(0).slice(0, 20)), 0);
    expect(r.passed).toBe(false);
    expect(r.failed).toBe(false);
    expect(r.progress).toBeCloseTo(20 / 25);
  });
  test('passes when errors stay low through the window', () => {
    expect(evaluateObjective(o, snap(run(0.05)), 0).passed).toBe(true);
  });
  test('stays failed after the window scrolls out of history', () => {
    // Only seconds 26..85 remain in the 60-sample history.
    const late = Array.from({ length: 60 }, (_, i) => sample(i + 26, 1000, 0));
    const r = evaluateObjective(o, snap(late), 0);
    expect(r.passed).toBe(false);
    expect(r.failed).toBe(true);
  });
  test('fails when the window had too many errors', () => {
    const r = evaluateObjective(o, snap(run(0.9)), 0);
    expect(r.passed).toBe(false);
    expect(r.failed).toBe(true);
  });
});
