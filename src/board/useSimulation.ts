import { useCallback, useEffect, useRef, useState } from 'react';
import { TICK_MS } from '../engine/defaults';
import { createSimulation, setNodeConfig, snapshot, stepSimulation, type Simulation } from '../engine/simulation';
import type { SimGraph, SimSnapshot } from '../engine/types';

export type Speed = 0 | 1 | 2 | 5;

const MAX_FRAME_SIM_MS = 200;
const UI_UPDATE_MS = 100;

/** Node ids + kinds + edges: changing any of these restarts the simulation. */
function structureKey(g: SimGraph): string {
  const nodes = g.nodes.map((n) => `${n.id}:${n.config.kind}`).sort();
  const edges = g.edges.map((e) => `${e.from}>${e.to}`).sort();
  return `${nodes.join(',')}|${edges.join(',')}`;
}

/**
 * Drives the engine from requestAnimationFrame. The graph is the source of
 * truth: structural changes recreate the simulation, config changes are
 * applied live.
 */
export function useSimulation(graph: SimGraph, opts: { running: boolean; speed: Speed }) {
  const simRef = useRef<Simulation | null>(null);
  const keyRef = useRef('');
  const configsRef = useRef(new Map<string, SimGraph['nodes'][number]['config']>());
  const [snap, setSnap] = useState<SimSnapshot>(() => {
    simRef.current = createSimulation(graph);
    keyRef.current = structureKey(graph);
    configsRef.current = new Map(graph.nodes.map((n) => [n.id, n.config]));
    return snapshot(simRef.current);
  });

  // Sync graph → simulation.
  const key = structureKey(graph);
  if (key !== keyRef.current) {
    keyRef.current = key;
    simRef.current = createSimulation(graph);
    configsRef.current = new Map(graph.nodes.map((n) => [n.id, n.config]));
  } else {
    for (const n of graph.nodes) {
      if (configsRef.current.get(n.id) !== n.config) {
        configsRef.current.set(n.id, n.config);
        setNodeConfig(simRef.current!, n.id, n.config);
      }
    }
  }

  // Publish a fresh snapshot right after a restart.
  useEffect(() => {
    setSnap(snapshot(simRef.current!));
  }, [key]);

  const { running, speed } = opts;
  useEffect(() => {
    if (!running || speed === 0) return;
    let frame = 0;
    let last = performance.now();
    let lastUi = last;
    let carry = 0;
    const loop = (now: number) => {
      const realDt = Math.max(0, now - last);
      last = now;
      carry += Math.min(realDt * speed, MAX_FRAME_SIM_MS);
      const ticks = Math.floor(carry / TICK_MS);
      if (ticks > 0) {
        carry -= ticks * TICK_MS;
        stepSimulation(simRef.current!, ticks * TICK_MS);
      }
      if (now - lastUi >= UI_UPDATE_MS) {
        lastUi = now;
        setSnap(snapshot(simRef.current!));
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      setSnap(snapshot(simRef.current!));
    };
  }, [running, speed]);

  const reset = useCallback(() => {
    simRef.current = createSimulation(graph);
    configsRef.current = new Map(graph.nodes.map((n) => [n.id, n.config]));
    setSnap(snapshot(simRef.current));
  }, [graph]);

  return { snapshot: snap, reset };
}
