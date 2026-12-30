import { useEffect, useRef } from 'react';
import { useMotionValueEvent, type MotionValue } from 'motion/react';
import { hash, threshold } from './pixels';

/* ── The portrait that changes as you scroll ─────────
   Two real photos of Ahmad, lined up on the eyes. At rest it is a plain
   <img>, sharp and quick to load. Only while one turns into the other does
   a canvas take over: the picture drops to coarse blocks, rows slip
   sideways, and blocks swap from the first photo to the second. */

const COLS = 44;
const ROWS = 39;
const SPARK = ['#F0563F', '#8FE4FF'];
export const LOOKS = [
  { src: '/images/hero/ahmad-plaid.webp', small: '/images/hero/ahmad-plaid-660.webp' },
  { src: '/images/hero/ahmad-jacket.webp', small: '/images/hero/ahmad-jacket-660.webp' },
];
const srcSet = (l: (typeof LOOKS)[number]) => `${l.small} 660w, ${l.src} 1100w`;
const SIZES = '(min-width: 1024px) 48vw, 100vw';

/** `swap` runs 0 → 1 from the first photo to the second, `leave` 0 → 1 to nothing. */
export function PixelPortrait({ swap, leave }: { swap: MotionValue<number>; leave: MotionValue<number> }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const a = useRef<HTMLImageElement>(null);
  const b = useRef<HTMLImageElement>(null);
  const tools = useRef<{ layer: HTMLCanvasElement; small: HTMLCanvasElement; mask: HTMLCanvasElement } | null>(null);

  const draw = () => {
    const cv = canvas.current;
    const A = a.current;
    const B = b.current;
    if (!cv || !A || !B) return;
    const s = swap.get();
    const l = leave.get();
    const k = l > 0 ? l : s;
    const moving = k > 0.001 && k < 0.999;
    const from = l > 0 ? B : A;
    const to = l > 0 ? null : B;
    A.style.visibility = !moving && l <= 0.001 && s <= 0.001 ? 'visible' : 'hidden';
    B.style.visibility = !moving && l <= 0.001 && s >= 0.999 ? 'visible' : 'hidden';
    cv.style.visibility = moving ? 'visible' : 'hidden';
    if (!moving) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(cv.clientWidth * dpr);
    const h = Math.round(cv.clientHeight * dpr);
    if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    if (!tools.current) {
      const mk = () => document.createElement('canvas');
      tools.current = { layer: mk(), small: mk(), mask: mk() };
      tools.current.mask.width = COLS;
      tools.current.mask.height = ROWS;
    }
    const { layer, small, mask } = tools.current;
    if (layer.width !== w || layer.height !== h) {
      layer.width = w;
      layer.height = h;
    }
    const ctx = cv.getContext('2d')!;
    const lx = layer.getContext('2d')!;
    const sx = small.getContext('2d')!;
    const mx = mask.getContext('2d')!;
    const force = Math.sin(Math.PI * k);
    ctx.clearRect(0, 0, w, h);

    [from, to].forEach((img, side) => {
      if (!img || !img.complete || !img.naturalWidth) return;
      lx.globalCompositeOperation = 'source-over';
      lx.clearRect(0, 0, w, h);
      // coarser towards the middle of the change
      const step = Math.round(force * 3);
      if (step > 0) {
        small.width = COLS * [8, 4, 2, 1.5][step];
        small.height = ROWS * [8, 4, 2, 1.5][step];
        sx.drawImage(img, 0, 0, small.width, small.height);
        lx.imageSmoothingEnabled = false;
        lx.drawImage(small, 0, 0, w, h);
      } else {
        lx.imageSmoothingEnabled = true;
        lx.drawImage(img, 0, 0, w, h);
      }
      const cells = mx.createImageData(COLS, ROWS);
      for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < COLS; c++) if (threshold(c, r) <= k === (side === 1)) cells.data[(r * COLS + c) * 4 + 3] = 255;
      mx.putImageData(cells, 0, 0);
      lx.globalCompositeOperation = 'destination-in';
      lx.imageSmoothingEnabled = false;
      lx.drawImage(mask, 0, 0, w, h);
      // rows slip sideways
      const beat = Math.floor(k * 14);
      for (let r = 0; r < ROWS; r++) {
        const y0 = Math.round((r * h) / ROWS);
        const y1 = Math.round(((r + 1) * h) / ROWS);
        const slip = hash(Math.floor(r / 3), beat);
        const dx = slip > 0.6 ? (slip - 0.8) * force * w * 0.22 : 0;
        ctx.drawImage(layer, 0, y0, w, y1 - y0, dx, y0, w, y1 - y0);
      }
    });
    // a few loose blocks at the edge of the change
    const cw = w / COLS;
    const ch = h / ROWS;
    for (let r = 4; r < ROWS; r++)
      for (let c = 8; c < COLS - 6; c++)
        if (Math.abs(threshold(c, r) - k) < 0.012) {
          ctx.fillStyle = SPARK[(c + r) % 2];
          ctx.fillRect(c * cw, r * ch, cw, ch * 0.5);
        }
  };

  useMotionValueEvent(swap, 'change', draw);
  useMotionValueEvent(leave, 'change', draw);
  useEffect(() => {
    // the second photo waits until the first screen is up
    const id = window.setTimeout(() => {
      if (!b.current) return;
      b.current.srcset = srcSet(LOOKS[1]);
      b.current.src = LOOKS[1].src;
    }, 600);
    b.current?.addEventListener('load', draw);
    draw();
    const ro = new ResizeObserver(draw);
    if (box.current) ro.observe(box.current);
    return () => {
      window.clearTimeout(id);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={box} className="relative h-full w-full">
      <img ref={a} src={LOOKS[0].src} srcSet={srcSet(LOOKS[0])} sizes={SIZES} width={1100} height={980} alt="Ahmad Eldeeb" draggable={false} className="absolute inset-0 h-full w-full select-none" />
      <img ref={b} sizes={SIZES} width={1100} height={980} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none" style={{ visibility: 'hidden' }} />
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" style={{ visibility: 'hidden' }} />
    </div>
  );
}
