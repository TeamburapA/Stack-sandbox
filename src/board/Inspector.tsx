import { MAX_RPS } from '../engine/defaults';
import type { CacheSize, NodeConfig, TrafficPattern } from '../engine/types';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { Icon } from '../ui/Icon';
import { NODE_ICON } from './icons';
import { InfoTip } from './InfoTip';

export interface EditRules {
  /** Everything editable (sandbox). */
  all: boolean;
  traffic: boolean;
  cacheSize: boolean;
  maxRps?: number;
}

interface Props {
  nodeId: string | null;
  config: NodeConfig | null;
  locked: boolean;
  rules: EditRules;
  onChange(config: NodeConfig): void;
  onDelete(): void;
}

const PATTERNS: TrafficPattern[] = ['constant', 'ramp', 'spike'];
const SIZES: CacheSize[] = ['small', 'medium', 'large'];

export function Inspector({ nodeId, config, locked, rules, onChange, onDelete }: Props) {
  const t = useT();
  if (!nodeId || !config) {
    return (
      <aside className="inspector">
        <h3 className="card-label">
          <Icon name="sliders" size={14} />
          {t(ui.inspector_title)}
        </h3>
        <p className="muted small">{t(ui.inspector_none)}</p>
      </aside>
    );
  }
  const kind = config.kind;
  const num = (label: keyof typeof ui, value: number, set: (v: number) => void, min: number, max: number, help?: keyof typeof ui) => (
    <label className="field">
      <span>
        {t(ui[label])} {help && <InfoTip text={t(ui[help])} />}
      </span>
      <input type="number" min={min} max={max} value={value} disabled={!rules.all} onChange={(e) => set(clamp(Number(e.target.value), min, max))} />
    </label>
  );

  const anyEditable =
    rules.all || (kind === 'users' && rules.traffic) || (kind === 'cache' && rules.cacheSize);

  return (
    <aside className="inspector">
      <h3>
        <span className="icon-tile">
          <Icon name={NODE_ICON[kind]} size={16} />
        </span>
        {t(ui[`node_${kind}`])}
      </h3>
      <p className="muted small">{t(ui[`nodeDesc_${kind}`])}</p>

      {config.kind === 'users' && (
        <>
          <label className="field">
            <span>
              {t(ui.field_rps)} <InfoTip text={t(ui.help_rps)} />
            </span>
            <div className="field-row">
              <input
                type="range"
                min={0}
                max={rules.maxRps ?? MAX_RPS}
                step={10}
                value={config.rps}
                disabled={!rules.all && !rules.traffic}
                onChange={(e) => onChange({ ...config, rps: Number(e.target.value) })}
                aria-label={t(ui.field_rps)}
              />
              <output>{config.rps}</output>
            </div>
          </label>
          <label className="field">
            <span>{t(ui.field_pattern)}</span>
            <select
              value={config.pattern}
              disabled={!rules.all}
              onChange={(e) => onChange({ ...config, pattern: e.target.value as TrafficPattern })}
            >
              {PATTERNS.map((p) => (
                <option key={p} value={p}>
                  {t(ui[`pattern_${p}`])}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>
              {t(ui.field_readRatio)} <InfoTip text={t(ui.help_readRatio)} />
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={config.readRatio}
              disabled={!rules.all}
              onChange={(e) => onChange({ ...config, readRatio: Number(e.target.value) })}
              aria-label={t(ui.field_readRatio)}
            />
            <small>
              {t(ui.field_readRatioValue, { r: Math.round(config.readRatio * 100), w: Math.round((1 - config.readRatio) * 100) })}
            </small>
          </label>
        </>
      )}

      {(config.kind === 'server' || config.kind === 'database') && (
        <>
          {num('field_concurrency', config.concurrency, (v) => onChange({ ...config, concurrency: v }), 1, 200, 'help_concurrency')}
          {num('field_serviceMs', config.serviceMs, (v) => onChange({ ...config, serviceMs: v }), 1, 5000)}
          {config.kind === 'database' &&
            num('field_writeServiceMs', config.writeServiceMs, (v) => onChange({ ...config, writeServiceMs: v }), 1, 5000)}
          {num('field_queueLimit', config.queueLimit, (v) => onChange({ ...config, queueLimit: v }), 0, 10000, 'help_queueLimit')}
        </>
      )}

      {config.kind === 'cache' && (
        <label className="field">
          <span>{t(ui.field_cacheSize)}</span>
          <select
            value={config.size}
            disabled={!rules.all && !rules.cacheSize}
            onChange={(e) => onChange({ ...config, size: e.target.value as CacheSize })}
          >
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {t(ui[`size_${s}`])}
              </option>
            ))}
          </select>
        </label>
      )}

      {!anyEditable && kind !== 'loadBalancer' && <p className="muted small">{t(ui.inspector_readonly)}</p>}
      {!locked && (
        <button type="button" className="pill pill-danger" onClick={onDelete}>
          <Icon name="trash" size={14} />
          {t(ui.inspector_delete)}
        </button>
      )}
    </aside>
  );
}

function clamp(v: number, min: number, max: number) {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, Math.round(v)));
}
