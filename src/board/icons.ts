import type { NodeKind } from '../engine/types';
import type { IconName } from '../ui/Icon';

export const NODE_ICON: Record<NodeKind, IconName> = {
  users: 'users',
  loadBalancer: 'network',
  server: 'server',
  cache: 'zap',
  database: 'database',
};

/** Shape marker per status so colour is never the only signal. */
export const STATUS_MARK = { idle: '○', ok: '●', busy: '▲', overloaded: '■', down: '✖' } as const;
