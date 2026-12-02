import type { MvcScenario, MvcStep, PlayerState } from './types';

export function createPlayer(s: MvcScenario): PlayerState {
  return { path: [s.steps[0].id], awaitingInput: false };
}

function stepById(s: MvcScenario, id: string): MvcStep {
  const step = s.steps.find((x) => x.id === id);
  if (!step) throw new Error(`Unknown step ${id}`);
  return step;
}

export function currentStep(p: PlayerState, s: MvcScenario): MvcStep {
  return stepById(s, p.path[p.path.length - 1]);
}

export function isFinished(p: PlayerState, s: MvcScenario): boolean {
  return currentStep(p, s).end === true;
}

export function next(p: PlayerState, s: MvcScenario): PlayerState {
  const step = currentStep(p, s);
  if (step.end || p.awaitingInput) return p;
  if (s.branch && s.branch.afterStep === step.id) return { ...p, awaitingInput: true };
  const nextId = step.next ?? s.steps[s.steps.indexOf(step) + 1]?.id;
  if (!nextId) return p;
  return { ...p, path: [...p.path, nextId] };
}

export function back(p: PlayerState, s: MvcScenario): PlayerState {
  if (p.awaitingInput) return { ...p, awaitingInput: false };
  if (p.path.length <= 1) return p;
  const path = p.path.slice(0, -1);
  const leftBranch = s.branch && path[path.length - 1] === s.branch.afterStep;
  return { path, awaitingInput: false, input: leftBranch ? undefined : p.input };
}

export function submitInput(p: PlayerState, s: MvcScenario, value: string): PlayerState {
  if (!p.awaitingInput || !s.branch) return p;
  const id = Number(value.trim());
  const found = Number.isInteger(id) && s.branch.validIds.includes(id);
  return {
    path: [...p.path, found ? s.branch.foundStep : s.branch.notFoundStep],
    input: value,
    awaitingInput: false,
  };
}

export function renderText(text: string, input?: string): string {
  return input === undefined ? text : text.split('{id}').join(input);
}

/** How many steps this trip will have in total, assuming the rest follows the normal path. */
export function expectedLength(p: PlayerState, s: MvcScenario): number {
  let count = p.path.length;
  let step = currentStep(p, s);
  const seen = new Set(p.path);
  while (!step.end) {
    const nextId =
      s.branch && s.branch.afterStep === step.id ? s.branch.foundStep : (step.next ?? s.steps[s.steps.indexOf(step) + 1]?.id);
    if (!nextId || seen.has(nextId)) break;
    seen.add(nextId);
    step = stepById(s, nextId);
    count++;
  }
  return count;
}
