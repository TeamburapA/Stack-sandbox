import { useEffect, useId, useRef, useState } from 'react';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { back, createPlayer, currentStep, isFinished, next, renderText, submitInput } from './player';
import type { MvcScenario, MvcStation, PlayerState } from './types';
import './MvcPlayer.css';

const STATIONS: MvcStation[] = ['browser', 'controller', 'model', 'database', 'view'];
const AUTO_MS = 1800;

interface Props {
  scenario: MvcScenario;
  state: PlayerState;
  onChange(state: PlayerState): void;
  autoPlay?: boolean;
  /** Restart from the first step after finishing (used with autoPlay). */
  loop?: boolean;
  compact?: boolean;
  onFinished?(): void;
}

export function MvcPlayer({ scenario, state, onChange, autoPlay = false, loop = false, compact = false, onFinished }: Props) {
  const t = useT();
  const [auto, setAuto] = useState(autoPlay);
  const [showCode, setShowCode] = useState(false);
  const [input, setInput] = useState('');
  const inputId = useId();
  const step = currentStep(state, scenario);
  const finished = isFinished(state, scenario);
  const stationIndex = STATIONS.indexOf(step.at);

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

  return (
    <div className={`mvc-player${compact ? ' mvc-compact' : ''}`}>
      <div className="mvc-track" style={{ ['--pos' as string]: stationIndex }}>
        {STATIONS.map((s, i) => (
          <div key={s} className="mvc-station" data-station={s} data-active={i === stationIndex}>
            <div className="mvc-station-name">{t(ui[`station_${s}`])}</div>
            <div className="mvc-station-hint">{t(ui[`stationHint_${s}`])}</div>
          </div>
        ))}
        <div className="mvc-envelope" aria-label={t(ui.player_envelope)}>
          <span className="mvc-envelope-icon" aria-hidden>
            ✉️
          </span>
          <code>{envelopeText}</code>
        </div>
      </div>

      <div className="mvc-bubble" aria-live="polite">
        <span className="mvc-step-no">{t(ui.player_step, { n: state.path.length })}</span>
        <p>{renderText(t(step.explanation), state.input)}</p>
      </div>

      {scenario.branch && (state.awaitingInput || step.id === scenario.branch.afterStep) && (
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
          <button type="submit">{t(ui.player_go)}</button>
        </form>
      )}

      {!compact && (
        <>
          <div className="mvc-controls">
            <button type="button" onClick={() => onChange(back(state, scenario))} disabled={state.path.length <= 1 && !state.awaitingInput}>
              {t(ui.player_back)}
            </button>
            <button type="button" onClick={() => onChange(next(state, scenario))} disabled={finished || state.awaitingInput}>
              {t(ui.player_next)}
            </button>
            <button type="button" onClick={() => setAuto((a) => !a)} disabled={finished} aria-pressed={auto}>
              {auto ? t(ui.player_pause) : t(ui.player_auto)}
            </button>
            <button type="button" className="mvc-code-toggle" onClick={() => setShowCode((c) => !c)} aria-pressed={showCode}>
              {showCode ? t(ui.player_hideCode) : t(ui.player_showCode)}
            </button>
          </div>
          {showCode && (
            <pre className="mvc-code" ref={codeRef}>
              {scenario.code.map((line, i) => (
                <div key={i} data-line={i} data-active={step.codeLines.includes(i)}>
                  <span className="mvc-code-text">{line.code}</span>
                  {line.comment && <span className="mvc-code-comment">{'  // ' + t(line.comment)}</span>}
                </div>
              ))}
            </pre>
          )}
        </>
      )}
    </div>
  );
}
