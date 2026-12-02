import type { GraphWarning } from '../engine/graph';
import type { SimSnapshot } from '../engine/types';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { Icon } from '../ui/Icon';

interface Props {
  snapshot: SimSnapshot;
  warnings: GraphWarning[];
  cost?: number;
  budget?: number;
}

export function MetricsPanel({ snapshot, warnings, cost, budget }: Props) {
  const t = useT();
  return (
    <section className="metrics">
      <Chart snapshot={snapshot} />
      {budget !== undefined && cost !== undefined && (
        <p className="cost" data-over={cost > budget}>
          <Icon name="coins" size={15} />
          <span>
            {t(ui.cost_label, { n: cost, max: budget })} {cost > budget && <strong>{t(ui.cost_over)}</strong>}
          </span>
        </p>
      )}
      {warnings.length > 0 && (
        <ul className="warnings">
          {warnings.map((w, i) => (
            <li key={i} className="callout">
              <Icon name="alert" size={15} />
              <span>{t(ui[`warning_${w.code}`])}</span>
            </li>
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
        <span className="chart-title">{t(ui.chart_title)}</span>
        <span className="chart-key">
          <span className="chart-ok">━ {t(ui.chart_ok)}</span> <span className="chart-err">┅ {t(ui.chart_err)}</span>
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t(ui.chart_title)}>
        <line x1={0} y1={H - 3} x2={W} y2={H - 3} className="chart-axis" />
        {h.length > 0 && <path d={line((s) => s.succeeded)} className="chart-line-ok" />}
        {h.length > 0 && <path d={line((s) => s.rejected + s.timedOut)} className="chart-line-err" />}
      </svg>
    </figure>
  );
}
