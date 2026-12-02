import { nextSelectedEdge } from './selection';

test('selecting an edge earlier in the list keeps it selected', () => {
  expect(nextSelectedEdge('A', [{ id: 'B', selected: true }, { id: 'A', selected: false }])).toBe('B');
});
test('selecting an edge later in the list keeps it selected', () => {
  expect(nextSelectedEdge('A', [{ id: 'A', selected: false }, { id: 'B', selected: true }])).toBe('B');
});
test('deselecting the current edge clears it', () => {
  expect(nextSelectedEdge('A', [{ id: 'A', selected: false }])).toBeNull();
});
test('deselecting another edge keeps the current one', () => {
  expect(nextSelectedEdge('A', [{ id: 'C', selected: false }])).toBe('A');
});
