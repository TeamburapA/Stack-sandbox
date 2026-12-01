import { Handle, Position, type NodeProps } from '@xyflow/react';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { useSimContext } from './SimContext';
import { ICON, STATUS_MARK } from './icons';
import type { SimFlowNode } from './convert';

export function SimNodeView({ id, data, selected }: NodeProps<SimFlowNode>) {
  const t = useT();
  const { snapshot } = useSimContext();
  const stats = snapshot.nodes[id];
  const status = stats?.status ?? 'idle';
  const { kind, config, locked } = data;
  const lastSecond = snapshot.history.at(-1);

  let detail: string | null = null;
  if (config.kind === 'users') detail = t(ui.node_rps, { n: config.rps });
  if (config.kind === 'cache' && stats?.hitRate !== undefined) detail = t(ui.node_hit, { n: Math.round(stats.hitRate * 100) });
  if (config.kind === 'users' && lastSecond && snapshot.timeMs > 0) detail = t(ui.node_rps, { n: lastSecond.arrived });

  const hasQueue = config.kind === 'server' || config.kind === 'database';
  const queueFill = hasQueue && stats ? Math.min(1, stats.queueLength / Math.max(1, config.queueLimit)) : 0;

  return (
    <div className={`sim-node sim-node-${kind}`} data-status={status} data-selected={selected} title={locked ? t(ui.node_locked) : undefined}>
      {kind !== 'users' && <Handle type="target" position={Position.Left} />}
      <div className="sim-node-head">
        <span className="sim-node-icon" aria-hidden>
          {ICON[kind]}
        </span>
        <div className="sim-node-names">
          <strong>{t(ui[`node_${kind}`])}</strong>
          <span>{t(ui[`nodeSub_${kind}`])}</span>
        </div>
        {locked && (
          <span className="sim-node-lock" aria-label={t(ui.node_locked)}>
            🔒
          </span>
        )}
      </div>
      <div className="sim-node-status">
        <span aria-hidden>{STATUS_MARK[status]}</span> {t(ui[`status_${status}`])}
        {status === 'down' && stats?.downForMs !== undefined && (
          <span className="sim-node-boom"> 💥 {t(ui.node_restart, { n: Math.ceil(stats.downForMs / 1000) })}</span>
        )}
        {detail && <span className="sim-node-detail">{detail}</span>}
      </div>
      {hasQueue && (
        <div className="sim-node-queue" aria-label={t(ui.node_queue, { n: stats?.queueLength ?? 0, max: config.queueLimit })}>
          <div className="sim-node-queue-bar">
            <div style={{ width: `${queueFill * 100}%` }} />
          </div>
          <span>{t(ui.node_queue, { n: stats?.queueLength ?? 0, max: config.queueLimit })}</span>
        </div>
      )}
      {kind !== 'database' && <Handle type="source" position={Position.Right} />}
    </div>
  );
}
