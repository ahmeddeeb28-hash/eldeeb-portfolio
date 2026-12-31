import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CaseShell } from './_shared/CaseShell';
import { ChapterTitle } from './_shared/ChapterTitle';
import { CaseIntro, Takeaway, Learnings } from './_shared/CaseLayout';
import { reveal } from './_shared/CaseBits';
import { Section as ChapterSection } from './_shared/Section';
import { CaseScrollRoot } from './_shared/CaseShell';
import { PIN_TOP, PinnedSteps, useNarrow, type StoryStep } from './_shared/ScrollStory';
import { ListBoard, type Tone } from './_shared/Boards';
import { FocusWords } from './_shared/FocusWords';
import { ProblemSteps } from './_shared/ProblemSteps';
import { Walk } from './_shared/Walk';
import { chapterOf, spine } from './_shared/spine';
import type { CaseStudyComponentProps } from './_shared/types';

/* ── How I lead design teams ─────────────────────────
   A leadership playbook, not a company story: the principles,
   the rituals, the team shape, how objectives are set, and how
   people are hired and grown. Sary and Lobah appear only as the
   places it was proven. Each chapter is a heading, one sentence
   and one visual. Sources: the CV, Sary's design plan and review
   in Notion, and LinkedIn recommendations. */

const ACCENT = '#D4F03A'; // the lime from the illustrations
const DEEP = '#0343F8'; // their royal blue
const PANEL = '#0F1413';
const LINE = 'rgba(255,255,255,0.08)';

const CHAPTERS = spine([
  ['overview', 'Overview', 'How I lead.'],
  ['problem', 'Problem', 'What gets lost as a team grows.'],
  ['why', 'Why', 'What I hold to.'],
  ['process', 'Process', 'The rhythm, and three moments.'],
  ['solution', 'Solution', 'Shape, owners and one bar.'],
  ['why-this', 'Why this', 'Where it worked.'],
]);
const at = (id: string) => chapterOf(CHAPTERS, id);

const TONE: Tone = { bg: '#E9E7DF', ink: '#0B0B0B', sub: '#5C5A52', line: '#D5D2C6', on: DEEP, onInk: '#fff' };
const PROBLEM: StoryStep[] = [
  {
    t: 'Designers work in streams, not side by side.',
    d: 'Each one spends the day with a stream and its PM.',
    visual: <ListBoard tone={TONE} numbered={false} items={['Demand', 'Supply', 'Logistics'].map((t) => ({ t, tag: 'Designers + PM' }))} />,
  },
  {
    t: 'Shared goals drift.',
    d: 'When a goal belongs to everyone, no one moves it.',
    visual: <ListBoard tone={TONE} numbered={false} items={['Design impact', 'The design system', 'Growing the team'].map((t) => ({ t, tag: 'Who owns it?' }))} />,
  },
  {
    t: 'Each stream can end up with its own idea of good.',
    d: 'The team still has to ship one product.',
    visual: <ListBoard tone={TONE} numbered={false} items={['Storytelling', 'Rationale', 'Quality', 'Prioritisation'].map((t) => ({ t, tag: 'What’s the bar?' }))} />,
  },
];

const IMG = '/images/case-studies/leadership';

/* the three practices, told in words: the steps in order, then what
   actually happens in the room */
const PRACTICES: (StoryStep & { alt: string })[] = [
  {
    t: 'Making a priority actionable.',
    d: 'I put the problem and the goals on the table, we agree one focus, and it isn’t done until the work has an owner and a next step.',
    img: 'priority',
    alt: 'Making a priority actionable. Frame: bring the problem and goals into view. Choose: discuss the trade-off and agree the focus. Own: give the work an owner and a next step.',
  },
  {
    t: 'Turning critique into a decision.',
    d: 'The designer explains the choice behind the screens, we challenge it against the concern, never taste, and we write the decision down.',
    img: 'critique',
    alt: 'Turning critique into a decision. Show the reasoning, challenge the work, record the decision.',
  },
  {
    t: 'Coaching through the work.',
    d: 'I listen for the challenge behind the design, set up a chance to practise it on the next piece of work, then we reflect on it together.',
    img: 'coaching',
    alt: 'Coaching through the work. Listen, practise, reflect.',
  },
].map(({ img, alt, ...x }) => ({
  ...x,
  alt,
  visual: <img src={`${IMG}/${img}.webp`} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-contain" style={{ background: '#E9E7DF' }} />,
}));

function Section({ id, ...rest }: { id: string; title: string; lead: string; children: ReactNode }) {
  return <ChapterSection chapter={at(id)} {...rest} />;
}

/* a second or third part inside the same chapter */
function Part({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <div className="mb-28 md:mb-36">
      <motion.h3 {...reveal} className="max-w-3xl text-2xl font-semibold leading-[1.1] tracking-[-0.03em] text-white md:text-4xl">
        {title}
      </motion.h3>
      <motion.p {...reveal} className="mt-4 max-w-2xl text-base leading-relaxed text-white/55 md:text-lg">
        {lead}
      </motion.p>
      <div className="mt-10 md:mt-12">{children}</div>
    </div>
  );
}

const Panel = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-[28px] border p-5 md:p-10 ${className}`} style={{ background: PANEL, borderColor: LINE }}>
    {children}
  </div>
);

/* Polina's avatar pops out of the testimonial card as it scrolls into
   view: it grows from behind the card's edge, overshoots a little and
   settles with a slight tilt. Linked to the case study's own scroller. */
function PopAvatar({ target }: { target: RefObject<HTMLElement | null> }) {
  const reduced = useReducedMotion();
  const raw = useMotionValue(0);
  // after commit both refs exist: follow the case study's own scroller
  useEffect(() => {
    const el = target.current;
    if (!el) return;
    const scroller: HTMLElement | Window = (el.closest('.overflow-y-auto') as HTMLElement | null) ?? window;
    const update = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the card's top enters the bottom of the screen, 1 when it reaches the middle
      raw.set(Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.5))));
    };
    update();
    scroller.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      scroller.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [target, raw]);
  const p = useSpring(raw, { stiffness: 140, damping: 16, mass: 0.6 });
  // the chat head pops first, then its message bubble, like a Messenger head
  const scale = useTransform(p, [0.15, 0.6, 0.75], [0.2, 1.15, 1]);
  const y = useTransform(p, [0.15, 0.75], [60, 0]);
  const opacity = useTransform(p, [0.1, 0.3], [0, 1]);
  const bScale = useTransform(p, [0.6, 0.85, 1], [0.6, 1.04, 1]);
  const bOpacity = useTransform(p, [0.6, 0.8], [0, 1]);
  const bX = useTransform(p, [0.6, 1], [16, 0]);
  return (
    <div aria-hidden className="absolute z-10 -top-7 right-5 md:-top-9 md:right-12 flex items-end gap-2.5">
      <motion.div
        className="origin-bottom-right max-w-[230px] md:max-w-[280px] rounded-[20px] rounded-br-[6px] bg-white px-4 py-2.5 text-[13px] md:text-sm leading-snug text-[#0B0B0B]"
        style={{
          boxShadow: '0 12px 30px -10px rgba(0,0,0,0.45)',
          ...(reduced ? {} : { scale: bScale, opacity: bOpacity, x: bX }),
        }}
      >
        <span className="block text-[11px] font-semibold text-black/45 mb-0.5">Polina</span>
        acting as a true mentor in the process.
      </motion.div>
      <motion.span className="relative flex-none" style={reduced ? undefined : { scale, y, opacity }}>
        <img
          src="/images/people/polina.webp"
          alt=""
          width={60}
          height={60}
          className="w-[52px] h-[52px] md:w-[60px] md:h-[60px] rounded-full object-cover"
          style={{ boxShadow: '0 0 0 3px #fff, 0 14px 30px -8px rgba(0,0,0,0.55)' }}
        />
        <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#31A24C]" style={{ boxShadow: '0 0 0 2.5px #fff' }} />
      </motion.span>
    </div>
  );
}

/* ── 01 ───────────────────────────────────────────── */

/* ── 02 principles ─────────────────────────────────── */

const PRINCIPLES: [string, string][] = [
  ['One owner for every objective', 'Shared goals drift. A name next to each one keeps it moving.'],
  ['A rhythm people can rely on', 'Small, regular rituals beat big meetings. Everyone knows when work gets seen.'],
  ['One source of truth', 'One design system and one tool for design and engineering, so nothing is redrawn twice.'],
  ['Measure design, don’t assume it', 'Dashboards, session replays and usability scores decide what we fix next.'],
  ['Grow people on a clear bar', 'The same bar for hiring, feedback and promotion, written down.'],
];

/* `on` is the line the scroll has reached */
function Principles({ on }: { on?: number }) {
  return (
    <ol className="border-t" style={{ borderColor: LINE }}>
      {PRINCIPLES.map(([t, d], i) => (
        <li key={t} className="grid grid-cols-[44px_minmax(0,1fr)] md:grid-cols-[64px_minmax(0,1fr)_minmax(0,1.1fr)] gap-x-4 gap-y-1 py-6 border-b" style={{ borderColor: LINE }}>
          <span className="text-sm font-semibold tabular-nums pt-1" style={{ color: ACCENT }}>
            {String(i + 1).padStart(2, '0')}
          </span>
          <p className={`text-xl md:text-2xl font-semibold tracking-[-0.02em] leading-snug transition-colors duration-300 ${on === undefined || on === i ? 'text-white' : 'text-white/50'}`}>{t}</p>
          <p className={`leading-relaxed col-start-2 md:col-start-auto transition-colors duration-300 ${on === i ? 'text-white/85' : 'text-white/55'}`}>{d}</p>
        </li>
      ))}
    </ol>
  );
}

/* ── 03 rituals ──────────────────────────────────── */

type Ritual = { name: string; meta: string; input: string; output: string };
const CADENCES: { k: string; items: Ritual[] }[] = [
  {
    k: 'Day',
    items: [
      { name: 'Stand-up', meta: '15 min, whole team', input: 'Yesterday’s progress in Figma', output: 'Blockers raised the same day' },
      { name: 'Designer ↔ PM', meta: 'Each designer with their squad PM', input: 'Squad priorities', output: 'Scope agreed before design starts' },
    ],
  },
  {
    k: 'Week',
    items: [
      { name: 'Design review', meta: 'Team sync on work in progress', input: 'Work from every stream', output: 'One standard across streams' },
      { name: 'Design crit', meta: 'Open critique across squads', input: 'Flows ready for feedback', output: 'Stronger rationale before handoff' },
      { name: 'Production call', meta: 'With PMs and product leadership', input: 'What each squad is shipping', output: 'Priorities and trade-offs agreed' },
      { name: 'Design QA', meta: 'With engineering, on Jira', input: 'Built screens', output: 'Usability fixes before release' },
    ],
  },
  {
    k: 'Two weeks',
    items: [{ name: '1:1s', meta: 'With every designer', input: 'Growth, feedback, frustrations', output: 'A growth plan per person' }],
  },
  {
    k: 'Month',
    items: [
      { name: 'Session replays', meta: 'Watching real sessions together', input: 'Real sessions on core flows', output: 'UX issues added to the backlog' },
      { name: 'Retro', meta: 'Adjusted to project scale', input: 'What worked and what didn’t', output: 'Process changes for next month' },
    ],
  },
  {
    k: 'Quarter',
    items: [
      {
        name: 'OKR review',
        meta: 'Objectives, each with one owner',
        input: 'Dashboards, SUS scores, replays',
        output: 'Next quarter’s objectives, each with one owner',
      },
    ],
  },
];

function Rhythm({ on }: { on?: number }) {
  return (
    <Panel>
      <ol className="relative">
        <span aria-hidden className="absolute left-[7px] top-2 bottom-2 w-px" style={{ background: `${ACCENT}55` }} />
        {CADENCES.map((c, i) => (
          <li key={c.k} className="relative grid md:grid-cols-[160px_minmax(0,1fr)] gap-x-6 gap-y-3 pl-8 pb-8 last:pb-0">
            <span aria-hidden className="absolute left-0 top-1 w-[15px] h-[15px] rounded-full border-2" style={{ borderColor: ACCENT, background: i <= (on ?? -1) || (on === undefined && i === CADENCES.length - 1) ? ACCENT : PANEL, transition: 'background-color .3s' }} />
            <p className="text-lg font-bold leading-none pt-0.5" style={{ color: ACCENT }}>
              Every {c.k.toLowerCase()}
            </p>
            <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
              {c.items.map((it) => (
                <div key={it.name}>
                  <p className={`font-semibold transition-colors duration-300 ${on === undefined || on === i ? 'text-white' : 'text-white/50'}`}>{it.name}</p>
                  <p className={`text-sm leading-snug mt-0.5 transition-colors duration-300 ${on === i ? 'text-white/85' : 'text-white/55'}`}>{it.output}</p>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

/* ── 04 team shape ───────────────────────────────── */

function Shape() {
  const line = `${ACCENT}66`;
  return (
    <Panel>
      <div className="flex flex-col items-center">
        <span className="rounded-xl px-4 py-2 text-sm font-bold text-[#101216]" style={{ background: ACCENT }}>
          Design lead
        </span>
        <span aria-hidden className="w-px h-5" style={{ background: line }} />
        <div className="w-full rounded-2xl border px-4 py-3 text-center" style={{ borderColor: `${ACCENT}55`, background: `${ACCENT}0D` }}>
          <p className="text-white font-semibold">One design team</p>
          <p className="text-white/50 text-sm mt-0.5">System · research · standard · growth</p>
        </div>
        <div aria-hidden className="relative w-full h-6">
          <span className="absolute left-1/2 top-0 w-px h-1/2" style={{ background: line }} />
          <span className="absolute left-[16.66%] right-[16.66%] top-1/2 h-px" style={{ background: line }} />
          {[16.66, 50, 83.33].map((x) => (
            <span key={x} className="absolute top-1/2 w-px h-1/2" style={{ left: `${x}%`, background: line }} />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2 md:gap-3 w-full">
          {['Stream A', 'Stream B', 'Stream C'].map((s) => (
            <div key={s} className="rounded-2xl border p-3 md:p-5 text-center" style={{ borderColor: LINE }}>
              <p className="text-white font-semibold text-sm md:text-base">{s}</p>
              <p className="text-white/50 text-xs md:text-sm mt-1">Designers + PM</p>
            </div>
          ))}
        </div>
      </div>
      <p className="text-white/45 text-sm mt-8 pt-5 border-t" style={{ borderColor: LINE }}>
        At Sary the streams were Demand, Supply and Logistics: retailers, suppliers and drivers.
      </p>
    </Panel>
  );
}

/* ── 05 objectives: the format ───────────────────── */

const OKR_PARTS: [string, string][] = [
  ['Objective', 'Measure design impact'],
  ['Owner', 'One named person'],
  ['Key results', '0 → 3 dashboards · 0 → 3 SUS surveys'],
  ['Check-in', 'Monthly update to the team'],
  ['Review', 'Quarterly, with product leadership'],
];

function OkrFormat() {
  return (
    <Panel className="!p-0 overflow-hidden">
      {OKR_PARTS.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[110px_minmax(0,1fr)] md:grid-cols-[200px_minmax(0,1fr)] gap-4 px-5 md:px-10 py-4 md:py-5 border-b last:border-0" style={{ borderColor: LINE }}>
          <span className="text-white/45 text-sm pt-0.5">{k}</span>
          <span className="text-white md:text-lg font-semibold">{v}</span>
        </div>
      ))}
      <p className="px-5 md:px-10 py-4 text-sm" style={{ background: `${ACCENT}12`, color: ACCENT }}>
        Result at Sary: 8 dashboards against a target of 3, and a first SUS score of 68.
      </p>
    </Panel>
  );
}

/* ── 06 people ───────────────────────────────────── */


/* The hiring path as a story about mindset: each step is there to show
   how someone thinks, and lights up the parts of the bar it reveals.
   After the offer, the same four things become the growth plan. */
const BAR = ['Storytelling', 'Rationale', 'Quality', 'Prioritisation'];
const STORY: { t: string; d: string; shows: number[]; grow?: boolean }[] = [
  { t: 'Intro chat', d: 'Mindset first: what they are curious about, and how they talk about the problems they want to solve.', shows: [0] },
  { t: 'Portfolio interview', d: 'The thinking behind the work: why each call was made, and what they would change now.', shows: [1, 2] },
  { t: 'Take-home, 6 days', d: 'An open brief with no single right answer, the same for every finalist. It shows how they frame a problem and where they take it further.', shows: [0, 1, 2, 3] },
  { t: 'Presentation', d: 'How they tell the story, defend their trade-offs and choose what matters first.', shows: [0, 1, 3] },
  { t: 'Decision in 2 to 4 weeks', d: 'One decision, made against the same four things for everyone.', shows: [0, 1, 2, 3] },
  { t: 'Then, the team', d: 'Bi-weekly 1:1s keep growing the same mindset: the four things become a growth plan.', shows: [0, 1, 2, 3], grow: true },
];

function HiringStory() {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const step = STORY[i];
  const last = STORY.length - 1;
  const go = (n: number) => setI(Math.max(0, Math.min(last, n)));
  return (
    <div
      role="group"
      aria-label="How each hiring step reads mindset"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(i + 1);
        if (e.key === 'ArrowLeft') go(i - 1);
      }}
      className="rounded-[28px] border p-5 md:p-9 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
      style={{ background: PANEL, borderColor: LINE, outlineColor: ACCENT }}
    >
      {/* the path: tap any stop, the candidate walks there */}
      <div className="relative">
        <div className="absolute left-[18px] right-[18px] top-[17px] h-[2px] rounded" style={{ background: LINE }} />
        <motion.div
          className="absolute left-[18px] top-[17px] h-[2px] rounded"
          style={{ background: ACCENT }}
          animate={{ width: `calc(${(i / last) * 100}% - ${(i / last) * 36}px)` }}
          transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 160, damping: 24 }}
        />
        <ol className="relative flex items-center justify-between">
          {STORY.map((s, k) => {
            const done = k <= i;
            return (
              <li key={s.t}>
                <button
                  type="button"
                  onClick={() => go(k)}
                  aria-current={k === i ? 'step' : undefined}
                  aria-label={s.t}
                  className="relative grid place-items-center w-9 h-9 rounded-full text-xs font-bold tabular-nums transition-colors"
                  style={{ background: done ? ACCENT : '#15171D', color: done ? '#0B0B0B' : 'rgba(255,255,255,0.55)', boxShadow: `0 0 0 1px ${done ? ACCENT : LINE}` }}
                >
                  {k === last ? '★' : String(k + 1).padStart(2, '0')}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-6 md:gap-10 mt-9 md:mt-10 items-start">
        <div className="min-h-[150px]">
          <motion.div key={i} initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            <p className="text-sm tabular-nums mb-2" style={{ color: ACCENT }}>
              {i === last ? 'After the offer' : `Step ${i + 1} of ${last} · what it shows`}
            </p>
            <h3 className="text-white text-2xl md:text-3xl font-semibold tracking-[-0.02em] leading-tight">{step.t}</h3>
            <p className="text-white/60 text-base md:text-lg leading-relaxed mt-3">{step.d}</p>
          </motion.div>
          <div className="flex items-center gap-2 mt-6">
            <button type="button" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous step" className="grid place-items-center w-10 h-10 rounded-full border text-white/70 disabled:opacity-30" style={{ borderColor: LINE }}>
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => (i === last ? setI(0) : go(i + 1))}
              className="h-10 px-5 rounded-full text-sm font-semibold"
              style={{ background: ACCENT, color: '#0B0B0B' }}
            >
              {i === last ? 'Start over' : 'Next step'}
            </button>
          </div>
        </div>

        {/* the bar: the same four things, lighting up where they count */}
        <div className="rounded-2xl p-5" style={{ background: '#0B0C10', boxShadow: `inset 0 0 0 1px ${LINE}` }}>
          <p className="text-white/45 text-sm mb-4">{step.grow ? 'The same four, now a growth plan' : 'The bar: what this step reveals'}</p>
          <ul className="grid gap-3">
            {BAR.map((b, k) => {
              const on = step.shows.includes(k);
              return (
                <li key={b}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className={on ? 'text-white' : 'text-white/35'}>{b}</span>
                    {on && <span style={{ color: ACCENT }}>{step.grow ? 'growing' : 'shows here'}</span>}
                  </div>
                  <div className="h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: ACCENT }}
                      animate={{ width: on ? '100%' : '0%' }}
                      transition={reduced ? { duration: 0 } : { duration: 0.55, delay: k * 0.06, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* wide screens: the scroll walks the candidate along the path, and the
   bar lights up as each step reveals it. Phones and reduced motion keep
   the stepper above. */
function Hiring() {
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  return reduce || narrow ? <HiringStory /> : <HiringPinned />;
}

function HiringPinned() {
  const root = useContext(CaseScrollRoot);
  const wrap = useRef<HTMLDivElement>(null);
  const n = STORY.length;
  const last = n - 1;
  const { scrollYProgress: p } = useScroll({ target: wrap, container: root ?? undefined, offset: ['start start', 'end end'] });
  const [i, setI] = useState(0);
  useMotionValueEvent(p, 'change', (v) => setI(Math.min(last, Math.floor(v * n))));
  const fill = useTransform(p, [0, 1], ['0%', '100%']);
  const go = (k: number) => {
    const el = wrap.current;
    const sc = root?.current ?? (document.scrollingElement as HTMLElement | null);
    if (!el || !sc) return;
    const top = sc.scrollTop + el.getBoundingClientRect().top - (root?.current ? sc.getBoundingClientRect().top : 0);
    sc.scrollTo({ top: top + ((k + 0.1) / n) * (el.offsetHeight - sc.clientHeight), behavior: 'smooth' });
  };
  const step = STORY[i];
  return (
    <div ref={wrap} className="relative" style={{ height: `${n * 70}svh` }}>
      <div className="sticky flex flex-col" style={{ top: PIN_TOP, height: `calc(100svh - ${PIN_TOP + 24}px)` }}>
        <div className="relative mb-12">
          <div className="absolute left-[18px] right-[18px] top-[17px] h-[2px] rounded" style={{ background: LINE }}>
            <motion.div className="h-full rounded" style={{ background: ACCENT, width: fill }} />
          </div>
          <ol className="relative flex items-center justify-between">
            {STORY.map((s, k) => {
              const done = k <= i;
              return (
                <li key={s.t}>
                  <button
                    type="button"
                    onClick={() => go(k)}
                    aria-current={k === i ? 'step' : undefined}
                    aria-label={s.t}
                    className="relative grid h-9 w-9 place-items-center rounded-full text-xs font-bold tabular-nums transition-colors duration-300"
                    style={{ background: done ? ACCENT : '#15171D', color: done ? '#0B0B0B' : 'rgba(255,255,255,0.55)', boxShadow: `0 0 0 1px ${done ? ACCENT : LINE}` }}
                  >
                    {k === last ? '★' : String(k + 1).padStart(2, '0')}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-start gap-12">
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.3 }}>
              <p className="mb-2 text-sm tabular-nums" style={{ color: ACCENT }}>
                {i === last ? 'After the offer' : `Step ${i + 1} of ${last}`}
              </p>
              <h3 className="text-[28px] font-semibold leading-[1.1] tracking-[-0.03em] text-white xl:text-[34px]">{step.t}</h3>
              <p className="mt-4 text-lg leading-relaxed text-white/65">{step.d}</p>
            </motion.div>
          </AnimatePresence>
          <div>
            <p className="mb-4 text-sm text-white/45">{step.grow ? 'The same four, now a growth plan' : 'What this step reveals'}</p>
            <ul className="grid gap-4">
              {BAR.map((b, k) => {
                const on = step.shows.includes(k);
                return (
                  <li key={b}>
                    <p className={`mb-1.5 text-[15px] transition-colors duration-300 ${on ? 'text-white' : 'text-white/35'}`}>{b}</p>
                    <div className="h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                      <motion.div className="h-full rounded-full" style={{ background: ACCENT }} animate={{ width: on ? '100%' : '0%' }} transition={{ duration: 0.55, delay: k * 0.06, ease: [0.22, 1, 0.36, 1] }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 07 proof ────────────────────────────────────── */

const PROOF: { where: string; when: string; role: string; points: [string, string][] }[] = [
  {
    where: 'Sary',
    when: '2021 to 2023',
    role: 'Senior Product Designer → Product Design Lead',
    points: [
      ['8', 'designers across 3 streams'],
      ['25+', 'engineers on one system'],
      ['−30%', 'handoff time'],
    ],
  },
  {
    where: 'Lobah',
    when: '2025 to now',
    role: 'Lead Game Product Designer',
    points: [
      ['3', 'titles: Samla, IceBreaker, Jackaroo'],
      ['2', 'platforms: PC and mobile'],
    ],
  },
];

export function LeadershipCaseStudy({ onBack, onNext }: CaseStudyComponentProps) {
  const reduced = useReducedMotion();
  const quoteRef = useRef<HTMLDivElement>(null);
  return (
    <CaseShell chapters={CHAPTERS} metaLine="Design leadership" onBack={onBack} onNext={onNext} resetKey="sary-design-leadership" pillId="lead-tab-pill">
      <div className="max-w-5xl mx-auto px-6 pt-16 pb-24">
        {/* ── 01 OVERVIEW ── */}
        <ChapterTitle chapter={at('overview')} />
        <section id="overview" className="mb-28 md:mb-36 scroll-mt-24">
          <CaseIntro
            meta={[
              ['Focus', 'Design leadership'],
              ['Teams', 'Sary, Lobah'],
              ['Years', '2021 to now'],
            ]}
            glance={{ problem: "Keeping a growing design team aligned across several product streams.", role: "Product Design Lead at Sary, Lead Game Product Designer at Lobah", result: "8 designers across 3 streams at Sary, and a design system that cut handoff time 30%." }}
            title="How I lead design teams."
          >
            <p>Five principles and a weekly rhythm I’ve used to run design teams, from a B2B marketplace to a games studio.</p>
          </CaseIntro>
          <motion.img
            {...reveal}
            src={`${IMG}/cover.webp`}
            alt="Design leadership. Building the team behind the product. People, products, practice."
            className="w-full rounded-[18px] md:rounded-[28px] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)]"
          />
        </section>

        <ChapterTitle chapter={at('problem')} />
        <section id="problem" className="mb-28 md:mb-36 scroll-mt-24">
          <FocusWords text="Keeping a growing design team aligned across several product streams." className="text-white text-3xl md:text-5xl font-semibold leading-[1.1] tracking-tight max-w-4xl mb-16" />
          <ProblemSteps steps={PROBLEM} />
        </section>

        <Section id="why" title="Here’s my style." lead="Five things I hold to. Everything else on this page comes from them.">
          <Walk n={PRINCIPLES.length} rest={<Principles />}>
            {(k) => <Principles on={k} />}
          </Walk>
        </Section>

        <Section id="process" title="A rhythm from a day to a quarter." lead="Each ritual has one job. Read it top to bottom; the quarter sets what the days work on.">
          <Walk n={CADENCES.length} rest={<Rhythm />}>
            {(k) => <Rhythm on={k} />}
          </Walk>
        </Section>

        <Part title="Three moments where it shows." lead="How a priority, a critique and a coaching conversation run on my teams, step by step.">
          <PinnedSteps steps={PRACTICES} accent={ACCENT} label="Three moments" />
        </Part>

        <Section id="solution" title="Designers in streams, one team behind them." lead="Designers work day to day with a stream and its PM, and come back to one team for the system, research and standard.">
          <Shape />
        </Section>

        <Part title="Every objective has one owner." lead="Objectives are short, measurable and owned by one person. This is the format, with one of mine as the example.">
          <OkrFormat />
        </Part>

        <Part title="Hire on one bar, grow on the same one." lead="Every finalist gets the same open brief and is scored on the same four things: storytelling, rationale, quality and prioritisation. Bi-weekly 1:1s turn the same bar into a growth plan.">
          <Hiring />
        </Part>

        <Section id="why-this" title="Where it worked." lead="The same playbook, two very different teams.">
          <div className="grid md:grid-cols-2 gap-3">
            {PROOF.map((t) => (
              <Panel key={t.where} className="!p-6 md:!p-9 flex flex-col">
                <div className="flex items-start justify-between gap-4 md:min-h-[5.25rem]">
                  <div>
                    <p className="text-white text-2xl font-bold leading-tight">{t.where}</p>
                    <p className="text-sm mt-1.5" style={{ color: ACCENT }}>
                      {t.role}
                    </p>
                  </div>
                  <p className="text-white/45 text-sm tabular-nums whitespace-nowrap pt-1.5">{t.when}</p>
                </div>
                <dl className="mt-8 pt-6 border-t grid gap-4" style={{ borderColor: LINE }}>
                  {t.points.map(([v, k]) => (
                    <div key={k} className="grid grid-cols-[6.5rem_minmax(0,1fr)] md:grid-cols-[7.5rem_minmax(0,1fr)] items-baseline gap-4">
                      <dd className="text-white text-3xl font-extrabold tracking-[-0.04em] tabular-nums">{v}</dd>
                      <dt className="text-white/60 leading-snug">{k}</dt>
                    </div>
                  ))}
                </dl>
              </Panel>
            ))}
          </div>
          {/* The one moment on the page that breaks the dark-panel rhythm:
              the testimonial on a quiet warm paper tone. */}
          <div ref={quoteRef} className="relative mt-16 md:mt-20">
          <PopAvatar target={quoteRef} />
          <motion.figure
            initial={reduced ? false : { opacity: 0, y: 28, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-[32px] px-7 pt-20 pb-10 md:px-16 md:py-16"
            style={{ background: '#E9E7DF', color: '#0B0B0B' }}
          >
            <span aria-hidden className="absolute -bottom-24 md:-bottom-36 right-6 md:right-10 select-none font-extrabold leading-none" style={{ fontSize: 'clamp(160px, 22vw, 300px)', color: 'rgba(11,11,11,0.08)' }}>
              ”
            </span>
            <p className="relative text-xs md:text-sm font-semibold mb-6 md:mb-8" style={{ color: 'rgba(11,11,11,0.6)' }}>
              From the team
            </p>
            <blockquote className="relative font-semibold tracking-[-0.025em] leading-[1.18] max-w-4xl md:pr-40" style={{ fontSize: 'clamp(24px, 3.4vw, 44px)' }}>
              “He has a great talent for organizing work, skillfully delegating tasks based on his team members’ individual strengths, while also fostering their professional growth,{' '}
              <span style={{ background: '#0B0B0B', color: '#F4F2EC', padding: '0 0.18em', borderRadius: 6, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>
                acting as a true mentor in the process.
              </span>
              ”
            </blockquote>
            <figcaption className="relative flex items-center gap-4 mt-10 md:mt-12">
              <img src="/images/people/polina.webp" alt="" width={56} height={56} loading="lazy" className="w-14 h-14 rounded-full object-cover" style={{ boxShadow: '0 0 0 3px #0B0B0B' }} />
              <span>
                <span className="block font-bold text-base md:text-lg">Polina Kosheleva</span>
                <span className="block text-sm" style={{ color: 'rgba(11,11,11,0.65)' }}>
                  Senior Game UI Artist, reported to Ahmad at Lobah
                </span>
              </span>
            </figcaption>
          </motion.figure>
          </div>
        </Section>

        <Learnings accent={ACCENT}>
          <p>
            I learned to treat the way a team works as a design problem. The same habits apply: find where people get stuck,
            make the next step obvious, and write the rules down where everyone can see them. Writing the bar down is what made
            reviews and hiring feel fair, because nobody had to guess what good looked like.
          </p>
        </Learnings>
        <Takeaway
          accent={ACCENT}
          deep={DEEP}
        >
          What helps a team most: an owner for every objective, a rhythm people can rely on, and one source of truth.
        </Takeaway>
      </div>
    </CaseShell>
  );
}
