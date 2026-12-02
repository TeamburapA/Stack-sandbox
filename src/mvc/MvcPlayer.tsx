import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { Icon, type IconName } from '../ui/Icon';
import { back, createPlayer, currentStep, expectedLength, isFinished, next, renderText, submitInput } from './player';
import type { MvcScenario, MvcStation, PlayerState } from './types';
import './MvcPlayer.css';

const STATIONS: MvcStation[] = ['browser', 'controller', 'model', 'database', 'view'];
const STATION_ICON: Record<MvcStation, IconName> = {
  browser: 'globe',
  controller: 'sliders',
  model: 'layers',
  database: 'database',
  view: 'book',
};
const AUTO_MS = 1800;

interface Props {
  scenario: MvcScenario;
  state: PlayerState;
  onChange(state: PlayerState): void;
  autoPlay?: boolean;
  /** Restart from the first step after finishing (used with autoPlay). */
  loop?: boolean;
  /** Journey only, no controls or code (used inside the server zoom-in). */
  compact?: boolean;
  onFinished?(): void;
  /** Extra buttons at the end of the toolbar (e.g. skip level). */
  toolbarEnd?: ReactNode;
  /** Shown at the bottom of the explanation card (e.g. the quiz). */
  children?: ReactNode;
}

export function MvcPlayer({ scenario, state, onChange, autoPlay = false, loop = false, compact = false, onFinished, toolbarEnd, children }: Props) {
  const t = useT();
  const [auto, setAuto] = useState(autoPlay);
  const [showCode, setShowCode] = useState(true);
  const [input, setInput] = useState('');
  const inputId = useId();
  const step = currentStep(state, scenario);
  const finished = isFinished(state, scenario);
  const stationIndex = STATIONS.indexOf(step.at);
  const total = expectedLength(state, scenario);
  const visited = new Set(state.path.slice(0, -1).map((id) => scenario.steps.find((s) => s.id === id)?.at));

  // Keep the latest state reachable from the timer without restarting it on every change.
  const latest = useRef({ state, onChange });
  latest.current = { state, onChange };

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => {
      const { state: s, onChange: change } = latest.current;
      if (isFinished(s, scenario)) {
        if (loop) change(createPlayer(scenario));
        else setAuto(false);
        return;
      }
      if (s.awaitingInput) {
        setAuto(false);
        return;
      }
      change(next(s, scenario));
    }, AUTO_MS);
    return () => clearInterval(id);
  }, [auto, loop, scenario]);

  // Keep the highlighted code line visible inside the code box.
  const codeRef = useRef<HTMLPreElement>(null);
  useEffect(() => {
    const box = codeRef.current;
    const line = box?.querySelector<HTMLElement>('[data-active="true"]');
    if (box && line) box.scrollTop = Math.max(0, line.offsetTop - box.clientHeight / 3);
  }, [step.id, showCode]);

  const finishedRef = useRef(false);
  useEffect(() => {
    if (finished && !finishedRef.current) onFinished?.();
    finishedRef.current = finished;
  }, [finished, onFinished]);

  const envelopeText = renderText(t(step.envelope), state.input);
  const request = renderText(scenario.request, state.input);
  const reading = scenario.request.startsWith('GET');

  const journey = (
    <section className="card journey-card" aria-label={t(ui.player_journey)}>
      {!compact && (
        <div className="card-head">
          <span className="card-label">
            <Icon name="mail" size={14} />
            {t(ui.player_journey)}
          </span>
          <code className="mono muted">{request}</code>
          <span className="spacer" />
          <span className="chip" data-tone="accent">
            {t(reading ? ui.player_reading : ui.player_writing)}
          </span>
        </div>
      )}
      {!compact && (
        <div className="journey-progress" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} data-done={i < state.path.length} />
          ))}
        </div>
      )}
      <div className="mvc-track" style={{ ['--pos' as string]: stationIndex }}>
        {STATIONS.map((s, i) => {
          const active = i === stationIndex;
          return (
            <div key={s} className="mvc-station" data-station={s} data-active={active} data-visited={!active && visited.has(s)}>
              <div className="mvc-station-top">
                <span className="mvc-station-icon">
                  <Icon name={STATION_ICON[s]} size={16} />
                </span>
                {!active && visited.has(s) && <Icon name="check" size={16} className="mvc-station-check" />}
              </div>
              <div className="mvc-station-name">{t(ui[`station_${s}`])}</div>
              <div className="mvc-station-hint">{t(ui[`stationHint_${s}`])}</div>
            </div>
          );
        })}
        <div className="mvc-envelope-lane">
          <div className="mvc-envelope" aria-label={t(ui.player_envelope)}>
            <Icon name="mail" size={15} />
            <code>{envelopeText}</code>
          </div>
        </div>
      </div>
    </section>
  );

  const explanation = (
    <p className="mvc-explain" aria-live="polite">
      {renderText(t(step.explanation), state.input)}
    </p>
  );

  const branchForm = scenario.branch && (state.awaitingInput || step.id === scenario.branch.afterStep) && (
    <form
      className="mvc-input"
      onSubmit={(e) => {
        e.preventDefault();
        if (!input.trim()) return;
        const ready = state.awaitingInput ? state : next(state, scenario);
        onChange(submitInput(ready, scenario, input));
        setInput('');
      }}
    >
      <label htmlFor={inputId}>{t(scenario.branch.prompt)}</label>
      <input id={inputId} inputMode="numeric" value={input} onChange={(e) => setInput(e.target.value)} />
      <button type="submit" className="pill pill-accent">
        {t(ui.player_go)}
      </button>
    </form>
  );

  if (compact) {
    return (
      <div className="mvc-player mvc-compact">
        {journey}
        <div className="card">{explanation}</div>
      </div>
    );
  }

  return (
    <div className="mvc-player">
      <div className="actions">
        <button type="button" className="pill" onClick={() => onChange(back(state, scenario))} disabled={state.path.length <= 1 && !state.awaitingInput}>
          <Icon name="back" size={15} />
          {t(ui.player_back)}
        </button>
        <button type="button" className="pill pill-primary" onClick={() => onChange(next(state, scenario))} disabled={finished || state.awaitingInput}>
          <Icon name="play" size={15} />
          {t(ui.player_next)}
        </button>
        <button type="button" className="pill" onClick={() => setAuto((a) => !a)} disabled={finished} aria-pressed={auto}>
          <Icon name={auto ? 'pause' : 'sparkles'} size={15} />
          {auto ? t(ui.player_pause) : t(ui.player_auto)}
        </button>
        <span className="muted step-count">{t(ui.player_stepOf, { n: state.path.length, total })}</span>
        <span className="spacer" />
        <button type="button" className="pill pill-soft" onClick={() => setShowCode((c) => !c)} aria-pressed={showCode}>
          <Icon name="code" size={15} />
          {showCode ? t(ui.player_hideCode) : t(ui.player_showCode)}
        </button>
        {toolbarEnd}
      </div>

      {journey}

      <div className="row mvc-row">
        <section className="card explain-card">
          <div className="card-head">
            <span className="card-label">
              <Icon name={STATION_ICON[step.at]} size={14} />
              {t(ui.player_step, { n: state.path.length })} · {t(ui[`station_${step.at}`])}
            </span>
          </div>
          {explanation}
          {branchForm}
          <span className="spacer" />
          {children ?? (
            <p className="faint small explain-foot">
              <Icon name="help" size={15} />
              {t(ui.player_quizSoon)}
            </p>
          )}
        </section>

        {showCode && (
          <section className="code-card" aria-label={t(ui.player_code)}>
            <div className="code-head">
              <span className="code-dots" aria-hidden>
                <i />
                <i />
                <i />
              </span>
              <span>{request}</span>
            </div>
            <pre className="mvc-code" ref={codeRef}>
              {scenario.code.map((line, i) => (
                <div key={i} data-line={i} data-active={step.codeLines.includes(i)}>
                  <span className="code-no" aria-hidden>
                    {i + 1}
                  </span>
                  <span className="mvc-code-text">{line.code || ' '}</span>
                  {line.comment && <span className="mvc-code-comment">{'  // ' + t(line.comment)}</span>}
                </div>
              ))}
            </pre>
            <p className="code-note">
              <Icon name="arrowRight" size={13} />
              {t(ui.player_runningNow)}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
