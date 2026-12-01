import { COST } from '../engine/defaults';
import type { NodeKind } from '../engine/types';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { ICON } from './icons';

export const DRAG_MIME = 'application/x-sim-kind';

interface Props {
  kinds: NodeKind[];
  /** Remaining count per kind; undefined = unlimited. */
  remaining?: Partial<Record<NodeKind, number>>;
  showCost: boolean;
  onAdd(kind: NodeKind): void;
}

export function Palette({ kinds, remaining, showCost, onAdd }: Props) {
  const t = useT();
  return (
    <aside className="palette">
      <h3>{t(ui.palette_title)}</h3>
      <p className="muted small">{kinds.length ? t(ui.palette_hint) : t(ui.palette_none)}</p>
      {kinds.map((kind) => {
        const left = remaining?.[kind];
        const disabled = left !== undefined && left <= 0;
        const cost = kind === 'cache' ? COST.cache.medium : COST[kind];
        return (
          <button
            key={kind}
            type="button"
            className="palette-item"
            draggable={!disabled}
            disabled={disabled}
            onDragStart={(e) => {
              e.dataTransfer.setData(DRAG_MIME, kind);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onClick={() => onAdd(kind)}
          >
            <span aria-hidden>{ICON[kind]}</span>
            <span className="palette-name">{t(ui[`node_${kind}`])}</span>
            <span className="palette-meta">
              {left !== undefined && t(ui.palette_left, { n: left })}
              {showCost && cost > 0 && ` · ${t(ui.palette_cost, { n: cost })}`}
            </span>
          </button>
        );
      })}
    </aside>
  );
}
