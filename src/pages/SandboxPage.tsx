import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Simulator } from '../board/Simulator';
import { useSimulation, type Speed } from '../board/useSimulation';
import { defaultConfig } from '../engine/defaults';
import type { NodeKind, SimGraph } from '../engine/types';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { isSandboxUnlocked } from '../progress/progress';
import { useProgress } from '../progress/useProgress';
import { Shell } from '../shell/Shell';
import './pages.css';

const START: SimGraph = {
  nodes: [
    { id: 'users', config: defaultConfig('users') },
    { id: 'server', config: defaultConfig('server') },
    { id: 'db', config: defaultConfig('database') },
  ],
  edges: [
    { id: 'users-server', from: 'users', to: 'server' },
    { id: 'server-db', from: 'server', to: 'db' },
  ],
};
const POSITIONS = { users: { x: 0, y: 160 }, server: { x: 300, y: 160 }, db: { x: 600, y: 160 } };
const KINDS: NodeKind[] = ['users', 'loadBalancer', 'server', 'cache', 'database'];

export function SandboxPage() {
  const { progress } = useProgress();
  if (!isSandboxUnlocked(progress)) return <Navigate to="/" replace />;
  return <Sandbox />;
}

function Sandbox() {
  const t = useT();
  const [graph, setGraph] = useState(START);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState<Speed>(1);
  const sim = useSimulation(graph, { running, speed });
  return (
    <Shell crumbs={[{ label: t(ui.nav_home), to: '/' }, { label: t(ui.sandbox_title) }]} coach="sandbox" active="sandbox">
      <header className="level-head">
        <h1>{t(ui.sandbox_title)}</h1>
        <p className="level-intro">{t(ui.sandbox_intro)}</p>
      </header>
      <Simulator
        graph={graph}
        onGraphChange={setGraph}
        initialPositions={POSITIONS}
        lockedNodeIds={[]}
        paletteKinds={KINDS}
        rules={{ all: true, traffic: true, cacheSize: true }}
        showCost={false}
        snapshot={sim.snapshot}
        running={running}
        onRunningChange={setRunning}
        speed={speed}
        onSpeedChange={setSpeed}
        onReset={sim.reset}
      />
    </Shell>
  );
}
