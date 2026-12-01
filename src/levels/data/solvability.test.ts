import { createSimulation, setNodeConfig, snapshot, stepSimulation } from '../../engine/simulation';
import { graphCost } from '../../engine/graph';
import { cfg } from '../../engine/testGraphs';
import { evaluateObjective } from '../objectives';
import { getLevel } from './index';
import type { CacheSize, NodeKind, SimGraph, UsersConfig } from '../../engine/types';
import type { LoadLevel } from '../types';

const load = (id: number) => getLevel(id) as LoadLevel;

/** Users → (LB →) N servers → (cache →) database, with the level's Users config. */
function build(level: LoadLevel, servers: number, opts: { lb?: boolean; cache?: CacheSize } = {}): SimGraph {
  const users = level.initialGraph.nodes.find((n) => n.config.kind === 'users')!;
  const g: SimGraph = {
    nodes: [users, { id: 'db', config: cfg('database') }],
    edges: [],
  };
  const lb = opts.lb ?? servers > 1;
  if (lb) {
    g.nodes.push({ id: 'lb', config: cfg('loadBalancer') });
    g.edges.push({ id: 'u-lb', from: users.id, to: 'lb' });
  }
  if (opts.cache) {
    g.nodes.push({ id: 'cache', config: cfg('cache', { size: opts.cache }) });
    g.edges.push({ id: 'c-db', from: 'cache', to: 'db' });
  }
  for (let i = 0; i < servers; i++) {
    const id = `srv${i}`;
    g.nodes.push({ id, config: cfg('server') });
    g.edges.push({ id: `in-${id}`, from: lb ? 'lb' : users.id, to: id });
    g.edges.push({ id: `out-${id}`, from: id, to: opts.cache ? 'cache' : 'db' });
  }
  return g;
}

function passes(level: LoadLevel, g: SimGraph, seconds = 30): boolean {
  const sim = createSimulation(g, 1);
  for (let s = 0; s < seconds; s++) {
    stepSimulation(sim, 1000);
    if (evaluateObjective(level.objective, snapshot(sim), graphCost(g), level.budget).passed) return true;
  }
  return false;
}

function count(g: SimGraph, kind: NodeKind) {
  return g.nodes.filter((n) => n.config.kind === kind).length;
}

/** The palette must allow building the reference solution from the initial graph. */
function paletteAllows(level: LoadLevel, solution: SimGraph) {
  for (const kind of ['loadBalancer', 'server', 'cache', 'database'] as NodeKind[]) {
    const extra = count(solution, kind) - count(level.initialGraph, kind);
    expect(extra, `level ${level.id} ${kind}`).toBeLessThanOrEqual(level.palette[kind] ?? 0);
  }
}

describe('level 4: single server', () => {
  const l = load(4);
  const withRps = (rps: number) => {
    const g = structuredClone(l.initialGraph);
    const u = g.nodes.find((n) => n.config.kind === 'users')!;
    u.config = { ...(u.config as UsersConfig), rps };
    return g;
  };
  test('no crash at 150 rps', () => expect(passes(l, withRps(150))).toBe(false));
  test('crashes at 600 rps', () => expect(passes(l, withRps(600))).toBe(true));
  test('traffic is editable up to the crash point', () => {
    expect(l.editableTraffic).toBe(true);
    expect(l.maxRps).toBeGreaterThanOrEqual(600);
  });
});

describe('level 5: more servers', () => {
  const l = load(5);
  test('initial graph fails', () => expect(passes(l, l.initialGraph)).toBe(false));
  test('LB + 3 servers passes', () => {
    const g = build(l, 3);
    paletteAllows(l, g);
    expect(passes(l, g)).toBe(true);
  });
});

describe('level 6: database bottleneck', () => {
  const l = load(6);
  test('initial graph fails', () => expect(passes(l, l.initialGraph)).toBe(false));
  test('8 servers without cache fails', () => expect(passes(l, build(l, 8))).toBe(false));
  test('6 servers + medium cache passes', () => {
    const g = build(l, 6, { cache: 'medium' });
    paletteAllows(l, g);
    expect(passes(l, g)).toBe(true);
  });
});

describe('level 7: flash sale', () => {
  const l = load(7);
  const seconds = l.objective.type === 'surviveWindow' ? l.objective.toS + 1 : 30;
  test('initial graph fails', () => expect(passes(l, l.initialGraph, seconds)).toBe(false));
  test('8 servers + large cache passes within budget', () => {
    const g = build(l, 8, { cache: 'large' });
    paletteAllows(l, g);
    expect(graphCost(g)).toBeLessThanOrEqual(l.budget!);
    expect(passes(l, g, seconds)).toBe(true);
  });
  test('8 servers + medium cache fails', () => expect(passes(l, build(l, 8, { cache: 'medium' }), seconds)).toBe(false));
  test('10 servers without cache fails', () => expect(passes(l, build(l, 10), seconds)).toBe(false));
});

test('setNodeConfig is how the board changes traffic', () => {
  // Guard: level 4's Users node id is what the board edits.
  const l = load(4);
  const sim = createSimulation(l.initialGraph, 1);
  const users = l.initialGraph.nodes.find((n) => n.config.kind === 'users')!;
  setNodeConfig(sim, users.id, { ...(users.config as UsersConfig), rps: 0 });
  stepSimulation(sim, 2000);
  expect(snapshot(sim).history.at(-1)!.arrived).toBe(0);
});
