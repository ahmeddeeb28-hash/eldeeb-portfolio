import { motion } from 'motion/react';
import { CaseIntro, LeadStats, Takeaway, Learnings } from './_shared/CaseLayout';
import { BarChart3, History, MousePointerClick, MonitorPlay, Users } from 'lucide-react';
import { CaseShell } from './_shared/CaseShell';
import { ChapterTitle } from './_shared/ChapterTitle';
import { CaseFilm, UseCaseExplorer, reveal, type UseCase as BaseUseCase } from './_shared/CaseBits';
import { PinnedCompare, type CompareItem } from './_shared/ScrollStory';
import type { Chapter, CaseStudyComponentProps } from './_shared/types';
import { MarqueeGallery, type Screen } from './_shared/MarqueeGallery';
import { SaryCover } from './sary/SaryCover';
import { ProblemFilm } from './sary/ProblemFilm';
import { RetentionFunnel } from './sary/RetentionFunnel';
import { BannerWall, CampaignStage } from './sary/SaryCampaigns';
import { SaryAddAllLoop, SaryAddAllPlay, SaryPhone, type SaryState } from './sary/SaryPhone';

/* ── Sary · Buy Again Hub ────────────────────────────
   Repeat customers on Sary, the B2B grocery app. Sources: the
   Figma page "Buy Again Hub, Repeat Customers [EN]" (intro
   board, five screens, Before → After, the "Add all" motion
   K1 to K6) and the interactive prototype. Store, prices and
   orders on the screens are sample data.

   The results block keeps the figures from the earlier Sary
   case study. The film is public/videos/sary-buy-again-film.mp4;
   if it ever fails to load, the hero plays the "Add all"
   sequence live instead. */

const ACCENT = '#7DA2FF';
const FILM = '/videos/sary-buy-again-film.mp4';
const POSTER = '/images/case-studies/sary/film-poster.webp';

const CHAPTERS: Chapter[] = [
  { id: 'overview', num: '01', roman: 'I', label: 'Overview', beat: 'A home for stores that come back.' },
  { id: 'problem', num: '02', roman: 'II', label: 'Problem', beat: 'What was in the way.' },
  { id: 'compare', num: '03', roman: 'III', label: 'Before and after', beat: 'What changed on screen, and why it stayed.' },
  { id: 'funnel', num: '04', roman: 'IV', label: 'Funnel', beat: 'Where stores dropped off, and the gate.' },
  { id: 'screens', num: '05', roman: 'V', label: 'Screens', beat: 'Every screen, side by side.' },
  { id: 'cases', num: '06', roman: 'VI', label: 'Use Cases', beat: 'Each case and its design.' },
  { id: 'motion', num: '07', roman: 'VII', label: 'Motion', beat: 'Try Add all yourself.' },
  { id: 'campaigns', num: '08', roman: 'VIII', label: 'Campaigns', beat: 'The banner system around it.' },
  { id: 'impact', num: '09', roman: 'IX', label: 'Impact', beat: 'What changed.' },
];

const SIGNALS = [
  { k: 'Analytics', icon: BarChart3, t: '85% left after Confirm Order', d: 'The “You might also like” sidebar went unseen.' },
  { k: 'Session replays', icon: MonitorPlay, t: 'Suggestions didn’t fit', d: 'Owners hovered over them, then closed the app.' },
  { k: 'Segments', icon: Users, t: '60% irrelevant', d: 'Most of what café owners were shown didn’t apply to them.' },
  { k: 'Order history', icon: History, t: 'Same basket every week', d: 'The same few dozen products, usually on the same weekday.' },
];

const PAIRS: CompareItem[] = [
  {
    n: '01',
    title: 'Open on the usual basket, not on a campaign.',
    saw: 'A returning store landed on a campaign carousel and sponsored products, the same for every store.',
    chose: 'A Welcome back card with last week’s basket, Add all in one tap, and what’s running low.',
    kept: 'Returning stores aren’t browsing. The reorder starts on the first screen.',
    before: (w) => <SaryPhone state="deals" width={w} bare />,
    after: (w) => <SaryPhone state="home" width={w} bare />,
    beforeCap: 'Before: the discovery home with campaigns and sponsored products.',
    afterCap: 'After: the Welcome back card with the usual basket.',
  },
  {
    n: '02',
    title: 'Build the basket from the store’s own orders.',
    saw: 'Owners browsed the aisles or searched, adding the same items one by one every week.',
    chose: 'A hub built from the last 6 orders, with each item marked due today, in 2 days, or later.',
    kept: 'A store loses sales when a shelf runs empty, so the app says when, not only what.',
    before: (w) => <SaryPhone state="supermarket" width={w} bare />,
    after: (w) => <SaryPhone state="hub" width={w} bare />,
    beforeCap: 'Before: the supermarket aisle, item by item.',
    afterCap: 'After: the Buy Again hub with reorder timing.',
  },
];


type UseCase = BaseUseCase & { state: SaryState; live?: boolean };

const USE_CASES: UseCase[] = [
  {
    id: 'home',
    code: '01',
    title: 'Start from the usual',
    state: 'home',
    what: 'Returning stores land on a Welcome back card: last week’s basket, its total, Add all and Review. What’s running low sits right below.',
    why: 'Reordering should start on the first screen, not after a search.',
    shown: 'Stores with past orders',
    measured: 'Share of orders started from Buy Again',
  },
  {
    id: 'usual',
    code: '02',
    title: 'Restock in one tap',
    state: 'hub',
    live: true,
    what: 'The usual basket is built from the last 6 orders, with the quantities the store actually buys. One tap adds all 18 items.',
    why: 'A weekly chore becomes a quick decision: confirm, adjust, done.',
    shown: 'Every returning store',
    measured: 'Time from opening the app to checkout',
  },
  {
    id: 'low',
    code: '02',
    title: 'Know what’s running low',
    state: 'hub',
    what: 'Each item’s reorder cycle flags it as due today, due soon or later, so owners restock before the shelf is empty.',
    why: 'Running out costs a store sales. The app knows the cycle, so it should say when.',
    shown: 'Stores with a regular reorder pattern',
    measured: 'Repeat-order rate',
  },
  {
    id: 'review',
    code: '03',
    title: 'Review and swap',
    state: 'review',
    what: 'Quantities can be adjusted, price changes since last time are marked, and an out of stock item gets a same-size swap right in the list.',
    why: 'An out of stock item shouldn’t stop the whole order at checkout.',
    shown: 'Stores who tap Review',
    measured: 'Orders completed after a swap',
  },
  {
    id: 'order',
    code: '04',
    title: 'Reorder a past order',
    state: 'order',
    what: 'Open any past order, pick the lines to repeat, and see today’s prices. Unavailable items are skipped with a Notify me option.',
    why: 'Not every week is the usual. Sometimes it’s “last Sunday’s order, minus the tea”.',
    shown: 'Stores browsing past orders',
    measured: 'Reorders started from past orders',
  },
  {
    id: 'routine',
    code: '05',
    title: 'Make it a routine',
    state: 'routine',
    what: 'After adding, a sheet shows the savings and offers a weekly reminder on the store’s restock day. One toggle, and the basket is ready the night before.',
    why: 'This is the lever for repeat customers: one order turns into a weekly habit.',
    shown: 'Every store that adds its usual',
    measured: 'Reminders turned on, repeat-order rate',
  },
];

const RESULTS = [
  { v: '+28%', k: 'Repeat purchases' },
  { v: '+27%', k: 'Average order value' },
  { v: '+42%', k: 'Interaction with suggestions' },
  { v: '+20%', k: 'Auto-reorder habit' },
];


/* All the Buy Again screens for the marquee gallery. Neighbouring
   columns start on different screens; "Add all" plays live in two. */
const ph = (state: SaryState, slide?: number): Screen => (w) => <SaryPhone state={state} width={w} slide={slide} />;
const live: Screen = (w, on) => <SaryAddAllLoop width={w} playing={on} />;
const SCREENS: Screen[][] = [
  [ph('home'), ph('supermarket'), ph('review')],
  [ph('deals', 0), ph('hub'), live],
  [ph('routine'), ph('deals', 3), ph('order')],
  [live, ph('added'), ph('supermarket')],
  [ph('supermarket'), ph('home'), ph('deals', 4)],
  [ph('review'), ph('deals', 2), ph('hub')],
];

export function SaryCaseStudy({ onBack, onNext }: CaseStudyComponentProps) {
  return (
    <CaseShell
      chapters={CHAPTERS}
      metaLine="Sary · Buy Again Hub"
      onBack={onBack}
      onNext={onNext}
      resetKey="sary-repeat-customers"
      pillId="sary-tab-pill"
    >
      <div className="max-w-5xl mx-auto px-6 pt-16">
        <SaryCover />
        {/* ── 01 OVERVIEW ── */}
        <ChapterTitle chapter={CHAPTERS[0]} />
        <section id="overview" className="mb-24 scroll-mt-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <CaseIntro
              meta={[
                ['Company', 'Sary'],
                ['Role', 'Product Design Lead'],
                ['Year', '2023'],
              ]}
              glance={{ problem: "Store owners tapped 39 times to restock the same 18 items every week.", role: "Product Design Lead", result: "+28% repeat purchases and +27% order value." }}
              title="Restock in 3 taps, not 39."
            >
              <p>
                Sary is a B2B grocery marketplace in Saudi Arabia. Most store owners buy the same few dozen products every
                week, so I designed a Buy Again hub that turns that routine into one tap.
              </p>
            </CaseIntro>

            <CaseFilm
              src={FILM}
              poster={POSTER}
              vertical={{ src: FILM.replace('.mp4', '-vertical.mp4'), poster: POSTER.replace('.webp', '-vertical.webp') }}
              length="1:00"
              accent={ACCENT}
              buttonTint="#1D368D"
              background="#0b1022"
              fallback={<SaryAddAllLoop width={200} />}
              decor="Buy again"
              ticker={['Restock in one tap', 'Running low', 'Weekly routine', 'Sary', 'Al Amana Grocery · Riyadh']}
            />
          </motion.div>
        </section>

        {/* ── 02 PROBLEM ── */}
        <ChapterTitle chapter={CHAPTERS[1]} tone="red" />
        <section id="problem" className="mb-24 scroll-mt-24">
          {/* the whole problem in one view: the statement, and beside it the scene it describes */}
          <motion.div {...reveal} className="grid gap-8 md:gap-14 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-center mb-10">
            <div>
              <p className="text-[#FF8A8A] text-xs font-semibold mb-4">Problem statement</p>
              <p className="text-white text-2xl md:text-[34px] font-bold leading-[1.15] tracking-tight mb-4">
                Stores that order the same basket every week had to build it from scratch every time.
              </p>
              <p className="text-white/55 leading-relaxed">
                The first screen was built for discovery. Last Sunday’s 18 item order wasn’t on it.
              </p>
            </div>
            <div className="w-full max-w-[380px] mx-auto md:mx-0 md:justify-self-end">
              <ProblemFilm />
            </div>
          </motion.div>

          {/* the evidence, one line each */}
          <motion.dl
            {...reveal}
            className="grid grid-cols-2 md:grid-cols-4 gap-px overflow-hidden rounded-[20px] border border-white/[0.06] bg-white/[0.06]"
          >
            {SIGNALS.map((x) => (
              <div key={x.k} className="bg-[#0B0B0C] p-5">
                <dt className="flex items-center gap-2 text-white/40 text-xs font-semibold mb-3">
                  <span className="grid place-items-center w-7 h-7 rounded-lg bg-white/[0.06] text-white/75">
                    <x.icon className="w-3.5 h-3.5" strokeWidth={2} />
                  </span>
                  {x.k}
                </dt>
                <dd className="text-white font-semibold leading-snug">{x.t}</dd>
                <dd className="text-white/45 text-sm leading-snug mt-1">{x.d}</dd>
              </div>
            ))}
          </motion.dl>

        </section>

        {/* ── 03 BEFORE AND AFTER ── */}
        <ChapterTitle chapter={CHAPTERS[2]} tone="red" />
        <section id="compare" className="mb-32 scroll-mt-24">
          <PinnedCompare items={PAIRS} accent={ACCENT} aspect={390 / 844} device="phone" label="Change" />
        </section>

        {/* ── 04 FUNNEL ── */}
        <ChapterTitle chapter={CHAPTERS[3]} />
        <section id="funnel" className="mb-32 scroll-mt-24">
          <motion.div {...reveal} className="mb-10 max-w-3xl">
            <p className="text-white text-2xl md:text-[34px] font-bold leading-[1.15] tracking-tight mb-4">
              The gate wasn’t price or range. It was the basket.
            </p>
            <p className="text-white/60 text-lg leading-relaxed">
              Stores came back every week with the same list, and most of them still ordered once and didn’t return. Between
              knowing what to buy and buying it sat about 39 taps. Switch to Buy Again to see the gate open, or pick a step.
            </p>
          </motion.div>
          <motion.div {...reveal}>
            <RetentionFunnel />
          </motion.div>
        </section>

        {/* ── 04 SCREENS ── */}
        <ChapterTitle chapter={CHAPTERS[4]} />
      </div>
      <section id="screens" className="mb-32 scroll-mt-24">
        <MarqueeGallery columns={SCREENS} aspect={390 / 844} label="Sary screens in columns: Buy Again, Discover and the Supermarket aisle" />
      </section>
      <div className="max-w-5xl mx-auto px-6 pb-24">
        {/* ── 04 USE CASES ── */}
        <ChapterTitle chapter={CHAPTERS[5]} />
        <section id="cases" className="mb-32 scroll-mt-24">
          <UseCaseExplorer
            cases={USE_CASES}
            accent={ACCENT}
            renderPhone={(c) => (c.live ? <SaryAddAllLoop width={290} /> : <SaryPhone state={c.state} width={290} />)}
          />
        </section>

        {/* ── 05 MOTION ── */}
        <ChapterTitle chapter={CHAPTERS[6]} />
        <section id="motion" className="mb-32 scroll-mt-24">
          {/* framed as a playground, so it reads as something to try before anyone taps */}
          <motion.div
            {...reveal}
            className="rounded-[28px] border border-white/10 bg-[#111214] overflow-hidden"
          >
            <div className="flex items-center justify-between gap-4 px-5 md:px-7 py-4 border-b border-white/[0.06] bg-[#111214]/80">
              <span className="flex items-center gap-2.5 text-sm font-medium text-white whitespace-nowrap">
                <MousePointerClick className="w-4 h-4" style={{ color: ACCENT }} />
                Interactive prototype
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-[13px] font-medium text-white/75 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: ACCENT }} />
                Live<span className="hidden sm:inline"> · tap to try</span>
              </span>
            </div>
            <div className="flex justify-center px-4 py-10 md:py-16">
              <SaryAddAllPlay width={300} />
            </div>
          </motion.div>
        </section>

        {/* ── 06 CAMPAIGNS ── */}
        <ChapterTitle chapter={CHAPTERS[7]} />
        <section id="campaigns" className="scroll-mt-24">
          <motion.p {...reveal} className="max-w-2xl text-white/70 text-lg leading-relaxed mb-10">
            Buy Again sits inside Sary’s catalogue, and the catalogue runs on banners: brand launches, seasonal deals, cashback,
            coupons. These are twelve of them, rebuilt in English from the original Arabic files with the same art and grid.
          </motion.p>
          <motion.div {...reveal}>
            <CampaignStage />
          </motion.div>
        </section>
      </div>
      <div className="mt-10 mb-32">
        <BannerWall />
      </div>
      <div className="max-w-5xl mx-auto px-6 pb-24">
        {/* ── 07 IMPACT ── */}
        <ChapterTitle chapter={CHAPTERS[8]} />
        <section id="impact" className="mb-16 scroll-mt-24">
          <LeadStats lead={RESULTS[0]} note="The number this project was built to move." rest={RESULTS.slice(1)} accent={ACCENT} />
          <Learnings accent={ACCENT}>
            <p>
              Order history turned out to be the clearest research we had: the same stores, ordering the same basket, week
              after week. Since then I look at what people repeat before I design for what they might discover. Taking steps
              out of a routine people already have is often worth more than a new feature.
            </p>
          </Learnings>
          <Takeaway
            accent={ACCENT}
            deep="#1D368D"
            note="Next on Sary, we keep watching the repeat-order rate, time to checkout, and the share of orders that start from Buy Again."
          >
            Store owners were already reordering the same basket every week. The{' '}
            <span style={{ color: ACCENT }}>biggest win</span> wasn’t a bigger redesign: it was putting that basket first, one
            tap away.
          </Takeaway>
        </section>
      </div>
    </CaseShell>
  );
}
