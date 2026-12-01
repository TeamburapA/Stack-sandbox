import type { GraphWarning } from '../engine/graph';
import type { SimSnapshot } from '../engine/types';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { InfoTip } from './InfoTip';

interface Props {
  snapshot: SimSnapshot;
  warnings: GraphWarning[];
  cost?: number;
  budget?: number;
}

export function MetricsPanel({ snapshot, warnings, cost, budget }: Props) {
  const t = useT();
  const last = snapshot.history.at(-1);
  const fmt = (n: number) => Math.round(n).toLocaleString();
  const errPct = last ? last.errorRate * 100 : 0;

  const metrics: { label: keyof typeof ui; help: keyof typeof ui; value: string; tone?: string }[] = [
    { label: 'metric_in', help: 'help_in', value: t(ui.metric_perSec, { n: fmt(last?.arrived ?? 0) }) },
    { label: 'metric_ok', help: 'help_ok', value: t(ui.metric_perSec, { n: fmt(last?.succeeded ?? 0) }) },
    {
      label: 'metric_err',
      help: 'help_err',
      value: `${errPct < 10 ? errPct.toFixed(1) : Math.round(errPct)}%`,
      tone: errPct > 5 ? 'bad' : errPct > 1 ? 'warn' : 'good',
    },
    { label: 'metric_avg', help: 'help_avg', value: t(ui.metric_ms, { n: fmt(last?.avgLatencyMs ?? 0) }) },
    { label: 'metric_p95', help: 'help_p95', value: t(ui.metric_ms, { n: fmt(last?.p95LatencyMs ?? 0) }) },
  ];

  return (
    <section className="metrics">
      <div className="metrics-grid">
        {metrics.map((m) => (
          <div key={m.label} className="metric" data-tone={m.tone}>
            <span className="metric-label">
              {t(ui[m.label])} <InfoTip text={t(ui[m.help])} />
            </span>
            <span className="metric-value">{m.value}</span>
          </div>
        ))}
      </div>
      <Chart snapshot={snapshot} />
      <p className="muted small">{t(ui.legend_dots)}</p>
      {budget !== undefined && cost !== undefined && (
        <p className="cost" data-over={cost > budget}>
          💰 {t(ui.cost_label, { n: cost, max: budget })} {cost > budget && <strong>{t(ui.cost_over)}</strong>}
        </p>
      )}
      {warnings.length > 0 && (
        <ul className="warnings">
          {warnings.map((w, i) => (
            <li key={i}>⚠️ {t(ui[`warning_${w.code}`])}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

const W = 300;
const H = 90;

function Chart({ snapshot }: { snapshot: SimSnapshot }) {
  const t = useT();
  const h = snapshot.history;
  const max = Math.max(10, ...h.map((s) => Math.max(s.succeeded, s.rejected + s.timedOut)));
  const x = (i: number) => (i / 59) * W;
  const y = (v: number) => H - (v / max) * (H - 6) - 3;
  const line = (f: (s: (typeof h)[number]) => number) => h.map((s, i) => `${i === 0 ? 'M' : 'L'}${x(i + 60 - h.length).toFixed(1)},${y(f(s)).toFixed(1)}`).join(' ');

  return (
    <figure className="chart">
      <figcaption>
        {t(ui.chart_title)} · <span className="chart-ok">━ {t(ui.chart_ok)}</span> <span className="chart-err">━ {t(ui.chart_err)}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t(ui.chart_title)}>
        <line x1={0} y1={H - 3} x2={W} y2={H - 3} className="chart-axis" />
        {h.length > 0 && <path d={line((s) => s.succeeded)} className="chart-line-ok" />}
        {h.length > 0 && <path d={line((s) => s.rejected + s.timedOut)} className="chart-line-err" />}
      </svg>
    </figure>
  );
}
