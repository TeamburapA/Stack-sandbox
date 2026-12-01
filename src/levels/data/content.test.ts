import { LEVELS, getLevel } from './index';
import { createPlayer, currentStep, isFinished, next, submitInput } from '../../mvc/player';
import type { MvcScenario } from '../../mvc/types';

const THAI = /[฀-๿]/;
/** Fields whose text may be identical in both languages (code, URLs, HTML). */
const SAME_ALLOWED = new Set(['envelope']);

function isL10n(v: unknown): v is { en: string; th: string } {
  return !!v && typeof v === 'object' && 'en' in v && 'th' in v && Object.keys(v).length === 2;
}

function walk(v: unknown, path: string, out: { path: string; key: string; en: string; th: string }[], key = '') {
  if (isL10n(v)) {
    out.push({ path, key, en: v.en, th: v.th });
    return;
  }
  if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`, out, key));
  else if (v && typeof v === 'object')
    for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`, out, k);
}

test('levels are numbered 1..n in order', () => {
  LEVELS.forEach((l, i) => expect(l.id).toBe(i + 1));
  expect(getLevel(1)).toBe(LEVELS[0]);
  expect(getLevel(99)).toBeUndefined();
});

test('every text has English and Thai', () => {
  const texts: { path: string; key: string; en: string; th: string }[] = [];
  walk(LEVELS, 'LEVELS', texts);
  expect(texts.length).toBeGreaterThan(20);
  for (const x of texts) {
    expect(x.en.trim(), x.path).not.toBe('');
    expect(x.th.trim(), x.path).not.toBe('');
    if (!SAME_ALLOWED.has(x.key)) expect(x.th, `${x.path} should be Thai`).toMatch(THAI);
  }
});

test('every level has a quiz with valid answers', () => {
  for (const l of LEVELS) {
    expect(l.quiz.length, `level ${l.id}`).toBeGreaterThan(0);
    for (const q of l.quiz) {
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.choices.length);
    }
  }
});

function checkScenario(s: MvcScenario, inputs: (string | null)[]) {
  const ids = new Set(s.steps.map((x) => x.id));
  for (const step of s.steps) {
    if (step.next) expect(ids.has(step.next), step.next).toBe(true);
    for (const i of step.codeLines) expect(i < s.code.length, `${step.id} line ${i}`).toBe(true);
  }
  if (s.branch) {
    expect(ids.has(s.branch.afterStep)).toBe(true);
    expect(ids.has(s.branch.foundStep)).toBe(true);
    expect(ids.has(s.branch.notFoundStep)).toBe(true);
  }
  for (const input of inputs) {
    let p = createPlayer(s);
    let moves = 0;
    while (!isFinished(p, s) && moves < 30) {
      p = p.awaitingInput && input !== null ? submitInput(p, s, input) : next(p, s);
      moves++;
    }
    expect(isFinished(p, s), `ends with input ${input}`).toBe(true);
    expect(currentStep(p, s).at).toBe('browser');
  }
}

test('MVC scenarios are well formed and reach the end', () => {
  for (const l of LEVELS) {
    if (l.kind !== 'mvc') continue;
    checkScenario(l.scenario, l.scenario.branch ? ['5', '999'] : [null]);
  }
});
