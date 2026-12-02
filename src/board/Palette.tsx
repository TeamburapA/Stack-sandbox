import { COST } from '../engine/defaults';
import type { NodeKind } from '../engine/types';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { Icon } from '../ui/Icon';
import { NODE_ICON } from './icons';

export const DRAG_MIME = 'application/x-sim-kind';

interface Props {
  kinds: NodeKind[];
  /** Remaining count per kind; undefined = unlimited. */
  remaining?: Partial<Record<NodeKind, number>>;
  showCost: boolean;
  onAdd(kind: NodeKind): void;
}

/** Parts the player can add, as pills in the map header: click to add, or drag onto the map. */
export function Palette({ kinds, remaining, showCost, onAdd }: Props) {
  const t = useT();
  if (kinds.length === 0) return <span className="faint small">{t(ui.palette_none)}</span>;
  return (
    <div className="palette" role="group" aria-label={t(ui.palette_title)} title={t(ui.palette_hint)}>
      {kinds.map((kind) => {
        const left = remaining?.[kind];
        const disabled = left !== undefined && left <= 0;
        const cost = kind === 'cache' ? COST.cache.medium : COST[kind];
        const meta = [left !== undefined ? t(ui.palette_left, { n: left }) : null, showCost && cost > 0 ? t(ui.palette_cost, { n: cost }) : null]
          .filter(Boolean)
          .join(' · ');
        return (
          <button
            key={kind}
            type="button"
            className="pill pill-soft palette-item"
            draggable={!disabled}
            disabled={disabled}
            onDragStart={(e) => {
              e.dataTransfer.setData(DRAG_MIME, kind);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onClick={() => onAdd(kind)}
          >
            <Icon name="plus" size={14} />
            <Icon name={NODE_ICON[kind]} size={14} />
            <span className="palette-name">{t(ui[`node_${kind}`])}</span>
            {meta && <span className="palette-meta">· {meta}</span>}
          </button>
        );
      })}
    </div>
  );
}
