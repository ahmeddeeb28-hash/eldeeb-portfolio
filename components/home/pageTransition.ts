import { flushSync } from 'react-dom';

/* ── Opening and closing a page ──────────────────────
   Same move as the stacked sections: a case study or page slides up over
   the home page, which sinks back; closing it slides it down again. Uses
   the browser's view transitions (the styles are in globals.css). Where
   those are missing, or motion is reduced, the old cross-fade stays. */

type Dir = 'forward' | 'back';

export const canSlide = () =>
  typeof document !== 'undefined' && 'startViewTransition' in document && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function changePage(dir: Dir, change: () => void) {
  if (!canSlide() || document.hidden) return change();
  const root = document.documentElement;
  root.dataset.nav = dir;
  const t = document.startViewTransition(() => flushSync(change));
  t.ready.catch(() => {});
  t.finished.finally(() => {
    if (root.dataset.nav === dir) delete root.dataset.nav;
  });
}

/** Waits for a page's code so it slides in complete, but never for long. */
export function whenLoaded(load: Promise<unknown> | undefined, ms = 500) {
  return Promise.race([Promise.resolve(load).catch(() => {}), new Promise((r) => window.setTimeout(r, ms))]);
}
