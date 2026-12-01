import type { L10n } from '../i18n/types';

export type MvcStation = 'browser' | 'controller' | 'model' | 'database' | 'view';

export interface CodeLine {
  code: string;
  comment?: L10n;
}

export interface MvcStep {
  id: string;
  at: MvcStation;
  /** What is inside the envelope at this point. May contain {id}. */
  envelope: L10n;
  explanation: L10n;
  /** Indexes into MvcScenario.code to highlight. */
  codeLines: number[];
  next?: string;
  end?: boolean;
}

export interface MvcBranch {
  afterStep: string;
  prompt: L10n;
  validIds: number[];
  foundStep: string;
  notFoundStep: string;
}

export interface MvcScenario {
  request: string;
  code: CodeLine[];
  steps: MvcStep[];
  branch?: MvcBranch;
}

export interface PlayerState {
  path: string[];
  input?: string;
  awaitingInput: boolean;
}
