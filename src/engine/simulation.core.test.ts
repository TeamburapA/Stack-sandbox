import { createSimulation, setNodeConfig, snapshot, stepSimulation } from './simulation';
import { cfg, chain } from './testGraphs';
import { MAX_RPS } from './defaults';
import type { SimGraph } from './types';

function run(graph: SimGraph, ms: number, seed = 1) {
  const sim = createSimulation(graph, seed);
  stepSimulation(sim, ms);
  return { sim, snap: snapshot(sim) };
}

const basic = (rps: number) => chain(cfg('users', { rps }), cfg('server'), cfg('database'));

test('light load succeeds', () => {
  const { snap } = run(basic(100), 20_000);
  const last = snap.history.slice(-10);
  expect(last).toHaveLength(10);
  for (const s of last) {
    expect(s.errorRate).toBe(0);
    expect(s.avgLatencyMs).toBeGreaterThan(20);
    expect(s.avgLatencyMs).toBeLessThan(60);
  }
});

test('overload builds queue and errors', () => {
  const sim = createSimulation(basic(1000), 1);
  stepSimulation(sim, 2_000);
  expect(snapshot(sim).nodes.n1.queueLength).toBeGreaterThan(0);
  stepSimulation(sim, 18_000);
  expect(snapshot(sim).history.at(-1)!.errorRate).toBeGreaterThan(0.2);
});

test('slow database backs up server', () => {
  const g = chain(cfg('users', { rps: 100 }), cfg('server'), cfg('database', { serviceMs: 200 }));
  const { snap } = run(g, 20_000);
  expect(snap.nodes.n1.avgWaitMs).toBeGreaterThan(snap.nodes.n1.avgOwnMs);
  expect(snap.nodes.n1.utilization).toBeGreaterThan(0.9);
});

test('server with no database rejects', () => {
  const { snap } = run(chain(cfg('users', { rps: 50 }), cfg('server')), 5_000);
  const total = snap.history.reduce(
    (a, s) => ({ ok: a.ok + s.succeeded, rej: a.rej + s.rejected }),
    { ok: 0, rej: 0 },
  );
  expect(total.ok).toBe(0);
  expect(total.rej).toBeGreaterThan(0);
});

test('users node shows ok while sending traffic', () => {
  const { snap } = run(basic(100), 3_000);
  expect(snap.nodes.n0.status).toBe('ok');
});

test('an idle server with queue size 0 never crashes', () => {
  const g = chain(cfg('users', { rps: 0 }), cfg('server', { queueLimit: 0 }), cfg('database'));
  const { snap } = run(g, 15_000);
  expect(snap.anyDownEver).toBe(false);
  expect(snap.nodes.n1.status).toBe('idle');
});

test('users with no edge emits nothing', () => {
  const { snap } = run(chain(cfg('users', { rps: 50 })), 3_000);
  expect(snap.history.every((s) => s.arrived === 0)).toBe(true);
});

test('requests time out when stuck', () => {
  const g = chain(
    cfg('users', { rps: 50 }),
    cfg('server', { queueLimit: 1000 }),
    cfg('database', { concurrency: 1, serviceMs: 500, queueLimit: 1000 }),
  );
  const { snap } = run(g, 20_000);
  expect(snap.history.slice(-5).some((s) => s.timedOut > 0)).toBe(true);
});

test('deterministic for the same seed', () => {
  expect(run(basic(400), 10_000).snap.history).toEqual(run(basic(400), 10_000).snap.history);
});

test('setNodeConfig changes rps live', () => {
  const sim = createSimulation(basic(100), 1);
  stepSimulation(sim, 10_000);
  setNodeConfig(sim, 'n0', cfg('users', { rps: 200 }));
  stepSimulation(sim, 10_000);
  const snap = snapshot(sim);
  expect(snap.timeMs).toBe(20_000);
  expect(snap.history.at(-1)!.arrived).toBeGreaterThan(180);
  expect(snap.history.at(-1)!.arrived).toBeLessThan(220);
});

test('huge traffic stays fast', () => {
  const sim = createSimulation(basic(MAX_RPS), 1);
  const t0 = performance.now();
  stepSimulation(sim, 10_000);
  expect(performance.now() - t0).toBeLessThan(1500);
  expect(snapshot(sim).history.at(-1)!.arrived).toBeGreaterThan(MAX_RPS * 0.95);
});
