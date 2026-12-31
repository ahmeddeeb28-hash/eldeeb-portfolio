import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { ChevronsLeftRight } from 'lucide-react';
import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CaseScrollRoot } from './CaseShell';
import { LiveContext } from './Live';
import { ScrollSteps } from './ScrollSteps';

/* ── Scroll stories ──────────────────────────────────
   The two pinned scenes the Sampo case set up, shared so every case
   moves the same way:

   PinnedSteps   the process. One step at a time, centred: its line is
                 written in by the scroll, then its picture and detail.
   PinnedCompare before and after. The story on the left (Before, After,
                 why it stayed), the screen on the right split at a seam
                 the scroll sweeps across. Drag the seam or click a card
                 to take over until the scroll moves on.

   Phones, short screens and reduced motion get a plain stacked version.
   The scroll hooks live in the pinned components only, so they attach
   whenever those mount (a page can start narrow and widen later). */

export const PIN_TOP = 128; // under the sticky chapter bar

export function useMedia(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMatch(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return match;
}

export const useNarrow = () => useMedia('(max-width: 1023px), (max-height: 640px)');

export function usePinned(n: number) {
  const root = useContext(CaseScrollRoot);
  const wrap = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: wrap, container: root ?? undefined, offset: ['start start', 'end end'] });
  const pos = useTransform(p, (v) => Math.min(n - 0.0001, Math.max(0, v * n)));
  return { wrap, pos };
}

export const panel = { top: PIN_TOP, height: `calc(100svh - ${PIN_TOP + 24}px)` };

/* ── Steps ── */
export type StoryStep = { t: string; d: string; visual: ReactNode };

export function PinnedSteps({ steps, accent, label = 'Process steps' }: { steps: StoryStep[]; accent: string; label?: string }) {
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  return reduce || narrow ? <ScrollSteps steps={steps} accent={accent} label={label} /> : <StepsPinned steps={steps} accent={accent} />;
}

export function StepsPinned({ steps, accent, paused = false, control }: { steps: StoryStep[]; accent: string; paused?: boolean; control?: ReactNode }) {
  const n = steps.length;
  const { wrap, pos } = usePinned(n);
  const [k, setK] = useState(0);
  useMotionValueEvent(pos, 'change', (v) => setK(Math.floor(v)));
  return (
    <div ref={wrap} className="relative" style={{ height: `${n * 120}svh` }}>
      <div className="sticky flex flex-col" style={panel}>
        <div className="mx-auto mb-8 flex w-full max-w-[820px] items-center gap-5 text-sm text-white/60">
          <span className="tabular-nums">
            <span className="text-white">{String(k + 1).padStart(2, '0')}</span> / {String(n).padStart(2, '0')}
          </span>
          <div className="flex flex-1 gap-1.5" aria-hidden>
            {steps.map((x, i) => (
              <Seg key={x.t} i={i} pos={pos} accent={accent} />
            ))}
          </div>
          {control}
        </div>
        <div className="relative min-h-0 flex-1">
          {steps.map((x, i) => (
            <Step key={x.t} i={i} n={n} pos={pos} on={i === k} step={x} paused={paused} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Seg({ i, pos, accent }: { i: number; pos: MotionValue<number>; accent: string }) {
  const f = useTransform(pos, [i, i + 1], [0, 1]);
  return (
    <span className="h-[2px] flex-1 overflow-hidden bg-white/12">
      <motion.span className="block h-full origin-left" style={{ background: accent, scaleX: f }} />
    </span>
  );
}

function Step({ i, n, pos, on, step, paused }: { i: number; n: number; pos: MotionValue<number>; on: boolean; step: StoryStep; paused: boolean }) {
  const first = i === 0;
  const last = i === n - 1;
  // each step owns its own slice of the scroll, so two never show at once,
  // and the change is short, so stopping between two rarely leaves an empty screen
  const at = [i, i + 0.04, i + 0.92, i + 0.99];
  const opacity = useTransform(pos, at, [first ? 1 : 0, 1, 1, last ? 1 : 0]);
  const y = useTransform(pos, at, [first ? 0 : 60, 0, 0, last ? 0 : -60]);
  const restO = useTransform(pos, [i + 0.02, i + 0.11], [first ? 1 : 0, 1]);
  const restY = useTransform(pos, [i + 0.02, i + 0.11], [first ? 0 : 24, 0]);
  const words = step.t.split(' ');
  return (
    <motion.div className="absolute inset-0 flex flex-col items-center text-center" style={{ opacity, y, pointerEvents: on ? 'auto' : 'none' }}>
      <h3 className="mb-7 max-w-[24ch] text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white xl:text-[52px]" aria-label={step.t}>
        {words.map((w, j) => (
          <ScrubWord key={j} pos={pos} at={i + 0.03 + (j / words.length) * 0.1} first={first}>
            {w}
          </ScrubWord>
        ))}
      </h3>
      <motion.div className="flex min-h-0 w-full max-w-[820px] flex-1 flex-col" style={{ opacity: restO, y: restY }}>
        <div className="min-h-0 flex-1 overflow-hidden rounded-[18px] text-left">
          <LiveContext.Provider value={{ on, paused, stacked: false }}>{step.visual}</LiveContext.Provider>
        </div>
        <p className="mt-4 text-[17px] text-white/60">{step.d}</p>
      </motion.div>
    </motion.div>
  );
}

/* a word, from blurred to sharp as the scroll reaches it */
function ScrubWord({ pos, at, first, children }: { pos: MotionValue<number>; at: number; first: boolean; children: string }) {
  const from = first && at < 0.06 ? 1 : 0.12;
  const o = useTransform(pos, [at - 0.05, at], [from, 1]);
  const blur = useTransform(pos, [at - 0.05, at], [from === 1 ? 0 : 6, 0], { clamp: true });
  const filter = useTransform(blur, (b) => `blur(${b}px)`);
  return (
    <motion.span aria-hidden className="inline-block" style={{ opacity: o, filter }}>
      {children}&nbsp;
    </motion.span>
  );
}

/* ── Before and after ── */
export type CompareItem = {
  n: string;
  title: string;
  saw: string;
  chose: string;
  kept: string;
  /* the two screens, drawn at the width they get */
  before: (w: number) => ReactNode;
  after: (w: number) => ReactNode;
  beforeCap: string;
  afterCap: string;
};

type CompareProps = {
  items: CompareItem[];
  accent: string;
  /* width / height of one screen */
  aspect: number;
  device?: 'phone' | 'screen';
  label?: string;
  keptLabel?: string;
};

const BEFORE_TONE = '#FF8A8A';

export function PinnedCompare(props: CompareProps) {
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  return reduce || narrow ? <CompareList {...props} /> : <ComparePinned {...props} />;
}

function CompareList({ items, accent, aspect, device = 'screen', label = 'Decision', keptLabel = 'Why this' }: CompareProps) {
  return (
    <div className="space-y-24">
      {items.map((d) => (
        <article key={d.n}>
          <p className="mb-2 text-sm tabular-nums text-white/40">
            {label} {d.n}
          </p>
          <h3 className="mb-8 text-2xl font-semibold leading-tight tracking-[-0.03em] text-white">{d.title}</h3>
          <div className={device === 'phone' ? 'mx-auto mb-8 max-w-[300px]' : 'mb-8'}>
            <Seam d={d} accent={accent} aspect={aspect} device={device} auto={50} reset={d.n} cmd={null} onSide={() => {}} fixed />
          </div>
          <dl className="grid gap-5 sm:grid-cols-3">
            <div>
              <dt className="mb-1 font-semibold" style={{ color: BEFORE_TONE }}>
                Before
              </dt>
              <dd className="leading-snug text-white/75">{d.saw}</dd>
            </div>
            <div>
              <dt className="mb-1 font-semibold" style={{ color: accent }}>
                After
              </dt>
              <dd className="leading-snug text-white/75">{d.chose}</dd>
            </div>
            <div>
              <dt className="mb-1 font-semibold" style={{ color: accent }}>
                {keptLabel}
              </dt>
              <dd className="font-semibold leading-snug text-white">{d.kept}</dd>
            </div>
          </dl>
        </article>
      ))}
    </div>
  );
}

function ComparePinned({ items, accent, aspect, device = 'screen', label = 'Decision', keptLabel = 'Why this' }: CompareProps) {
  const n = items.length;
  const { wrap, pos } = usePinned(n);
  const [k, setK] = useState(0);
  const [t, setT] = useState(0);
  useMotionValueEvent(pos, 'change', (v) => {
    setK(Math.floor(v));
    setT(v - Math.floor(v));
  });
  const [side, setSide] = useState(false);
  const [cmd, setCmd] = useState<{ v: number; n: number } | null>(null);
  const d = items[k];
  const story: [string, string, string][] = [
    ['Before', d.saw, BEFORE_TONE],
    ['After', d.chose, accent],
  ];
  const keptOn = t >= 0.64;
  const cols = device === 'phone' ? 'grid-cols-[minmax(0,6fr)_minmax(0,5fr)]' : 'grid-cols-[minmax(0,4fr)_minmax(0,8fr)]';
  return (
    <div ref={wrap} className="relative" style={{ height: `${n * 210}svh` }}>
      <div className="sticky flex flex-col" style={panel}>
        <div className="mb-8 flex gap-1.5" aria-hidden>
          {items.map((x, i) => (
            <span key={x.n} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full rounded-full" style={{ background: accent, width: i < k ? '100%' : i === k ? `${t * 100}%` : '0%' }} />
            </span>
          ))}
        </div>
        <div className={`grid min-h-0 flex-1 gap-12 ${cols}`}>
          <div className="flex min-h-0 flex-col">
            <AnimatePresence mode="wait">
              <motion.div key={d.n} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.3 }} className="flex flex-col">
                <p className="mb-2 text-sm tabular-nums text-white/40">
                  {label} {d.n}
                </p>
                <h3 className="mb-8 text-[28px] font-semibold leading-[1.1] tracking-[-0.03em] text-white xl:text-[34px]">{d.title}</h3>
                <div className="grid gap-2.5" role="tablist" aria-label="Compare before and after">
                  {story.map(([name, text, tone], i) => {
                    const on = (i === 1) === side;
                    return (
                      <button
                        key={name}
                        type="button"
                        role="tab"
                        aria-selected={on}
                        onClick={() => setCmd({ v: i === 0 ? 100 : 0, n: Date.now() })}
                        className="rounded-2xl p-4 text-left transition-[background-color,box-shadow,opacity] duration-300 hover:bg-white/[0.06]"
                        style={{ background: on ? 'rgba(255,255,255,0.06)' : 'transparent', boxShadow: `inset 3px 0 0 ${on ? tone : 'rgba(255,255,255,0.08)'}`, opacity: on ? 1 : 0.5 }}
                      >
                        <p className="mb-1 text-[18px] font-semibold" style={{ color: tone }}>
                          {name}
                        </p>
                        <p className="text-[16px] leading-snug text-white/85">{text}</p>
                      </button>
                    );
                  })}
                  <p className="pl-4 text-[13px] text-white/35">Click one, or drag the handle on the screen.</p>
                </div>
                <motion.blockquote
                  className="mt-8 rounded-2xl p-5"
                  animate={{ opacity: keptOn ? 1 : 0, y: keptOn ? 0 : 14 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  style={{ background: `color-mix(in srgb, ${accent} 10%, transparent)`, boxShadow: `inset 3px 0 0 ${accent}` }}
                >
                  <p className="mb-1.5 text-[16px] font-semibold" style={{ color: accent }}>
                    {keptLabel}
                  </p>
                  <p className="text-[20px] font-semibold leading-snug text-white">{d.kept}</p>
                </motion.blockquote>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex min-h-0 flex-col">
            <Seam
              d={d}
              accent={accent}
              aspect={aspect}
              device={device}
              auto={100 - Math.min(1, Math.max(0, (t - 0.3) / 0.3)) * 100}
              reset={`${d.n}-${t < 0.3 ? 0 : t < 0.64 ? 1 : 2}`}
              cmd={cmd}
              onSide={setSide}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* the earlier screen over the shipped one, cut at a seam */
function Seam({
  d,
  accent,
  aspect,
  device,
  auto,
  reset,
  cmd,
  onSide,
  fixed = false,
}: {
  d: CompareItem;
  accent: string;
  aspect: number;
  device: 'phone' | 'screen';
  auto: number;
  reset: string;
  cmd: { v: number; n: number } | null;
  onSide: (after: boolean) => void;
  /* sized by its own width (stacked list) instead of filling the panel */
  fixed?: boolean;
}) {
  const room = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const held = useRef(false);
  const drag = useRef(false);
  const [dragging, setDragging] = useState(false);
  const seam = useMotionValue(auto);
  const smooth = useSpring(seam, { stiffness: 260, damping: 32 });
  const clip = useTransform(smooth, (v) => `inset(0 ${100 - v}% 0 0)`);
  const left = useTransform(smooth, (v) => `${v}%`);
  const beforeTag = useTransform(smooth, [6, 16], [0, 1]);
  const afterTag = useTransform(smooth, [84, 94], [1, 0]);
  useMotionValueEvent(smooth, 'change', (v) => onSide(v < 50));
  useEffect(() => {
    held.current = false;
  }, [reset]);
  useEffect(() => {
    if (!held.current) seam.set(auto);
  }, [auto, seam]);
  useEffect(() => {
    const el = room.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width: W, height: H } = e.contentRect;
      const bw = fixed ? W : Math.min(W, H * aspect);
      setSize({ w: bw, h: bw / aspect });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [aspect, fixed]);
  const take = (v: number) => {
    held.current = true;
    seam.set(Math.max(0, Math.min(100, v)));
  };
  useEffect(() => {
    if (cmd) take(cmd.v);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cmd]);
  const moveTo = (x: number) => {
    const r = box.current!.getBoundingClientRect();
    take(((x - r.left) / r.width) * 100);
  };
  const phone = device === 'phone';
  const shell = phone
    ? 'rounded-[38px] shadow-[0_0_0_10px_#0B0F14,0_0_0_11px_#2a3038,0_40px_80px_-30px_rgba(0,0,0,.6)]'
    : 'rounded-[16px] border border-white/10 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)]';
  const tag = 'absolute bottom-4 rounded-full px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap shadow-[0_6px_16px_-6px_rgba(0,0,0,0.6)] transition-transform hover:scale-105';
  const w = Math.round(size.w);
  return (
    <figure className={fixed ? 'w-full' : 'flex min-h-0 w-full flex-1 flex-col'}>
      <div ref={room} className={fixed ? 'w-full' : 'relative min-h-0 w-full flex-1'} style={fixed ? { height: size.h } : undefined}>
        <div className={fixed ? 'relative' : `absolute inset-0 flex items-start justify-center ${phone ? 'pt-3' : ''}`}>
          <div
            ref={box}
            className={`relative select-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            style={{ width: size.w, height: size.h, touchAction: 'pan-y' }}
            onPointerDown={(e) => {
              if ((e.target as HTMLElement).closest('[data-tag]')) return;
              drag.current = true;
              setDragging(true);
              e.currentTarget.setPointerCapture(e.pointerId);
              if (!(e.target as HTMLElement).closest('[data-handle]')) moveTo(e.clientX);
            }}
            onPointerMove={(e) => drag.current && moveTo(e.clientX)}
            onPointerUp={() => {
              drag.current = false;
              setDragging(false);
            }}
            onPointerCancel={() => {
              drag.current = false;
              setDragging(false);
            }}
          >
            <div className={`absolute inset-0 overflow-hidden bg-white ${shell}`}>
              <div className="pointer-events-none absolute inset-0" role="img" aria-label={d.afterCap}>
                {w > 0 && d.after(w)}
              </div>
              <motion.div className="pointer-events-none absolute inset-0 bg-[#141414]" style={{ clipPath: clip }} role="img" aria-label={d.beforeCap}>
                {w > 0 && d.before(w)}
              </motion.div>
            </div>
            <motion.div data-handle className="absolute inset-y-0 -ml-5 w-10" style={{ left }}>
              <span className="absolute inset-y-0 left-1/2 -ml-px bg-white shadow-[0_0_12px_rgba(0,0,0,0.35)] transition-[width] duration-200" style={{ width: dragging ? 3 : 2 }} />
              <motion.button data-tag type="button" onClick={() => take(100)} className={`${tag} right-[calc(50%+10px)] bg-[#0F0F12] text-white`} style={{ opacity: beforeTag }}>
                Before
              </motion.button>
              <motion.button data-tag type="button" onClick={() => take(0)} className={`${tag} left-[calc(50%+10px)] text-[#0B0B10]`} style={{ opacity: afterTag, background: accent }}>
                After
              </motion.button>
              <span
                role="slider"
                tabIndex={0}
                aria-label="Drag to compare before and after"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuetext="Before on the left, after on the right"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') take(seam.get() - 5);
                  if (e.key === 'ArrowRight') take(seam.get() + 5);
                }}
                className={`absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#0B0B10] shadow-[0_6px_20px_-4px_rgba(0,0,0,0.5),0_0_0_4px_rgba(255,255,255,0.25)] transition-transform duration-200 hover:scale-110 focus:outline-none focus-visible:ring-2 ${dragging ? 'scale-[1.2]' : ''}`}
              >
                <ChevronsLeftRight className="h-5 w-5" strokeWidth={2.25} />
              </span>
            </motion.div>
          </div>
        </div>
      </div>
    </figure>
  );
}

/* ── Use cases ──
   The cases listed on the left; the one in view opens to say what it
   does and how it is measured, and its screen shows on the right. The
   scroll moves through them; clicking one scrolls to it. */
export type StoryCase = { id: string; title: string; what: string; why?: string; measured?: string; node: ReactNode };

export function PinnedCases({ cases, accent, label = 'Use cases', fallback }: { cases: StoryCase[]; accent: string; label?: string; fallback: ReactNode }) {
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  return reduce || narrow ? <>{fallback}</> : <CasesPinned cases={cases} accent={accent} label={label} />;
}

function CasesPinned({ cases, accent, label }: { cases: StoryCase[]; accent: string; label: string }) {
  const root = useContext(CaseScrollRoot);
  const n = cases.length;
  const { wrap, pos } = usePinned(n);
  const [k, setK] = useState(0);
  const [t, setT] = useState(0);
  useMotionValueEvent(pos, 'change', (v) => {
    setK(Math.floor(v));
    setT(v - Math.floor(v));
  });
  const go = (i: number) => {
    const el = wrap.current;
    const sc = root?.current ?? (document.scrollingElement as HTMLElement | null);
    if (!el || !sc) return;
    const top = sc.scrollTop + el.getBoundingClientRect().top - (root?.current ? sc.getBoundingClientRect().top : 0);
    sc.scrollTo({ top: top + ((i + 0.1) / n) * (el.offsetHeight - sc.clientHeight), behavior: 'smooth' });
  };
  const c = cases[k];
  return (
    <div ref={wrap} className="relative" style={{ height: `${n * 90}svh` }}>
      <div className="sticky flex flex-col" style={panel}>
        <div className="mb-8 flex gap-1.5" aria-hidden>
          {cases.map((x, i) => (
            <span key={x.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full rounded-full" style={{ background: accent, width: i < k ? '100%' : i === k ? `${t * 100}%` : '0%' }} />
            </span>
          ))}
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,6fr)_minmax(0,5fr)] gap-12">
          <div className="grid content-start gap-1.5" role="tablist" aria-label={label}>
            {cases.map((x, i) => {
              const on = i === k;
              return (
                <button
                  key={x.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => go(i)}
                  className="rounded-2xl px-4 py-3 text-left transition-[background-color,box-shadow,opacity] duration-300 hover:bg-white/[0.06]"
                  style={{ background: on ? 'rgba(255,255,255,0.06)' : 'transparent', boxShadow: `inset 3px 0 0 ${on ? accent : 'rgba(255,255,255,0.08)'}`, opacity: on ? 1 : 0.5 }}
                >
                  <p className="text-[18px] font-semibold text-white">
                    <span className="mr-2.5 tabular-nums" style={{ color: on ? accent : 'rgba(255,255,255,0.4)' }}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {x.title}
                  </p>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pt-2 text-[16px] leading-snug text-white/75">{x.what}</p>
                        {x.why && (
                          <p className="pt-2 text-[16px] leading-snug text-white">
                            <span className="font-semibold" style={{ color: accent }}>
                              Why
                            </span>{' '}
                            {x.why}
                          </p>
                        )}
                        {x.measured && (
                          <p className="pt-3 text-[14px] text-white/45">
                            Measured by <span className="text-white/80">{x.measured}</span>
                          </p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </div>
          <div className="flex min-h-0 items-start justify-center">
            <AnimatePresence mode="wait">
              <motion.div key={c.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.3 }}>
                {c.node}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
