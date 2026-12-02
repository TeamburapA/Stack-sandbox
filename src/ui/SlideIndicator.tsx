import { useLayoutEffect, useRef, useState } from 'react';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Last position per key, so an indicator that remounts (e.g. the rail on a page change) can slide from where it was. */
const lastBox = new Map<string, Box>();

const same = (a: Box | undefined, b: Box) => !!a && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
const boxOf = (el: HTMLElement): Box => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });

interface Props {
  /** Which sibling is active, e.g. '[aria-pressed="true"]'. */
  selector: string;
  /** Changes whenever the active item may have changed. */
  activeKey: string;
  /** Remember the position across remounts under this name. */
  memoryKey?: string;
  className: string;
}

/**
 * A highlight that slides to the active item of a group (segmented control, nav rail).
 * Put it inside the group, which must be positioned (e.g. `position: relative`).
 */
export function SlideIndicator({ selector, activeKey, memoryKey, className }: Props) {
  // The group is found through our own element: a parent's ref is not attached yet
  // when our first layout effect runs, so it can't be passed in.
  const self = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<{ box: Box; animate: boolean } | null>(null);

  useLayoutEffect(() => {
    const root = self.current?.parentElement;
    if (!root) return;
    let frame = 0;

    const measure = (animate: boolean) => {
      const el = root.querySelector<HTMLElement>(selector);
      if (!el) {
        setState(null);
        return;
      }
      const box = boxOf(el);
      if (memoryKey) lastBox.set(memoryKey, box);
      setState((cur) => (cur && same(cur.box, box) ? cur : { box, animate }));
    };

    const prev = memoryKey ? lastBox.get(memoryKey) : undefined;
    const el = root.querySelector<HTMLElement>(selector);
    if (!state && prev && el && !same(prev, boxOf(el))) {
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

  const box = state?.box;
  return (
    <span
      ref={self}
      className={`slide-ind ${className}`}
      data-ready={!!state}
      data-animate={!!state?.animate}
      aria-hidden
      style={box ? { width: box.w, height: box.h, transform: `translate(${box.x}px, ${box.y}px)` } : { visibility: 'hidden' }}
    />
  );
}
