import { motion } from 'motion/react';
import { CaseIntro, LeadStats, Takeaway, Learnings } from './_shared/CaseLayout';
import { MousePointerClick } from 'lucide-react';
import { CaseShell } from './_shared/CaseShell';
import { ChapterTitle } from './_shared/ChapterTitle';
import { CaseFilm, UseCaseExplorer, reveal, type UseCase as BaseUseCase } from './_shared/CaseBits';
import { PinnedCompare, type CompareItem, type StoryStep } from './_shared/ScrollStory';
import { chapterOf, spine } from './_shared/spine';
import type { CaseStudyComponentProps } from './_shared/types';
import { MarqueeGallery, type Screen } from './_shared/MarqueeGallery';
import { SaryCover } from './sary/SaryCover';
import { FocusWords } from './_shared/FocusWords';
import { ProblemSteps } from './_shared/ProblemSteps';
import { DiscoveryBoard, MissingBoard, OrdersBoard, SearchBoard } from './sary/ProblemStory';
import { Walk } from './_shared/Walk';
import { CycleBoard, FramesBoard, ReplayBoard, UnusualBoard } from './sary/ProcessStory';
import { FUNNEL_STAGES, RetentionFunnel } from './sary/RetentionFunnel';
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

const CHAPTERS = spine([
  ['overview', 'Overview', 'A home for stores that come back.'],
  ['problem', 'Problem', 'What was in the way.'],
  ['why', 'Why', 'Where the week broke.'],
  ['process', 'Process', 'How I got to one tap.'],
  ['solution', 'Solution', 'The Buy Again hub.'],
  ['why-this', 'Why this', 'What changed, and why it stayed.'],
  ['screens', 'Screens', 'Every screen, side by side.'],
  ['campaigns', 'Campaigns', 'The banner system around it.'],
  ['impact', 'Impact', 'What changed.'],
]);
const at = (id: string) => chapterOf(CHAPTERS, id);

// the problem as store owners met it, before any answer
const PROBLEM: StoryStep[] = [
  { t: 'Stores ordered the same basket every week.', d: 'The same few dozen products, usually on the same weekday.', visual: <OrdersBoard /> },
  { t: 'The first screen was built for discovery.', d: 'Campaigns and sponsored products, the same for every store.', visual: <DiscoveryBoard /> },
  { t: 'Every item was found again, one by one.', d: 'About 39 taps for 18 items they already knew.', visual: <SearchBoard /> },
  { t: 'Last week’s order was nowhere on screen.', d: 'Owners hovered over the suggestions, then closed the app. Most ordered once and didn’t come back.', visual: <MissingBoard /> },
];

// how the hub came together
const PROCESS: StoryStep[] = [
  { t: 'I started with the order history.', d: 'Stores reorder the same few dozen products, usually on the same weekday.', visual: <CycleBoard /> },
  { t: 'Session replays showed where owners gave up.', d: 'They hovered over the suggestions, then closed the app. The products didn’t match their kind of store.', visual: <ReplayBoard /> },
  { t: 'Then I designed for the weeks that aren’t usual.', d: 'An out of stock item shouldn’t stop the whole order at checkout.', visual: <UnusualBoard /> },
  { t: 'I worked out Add all frame by frame.', d: 'Adding 18 items at once only feels safe when owners watch their own products go in.', visual: <FramesBoard /> },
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
        <ChapterTitle chapter={at('overview')} />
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
        <ChapterTitle chapter={at('problem')} tone="red" />
        <section id="problem" className="mb-24 scroll-mt-24">
          <FocusWords text="Stores that order the same basket every week had to build it from scratch every time." className="text-white text-3xl md:text-5xl font-semibold leading-[1.1] tracking-tight max-w-4xl mb-16" />
          <ProblemSteps steps={PROBLEM} />
          <FocusWords text="The question I had to answer: why should a store rebuild a basket it already knows, every single week?" as="p" className="mt-16 text-white text-2xl md:text-[34px] font-semibold leading-[1.15] tracking-tight max-w-3xl" />
        </section>

        {/* ── 03 WHY ── */}
        <ChapterTitle chapter={at('why')} />
        <section id="why" className="mb-32 scroll-mt-24">
          <FocusWords text="The gate wasn’t price or range. It was the basket." className="text-white text-3xl md:text-5xl font-semibold leading-[1.1] tracking-tight max-w-4xl mb-6" />
          <p className="mb-12 max-w-3xl text-white/65 text-lg leading-relaxed">
            Between knowing what to buy and buying it sat about 39 taps. Follow one store through its week to see where it stops.
          </p>
          <Walk n={FUNNEL_STAGES} rest={<RetentionFunnel stage={2} />}>
            {(k) => <RetentionFunnel stage={k} />}
          </Walk>
        </section>

        {/* ── 04 PROCESS ── */}
        <ChapterTitle chapter={at('process')} />
        <section id="process" className="mb-32 scroll-mt-24">
          <ProblemSteps steps={PROCESS} accent={ACCENT} label="The process, step by step" />
        </section>

        {/* ── 05 SOLUTION ── */}
        <ChapterTitle chapter={at('solution')} />
        <section id="solution" className="mb-32 scroll-mt-24">
          <UseCaseExplorer
            cases={USE_CASES}
            accent={ACCENT}
            renderPhone={(c) => (c.live ? <SaryAddAllLoop width={290} /> : <SaryPhone state={c.state} width={290} />)}
          />
          <p className="mb-6 mt-24 text-white text-2xl md:text-[34px] font-semibold leading-[1.15] tracking-tight">Try Add all yourself.</p>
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

        {/* ── 06 WHY THIS ── */}
        <ChapterTitle chapter={at('why-this')} />
        <section id="why-this" className="mb-32 scroll-mt-24">
          <PinnedCompare items={PAIRS} accent={ACCENT} aspect={390 / 844} device="phone" label="Change" />
          <motion.div {...reveal} className="mb-10 mt-28 max-w-3xl">
            <p className="text-white text-2xl md:text-[34px] font-bold leading-[1.15] tracking-tight mb-4">The same week, with the basket ready.</p>
            <p className="text-white/60 text-lg leading-relaxed">Switch between before and with Buy Again, or pick a step.</p>
          </motion.div>
          <motion.div {...reveal}>
            <RetentionFunnel />
          </motion.div>
        </section>

        {/* ── 07 SCREENS ── */}
        <ChapterTitle chapter={at('screens')} />
      </div>
      <section id="screens" className="mb-32 scroll-mt-24">
        <MarqueeGallery columns={SCREENS} aspect={390 / 844} label="Sary screens in columns: Buy Again, Discover and the Supermarket aisle" />
      </section>
      <div className="max-w-5xl mx-auto px-6 pb-24">
        {/* ── 08 CAMPAIGNS ── */}
        <ChapterTitle chapter={at('campaigns')} />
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
        {/* ── 09 IMPACT ── */}
        <ChapterTitle chapter={at('impact')} />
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
