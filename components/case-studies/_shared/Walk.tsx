import { useMotionValueEvent, useReducedMotion } from 'motion/react';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { panel, useNarrow, usePinned } from './ScrollStory';

/* ── Walk ────────────────────────────────────────────
   Holds one picture still and lets the scroll walk through its parts:
   children gets the part to light. Phones, short screens and reduced
   motion get `rest`, the same picture left to read or tap. */
export function Walk({ n, rest, children }: { n: number; rest: ReactNode; children: (k: number) => ReactNode }) {
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  return reduce || narrow ? <>{rest}</> : <Pinned n={n}>{children}</Pinned>;
}

function Pinned({ n, children }: { n: number; children: (k: number) => ReactNode }) {
  const { wrap, pos } = usePinned(n);
  const [k, setK] = useState(0);
  useMotionValueEvent(pos, 'change', (v) => setK(Math.floor(v)));
  // the whole picture always shows: it scales down on a short screen
  const room = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const r = room.current;
    const b = box.current;
    if (!r || !b) return;
    // fitted to the tallest part seen, so the picture never resizes mid-walk
    let tall = 0;
    let wide = 0;
    const read = () => {
      if (r.clientWidth !== wide) {
        wide = r.clientWidth;
        tall = 0;
      }
      tall = Math.max(tall, b.offsetHeight);
      setScale(Math.min(1, r.clientHeight / tall));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(r);
    ro.observe(b);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={wrap} className="relative" style={{ height: `${n * 80}svh` }}>
      <div ref={room} className="sticky" style={panel}>
        <div ref={box} className="origin-top" style={{ transform: scale < 1 ? `scale(${scale})` : undefined }}>
          {children(k)}
        </div>
      </div>
    </div>
  );
}
