import { AnimatePresence, motion } from 'motion/react';
import { PhoneListBoard, PhonesBoard, type Tone } from '../_shared/Boards';
import { Board, useLive, useTick } from '../_shared/Live';
import { SaryAddAllLoop, SaryPhone } from './SaryPhone';

/* ── Sary process boards ─────────────────────────────
   How the Buy Again hub came together: the order history, the session
   replays, the weeks that aren't usual, and Add all frame by frame
   (K1 to K6 on the Figma page). The store and its orders are sample
   data, like everywhere else in the case. */

const ease = [0.22, 1, 0.36, 1] as const;
const TONE: Tone = { bg: '#F3F5FA', ink: '#0F1117', sub: '#5B6478', line: '#E3E7F0', on: '#1D368D', onInk: '#fff' };
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKS = 6;

/* 01 · six orders, always the same weekday */
export function CycleBoard() {
  const shown = useTick(WEEKS + 3, 600) + 1;
  return (
    <Board style={{ background: TONE.bg, color: TONE.ink }}>
      <div className="w-full max-w-[520px] rounded-[18px] border bg-white p-5 md:p-6" style={{ borderColor: TONE.line }}>
        <p className="text-[15px] font-semibold">Last 6 orders</p>
        <p className="mb-4 text-[13px]" style={{ color: TONE.sub }}>
          Al Amana Grocery · Riyadh
        </p>
        <div className="grid grid-cols-7 gap-1.5 text-center text-[12px]" style={{ color: TONE.sub }}>
          {DAYS.map((d) => (
            <span key={d} className="pb-1">
              {d}
            </span>
          ))}
          {Array.from({ length: WEEKS * 7 }, (_, i) => {
            const order = i % 7 === 0;
            const on = order && Math.floor(i / 7) < shown;
            return (
              <span key={i} className="grid h-8 place-items-center rounded-[8px]" style={{ background: TONE.bg }}>
                {order && (
                  <motion.span
                    initial={false}
                    animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.7 }}
                    transition={{ duration: 0.3, ease }}
                    className="grid h-full w-full place-items-center rounded-[8px] text-[12px] font-semibold text-white"
                    style={{ background: TONE.on }}
                  >
                    18
                  </motion.span>
                )}
              </span>
            );
          })}
        </div>
        <p className="mt-4 text-[13px]" style={{ color: TONE.sub }}>
          18 items, every Sunday.
        </p>
      </div>
    </Board>
  );
}

/* 02 · a session: over the suggestions, then out of the app */
const PATH: [x: number, y: number][] = [
  [50, 18],
  [30, 66],
  [68, 72],
  [68, 72],
];
export function ReplayBoard() {
  const { stacked } = useLive();
  const k = useTick(PATH.length + 1, 1300, 2);
  const closed = k >= 3;
  const p = PATH[Math.min(k, PATH.length - 1)];
  const w = stacked ? 170 : 196;
  return (
    <Board style={{ background: TONE.bg, color: TONE.ink, padding: stacked ? 20 : '18px 28px' }}>
      <div className={stacked ? 'grid justify-items-center gap-5' : 'grid grid-cols-[auto_240px] items-center gap-12'}>
        <div className="relative overflow-hidden rounded-[24px] bg-white" style={{ width: w, height: (w * 844) / 390, boxShadow: '0 0 0 5px #0B0F14' }}>
          <SaryPhone state="deals" slide={1} width={w} bare />
          <motion.span
            aria-hidden
            initial={false}
            animate={{ left: `${p[0]}%`, top: `${p[1]}%`, opacity: closed ? 0 : 1 }}
            transition={{ duration: 0.8, ease }}
            className="absolute -ml-4 -mt-4 h-8 w-8 rounded-full border-2 border-white"
            style={{ background: 'rgba(29,54,141,0.45)', boxShadow: '0 4px 14px rgba(0,0,0,0.3)' }}
          />
          <AnimatePresence>
            {closed && (
              <motion.span key="closed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="absolute inset-0 grid place-items-center text-[14px] font-semibold text-white" style={{ background: 'rgba(11,15,20,0.92)' }}>
                App closed
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <ol className="grid gap-3 text-[15px] font-semibold">
          {['Lands on the banner', 'Hovers over a suggestion', 'Hovers over another', 'Closes the app'].map((t, i) => (
            <li key={t} className="flex items-center gap-3 transition-opacity duration-300" style={{ opacity: i <= Math.min(k, 3) ? 1 : 0.65, color: i === 3 ? '#CE2C31' : undefined }}>
              <span className="h-2 w-2 rounded-full transition-colors duration-300" style={{ background: i <= k ? (i === 3 ? '#CE2C31' : TONE.on) : '#C5CCDA' }} />
              {t}
            </li>
          ))}
        </ol>
      </div>
    </Board>
  );
}

/* 03 · the weeks that aren't usual */
export function UnusualBoard() {
  return (
    <PhonesBoard
      tone={TONE}
      phones={[
        { node: (w) => <SaryPhone state="review" width={w} />, cap: 'Out of stock' },
        { node: (w) => <SaryPhone state="order" width={w} />, cap: 'A past order' },
        { node: (w) => <SaryPhone state="routine" width={w} />, cap: 'Next restock' },
      ]}
    />
  );
}

/* 04 · Add all, frame by frame */
export function FramesBoard() {
  return (
    <PhoneListBoard
      tone={TONE}
      ms={1200}
      phone={(w, on) => <SaryAddAllLoop width={w} playing={on} />}
      items={[
        { t: 'The products lift off the card', d: 'Owners see their own items go in.' },
        { t: 'The cart count rolls up', d: 'It confirms the count and stops double adds.' },
        { t: 'The cart bar shows the total', d: 'Money is the first thing an owner checks.' },
        { t: 'A reminder for next week', d: 'One order becomes a weekly habit.' },
      ]}
    />
  );
}
