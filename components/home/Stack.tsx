import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react';

/* ── Stacked sections ────────────────────────────────
   The case cards already work this way: each one pins, and the next slides
   up over it while it sinks back a little. A StackLayer does the same for a
   whole section, so the page hands over from one to the next instead of
   just running past.

   A layer pins when its last line reaches the bottom of the screen, so a
   section taller than the screen is always read in full first. `hold` keeps
   it still a moment longer on desktop. Layers sit side by side in one
   parent, which must end after the section that covers the last of them.

   Each layer leaves a marker where it naturally starts, because a pinned
   section no longer says where it is on the page (see sectionTop in
   lib/scrollToSection). With reduced motion nothing pins or sinks. */

interface StackLayerProps {
  children: ReactNode;
  /** order in the stack; higher slides over lower */
  order: number;
  /** pins and lets the next section slide over it */
  pin?: boolean;
  /** slides over the section before it, with a rounded top edge */
  cover?: boolean;
  /** extra still time on desktop before the next section arrives, in screens */
  hold?: number;
}

export function StackLayer({ children, order, pin, cover, hold = 0 }: StackLayerProps) {
  const reduced = useReducedMotion();
  const pins = pin && !reduced;
  const mark = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const el = layer.current;
    if (!el || !pins) return;
    const measure = () => setHeight(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [pins]);

  const { scrollY } = useScroll();
  /* 0 while the section is being read, 1 once the next one covers it */
  const covered = useTransform(scrollY, (y) => {
    if (!pins || !mark.current || !height) return 0;
    const vh = window.innerHeight;
    const wait = hold && window.innerWidth >= 1024 ? hold * vh : 0;
    const start = mark.current.getBoundingClientRect().top + y + Math.max(0, height - vh) + wait;
    return Math.max(0, Math.min(1, (y - start) / Math.min(vh, height)));
  });
  const scale = useTransform(covered, [0, 1], [1, 0.93]);
  const dim = useTransform(covered, [0, 1], [0, 0.6]);
  // fully covered: stop painting it, but keep its links reachable by keyboard
  useMotionValueEvent(covered, 'change', (c) => {
    if (layer.current) layer.current.style.opacity = c >= 1 ? '0' : '1';
  });

  /* tabbing back to a link in a covered section brings the section back */
  const onFocus = (e: FocusEvent) => {
    if (!pins || !mark.current || covered.get() < 0.15 || !(e.target as HTMLElement).matches(':focus-visible')) return;
    const top = mark.current.getBoundingClientRect().top + window.scrollY + Math.max(0, height - window.innerHeight);
    window.scrollTo({ top, behavior: 'instant' });
  };

  return (
    <>
      <div ref={mark} aria-hidden data-stack-mark />
      <div
        ref={layer}
        data-stack-layer
        onFocus={onFocus}
        className={`bg-black ${pins ? 'sticky' : 'relative'} ${cover && !reduced ? 'overflow-clip rounded-t-[30px] border-t border-white/[0.12] shadow-[0_-30px_60px_-30px_rgba(0,0,0,0.9)] md:rounded-t-[40px]' : ''}`}
        style={{ zIndex: order, top: pins ? `min(0px, calc(100svh - ${height}px))` : undefined }}
      >
        {pins ? (
          <motion.div className="relative" style={{ scale, transformOrigin: '50% 100%' }}>
            {children}
            <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-20 bg-black" style={{ opacity: dim }} />
          </motion.div>
        ) : (
          children
        )}
      </div>
      {pins && hold > 0 && <div aria-hidden className="hidden lg:block" style={{ height: `${hold * 100}svh` }} />}
    </>
  );
}
