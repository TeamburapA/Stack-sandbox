import { defaultConfig } from './defaults';
import type { NodeConfig, NodeKind, SimGraph } from './types';

/** Builds a linear graph n0 → n1 → … from the given configs. */
export function chain(...configs: NodeConfig[]): SimGraph {
  return {
    nodes: configs.map((config, i) => ({ id: `n${i}`, config })),
    edges: configs.slice(1).map((_, i) => ({ id: `e${i}`, from: `n${i}`, to: `n${i + 1}` })),
  };
}

/** Default config of a kind, with overrides. */
export function cfg<K extends NodeKind>(kind: K, over: Partial<Extract<NodeConfig, { kind: K }>> = {}) {
  return { ...(defaultConfig(kind) as Extract<NodeConfig, { kind: K }>), ...over };
}
