import { motion, AnimatePresence, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { ChevronsLeftRight } from 'lucide-react';
import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CaseShell, CaseScrollRoot } from './_shared/CaseShell';
import { ChapterTitle } from './_shared/ChapterTitle';
import { CaseIntro } from './_shared/CaseLayout';
import { CaseFilm, reveal } from './_shared/CaseBits';
import { ScrollSteps } from './_shared/ScrollSteps';
import { PromptBoard, SpecBoard, SuccessBoard, TeamsBoard, TestingBoard } from './sampo/ProcessStory';
import type { Chapter, CaseStudyComponentProps } from './_shared/types';
import { FocusFilm, type FocusScene, type FocusStep } from './sampo/FocusFilm';
import { Converge, FocusWords } from './sampo/SampoMotion';
import { MarqueeGallery, desktopLayout, type Screen } from './_shared/MarqueeGallery';
import { LiveStrategyView, ProductView, SimulationView } from './sampo/SampoMoreUI';
import {
  DesktopFrame,
  DashboardView,
  MonitorView,
  PreviewView,
  ReverseView,
  SampoLoop,
  StatusChip,
  StrategiesView,
  UnderstandView,
} from './sampo/SampoUI';

/* ── Sampo AI · AI pricing ──────────────────
   Pricing strategies for an AI pricing engine used by Saudi
   e-commerce stores. Sources: the 12 case study boards in
   Figma (cover, Trust Ladder, five flows, components,
   pop-ups, results, dashboard, audit and principles) and the
   72s film. Every screen is the new design rebuilt in code;
   each flow plays as a focus film over it and can be taken
   over and used. All figures are the boards' sample data.
   No pilot results are claimed. */

const ACCENT = '#8B85FF';
const FILM = '/videos/sampo-pricing-film.mp4';
const POSTER = '/images/case-studies/sampo/film-poster.webp';

const CHAPTERS: Chapter[] = [
  { id: 'overview', num: '01', roman: 'I', label: 'Overview', beat: 'What Sampo is, and what I did.' },
  { id: 'problem', num: '02', roman: 'II', label: 'Problem', beat: '' },
  { id: 'process', num: '03', roman: 'III', label: 'Process', beat: '' },
  { id: 'decisions', num: '04', roman: 'IV', label: 'Before and after', beat: '' },
  { id: 'screens', num: '05', roman: 'V', label: 'Screens', beat: '' },
  { id: 'flows', num: '06', roman: 'VI', label: 'Flows', beat: '' },
  { id: 'dashboard', num: '07', roman: 'VII', label: 'Dashboard', beat: 'How a merchant sees the results.' },
];


const PROBLEMS = [
  { k: 'They couldn’t tell how it decided', d: 'Strategies were written like internal specs.' },
  { k: 'They couldn’t try it safely', d: 'No preview and no way back, so doing nothing felt safest.' },
  { k: 'They couldn’t tell if it worked', d: 'Once a strategy was live, nothing showed whether it was paying off.' },
];

type Rung = {
  n: string;
  t: string;
  q: string;
  head: string;
  h: number;
  scenes: FocusScene[];
  steps: FocusStep[];
};

const RUNGS: Rung[] = [
  {
    n: '01',
    t: 'Understand',
    q: 'What does Sampo do?',
    head: 'Show how each strategy works before asking for anything.',
    h: 560,
    scenes: [{ node: <UnderstandView /> }],
    steps: [
      { cap: 'Strategies, explained first', ms: 1600 },
      { cap: 'How Sampo decides, up front', look: 'banner', z: 2, ms: 2200 },
      { cap: 'Each card says when it acts, what it does, and the result', look: 'card-rvd', z: 1.7, ms: 2400 },
      { cap: 'Every strategy is explained the same way', act: 'st-lsu', look: 'card-lsu', z: 1.7, ms: 2600 },
      { cap: 'One next step on every card', act: 'st-osm', look: 'review-osm', z: 2.2, ms: 2400 },
      { cap: 'Back to the whole list', ms: 1400 },
    ],
  },
  {
    n: '02',
    t: 'Preview',
    q: 'What will it do to my store?',
    head: 'Let merchants choose how bold to be, and preview it first.',
    h: 830,
    scenes: [{ node: <PreviewView /> }],
    steps: [
      { cap: 'Three modes, one page', ms: 1600 },
      { cap: 'From safer to bolder, with a pick based on your last 30 days', look: 'slider', ms: 2200 },
      { cap: 'Careful: small, safe nudges', act: 'mode-careful', ms: 2600 },
      { cap: 'High Impact: more reach, less profit', act: 'mode-high', ms: 2600 },
      { cap: 'Balanced: best profit for moderate risk', act: 'mode-balanced', ms: 2600 },
      { cap: 'Estimates against your normal prices', look: 'lift', ms: 2400 },
      { cap: 'One clear recommendation', look: 'bar', ms: 1800 },
    ],
  },
  {
    n: '03',
    t: 'Commit',
    q: 'Can I still back out?',
    head: 'Confirm in plain words, with a clear way out.',
    h: 830,
    scenes: [{ node: <PreviewView /> }],
    steps: [
      { cap: 'Ready to activate', look: 'bar', ms: 1600 },
      { cap: 'What will happen, in plain words', act: 'confirm', look: 'modal', ms: 2800 },
      { cap: 'Leaving is always safe', act: 'm-back', look: 'modal', ms: 2400 },
      { cap: 'Back to the review', act: 'm-keep', look: 'modal', ms: 1800 },
      { cap: 'Your test is live', act: 'm-confirm', look: 'modal', ms: 2800 },
    ],
  },
  {
    n: '04',
    t: 'Monitor',
    q: 'Is it working?',
    head: 'After launch, show what each strategy is doing.',
    h: 900,
    scenes: [{ node: <StrategiesView />, active: 'yours', url: 'app.sampo.ai/your-strategies' }, { node: <MonitorView />, active: 'yours', url: 'app.sampo.ai/strategies/returning-visitor/results' }],
    steps: [
      { cap: 'Your strategies', ms: 1500 },
      { cap: 'The strategy card shows its live result', look: 'live-card', ms: 2600 },
      { cap: 'One status label, used everywhere', look: 'table', z: 1.6, ms: 2200 },
      { cap: 'The archive keeps every result', act: 'tab-archive', look: 'table', z: 1.6, ms: 2400 },
      { cap: 'The four numbers that matter most', scene: 1, look: 'kpis', ms: 2200 },
      { cap: 'High Impact starts fastest', scene: 1, scrub: ['chart', 0.2], look: 'chart-panel', z: 1.5, ms: 2000 },
      { cap: 'Balanced takes the lead on day 9', scene: 1, scrub: ['chart', 0.44], look: 'chart-panel', z: 1.5, ms: 2000 },
      { cap: 'Day 21: Balanced +17%', scene: 1, scrub: ['chart', 0.97], look: 'chart-panel', z: 1.5, ms: 1800 },
      { cap: 'A winner, with the numbers', scene: 1, act: 'winner-btn', look: 'modal', ms: 2800 },
      { cap: 'Results per product', scene: 1, act: 'm-later', look: 'products', z: 1.5, ms: 2600 },
    ],
  },
  {
    n: '05',
    t: 'Reverse',
    q: 'Can I take it back?',
    head: 'Every change can be undone in one click.',
    h: 460,
    scenes: [{ node: <ReverseView />, active: 'yours', url: 'app.sampo.ai/strategies/returning-visitor' }],
    steps: [
      { cap: 'A running strategy', ms: 1400 },
      { cap: 'Each mode with its trade-off', act: 'mode-dd', look: 'menu', ms: 2400 },
      { cap: 'Changed, with a way back', act: 'opt-careful', look: 'toast', ms: 2400 },
      { cap: 'Undone in one click', act: 'undo', look: 'mode-panel', ms: 2000 },
      { cap: 'What happens, shown before you confirm', act: 'disable', look: 'modal', ms: 2600 },
      { cap: 'Disabled, results kept', act: 'm-disable', look: 'notice', ms: 2200 },
      { cap: 'Back on whenever you want', act: 'reactivate', ms: 1600 },
    ],
  },
];

const DASH_STEPS: FocusStep[] = [
  { cap: 'The store at a glance', ms: 1600 },
  { cap: 'Switch the period', act: 'range-30D', look: 'range', ms: 1800 },
  { cap: 'The four numbers that matter most', act: 'range-90D', look: 'kpis', ms: 2200 },
  { cap: 'Revenue against last year', scrub: ['chart', 0.67], look: 'chart-panel', ms: 2400 },
  { cap: 'Sampo’s share, in SAR', look: 'impact', ms: 2400 },
  { cap: 'Profit that adds up', act: 'month-9', look: 'profit', ms: 2600 },
  { cap: 'All on one screen', ms: 1400 },
];

const PROCESS: { t: string; d: string; out: string[] }[] = [
  {
    t: 'I got three teams to see the same problem.',
    d: 'Each team was right about its part. The gap was in what merchants could see.',
    out: ['Problem board', 'Trust ladder'],
  },
  {
    t: 'We agreed what success meant before any screen was final.',
    d: 'One number for each step a merchant takes.',
    out: ['Feature scope', 'Adoption', 'Impact metrics'],
  },
  {
    t: 'I built the prototype with Claude.',
    d: 'Prompt, screen, change, again. You can use the result further down.',
    out: ['Claude', 'Working prototype', 'All five flows'],
  },
  {
    t: 'We tested it flow by flow.',
    d: 'Every finding became a named fix in the interface.',
    out: ['Team feedback', 'Fix list'],
  },
  {
    t: 'I handed over the rules, not just the screens.',
    d: 'Specs the team could build every new pop-up from.',
    out: ['4 components', '4 rules', '1 status system'],
  },
];

const AGREED: [string, string][] = [
  ['Feature', 'Pricing strategies a merchant can read, preview in three modes, test, and undo.'],
  ['Adoption', 'Activation rate and time to first strategy: do merchants start, and how fast.'],
  ['Impact', 'Revenue and profit lift against normal prices, and the 7-day disable rate as the trust signal.'],
];

const RULES = [
  { k: 'R1', t: 'Primary on the right' },
  { k: 'R2', t: 'One primary per view' },
  { k: 'R3', t: 'Destructive is named and red' },
  { k: 'R4', t: 'Tertiary goes far left' },
];

const AUDIT: [string, string][] = [
  ['“Balanced” described high discounts.', 'Careful, Balanced, High Impact mean one thing everywhere.'],
  ['One strategy promised 15% and 20%.', 'One rule: 2 views, then 15% off.'],
  ['“Yes, Disable” next to “Yes, Cancel”.', '“Keep strategy” or “Disable strategy”.'],
  ['$ examples in a SAR-only product.', 'SAR 70 → SAR 69.99.'],
];


// one picture per process step, in the order of PROCESS
const PROCESS_VISUALS = [<TeamsBoard key="t" />, <SuccessBoard key="s" />, <PromptBoard key="p" />, <TestingBoard key="f" />, <SpecBoard key="r" />];

function Ladder({ onPick, active }: { onPick: (i: number) => void; active: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-end mb-10" role="tablist" aria-label="Trust ladder">
      {RUNGS.map((r, i) => {
        const on = i === active;
        return (
          <button
            key={r.n}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onPick(i)}
            className={`text-left rounded-2xl border p-4 transition-colors ${
              on ? 'border-[#8B85FF] bg-[#8B85FF]/10' : 'border-white/10 bg-white/[0.02] hover:border-white/25'
            } ${i === 4 ? 'col-span-2 sm:col-span-1' : ''}`}
          >
            <span className="block font-semibold tabular-nums text-2xl mb-1" style={{ color: on ? ACCENT : 'rgba(255,255,255,0.35)' }}>
              {r.n}
            </span>
            <span className="block text-white font-bold">{r.t}</span>
            <span className="block text-white/45 text-xs mt-1 leading-snug">“{r.q}”</span>
          </button>
        );
      })}
    </div>
  );
}

function Flows() {
  const [i, setI] = useState(1);
  const r = RUNGS[i];
  return (
    <>
      <Ladder active={i} onPick={setI} />
      <AnimatePresence mode="wait">
        <motion.div
          key={r.n}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <h3 className="text-white text-2xl md:text-4xl font-semibold tracking-[-0.03em] max-w-2xl mb-6">{r.head}</h3>
          <FocusFilm scenes={r.scenes} steps={r.steps} h={r.h} accent={ACCENT} />
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function Dashboard() {
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
      <div>
        <p className="mb-2 text-sm text-white/40">What a merchant sees first</p>
        <FocusWords text="Four numbers, then revenue, Sampo’s share and profit." className="text-white text-[28px] xl:text-[34px] font-semibold leading-[1.1] tracking-[-0.03em]" />
      </div>
      <FocusFilm scenes={[{ node: <DashboardView />, active: 'dashboard', url: 'app.sampo.ai/dashboard' }]} steps={DASH_STEPS} h={780} accent={ACCENT} />
    </div>
  );
}

/* ── Flows, pinned: the five questions on the left, the scroll moves
   through them, each plays as a film on the right ── */
function FlowsScene() {
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  return reduce || narrow ? (
    <>
      <p className="text-white/55 text-base md:text-lg leading-relaxed max-w-2xl mb-10">The five questions merchants ask before they trust it, one flow each.</p>
      <Flows />
    </>
  ) : (
    <FlowsPinned />
  );
}

function FlowsPinned() {
  const root = useContext(CaseScrollRoot);
  const wrap = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: wrap, container: root ?? undefined, offset: ['start start', 'end end'] });
  const n = RUNGS.length;
  const pos = useTransform(p, (v) => Math.min(n - 0.0001, Math.max(0, v * n)));
  const [k, setK] = useState(0);
  const [t, setT] = useState(0);
  useMotionValueEvent(pos, 'change', (v) => {
    setK(Math.floor(v));
    setT(v - Math.floor(v));
  });
  // a click scrolls to that flow, so the page and the scene never disagree
  const go = (i: number) => {
    const el = wrap.current;
    const sc = root?.current ?? (document.scrollingElement as HTMLElement | null);
    if (!el || !sc) return;
    const top = sc.scrollTop + el.getBoundingClientRect().top - (root?.current ? sc.getBoundingClientRect().top : 0);
    sc.scrollTo({ top: top + ((i + 0.08) / n) * (el.offsetHeight - sc.clientHeight), behavior: 'smooth' });
  };
  const r = RUNGS[k];
  return (
    <div ref={wrap} className="relative" style={{ height: `${n * 110}svh` }}>
      <div className="sticky flex flex-col" style={{ top: PIN_TOP, height: `calc(100svh - ${PIN_TOP + 24}px)` }}>
        <div className="mb-8 flex gap-1.5" aria-hidden>
          {RUNGS.map((x, i) => (
            <span key={x.n} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full rounded-full" style={{ background: ACCENT, width: i < k ? '100%' : i === k ? `${t * 100}%` : '0%' }} />
            </span>
          ))}
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-12">
          <div className="flex min-h-0 flex-col">
            <p className="mb-2 text-sm text-white/40">The questions merchants ask before they trust it</p>
            <div className="grid gap-1.5" role="tablist" aria-label="Flows">
              {RUNGS.map((x, i) => {
                const on = i === k;
                return (
                  <button
                    key={x.n}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => go(i)}
                    className="rounded-2xl px-4 py-3 text-left transition-[background-color,box-shadow,opacity] duration-300 hover:bg-white/[0.06]"
                    style={{ background: on ? 'rgba(255,255,255,0.06)' : 'transparent', boxShadow: on ? `inset 3px 0 0 ${ACCENT}` : 'inset 3px 0 0 rgba(255,255,255,0.08)', opacity: on ? 1 : 0.5 }}
                  >
                    <p className="text-[17px] font-semibold text-white">
                      <span className="mr-2 tabular-nums" style={{ color: on ? ACCENT : 'rgba(255,255,255,0.4)' }}>
                        {x.n}
                      </span>
                      “{x.q}”
                    </p>
                    <AnimatePresence initial={false}>
                      {on && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden pt-1.5 text-[15px] leading-snug text-white/70"
                        >
                          {x.head}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </button>
                );
              })}
            </div>
            <p className="mt-4 pl-4 text-[13px] text-white/35">Watch it, or click the screen and use it.</p>
          </div>
          <div className="min-h-0">
            <AnimatePresence mode="wait">
              <motion.div key={r.n} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.3 }}>
                <FocusFilm scenes={r.scenes} steps={r.steps} h={r.h} accent={ACCENT} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Decisions: earlier Figma versions against what shipped ── */
type Decision = { n: string; title: string; before?: { img: string; cap: string }; beforeNote?: string; canvasH?: number; saw: string; chose: string; kept: string; after: ReactNode; afterCap: string };

const frame = (node: ReactNode, active: 'dashboard' | 'strategies' | 'products' | 'yours' = 'strategies', url?: string, canvasH = 700) => (
  <DesktopFrame canvasH={canvasH} active={active} url={url}>
    {node}
  </DesktopFrame>
);

const DECISIONS: Decision[] = [
  {
    n: '01',
    title: 'Pick a goal instead of setting up the engine.',
    before: { img: '/images/case-studies/sampo/iteration-params.webp', cap: 'Before: merchants set the engine’s own settings, from stock thresholds to markups of up to 900%.' },
    saw: 'Merchants had to set the engine’s own settings, and couldn’t judge them.',
    chose: 'Now they pick a goal, and Sampo sets the details from the store’s data.',
    kept: 'Merchants decide by goal, not by stock threshold.',
    after: frame(<UnderstandView />),
    afterCap: 'After: each strategy is explained before the merchant is asked for anything.',
  },
  {
    n: '02',
    title: 'Run a real test instead of promising a number.',
    before: { img: '/images/case-studies/sampo/iteration-toggle.webp', cap: 'Before: one Enable switch and a single forecast of +28% revenue and +47% profit.' },
    saw: 'One forecast and one switch felt like a promise, and a permanent one.',
    chose: 'Three modes, previewed against the store, then tested on real traffic.',
    kept: 'A test lets their own store answer, and a trial is safe to start.',
    after: frame(<PreviewView interactive={false} />, 'strategies', undefined, 830),
    canvasH: 830,
    afterCap: 'After: Careful, Balanced and High Impact, each previewed against the store before anything goes live.',
  },
  {
    n: '03',
    title: 'Show the strategy’s status wherever it acts.',
    beforeNote: 'Before: once a strategy went live, nothing in the store showed it was running, or whether it was working.',
    saw: 'Once live, nothing showed whether a strategy was working.',
    chose: 'One status and result, shown wherever the strategy acts.',
    kept: 'Merchants check results where they already work.',
    after: frame(<ProductView />, 'products', 'app.sampo.ai/products/watch-series-7'),
    afterCap: 'After: each product page shows which strategy and mode are changing its price.',
  },
];

function DecisionsList() {
  return (
    <div className="space-y-24">
      {DECISIONS.map((d) => (
        <motion.article key={d.n} {...reveal}>
          <div className="flex items-baseline gap-4 mb-6">
            <span className="font-semibold tabular-nums text-2xl" style={{ color: ACCENT }}>
              {d.n}
            </span>
            <h3 className="text-white text-2xl md:text-4xl font-semibold tracking-[-0.02em]">{d.title}</h3>
          </div>
          <dl className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10 mb-10">
            {[
              ['The problem', d.saw],
              ['What I changed', d.chose],
              ['Why we kept it', d.kept],
            ].map(([k, v], i) =>
              i === 2 ? (
                <div key={k}>
                  <dt className="mb-2 text-xs" style={{ color: ACCENT }}>{k}</dt>
                  <dd className="text-lg font-semibold leading-snug text-white">{v}</dd>
                </div>
              ) : (
                <div key={k}>
                  <dt className="text-xs mb-2 text-white/40">{k}</dt>
                  <dd className="leading-relaxed text-white/65">{v}</dd>
                </div>
              ),
            )}
          </dl>
          <div className={`grid grid-cols-1 ${d.before ? 'md:grid-cols-[0.8fr_1.2fr]' : 'md:grid-cols-[1fr]'} gap-5 items-start`}>
            {d.before && (
              <figure className="min-w-0">
                <div className="rounded-[14px] overflow-hidden border border-white/10 bg-white/[0.03]">
                  <img src={d.before.img} alt={d.before.cap} loading="lazy" className="w-full h-auto block opacity-80 grayscale-[35%]" />
                </div>
                <figcaption className="text-white/45 text-sm mt-3 leading-snug">{d.before.cap}</figcaption>
              </figure>
            )}
            <figure className={`min-w-0 ${d.before ? '' : 'max-w-4xl'}`}>
              {d.after}
              <figcaption className="text-white/70 text-sm mt-3 leading-snug">{d.afterCap}</figcaption>
            </figure>
          </div>
        </motion.article>
      ))}
    </div>
  );
}

/* ── Before and after, pinned ──
   Same idea as the Problem scene: the stage stays put while you scroll,
   and each decision comes together in place. For each one the problem
   shows first, the shipped screen wipes across the earlier design, then
   the reason we kept it lands. Phones and reduced motion get the plain
   list above. */
const PIN_TOP = 128; // under the sticky chapter bar
/* The scroll hooks live in the pinned component itself, so they attach
   to its own element whenever it mounts. The page can start narrow (the
   list) and widen later, as in a side panel; a hook set up while the list
   showed would track nothing and the scene would never move. */
function Decisions() {
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  return reduce || narrow ? <DecisionsList /> : <DecisionsPinned />;
}

function DecisionsPinned() {
  const root = useContext(CaseScrollRoot);
  const wrap = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: wrap, container: root ?? undefined, offset: ['start start', 'end end'] });
  const n = DECISIONS.length;
  const pos = useTransform(p, (v) => Math.min(n - 0.0001, Math.max(0, v * n)));
  const [k, setK] = useState(0);
  const [t, setT] = useState(0);
  useMotionValueEvent(pos, 'change', (v) => {
    const nk = Math.floor(v);
    const nt = v - nk;
    setK(nk);
    setT(nt);
  });
  const [side, setSide] = useState(false);
  const [cmd, setCmd] = useState<{ v: number; n: number } | null>(null);
  const d = DECISIONS[k];
  const STORY: [string, string][] = [
    ['Before', d.saw],
    ['After', d.chose],
  ];
  const lit = (i: number) => (i === 0 ? true : i === 1 ? t >= 0.3 : t >= 0.64);
  return (
    <div ref={wrap} className="relative" style={{ height: `${n * 210}svh` }}>
      <div className="sticky flex flex-col" style={{ top: PIN_TOP, height: `calc(100svh - ${PIN_TOP + 24}px)` }}>
        <div className="mb-8 flex gap-1.5" aria-hidden>
          {DECISIONS.map((x, i) => (
            <span key={x.n} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full rounded-full" style={{ background: ACCENT, width: i < k ? '100%' : i === k ? `${t * 100}%` : '0%' }} />
            </span>
          ))}
        </div>
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-12">
        {/* left: the story of this decision, filled in by the scroll */}
        <div className="flex min-h-0 flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={d.n}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col"
            >
              <p className="mb-2 text-sm tabular-nums text-white/40">Decision {d.n}</p>
              <h3 className="mb-8 text-[28px] font-semibold leading-[1.1] tracking-[-0.03em] text-white xl:text-[34px]">{d.title}</h3>
              <div className="grid gap-2.5" role="tablist" aria-label="Compare before and after">
                {STORY.map(([label, text], i) => {
                  const on = (i === 1) === side;
                  const tone = i === 0 ? '#FF8A8A' : ACCENT;
                  return (
                    <button
                      key={label}
                      type="button"
                      role="tab"
                      aria-selected={on}
                      onClick={() => setCmd({ v: i === 0 ? 100 : 0, n: Date.now() })}
                      className="rounded-2xl p-4 text-left transition-[background-color,box-shadow,opacity] duration-300 hover:bg-white/[0.06]"
                      style={{ background: on ? 'rgba(255,255,255,0.06)' : 'transparent', boxShadow: on ? `inset 3px 0 0 ${tone}` : 'inset 3px 0 0 rgba(255,255,255,0.08)', opacity: on ? 1 : 0.5 }}
                    >
                      <p className="mb-1 text-[18px] font-semibold" style={{ color: tone }}>
                        {label}
                      </p>
                      <p className="text-[16px] leading-snug text-white/85">{text}</p>
                    </button>
                  );
                })}
                <p className="pl-4 text-[13px] text-white/35">Click one, or drag the handle on the screen.</p>
              </div>
              {/* the reason, set apart as the conclusion */}
              <motion.blockquote
                className="mt-8 rounded-2xl p-5"
                animate={{ opacity: lit(2) ? 1 : 0, y: lit(2) ? 0 : 14 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                style={{ background: 'rgba(139,133,255,0.10)', boxShadow: `inset 3px 0 0 ${ACCENT}` }}
              >
                <p className="mb-1.5 text-[16px] font-semibold" style={{ color: ACCENT }}>
                  Why we kept it
                </p>
                <p className="text-[20px] font-semibold leading-snug text-white">{d.kept}</p>
              </motion.blockquote>
            </motion.div>
          </AnimatePresence>
        </div>
        {/* right: the screen, compared at a seam the scroll moves and you can drag */}
        <div className="flex min-h-0 flex-col">
          <Compare d={d} auto={100 - Math.min(1, Math.max(0, (t - 0.3) / 0.3)) * 100} reset={`${d.n}-${t < 0.3 ? 0 : t < 0.64 ? 1 : 2}`} cmd={cmd} onSide={setSide} />
        </div>
      </div>
      </div>
    </div>
  );
}

/* the earlier design and the shipped one, split at a seam. The scroll
   sweeps the seam across; drag the handle or tap a tag to take over,
   until the scroll moves on to the next part */
function Compare({ d, auto, reset, cmd, onSide }: { d: Decision; auto: number; reset: string; cmd: { v: number; n: number } | null; onSide: (after: boolean) => void }) {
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
    const A = 1180 / ((d.canvasH ?? 700) + 42);
    const ro = new ResizeObserver(([e]) => {
      const { width: W, height: H } = e.contentRect;
      const bw = Math.min(W, H * A);
      setSize({ w: bw, h: bw / A });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [d.canvasH]);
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
  const tag = 'absolute bottom-4 rounded-full px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap shadow-[0_6px_16px_-6px_rgba(0,0,0,0.6)] transition-transform hover:scale-105';
  return (
    <figure className="flex min-h-0 w-full flex-1 flex-col">
      <div ref={room} className="relative min-h-0 w-full flex-1">
      <div className="absolute inset-0 flex items-start justify-center">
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
          <div className="absolute inset-0 overflow-hidden rounded-[16px] border border-white/10 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)]">
          <div className="pointer-events-none absolute inset-0" role="img" aria-label={d.afterCap}>
            {d.after}
          </div>
          <motion.div className="pointer-events-none absolute inset-0 bg-[#141414]" style={{ clipPath: clip }} role="img" aria-label={d.before?.cap ?? d.beforeNote}>
            {d.before ? (
              <img src={d.before.img} alt="" className="block h-full w-full object-cover object-top" />
            ) : (
              <div className="grid h-full place-items-center p-10">
                <p className="max-w-[28ch] text-center text-xl leading-snug text-white/50">{d.beforeNote}</p>
              </div>
            )}
          </motion.div>
          </div>
          <motion.div data-handle className="absolute inset-y-0 -ml-5 w-10" style={{ left }}>
            <span className="absolute inset-y-0 left-1/2 -ml-px bg-white shadow-[0_0_12px_rgba(0,0,0,0.35)] transition-[width] duration-200" style={{ width: dragging ? 3 : 2 }} />
            <motion.button data-tag type="button" onClick={() => take(100)} className={`${tag} right-[calc(50%+10px)] bg-[#0F0F12] text-white`} style={{ opacity: beforeTag }}>
              Before
            </motion.button>
            <motion.button data-tag type="button" onClick={() => take(0)} className={`${tag} left-[calc(50%+10px)] text-[#120F33]`} style={{ opacity: afterTag, background: ACCENT }}>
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
              className={`absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#120F33] shadow-[0_6px_20px_-4px_rgba(0,0,0,0.5),0_0_0_4px_rgba(255,255,255,0.25)] transition-transform duration-200 hover:scale-110 ${dragging ? 'scale-[1.2]' : ''} focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B85FF]`}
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

/* ── Process, pinned and scrubbed ──
   Like the Problem and Before and after scenes, the stage holds still
   and the scroll does the work, continuously: the line on the left fills
   as you go, each step's words come in with the scroll, and its picture
   rises into place while the last one leaves. Nothing jumps on a
   threshold, so every bit of scroll moves something. Phones, short
   screens and reduced motion keep the stepped list. */
function ProcessScene() {
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  return reduce || narrow ? (
    <ScrollSteps steps={PROCESS.map((x, i) => ({ ...x, visual: PROCESS_VISUALS[i] }))} accent={ACCENT} label="Process steps" />
  ) : (
    <ProcessPinned />
  );
}

function ProcessPinned() {
  const root = useContext(CaseScrollRoot);
  const wrap = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: wrap, container: root ?? undefined, offset: ['start start', 'end end'] });
  const n = PROCESS.length;
  const pos = useTransform(p, (v) => Math.min(n - 0.0001, Math.max(0, v * n)));
  const [k, setK] = useState(0);
  useMotionValueEvent(pos, 'change', (v) => setK(Math.floor(v)));
  return (
    <div ref={wrap} className="relative" style={{ height: `${n * 120}svh` }}>
      <div className="sticky flex flex-col" style={{ top: PIN_TOP, height: `calc(100svh - ${PIN_TOP + 24}px)` }}>
        <div className="mx-auto mb-8 flex w-full max-w-[820px] items-center gap-5 text-sm text-white/40">
          <span className="tabular-nums">
            <span className="text-white">{String(k + 1).padStart(2, '0')}</span> / {String(n).padStart(2, '0')}
          </span>
          <div className="flex flex-1 gap-1.5" aria-hidden>
            {PROCESS.map((x, i) => (
              <Seg key={x.t} i={i} pos={pos} />
            ))}
          </div>
        </div>
        <div className="relative min-h-0 flex-1">
          {PROCESS.map((x, i) => (
            <ProcessStep key={x.t} i={i} pos={pos} on={i === k} t={x.t} d={x.d} visual={PROCESS_VISUALS[i]} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Seg({ i, pos }: { i: number; pos: MotionValue<number> }) {
  const f = useTransform(pos, [i, i + 1], [0, 1]);
  return (
    <span className="h-[2px] flex-1 overflow-hidden bg-white/12">
      <motion.span className="block h-full origin-left" style={{ background: ACCENT, scaleX: f }} />
    </span>
  );
}

/* one step: its statement in big type, written in by the scroll, then
   the detail and the picture. The step leaves upward as the next arrives */
function ProcessStep({ i, pos, on, t, d, visual }: { i: number; pos: MotionValue<number>; on: boolean; t: string; d: string; visual: ReactNode }) {
  const first = i === 0;
  const last = i === PROCESS.length - 1;
  const at = [i, i + 0.1, i + 0.82, i + 0.92];
  const opacity = useTransform(pos, at, [first ? 1 : 0, 1, 1, last ? 1 : 0]);
  const y = useTransform(pos, at, [first ? 0 : 60, 0, 0, last ? 0 : -60]);
  const restO = useTransform(pos, [i + 0.12, i + 0.26], [first ? 1 : 0, 1]);
  const restY = useTransform(pos, [i + 0.12, i + 0.26], [first ? 0 : 24, 0]);
  const words = t.split(' ');
  return (
    <motion.div className="absolute inset-0 flex flex-col items-center text-center" style={{ opacity, y, pointerEvents: on ? 'auto' : 'none' }} aria-hidden={!on}>
      <h3 className="mb-7 max-w-[24ch] text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-white xl:text-[52px]" aria-label={t}>
        {words.map((w, j) => (
          <ScrubWord key={j} pos={pos} at={i + 0.03 + (j / words.length) * 0.14} first={first}>
            {w}
          </ScrubWord>
        ))}
      </h3>
      <motion.div className="flex min-h-0 w-full max-w-[820px] flex-1 flex-col" style={{ opacity: restO, y: restY }}>
        <div className="min-h-0 flex-1 overflow-hidden rounded-[18px] text-left">{visual}</div>
        <p className="mt-4 text-[17px] text-white/60">{d}</p>
      </motion.div>
    </motion.div>
  );
}

/* a word of a statement, from blurred to sharp as the scroll reaches it */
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

function useNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const m = window.matchMedia('(max-width: 1023px), (max-height: 640px)');
    const on = () => setNarrow(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return narrow;
}

/* ── Screens gallery: every screen in the same frame ── */
const shot = (node: ReactNode, active: 'dashboard' | 'strategies' | 'products' | 'yours' = 'strategies', url?: string): Screen => (w) => (
  <div style={{ width: w, pointerEvents: 'none' }}>
    <DesktopFrame canvasH={700} active={active} url={url}>
      {node}
    </DesktopFrame>
  </div>
);
const live: Screen = (w, on) => (
  <div style={{ width: w, pointerEvents: 'none' }}>
    <SampoLoop playing={on} />
  </div>
);
const G = {
  understand: shot(<UnderstandView />),
  sim: shot(<SimulationView />),
  coach: shot(<SimulationView coach />),
  preview: shot(<PreviewView interactive={false} />),
  confirm: shot(<PreviewView interactive={false} stage="confirm" />),
  strategies: shot(<StrategiesView />, 'yours', 'app.sampo.ai/your-strategies'),
  monitor: shot(<MonitorView />, 'yours', 'app.sampo.ai/strategies/returning-visitor/results'),
  winner: shot(<MonitorView initialWinner />, 'yours', 'app.sampo.ai/strategies/returning-visitor/results'),
  detail: shot(<LiveStrategyView />, 'yours', 'app.sampo.ai/strategies/returning-visitor'),
  reverse: shot(<ReverseView />, 'yours', 'app.sampo.ai/strategies/returning-visitor'),
  product: shot(<ProductView />, 'products', 'app.sampo.ai/products/watch-series-7'),
  dashboard: shot(<DashboardView />, 'dashboard', 'app.sampo.ai/dashboard'),
};
const SCREENS: Screen[][] = [
  [G.understand, G.monitor, G.product],
  [G.sim, live, G.detail],
  [G.dashboard, G.coach, G.strategies],
  [G.confirm, G.reverse, G.winner],
  [G.preview, G.product, G.understand],
  [G.detail, G.dashboard, G.sim],
];

export function SampoCaseStudy({ onBack, onNext }: CaseStudyComponentProps) {
  return (
    <CaseShell chapters={CHAPTERS} metaLine="Sampo AI · Pricing" onBack={onBack} onNext={onNext} resetKey="sampo-ai-pricing" pillId="sampo-tab-pill">
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-24">
        {/* ── 01 OVERVIEW ── */}
        <span aria-hidden data-tint="#0A0A0A" />
        <ChapterTitle total="VII" chapter={CHAPTERS[0]} />
        <section id="overview" className="mb-32 scroll-mt-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
            <CaseIntro
              meta={[
                ['Company', 'Sampo AI'],
                ['Role', 'Product Design Consultant (Contract)'],
                ['Year', 'Nov 2024 to Dec 2025'],
                ['Worked with', 'Product, data and engineering'],
              ]}
              glance={{ problem: "Merchants wouldn’t hand their prices to an AI they couldn’t see into.", role: "I led the design team as a consultant: got product, data and engineering to agree on one plan, built the prototype with Claude, and tested it with the team.", result: "Five flows, a dashboard and a tested prototype handed to engineering, with the components and rules to keep building." }}
              title="Helping store owners trust an AI that sets their prices."
            >
              <p>
                Sampo AI sets prices for online stores in Saudi Arabia. A merchant picks a pricing strategy, like an offer for
                returning visitors, and the engine changes prices on its own.
              </p>
            </CaseIntro>
            <CaseFilm
              src={FILM}
              poster={POSTER}
              vertical={{ src: FILM.replace('.mp4', '-vertical.mp4'), poster: POSTER.replace('.webp', '-vertical.webp') }}
              length="1:12"
              accent={ACCENT}
              buttonTint="#4338CA"
              background="#0E0A2E"
              fallback={<SampoLoop style={{ width: 640 }} />}
              decor="AI pricing"
              ticker={['Explainable', 'Previewable', 'Reversible', 'Sampo AI', 'SAR 289']}
            />
          </motion.div>
        </section>

        {/* ── 02 PROBLEM ── */}
        <span aria-hidden data-tint="#100C33" />
        <ChapterTitle total="VII" chapter={CHAPTERS[1]} tone="red" />
        <section id="problem" className="mb-32 scroll-mt-24">
          <FocusWords text="Merchants didn’t turn the engine on, because they couldn’t see what it would do to their prices." className="text-white text-3xl md:text-5xl font-semibold leading-[1.1] tracking-tight max-w-4xl mb-4" />
          <Converge />
        </section>


        {/* ── 04 PROCESS ── */}
        <span aria-hidden data-tint="#0A0A0A" />
        <ChapterTitle total="VII" chapter={CHAPTERS[2]} tone="teal" />
        <section id="process" className="mb-32 scroll-mt-24">
          <ProcessScene />
        </section>

        {/* ── 05 DECISIONS ── */}
        <span aria-hidden data-tint="#0A0A0A" />
        <ChapterTitle total="VII" chapter={CHAPTERS[3]} tone="teal" />
        <section id="decisions" className="mb-32 scroll-mt-24">
          <Decisions />
        </section>
      </div>

      {/* ── 06 SCREENS ── full width, like the Sary gallery */}
      <div className="max-w-6xl mx-auto px-6">
        <span aria-hidden data-tint="#100C33" />
        <ChapterTitle total="VII" chapter={CHAPTERS[4]} />
        <FocusWords text="The main screens" className="text-white text-3xl md:text-5xl font-semibold tracking-[-0.03em] mb-10 max-w-3xl" />
      </div>
      <section id="screens" className="mb-32 scroll-mt-24">
        <MarqueeGallery columns={SCREENS} aspect={1180 / 740} layout={desktopLayout} label="The Sampo dashboard screens, scrolling in columns" />
      </section>

      <div className="max-w-6xl mx-auto px-6 pb-24">
        {/* ── 07 FLOWS ── */}
        <span aria-hidden data-tint="#0A0A0A" />
        <ChapterTitle total="VII" chapter={CHAPTERS[5]} tone="teal" />
        <section id="flows" className="mb-32 scroll-mt-24">
          <FlowsScene />
        </section>

        {/* ── 08 DASHBOARD ── */}
        <span aria-hidden data-tint="#0A0A0A" />
        <ChapterTitle total="VII" chapter={CHAPTERS[6]} />
        <section id="dashboard" className="mb-16 scroll-mt-24">
          <Dashboard />
          <p className="mt-10 text-white/40 text-sm">Figures on the screens are sample data from the design boards.</p>
        </section>

      </div>
    </CaseShell>
  );
}
