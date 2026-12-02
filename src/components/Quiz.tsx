import { useState } from 'react';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import type { QuizQuestion } from '../levels/types';
import './Quiz.css';

export function Quiz({ questions, onDone }: { questions: QuizQuestion[]; onDone: () => void }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const q = questions[index];
  if (!q) return null;
  const answered = picked !== null;
  const correct = picked === q.correctIndex;

  const advance = () => {
    if (index + 1 >= questions.length) {
      onDone();
      return;
    }
    setIndex(index + 1);
    setPicked(null);
  };

  return (
    <section className="quiz">
      <div className="quiz-head">
        <strong>{t(ui.quiz_title)}</strong>
        <span>{t(ui.quiz_progress, { n: index + 1, total: questions.length })}</span>
      </div>
      <p className="quiz-question">{t(q.question)}</p>
      <div className="quiz-choices">
        {q.choices.map((c, i) => (
          <button
            key={i}
            type="button"
            disabled={answered}
            data-result={answered ? (i === q.correctIndex ? 'correct' : i === picked ? 'wrong' : undefined) : undefined}
            onClick={() => setPicked(i)}
          >
            {t(c)}
          </button>
        ))}
      </div>
      {answered && (
        <div className="quiz-feedback" data-correct={correct}>
          <strong>{correct ? `✓ ${t(ui.quiz_correct)}` : `✗ ${t(ui.quiz_wrong)}`}</strong>
          <p>{t(q.explanation)}</p>
          <button type="button" className="pill pill-primary" onClick={advance}>
            {t(ui.quiz_continue)}
          </button>
        </div>
      )}
    </section>
  );
}
