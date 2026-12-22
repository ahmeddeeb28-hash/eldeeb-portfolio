import { AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { SaryAddAllLoop, SaryPhone, type SaryState } from './SaryPhone';

/* ── The retention funnel, and the gate in it ─────────
   One week of a returning store, in five steps, drawn as a calm funnel:
   one bar per step, soft ribbons between them, and one line underneath
   for the way back to next week.

   Before: the bars fall away at "Builds the basket", the gate, where
   rebuilding the usual 18 items took about 39 taps. With Buy Again the
   gate opens: the bars grow back, the tap count rolls to 3 and the line
   back to next week thickens. One change at a time, nothing thrown.

   The bar heights show where stores dropped, not measured shares; every
   number on screen comes from the project (see SaryCaseStudy SIGNALS
   and RESULTS). It switches to Buy Again once on its own when it comes
   into view; after that it only moves when someone picks a mode or a
   step. */

const ACCENT = '#7DA2FF';
const RED = '#FF5F5F';
type Mode = 'before' | 'after';

/* relative width of the funnel at each stage: drawn, not measured */
const HEIGHTS: Record<Mode, number[]> = {
  before: [1, 0.86, 0.38, 0.3, 0.1],
  after: [1, 0.95, 0.86, 0.8, 0.64],
};

/* the drawing: a 1000 x 240 box, five columns */
const VW = 1000;
const VH = 240;
const CX = (i: number) => 100 + i * 200;
const BW = 104; // bar width
const MAXH = 200;
const GATE = 2;
const SPRING = { type: 'spring', stiffness: 90, damping: 20 } as const;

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

function tone(mode: Mode, i: number) {
  if (mode === 'after') return { fill: 'rgba(125,162,255,0.85)', ribbon: 'rgba(125,162,255,0.16)' };
  if (i === GATE) return { fill: 'rgba(255,95,95,0.85)', ribbon: 'rgba(255,255,255,0.05)' };
  if (i > GATE) return { fill: 'rgba(255,255,255,0.22)', ribbon: 'rgba(255,255,255,0.05)' };
  return { fill: 'rgba(255,255,255,0.6)', ribbon: 'rgba(255,255,255,0.07)' };
}

export function RetentionFunnel() {
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { margin: '-25% 0px' });
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<Mode>('before');
  const [focus, setFocus] = useState(GATE);
  const [auto, setAuto] = useState(true);
  const [run, setRun] = useState(0);

  const taps = useMotionValue(39);
  const tapText = useTransform(taps, (v) => String(Math.round(v)));

  const switchTo = useCallback(
    (m: Mode) => {
      setMode(m);
      if (reduced) taps.set(m === 'after' ? 3 : 39);
      else animate(taps, m === 'after' ? 3 : 39, { duration: 1.2, ease: [0.22, 1, 0.36, 1] });
    },
    [reduced, taps],
  );

  /* once in view: hold on Before, then open the gate. Only once per run */
  useEffect(() => {
    if (!auto || !inView || reduced) return;
    const t = setTimeout(() => {
      switchTo('after');
      setAuto(false);
    }, 3200);
    return () => clearTimeout(t);
  }, [auto, inView, reduced, switchTo, run]);

  const pick = (m: Mode) => {
    setAuto(false);
    switchTo(m);
  };
  const replay = () => {
    switchTo('before');
    setFocus(GATE);
    setAuto(true);
    setRun((r) => r + 1);
  };

  const hs = HEIGHTS[mode].map((h) => h * MAXH);
  const top = (i: number) => (VH - hs[i]) / 2;
  const s = STAGES[focus];
  const ph = s.phone[mode];
  const after = mode === 'after';

  return (
    <div ref={box} className="overflow-hidden rounded-[28px] border border-white/10 bg-[#08090C]">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4 md:px-7">
        <div>
          <p className="text-[15px] font-semibold text-white">A returning store’s week</p>
          <p className="text-[13px] text-white/45">Bar height shows where stores dropped off. Drawn, not to scale.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative inline-flex rounded-full bg-white/[0.06] p-1" role="group" aria-label="Before or with Buy Again">
            {(['before', 'after'] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => pick(m)}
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
            onClick={replay}
            aria-label="Play it again"
            title="Play it again"
            className="grid h-9 w-9 place-items-center rounded-full bg-white/[0.06] text-white/70 transition-colors hover:bg-white/[0.12] hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="px-3 pb-6 pt-7 sm:px-6">
        {/* the steps, as columns you can pick */}
        <div className="relative">
          <div className="pointer-events-none absolute inset-0 grid grid-cols-5">
            {STAGES.map((st, i) => (
              <div key={st.name} className="mx-1 rounded-2xl transition-colors duration-300" style={{ background: i === focus ? 'rgba(255,255,255,0.04)' : 'transparent' }} />
            ))}
          </div>

          {/* names */}
          <div className="relative grid grid-cols-5 text-center">
            {STAGES.map((st, i) => (
              <button key={st.name} type="button" onClick={() => setFocus(i)} aria-pressed={i === focus} className="px-1 pb-3 pt-3">
                <span className="block text-[12px] tabular-nums text-white/40">0{i + 1}</span>
                <span className={`mt-0.5 hidden text-[13.5px] font-medium sm:block ${i === focus ? 'text-white' : 'text-white/60'}`}>{st.name}</span>
              </button>
            ))}
          </div>

          {/* bars and the ribbons between them */}
          <svg viewBox={`0 0 ${VW} ${VH}`} className="relative block h-auto w-full" aria-hidden>
            {STAGES.slice(0, -1).map((_, i) => {
              const x0 = CX(i) + BW / 2;
              const x1 = CX(i + 1) - BW / 2;
              return (
                <motion.path
                  key={'r' + i}
                  initial={false}
                  animate={{ d: `M${x0},${top(i)} L${x1},${top(i + 1)} L${x1},${VH - top(i + 1)} L${x0},${VH - top(i)} Z`, fill: tone(mode, i + 1).ribbon }}
                  transition={SPRING}
                />
              );
            })}
            {STAGES.map((_, i) => (
              <motion.rect
                key={'b' + i}
                x={CX(i) - BW / 2}
                width={BW}
                rx={10}
                initial={false}
                animate={{ y: top(i), height: hs[i], fill: tone(mode, i).fill }}
                transition={{ ...SPRING, delay: reduced ? 0 : i * 0.06 }}
                onClick={() => setFocus(i)}
                style={{ cursor: 'pointer' }}
              />
            ))}
          </svg>

          {/* what each step says */}
          <div className="relative grid grid-cols-5 text-center">
            {STAGES.map((st, i) => (
              <button key={st.name} type="button" onClick={() => setFocus(i)} className="px-1 pb-3 pt-4">
                {i === GATE ? (
                  <span className="block">
                    <motion.span className="text-[24px] font-semibold tabular-nums leading-none tracking-[-0.02em] sm:text-[30px]" style={{ color: after ? ACCENT : RED }}>
                      {tapText}
                    </motion.span>
                    <span className="ms-1 text-[12px] text-white/50">taps</span>
                    <span className="mt-1 hidden text-[12px] text-white/50 sm:block">{after ? 'Add all · the gate opens' : 'The gate'}</span>
                  </span>
                ) : (
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={mode}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.25 }}
                      className={`text-[12.5px] leading-snug sm:text-[13.5px] ${i === focus ? '' : 'hidden sm:block'}`}
                      style={{ color: after ? ACCENT : i > GATE ? '#FF9A9A' : 'rgba(255,255,255,0.65)' }}
                    >
                      {st.pin[mode]}
                    </motion.span>
                  </AnimatePresence>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* the way back to next week: one line, thin before, full after */}
        <div className="relative mx-[10%] mt-2">
          <svg viewBox="0 0 800 46" className="block h-auto w-full overflow-visible" aria-hidden>
            <motion.path
              d="M800,2 C800,36 790,40 760,40 L40,40 C10,40 0,36 0,8"
              fill="none"
              strokeLinecap="round"
              initial={false}
              animate={{ stroke: after ? ACCENT : 'rgba(255,255,255,0.25)', strokeWidth: after ? 3 : 1.5 }}
              strokeDasharray={after ? undefined : '4 7'}
              transition={{ duration: 0.6 }}
            />
            <motion.path d="M-7,14 L0,2 L7,14" fill="none" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ stroke: after ? ACCENT : 'rgba(255,255,255,0.25)', strokeWidth: after ? 3 : 1.5 }} transition={{ duration: 0.6 }} />
          </svg>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={mode}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="mt-2 text-center text-[12.5px] sm:text-[13px]"
              style={{ color: after ? ACCENT : 'rgba(255,255,255,0.5)' }}
            >
              {after ? 'Next week: the reminder brings them back · +20% auto-reorder habit' : 'Next week: few come back'}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* the step in focus: what happened, and the screen */}
      <div className="grid items-center gap-8 border-t border-white/[0.06] px-5 py-7 md:grid-cols-[minmax(0,1fr)_220px] md:px-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={focus} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
            <p className="flex items-center gap-2 text-[13px] text-white/45">
              <span className="tabular-nums">0{focus + 1}</span>
              {focus === GATE && (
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
                  onClick={() => pick(m)}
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
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {ph.live ? <SaryAddAllLoop width={200} playing={inView} /> : <SaryPhone state={ph.state} slide={ph.slide} width={200} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
