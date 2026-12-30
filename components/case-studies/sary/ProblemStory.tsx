import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Board, useLive, useTick } from '../_shared/Live';
import { SaryPhone, type SaryState } from './SaryPhone';

/* ── Problem boards ─────────────────────────────────
   The problem as store owners met it, before any answer: the same
   basket every week, a first screen built for discovery, every item
   found again by search, and last week's order nowhere in sight. The
   phone boards mark the real earlier screens (the Main Catalogue
   designs, rebuilt in English); the order board plays the routine
   live. Reduced motion shows the settled state. */

const ease = [0.22, 1, 0.36, 1] as const;
const RED = '#CE2C31';
const INK = '#0F1117';
const SUB = '#5B6478';
const LINE = '#E3E7F0';
const H = 844;

const SURFACE = { background: '#F3F5FA', color: INK };

/* 01 · the same basket, every Sunday */
const ITEMS = ['Almarai milk', 'Fresh eggs', 'Pepsi cans', 'Nestlé water', 'Fairy soap'];
export function OrdersBoard() {
  const k = useTick(7, 900);
  const shown = Math.min(k + 1, 4);
  return (
    <Board style={SURFACE}>
      <div className="w-full max-w-[520px] rounded-[16px] border bg-white p-5" style={{ borderColor: LINE }}>
        <p className="text-[15px] font-semibold">Order history</p>
        <p className="mb-4 text-[12px]" style={{ color: SUB }}>
          Al Amana Grocery · Riyadh
        </p>
        <ol className="grid gap-2">
          {[4, 3, 2, 1].map((w, i) => (
            <motion.li
              key={w}
              initial={false}
              animate={{ opacity: i < shown ? 1 : 0, y: i < shown ? 0 : 8 }}
              transition={{ duration: 0.35, ease }}
              className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-3 rounded-[10px] border px-3 py-2.5 text-[12.5px]"
              style={{ borderColor: LINE }}
            >
              <span className="font-semibold">
                Sunday <span className="font-normal" style={{ color: SUB }}>· wk {w}</span>
              </span>
              <span className="line-clamp-2 md:line-clamp-1" style={{ color: SUB }}>
                18 items · {ITEMS.join(', ')}
              </span>
            </motion.li>
          ))}
        </ol>
        <motion.p
          initial={false}
          animate={{ opacity: shown >= 4 ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="mt-4 text-[13px] font-semibold"
          style={{ color: RED }}
        >
          The same basket, built from scratch each time
        </motion.p>
      </div>
    </Board>
  );
}

/* a phone that fills the board's height */
function useFitWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.min(260, Math.round((e.contentRect.height * 390) / H))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

type Note = { t: string; box?: [top: number, height: number] };
type Shot = { state: SaryState; slide?: number; notes: Note[]; taps?: number; /* how much of the screen a phone visitor sees, from the top */ cut: number };

/* the earlier screen, with what got in the owner's way marked on it.
   On phones the notes go under it, and it shows only down to `cut` */
function PhoneShot(p: Shot) {
  const { stacked } = useLive();
  return stacked ? <ShotStacked {...p} /> : <ShotWide {...p} />;
}

function useShown(n: number) {
  return Math.min(useTick(n + 2, 1600) + 1, n);
}

function ShotStacked({ state, slide, notes, taps, cut }: Shot) {
  const shown = useShown(notes.length);
  const w = 224;
  return (
    <Board style={SURFACE}>
      <div className="grid w-full justify-items-center gap-6">
        <div className="relative overflow-hidden rounded-t-[26px] bg-white" style={{ width: w, height: cut * (w / 390), boxShadow: '0 0 0 5px #0B0F14' }}>
          <SaryPhone state={state} slide={slide} width={w} bare />
          <Marks notes={notes} shown={shown} s={w / 390} />
        </div>
        <Notes notes={notes} shown={shown} taps={taps} />
      </div>
    </Board>
  );
}

function ShotWide({ state, slide, notes, taps }: Shot) {
  const [ref, w] = useFitWidth();
  const shown = useShown(notes.length);
  return (
    <Board style={SURFACE} fit={false}>
      <div className="grid h-full w-full max-w-[640px] grid-cols-[auto_minmax(0,1fr)] items-center gap-6 md:gap-10">
        <div ref={ref} className="flex h-full min-h-[180px] items-center">
          {w > 0 && (
            <div className="relative overflow-hidden rounded-[26px] bg-white" style={{ width: w, height: w * (H / 390), boxShadow: '0 0 0 6px #0B0F14, 0 24px 48px -24px rgba(0,0,0,.5)' }}>
              <SaryPhone state={state} slide={slide} width={w} bare />
              <Marks notes={notes} shown={shown} s={w / 390} />
            </div>
          )}
        </div>
        <Notes notes={notes} shown={shown} taps={taps} />
      </div>
    </Board>
  );
}

function Num({ children }: { children: number }) {
  return (
    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: RED }}>
      {children}
    </span>
  );
}

function Marks({ notes, shown, s }: { notes: Note[]; shown: number; s: number }) {
  return notes.map((x, i) =>
    x.box ? (
      <motion.span
        key={i}
        aria-hidden
        initial={false}
        animate={{ opacity: i < shown ? 1 : 0 }}
        transition={{ duration: 0.3, ease }}
        className="absolute inset-x-1.5 rounded-[10px] border-2"
        style={{ top: x.box[0] * s, height: x.box[1] * s, borderColor: RED }}
      >
        <span className="absolute -left-1 -top-2.5 rounded-full ring-2 ring-white">
          <Num>{i + 1}</Num>
        </span>
      </motion.span>
    ) : null,
  );
}

function Notes({ notes, shown, taps }: { notes: Note[]; shown: number; taps?: number }) {
  return (
    <div className="w-full">
      <ol className="grid gap-4">
        {notes.map((x, i) => (
          <motion.li key={i} initial={false} animate={{ opacity: i < shown ? 1 : 0.65 }} transition={{ duration: 0.3 }} className="flex gap-2.5 text-[14.5px] leading-snug">
            <Num>{i + 1}</Num>
            {x.t}
          </motion.li>
        ))}
      </ol>
      {taps ? <TapCount taps={taps} /> : null}
    </div>
  );
}

/* climbs to the total while the board plays, and rests on it */
function TapCount({ taps }: { taps: number }) {
  const n = useTick(taps + 7, 220);
  return (
    <p className="mt-6 text-[13px]" style={{ color: SUB }}>
      <span className="text-[28px] font-semibold tabular-nums" style={{ color: INK }}>
        {Math.min(n, taps)}
      </span>{' '}
      taps for one usual basket
    </p>
  );
}

/* 02 · the first screen, built for discovery */
export function DiscoveryBoard() {
  return (
    <PhoneShot
      state="deals"
      slide={0}
      cut={470}
      notes={[
        { t: 'The same discount banner, for every store', box: [178, 170] },
        { t: 'Most of what café owners were shown didn’t apply to them' },
      ]}
    />
  );
}

/* 03 · every item, found again */
export function SearchBoard() {
  return <PhoneShot state="deals" slide={1} taps={39} cut={400} notes={[{ t: 'Each item found by search, one at a time', box: [114, 48] }]} />;
}

/* 04 · last week's order, nowhere */
export function MissingBoard() {
  return (
    <PhoneShot
      state="supermarket"
      cut={712}
      notes={[
        { t: 'Aisles built for browsing, not for reordering', box: [470, 222] },
        { t: 'Last week’s 18 items: not on any of these screens' },
      ]}
    />
  );
}
