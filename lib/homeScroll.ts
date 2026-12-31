import type Lenis from 'lenis';

/* ── Home page scrolling ─────────────────────────────
   The same eased wheel scrolling the case studies use (CaseShell), so
   the home page and the pages it opens feel alike. The page still scrolls
   natively underneath: the scrollbar, keyboard, find-in-page and touch
   all behave as usual. Off for people who ask for less motion. Loaded
   after the first screen, since nothing on it needs it. */
let lenis: Lenis | null = null;

export function startHomeScroll(): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  let instance: Lenis | null = null;
  let stopped = false;
  void import('lenis').then(({ default: Lenis }) => {
    if (stopped) return;
    instance = lenis = new Lenis({
      lerp: 0.11,
      wheelMultiplier: 0.9,
      smoothWheel: true,
      syncTouch: false,
      allowNestedScroll: true,
      autoRaf: true,
      // while a menu or dialog holds the page still, leave the wheel to it
      prevent: () => document.documentElement.style.overflow === 'hidden' || document.body.style.overflow === 'hidden',
    });
  });
  return () => {
    stopped = true;
    instance?.destroy();
    if (instance && lenis === instance) lenis = null;
  };
}

/** Moves the home page to a point, eased unless motion is reduced. */
export function scrollPageTo(top: number) {
  if (lenis) {
    lenis.scrollTo(top, { duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
}
