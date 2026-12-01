import { fromFlow, toFlow } from './convert';
import { cfg, chain } from '../engine/testGraphs';

test('toFlow / fromFlow round-trip', () => {
  const g = chain(cfg('users', { rps: 300 }), cfg('loadBalancer'), cfg('server'), cfg('cache', { size: 'large' }), cfg('database'));
  const positions = { n0: { x: 1, y: 2 }, n1: { x: 3, y: 4 } };
  const { nodes, edges } = toFlow(g, positions, ['n0']);
  expect(nodes[0].position).toEqual({ x: 1, y: 2 });
  expect(nodes[0].draggable).toBe(false);
  expect(nodes[2].draggable).toBe(true);
  expect(nodes[4].position).toBeDefined();
  expect(edges.map((e) => [e.source, e.target])).toEqual([
    ['n0', 'n1'],
    ['n1', 'n2'],
    ['n2', 'n3'],
    ['n3', 'n4'],
  ]);
  expect(fromFlow(nodes, edges)).toEqual(g);
});

test('edges between two locked nodes cannot be deleted', () => {
  const g = chain(cfg('users'), cfg('server'), cfg('database'));
  const { edges } = toFlow(g, {}, ['n0', 'n2']);
  expect(edges[0].deletable).toBe(true);
  const locked = toFlow(g, {}, ['n0', 'n1', 'n2']).edges;
  expect(locked.every((e) => e.deletable === false)).toBe(true);
});
