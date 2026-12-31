import type React from 'react';
import { motion, type MotionValue } from 'motion/react';
import { Bezel, type IPhoneFinish } from '../IPhone';
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';

/* Shared bits for the live shots: a 1200 x 900 stage scaled to fit
   its box, one big phone in the middle (content drawn at 440 x 956),
   a frame clock, and the demo finger. */

/* The stage behind a shot: the shot's colour with a faint dot grid, like
   a design canvas. A pattern, not a gradient: dots on a 18px grid. */
/* inside the Shots stage the scenes drop their own backdrop, so the
   phone sits straight on the brand colour */
export const BareStage = createContext(false);

export function stageStyle(bg: string): React.CSSProperties {
  return { backgroundColor: bg };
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

/** `scrub`, 0 to 1, plays the scene from the outside (the scroll), in both
    directions, instead of the clock */
export type LiveProps = { playing: boolean; still?: boolean; onFocus?: (key: string) => void; scrub?: MotionValue<number> };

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

export function Stage({ bg, finish, children }: { bg: string; finish?: IPhoneFinish; children: (k: number) => React.ReactNode }) {
  const bare = useContext(BareStage);
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0);
  const [off, setOff] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    /* fit the height when the box is taller than 4:3 (phones), so the
       phone fills the card and the empty sides are cropped */
    const set = () => {
      if (!el.clientWidth) return; // hidden for now: keep the last size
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
    <div ref={ref} className={`absolute inset-0 ${bare ? '' : 'overflow-hidden'}`} style={{ ...stageStyle(bare ? 'transparent' : bg), fontFamily: FONT }}>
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
              /* on the bare stage the device is drawn around it */
              boxShadow: bare ? 'none' : '0 60px 100px -40px rgba(0,0,0,0.6)',
            }}
          >
            <div className="absolute left-0 top-0" style={{ width: SW, height: SH, transform: `scale(${PK})`, transformOrigin: '0 0' }}>
              {children(s * PK)}
            </div>
          </div>
          {!bare && (
            <div className="pointer-events-none absolute" style={{ left: PX, top: PY, width: PW, height: PH }}>
              <Bezel finish={finish} />
            </div>
          )}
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

/* plays a stepped scene from a 0 to 1 value. Forward it steps on from where
   it is; backward it starts over and runs up to that moment, so the same
   scroll position always shows the same screen. `seconds` maps the value to
   the scene's own time. */
const TICK = 1 / 60;
export function useScrub(scrub: MotionValue<number> | undefined, api: { reset: () => void; step: (dt: number) => void; seconds: (p: number) => number; rewound?: () => void; render: () => void }) {
  const ref = useRef(api);
  ref.current = api;
  useEffect(() => {
    if (!scrub) return;
    let at = -1;
    let raf = 0;
    let drawn = -99;
    const run = (now = 0) => {
      raf = 0;
      /* 60 a second is plenty for the app, even on a 120 Hz screen */
      if (now && now - drawn < 14) return ask();
      drawn = now;
      const a = ref.current;
      const to = Math.round(a.seconds(scrub.get()) / TICK);
      if (to === at) return;
      const back = at < 0 || to < at || to - at > 90;
      if (at < 0 || to < at) {
        a.reset();
        at = 0;
      }
      for (; at < to; at++) a.step(TICK);
      if (back) a.rewound?.();
      a.render();
    };
    function ask() {
      if (!raf) raf = requestAnimationFrame(run);
    }
    run();
    const off = scrub.on('change', ask);
    return () => {
      off();
      cancelAnimationFrame(raf);
    };
  }, [scrub]);
}
/** reads a value off a list of [position, value] points */
export const along = (pts: [number, number][], p: number) => {
  const k = pts.findIndex((q) => p <= q[0]);
  if (k < 0) return pts[pts.length - 1][1];
  if (k === 0) return pts[0][1];
  const [a, b] = [pts[k - 1], pts[k]];
  return a[1] + ((p - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
};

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
