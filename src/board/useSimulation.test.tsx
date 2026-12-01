import { act, renderHook } from '@testing-library/react';
import { useSimulation } from './useSimulation';
import { cfg, chain } from '../engine/testGraphs';
import type { SimGraph } from '../engine/types';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'setTimeout', 'Date'] });
});
afterEach(() => vi.useRealTimers());

const graph = chain(cfg('users', { rps: 100 }), cfg('server'), cfg('database'));

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

test('advances time while running and stops when paused', () => {
  const { result, rerender } = renderHook((p: { running: boolean }) => useSimulation(graph, { running: p.running, speed: 1 }), {
    initialProps: { running: true },
  });
  advance(2000);
  expect(result.current.snapshot.timeMs).toBeGreaterThan(1000);
  rerender({ running: false });
  const t1 = result.current.snapshot.timeMs;
  advance(2000);
  expect(result.current.snapshot.timeMs).toBe(t1);
});

test('speed multiplies simulated time', () => {
  const { result } = renderHook(() => useSimulation(graph, { running: true, speed: 5 }));
  advance(1000);
  expect(result.current.snapshot.timeMs).toBeGreaterThan(3000);
});

test('a config change keeps time; a structural change restarts', () => {
  const { result, rerender } = renderHook((p: { g: SimGraph }) => useSimulation(p.g, { running: true, speed: 1 }), {
    initialProps: { g: graph },
  });
  advance(2000);
  const t1 = result.current.snapshot.timeMs;

  const tweaked: SimGraph = { ...graph, nodes: graph.nodes.map((n) => (n.id === 'n0' ? { ...n, config: cfg('users', { rps: 300 }) } : n)) };
  rerender({ g: tweaked });
  advance(1000);
  expect(result.current.snapshot.timeMs).toBeGreaterThan(t1);

  const bigger: SimGraph = { ...tweaked, nodes: [...tweaked.nodes, { id: 'extra', config: cfg('server') }] };
  rerender({ g: bigger });
  advance(200);
  expect(result.current.snapshot.timeMs).toBeLessThan(1000);
});

test('reset restarts from zero', () => {
  const { result } = renderHook(() => useSimulation(graph, { running: true, speed: 1 }));
  advance(2000);
  act(() => result.current.reset());
  expect(result.current.snapshot.timeMs).toBe(0);
});
