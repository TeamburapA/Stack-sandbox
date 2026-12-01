import { useMemo, useState } from 'react';
import { graphCost, validateGraph } from '../engine/graph';
import type { NodeKind, SimGraph, SimSnapshot } from '../engine/types';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { Board, type BoardProps } from './Board';
import { MetricsPanel } from './MetricsPanel';
import { SimContext } from './SimContext';
import type { Speed } from './useSimulation';
import { ZoomInModal } from './ZoomInModal';
import './board.css';

const SPEEDS: Speed[] = [1, 2, 5];

export interface SimulatorProps extends Omit<BoardProps, 'graph' | 'onGraphChange'> {
  graph: SimGraph;
  onGraphChange(g: SimGraph): void;
  snapshot: SimSnapshot;
  running: boolean;
  onRunningChange(running: boolean): void;
  speed: Speed;
  onSpeedChange(speed: Speed): void;
  onReset(): void;
  budget?: number;
}

/** Run controls + board + live numbers, sharing one snapshot. */
export function Simulator({ snapshot, running, onRunningChange, speed, onSpeedChange, onReset, budget, ...board }: SimulatorProps) {
  const t = useT();
  const [zoomId, setZoomId] = useState<string | null>(null);
  const ctx = useMemo(() => ({ snapshot, openZoom: setZoomId }), [snapshot]);
  const warnings = useMemo(() => validateGraph(board.graph), [board.graph]);
  const cost = graphCost(board.graph);
  const zoomNode = board.graph.nodes.find((n) => n.id === zoomId);

  return (
    <SimContext.Provider value={ctx}>
      <div className="simulator">
        <div className="run-bar">
          <button type="button" className="primary" onClick={() => onRunningChange(!running)}>
            {running ? t(ui.run_pause) : t(ui.run_start)}
          </button>
          <button type="button" onClick={onReset}>
            {t(ui.run_reset)}
          </button>
          <span className="run-speed" role="group" aria-label={t(ui.run_speed)}>
            {t(ui.run_speed)}:
            {SPEEDS.map((s) => (
              <button key={s} type="button" aria-pressed={speed === s} onClick={() => onSpeedChange(s)}>
                {s}x
              </button>
            ))}
          </span>
          <span className="run-time">{t(ui.run_time, { n: Math.floor(snapshot.timeMs / 1000) })}</span>
        </div>
        <Board {...board} sidebar={<MetricsPanel snapshot={snapshot} warnings={warnings} cost={cost} budget={budget} />} />
      </div>
      {zoomNode && (
        <ZoomInModal nodeId={zoomNode.id} name={t(ui[`node_${zoomNode.config.kind as NodeKind}`])} onClose={() => setZoomId(null)} />
      )}
    </SimContext.Provider>
  );
}
