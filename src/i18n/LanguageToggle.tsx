import { useRef } from 'react';
import { SlideIndicator } from '../ui/SlideIndicator';
import { useLang, useT } from './LanguageContext';
import { LANGS } from './types';
import { ui } from './ui';

export function LanguageToggle() {
  const t = useT();
  const { lang, setLang } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="seg" role="group" aria-label={t(ui.lang_label)} ref={ref}>
      <SlideIndicator container={ref} selector='[aria-pressed="true"]' activeKey={lang} memoryKey="lang" className="seg-ind" />
      {LANGS.map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
