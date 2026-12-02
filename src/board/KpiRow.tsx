import type { SimSnapshot } from '../engine/types';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { Icon, type IconName } from '../ui/Icon';
import { InfoTip } from './InfoTip';

interface Kpi {
  label: keyof typeof ui;
  help: keyof typeof ui;
  icon: IconName;
  value: string;
  chip: string;
  tone?: 'ok' | 'warn' | 'bad';
  note: string;
}

/** The four headline numbers for the last simulated second. */
export function KpiRow({ snapshot }: { snapshot: SimSnapshot }) {
  const t = useT();
  const h = snapshot.history;
  const last = h.at(-1);
  const prev = h.at(-2);
  const fmt = (n: number) => Math.round(n).toLocaleString();
  const arrived = last?.arrived ?? 0;
  const succeeded = last?.succeeded ?? 0;
  const errPct = last ? last.errorRate * 100 : 0;
  const delta = last && prev ? last.arrived - prev.arrived : 0;
  const okShare = arrived > 0 ? Math.round((succeeded / arrived) * 100) : 0;
  const errTone = errPct > 5 ? 'bad' : errPct > 1 ? 'warn' : 'ok';

  const kpis: Kpi[] = [
    {
      label: 'metric_in',
      help: 'help_in',
      icon: 'users',
      value: t(ui.metric_perSec, { n: fmt(arrived) }),
      chip: Math.abs(delta) < 1 ? t(ui.kpi_steady) : `${delta > 0 ? '↑' : '↓'} ${fmt(Math.abs(delta))}`,
      note: t(ui.kpi_lastSecond),
    },
    {
      label: 'metric_ok',
      help: 'help_ok',
      icon: 'check',
      value: t(ui.metric_perSec, { n: fmt(succeeded) }),
      chip: `${okShare}%`,
      tone: arrived === 0 ? undefined : okShare >= 99 ? 'ok' : okShare >= 90 ? 'warn' : 'bad',
      note: t(ui.kpi_ofArriving),
    },
    {
      label: 'metric_err',
      help: 'help_err',
      icon: 'alert',
      value: `${errPct < 10 ? errPct.toFixed(1) : Math.round(errPct)}%`,
      chip: t(errTone === 'ok' ? ui.kpi_healthy : errTone === 'warn' ? ui.kpi_rising : ui.kpi_tooMany),
      tone: errTone,
      note: t(ui.kpi_ofFinished),
    },
    {
      label: 'metric_avg',
      help: 'help_avg',
      icon: 'timer',
      value: t(ui.metric_ms, { n: fmt(last?.avgLatencyMs ?? 0) }),
      chip: t(ui.kpi_p95, { n: fmt(last?.p95LatencyMs ?? 0) }),
      note: t(ui.kpi_slowest),
    },
  ];

  return (
    <div className="kpi-row">
      {kpis.map((k) => (
        <section key={k.label} className="card kpi" data-tone={k.tone} aria-label={t(ui[k.label])}>
          <div className="kpi-head">
            <span className="kpi-tile">
              <Icon name={k.icon} size={14} />
            </span>
            <span className="kpi-label">{t(ui[k.label])}</span>
            <InfoTip text={t(ui[k.help])} />
          </div>
          <span className="kpi-value">{k.value}</span>
          <div className="kpi-foot">
            <span className="chip" data-tone={k.tone}>
              {k.chip}
            </span>
            <span className="muted small">{k.note}</span>
          </div>
        </section>
      ))}
    </div>
  );
}
