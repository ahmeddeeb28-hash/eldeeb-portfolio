import { useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useState, type FocusEvent, type RefObject } from 'react';

/* ── Scenes on a scroll track ────────────────────────
   Shared by the opening messages, the brands and the talks. A tall track
   holds one pinned screen, and scrolling along the track plays through its
   scenes. Read from the track's own box, so it stays right even when the
   section around it is pinned and sinking back (see Stack). */

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);

/** 0 when the screen pins, 1 when it lets go. */
export function useTrack(ref: RefObject<HTMLElement | null>): MotionValue<number> {
  const { scrollY } = useScroll();
  return useTransform(scrollY, () => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return 0;
    return clamp01(-box.top / Math.max(1, box.height - window.innerHeight));
  });
}

/** 0 as the track's top edge comes into view, 1 when it reaches the top. */
export function useArrive(ref: RefObject<HTMLElement | null>): MotionValue<number> {
  const { scrollY } = useScroll();
  return useTransform(scrollY, () => {
    const box = ref.current?.getBoundingClientRect();
    return box ? clamp01(1 - box.top / window.innerHeight) : 0;
  });
}

/** How far scene i of n is in (0 → 1) and out (0 → 1). The first is there
    from the start and the last stays. */
export function useScene(p: MotionValue<number>, i: number, n: number) {
  const come = useTransform(p, (v) => (i === 0 ? 1 : ease((v * n - i + 0.05) / 0.32)));
  const go = useTransform(p, (v) => (i === n - 1 ? 0 : clamp01((v * n - i - 0.76) / 0.22)));
  const opacity = useTransform([come, go], ([c, g]: number[]) => Math.min(1, c * 1.4) * (1 - g));
  return { come, go, opacity };
}

/** The scene on screen, for anything that only needs to know which one. */
export function useActive(p: MotionValue<number>, n: number) {
  const [at, setAt] = useState(0);
  useMotionValueEvent(p, 'change', (v) => setAt(Math.min(n - 1, Math.floor(v * n + 0.02))));
  return at;
}

/** Tabbing to a link in a scene that isn't showing scrolls to that scene. */
export function focusScene(track: RefObject<HTMLElement | null>, i: number, n: number, at: number) {
  return (e: FocusEvent) => {
    const el = track.current;
    if (!el || i === at || !(e.target as HTMLElement).matches(':focus-visible')) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.5) / n) * (el.offsetHeight - window.innerHeight), behavior: 'instant' });
  };
}

/** True when scenes should sit still in a normal page: less motion asked
    for, or a screen too short to pin (a phone on its side). */
export function useStill() {
  const reduced = useReducedMotion();
  const q = '(max-height: 539px)';
  const [short, setShort] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setShort(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return Boolean(reduced) || short;
}
