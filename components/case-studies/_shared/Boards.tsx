import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { Board, useLive, useTick } from './Live';

/* ── Boards for the Why and Process steps ────────────
   The few pictures those chapters need, shared by every case and drawn
   in each case's own colours: a list that lights up line by line, what
   people said, a row of screens, and a screen beside a list. They play
   while their step is on show and rest with everything visible. */

const ease = [0.22, 1, 0.36, 1] as const;

export type Tone = { bg: string; ink: string; sub: string; line: string; on: string; onInk: string };

export type Item = { t: string; d?: ReactNode; tag?: ReactNode; bad?: boolean };

const RED = '#CE2C31';

function Rows({ items, tone, active, ms = 1500, numbered = true }: { items: Item[]; tone: Tone; active?: number; ms?: number; numbered?: boolean }) {
  const tick = useTick(items.length, ms, -1);
  const k = active ?? tick;
  const { stacked } = useLive();
  return (
    <ol className="grid w-full gap-2">
      {items.map((x, i) => {
        const on = i === k;
        const c = x.bad ? RED : tone.on;
        return (
          <li
            key={x.t}
            className="flex items-center gap-3 rounded-[14px] border bg-white px-4 py-3 transition-[border-color,box-shadow] duration-300"
            style={{ borderColor: on ? c : tone.line, boxShadow: on ? `0 0 0 1px ${c}` : 'none' }}
          >
            {numbered && (
              <span
                className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[12px] font-semibold tabular-nums transition-colors duration-300"
                style={{ background: on ? c : tone.bg, color: on ? (x.bad ? '#fff' : tone.onInk) : tone.ink }}
              >
                {i + 1}
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold leading-snug">{x.t}</span>
              {x.tag && stacked && String(x.tag).length > 14 && (
                <span className="mt-0.5 block text-[13px] font-semibold" style={{ color: tone.sub }}>
                  {x.tag}
                </span>
              )}
              {x.d && (
                <span className="mt-0.5 block text-[13px] leading-snug" style={{ color: tone.sub }}>
                  {x.d}
                </span>
              )}
            </span>
            {x.tag && !(stacked && String(x.tag).length > 14) && (
              <span className="shrink-0 text-[13px] font-semibold tabular-nums" style={{ color: x.bad ? RED : tone.ink }}>
                {x.tag}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* a list, one line lit at a time. `active` holds it on one line */
export function ListBoard({ title, note, tone, ...rows }: { title?: string; note?: string; items: Item[]; tone: Tone; active?: number; ms?: number; numbered?: boolean }) {
  return (
    <Board style={{ background: tone.bg, color: tone.ink }}>
      <div className="w-full max-w-[560px]">
        {title && <p className="mb-3 text-[14px] font-semibold">{title}</p>}
        <Rows tone={tone} {...rows} />
        {note && (
          <p className="mt-3 text-[13px]" style={{ color: tone.sub }}>
            {note}
          </p>
        )}
      </div>
    </Board>
  );
}

/* what people wrote, one after another */
export function QuoteBoard({ head, quotes, tone }: { head?: ReactNode; quotes: string[]; tone: Tone }) {
  const shown = useTick(quotes.length + 2, 1300) + 1;
  return (
    <Board style={{ background: tone.bg, color: tone.ink }}>
      <div className="w-full max-w-[560px]">
        {head && <div className="mb-4 flex items-center gap-2 text-[13px]" style={{ color: tone.sub }}>{head}</div>}
        <ul className="grid gap-3">
          {quotes.map((q, i) => (
            <motion.li
              key={q}
              initial={false}
              animate={{ opacity: i < shown ? 1 : 0, y: i < shown ? 0 : 10 }}
              transition={{ duration: 0.4, ease }}
              className="rounded-[18px] rounded-bl-[4px] border bg-white px-5 py-4 text-[16px] leading-snug"
              style={{ borderColor: tone.line }}
            >
              “{q}”
            </motion.li>
          ))}
        </ul>
      </div>
    </Board>
  );
}

type Phone = { node: (w: number) => ReactNode; cap: string };

/* two or three screens side by side */
export function PhonesBoard({ phones, tone }: { phones: Phone[]; tone: Tone }) {
  const { stacked } = useLive();
  const k = useTick(phones.length, 1700, -1);
  const w = stacked ? 88 : 178;
  return (
    <Board style={{ background: tone.bg, color: tone.ink, padding: stacked ? '20px 8px' : '18px 24px' }}>
      <div className="flex w-max justify-center gap-3 md:gap-9">
        {phones.map((p, i) => (
          <figure key={p.cap} style={{ width: w }}>
            <motion.div initial={false} animate={{ y: i === k ? -4 : 0 }} transition={{ duration: 0.4, ease }}>
              {p.node(w)}
            </motion.div>
            <figcaption className="mt-3 text-center text-[13px] font-semibold leading-tight">{p.cap}</figcaption>
          </figure>
        ))}
      </div>
    </Board>
  );
}

/* a screen beside the list that explains it */
export function PhoneListBoard({ phone, title, tone, ...rows }: { phone: (w: number, on: boolean) => ReactNode; title?: string; items: Item[]; tone: Tone; active?: number; ms?: number; numbered?: boolean }) {
  const { stacked, on, paused } = useLive();
  return (
    <Board style={{ background: tone.bg, color: tone.ink, padding: stacked ? 20 : '18px 28px' }}>
      <div className={stacked ? 'grid w-full justify-items-center gap-6' : 'grid w-full max-w-[660px] grid-cols-[auto_minmax(0,1fr)] items-center gap-10'}>
        <div>{phone(stacked ? 180 : 200, on && !paused)}</div>
        <div className="w-full">
          {title && <p className="mb-3 text-[14px] font-semibold">{title}</p>}
          <Rows tone={tone} {...rows} />
        </div>
      </div>
    </Board>
  );
}
