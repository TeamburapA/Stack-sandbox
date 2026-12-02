import { SlideIndicator } from '../ui/SlideIndicator';
import { useLang, useT } from './LanguageContext';
import { LANGS } from './types';
import { ui } from './ui';

export function LanguageToggle() {
  const t = useT();
  const { lang, setLang } = useLang();
  return (
    <div className="seg" role="group" aria-label={t(ui.lang_label)}>
      <SlideIndicator selector='[aria-pressed="true"]' activeKey={lang} memoryKey="lang" className="seg-ind" />
      {LANGS.map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
