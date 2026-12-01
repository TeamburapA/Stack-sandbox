import { canConnect, graphCost, validateGraph } from './graph';
import { cfg, chain } from './testGraphs';
import type { NodeKind, SimGraph } from './types';

const KINDS: NodeKind[] = ['users', 'loadBalancer', 'server', 'cache', 'database'];
const ALLOWED = new Set([
  'users>loadBalancer',
  'users>server',
  'loadBalancer>server',
  'server>cache',
  'server>database',
  'cache>database',
]);

test.each(KINDS.flatMap((a) => KINDS.map((b) => [a, b] as const)))('canConnect %s → %s', (a, b) => {
  expect(canConnect(a, b)).toBe(ALLOWED.has(`${a}>${b}`));
});

describe('validateGraph', () => {
  test('empty graph has no users', () => {
    expect(validateGraph({ nodes: [], edges: [] })).toEqual([{ code: 'noUsers' }]);
  });
  test('unconnected users', () => {
    expect(validateGraph(chain(cfg('users')))).toEqual([{ code: 'usersUnconnected', nodeId: 'n0' }]);
  });
  test('server with no data store', () => {
    expect(validateGraph(chain(cfg('users'), cfg('server')))).toEqual([{ code: 'serverNoData', nodeId: 'n1' }]);
  });
  test('cache with no database', () => {
    expect(validateGraph(chain(cfg('users'), cfg('server'), cfg('cache')))).toEqual([
      { code: 'cacheNoDatabase', nodeId: 'n2' },
    ]);
  });
  test('valid chain', () => {
    expect(validateGraph(chain(cfg('users'), cfg('server'), cfg('database')))).toEqual([]);
  });
});

test('graphCost', () => {
  const g: SimGraph = {
    nodes: [
      { id: 'lb', config: cfg('loadBalancer') },
      { id: 's1', config: cfg('server') },
      { id: 's2', config: cfg('server') },
      { id: 's3', config: cfg('server') },
      { id: 'db', config: cfg('database') },
      { id: 'c', config: cfg('cache', { size: 'large' }) },
      { id: 'u', config: cfg('users') },
    ],
    edges: [],
  };
  expect(graphCost(g)).toBe(700);
});
