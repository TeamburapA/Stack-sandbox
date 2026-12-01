import type { NodeKind } from '../engine/types';

export const ICON: Record<NodeKind, string> = {
  users: '👥',
  loadBalancer: '🔀',
  server: '🖥️',
  cache: '⚡',
  database: '🗄️',
};

/** Shape marker per status so colour is never the only signal. */
export const STATUS_MARK = { idle: '○', ok: '●', busy: '▲', overloaded: '■', down: '✖' } as const;
