import { useId, useState } from 'react';
import { useLang, useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { Icon } from '../ui/Icon';
import { coachTopic } from './data';
import { boldParts, questionsFor, searchQuestions } from './search';
import type { CoachQA, CoachTopic } from './types';

function Rich({ text }: { text: string }) {
  return (
    <p>
      {boldParts(text).map((p, i) => (p.bold ? <strong key={i}>{p.text}</strong> : <span key={i}>{p.text}</span>))}
    </p>
  );
}

/** Side panel with pre-written questions and answers for the current page. No live AI. */
export function CoachPanel({ topic, onClose }: { topic: CoachTopic; onClose(): void }) {
  const t = useT();
  const { lang } = useLang();
  const searchId = useId();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const data = coachTopic(topic);
  const all = questionsFor(topic);
  const selected = all.find((q) => q.id === selectedId) ?? null;
  const searching = query.trim().length > 0;
  const results = searching ? searchQuestions(topic, query, lang) : [];
  const suggestions = data.questions.filter((q) => q.id !== selectedId).slice(0, 3);

  const pick = (qa: CoachQA) => {
    setSelectedId(qa.id);
    setQuery('');
  };

  const list = (items: CoachQA[]) => (
    <ul className="coach-questions">
      {items.map((qa) => (
        <li key={qa.id}>
          <button type="button" onClick={() => pick(qa)}>
            <Icon name="arrowRight" size={14} />
            <span>{t(qa.q)}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <aside className="coach" aria-label={t(ui.coach_title)}>
      <header className="coach-head">
        <h2>{t(ui.coach_title)}</h2>
        <span className="spacer" />
        {selected && (
          <button type="button" className="coach-icon-btn" onClick={() => setSelectedId(null)} aria-label={t(ui.coach_reset)} title={t(ui.coach_reset)}>
            <Icon name="home" size={16} />
          </button>
        )}
        <button type="button" className="coach-icon-btn" onClick={onClose} aria-label={t(ui.coach_close)} title={t(ui.coach_close)}>
          <Icon name="x" size={16} />
        </button>
      </header>

      <div className="coach-thread" aria-live="polite">
        {selected && (
          <div className="coach-bubble-row">
            <p className="coach-bubble">{t(selected.q)}</p>
          </div>
        )}
        <div className="coach-answer">
          <Icon name="sparkles" size={16} />
          <div className="coach-answer-body">
            {(selected ? selected.a : data.intro).map((p, i) => (
              <Rich key={`${selectedId}-${i}`} text={t(p)} />
            ))}
          </div>
        </div>
      </div>

      {searching ? (
        <section className="coach-section" aria-label={t(ui.coach_results, { n: results.length })}>
          <p className="coach-section-title">{t(ui.coach_results, { n: results.length })}</p>
          {results.length > 0 ? list(results.slice(0, 6)) : <p className="muted small">{t(ui.coach_noResults)}</p>}
        </section>
      ) : (
        suggestions.length > 0 && (
          <section className="coach-section" aria-label={t(ui.coach_suggested)}>
            <p className="coach-section-title">{t(ui.coach_suggested)}</p>
            {list(suggestions)}
          </section>
        )
      )}

      <span className="spacer" />

      <div className="coach-search">
        <label htmlFor={searchId} className="coach-search-field">
          <Icon name="search" size={15} />
          <span className="sr-only">{t(ui.coach_searchLabel)}</span>
          <input id={searchId} type="search" value={query} placeholder={t(ui.coach_search)} onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
        </label>
        <p className="faint small">{t(ui.coach_count, { n: all.length })}</p>
      </div>
      <p className="coach-note">{t(ui.coach_note)}</p>
    </aside>
  );
}
