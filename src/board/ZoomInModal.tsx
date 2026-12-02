import { useEffect, useState } from 'react';
import { useT } from '../i18n/LanguageContext';
import { ui } from '../i18n/ui';
import { MvcPlayer } from '../mvc/MvcPlayer';
import { createPlayer } from '../mvc/player';
import { level1 } from '../levels/data/level1';
import { useSimContext } from './SimContext';
import { Icon } from '../ui/Icon';

/** Looks inside one server: the MVC trip on a loop plus where its time goes right now. */
export function ZoomInModal({ nodeId, name, onClose }: { nodeId: string; name: string; onClose(): void }) {
  const t = useT();
  const { snapshot } = useSimContext();
  const [player, setPlayer] = useState(() => createPlayer(level1.scenario));
  const stats = snapshot.nodes[nodeId];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const own = stats?.avgOwnMs ?? 0;
  const wait = stats?.avgWaitMs ?? 0;
  const total = own + wait;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={t(ui.zoom_title, { name })} onClick={(e) => e.stopPropagation()}>
        <header className="modal-head">
          <h3>{t(ui.zoom_title, { name })}</h3>
          <button type="button" className="coach-icon-btn" onClick={onClose} aria-label={t(ui.zoom_close)}>
            <Icon name="x" size={16} />
          </button>
        </header>
        <p className="muted small">{t(ui.zoom_explain)}</p>
        <MvcPlayer scenario={level1.scenario} state={player} onChange={setPlayer} autoPlay loop compact />
        {total > 0 ? (
          <div className="time-split">
            <div className="time-split-bar">
              <div className="time-own" style={{ width: `${(own / total) * 100}%` }} />
              <div className="time-wait" style={{ width: `${(wait / total) * 100}%` }} />
            </div>
            <div className="time-split-legend">
              <span>
                <i className="time-own" /> {t(ui.zoom_own)}: {t(ui.metric_ms, { n: Math.round(own) })}
              </span>
              <span>
                <i className="time-wait" /> {t(ui.zoom_wait)}: {t(ui.metric_ms, { n: Math.round(wait) })}
              </span>
            </div>
          </div>
        ) : (
          <p className="muted">{t(ui.zoom_noData)}</p>
        )}
      </div>
    </div>
  );
}
