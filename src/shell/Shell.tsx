import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CoachPanel } from '../coach/CoachPanel';
import type { CoachTopic } from '../coach/types';
import { useT } from '../i18n/LanguageContext';
import { LanguageToggle } from '../i18n/LanguageToggle';
import { ui } from '../i18n/ui';
import { isSandboxUnlocked, nextRecommendedLevel } from '../progress/progress';
import { useProgress } from '../progress/useProgress';
import { useTheme } from '../theme/ThemeContext';
import { Icon } from '../ui/Icon';
import { SlideIndicator } from '../ui/SlideIndicator';
import './shell.css';

const WIDE = '(min-width: 1280px)';

interface ShellState {
  coachOpen: boolean;
  setCoachOpen(open: boolean): void;
}

const ShellContext = createContext<ShellState>({ coachOpen: false, setCoachOpen: () => {} });

/** Keeps the coach panel open/closed across page changes. Open by default on wide screens. */
export function ShellProvider({ children }: { children: ReactNode }) {
  const [coachOpen, setCoachOpen] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(WIDE).matches);
  const value = useMemo(() => ({ coachOpen, setCoachOpen }), [coachOpen]);
  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}

export interface Crumb {
  label: string;
  to?: string;
}

interface Props {
  crumbs: Crumb[];
  coach: CoachTopic;
  active: 'home' | 'level' | 'sandbox';
  children: ReactNode;
}

export function Shell({ crumbs, coach, active, children }: Props) {
  const t = useT();
  const { coachOpen, setCoachOpen } = useContext(ShellContext);
  const { progress } = useProgress();
  const sandboxOpen = isSandboxUnlocked(progress);
  const levelTarget = nextRecommendedLevel(progress) ?? 1;
  const railRef = useRef<HTMLElement>(null);

  return (
    <div className="app" data-coach={coachOpen}>
      <nav className="rail" aria-label={t(ui.nav_main)} ref={railRef}>
        <SlideIndicator container={railRef} selector='[aria-current="page"]' activeKey={active} memoryKey="rail" className="rail-ind" />
        <span className="rail-logo" aria-hidden title={t(ui.appName)}>
          <Icon name="network" size={18} />
        </span>
        <Link to="/" className="nav-item" aria-label={t(ui.nav_home)} title={t(ui.nav_home)} aria-current={active === 'home' ? 'page' : undefined}>
          <Icon name="home" size={18} />
        </Link>
        <Link
          to={`/level/${levelTarget}`}
          className="nav-item"
          aria-label={t(ui.nav_levels)}
          title={t(ui.nav_levels)}
          aria-current={active === 'level' ? 'page' : undefined}
        >
          <Icon name="layers" size={18} />
        </Link>
        {sandboxOpen ? (
          <Link
            to="/sandbox"
            className="nav-item"
            aria-label={t(ui.home_sandbox)}
            title={t(ui.home_sandbox)}
            aria-current={active === 'sandbox' ? 'page' : undefined}
          >
            <Icon name="flask" size={18} />
          </Link>
        ) : (
          <span className="nav-item" aria-disabled="true" title={t(ui.nav_sandboxLocked)}>
            <Icon name="flask" size={18} />
          </span>
        )}
        <span className="spacer" />
        <button
          type="button"
          className="nav-item"
          aria-pressed={coachOpen}
          aria-label={t(ui.coach_toggle)}
          title={t(ui.coach_toggle)}
          onClick={() => setCoachOpen(!coachOpen)}
        >
          <Icon name="help" size={18} />
        </button>
      </nav>

      <main className="main-col">
        <div className="top-bar">
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((c, i) => {
              const last = i === crumbs.length - 1;
              return (
                <span key={i} className="crumb">
                  {c.to && !last ? <Link to={c.to}>{c.label}</Link> : <span aria-current={last ? 'page' : undefined}>{c.label}</span>}
                  {!last && <span aria-hidden> /</span>}
                </span>
              );
            })}
          </nav>
          <span className="spacer" />
          <LanguageToggle />
          <ThemeToggle />
        </div>
        <div className="page-anim">{children}</div>
      </main>

      {coachOpen && (
        <>
          <div className="coach-scrim" onClick={() => setCoachOpen(false)} aria-hidden />
          <CoachPanel key={coach} topic={coach} onClose={() => setCoachOpen(false)} />
        </>
      )}
    </div>
  );
}

function centerOf(el: Element) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function ThemeToggle() {
  const t = useT();
  const { theme, setTheme } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="seg seg-icons" role="group" aria-label={t(ui.theme_label)} ref={ref}>
      <SlideIndicator container={ref} selector='[aria-pressed="true"]' activeKey={theme} memoryKey="theme" className="seg-ind" />
      <button type="button" aria-pressed={theme === 'light'} aria-label={t(ui.theme_light)} title={t(ui.theme_light)} onClick={(e) => setTheme('light', centerOf(e.currentTarget))}>
        <Icon name="sun" size={15} />
      </button>
      <button type="button" aria-pressed={theme === 'dark'} aria-label={t(ui.theme_dark)} title={t(ui.theme_dark)} onClick={(e) => setTheme('dark', centerOf(e.currentTarget))}>
        <Icon name="moon" size={15} />
      </button>
    </div>
  );
}
