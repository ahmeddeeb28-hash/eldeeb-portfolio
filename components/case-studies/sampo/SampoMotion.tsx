import { motion, transform, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { createElement, useContext, useEffect, useRef, useState } from 'react';
import { CaseScrollRoot } from '../_shared/CaseShell';

/* Motion pieces for the Sampo page: headlines that come into focus
   word by word, an earlier idea struck through above the call that
   replaced it, and the scroll scene where the problems pull together
   into the one promise the work had to keep. */

const EASE = [0.22, 1, 0.36, 1] as const;

/* Opacity tied straight to a scroll value gets handed to the browser's
   scroll timeline, which doesn't follow this page's own scroller, so
   it stays at its first frame. Mapping it by hand keeps it in step. */
function useMapped(p: MotionValue<number>, input: number[], output: number[]) {
  const map = transform(input, output);
  const v = useMotionValue(map(p.get()));
  useMotionValueEvent(p, 'change', (x) => v.set(map(x)));
  return v;
}

/* a headline that sharpens into place, one word after another */
export function FocusWords({ text, as = 'h2', className }: { text: string; as?: 'h2' | 'h3' | 'p'; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return createElement(as, { className }, text);
  const words = text.split(' ');
  return createElement(
    as,
    { className, 'aria-label': text },
    words.map((w, i) => (
      <span key={i} aria-hidden>
        <motion.span
          className="inline-block"
          initial={{ opacity: 0, filter: 'blur(10px)', y: '0.2em' }}
          whileInView={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          viewport={{ once: true, margin: '-12% 0px' }}
          transition={{ duration: 0.7, delay: i * 0.045, ease: EASE }}
        >
          {w}
        </motion.span>
        {i < words.length - 1 ? ' ' : ''}
      </span>
    )),
  );
}

/* the earlier version, crossed out as it comes into view */
export function Struck({ children }: { children: string }) {
  return (
    <span className="relative inline-block text-white/40">
      <span className="sr-only">Before: </span>
      {children}
      <motion.span
        aria-hidden
        className="absolute inset-x-0 top-[55%] block h-[1.5px] origin-left bg-current"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: '-12% 0px' }}
        transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
      />
    </span>
  );
}

/* ── the problems pull together into one promise ── */
type Chip = { t: string; x: number; y: number; r: number; depth: number; m: [number, number] };
const CHIPS: Chip[] = [
  { t: 'Opaque logic', x: -27, y: -24, r: -4, depth: 1.2, m: [-16, -30] },
  { t: 'A one-way door', x: 22, y: -30, r: 3, depth: 0.7, m: [14, -17] },
  { t: 'Silent after launch', x: 29, y: 4, r: -2, depth: 1, m: [-12, -4] },
  { t: 'Sliders they couldn’t judge', x: -25, y: 12, r: 2.5, depth: 0.8, m: [8, 9] },
  { t: 'One forecast, read as a promise', x: 6, y: 27, r: -3, depth: 1.3, m: [-2, 23] },
];

function ChipView({ c: base, i, p, narrow }: { c: Chip; i: number; p: MotionValue<number>; narrow: boolean }) {
  const c = narrow ? { ...base, x: base.m[0], y: base.m[1] } : base;
  const inStart = 0.02 + i * 0.03;
  const opacity = useMapped(p, [inStart, inStart + 0.08, 0.5, 0.6], [0, 1, 1, 0]);
  const blur = useTransform(p, [inStart, inStart + 0.08], [8, 0], { clamp: true });
  const filter = useTransform(blur, (b) => `blur(${b}px)`);
  const left = useTransform(p, [0.42, 0.6], [c.x, 0]);
  const top = useTransform(p, [0, 0.42, 0.6], [c.y + 4 * c.depth, c.y - 4 * c.depth, 0]);
  const scale = useTransform(p, [0.42, 0.6], [1, 0.6]);
  const rotate = useTransform(p, [0.42, 0.6], [c.r, 0]);
  return (
    <motion.span
      className="absolute whitespace-nowrap rounded-full border border-white/15 bg-white/[0.08] px-4 py-2.5 text-sm font-medium text-white/85 md:px-5 md:py-3 md:text-lg"
      style={{
        left: useTransform(left, (v) => `calc(50% + ${v}%)`),
        top: useTransform(top, (v) => `calc(50% + ${v}%)`),
        x: '-50%',
        y: '-50%',
        scale,
        rotate,
        opacity,
        filter,
      }}
    >
      {c.t}
    </motion.span>
  );
}

const GOAL = 'Every price change explained, previewed and undoable.';

export function Converge() {
  const reduce = useReducedMotion();
  const root = useContext(CaseScrollRoot);
  const wrap = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: wrap, container: root ?? undefined, offset: ['start start', 'end end'] });
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const m = window.matchMedia('(max-width: 767px)');
    const on = () => setNarrow(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  const [one, setOne] = useState(false);
  useMotionValueEvent(p, 'change', (v) => setOne(v > 0.56));

  const cardO = useMapped(p, [0.55, 0.66], [0, 1]);
  const cardS = useTransform(p, [0.55, 0.68], [0.82, 1]);
  const cardY = useTransform(p, [0.55, 0.68], [24, 0]);

  if (reduce)
    return (
      <div className="mb-12">
        <div className="mb-8 flex flex-wrap gap-2">
          {CHIPS.map((c) => (
            <span key={c.t} className="rounded-full border border-white/15 bg-white/[0.08] px-4 py-2.5 text-sm text-white/85">
              {c.t}
            </span>
          ))}
        </div>
        <GoalCard />
      </div>
    );

  return (
    <div ref={wrap} className="relative -mx-6 mb-8" style={{ height: '300svh' }}>
      {/* the page turns to Sampo's violet as the promise forms */}
      <span aria-hidden data-tint="#3A31C2" className="absolute left-0 top-[50%] h-px w-px" />
      <span aria-hidden data-tint="#100C33" className="absolute left-0 top-[88%] h-px w-px" />
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden px-6 pt-[120px] pb-10">
        <div className="relative min-h-0 flex-1">
          {CHIPS.map((c, i) => (
            <ChipView key={c.t} c={c} i={i} p={p} narrow={narrow} />
          ))}
          <motion.div className="absolute inset-0 grid place-items-center" style={{ opacity: cardO, scale: cardS, y: cardY }}>
            <GoalCard />
          </motion.div>
        </div>
        <div className="relative h-8 text-center text-lg text-white md:text-xl" aria-live="polite">
          <motion.p className="absolute inset-x-0" animate={{ opacity: one ? 0 : 1, filter: one ? 'blur(6px)' : 'blur(0px)' }} transition={{ duration: 0.4 }}>
            Five reasons doing nothing felt safest.
          </motion.p>
          <motion.p className="absolute inset-x-0" initial={false} animate={{ opacity: one ? 1 : 0, filter: one ? 'blur(0px)' : 'blur(6px)' }} transition={{ duration: 0.4 }}>
            One promise to keep, on every screen.
          </motion.p>
        </div>
      </div>
    </div>
  );
}

function GoalCard() {
  return (
    <div className="w-[min(92%,560px)] rounded-[26px] bg-white p-3 pb-7 shadow-[0_30px_80px_-30px_rgba(10,8,40,0.6)] md:pb-9">
      <div className="mb-6 flex items-center gap-1.5 rounded-full bg-[#F3F2FA] px-3 py-2 md:mb-8">
        {[0, 1, 2].map((d) => (
          <span key={d} className="h-2 w-2 rounded-full bg-[#D5D3E6]" />
        ))}
        <span className="ml-2 text-[11px] text-[#8A87A6]">app.sampo.ai</span>
      </div>
      <p className="px-5 text-[13px] font-medium text-[#6B67A0] md:px-7">The goal</p>
      <p className="mt-1 px-5 text-[26px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#120F33] md:px-7 md:text-[38px]">{GOAL}</p>
    </div>
  );
}
