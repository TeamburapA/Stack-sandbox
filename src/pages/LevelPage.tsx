import { useMemo, useState, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Quiz } from '../components/Quiz';
import { Simulator } from '../board/Simulator';
import { useSimulation, type Speed } from '../board/useSimulation';
import { graphCost } from '../engine/graph';
import type { NodeKind, SimGraph } from '../engine/types';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { getLevel, LEVELS } from '../levels/data/index';
import { evaluateObjective } from '../levels/objectives';
import type { LoadLevel, MvcLevel } from '../levels/types';
import { MvcPlayer } from '../mvc/MvcPlayer';
import { createPlayer } from '../mvc/player';
import { isLevelUnlocked } from '../progress/progress';
import { useProgress } from '../progress/useProgress';
import { Shell } from '../shell/Shell';
import { Icon } from '../ui/Icon';
import type { SimSnapshot } from '../engine/types';
import './pages.css';

export function LevelRoute() {
  const { id } = useParams();
  // Keyed by id so moving to another level starts it fresh.
  return <LevelPage key={id} id={Number(id)} />;
}

function LevelPage({ id }: { id: number }) {
  const t = useT();
  const navigate = useNavigate();
  const { progress, skip, complete } = useProgress();
  const level = getLevel(id);
  const [done, setDone] = useState(false);

  if (!level || !isLevelUnlocked(progress, id)) return <Navigate to="/" replace />;

  const isLast = id === LEVELS.length;
  const nextHref = isLast ? '/sandbox' : `/level/${id + 1}`;
  const finish = () => {
    complete(id);
    setDone(true);
  };

  const skipButton = !done && (
    <button
      type="button"
      className="pill"
      onClick={() => {
        skip(id);
        navigate(isLast ? '/' : nextHref);
      }}
    >
      <Icon name="skip" size={15} />
      {t(ui.level_skip)}
    </button>
  );

  return (
    <Shell
      crumbs={[{ label: t(ui.nav_levels), to: '/' }, { label: t(ui.nav_part, { n: level.part }) }, { label: t(level.title) }]}
      coach={`level${id}` as `level${1 | 2 | 3 | 4 | 5 | 6 | 7}`}
      active="level"
    >
      <header className="level-head">
        <p className="level-kicker">{t(ui.home_level, { n: id })}</p>
        <h1>{t(level.title)}</h1>
        <p className="level-intro">{t(level.intro)}</p>
      </header>

      {done && (
        <section className="card done-card">
          <span className="icon-tile done-tile">
            <Icon name="trophy" size={18} />
          </span>
          <strong>{t(ui.level_done)}</strong>
          <span className="spacer" />
          <Link className="pill pill-primary" to={nextHref}>
            {isLast ? t(ui.level_toSandbox) : t(ui.level_next)}
          </Link>
        </section>
      )}

      {level.kind === 'mvc' ? (
        <MvcLevelView level={level} onFinished={finish} toolbarEnd={skipButton} />
      ) : (
        <LoadLevelView level={level} onFinished={finish} toolbarEnd={skipButton} />
      )}
    </Shell>
  );
}

function MvcLevelView({ level, onFinished, toolbarEnd }: { level: MvcLevel; onFinished(): void; toolbarEnd: ReactNode }) {
  const [player, setPlayer] = useState(() => createPlayer(level.scenario));
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizDone, setQuizDone] = useState(false);
  return (
    <MvcPlayer scenario={level.scenario} state={player} onChange={setPlayer} onFinished={() => setQuizOpen(true)} toolbarEnd={toolbarEnd}>
      {quizDone ? false : quizOpen ? (
        <Quiz
          questions={level.quiz}
          onDone={() => {
            setQuizDone(true);
            onFinished();
          }}
        />
      ) : undefined}
    </MvcPlayer>
  );
}

function countKind(g: SimGraph, kind: NodeKind) {
  return g.nodes.filter((n) => n.config.kind === kind).length;
}

function LoadLevelView({ level, onFinished, toolbarEnd }: { level: LoadLevel; onFinished(): void; toolbarEnd: ReactNode }) {
  const t = useT();
  const [graph, setGraph] = useState<SimGraph>(level.initialGraph);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState<Speed>(1);
  const [hints, setHints] = useState(0);
  const [passed, setPassed] = useState(false);
  const [quizDone, setQuizDone] = useState(false);
  const sim = useSimulation(graph, { running, speed });

  const cost = graphCost(graph);
  const result = evaluateObjective(level.objective, sim.snapshot, cost, level.budget);
  if (result.passed && !passed) {
    setPassed(true);
    setRunning(false);
  }
  // A failed attempt pauses until the player changes something or resets.
  if (result.failed && !passed && running) setRunning(false);

  const paletteKinds = Object.keys(level.palette) as NodeKind[];
  const remaining = useMemo(() => {
    const r: Partial<Record<NodeKind, number>> = {};
    for (const kind of paletteKinds) {
      r[kind] = (level.palette[kind] ?? 0) - (countKind(graph, kind) - countKind(level.initialGraph, kind));
    }
    return r;
  }, [graph, level, paletteKinds]);

  const pct = Math.round(result.progress * 100);
  const top = (
    <>
      <div className="row">
        <section className="card goal-card">
          <div className="card-head">
            <span className="card-label">
              <Icon name="target" size={14} />
              {t(ui.level_goalOf, { n: level.id })}
            </span>
            <span className="spacer" />
            <span className="faint small">{t(level.part === 1 ? ui.home_part1 : ui.home_part2)}</span>
          </div>
          <p className="goal-text">{t(level.goal)}</p>
          {level.hints.slice(0, hints).map((h, i) => (
            <p key={i} className="callout">
              <Icon name="bulb" size={16} />
              <span>{t(h)}</span>
            </p>
          ))}
          {result.failed && !passed && (
            <p className="callout" data-tone="bad">
              <Icon name="alert" size={16} />
              <span>{t(ui.level_failed)}</span>
            </p>
          )}
          {passed && (
            <p className="callout" data-tone="ok">
              <Icon name="trophy" size={16} />
              <span>{t(ui.level_success)}</span>
            </p>
          )}
          <span className="spacer" />
          <div className="goal-foot">
            <span className="hint-dots" aria-hidden>
              {level.hints.map((_, i) => (
                <i key={i} data-on={i < hints} />
              ))}
            </span>
            <span className="muted small">{t(ui.level_hintCount, { n: hints, total: level.hints.length })}</span>
            <span className="spacer" />
            {hints < level.hints.length && !passed && (
              <button type="button" className="pill pill-primary" onClick={() => setHints(hints + 1)}>
                <Icon name="sparkles" size={15} />
                {hints === 0 ? t(ui.level_hint) : t(ui.level_moreHint)}
              </button>
            )}
          </div>
        </section>
        <HealthCard snapshot={sim.snapshot} progress={pct} passed={passed} />
      </div>
      {passed && !quizDone && (
        <Quiz
          questions={level.quiz}
          onDone={() => {
            setQuizDone(true);
            onFinished();
          }}
        />
      )}
    </>
  );

  return (
      <Simulator
        graph={graph}
        onGraphChange={setGraph}
        initialPositions={level.positions}
        lockedNodeIds={level.lockedNodeIds}
        paletteKinds={paletteKinds}
        remaining={remaining}
        rules={{ all: false, traffic: level.editableTraffic, cacheSize: level.editableCacheSize, maxRps: level.maxRps }}
        showCost={level.budget !== undefined}
        budget={level.budget}
        snapshot={sim.snapshot}
        running={running}
        onRunningChange={setRunning}
        speed={speed}
        onSpeedChange={setSpeed}
        onReset={sim.reset}
        toolbarEnd={toolbarEnd}
        top={top}
      />
  );
}

function HealthCard({ snapshot, progress, passed }: { snapshot: SimSnapshot; progress: number; passed: boolean }) {
  const t = useT();
  const last = snapshot.history.at(-1);
  const errPct = last ? last.errorRate * 100 : 0;
  const anyDown = Object.values(snapshot.nodes).some((n) => n.status === 'down');
  const started = !!last && last.arrived > 0;
  const [tone, label] = anyDown
    ? (['bad', ui.health_down] as const)
    : !started
      ? ([undefined, ui.health_idle] as const)
      : errPct > 5
        ? (['bad', ui.health_failing] as const)
        : errPct > 1
          ? (['warn', ui.health_struggling] as const)
          : (['ok', ui.health_ok] as const);
  const okPct = started ? Math.max(0, Math.round(100 - errPct)) : 0;
  return (
    <section className="card health-card">
      <div className="card-head">
        <span className="card-label">
          <Icon name="gauge" size={14} />
          {t(ui.health_title)}
        </span>
        <span className="spacer" />
        <span className="chip" data-tone={tone}>
          {t(label)}
        </span>
      </div>
      <div className="score">
        <span className="big-number">{started ? `${okPct}%` : '—'}</span>
        <span className="score-of">{t(ui.health_succeeded)}</span>
      </div>
      <div className="progress-head">
        <span className="card-label">{t(ui.level_progress)}</span>
        <span className="spacer" />
        <strong className="progress-pct">{progress}%</strong>
      </div>
      <div
        className="track"
        role="progressbar"
        aria-label={t(ui.level_progress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        data-passed={passed}
      >
        <div style={{ width: `${progress}%` }} />
      </div>
    </section>
  );
}
