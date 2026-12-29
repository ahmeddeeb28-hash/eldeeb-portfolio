import { motion, AnimatePresence } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { CaseShell } from './_shared/CaseShell';
import { ChapterTitle } from './_shared/ChapterTitle';
import { CaseIntro, Takeaway, MyPart, Learnings } from './_shared/CaseLayout';
import { CaseFilm, reveal } from './_shared/CaseBits';
import { ScrollSteps } from './_shared/ScrollSteps';
import { AgreedVisual, DiagnosisVisual, FixesVisual, PrototypeVisual, RulesVisual } from './sampo/ProcessVisuals';
import type { Chapter, CaseStudyComponentProps } from './_shared/types';
import { FocusFilm, type FocusScene, type FocusStep } from './sampo/FocusFilm';
import { Converge, FocusWords, Struck } from './sampo/SampoMotion';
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
  { id: 'problem', num: '02', roman: 'II', label: 'Problem', beat: 'Why merchants didn’t turn it on.' },
  { id: 'concept', num: '03', roman: 'III', label: 'Approach', beat: 'Five questions, in the order merchants ask them.' },
  { id: 'process', num: '04', roman: 'IV', label: 'Process', beat: 'How I worked with the other teams.' },
  { id: 'decisions', num: '05', roman: 'V', label: 'Decisions', beat: 'Three earlier designs, and what I changed.' },
  { id: 'screens', num: '06', roman: 'VI', label: 'Screens', beat: 'The main screens.' },
  { id: 'flows', num: '07', roman: 'VII', label: 'Flows', beat: 'Try each flow in the prototype.' },
  { id: 'dashboard', num: '08', roman: 'VIII', label: 'Dashboard', beat: 'How a merchant sees the results.' },
];

const GLANCE: [string, string][] = [
  ['Product', 'An AI pricing engine for Saudi e-commerce stores'],
  ['Users', 'Merchants who run their own online store'],
  ['Worked with', 'Product, data and engineering'],
  ['Delivered', 'Five flows, a dashboard and a working prototype, plus 4 components and 4 pop-up rules'],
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
    out: ['Feature scope', 'Utilization', 'Impact metrics'],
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
type Decision = { n: string; was: string; title: string; before?: { img: string; cap: string }; saw: string; weighed: string; chose: string; after: ReactNode; afterCap: string };

const frame = (node: ReactNode, active: 'dashboard' | 'strategies' | 'products' | 'yours' = 'strategies', url?: string) => (
  <DesktopFrame canvasH={700} active={active} url={url}>
    {node}
  </DesktopFrame>
);

const DECISIONS: Decision[] = [
  {
    n: '01',
    was: 'Configure every setting',
    title: 'Pick a goal instead of setting up the engine.',
    before: { img: '/images/case-studies/sampo/iteration-params.webp', cap: 'Before: merchants set the engine’s own settings, from stock thresholds to markups of up to 900%.' },
    saw: 'Merchants think in goals, like winning back someone who looked twice. Every slider was a call they could not judge, so they made none.',
    weighed: 'Keep the controls and add help text, or hide the controls and lead with the goal.',
    chose: 'Named strategies, each saying when it acts, what it does and the result. The settings moved behind a mode, where Sampo sets them from the store’s data.',
    after: frame(<UnderstandView />),
    afterCap: 'After: each strategy is explained before the merchant is asked for anything.',
  },
  {
    n: '02',
    was: 'One forecast and an Enable switch',
    title: 'Run a real test instead of promising a number.',
    before: { img: '/images/case-studies/sampo/iteration-toggle.webp', cap: 'Before: one Enable switch and a single forecast of +28% revenue and +47% profit.' },
    saw: 'One number reads as a promise the engine can’t keep. One switch makes trying it feel permanent, so doing nothing stayed the safest choice.',
    weighed: 'A single forecast with a confidence note, or three paces shown as ranges and settled by a real test.',
    chose: 'Three modes previewed against the store today, then a 21-day A/B test on real traffic that picks the winner. The forecast became a range, the switch became a trial.',
    after: frame(<SimulationView />),
    afterCap: 'After: three modes compared against the store’s normal prices, then tested on real traffic.',
  },
  {
    n: '03',
    was: 'Quiet once it’s live',
    title: 'Show the strategy’s status wherever it acts.',
    saw: 'After launch the strategy went silent. Nothing told the merchant whether it was working, or where it was touching their store.',
    weighed: 'A separate reports page, or the same status and result shown wherever the strategy acts.',
    chose: 'One status chip and one result that follow the strategy: on the dashboard, on the strategy itself, and on every product it prices.',
    after: frame(<ProductView />, 'products', 'app.sampo.ai/products/watch-series-7'),
    afterCap: 'After: each product page shows which strategy and mode are changing its price.',
  },
];

function Decisions() {
  return (
    <div className="space-y-24">
      {DECISIONS.map((d) => (
        <motion.article key={d.n} {...reveal}>
          <p className="text-base md:text-lg mb-2 md:pl-[52px]">
            <Struck>{d.was}</Struck>
          </p>
          <div className="flex items-baseline gap-4 mb-6">
            <span className="font-semibold tabular-nums text-2xl" style={{ color: ACCENT }}>
              {d.n}
            </span>
            <h3 className="text-white text-2xl md:text-4xl font-semibold tracking-[-0.02em]">{d.title}</h3>
          </div>
          <dl className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10 mb-10">
            {[
              ['The problem', d.saw],
              ['The options', d.weighed],
              ['What I changed', d.chose],
            ].map(([k, v], i) => (
              <div key={k} className={i === 2 ? 'md:border-l md:pl-8' : ''} style={i === 2 ? { borderColor: `${ACCENT}55` } : undefined}>
                <dt className="text-xs mb-2" style={{ color: i === 2 ? ACCENT : 'rgba(255,255,255,0.4)' }}>
                  {k}
                </dt>
                <dd className={`leading-relaxed ${i === 2 ? 'text-white' : 'text-white/65'}`}>{v}</dd>
              </div>
            ))}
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
        <ChapterTitle total="VIII" chapter={CHAPTERS[0]} />
        <section id="overview" className="mb-32 scroll-mt-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
            <CaseIntro
              meta={[
                ['Company', 'Sampo AI'],
                ['Role', 'Product Design Consultant (Contract)'],
                ['Year', 'Nov 2024 to Dec 2025'],
              ]}
              glance={{ problem: "Merchants wouldn’t hand their prices to an AI they couldn’t see into.", role: "Design consultant, leading the design team", result: "Five flows, a dashboard and a prototype tested with the team, handed to engineering." }}
              title="Helping store owners trust an AI that sets their prices."
            >
              <p>
                Sampo AI sets prices for online stores in Saudi Arabia. A merchant picks a pricing strategy, like an offer for
                returning visitors, and the engine changes prices on its own.
              </p>
              <p>
                The engine worked, but merchants hesitated to hand it their prices. They couldn’t see why it would change a
                price, what it would do to their store, or how to take it back, so doing nothing felt safest.
              </p>
              <p>My job was to make every price change easy to understand, preview, test and undo, so merchants would turn the engine on.</p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-5 mt-4 pt-8 border-t border-white/10 text-base">
                {GLANCE.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-white/40 text-xs mb-1">{k}</dt>
                    <dd className="text-white/80 leading-snug">{v}</dd>
                  </div>
                ))}
              </dl>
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
          <MyPart
            accent={ACCENT}
            role="Product Design Consultant (Contract) at Sampo AI, Nov 2024 to Dec 2025"
            did={<p>I came in as a consultant and led the design team. I got product, data and engineering to agree on the feature and how we’d measure it, built the prototype with Claude, tested it with the team flow by flow, and handed over the rules to keep building with.</p>}
            calls={[
              { call: 'Explain each strategy before asking for anything', why: 'Merchants couldn’t see why the engine would change a price, or how it decided.' },
              { call: 'Let merchants choose how bold to be', why: 'Three modes, Careful, Balanced and High Impact, each previewed against the store before it goes live.' },
              { call: 'Name every action for what it does', why: 'Destructive is named and red, so “Keep strategy” or “Disable strategy” can’t be confused.', instead: '“Yes, Disable” next to “Yes, Cancel”.' },
            ]}
          />
        </section>

        {/* ── 02 PROBLEM ── */}
        <span aria-hidden data-tint="#100C33" />
        <ChapterTitle total="VIII" chapter={CHAPTERS[1]} tone="red" />
        <section id="problem" className="mb-32 scroll-mt-24">
          <FocusWords text="Merchants didn’t turn the engine on, because they couldn’t see what it would do to their prices." className="text-white text-3xl md:text-5xl font-semibold leading-[1.1] tracking-tight max-w-4xl mb-4" />
          <Converge />
        </section>

        {/* ── 03 CONCEPT ── */}
        <span aria-hidden data-tint="#100C33" />
        <ChapterTitle total="VIII" chapter={CHAPTERS[2]} tone="teal" />
        <section id="concept" className="mb-32 scroll-mt-24">
          <FocusWords text="I designed the product around five questions merchants ask before they trust it." className="text-white text-3xl md:text-5xl font-semibold tracking-[-0.03em] mb-10 max-w-3xl" />
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-end">
            {RUNGS.map((r, i) => (
              <motion.div
                key={r.n}
                initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }}
                whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: true, margin: '-10% 0px' }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4 }}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
                style={{ minHeight: 120 + i * 18 }}
              >
                <span className="block font-semibold tabular-nums text-3xl mb-2" style={{ color: ACCENT, opacity: 0.4 + i * 0.15 }}>
                  {r.n}
                </span>
                <span className="block text-white font-bold mb-1">{r.t}</span>
                <span className="block text-white/45 text-xs leading-snug">“{r.q}”</span>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── 04 PROCESS ── */}
        <span aria-hidden data-tint="#0A0A0A" />
        <ChapterTitle total="VIII" chapter={CHAPTERS[3]} tone="teal" />
        <section id="process" className="mb-32 scroll-mt-24">
          <FocusWords text="How I ran it: agree on the goal, prototype it, then test it." className="text-white text-3xl md:text-5xl font-semibold tracking-[-0.03em] mb-4 max-w-3xl" />
          <motion.p {...reveal} className="text-white/55 text-base md:text-lg leading-relaxed max-w-2xl mb-12">
            My job was to get product, data and engineering to one plan, and to prove it with something people could click.
          </motion.p>
          <ScrollSteps steps={PROCESS.map((p, i) => ({ ...p, visual: PROCESS_VISUALS[i] }))} accent={ACCENT} label="Process steps" />
        </section>

        {/* ── 05 DECISIONS ── */}
        <span aria-hidden data-tint="#0A0A0A" />
        <ChapterTitle total="VIII" chapter={CHAPTERS[4]} tone="teal" />
        <section id="decisions" className="mb-32 scroll-mt-24">
          <FocusWords text="Three earlier designs, the problem with each, and what I changed." className="text-white text-3xl md:text-5xl font-semibold tracking-[-0.03em] mb-4 max-w-3xl" />
          <motion.p {...reveal} className="text-white/55 text-base md:text-lg leading-relaxed max-w-2xl mb-14">
            Each earlier design asked merchants to do something they couldn’t. For each one: what it looked like, the problem, the options, and what shipped.
          </motion.p>
          <Decisions />
        </section>
      </div>

      {/* ── 06 SCREENS ── full width, like the Sary gallery */}
      <div className="max-w-6xl mx-auto px-6">
        <span aria-hidden data-tint="#100C33" />
        <ChapterTitle total="VIII" chapter={CHAPTERS[5]} />
        <FocusWords text="The main screens" className="text-white text-3xl md:text-5xl font-semibold tracking-[-0.03em] mb-4 max-w-3xl" />
        <motion.p {...reveal} className="text-white/55 text-base md:text-lg leading-relaxed max-w-2xl mb-10">
          Strategies, the A/B test, confirmation, results, a live strategy, products and the store dashboard. They share the same components, status labels and three mode colours.
        </motion.p>
      </div>
      <section id="screens" className="mb-32 scroll-mt-24">
        <MarqueeGallery columns={SCREENS} aspect={1180 / 740} layout={desktopLayout} label="The Sampo dashboard screens, scrolling in columns" />
      </section>

      <div className="max-w-6xl mx-auto px-6 pb-24">
        {/* ── 07 FLOWS ── */}
        <span aria-hidden data-tint="#0A0A0A" />
        <ChapterTitle total="VIII" chapter={CHAPTERS[6]} tone="teal" />
        <section id="flows" className="mb-32 scroll-mt-24">
          <p className="text-white/55 text-base md:text-lg leading-relaxed max-w-2xl mb-10">
            Every screen here is the prototype I built with Claude and tested with the team. Watch each flow, or click the screen and use it.
          </p>
          <Flows />
        </section>

        {/* ── 08 DASHBOARD ── */}
        <span aria-hidden data-tint="#0A0A0A" />
        <ChapterTitle total="VIII" chapter={CHAPTERS[7]} />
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

          <Learnings accent={ACCENT}>
            <p>
              Most of the work was getting agreement. Once product, data and engineering shared one plan and one way to
              measure it, each design decision could be tested against the same goal instead of argued from taste. With an AI
              that touches people’s prices, that shared definition of success mattered as much as the interface.
            </p>
          </Learnings>
          <Takeaway accent={ACCENT} deep="#2A1C8F" label="What made it work" note="Figures on the screens are sample data from the design boards.">
            <span style={{ color: ACCENT }}>Explain each strategy before asking for anything.</span> Show a range instead of one
            forecast. Make undoing easy. Show the same status everywhere.
          </Takeaway>
        </section>

      </div>
    </CaseShell>
  );
}
