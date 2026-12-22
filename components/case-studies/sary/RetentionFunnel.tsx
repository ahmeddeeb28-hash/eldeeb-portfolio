import { AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { SaryAddAllLoop, SaryPhone, type SaryState } from './SaryPhone';

/* ── The retention funnel, and the gate in it ─────────
   One week of a returning store, as a funnel. Each dot is a store.
   Dots flow from opening Sary to ordering again next week; where
   the funnel narrows they drop out, and the ones that make it to
   the end either loop back for next week or fade away.

   Before: a striped gate sits in the funnel at "Builds the basket":
   rebuilding the usual 18 items by hand, about 39 taps. Most dots hit
   it and fall. After: Buy Again opens the gate (the camera pushes in),
   the funnel widens, and the loop back to next week fills up.

   The funnel's shape is drawn to show where stores dropped, not to
   scale; every number on screen comes from the project (see
   SaryCaseStudy SIGNALS and RESULTS). It plays on its own as a short
   film, before then after, and stops being a film the moment someone
   picks a mode or a stage. Pauses off screen; reduced motion shows
   a still frame. */

const ACCENT = '#7DA2FF';
const RED = '#FF5F5F';
type Mode = 'before' | 'after';

/* relative width of the funnel at each stage: drawn, not measured */
const HEIGHTS: Record<Mode, number[]> = {
  before: [1, 0.86, 0.38, 0.3, 0.1],
  after: [1, 0.95, 0.86, 0.8, 0.64],
};
/* share of stores that reach the end and loop back to next week */
const LOOP: Record<Mode, number> = { before: 0.2, after: 0.85 };

/* geometry, as fractions of the stage */
const PADX = 0.08;
const STEP = (1 - 2 * PADX) / 4;
const CY = 0.6;
const MAXH = 0.25;
const xs = (i: number) => PADX + i * STEP;
const XG = xs(2) - STEP * 0.3; // the gate, just before "Builds the basket"
const OPEN = 0.44; // how much of the funnel the closed gate leaves open

type Stage = {
  name: string;
  before: string;
  after: string;
  pin: Record<Mode, string>;
  phone: Record<Mode, { state: SaryState; slide?: number; live?: boolean }>;
};

const STAGES: Stage[] = [
  {
    name: 'Opens Sary',
    before: 'Restock day. The owner already knows what the shelf needs.',
    after: 'Same day, same need. More often now, it starts from the reminder.',
    pin: { before: 'Same basket every week', after: 'Same basket every week' },
    phone: { before: { state: 'deals', slide: 0 }, after: { state: 'home' } },
  },
  {
    name: 'Looks for the usual',
    before: 'The home was built for discovery: one discount banner for every store. 60% of what café owners were shown didn’t apply to them.',
    after: 'A Welcome back card with last week’s basket, its total and what’s running low.',
    pin: { before: '60% irrelevant', after: 'Welcome back card' },
    phone: { before: { state: 'deals', slide: 1 }, after: { state: 'hub' } },
  },
  {
    name: 'Builds the basket',
    before: 'Every item found by search or by aisle, one at a time: about 39 taps for 18 items they already knew. This is the gate: the slowest step of the week, and the one the routine broke on.',
    after: 'The usual basket, built from the store’s last 6 orders. Add all puts all 18 items in the cart in about 3 taps.',
    pin: { before: '≈ 39 taps', after: '3 taps · Add all' },
    phone: { before: { state: 'supermarket' }, after: { state: 'hub', live: true } },
  },
  {
    name: 'Checks out',
    before: '85% left after Confirm Order, and the “You might also like” sidebar went unseen.',
    after: 'Review marks price changes and swaps an out of stock item in the list, so one missing product doesn’t stop the order. Order value went up 27%.',
    pin: { before: '85% left here', after: '+27% order value' },
    phone: { before: { state: 'offers' }, after: { state: 'review' } },
  },
  {
    name: 'Orders again',
    before: 'Nothing brought them back. Most buyers ordered once and didn’t return.',
    after: 'A weekly reminder on the store’s restock day, with the basket ready the night before. Repeat purchases went up 28%.',
    pin: { before: 'Most ordered once', after: '+28% repeat purchases' },
    phone: { before: { state: 'deals', slide: 2 }, after: { state: 'routine' } },
  },
];

/* small seeded random, so every run of the film looks the same */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Dot = {
  x: number; // px
  y: number;
  l: number; // lane, -1..1 across the funnel
  v: number; // px per second
  s: 0 | 1 | 2 | 3; // flowing, dropping, looping back, leaving
  next: number; // index of the next decision point
  vx: number;
  vy: number;
  life: number;
  t: number; // loop progress
  back: boolean; // came back from last week
  tone: Mode;
  hit: boolean; // dropped at the gate
  trail: [number, number][];
  p0: [number, number];
};

function half(x: number, hc: number[]) {
  if (x <= xs(0)) return hc[0];
  if (x >= xs(4)) return hc[4];
  const i = Math.min(3, Math.floor((x - PADX) / STEP));
  const t = (x - xs(i)) / STEP;
  const s = t * t * (3 - 2 * t);
  return hc[i] + (hc[i + 1] - hc[i]) * s;
}

const bez = (a: number, b: number, c: number, d: number, t: number) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};

export function RetentionFunnel() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const inView = useInView(box, { margin: '-10% 0px' });
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<Mode>('before');
  const [focus, setFocus] = useState(2);
  const [auto, setAuto] = useState(true);
  const [slate, setSlate] = useState<Mode | null>(null);
  const modeRef = useRef<Mode>('before');
  modeRef.current = mode;
  const runRef = useRef(false);
  runRef.current = inView && !reduced;

  /* the camera: a slow push toward the gate when it opens */
  const zoom = useMotionValue(1);
  const taps = useMotionValue(39);
  const tapText = useTransform(taps, (v) => String(Math.round(v)));

  const switchTo = useCallback(
    (m: Mode, fromFilm = false) => {
      if (!fromFilm) setAuto(false);
      if (m === modeRef.current) return;
      if (reduced) {
        setMode(m);
        taps.set(m === 'after' ? 3 : 39);
        return;
      }
      setSlate(m);
      const a = setTimeout(() => {
        setMode(m);
        setFocus(2);
        animate(taps, m === 'after' ? 3 : 39, { duration: 1.4, ease: [0.22, 1, 0.36, 1] });
        if (m === 'after') animate(zoom, [1, 1.1, 1.1, 1], { duration: 2.6, times: [0, 0.35, 0.6, 1], ease: 'easeInOut' });
      }, 650);
      const b = setTimeout(() => setSlate(null), 1500);
      return () => {
        clearTimeout(a);
        clearTimeout(b);
      };
    },
    [reduced, taps, zoom],
  );

  /* the film: before, then after, then again. Stops once someone takes over */
  useEffect(() => {
    if (!auto || !inView || reduced || slate) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (mode === 'after') timers.push(setTimeout(() => setFocus(4), 5200));
    timers.push(setTimeout(() => switchTo(mode === 'before' ? 'after' : 'before', true), mode === 'before' ? 8000 : 11000));
    return () => timers.forEach(clearTimeout);
  }, [auto, inView, reduced, slate, mode, switchTo]);

  /* the dots */
  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    let W = 0;
    let H = 0;
    const size = () => {
      const r = cv.getBoundingClientRect();
      const d = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * d);
      cv.height = Math.round(H * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);

    const rand = rng(7);
    const hc = [...HEIGHTS[modeRef.current]];
    let g = modeRef.current === 'after' ? 1 : 0;
    const dots: Dot[] = [];
    let acc = 0;
    let last = performance.now();
    let raf = 0;
    const points = () => [xs(1), XG, xs(3), xs(4)];

    const spawn = (back: boolean, l = rand() * 1.84 - 0.92, y?: number) => {
      if (dots.length > 320) return;
      dots.push({
        x: xs(0) * W - 30 - rand() * 10,
        y: y ?? CY * H,
        l,
        v: W / 6.2 + rand() * (W / 18),
        s: 0,
        next: 0,
        vx: 0,
        vy: 0,
        life: 1,
        t: 0,
        back,
        tone: modeRef.current,
        hit: false,
        trail: [],
        p0: [0, 0],
      });
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const m = modeRef.current;
      const running = runRef.current;
      const target = HEIGHTS[m];
      for (let i = 0; i < 5; i++) hc[i] += (target[i] - hc[i]) * Math.min(1, dt * 3);
      g += ((m === 'after' ? 1 : 0) - g) * Math.min(1, dt * 2.2);

      if (running) {
        acc += dt * 16;
        while (acc > 1) {
          acc -= 1;
          spawn(false);
        }
      }

      const cyp = CY * H;
      const mh = MAXH * H;
      const pts = points();

      for (let k = dots.length - 1; k >= 0; k--) {
        const d = dots[k];
        if (!running) break;
        if (d.s === 0) {
          d.x += d.v * dt;
          const fx = d.x / W;
          d.y = cyp + d.l * half(fx, hc) * mh;
          if (d.next < 4 && fx >= pts[d.next]) {
            const i = d.next;
            let keep: boolean;
            if (i === 1) keep = g < 0.5 ? Math.abs(d.l) < OPEN : rand() < hc[2] / hc[1];
            else keep = rand() < hc[i + 1 > 4 ? 4 : i + 1] / hc[i];
            if (i === 3) keep = true; // the last point decides the loop below
            if (!keep) {
              d.s = 1;
              d.hit = i === 1 && g < 0.5;
              d.vx = d.hit ? -40 - rand() * 50 : d.v * 0.25;
              d.vy = d.hit ? -60 - rand() * 60 : 10 + rand() * 30;
            }
            d.next++;
          }
          if (d.x > xs(4) * W + 8) {
            if (rand() < LOOP[m]) {
              d.s = 2;
              d.t = 0;
              d.p0 = [d.x, d.y];
            } else {
              d.s = 3;
            }
          }
        } else if (d.s === 1) {
          d.vy += 520 * dt;
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.life -= dt * 0.9;
        } else if (d.s === 2) {
          d.t += dt / 2.4;
          const e = d.t < 0.5 ? 2 * d.t * d.t : 1 - Math.pow(-2 * d.t + 2, 2) / 2;
          const ex = xs(0) * W - 6;
          const ey = cyp + d.l * hc[0] * mh;
          d.trail.push([d.x, d.y]);
          if (d.trail.length > 10) d.trail.shift();
          d.x = bez(d.p0[0], W * 0.995, W * 0.005, ex, e);
          d.y = bez(d.p0[1], H * 0.02, H * 0.02, ey, e);
          if (d.t >= 1) {
            dots.splice(k, 1);
            spawn(true, d.l, ey);
            const n = dots[dots.length - 1];
            if (n) n.x = ex;
            continue;
          }
        } else {
          d.x += d.v * dt;
          d.life -= dt * 1.4;
        }
        if (d.life <= 0 || d.y > H + 20) dots.splice(k, 1);
      }

      /* draw */
      ctx.clearRect(0, 0, W, H);

      // the stage in focus
      // (read from the DOM attribute so the effect doesn't restart on every focus change)
      const f = Number(cv.dataset.focus ?? 2);
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect((xs(f) - STEP / 2) * W, 0, STEP * W, H);

      // funnel
      const N = 60;
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const fx = xs(0) - 0.04 + ((xs(4) + 0.04 - (xs(0) - 0.04)) * i) / N;
        const y = cyp - half(fx, hc) * mh;
        if (i === 0) ctx.moveTo(fx * W, y);
        else ctx.lineTo(fx * W, y);
      }
      for (let i = N; i >= 0; i--) {
        const fx = xs(0) - 0.04 + ((xs(4) + 0.04 - (xs(0) - 0.04)) * i) / N;
        ctx.lineTo(fx * W, cyp + half(fx, hc) * mh);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // stage lines
      ctx.setLineDash([2, 5]);
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(xs(i) * W, cyp - hc[i] * mh - 6);
        ctx.lineTo(xs(i) * W, cyp + hc[i] * mh + 6);
        ctx.stroke();
      }

      // the way back to next week
      ctx.beginPath();
      ctx.moveTo(xs(4) * W + 8, cyp);
      ctx.bezierCurveTo(W * 0.995, H * 0.02, W * 0.005, H * 0.02, xs(0) * W - 6, cyp);
      ctx.strokeStyle = m === 'after' ? 'rgba(125,162,255,0.35)' : 'rgba(255,255,255,0.12)';
      ctx.setLineDash([3, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // dots
      for (const d of dots) {
        const a = Math.max(0, Math.min(1, d.life));
        if (d.s === 2 && d.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(d.trail[0][0], d.trail[0][1]);
          for (const [tx, ty] of d.trail) ctx.lineTo(tx, ty);
          ctx.lineTo(d.x, d.y);
          ctx.strokeStyle = d.tone === 'after' ? 'rgba(125,162,255,0.35)' : 'rgba(255,255,255,0.22)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.lineWidth = 1;
        }
        let c: string;
        if (d.s === 1) c = d.hit ? `rgba(255,95,95,${a})` : `rgba(255,255,255,${a * 0.35})`;
        else if (d.tone === 'after') c = `rgba(125,162,255,${a})`;
        else c = `rgba(255,255,255,${a * 0.8})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.back ? 2.8 : 2.1, 0, Math.PI * 2);
        ctx.fillStyle = c;
        ctx.fill();
        if (d.back && d.s === 0) {
          ctx.beginPath();
          ctx.arc(d.x, d.y, 5, 0, Math.PI * 2);
          ctx.strokeStyle = d.tone === 'after' ? 'rgba(125,162,255,0.5)' : 'rgba(255,255,255,0.3)';
          ctx.stroke();
        }
      }

      // the gate: two striped panels closing the funnel down to a gap
      const gh = half(XG, hc) * mh;
      const len = (gh - gh * OPEN) * (1 - g);
      if (len > 0.5) {
        const gx = XG * W - 5;
        const draw = (y0: number, h: number) => {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(gx, y0, 10, h, 3);
          ctx.clip();
          ctx.fillStyle = RED;
          ctx.fillRect(gx, y0, 10, h);
          ctx.strokeStyle = '#2A0B0B';
          ctx.lineWidth = 3;
          for (let yy = y0 - 12; yy < y0 + h + 12; yy += 9) {
            ctx.beginPath();
            ctx.moveTo(gx - 2, yy);
            ctx.lineTo(gx + 12, yy + 10);
            ctx.stroke();
          }
          ctx.restore();
        };
        draw(cyp - gh, len);
        draw(cyp + gh - len, len);
        ctx.lineWidth = 1;
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    if (canvas.current) canvas.current.dataset.focus = String(focus);
  }, [focus]);

  const s = STAGES[focus];
  const ph = s.phone[mode];
  const pinTop = (i: number) => `${(CY - HEIGHTS[mode][i] * MAXH) * 100 - 9}%`;

  return (
    <div ref={box} className="overflow-hidden rounded-[28px] border border-white/10 bg-[#08090C]">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4 md:px-7">
        <div>
          <p className="text-[15px] font-semibold text-white">A returning store’s week</p>
          <p className="text-[13px] text-white/45">Each dot is a store. The shape shows where they dropped, not to scale.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative inline-flex rounded-full bg-white/[0.06] p-1" role="group" aria-label="Before or after Buy Again">
            {(['before', 'after'] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => switchTo(m)}
                className="relative rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors"
                style={{ color: mode === m ? (m === 'after' ? '#0B1022' : '#160606') : 'rgba(255,255,255,0.6)' }}
              >
                {mode === m && (
                  <motion.span
                    layoutId="funnel-mode"
                    className="absolute inset-0 rounded-full"
                    style={{ background: m === 'after' ? ACCENT : RED }}
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  />
                )}
                <span className="relative">{m === 'before' ? 'Before' : 'With Buy Again'}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setAuto(true);
              setFocus(2);
              if (modeRef.current === 'after') switchTo('before', true);
            }}
            aria-label="Play the film again"
            title="Play the film again"
            className="grid h-9 w-9 place-items-center rounded-full bg-white/[0.06] text-white/70 transition-colors hover:bg-white/[0.12] hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* the funnel */}
      <div className="relative h-[300px] overflow-hidden sm:h-[380px]">
        {/* taps to restock the usual basket: 39 by hand, 3 with Add all */}
        <div className="pointer-events-none absolute left-4 top-4 z-[2] sm:left-6 sm:top-5">
          <p className="text-[11.5px] text-white/45">Taps to restock 18 items</p>
          <motion.p className="text-[30px] font-semibold leading-none tabular-nums tracking-[-0.03em] sm:text-[38px]" style={{ color: mode === 'after' ? ACCENT : RED }}>
            {tapText}
          </motion.p>
        </div>
        <motion.div className="absolute inset-0" style={{ scale: zoom, transformOrigin: `${XG * 100}% ${CY * 100}%` }}>
          <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />

          {/* the way back, in words */}
          <div className="pointer-events-none absolute right-4 top-5 flex max-w-[52%] justify-end sm:inset-x-0 sm:right-auto sm:top-[6%] sm:max-w-none sm:justify-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mode}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="rounded-full px-3 py-1 text-[12px] font-medium sm:text-[12.5px]"
                style={
                  mode === 'after'
                    ? { background: 'rgba(125,162,255,0.14)', color: ACCENT }
                    : { background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.55)' }
                }
              >
                <span className="sm:hidden">{mode === 'after' ? 'Next week: more come back' : 'Next week: few come back'}</span>
                <span className="hidden sm:inline">{mode === 'after' ? 'Next week: the reminder brings them back · +20% auto-reorder habit' : 'Next week: few came back'}</span>
              </motion.span>
            </AnimatePresence>
          </div>

          {/* what each stage says, pinned above it */}
          {STAGES.map((st, i) => (
            <button
              key={st.name}
              type="button"
              onClick={() => {
                setAuto(false);
                setFocus(i);
              }}
              className={`absolute -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-[top,background-color,color,opacity] duration-700 ${i === focus ? '' : 'hidden sm:block'}`}
              style={{
                left: `${xs(i) * 100}%`,
                top: pinTop(i),
                background: mode === 'after' ? (i === focus ? ACCENT : 'rgba(125,162,255,0.14)') : i === focus ? '#fff' : 'rgba(255,255,255,0.08)',
                color: mode === 'after' ? (i === focus ? '#0B1022' : ACCENT) : i === focus ? '#111' : i >= 1 ? '#FF9A9A' : 'rgba(255,255,255,0.7)',
                opacity: i === 0 && mode === 'after' ? 0.85 : 1,
              }}
            >
              {st.pin[mode]}
            </button>
          ))}

        </motion.div>

        {/* the cut between before and after: letterbox bars and a title card */}
        <AnimatePresence>
          {slate && (
            <motion.div className="pointer-events-none absolute inset-0 z-[5]" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              <motion.div className="absolute inset-x-0 top-0 bg-black" initial={{ height: 0 }} animate={{ height: '14%' }} transition={{ duration: 0.4 }} />
              <motion.div className="absolute inset-x-0 bottom-0 bg-black" initial={{ height: 0 }} animate={{ height: '14%' }} transition={{ duration: 0.4 }} />
              <motion.div
                className="absolute inset-0 grid place-items-center bg-black/70 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35 }}
              >
                <div>
                  <p className="text-[13px] font-medium" style={{ color: slate === 'after' ? ACCENT : RED }}>
                    {slate === 'after' ? 'With Buy Again' : 'Before'}
                  </p>
                  <p className="mt-1 text-[22px] font-semibold tracking-[-0.02em] text-white sm:text-[28px]">
                    {slate === 'after' ? 'The usual basket, first.' : 'Every week, from scratch.'}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* stage names */}
        <div className="relative h-12 border-t border-white/[0.06]">
          {STAGES.map((st, i) => (
            <button
              key={st.name}
              type="button"
              onClick={() => {
                setAuto(false);
                setFocus(i);
              }}
              aria-pressed={i === focus}
              className="absolute top-1/2 -translate-y-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full py-1 pl-1 pr-1 text-[12.5px] font-medium transition-colors sm:pr-3"
              style={{ left: `${xs(i) * 100}%`, background: i === focus ? 'rgba(255,255,255,0.12)' : 'transparent', color: i === focus ? '#fff' : 'rgba(255,255,255,0.5)' }}
            >
              <span
                className="grid h-[22px] w-[22px] place-items-center rounded-full text-[11px] font-semibold tabular-nums"
                style={{ background: i === focus ? '#fff' : 'rgba(255,255,255,0.08)', color: i === focus ? '#111' : 'rgba(255,255,255,0.7)' }}
              >
                {i + 1}
              </span>
              <span className="hidden whitespace-nowrap sm:inline">{st.name}</span>
            </button>
          ))}
        </div>

      {/* the stage in focus: what happened, and the screen */}
      <div className="grid items-center gap-8 border-t border-white/[0.06] px-5 py-7 md:grid-cols-[minmax(0,1fr)_220px] md:px-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={focus} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
            <p className="flex items-center gap-2 text-[13px] text-white/45">
              <span className="tabular-nums">0{focus + 1}</span>
              {focus === 2 && (
                <span className="rounded-full px-2 py-0.5 text-[11.5px] font-semibold" style={{ background: 'rgba(255,95,95,0.14)', color: '#FF9A9A' }}>
                  The gate
                </span>
              )}
            </p>
            <h4 className="mt-1 text-[22px] font-semibold tracking-[-0.02em] text-white">{s.name}</h4>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {(['before', 'after'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => switchTo(m)}
                  className="rounded-2xl border p-4 text-start transition-[opacity,border-color] duration-300"
                  style={{ borderColor: mode === m ? (m === 'after' ? 'rgba(125,162,255,0.45)' : 'rgba(255,95,95,0.45)') : 'rgba(255,255,255,0.08)', opacity: mode === m ? 1 : 0.5 }}
                >
                  <span className="text-[12.5px] font-semibold" style={{ color: m === 'after' ? ACCENT : '#FF9A9A' }}>
                    {m === 'before' ? 'Before' : 'With Buy Again'}
                  </span>
                  <span className="mt-1.5 block text-[15px] leading-relaxed text-white/80">{s[m]}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="mx-auto w-[200px] md:w-[220px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${focus}-${mode}`}
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {ph.live ? <SaryAddAllLoop width={200} playing={inView} /> : <SaryPhone state={ph.state} slide={ph.slide} width={200} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
