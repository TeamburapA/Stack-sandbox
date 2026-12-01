export type LevelStatus = 'completed' | 'skipped';

export interface ProgressState {
  levels: Record<number, LevelStatus>;
  skippedAll: boolean;
}

export const LEVEL_COUNT = 7;
export const SANDBOX_UNLOCK_LEVEL = 4;
const STORAGE_KEY = 'uws.progress.v1';

export const emptyProgress = (): ProgressState => ({ levels: {}, skippedAll: false });

export function loadProgress(storage: Storage): ProgressState {
  const out = emptyProgress();
  try {
    const raw = JSON.parse(storage.getItem(STORAGE_KEY) ?? 'null');
    if (!raw || typeof raw !== 'object') return out;
    if (raw.levels && typeof raw.levels === 'object') {
      for (const [k, v] of Object.entries(raw.levels)) {
        const id = Number(k);
        if (Number.isInteger(id) && id >= 1 && id <= LEVEL_COUNT && (v === 'completed' || v === 'skipped')) {
          out.levels[id] = v;
        }
      }
    }
    out.skippedAll = raw.skippedAll === true;
  } catch {
    /* corrupt value: use defaults */
  }
  return out;
}

export function saveProgress(storage: Storage, s: ProgressState): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable */
  }
}

export function markCompleted(s: ProgressState, id: number): ProgressState {
  return { ...s, levels: { ...s.levels, [id]: 'completed' } };
}

export function markSkipped(s: ProgressState, id: number): ProgressState {
  if (s.levels[id] === 'completed') return s;
  return { ...s, levels: { ...s.levels, [id]: 'skipped' } };
}

export function skipAll(s: ProgressState): ProgressState {
  return { ...s, skippedAll: true };
}

export function isLevelUnlocked(s: ProgressState, id: number): boolean {
  return id === 1 || s.skippedAll || s.levels[id - 1] !== undefined;
}

export function isSandboxUnlocked(s: ProgressState): boolean {
  return s.skippedAll || s.levels[SANDBOX_UNLOCK_LEVEL] !== undefined;
}

export function nextRecommendedLevel(s: ProgressState): number | null {
  for (let id = 1; id <= LEVEL_COUNT; id++) if (s.levels[id] === undefined) return id;
  return null;
}
