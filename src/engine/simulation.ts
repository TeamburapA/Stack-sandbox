import { CRASH_AFTER_MS, DOWNTIME_MS, HISTORY_SECONDS, REQUEST_TIMEOUT_MS, TICK_MS } from './defaults';
import { hitRate } from './cache';
import { createRng } from './rng';
import { rateAt } from './traffic';
import type {
  NodeConfig,
  NodeStats,
  NodeStatus,
  SecondSample,
  SimEdge,
  SimGraph,
  SimSnapshot,
} from './types';

type FailReason = 'rejected' | 'timedOut';

interface Req {
  born: number;
  write: boolean;
  done: boolean;
  /** Active jobs of this request, outermost first. */
  jobs: Job[];
}

interface Job {
  req: Req;
  node: NodeRt;
  edgeId: string;
  parent: Job | null;
  /** 'A' / 'B' = server's own work, 'wait' = waiting downstream, 'work' = database work, 'queued'. */
  phase: 'queued' | 'A' | 'wait' | 'B' | 'work';
  remaining: number;
  ownMs: number;
  waitMs: number;
  waitStart: number;
  /** Tick in which the current phase began; a phase does not progress in its first tick. */
  since: number;
  dead: boolean;
}

interface NodeRt {
  id: string;
  config: NodeConfig;
  out: SimEdge[];
  rr: number;
  inService: Set<Job>;
  queue: Job[];
  queueHead: number;
  queueCount: number;
  // users
  acc: number;
  // crash state (server/database)
  downUntil: number;
  fullSince: number | null;
  lastFullAt: number;
  // cache
  readsSeen: number;
  // per-second stats (current window)
  secOwn: number;
  secWait: number;
  secDone: number;
  secFlow: number;
  // last closed window
  lastOwn: number;
  lastWait: number;
  lastFlow: number;
}

interface Window {
  arrived: number;
  succeeded: number;
  rejected: number;
  timedOut: number;
  latencies: number[];
  edgeFlow: Record<string, number>;
  edgeFail: Record<string, number>;
}

export interface Simulation {
  timeMs: number;
  rng: () => number;
  nodes: Map<string, NodeRt>;
  live: Req[];
  liveHead: number;
  win: Window;
  history: SecondSample[];
  edgeRps: Record<string, number>;
  edgeFailRps: Record<string, number>;
  anyDownEver: boolean;
}

const emptyWindow = (): Window => ({
  arrived: 0,
  succeeded: 0,
  rejected: 0,
  timedOut: 0,
  latencies: [],
  edgeFlow: {},
  edgeFail: {},
});

export function createSimulation(graph: SimGraph, seed = 1): Simulation {
  const nodes = new Map<string, NodeRt>();
  for (const n of graph.nodes) {
    nodes.set(n.id, {
      id: n.id,
      config: n.config,
      out: [],
      rr: 0,
      inService: new Set(),
      queue: [],
      queueHead: 0,
      queueCount: 0,
      acc: 0,
      downUntil: 0,
      fullSince: null,
      lastFullAt: -Infinity,
      readsSeen: 0,
      secOwn: 0,
      secWait: 0,
      secDone: 0,
      secFlow: 0,
      lastOwn: 0,
      lastWait: 0,
      lastFlow: 0,
    });
  }
  for (const e of graph.edges) {
    if (nodes.has(e.from) && nodes.has(e.to)) nodes.get(e.from)!.out.push(e);
  }
  return {
    timeMs: 0,
    rng: createRng(seed),
    nodes,
    live: [],
    liveHead: 0,
    win: emptyWindow(),
    history: [],
    edgeRps: {},
    edgeFailRps: {},
    anyDownEver: false,
  };
}

export function setNodeConfig(sim: Simulation, nodeId: string, config: NodeConfig): void {
  const n = sim.nodes.get(nodeId);
  if (n) n.config = config;
}

// ---------- helpers ----------

const jitter = (sim: Simulation) => 0.8 + 0.4 * sim.rng();

/**
 * Quantizes a duration to whole ticks with stochastic rounding, so the
 * expected duration equals the requested one (minimum one tick).
 */
function dur(sim: Simulation, ms: number): number {
  const q = ms / TICK_MS;
  const whole = Math.floor(q);
  const n = whole + (sim.rng() < q - whole ? 1 : 0);
  return Math.max(1, n) * TICK_MS;
}
const isDown = (sim: Simulation, node: NodeRt) => node.downUntil > sim.timeMs;

function pickEdge(sim: Simulation, node: NodeRt, kinds: NodeConfig['kind'][]): SimEdge | null {
  const candidates = node.out.filter((e) => {
    const target = sim.nodes.get(e.to)!;
    return kinds.includes(target.config.kind) && !isDown(sim, target);
  });
  if (candidates.length === 0) return null;
  const e = candidates[node.rr % candidates.length];
  node.rr++;
  return e;
}

function fail(sim: Simulation, req: Req, reason: FailReason, edgeId: string | null) {
  if (req.done) return;
  req.done = true;
  if (reason === 'rejected') sim.win.rejected++;
  else sim.win.timedOut++;
  if (edgeId) sim.win.edgeFail[edgeId] = (sim.win.edgeFail[edgeId] ?? 0) + 1;
  for (const job of req.jobs) removeJob(sim, job);
  req.jobs = [];
}

function removeJob(sim: Simulation, job: Job) {
  if (job.dead) return;
  job.dead = true;
  const node = job.node;
  if (job.phase === 'queued') {
    node.queueCount--;
  } else if (node.inService.delete(job)) {
    startNext(sim, node);
  }
}

function startNext(sim: Simulation, node: NodeRt) {
  const cfg = node.config;
  if (cfg.kind !== 'server' && cfg.kind !== 'database') return;
  if (isDown(sim, node)) return;
  while (node.inService.size < cfg.concurrency && node.queueCount > 0) {
    const job = node.queue[node.queueHead++];
    if (job.dead) continue;
    node.queueCount--;
    begin(sim, job);
  }
  if (node.queueHead > 1024 && node.queueHead * 2 > node.queue.length) {
    node.queue = node.queue.slice(node.queueHead);
    node.queueHead = 0;
  }
}

function begin(sim: Simulation, job: Job) {
  const cfg = job.node.config;
  job.node.inService.add(job);
  job.since = sim.timeMs;
  if (cfg.kind === 'server') {
    job.phase = 'A';
    job.remaining = dur(sim, (cfg.serviceMs / 2) * jitter(sim));
  } else if (cfg.kind === 'database') {
    job.phase = 'work';
    job.remaining = dur(sim, (job.req.write ? cfg.writeServiceMs : cfg.serviceMs) * jitter(sim));
  } else if (cfg.kind === 'cache') {
    job.phase = 'work';
    job.remaining = dur(sim, cfg.serviceMs);
  }
}

/** Sends a request across an edge to its target node. */
function dispatch(sim: Simulation, req: Req, edge: SimEdge, parent: Job | null) {
  const node = sim.nodes.get(edge.to)!;
  sim.win.edgeFlow[edge.id] = (sim.win.edgeFlow[edge.id] ?? 0) + 1;
  node.secFlow++;
  const cfg = node.config;

  if (isDown(sim, node)) {
    fail(sim, req, 'rejected', edge.id);
    return;
  }

  if (cfg.kind === 'loadBalancer') {
    const next = pickEdge(sim, node, ['server']);
    if (!next) fail(sim, req, 'rejected', edge.id);
    else dispatch(sim, req, next, parent);
    return;
  }

  if (cfg.kind === 'cache') {
    if (!req.write) {
      const hit = sim.rng() < hitRate(cfg.size, node.readsSeen);
      node.readsSeen++;
      if (hit) {
        const job = newJob(req, node, edge.id, parent);
        req.jobs.push(job);
        begin(sim, job);
        return;
      }
    }
    const next = pickEdge(sim, node, ['database']);
    if (!next) fail(sim, req, 'rejected', edge.id);
    else dispatch(sim, req, next, parent);
    return;
  }

  if (cfg.kind === 'server' || cfg.kind === 'database') {
    const job: Job = {
      req,
      node,
      edgeId: edge.id,
      parent,
      phase: 'queued',
      remaining: 0,
      ownMs: 0,
      waitMs: 0,
      waitStart: 0,
      since: 0,
      dead: false,
    };
    if (node.inService.size < cfg.concurrency) {
      req.jobs.push(job);
      begin(sim, job);
    } else if (node.queueCount < cfg.queueLimit) {
      req.jobs.push(job);
      node.queue.push(job);
      node.queueCount++;
    } else {
      markFull(sim, node);
      fail(sim, req, 'rejected', edge.id);
    }
    return;
  }

  // Unsupported target kinds reject.
  fail(sim, req, 'rejected', edge.id);
}

function newJob(req: Req, node: NodeRt, edgeId: string, parent: Job | null): Job {
  return { req, node, edgeId, parent, phase: 'queued', remaining: 0, ownMs: 0, waitMs: 0, waitStart: 0, since: 0, dead: false };
}

function crash(sim: Simulation, node: NodeRt, ms: number) {
  node.downUntil = sim.timeMs + ms;
  node.fullSince = null;
  sim.anyDownEver = true;
  const jobs = [...node.inService, ...node.queue.slice(node.queueHead)].filter((j) => !j.dead);
  for (const job of jobs) fail(sim, job.req, 'rejected', job.edgeId);
  node.inService.clear();
  node.queue = [];
  node.queueHead = 0;
  node.queueCount = 0;
}

/** Puts a server or database into the down state, exactly like a real crash. */
export function forceDown(sim: Simulation, nodeId: string, ms: number): void {
  const node = sim.nodes.get(nodeId);
  if (node) crash(sim, node, ms);
}

/** Gap allowed between "queue full" moments that still counts as one continuous overload. */
const FULL_GAP_MS = 500;

function markFull(sim: Simulation, node: NodeRt) {
  node.lastFullAt = sim.timeMs;
  if (node.fullSince === null) node.fullSince = sim.timeMs;
}

function checkCrash(sim: Simulation, node: NodeRt) {
  const cfg = node.config;
  if (cfg.kind !== 'server' && cfg.kind !== 'database') return;
  if (isDown(sim, node)) return;
  if (cfg.queueLimit > 0 && node.queueCount >= cfg.queueLimit) markFull(sim, node);
  if (node.fullSince === null) return;
  if (sim.timeMs - node.lastFullAt > FULL_GAP_MS) node.fullSince = null;
  else if (sim.timeMs - node.fullSince >= CRASH_AFTER_MS) crash(sim, node, DOWNTIME_MS);
}

function resolve(sim: Simulation, req: Req, parent: Job | null) {
  if (req.done) return;
  if (parent) {
    parent.waitMs += sim.timeMs - parent.waitStart;
    parent.phase = 'B';
    parent.since = sim.timeMs;
    const cfg = parent.node.config as { serviceMs: number };
    parent.remaining = dur(sim, (cfg.serviceMs / 2) * jitter(sim));
    return;
  }
  req.done = true;
  sim.win.succeeded++;
  sim.win.latencies.push(sim.timeMs - req.born);
}

function finishJob(sim: Simulation, job: Job) {
  const node = job.node;
  node.inService.delete(job);
  job.dead = true;
  const idx = job.req.jobs.indexOf(job);
  if (idx >= 0) job.req.jobs.splice(idx, 1);
  if (node.config.kind === 'server') {
    node.secOwn += job.ownMs;
    node.secWait += job.waitMs;
    node.secDone++;
  }
  resolve(sim, job.req, job.parent);
  startNext(sim, node);
}

function advanceJob(sim: Simulation, job: Job) {
  if (job.dead || job.phase === 'wait' || job.phase === 'queued') return;
  if (job.since === sim.timeMs) return;
  job.remaining -= TICK_MS;
  if (job.phase === 'A' || job.phase === 'B') job.ownMs += TICK_MS;
  if (job.remaining > 0) return;

  if (job.phase === 'A') {
    // Prefer a cache when one is connected; otherwise go straight to the database.
    const edge = pickEdge(sim, job.node, ['cache']) ?? pickEdge(sim, job.node, ['database']);
    if (!edge) {
      fail(sim, job.req, 'rejected', job.edgeId);
      return;
    }
    job.phase = 'wait';
    job.waitStart = sim.timeMs;
    dispatch(sim, job.req, edge, job);
    return;
  }
  finishJob(sim, job);
}

// ---------- main loop ----------

function tick(sim: Simulation) {
  sim.timeMs += TICK_MS;

  for (const node of sim.nodes.values()) {
    if (node.config.kind !== 'users') continue;
    if (node.out.length === 0) continue;
    node.acc += (rateAt(node.config, sim.timeMs) * TICK_MS) / 1000;
    while (node.acc >= 1) {
      node.acc -= 1;
      const req: Req = { born: sim.timeMs, write: sim.rng() >= node.config.readRatio, done: false, jobs: [] };
      sim.win.arrived++;
      node.secFlow++;
      sim.live.push(req);
      const edge = node.out[node.rr++ % node.out.length];
      dispatch(sim, req, edge, null);
    }
  }

  for (const node of sim.nodes.values()) {
    if (node.inService.size === 0) continue;
    for (const job of [...node.inService]) advanceJob(sim, job);
  }

  for (const node of sim.nodes.values()) checkCrash(sim, node);

  // Timeouts: live requests are in birth order.
  while (sim.liveHead < sim.live.length) {
    const req = sim.live[sim.liveHead];
    if (req.done) {
      sim.liveHead++;
      continue;
    }
    if (sim.timeMs - req.born <= REQUEST_TIMEOUT_MS) break;
    const deepest = req.jobs.at(-1);
    fail(sim, req, 'timedOut', deepest ? deepest.edgeId : null);
    sim.liveHead++;
  }
  if (sim.liveHead > 4096 && sim.liveHead * 2 > sim.live.length) {
    sim.live = sim.live.slice(sim.liveHead);
    sim.liveHead = 0;
  }

  if (sim.timeMs % 1000 === 0) closeSecond(sim);
}

function closeSecond(sim: Simulation) {
  const w = sim.win;
  const finished = w.succeeded + w.rejected + w.timedOut;
  const lat = w.latencies.sort((a, b) => a - b);
  const sample: SecondSample = {
    t: sim.timeMs / 1000,
    arrived: w.arrived,
    succeeded: w.succeeded,
    rejected: w.rejected,
    timedOut: w.timedOut,
    errorRate: (w.rejected + w.timedOut) / Math.max(1, finished),
    avgLatencyMs: lat.length ? lat.reduce((a, b) => a + b, 0) / lat.length : 0,
    p95LatencyMs: lat.length ? lat[Math.min(lat.length - 1, Math.floor(lat.length * 0.95))] : 0,
  };
  sim.history.push(sample);
  if (sim.history.length > HISTORY_SECONDS) sim.history.shift();
  sim.edgeRps = w.edgeFlow;
  sim.edgeFailRps = w.edgeFail;
  for (const node of sim.nodes.values()) {
    node.lastOwn = node.secDone ? node.secOwn / node.secDone : node.lastOwn;
    node.lastWait = node.secDone ? node.secWait / node.secDone : node.lastWait;
    node.lastFlow = node.secFlow;
    node.secOwn = node.secWait = node.secDone = node.secFlow = 0;
  }
  sim.win = emptyWindow();
}

export function stepSimulation(sim: Simulation, durationMs: number): void {
  const ticks = Math.round(durationMs / TICK_MS);
  for (let i = 0; i < ticks; i++) tick(sim);
}

function nodeStats(sim: Simulation, node: NodeRt): NodeStats {
  const cfg = node.config;
  if (isDown(sim, node)) {
    return {
      status: 'down',
      inService: 0,
      queueLength: 0,
      utilization: 0,
      avgOwnMs: node.lastOwn,
      avgWaitMs: node.lastWait,
      downForMs: node.downUntil - sim.timeMs,
    };
  }
  if (cfg.kind === 'server' || cfg.kind === 'database') {
    const inService = node.inService.size;
    const queueLength = node.queueCount;
    const utilization = inService / cfg.concurrency;
    let status: NodeStatus = 'idle';
    if (cfg.queueLimit > 0 && queueLength >= 0.5 * cfg.queueLimit) status = 'overloaded';
    else if (utilization >= 0.7 || queueLength > 0) status = 'busy';
    else if (inService > 0) status = 'ok';
    return { status, inService, queueLength, utilization, avgOwnMs: node.lastOwn, avgWaitMs: node.lastWait };
  }
  return {
    status: node.lastFlow > 0 || node.secFlow > 0 ? 'ok' : 'idle',
    inService: 0,
    queueLength: 0,
    utilization: 0,
    avgOwnMs: 0,
    avgWaitMs: 0,
    ...(cfg.kind === 'cache' ? { hitRate: hitRate(cfg.size, node.readsSeen) } : {}),
  };
}

export function snapshot(sim: Simulation): SimSnapshot {
  const nodes: Record<string, NodeStats> = {};
  for (const n of sim.nodes.values()) nodes[n.id] = nodeStats(sim, n);
  return {
    timeMs: sim.timeMs,
    nodes,
    edgeRps: { ...sim.edgeRps },
    edgeFailRps: { ...sim.edgeFailRps },
    history: sim.history.slice(),
    anyDownEver: sim.anyDownEver,
  };
}
