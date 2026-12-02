import { useMemo, useRef, useState, type ReactNode } from 'react';
import { graphCost, validateGraph } from '../engine/graph';
import type { NodeKind, SimGraph, SimSnapshot } from '../engine/types';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { Icon } from '../ui/Icon';
import { SlideIndicator } from '../ui/SlideIndicator';
import { Board, type BoardProps } from './Board';
import { KpiRow } from './KpiRow';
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
  /** Extra toolbar buttons, shown before Run (e.g. skip level). */
  toolbarEnd?: ReactNode;
  /** Cards shown between the toolbar and the live numbers (e.g. goal + health). */
  top?: ReactNode;
}

function clock(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/** Run controls, live numbers and the system map, sharing one snapshot. */
export function Simulator({ snapshot, running, onRunningChange, speed, onSpeedChange, onReset, budget, toolbarEnd, top, ...board }: SimulatorProps) {
  const t = useT();
  const [zoomId, setZoomId] = useState<string | null>(null);
  const speedRef = useRef<HTMLSpanElement>(null);
  const ctx = useMemo(() => ({ snapshot, openZoom: setZoomId }), [snapshot]);
  const warnings = useMemo(() => validateGraph(board.graph), [board.graph]);
  const cost = graphCost(board.graph);
  const zoomNode = board.graph.nodes.find((n) => n.id === zoomId);

  return (
    <SimContext.Provider value={ctx}>
      <div className="simulator">
        <div className="actions run-bar">
          <button type="button" className="pill" onClick={onReset}>
            <Icon name="reset" size={15} />
            {t(ui.run_reset)}
          </button>
          <span className="run-speed">
            <span className="muted small">{t(ui.run_speed)}</span>
            <span className="seg" role="group" aria-label={t(ui.run_speed)} ref={speedRef}>
              <SlideIndicator container={speedRef} selector='[aria-pressed="true"]' activeKey={String(speed)} className="seg-ind" />
              {SPEEDS.map((s) => (
                <button key={s} type="button" aria-pressed={speed === s} onClick={() => onSpeedChange(s)}>
                  {s}x
                </button>
              ))}
            </span>
          </span>
          <span className="spacer" />
          <span className="run-time" aria-label={t(ui.run_time, { n: Math.floor(snapshot.timeMs / 1000) })}>
            <Icon name="timer" size={15} />
            {clock(snapshot.timeMs)}
          </span>
          {toolbarEnd}
          <button type="button" className="pill pill-primary" onClick={() => onRunningChange(!running)}>
            <Icon name={running ? 'pause' : 'play'} size={15} />
            {running ? t(ui.run_pause) : t(ui.run_start)}
          </button>
        </div>
        {top}
        <KpiRow snapshot={snapshot} />
        <Board {...board} sidebar={<MetricsPanel snapshot={snapshot} warnings={warnings} cost={cost} budget={budget} />} />
      </div>
      {zoomNode && (
        <ZoomInModal nodeId={zoomNode.id} name={t(ui[`node_${zoomNode.config.kind as NodeKind}`])} onClose={() => setZoomId(null)} />
      )}
    </SimContext.Provider>
  );
}
