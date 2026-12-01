import { COST } from './defaults';
import type { NodeKind, SimGraph } from './types';

const ALLOWED: Record<NodeKind, NodeKind[]> = {
  users: ['loadBalancer', 'server'],
  loadBalancer: ['server'],
  server: ['cache', 'database'],
  cache: ['database'],
  database: [],
};

/** Which part may send requests to which. The allowed set has no cycles. */
export function canConnect(from: NodeKind, to: NodeKind): boolean {
  return ALLOWED[from].includes(to);
}

export type GraphWarningCode = 'usersUnconnected' | 'serverNoData' | 'cacheNoDatabase' | 'noUsers';
export interface GraphWarning {
  code: GraphWarningCode;
  nodeId?: string;
}

export function validateGraph(g: SimGraph): GraphWarning[] {
  const warnings: GraphWarning[] = [];
  const kindOf = new Map(g.nodes.map((n) => [n.id, n.config.kind]));
  const outKinds = (id: string) => g.edges.filter((e) => e.from === id).map((e) => kindOf.get(e.to));

  if (!g.nodes.some((n) => n.config.kind === 'users')) warnings.push({ code: 'noUsers' });
  for (const n of g.nodes) {
    const outs = outKinds(n.id);
    if (n.config.kind === 'users' && outs.length === 0) warnings.push({ code: 'usersUnconnected', nodeId: n.id });
    if (n.config.kind === 'server' && !outs.some((k) => k === 'cache' || k === 'database'))
      warnings.push({ code: 'serverNoData', nodeId: n.id });
    if (n.config.kind === 'cache' && !outs.includes('database'))
      warnings.push({ code: 'cacheNoDatabase', nodeId: n.id });
  }
  return warnings;
}

export function graphCost(g: SimGraph): number {
  let total = 0;
  for (const { config } of g.nodes) {
    total += config.kind === 'cache' ? COST.cache[config.size] : COST[config.kind];
  }
  return total;
}
