import { createSimulation, forceDown, setNodeConfig, snapshot, stepSimulation } from './simulation';
import { cfg } from './testGraphs';
import { DOWNTIME_MS } from './defaults';
import type { CacheSize, SimGraph } from './types';

/** users → lb → N servers → (cache →) database */
function cluster(servers: number, rps: number, opts: { readRatio?: number; cache?: CacheSize } = {}): SimGraph {
  const g: SimGraph = {
    nodes: [
      { id: 'users', config: cfg('users', { rps, readRatio: opts.readRatio ?? 0.9 }) },
      { id: 'lb', config: cfg('loadBalancer') },
      { id: 'db', config: cfg('database') },
    ],
    edges: [{ id: 'u-lb', from: 'users', to: 'lb' }],
  };
  if (opts.cache) {
    g.nodes.push({ id: 'cache', config: cfg('cache', { size: opts.cache }) });
    g.edges.push({ id: 'c-db', from: 'cache', to: 'db' });
  }
  for (let i = 0; i < servers; i++) {
    g.nodes.push({ id: `s${i}`, config: cfg('server') });
    g.edges.push({ id: `lb-s${i}`, from: 'lb', to: `s${i}` });
    g.edges.push({ id: `s${i}-down`, from: `s${i}`, to: opts.cache ? 'cache' : 'db' });
  }
  return g;
}

test('LB spreads evenly', () => {
  const sim = createSimulation(cluster(3, 300), 1);
  stepSimulation(sim, 10_000);
  const snap = snapshot(sim);
  for (let i = 0; i < 3; i++) {
    expect(snap.edgeRps[`lb-s${i}`]).toBeGreaterThan(85);
    expect(snap.edgeRps[`lb-s${i}`]).toBeLessThan(115);
  }
});

test('LB skips a down server', () => {
  const sim = createSimulation(cluster(3, 150), 1);
  stepSimulation(sim, 2_000);
  forceDown(sim, 's0', 10_000);
  stepSimulation(sim, 3_000);
  const snap = snapshot(sim);
  expect(snap.nodes.s0.status).toBe('down');
  expect(snap.edgeRps['lb-s0'] ?? 0).toBe(0);
  expect(snap.history.at(-1)!.errorRate).toBeLessThan(0.01);
});

test('LB with no servers rejects', () => {
  const sim = createSimulation(cluster(0, 50), 1);
  stepSimulation(sim, 3_000);
  const last = snapshot(sim).history.at(-1)!;
  expect(last.succeeded).toBe(0);
  expect(last.rejected).toBeGreaterThan(0);
});

test('cache warms up', () => {
  const sim = createSimulation(cluster(2, 200, { cache: 'large' }), 1);
  stepSimulation(sim, 1_000);
  const early = snapshot(sim).nodes.cache.hitRate!;
  stepSimulation(sim, 19_000);
  const late = snapshot(sim).nodes.cache.hitRate!;
  expect(early).toBeLessThan(late);
  expect(late).toBeGreaterThan(0.8);
});

test('a server connected to both cache and database reads through the cache', () => {
  const g: SimGraph = {
    nodes: [
      { id: 'users', config: cfg('users', { rps: 100, readRatio: 1 }) },
      { id: 's0', config: cfg('server') },
      { id: 'cache', config: cfg('cache', { size: 'large' }) },
      { id: 'db', config: cfg('database') },
    ],
    edges: [
      { id: 'u-s', from: 'users', to: 's0' },
      { id: 's-c', from: 's0', to: 'cache' },
      { id: 's-db', from: 's0', to: 'db' },
      { id: 'c-db', from: 'cache', to: 'db' },
    ],
  };
  const sim = createSimulation(g, 1);
  stepSimulation(sim, 10_000);
  const snap = snapshot(sim);
  expect(snap.edgeRps['s-db'] ?? 0).toBe(0);
  expect(snap.edgeRps['s-c']).toBeGreaterThan(90);
});

test('writes bypass the cache', () => {
  const sim = createSimulation(cluster(2, 100, { cache: 'large', readRatio: 0 }), 1);
  stepSimulation(sim, 10_000);
  const snap = snapshot(sim);
  expect(snap.nodes.cache.hitRate).toBe(0);
  expect(snap.edgeRps['c-db']).toBeGreaterThan(90);
});

test('cache relieves the database', () => {
  const noCache = createSimulation(cluster(6, 1500), 1);
  stepSimulation(noCache, 20_000);
  const s1 = snapshot(noCache);
  expect(s1.history.at(-1)!.errorRate).toBeGreaterThan(0.05);

  const withCache = createSimulation(cluster(6, 1500, { cache: 'medium' }), 1);
  stepSimulation(withCache, 20_000);
  for (const s of snapshot(withCache).history.slice(-5)) expect(s.errorRate).toBeLessThan(0.01);
});

test('server crashes under overload and recovers', () => {
  const sim = createSimulation(cluster(1, 800), 1);
  stepSimulation(sim, 15_000);
  const snap = snapshot(sim);
  expect(snap.anyDownEver).toBe(true);
  setNodeConfig(sim, 'users', cfg('users', { rps: 0 }));
  stepSimulation(sim, DOWNTIME_MS + 1000);
  expect(snapshot(sim).nodes.s0.status).not.toBe('down');
});

test('crash cascades across servers', () => {
  const sim = createSimulation(cluster(2, 900), 1);
  const wasDown = new Set<string>();
  for (let i = 0; i < 30; i++) {
    stepSimulation(sim, 1000);
    const snap = snapshot(sim);
    for (const id of ['s0', 's1']) if (snap.nodes[id].status === 'down') wasDown.add(id);
  }
  expect(wasDown).toEqual(new Set(['s0', 's1']));
});
