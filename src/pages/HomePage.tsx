import { Link, useNavigate } from 'react-router-dom';
import { useT } from '../i18n/LanguageContext';
import type { L10n } from '../i18n/types';
import { ui } from '../i18n/ui';
import { LEVELS } from '../levels/data/index';
import type { Level } from '../levels/types';
import { isLevelUnlocked, isSandboxUnlocked, LEVEL_COUNT, nextRecommendedLevel, type LevelStatus } from '../progress/progress';
import { useProgress } from '../progress/useProgress';
import { Shell } from '../shell/Shell';
import { Icon, type IconName } from '../ui/Icon';
import './pages.css';

type CardStatus = LevelStatus | 'open' | 'locked';

/** Short card copy for the home screen. */
const META: Record<number, { icon: IconName; minutes: number; blurb: L10n }> = {
  1: {
    icon: 'mail',
    minutes: 3,
    blurb: { en: 'Watch one envelope travel from the browser through MVC and back.', th: 'ดูซองจดหมายหนึ่งซองเดินทางจากเบราว์เซอร์ผ่าน MVC แล้วกลับมา' },
  },
  2: {
    icon: 'mail',
    minutes: 4,
    blurb: { en: 'See how a POST saves data, then redirects to a thank-you page.', th: 'ดูว่า POST บันทึกข้อมูลยังไง แล้วพาไปหน้าขอบคุณ' },
  },
  3: {
    icon: 'help',
    minutes: 3,
    blurb: { en: 'Type a product id and watch the path change to a 404 page.', th: 'พิมพ์เลขสินค้าแล้วดูเส้นทางเปลี่ยนไปหน้า 404' },
  },
  4: {
    icon: 'server',
    minutes: 4,
    blurb: { en: 'Turn up the traffic until a single server crashes.', th: 'เพิ่มจำนวนคนเข้าจนเซิร์ฟเวอร์เครื่องเดียวล่ม' },
  },
  5: {
    icon: 'network',
    minutes: 5,
    blurb: { en: 'Add a Load Balancer and share the work across servers.', th: 'เพิ่ม Load Balancer แล้วแบ่งงานให้หลายเซิร์ฟเวอร์' },
  },
  6: {
    icon: 'database',
    minutes: 6,
    blurb: { en: 'More servers don’t help any more. Find out why.', th: 'เพิ่มเซิร์ฟเวอร์แล้วไม่ช่วย มาหาสาเหตุกัน' },
  },
  7: {
    icon: 'zap',
    minutes: 6,
    blurb: { en: 'Survive a sudden rush of shoppers within a budget.', th: 'รับมือคนแห่เข้ามาซื้อพร้อมกันโดยไม่ให้เกินงบ' },
  },
};

const CHIP: Record<CardStatus, { tone?: string; label: keyof typeof ui }> = {
  completed: { tone: 'ok', label: 'state_completed' },
  skipped: { label: 'state_skipped' },
  open: { tone: 'accent', label: 'home_play' },
  locked: { label: 'state_locked' },
};

export function HomePage() {
  const t = useT();
  const navigate = useNavigate();
  const { progress, skipAllLessons } = useProgress();
  const recommended = nextRecommendedLevel(progress);
  const anyStarted = Object.keys(progress.levels).length > 0;
  const statuses = LEVELS.map((l) => progress.levels[l.id] as LevelStatus | undefined);
  const doneCount = statuses.filter(Boolean).length;
  const sandboxOpen = isSandboxUnlocked(progress);

  const card = (l: Level) => {
    const saved = progress.levels[l.id] as LevelStatus | undefined;
    const status: CardStatus = saved ?? (isLevelUnlocked(progress, l.id) ? 'open' : 'locked');
    const meta = META[l.id];
    const chip = CHIP[status];
    const name = `${t(ui.home_level, { n: l.id })}: ${t(l.title)} — ${t(ui[`state_${status}`])}`;
    const body = (
      <>
        <div className="level-card-head">
          <span className="icon-tile">
            <Icon name={status === 'locked' ? 'lock' : meta.icon} size={17} />
          </span>
          <span className="level-no">{t(ui.home_level, { n: l.id })}</span>
          <span className="chip" data-tone={chip.tone}>
            {status === 'completed' && <Icon name="check" size={11} />}
            {t(ui[chip.label])}
          </span>
        </div>
        <h3 className="level-title">{t(l.title)}</h3>
        <p className="level-blurb">{t(meta.blurb)}</p>
        <div className="level-card-foot">
          <Icon name="timer" size={13} />
          <span>{t(ui.home_minutes, { n: meta.minutes })}</span>
          <span className="spacer" />
          {status !== 'locked' && <Icon name="arrowRight" size={16} className="level-arrow" />}
        </div>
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

  const section = (part: 1 | 2) => (
    <section className="level-section" aria-labelledby={`part-${part}`}>
      <div className="section-head">
        <h2 id={`part-${part}`}>{t(part === 1 ? ui.home_part1 : ui.home_part2)}</h2>
        <span className="faint small">{t(part === 1 ? ui.home_part1Sub : ui.home_part2Sub)}</span>
      </div>
      <div className="level-grid" data-count={LEVELS.filter((l) => l.part === part).length}>
        {LEVELS.filter((l) => l.part === part).map(card)}
      </div>
    </section>
  );

  return (
    <Shell crumbs={[{ label: t(ui.nav_home) }]} coach="home" active="home">
      <div className="row">
        <section className="card welcome-card">
          <span className="card-label">
            <Icon name="sparkles" size={14} />
            {t(ui.home_welcomeLabel)}
          </span>
          <h1>{t(ui.home_headline)}</h1>
          <p className="welcome-text">{t(ui.home_tagline)}</p>
          <div className="actions">
            {recommended !== null ? (
              <Link className="pill pill-primary" to={`/level/${recommended}`}>
                <Icon name="play" size={15} />
                {t(anyStarted ? ui.home_continue : ui.home_start, { n: recommended })}
              </Link>
            ) : (
              <p className="callout" data-tone="ok">
                <Icon name="trophy" size={16} />
                {t(ui.home_allDone)}
              </p>
            )}
            {!progress.skippedAll && (
              <button
                type="button"
                className="pill"
                onClick={() => {
                  skipAllLessons();
                  navigate('/sandbox');
                }}
              >
                <Icon name="skip" size={15} />
                {t(ui.home_skipAll)}
              </button>
            )}
          </div>
          {!progress.skippedAll && <p className="faint small">{t(ui.home_skipAllHint)}</p>}
        </section>

        <section className="card progress-card" aria-labelledby="progress-title">
          <span className="card-label" id="progress-title">
            <Icon name="target" size={14} />
            {t(ui.home_progress)}
          </span>
          <div className="score">
            <span className="big-number">{doneCount}</span>
            <span className="score-of">{t(ui.home_levelsDone, { total: LEVEL_COUNT })}</span>
          </div>
          <div className="progress-steps" aria-hidden>
            {statuses.map((s, i) => (
              <span key={i} data-status={s ?? 'todo'} />
            ))}
          </div>
          <div className="legend">
            <span>
              <i data-status="completed" /> {t(ui.home_legendDone)}
            </span>
            <span>
              <i data-status="skipped" /> {t(ui.home_legendSkipped)}
            </span>
            <span>
              <i data-status="todo" /> {t(ui.home_legendTodo)}
            </span>
          </div>
        </section>
      </div>

      {section(1)}
      {section(2)}

      {sandboxOpen ? (
        <Link to="/sandbox" className="sandbox-card" aria-label={`${t(ui.home_sandbox)} — ${t(ui.home_sandboxDesc)}`}>
          <span className="sandbox-tile">
            <Icon name="flask" size={20} />
          </span>
          <span className="sandbox-text">
            <strong>{t(ui.home_sandbox)}</strong>
            <span>{t(ui.home_sandboxDesc)}</span>
          </span>
          <span className="pill pill-accent" aria-hidden>
            {t(ui.home_sandboxOpen)}
            <Icon name="arrowRight" size={15} />
          </span>
        </Link>
      ) : (
        <div className="sandbox-card" aria-disabled="true">
          <span className="sandbox-tile">
            <Icon name="flask" size={20} />
          </span>
          <span className="sandbox-text">
            <strong>{t(ui.home_sandbox)}</strong>
            <span>
              {t(ui.home_sandboxDesc)} {t(ui.home_sandboxLocked)}.
            </span>
          </span>
          <span className="pill" aria-hidden>
            <Icon name="lock" size={15} />
            {t(ui.state_locked)}
          </span>
        </div>
      )}
    </Shell>
  );
}
