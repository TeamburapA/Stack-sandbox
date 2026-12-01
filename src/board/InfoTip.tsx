import { useId, useState } from 'react';

/** A small ⓘ that reveals a plain-language explanation on hover, focus or tap. */
export function InfoTip({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span className="info-tip">
      <button
        type="button"
        className="info-tip-btn"
        aria-describedby={open ? id : undefined}
        aria-label="ⓘ"
        onClick={() => setOpen((o) => !o)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        ⓘ
      </button>
      {open && (
        <span role="tooltip" id={id} className="info-tip-text">
          {text}
        </span>
      )}
    </span>
  );
}
