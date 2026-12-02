import type { SimSnapshot } from '../engine/types';
import type { Objective } from './types';

export interface ObjectiveResult {
  passed: boolean;
  /** The attempt can no longer pass without a restart. */
  failed: boolean;
  progress: number;
  overBudget: boolean;
}

export function evaluateObjective(o: Objective, snap: SimSnapshot, cost: number, budget?: number): ObjectiveResult {
  const overBudget = budget !== undefined && cost > budget;
  const r = evaluate(o, snap);
  return { ...r, passed: r.passed && !overBudget, overBudget };
}

function evaluate(o: Objective, snap: SimSnapshot): Omit<ObjectiveResult, 'overBudget'> {
  switch (o.type) {
    case 'causeCrash':
      return { passed: snap.anyDownEver, failed: false, progress: snap.anyDownEver ? 1 : 0 };

    case 'sustain': {
      let streak = 0;
      for (let i = snap.history.length - 1; i >= 0; i--) {
        const s = snap.history[i];
        if (s.arrived >= 0.95 * o.minRps && s.errorRate <= o.maxErrorRate) streak++;
        else break;
      }
      return { passed: streak >= o.holdSeconds, failed: false, progress: Math.min(1, streak / o.holdSeconds) };
    }

    case 'surviveWindow': {
      // A sample with time t covers the second (t-1, t].
      const inWindow = snap.history.filter((s) => s.t > o.fromS && s.t <= o.toS);
      const finished = inWindow.reduce((a, s) => a + s.succeeded + s.rejected + s.timedOut, 0);
      const errors = inWindow.reduce((a, s) => a + s.rejected + s.timedOut, 0);
      const errorRate = errors / Math.max(1, finished);
      const done = snap.timeMs >= o.toS * 1000;
      // Every second of the window must still be in history; once it scrolls
      // out we can no longer prove the attempt survived, so it stays failed.
      const complete = inWindow.length === o.toS - o.fromS;
      const passed = done && complete && errorRate <= o.maxErrorRate;
      return {
        passed,
        failed: done && !passed,
        progress: Math.min(1, snap.timeMs / (o.toS * 1000)),
      };
    }
  }
}
