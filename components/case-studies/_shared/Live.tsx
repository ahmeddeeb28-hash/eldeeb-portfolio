import { Pause, Play } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

/* ── Live boards ─────────────────────────────────────
   What the Problem boards share: when to play, when to hold still, and
   how to fit. A board plays only while its step is on show, and starts
   from its first frame each time. Paused, or with reduced motion, it
   shows its settled state: everything the step has to say, at once. */

type LiveState = { on: boolean; paused: boolean; stacked: boolean };
export const LiveContext = createContext<LiveState>({ on: true, paused: false, stacked: false });
export const useLive = () => useContext(LiveContext);

/* true when nothing on the board should move */
export function useStill() {
  const reduce = useReducedMotion();
  const { paused } = useLive();
  return Boolean(reduce) || paused;
}

/* counts 0 to n - 1 and round again; `settled` is the frame to rest on */
export function useTick(n: number, ms: number, settled = n - 1) {
  const still = useStill();
  const { on } = useLive();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (still || !on) return;
    setI(0);
    const t = setInterval(() => setI((x) => (x + 1) % n), ms);
    return () => clearInterval(t);
  }, [n, ms, still, on]);
  return still ? settled : i;
}

/* the surface a board sits on. In a pinned panel its content scales
   down to fit a short screen instead of being cut off; stacked, it
   takes the height it needs. */
export function Board({ children, fit = true, style }: { children: ReactNode; fit?: boolean; style: CSSProperties }) {
  const { stacked } = useLive();
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const scaled = fit && !stacked;
  useLayoutEffect(() => {
    const b = box.current;
    const c = inner.current;
    if (!scaled || !b || !c) {
      setScale(1);
      return;
    }
    const read = () => {
      const s = getComputedStyle(b);
      const room = b.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom);
      const across = b.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      const wide = (c.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
      setScale(c.offsetHeight > 0 && room > 0 ? Math.min(1, room / c.offsetHeight, wide > 0 ? across / wide : 1) : 1);
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(b);
    ro.observe(c);
    return () => ro.disconnect();
  }, [scaled]);
  if (!fit) {
    return (
      <div className="grid h-full w-full place-items-center p-5 md:p-8" style={style}>
        {children}
      </div>
    );
  }
  return (
    <div ref={box} className="flex h-full w-full items-center justify-center overflow-hidden p-5 md:p-8" style={style}>
      <div ref={inner} className="grid w-full shrink-0 grid-cols-[100%] justify-items-center" style={scale < 1 ? { transform: `scale(${scale})` } : undefined}>
        {children}
      </div>
    </div>
  );
}

/* stops and starts the boards of one chapter */
export function MotionToggle({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  const Icon = paused ? Play : Pause;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={paused ? 'Play the animations' : 'Pause the animations'}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/20 text-white/75 transition-colors hover:border-white/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      <Icon className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} aria-hidden />
    </button>
  );
}
