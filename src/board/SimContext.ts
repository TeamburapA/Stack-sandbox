import { createContext, useContext } from 'react';
import type { SimSnapshot } from '../engine/types';

export interface SimContextValue {
  snapshot: SimSnapshot;
  openZoom(nodeId: string): void;
}

export const SimContext = createContext<SimContextValue | null>(null);

export function useSimContext(): SimContextValue {
  const v = useContext(SimContext);
  if (!v) throw new Error('SimContext missing');
  return v;
}
