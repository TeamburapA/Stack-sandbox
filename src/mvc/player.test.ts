import { back, createPlayer, currentStep, expectedLength, isFinished, next, renderText, submitInput } from './player';
import type { MvcScenario, MvcStep } from './types';

const t = (s: string) => ({ en: s, th: `th-${s}` });
const step = (id: string, extra: Partial<MvcStep> = {}): MvcStep => ({
  id,
  at: 'controller',
  envelope: t(id),
  explanation: t(id),
  codeLines: [],
  ...extra,
});

const linear: MvcScenario = {
  request: 'GET /x',
  code: [],
  steps: [step('a'), step('b'), step('c', { end: true })],
};

const branching: MvcScenario = {
  request: 'GET /products/{id}',
  code: [],
  steps: [
    step('start'),
    step('db'),
    step('found', { next: 'foundEnd' }),
    step('foundEnd', { end: true }),
    step('missing'),
    step('missingEnd', { end: true }),
  ],
  branch: { afterStep: 'db', prompt: t('id?'), validIds: [1, 2, 3, 4, 5], foundStep: 'found', notFoundStep: 'missing' },
};

test('linear next and back walk the steps', () => {
  let p = createPlayer(linear);
  expect(currentStep(p, linear).id).toBe('a');
  p = next(p, linear);
  expect(currentStep(p, linear).id).toBe('b');
  p = back(p, linear);
  expect(currentStep(p, linear).id).toBe('a');
});

test('back at the first step stays put', () => {
  const p = createPlayer(linear);
  expect(currentStep(back(p, linear), linear).id).toBe('a');
});

test('next at an end step does not move', () => {
  let p = next(next(createPlayer(linear), linear), linear);
  expect(currentStep(p, linear).id).toBe('c');
  expect(isFinished(p, linear)).toBe(true);
  p = next(p, linear);
  expect(currentStep(p, linear).id).toBe('c');
});

test('leaving the branch step waits for input', () => {
  let p = next(createPlayer(branching), branching);
  expect(currentStep(p, branching).id).toBe('db');
  p = next(p, branching);
  expect(p.awaitingInput).toBe(true);
  expect(currentStep(p, branching).id).toBe('db');
  expect(currentStep(next(p, branching), branching).id).toBe('db');
});

test.each([
  ['5', 'found'],
  ['999', 'missing'],
  ['abc', 'missing'],
])('submitInput %s goes to %s', (value, target) => {
  const p = submitInput(next(next(createPlayer(branching), branching), branching), branching, value);
  expect(currentStep(p, branching).id).toBe(target);
  expect(p.input).toBe(value);
  expect(p.awaitingInput).toBe(false);
});

test('found path follows step.next', () => {
  let p = submitInput(next(next(createPlayer(branching), branching), branching), branching, '2');
  p = next(p, branching);
  expect(currentStep(p, branching).id).toBe('foundEnd');
  expect(isFinished(p, branching)).toBe(true);
});

test('back from the branch target clears input', () => {
  let p = submitInput(next(next(createPlayer(branching), branching), branching), branching, '5');
  p = back(p, branching);
  expect(currentStep(p, branching).id).toBe('db');
  expect(p.input).toBeUndefined();
  expect(p.awaitingInput).toBe(false);
});

test('submitInput is ignored unless awaiting input', () => {
  const p = createPlayer(branching);
  expect(submitInput(p, branching, '5')).toBe(p);
});

test('renderText fills {id}', () => {
  expect(renderText('GET /products/{id}', '7')).toBe('GET /products/7');
  expect(renderText('GET /products/{id}')).toBe('GET /products/{id}');
});

test('expectedLength counts the remaining normal path', () => {
  expect(expectedLength(createPlayer(linear), linear)).toBe(3);
  const p = createPlayer(branching);
  expect(expectedLength(p, branching)).toBe(4);
  const missing = submitInput(next(next(p, branching), branching), branching, '99');
  expect(currentStep(missing, branching).id).toBe('missing');
  expect(expectedLength(missing, branching)).toBe(4);
});
