import { Link, useNavigate } from 'react-router-dom';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { LEVELS } from '../levels/data/index';
import { isLevelUnlocked, isSandboxUnlocked, nextRecommendedLevel, type LevelStatus } from '../progress/progress';
import { useProgress } from '../progress/useProgress';
import type { Level } from '../levels/types';
import './pages.css';

const MARK = { completed: '✓', skipped: '⏭', open: '○', locked: '🔒' } as const;

export function HomePage() {
  const t = useT();
  const navigate = useNavigate();
  const { progress, skipAllLessons } = useProgress();
  const recommended = nextRecommendedLevel(progress);
  const anyStarted = Object.keys(progress.levels).length > 0;

  const card = (l: Level) => {
    const saved = progress.levels[l.id] as LevelStatus | undefined;
    const status: keyof typeof MARK = saved ?? (isLevelUnlocked(progress, l.id) ? 'open' : 'locked');
    const name = `${t(ui.home_level, { n: l.id })}: ${t(l.title)} — ${t(ui[`state_${status}`])}`;
    const body = (
      <>
        <span className="level-mark" aria-hidden>
          {MARK[status]}
        </span>
        <span className="level-no">{t(ui.home_level, { n: l.id })}</span>
        <span className="level-title">{t(l.title)}</span>
      </>
    );
    return status === 'locked' ? (
      <div key={l.id} className="level-card" data-status={status} aria-disabled="true" aria-label={name}>
        {body}
      </div>
    ) : (
      <Link key={l.id} to={`/level/${l.id}`} className="level-card" data-status={status} aria-label={name}>
        {body}
      </Link>
    );
  };

  return (
    <main className="page home">
      <section className="hero">
        <h1>{t(ui.appName)}</h1>
        <p>{t(ui.home_tagline)}</p>
        {recommended !== null ? (
          <Link className="start-card" to={`/level/${recommended}`}>
            {t(anyStarted ? ui.home_continue : ui.home_start, { n: recommended })}
          </Link>
        ) : (
          <p className="start-card done">{t(ui.home_allDone)}</p>
        )}
      </section>

      <section className="level-group">
        <h2>{t(ui.home_part1)}</h2>
        <div className="level-list">{LEVELS.filter((l) => l.part === 1).map(card)}</div>
      </section>
      <section className="level-group">
        <h2>{t(ui.home_part2)}</h2>
        <div className="level-list">{LEVELS.filter((l) => l.part === 2).map(card)}</div>
      </section>

      <section className="level-group">
        {isSandboxUnlocked(progress) ? (
          <Link to="/sandbox" className="sandbox-card" aria-label={`${t(ui.home_sandbox)} — ${t(ui.home_sandboxDesc)}`}>
            <strong>🧪 {t(ui.home_sandbox)}</strong>
            <span>{t(ui.home_sandboxDesc)}</span>
          </Link>
        ) : (
          <div className="sandbox-card" aria-disabled="true">
            <strong>🔒 {t(ui.home_sandbox)}</strong>
            <span>{t(ui.home_sandboxLocked)}</span>
          </div>
        )}
      </section>

      <section className="skip-all">
        <button
          type="button"
          className="skip-all-btn"
          onClick={() => {
            skipAllLessons();
            navigate('/sandbox');
          }}
        >
          {t(ui.home_skipAll)}
        </button>
        <p className="muted small">{t(ui.home_skipAllHint)}</p>
      </section>
    </main>
  );
}
