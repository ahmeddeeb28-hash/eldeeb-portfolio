import { motion, AnimatePresence, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CaseShell, CaseScrollRoot } from './_shared/CaseShell';
import { ChapterTitle } from './_shared/ChapterTitle';
import { CaseIntro } from './_shared/CaseLayout';
import { CaseFilm, reveal } from './_shared/CaseBits';
import { ScrollSteps } from './_shared/ScrollSteps';
import { AgreedVisual, DiagnosisVisual, FixesVisual, PrototypeVisual, RulesVisual } from './sampo/ProcessVisuals';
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
    t: 'Shared the diagnosis with the other teams',
    d: 'I walked product, data and engineering through the problem as one story: the engine worked, but merchants could not see how it decided.',
    out: ['Problem board', 'Trust ladder'],
  },
  {
    t: 'Agreed the feature, its use and its impact',
    d: 'Before any screen was final we agreed what the feature does, how a merchant uses it day to day, and how we would know it worked.',
    out: ['Feature scope', 'Adoption', 'Impact metrics'],
  },
  {
    t: 'Built the prototype with AI',
    d: 'I built the clickable prototype with Claude: every flow, the mode selector and the dashboard as working screens. It is the prototype you can use on this page.',
    out: ['Claude', 'Working prototype', 'All five flows'],
  },
  {
    t: 'Tested it and fed back',
    d: 'We tested the prototype flow by flow with the team. Every round of feedback became a named fix, so the design changed for a reason we could point to.',
    out: ['Team feedback', 'Fix list'],
  },
  {
    t: 'Handed over screens and the rules behind them',
    d: 'The team kept building with four components, one status chip and four placement rules for every pop-up.',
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
const PROCESS_VISUALS = [
  <DiagnosisVisual
    key="d"
    problems={PROBLEMS.map((p) => p.k)}
    rungs={RUNGS.map((r) => r.t)}
    // opaque logic → Understand; one-way door → Preview, Commit, Reverse; silent → Monitor
    answers={[[0], [1, 2, 4], [3]]}
  />,
  <AgreedVisual
    key="a"
    cols={[
      { k: 'Feature', items: ['Read', 'Preview in 3 modes', 'Test', 'Undo'], full: AGREED[0][1] },
      { k: 'Adoption', items: ['Activation rate', 'Time to first strategy'], full: AGREED[1][1] },
      { k: 'Impact', items: ['Revenue lift', 'Profit lift', '7-day disable rate'], full: AGREED[2][1] },
    ]}
  />,
  <PrototypeVisual key="p" />,
  <FixesVisual key="f" fixes={AUDIT.slice(0, 3)} />,
  <RulesVisual key="r" rules={RULES} />,
];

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
    <>
      <FocusWords text="The dashboard shows four numbers first, then revenue, Sampo’s share and profit." className="text-white text-2xl md:text-4xl font-semibold tracking-[-0.03em] max-w-2xl mb-6" />
      <FocusFilm scenes={[{ node: <DashboardView />, active: 'dashboard', url: 'app.sampo.ai/dashboard' }]} steps={DASH_STEPS} h={780} accent={ACCENT} />
    </>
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
    saw: 'Merchants think in goals, like winning back someone who looked twice. Every slider was a call they could not judge, so they made none.',
    chose: 'Named strategies, each saying when it acts, what it does and the result. The settings moved behind a mode, where Sampo sets them from the store’s data.',
    kept: 'Merchants could choose by goal, and nothing was lost: Sampo still set the details from the store’s own data.',
    after: frame(<UnderstandView />),
    afterCap: 'After: each strategy is explained before the merchant is asked for anything.',
  },
  {
    n: '02',
    title: 'Run a real test instead of promising a number.',
    before: { img: '/images/case-studies/sampo/iteration-toggle.webp', cap: 'Before: one Enable switch and a single forecast of +28% revenue and +47% profit.' },
    saw: 'One number reads as a promise the engine can’t keep. One switch makes trying it feel permanent, so doing nothing stayed the safest choice.',
    chose: 'Three modes previewed against the store today, then a 21-day A/B test on real traffic that picks the winner. The forecast became a range, the switch became a trial.',
    kept: 'The store’s own traffic settles the question, so merchants don’t have to believe a forecast, and trying it no longer feels permanent.',
    after: frame(<PreviewView interactive={false} />, 'strategies', undefined, 830),
    canvasH: 830,
    afterCap: 'After: Careful, Balanced and High Impact, each previewed against the store before anything goes live.',
  },
  {
    n: '03',
    title: 'Show the strategy’s status wherever it acts.',
    beforeNote: 'Before: once a strategy went live, nothing in the store showed it was running, or whether it was working.',
    saw: 'After launch the strategy went silent. Nothing told the merchant whether it was working, or where it was touching their store.',
    chose: 'One status chip and one result that follow the strategy: on the dashboard, on the strategy itself, and on every product it prices.',
    kept: 'Merchants see whether a strategy is working wherever they already are, without a separate reports page to find.',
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
              ['Why?', d.kept],
            ].map(([k, v], i) =>
              i === 2 ? (
                <div key={k} className="rounded-2xl p-5 text-[#120F33]" style={{ background: ACCENT }}>
                  <dt className="mb-1 text-2xl font-bold tracking-[-0.02em]">{k}</dt>
                  <dd className="font-medium leading-relaxed">{v}</dd>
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
    setK(Math.floor(v));
    setT(v - Math.floor(v));
  });
  const d = DECISIONS[k];
  const lines: [string, string][] = [
    ['The problem', d.saw],
    ['What I changed', d.chose],
  ];
  const shown = t < 0.22 ? 1 : 2;
  return (
    <div ref={wrap} className="relative" style={{ height: `${n * 170}svh` }}>
      <div className="sticky flex flex-col" style={{ top: PIN_TOP, height: `calc(100svh - ${PIN_TOP + 24}px)` }}>
        <div className="mb-5 flex items-center gap-2" aria-hidden>
          {DECISIONS.map((x, i) => (
            <span key={x.n} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full rounded-full" style={{ background: ACCENT, width: `${i < k ? 100 : i > k ? 0 : t * 100}%` }} />
            </span>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={d.n}
            className="flex min-h-0 flex-1 flex-col"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-5 flex items-baseline gap-4">
              <span className="text-2xl font-semibold tabular-nums" style={{ color: ACCENT }}>
                {d.n}
              </span>
              <h3 className="text-2xl font-semibold tracking-[-0.02em] text-white xl:text-[34px]">{d.title}</h3>
            </div>
            <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-8">
              <dl className="flex flex-col gap-5">
                {lines.map(([label, text], i) => (
                  <motion.div
                    key={label}
                    initial={false}
                    animate={{ opacity: i < shown ? 1 : 0.18, filter: i < shown ? 'blur(0px)' : 'blur(3px)' }}
                    transition={{ duration: 0.4 }}
                  >
                    <dt className="mb-1.5 text-xs text-white/45">{label}</dt>
                    <dd className="text-base leading-relaxed text-white/80 xl:text-[17px]">{text}</dd>
                  </motion.div>
                ))}
              </dl>
              <Wipe d={d} t={t} />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* the earlier design, with the shipped screen wiping across it */
function Wipe({ d, t }: { d: Decision; t: number }) {
  const w = Math.min(1, Math.max(0, (t - 0.22) / 0.33)); // 0 → 1 while "What I changed" lands
  const after = w > 0.5;
  const why = t >= 0.6;
  // fit a box with the shipped screen's shape into whatever room is left
  const room = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = room.current;
    if (!el) return;
    const A = 1180 / ((d.canvasH ?? 700) + 42); // the shipped screen's shape: canvas plus the window bar
    const ro = new ResizeObserver(([e]) => {
      const { width: W, height: H } = e.contentRect;
      const bw = Math.min(W, (H - 44) * A); // leave room for the caption under it
      setBox({ w: bw, h: bw / A });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [d.canvasH]);
  return (
    <figure className="flex min-h-0 min-w-0 flex-col">
      <div ref={room} className="relative min-h-0 flex-1">
        <div className="absolute inset-0 flex flex-col items-start">
          <motion.div
            className="relative rounded-[14px]"
            style={{ width: box.w, height: box.h }}
            initial={false}
            animate={why ? { x: [0, -7, 6, -3, 0], rotate: [0, -0.4, 0.3, 0] } : { x: 0, rotate: 0 }}
            transition={{ duration: 0.38, delay: why ? 0.12 : 0 }}
          >
            <div className="absolute inset-0 overflow-hidden rounded-[14px]">
            <div className="absolute inset-0 overflow-hidden rounded-[14px] border border-white/10 bg-white/[0.03]">
              {d.before ? (
                <img src={d.before.img} alt={d.before.cap} className="block h-full w-full object-cover object-top opacity-80 grayscale-[35%]" />
              ) : (
                <div className="grid h-full place-items-center p-10">
                  <p className="max-w-[26ch] text-center text-xl leading-snug text-white/45">{d.beforeNote}</p>
                </div>
              )}
            </div>
            <div className="absolute inset-0 overflow-hidden rounded-[14px]" style={{ clipPath: `inset(0 0 0 ${(1 - w) * 100}%)` }}>
              <div className="origin-top-left">{d.after}</div>
            </div>
            {w > 0 && w < 1 && (
              <span aria-hidden className="absolute inset-y-0 w-[2px] rounded-full" style={{ left: `${(1 - w) * 100}%`, background: ACCENT }} />
            )}
            <span className="absolute bottom-3 left-3 rounded-full bg-black/75 px-3 py-1 text-xs text-white">{after ? 'After' : 'Before'}</span>
            </div>
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[14px] bg-black"
              initial={false}
              animate={{ opacity: why ? 0.35 : 0 }}
              transition={{ duration: 0.25 }}
            />
            <AnimatePresence>
              {why && (
                <motion.div
                  key="why"
                  role="note"
                  className="absolute bottom-6 -right-5 w-[min(340px,62%)] rounded-[20px] p-6 text-[#120F33] shadow-[0_28px_60px_-18px_rgba(0,0,0,0.75)]"
                  style={{ background: ACCENT, transformOrigin: '85% 100%' }}
                  initial={{ opacity: 0, scale: 0.35, rotate: -10, y: 40 }}
                  animate={{ opacity: 1, scale: 1, rotate: -2.5, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: 20, transition: { duration: 0.18 } }}
                  transition={{ type: 'spring', stiffness: 520, damping: 17, mass: 0.9 }}
                >
                  <p className="mb-2 text-[40px] font-bold leading-none tracking-[-0.04em]">Why?</p>
                  <p className="text-base font-medium leading-snug xl:text-[17px]">{d.kept}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
          <figcaption className="mt-3 text-sm leading-snug text-white/60" style={{ maxWidth: box.w }}>
            {after ? d.afterCap : (d.before?.cap ?? d.beforeNote)}
          </figcaption>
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
  const fill = useTransform(p, [0, 1], [0, 1]);
  const [k, setK] = useState(0);
  useMotionValueEvent(pos, 'change', (v) => setK(Math.floor(v)));
  const go = (i: number) => {
    const el = wrap.current;
    const sc = root?.current;
    if (!el || !sc) return;
    const top = el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
    sc.scrollTo({ top: top + ((i + 0.35) / n) * (el.offsetHeight - sc.clientHeight), behavior: 'smooth' });
  };
  return (
    <div ref={wrap} className="relative" style={{ height: `${n * 110}svh` }}>
      <div
        className="sticky grid grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-8"
        style={{ top: PIN_TOP, height: `calc(100svh - ${PIN_TOP + 24}px)` }}
      >
        <ol className="relative flex flex-col justify-center gap-1 pl-6" aria-label="Process steps">
          <span aria-hidden className="absolute bottom-6 left-0 top-6 w-[2px] rounded-full bg-white/10" />
          <motion.span aria-hidden className="absolute bottom-6 left-0 top-6 w-[2px] origin-top rounded-full" style={{ background: ACCENT, scaleY: fill }} />
          {PROCESS.map((x, i) => (
            <li key={x.t}>
              <button type="button" onClick={() => go(i)} aria-current={i === k ? 'step' : undefined} className="block w-full py-3 text-left">
                <span className="mr-3 text-sm font-semibold tabular-nums" style={{ color: i <= k ? ACCENT : 'rgba(255,255,255,0.3)' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <motion.span
                  className="text-[17px] font-semibold leading-snug xl:text-lg"
                  initial={false}
                  animate={{ color: i === k ? '#FFFFFF' : i < k ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.3)' }}
                  transition={{ duration: 0.3 }}
                >
                  {x.t}
                </motion.span>
              </button>
            </li>
          ))}
        </ol>
        <div className="relative min-h-0">
          {PROCESS.map((x, i) => (
            <ProcessLayer key={x.t} i={i} pos={pos} on={i === k} d={x.d} out={x.out} visual={PROCESS_VISUALS[i]} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ProcessLayer({ i, pos, on, d, out, visual }: { i: number; pos: MotionValue<number>; on: boolean; d: string; out: string[]; visual: ReactNode }) {
  const first = i === 0;
  const last = i === PROCESS.length - 1;
  // in over the first fifth of its step, out over the last fifth: always moving with the scroll
  const at = [i - 0.02, i + 0.14, i + 0.82, i + 0.97];
  const opacity = useTransform(pos, at, [first ? 1 : 0, 1, 1, last ? 1 : 0]);
  const y = useTransform(pos, at, [first ? 0 : 70, 0, 0, last ? 0 : -50]);
  const scale = useTransform(pos, at, [first ? 1 : 0.94, 1, 1, last ? 1 : 0.97]);
  const words = d.split(' ');
  return (
    <motion.div className="absolute inset-0 flex flex-col" style={{ opacity, y, scale, pointerEvents: on ? 'auto' : 'none' }} aria-hidden={!on}>
      <div className="min-h-0 flex-1 overflow-hidden rounded-[22px] border border-white/10 bg-white/[0.03] p-4">{visual}</div>
      <p className="mt-5 max-w-3xl text-[17px] leading-relaxed text-white xl:text-lg" aria-label={d}>
        {words.map((w, j) => (
          <Word key={j} pos={pos} at={i + 0.05 + (j / words.length) * 0.5} first={first}>
            {w}
          </Word>
        ))}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {out.map((o, j) => (
          <Chip key={o} pos={pos} at={i + 0.45 + j * 0.08} first={first}>
            {o}
          </Chip>
        ))}
      </div>
    </motion.div>
  );
}

/* one word of a step's line, brightening as the scroll reaches it */
function Word({ pos, at, first, children }: { pos: MotionValue<number>; at: number; first: boolean; children: string }) {
  const o = useTransform(pos, [at - 0.06, at], [first && at < 0.06 ? 1 : 0.15, 1]);
  return (
    <motion.span aria-hidden style={{ opacity: o }}>
      {children}{' '}
    </motion.span>
  );
}

function Chip({ pos, at, first, children }: { pos: MotionValue<number>; at: number; first: boolean; children: string }) {
  const o = useTransform(pos, [at - 0.06, at], [first && at < 0.06 ? 1 : 0, 1]);
  const y = useTransform(pos, [at - 0.06, at], [8, 0]);
  return (
    <motion.span style={{ opacity: o, y }} className="rounded-full border border-white/15 px-3 py-1 text-[13px] text-white/75">
      {children}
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
          <FocusWords text="How I ran it: agree on the goal, prototype it, then test it." className="text-white text-3xl md:text-5xl font-semibold tracking-[-0.03em] mb-10 max-w-3xl" />
          <ProcessScene />
        </section>

        {/* ── 05 DECISIONS ── */}
        <span aria-hidden data-tint="#0A0A0A" />
        <ChapterTitle total="VII" chapter={CHAPTERS[3]} tone="teal" />
        <section id="decisions" className="mb-32 scroll-mt-24">
          <FocusWords text="Three earlier designs, what I changed, and why we kept it." className="text-white text-3xl md:text-5xl font-semibold tracking-[-0.03em] mb-14 max-w-3xl" />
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
          <p className="text-white/55 text-base md:text-lg leading-relaxed max-w-2xl mb-10">
            The five questions merchants ask before they trust it, one flow each. This is the prototype I built with Claude: watch a flow, or click the screen and use it.
          </p>
          <Flows />
        </section>

        {/* ── 08 DASHBOARD ── */}
        <span aria-hidden data-tint="#0A0A0A" />
        <ChapterTitle total="VII" chapter={CHAPTERS[6]} />
        <section id="dashboard" className="mb-16 scroll-mt-24">
          <Dashboard />
          <p className="text-white/45 text-sm mb-5 mt-16">One status, everywhere</p>
          <div className="flex flex-wrap items-center gap-3 mb-16 rounded-[24px] bg-[#F6F5FB] p-5">
            {(['Not active', 'Pending activation', 'A/B testing', 'Active', 'Completed'] as const).map((st, i, a) => (
              <motion.span
                key={st}
                className="flex items-center gap-3"
                initial={{ opacity: 0, x: -8 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                <StatusChip s={st} />
                {i < a.length - 1 && <span className="text-[#9A97B3]">→</span>}
              </motion.span>
            ))}
          </div>
          <p className="text-white/45 text-[15px]">Figures on the screens are sample data from the design boards.</p>
        </section>

      </div>
    </CaseShell>
  );
}
