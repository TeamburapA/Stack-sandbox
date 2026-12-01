import type { Edge, Node } from '@xyflow/react';
import type { NodeConfig, NodeKind, SimGraph } from '../engine/types';

export interface SimNodeData extends Record<string, unknown> {
  kind: NodeKind;
  config: NodeConfig;
  locked: boolean;
}

export type SimFlowNode = Node<SimNodeData, 'sim'>;
export type XY = { x: number; y: number };

const COLUMN: Record<NodeKind, number> = { users: 0, loadBalancer: 240, server: 480, cache: 720, database: 960 };

/** Where to put a node that has no saved position. */
export function fallbackPosition(kind: NodeKind, index: number): XY {
  return { x: COLUMN[kind], y: 60 + (index % 6) * 130 };
}

export function toSimNode(n: SimGraph['nodes'][number], position: XY, locked: boolean): SimFlowNode {
  return {
    id: n.id,
    type: 'sim',
    position,
    data: { kind: n.config.kind, config: n.config, locked },
    draggable: !locked,
    deletable: !locked,
  };
}

export function toFlowEdge(e: SimGraph['edges'][number], locked: Set<string>): Edge {
  return {
    id: e.id,
    source: e.from,
    target: e.to,
    type: 'flow',
    deletable: !(locked.has(e.from) && locked.has(e.to)),
  };
}

export function toFlow(g: SimGraph, positions: Record<string, XY>, lockedNodeIds: string[] = []) {
  const locked = new Set(lockedNodeIds);
  const nodes = g.nodes.map((n, i) => toSimNode(n, positions[n.id] ?? fallbackPosition(n.config.kind, i), locked.has(n.id)));
  const edges = g.edges.map((e) => toFlowEdge(e, locked));
  return { nodes, edges };
}

export function fromFlow(nodes: SimFlowNode[], edges: Edge[]): SimGraph {
  return {
    nodes: nodes.map((n) => ({ id: n.id, config: n.data.config })),
    edges: edges.map((e) => ({ id: e.id, from: e.source, to: e.target })),
  };
}
