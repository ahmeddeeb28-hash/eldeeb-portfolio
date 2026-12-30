import { useEffect, useRef } from 'react';
import { useMotionValueEvent, type MotionValue } from 'motion/react';
import { clamp01 } from './pixels';

/* Words that light up one after another as `progress` runs 0 → 1. The
   text is ordinary text throughout, so it reads and selects as usual. */
export function LitWords({ text, progress, from = 0, to = 1, rest = 0.22 }: { text: string; progress: MotionValue<number>; from?: number; to?: number; rest?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const words = text.split(' ');
  const paint = () => {
    const nodes = ref.current?.children;
    if (!nodes) return;
    const at = clamp01((progress.get() - from) / (to - from)) * (nodes.length + 3);
    for (let i = 0; i < nodes.length; i++) (nodes[i] as HTMLElement).style.opacity = String(rest + (1 - rest) * clamp01((at - i) / 3));
  };
  useMotionValueEvent(progress, 'change', paint);
  useEffect(paint);
  return (
    <span ref={ref}>
      {words.map((w, i) => (
        // a hyphenated word stays on one line
        <span key={i} className={w.includes('-') ? 'whitespace-nowrap' : undefined}>
          {w}
          {i < words.length - 1 && <span className="whitespace-normal"> </span>}
        </span>
      ))}
    </span>
  );
}
