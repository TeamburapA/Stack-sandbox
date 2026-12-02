import { useMemo, useState } from 'react';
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

  return (
    <main className="page level">
      <header className="level-head">
        <div>
          <p className="muted">{t(ui.home_level, { n: id })}</p>
          <h1>{t(level.title)}</h1>
          <p className="level-intro">{t(level.intro)}</p>
        </div>
        {!done && (
          <button
            type="button"
            onClick={() => {
              skip(id);
              navigate(isLast ? '/' : nextHref);
            }}
          >
            {t(ui.level_skip)}
          </button>
        )}
      </header>

      {level.kind === 'mvc' ? <MvcLevelView level={level} onFinished={finish} /> : <LoadLevelView level={level} onFinished={finish} />}

      {done && (
        <section className="level-done">
          <strong>{t(ui.level_done)}</strong>
          <Link className="primary-link" to={nextHref}>
            {isLast ? t(ui.level_toSandbox) : t(ui.level_next)}
          </Link>
        </section>
      )}
    </main>
  );
}

function MvcLevelView({ level, onFinished }: { level: MvcLevel; onFinished(): void }) {
  const [player, setPlayer] = useState(() => createPlayer(level.scenario));
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizDone, setQuizDone] = useState(false);
  return (
    <>
      <MvcPlayer scenario={level.scenario} state={player} onChange={setPlayer} onFinished={() => setQuizOpen(true)} />
      {quizOpen && !quizDone && (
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
}

function countKind(g: SimGraph, kind: NodeKind) {
  return g.nodes.filter((n) => n.config.kind === kind).length;
}

function LoadLevelView({ level, onFinished }: { level: LoadLevel; onFinished(): void }) {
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

  return (
    <>
      <section className="goal">
        <div>
          <strong>🎯 {t(ui.level_goal)}:</strong> {t(level.goal)}
        </div>
        <div className="goal-progress" aria-label={t(ui.level_progress)}>
          <div style={{ width: `${Math.round(result.progress * 100)}%` }} data-passed={passed} />
        </div>
        {result.failed && !passed && <p className="goal-failed">{t(ui.level_failed)}</p>}
        <div className="hints">
          {level.hints.slice(0, hints).map((h, i) => (
            <p key={i}>💡 {t(h)}</p>
          ))}
          {hints < level.hints.length && !passed && (
            <button type="button" onClick={() => setHints(hints + 1)}>
              {hints === 0 ? t(ui.level_hint) : t(ui.level_moreHint)}
            </button>
          )}
        </div>
      </section>

      {passed && !quizDone && (
        <>
          <p className="success-banner">{t(ui.level_success)}</p>
          <Quiz
            questions={level.quiz}
            onDone={() => {
              setQuizDone(true);
              onFinished();
            }}
          />
        </>
      )}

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
      />
    </>
  );
}
