/**
 * Works out which edge is selected after React Flow reports select changes.
 * Changes arrive in edge-array order, so a deselect of the old edge can come
 * after the select of the new one; a "selected: true" change always wins.
 */
export function nextSelectedEdge(current: string | null, changes: { id: string; selected: boolean }[]): string | null {
  const picked = changes.filter((c) => c.selected).at(-1);
  if (picked) return picked.id;
  if (current && changes.some((c) => c.id === current && !c.selected)) return null;
  return current;
}
