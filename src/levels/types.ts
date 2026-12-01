import type { L10n } from '../i18n/types';
import type { NodeKind, SimGraph } from '../engine/types';
import type { MvcScenario } from '../mvc/types';

export interface QuizQuestion {
  question: L10n;
  choices: L10n[];
  correctIndex: number;
  explanation: L10n;
}

export interface BaseLevel {
  id: number;
  part: 1 | 2;
  title: L10n;
  intro: L10n;
  quiz: QuizQuestion[];
}

export interface MvcLevel extends BaseLevel {
  kind: 'mvc';
  scenario: MvcScenario;
}

export type Objective =
  | { type: 'causeCrash' }
  | { type: 'sustain'; minRps: number; maxErrorRate: number; holdSeconds: number }
  | { type: 'surviveWindow'; fromS: number; toS: number; maxErrorRate: number };

export interface LoadLevel extends BaseLevel {
  kind: 'load';
  initialGraph: SimGraph;
  /** Node positions on the board for the initial graph. */
  positions: Record<string, { x: number; y: number }>;
  lockedNodeIds: string[];
  /** How many extra parts of each kind the player may add. */
  palette: Partial<Record<NodeKind, number>>;
  editableTraffic: boolean;
  /** Max rps for the traffic slider when traffic is editable. */
  maxRps?: number;
  editableCacheSize: boolean;
  budget?: number;
  objective: Objective;
  goal: L10n;
  hints: L10n[];
}

export type Level = MvcLevel | LoadLevel;
