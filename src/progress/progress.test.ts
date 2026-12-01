import {
  isLevelUnlocked,
  isSandboxUnlocked,
  loadProgress,
  markCompleted,
  markSkipped,
  nextRecommendedLevel,
  saveProgress,
  skipAll,
  type ProgressState,
} from './progress';

const fresh = (): ProgressState => ({ levels: {}, skippedAll: false });

beforeEach(() => localStorage.clear());

test('fresh state unlocks only level 1', () => {
  const s = fresh();
  expect(isLevelUnlocked(s, 1)).toBe(true);
  expect(isLevelUnlocked(s, 2)).toBe(false);
  expect(isSandboxUnlocked(s)).toBe(false);
  expect(nextRecommendedLevel(s)).toBe(1);
});

test('skipping level 1 unlocks level 2', () => {
  const s = markSkipped(fresh(), 1);
  expect(s.levels[1]).toBe('skipped');
  expect(isLevelUnlocked(s, 2)).toBe(true);
  expect(nextRecommendedLevel(s)).toBe(2);
});

test('completed overrides skipped and is never downgraded', () => {
  const s = markCompleted(markSkipped(fresh(), 1), 1);
  expect(s.levels[1]).toBe('completed');
  expect(markSkipped(s, 1).levels[1]).toBe('completed');
});

test('completing level 4 unlocks the sandbox', () => {
  expect(isSandboxUnlocked(markCompleted(fresh(), 4))).toBe(true);
});

test('skipAll unlocks every level and the sandbox', () => {
  const s = skipAll(fresh());
  for (let id = 1; id <= 7; id++) expect(isLevelUnlocked(s, id)).toBe(true);
  expect(isSandboxUnlocked(s)).toBe(true);
  expect(nextRecommendedLevel(s)).toBe(1);
});

test('all levels with status gives no recommendation', () => {
  let s = fresh();
  for (let id = 1; id <= 7; id++) s = markCompleted(s, id);
  expect(nextRecommendedLevel(s)).toBeNull();
});

test('save and load round-trip', () => {
  const s = skipAll(markCompleted(markSkipped(fresh(), 1), 2));
  saveProgress(localStorage, s);
  expect(loadProgress(localStorage)).toEqual(s);
});

test.each([
  ['{bad json', {}],
  ['{"levels":{"99":"completed"}}', {}],
  ['{"levels":{"2":"weird","3":"skipped"}}', { 3: 'skipped' }],
  ['null', {}],
])('loadProgress tolerates %s', (raw, levels) => {
  localStorage.setItem('uws.progress.v1', raw);
  const s = loadProgress(localStorage);
  expect(s.levels).toEqual(levels);
  expect(s.skippedAll).toBe(false);
});
