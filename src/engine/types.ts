export type NodeKind = 'users' | 'loadBalancer' | 'server' | 'cache' | 'database';
export type TrafficPattern = 'constant' | 'ramp' | 'spike';
export type CacheSize = 'small' | 'medium' | 'large';

export interface UsersConfig {
  kind: 'users';
  rps: number;
  pattern: TrafficPattern;
  readRatio: number;
}
export interface LoadBalancerConfig {
  kind: 'loadBalancer';
}
export interface WorkerConfig {
  concurrency: number;
  serviceMs: number;
  queueLimit: number;
}
export interface ServerConfig extends WorkerConfig {
  kind: 'server';
}
export interface DatabaseConfig extends WorkerConfig {
  kind: 'database';
  writeServiceMs: number;
}
export interface CacheConfig {
  kind: 'cache';
  size: CacheSize;
  serviceMs: number;
}
export type NodeConfig = UsersConfig | LoadBalancerConfig | ServerConfig | DatabaseConfig | CacheConfig;

export interface SimNode {
  id: string;
  config: NodeConfig;
}
export interface SimEdge {
  id: string;
  from: string;
  to: string;
}
export interface SimGraph {
  nodes: SimNode[];
  edges: SimEdge[];
}

export type NodeStatus = 'idle' | 'ok' | 'busy' | 'overloaded' | 'down';

export interface NodeStats {
  status: NodeStatus;
  inService: number;
  queueLength: number;
  utilization: number;
  avgOwnMs: number;
  avgWaitMs: number;
  hitRate?: number;
  downForMs?: number;
}

export interface SecondSample {
  t: number;
  arrived: number;
  succeeded: number;
  rejected: number;
  timedOut: number;
  errorRate: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
}

export interface SimSnapshot {
  timeMs: number;
  nodes: Record<string, NodeStats>;
  edgeRps: Record<string, number>;
  edgeFailRps: Record<string, number>;
  history: SecondSample[];
  anyDownEver: boolean;
}
