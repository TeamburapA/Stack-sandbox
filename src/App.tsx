import { useState } from 'react';
import { LanguageProvider } from './i18n/LanguageContext';
import { LanguageToggle } from './i18n/LanguageToggle';
import { Simulator } from './board/Simulator';
import { useSimulation, type Speed } from './board/useSimulation';
import { defaultConfig } from './engine/defaults';
import type { NodeKind, SimGraph } from './engine/types';
import './styles.css';

// Temporary sandbox preview (replaced by real pages in Task 14).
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
const KINDS: NodeKind[] = ['users', 'loadBalancer', 'server', 'cache', 'database'];

function Preview() {
  const [graph, setGraph] = useState(START);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState<Speed>(1);
  const sim = useSimulation(graph, { running, speed });
  return (
    <div style={{ padding: 16 }}>
      <LanguageToggle />
      <Simulator
        graph={graph}
        onGraphChange={setGraph}
        initialPositions={{ users: { x: 0, y: 100 }, server: { x: 320, y: 100 }, db: { x: 640, y: 100 } }}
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
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <Preview />
    </LanguageProvider>
  );
}
