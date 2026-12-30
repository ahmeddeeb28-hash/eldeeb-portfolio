import { threshold } from './pixels';

/* ── The page change ─────────────────────────────────
   Opening a case study or a page breaks the screen into blocks, swaps the
   view behind them, then clears. Under a third of a second to cover, so it
   never feels like waiting. With reduced motion the view just changes. */

const COVER = 260;
const CLEAR = 460;
const CELL = 56;
let layer: HTMLCanvasElement | null = null;
let raf = 0;
let pending: (() => void) | null = null;

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function paint(k: number) {
  if (!layer) return;
  const ctx = layer.getContext('2d')!;
  const { width: w, height: h } = layer;
  const ch = CELL * 0.6;
  ctx.clearRect(0, 0, w, h);
  for (let r = 0; r * ch < h; r++)
    for (let c = 0; c * CELL < w; c++) {
      const t = threshold(c, r);
      if (t > k) continue;
      // the newest blocks carry the colour of the sky, then settle to black
      ctx.fillStyle = k < 1 && k - t < 0.05 ? '#206399' : '#000';
      ctx.fillRect(c * CELL, r * ch, CELL, ch + 1);
    }
}

function end() {
  cancelAnimationFrame(raf);
  layer?.remove();
  layer = null;
}

function mount() {
  end();
  layer = document.createElement('canvas');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;height:100lvh;z-index:200;pointer-events:none';
  layer.width = window.innerWidth;
  layer.height = window.innerHeight;
  document.body.appendChild(layer);
}

function tween(ms: number, step: (t: number) => void, done: () => void) {
  const t0 = performance.now();
  const tick = () => {
    const t = Math.min(1, (performance.now() - t0) / ms);
    step(t);
    if (t < 1) raf = requestAnimationFrame(tick);
    else done();
  };
  tick();
}

/** Clears the blocks away from whatever is on screen now. */
export function revealPage() {
  if (reduced() || pending || document.hidden) return;
  if (!layer) mount();
  cancelAnimationFrame(raf);
  tween(CLEAR, (t) => paint(1 - t * t), end);
}

/** Covers the screen, runs `change`, then clears. */
export function changePage(change: () => void) {
  if (reduced() || document.hidden) return change();
  // a second click while covering: finish the first change now
  if (pending) {
    const first = pending;
    pending = null;
    first();
    end();
    return change();
  }
  mount();
  pending = change;
  tween(COVER, (t) => paint(t), () => {
    const run = pending;
    pending = null;
    run?.();
    // two frames for the new view to paint under the cover
    raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(revealPage);
    });
  });
}
