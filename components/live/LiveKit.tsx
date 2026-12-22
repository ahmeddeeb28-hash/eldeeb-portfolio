import type React from 'react';
import { motion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';

/* Shared bits for the live shots: a 1200 x 900 stage scaled to fit
   its box, one big phone in the middle (content drawn at 440 x 956),
   a frame clock, and the demo finger. */

/* The stage behind a shot: the shot's colour with a faint dot grid, like
   a design canvas. A pattern, not a gradient: dots on a 18px grid. */
export function stageStyle(bg: string): React.CSSProperties {
  const n = parseInt(bg.replace('#', '').slice(0, 6), 16);
  const lum = ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
  const dot = lum < 110 ? 'rgba(255,255,255,0.16)' : 'rgba(13,12,34,0.09)';
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18'><circle cx='1.5' cy='1.5' r='1.1' fill='${dot}'/></svg>`;
  return { backgroundColor: bg, backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, backgroundSize: '18px 18px', backgroundPosition: '6px 6px' };
}

export const W = 1200;
export const H = 900;
export const SW = 440;
export const SH = 956;
export const PH = 846;
export const PW = Math.round((PH * SW) / SH);
export const PX = (W - PW) / 2;
export const PY = (H - PH) / 2;
export const PK = PW / SW;
export const FONT = 'Inter, system-ui, sans-serif';

export type LiveProps = { playing: boolean; still?: boolean; onFocus?: (key: string) => void };

/** tells the viewer which widget is on screen, once per change */
export function useFocus(key: string, onFocus?: (key: string) => void) {
  useEffect(() => {
    onFocus?.(key);
  }, [key, onFocus]);
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
/* exponential approach, frame rate independent */
export const approach = (cur: number, to: number, rate: number, dt: number) => cur + (to - cur) * (1 - Math.exp(-rate * dt));

export function Stage({ bg, children }: { bg: string; children: (k: number) => React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0);
  const [off, setOff] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    /* fit the height when the box is taller than 4:3 (phones), so the
       phone fills the card and the empty sides are cropped */
    const set = () => {
      const k = Math.max(el.clientWidth / W, el.clientHeight / H);
      setS(k);
      setOff((el.clientWidth - W * k) / 2);
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden" style={{ ...stageStyle(bg), fontFamily: FONT }}>
      {s > 0 && (
        <div className="absolute top-0" style={{ left: off, width: W, height: H, transform: `scale(${s})`, transformOrigin: '0 0' }}>
          <div
            className="absolute overflow-hidden bg-white"
            style={{
              left: PX,
              top: PY,
              width: PW,
              height: PH,
              borderRadius: '14% / 6.5%',
              boxShadow: '0 0 0 9px #0A0C0F, 0 0 0 10px #5E6167, 0 60px 100px -40px rgba(0,0,0,0.6)',
            }}
          >
            <div className="absolute left-0 top-0" style={{ width: SW, height: SH, transform: `scale(${PK})`, transformOrigin: '0 0' }}>
              {children(s * PK)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* touch screens: phones and tablets */
export const isTouch = () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

/* true while the page is scrolling, and a moment after. The live shots
   pause meanwhile, so a phone spends every frame on the scroll itself. */
let scrolling = false;
const subs = new Set<() => void>();
let idle = 0;
const onScroll = () => {
  window.clearTimeout(idle);
  idle = window.setTimeout(() => {
    scrolling = false;
    subs.forEach((f) => f());
  }, 180);
  if (!scrolling) {
    scrolling = true;
    subs.forEach((f) => f());
  }
};
export function usePageScrolling() {
  return useSyncExternalStore(
    (f) => {
      if (subs.size === 0) window.addEventListener('scroll', onScroll, { passive: true });
      subs.add(f);
      return () => {
        subs.delete(f);
        if (subs.size === 0) window.removeEventListener('scroll', onScroll);
      };
    },
    () => scrolling,
    () => false,
  );
}

/* a frame clock that only runs while playing. Each frame re-renders the
   whole scene, so touch screens draw it at 30 frames a second. */
export function useFrames(playing: boolean, step: (dt: number) => void) {
  const fn = useRef(step);
  fn.current = step;
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const gap = isTouch() ? 1000 / 30 - 2 : 0;
    const tick = (now: number) => {
      if (now - last < gap) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      fn.current(dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
}

/* the demo finger: a soft touch that glides to a point and presses */
export function Finger({ at, press }: { at: { x: number; y: number } | null; press: boolean }) {
  return (
    <motion.span
      className="pointer-events-none absolute z-[50] h-[52px] w-[52px] rounded-full"
      style={{ background: 'rgba(20,24,28,0.22)', boxShadow: '0 0 0 3px rgba(255,255,255,0.95), 0 6px 16px rgba(0,0,0,0.25)' }}
      initial={false}
      animate={
        at
          ? { opacity: 1, left: at.x - 26, top: at.y - 26, scale: press ? 0.78 : 1 }
          : { opacity: 0, scale: 1.2 }
      }
      transition={{ left: { type: 'spring', stiffness: 170, damping: 24 }, top: { type: 'spring', stiffness: 170, damping: 24 }, scale: { duration: 0.14 }, opacity: { duration: 0.25 } }}
    />
  );
}
