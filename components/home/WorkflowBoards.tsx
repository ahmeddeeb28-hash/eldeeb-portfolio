import { motion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { BrandMark, type Brand } from '../BrandMarks';

/* ── The five workflow boards ────────────────────────
   Each step plays as a live session, all in one format: a bar with a live
   dot and a clock, the work on the left, who says what on the right, and
   where the work is along the bottom. One made-up transfer screen goes
   through all five, and every board says it is an example. The steps, the
   labels and the Skill names are the ones Ahmad uses. */

const INK = '#151412';
const GREEN = '#1F9D63';
const GREEN_TEXT = '#1A6B45';
const EASE = [0.22, 1, 0.36, 1] as const;

type Say = { who: Brand | 'me'; name?: string; text: string; tag?: string };
type Board = { label: string; what: string; start: number; feed: Say[]; track: string[]; now: number; left: (k: number, moving: boolean) => ReactNode };

/* the example screen: 1,000 SAR, minus 15 SAR, at a rate of 13 */
/* a pin goes away once its comment is fixed */
function Screen({ fee, button, pins = 0, children }: { fee: boolean; button: string; pins?: number; children?: ReactNode }) {
  const row = (a: string, b: string) => (
    <div className="flex justify-between">
      <span className="text-black/60">{a}</span>
      <span className="font-semibold">{b}</span>
    </div>
  );
  const pin = (n: number, style: object) => (
    <motion.span initial={false} animate={{ opacity: pins >= n && !(fee && n < 3) ? 1 : 0, scale: pins >= n && !(fee && n < 3) ? 1 : 0.6 }} transition={{ duration: 0.3, ease: EASE }} className="absolute right-1.5 grid h-5 w-5 place-items-center rounded-full rounded-br-none text-[10.5px] font-bold text-white" style={{ background: INK, ...style }}>
      {n}
    </motion.span>
  );
  return (
    <div className="relative h-full overflow-hidden rounded-[16px] border border-black/10 bg-[#F7F6F2] p-3.5 text-[11px]">
      <p className="text-[12.5px] font-semibold">Review transfer</p>
      <p className="mt-4 text-black/60">They receive</p>
      <p className="text-[20px] font-semibold leading-tight tracking-[-0.03em]">12,805 EGP</p>
      <div className="mt-3.5 grid gap-2 border-t border-black/10 pt-3">
        {row('You send', '1,000 SAR')}
        {row('Rate', '13')}
      </div>
      <motion.div initial={false} animate={{ opacity: fee ? 1 : 0, height: fee ? 24 : 0, marginTop: fee ? 8 : 0 }} transition={{ duration: 0.4, ease: EASE }} className="-mx-1.5 flex items-center justify-between overflow-hidden rounded-md px-1.5 font-semibold" style={{ background: 'rgba(31,157,99,0.13)', color: GREEN_TEXT }}>
        <span>Fee</span>
        <span>15 SAR</span>
      </motion.div>
      <span className="absolute inset-x-3.5 bottom-3.5 grid h-9 place-items-center rounded-[10px] text-[12px] font-semibold text-white" style={{ background: INK }}>
        {button}
      </span>
      {pin(1, { top: 166 })}
      {pin(2, { bottom: 40 })}
      {pin(3, { top: 42 })}
      {children}
    </div>
  );
}

function Cursor({ moving, c, label, path, t }: { moving: boolean; c: string; label: string; path: { left: string[]; top: string[] }; t: number }) {
  return (
    <motion.span className="absolute flex items-start" style={{ left: path.left[1], top: path.top[1] }} {...(moving ? { animate: path, transition: { duration: t, repeat: Infinity, ease: 'easeInOut' as const } } : {})}>
      <svg width="14" height="14" viewBox="0 0 14 14">
        <path d="M1 1l11 5-5 1.5L5.5 13z" fill={c} stroke="white" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
      <span className="-ml-0.5 mt-2.5 rounded-full px-1.5 text-[9.5px] font-semibold leading-[15px] text-white" style={{ background: c }}>
        {label}
      </span>
    </motion.span>
  );
}

/* the system as a file: each rule lights up while it is being checked */
function RuleFile({ k }: { k: number }) {
  const R: [string, string, string][] = [
    ['radius.card', '14', '16'],
    ['color.action', 'ink.900', '#171513'],
    ['layer.name', 'Screen · State', 'Frame 214'],
  ];
  return (
    <div className="h-full overflow-hidden rounded-[16px] border border-black/10 bg-[#F7F6F2] p-3.5 font-mono text-[11px]">
      <p className="text-black/60">SKILL.md</p>
      <p className="mt-2 text-[12.5px] font-semibold"># Design system</p>
      <div className="mt-3 grid gap-2">
        {R.map(([name, rule, found], i) => {
          const on = k >= i + 2;
          return (
            <div key={name} className="-mx-1.5 rounded-lg px-1.5 py-1.5 transition-colors duration-300" style={{ background: on ? 'rgba(31,157,99,0.13)' : 'transparent' }}>
              <p className="text-black/60">{name}</p>
              <p className="mt-0.5 whitespace-nowrap">
                {on && <span className="me-1.5 text-black/60 line-through">{found}</span>}
                {(!on || i < 2) && <span className="font-semibold" style={{ color: on ? GREEN_TEXT : INK }}>{rule}</span>}
                {on && i === 2 && <span className="block font-semibold" style={{ color: GREEN_TEXT }}>Transfer · Review</span>}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* the weekly page, filled in as the notes are sorted */
function WeekPage({ k }: { k: number }) {
  const R: [string, string, number][] = [
    ['What changed', 'The fee shows before you confirm.', 2],
    ['Why', 'The total looked wrong without it.', 2],
    ['Measured by', 'Transfers finished after review.', 4],
  ];
  return (
    <div className="h-full overflow-hidden rounded-[16px] border border-black/10 bg-[#F7F6F2] p-3.5 text-[11.5px]">
      <p className="text-[13px] font-semibold">Weekly design update</p>
      <div className="mt-3 grid gap-3">
        {R.map(([a, b, at]) => (
          <div key={a} className="border-t border-black/10 pt-2">
            <p className="text-[11.5px] text-black/60">{a}</p>
            <div className="relative mt-1 min-h-[34px]">
              <motion.p initial={false} animate={{ opacity: k >= at ? 1 : 0 }} transition={{ duration: 0.4 }} className="text-[11.5px] font-medium leading-snug">{b}</motion.p>
              <motion.span initial={false} animate={{ opacity: k >= at ? 0 : 1 }} className="absolute inset-x-0 top-1 grid gap-1.5">
                <span className="h-2 w-full rounded bg-black/10" />
                <span className="h-2 w-2/3 rounded bg-black/10" />
              </motion.span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const BOARDS: Board[] = [
  {
    label: 'Design session',
    what: 'Transfer prototype',
    start: 222,
    feed: [
      { who: 'Claude Code', text: 'Prototype ready from the Figma flow' },
      { who: 'Claude', name: 'deeb-tweaks', text: 'The fee isn’t shown. Add it above Send' },
      { who: 'me', text: 'Accepted' },
      { who: 'Claude', name: 'deeb-tweaks', text: 'Add a gradient header?' },
      { who: 'me', text: 'Rejected. It doesn’t help anyone send money' },
    ],
    track: ['Idea', 'Prototype', 'Tweaks', 'User test'],
    now: 2,
    left: (k, moving) => (
      <Screen fee={k >= 3} button="Send 1,000 SAR">
        <Cursor moving={moving} c="#2563EB" label="Ahmad" path={{ left: ['20%', '46%', '58%', '30%', '20%'], top: ['40%', '66%', '76%', '60%', '40%'] }} t={8} />
      </Screen>
    ),
  },
  {
    label: 'System check',
    what: 'Transfer screen',
    start: 48,
    feed: [
      { who: 'Claude', text: 'Read the rules first' },
      { who: 'Claude', text: 'Card corner is 16. The rule is 14' },
      { who: 'Claude', text: 'Raw colour on the button' },
      { who: 'Figma', text: 'Layer renamed to match the rule' },
      { who: 'me', text: 'Approved. The rules stay' },
    ],
    track: ['Read rules', 'Compare', 'Fix', 'My check'],
    now: 3,
    left: (k) => <RuleFile k={k} />,
  },
  {
    label: 'First pass',
    what: 'better-design-reviews',
    start: 96,
    feed: [
      { who: 'Jira', name: '1', tag: 'Requirement', text: 'Show the 15 SAR fee before they confirm' },
      { who: 'Confluence', name: '2', tag: 'Guideline', text: '“Proceed” doesn’t say what happens' },
      { who: 'Claude', name: '3', tag: 'Suggestion', text: 'Show when the money arrives' },
      { who: 'me', text: '1 and 2 are fixed. We’ll discuss 3' },
    ],
    track: ['Task', 'First pass', 'Fixes', 'Meeting'],
    now: 2,
    left: (k) => <Screen fee={k >= 4} button={k >= 4 ? 'Send 1,000 SAR' : 'Proceed'} pins={Math.min(k, 3)} />,
  },
  {
    label: 'Handoff',
    what: 'Transfer screen',
    start: 131,
    feed: [
      { who: 'Jira', name: 'Engineering', text: 'Jira task drafted' },
      { who: 'Confluence', name: 'Product', text: 'Spec drafted in Confluence' },
      { who: 'Figma', name: 'Art and motion', text: 'Board named and noted' },
      { who: 'Claude', text: 'Nothing sent yet. Ready to read' },
      { who: 'me', text: 'Read it. Send all three' },
    ],
    track: ['Design', 'Drafts', 'My check', 'Sent'],
    now: 2,
    left: () => <Screen fee button="Send 1,000 SAR" />,
  },
  {
    label: 'Weekly update',
    what: 'weekly-design-tracker',
    start: 64,
    feed: [
      { who: 'me', text: 'fee was hidden, ppl confused by the total. now shown before confirm' },
      { who: 'Claude', text: 'Page drafted. How will we measure it?' },
      { who: 'me', text: 'if they finish after the review step' },
      { who: 'Claude', text: 'Added. Ready for Confluence' },
      { who: 'me', text: 'Approved' },
    ],
    track: ['My notes', 'Draft', 'My check', 'Published'],
    now: 2,
    left: (k) => <WeekPage k={k} />,
  },
];

/* counts 1..n, holds on n, then plays again; off or paused shows the end */
function useBeat(n: number, play: boolean) {
  const [k, setK] = useState(n);
  useEffect(() => {
    if (!play) return setK(n);
    setK(1);
    const t = setInterval(() => setK((x) => (x >= n + 4 ? 1 : x + 1)), 1500);
    return () => clearInterval(t);
  }, [n, play]);
  return Math.min(k, n);
}

function Clock({ start, play }: { start: number; play: boolean }) {
  const [s, setS] = useState(start);
  useEffect(() => {
    if (!play) return;
    const t = setInterval(() => setS((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [play]);
  return <span className="text-[12px] tabular-nums text-black/60">{`${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`}</span>;
}

function Session({ b, play, small }: { b: Board; play: boolean; small: boolean }) {
  const k = useBeat(b.feed.length, play);
  return (
    <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)]" style={{ color: INK }}>
      <div className={`flex items-center justify-between border-b border-black/[0.08] ${small ? 'px-4 py-2.5' : 'px-5 py-3.5'}`}>
        <span className="flex items-center gap-2 text-[13px] font-semibold">
          <span className="h-2 w-2 rounded-full" style={{ background: GREEN }} />
          {b.label}
          <span className="font-normal text-black/60">· {b.what}</span>
        </span>
        <Clock start={b.start} play={play} />
      </div>
      <div className={`grid ${small ? 'h-[276px] grid-cols-[146px_minmax(0,1fr)] gap-3 p-3' : 'h-[372px] grid-cols-[196px_minmax(0,1fr)] gap-5 p-5'}`}>
        {/* on a phone the picture keeps its desktop layout, drawn smaller */}
        <div className="relative min-h-0">{small ? <div className="absolute left-0 top-0 h-[325px] w-[188px] origin-top-left" style={{ transform: 'scale(0.776)' }}>{b.left(k, play)}</div> : b.left(k, play)}</div>
        <ol className={`flex min-h-0 flex-col justify-end overflow-hidden ${small ? 'gap-2' : 'gap-3'}`}>
            {b.feed.slice(0, k).map((f, i) => (
              <motion.li key={i} layout="position" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className="flex items-start gap-2">
                {f.who === 'me' ? (
                  <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full text-[10px] font-bold text-white" style={{ background: INK }}>
                    A
                  </span>
                ) : (
                  <span className="rounded-full shadow-[0_0_0_1px_rgba(0,0,0,0.1)]">
                    <BrandMark tool={f.who} size={22} />
                  </span>
                )}
                <span className={`min-w-0 pt-px leading-snug ${small ? 'text-[12px]' : 'text-[13.5px]'}`}>
                  {f.tag ? (
                    <span className="mb-0.5 block font-semibold">
                      {f.name} · {f.tag}
                    </span>
                  ) : (
                    <span className="font-semibold">{f.who === 'me' ? 'Ahmad' : (f.name ?? f.who)} </span>
                  )}
                  <span className="text-black/70">{f.text}</span>
                </span>
              </motion.li>
            ))}
          {/* keeps its room, so the list doesn't jump when the typing stops */}
          <li className="flex h-2 items-center gap-1 ps-[30px]">
            {play &&
              k < b.feed.length &&
              [0, 1, 2].map((d) => <motion.span key={d} className="h-1 w-1 rounded-full bg-black/40" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1, repeat: Infinity, delay: d * 0.2 }} />)}
          </li>
        </ol>
      </div>
      <ol className={`grid grid-cols-4 gap-2 border-t border-black/[0.08] ${small ? 'px-4 py-3' : 'px-5 py-4'}`}>
        {b.track.map((t, i) => (
          <li key={t} className={small ? 'text-[11.5px]' : 'text-[12.5px]'}>
            <span className="mb-1.5 block h-[3px] rounded-full" style={{ background: i < b.now ? INK : i === b.now ? GREEN : 'rgba(0,0,0,0.12)' }} />
            <span className={i === b.now ? 'font-semibold' : i < b.now ? 'text-black/75' : 'text-black/60'} style={i === b.now ? { color: GREEN_TEXT } : undefined}>
              {t}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* drawn at its own width, then scaled to fill the room it has */
export function WorkflowBoard({ i, play, small }: { i: number; play: boolean; small: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(1);
  const w = small ? 340 : 510;
  useLayoutEffect(() => {
    const b = box.current;
    const c = inner.current;
    if (!b || !c) return;
    const fit = () => setS(Math.min(1.3, b.clientWidth / w, b.clientHeight / Math.max(1, c.offsetHeight)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(b);
    ro.observe(c);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={box} dir="ltr" className="absolute inset-0" aria-hidden>
      <div ref={inner} className="absolute left-1/2 top-1/2" style={{ width: w, transform: `translate(-50%, -50%) scale(${s})` }}>
        <Session b={BOARDS[i]} play={play} small={small} />
      </div>
    </div>
  );
}
