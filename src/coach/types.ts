import type { L10n } from '../i18n/types';

/** One pre-written question with its answer. Answer paragraphs may use **bold**. */
export interface CoachQA {
  id: string;
  q: L10n;
  a: L10n[];
}

export interface CoachTopicData {
  /** What the coach says before any question is picked. */
  intro: L10n[];
  questions: CoachQA[];
}

export type CoachTopic = 'home' | 'sandbox' | `level${1 | 2 | 3 | 4 | 5 | 6 | 7}`;
