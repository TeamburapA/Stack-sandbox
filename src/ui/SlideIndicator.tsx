import { useLayoutEffect, useState, type RefObject } from 'react';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Last position per key, so an indicator that remounts (e.g. the rail on a page change) can slide from where it was. */
const lastBox = new Map<string, Box>();

const same = (a: Box | undefined, b: Box) => !!a && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;

interface Props {
  /** The positioned element that holds the items. */
  container: RefObject<HTMLElement | null>;
  /** Which child is active, e.g. '[aria-pressed="true"]'. */
  selector: string;
  /** Changes whenever the active item may have changed. */
  activeKey: string;
  /** Remember the position across remounts under this name. */
  memoryKey?: string;
  className: string;
}

/** A highlight that slides to the active item of a group (segmented control, nav rail). */
export function SlideIndicator({ container, selector, activeKey, memoryKey, className }: Props) {
  const [state, setState] = useState<{ box: Box; animate: boolean } | null>(null);

  useLayoutEffect(() => {
    const root = container.current;
    if (!root) return;
    let frame = 0;

    const measure = (animate: boolean) => {
      const el = root.querySelector<HTMLElement>(selector);
      if (!el) {
        setState(null);
        return;
      }
      const box = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
      if (memoryKey) lastBox.set(memoryKey, box);
      setState((cur) => (cur && same(cur.box, box) ? cur : { box, animate }));
    };

    const prev = memoryKey ? lastBox.get(memoryKey) : undefined;
    const el = root.querySelector<HTMLElement>(selector);
    if (!state && prev && el && !same(prev, { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight })) {
      // Fresh mount after a page change: start at the old spot, then slide on the next frame.
      setState({ box: prev, animate: false });
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => measure(true));
      });
    } else {
      measure(state !== null);
    }

    // Fonts loading or the window resizing can move items: follow without animating.
    // (The observer also fires once right away; skip that one so it doesn't cut the slide short.)
    let first = true;
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (first) first = false;
            else measure(false);
          })
        : null;
    ro?.observe(root);
    return () => {
      cancelAnimationFrame(frame);
      ro?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey, selector, memoryKey]);

  if (!state) return null;
  const { box, animate } = state;
  return (
    <span
      className={`slide-ind ${className}`}
      data-animate={animate}
      aria-hidden
      style={{ width: box.w, height: box.h, transform: `translate(${box.x}px, ${box.y}px)` }}
    />
  );
}
