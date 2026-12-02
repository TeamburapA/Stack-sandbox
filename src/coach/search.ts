import type { Lang } from '../i18n/types';
import { coachTopic, GENERAL } from './data';
import type { CoachQA, CoachTopic } from './types';

/** Questions available on a page: its own first, then the general ones it doesn't already cover. */
export function questionsFor(topic: CoachTopic): CoachQA[] {
  const own = coachTopic(topic).questions;
  const seen = new Set(own.map((q) => q.q.en));
  return [...own, ...GENERAL.filter((g) => !seen.has(g.q.en))];
}

const norm = (s: string) => s.toLocaleLowerCase().replace(/\*\*/g, '');

/**
 * Every word of the query must appear in the question or its answer (either language).
 * Matches in the question (in the current language) rank first.
 */
export function searchQuestions(topic: CoachTopic, query: string, lang: Lang): CoachQA[] {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const scored: { qa: CoachQA; score: number }[] = [];
  for (const qa of questionsFor(topic)) {
    const question = norm(qa.q[lang]);
    const all = norm([qa.q.en, qa.q.th, ...qa.a.flatMap((p) => [p.en, p.th])].join(' '));
    if (!words.every((w) => all.includes(w))) continue;
    const score = words.filter((w) => question.includes(w)).length;
    scored.push({ qa, score });
  }
  return scored.sort((a, b) => b.score - a.score).map((s) => s.qa);
}

/** Splits "**bold** rest" into parts for rendering. */
export function boldParts(text: string): { text: string; bold: boolean }[] {
  return text
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((p) => (p.startsWith('**') && p.endsWith('**') ? { text: p.slice(2, -2), bold: true } : { text: p, bold: false }));
}
