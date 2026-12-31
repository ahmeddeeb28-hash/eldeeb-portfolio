import { motion } from 'motion/react';
import { ListBoard, type Tone } from '../_shared/Boards';
import { Board, useLive, useTick } from '../_shared/Live';
import { FIXES, FUNNEL, HEAT, TILES } from './ReportData';

/* ── The report, step by step ────────────────────────
   How each quarter's report was put together, and why each fix was the
   one to make. Every figure and screen is from the Q4 2022 board. */

const TONE: Tone = { bg: '#EFF5FB', ink: '#1E3A8A', sub: '#5B6478', line: '#D9E5F1', on: '#1E3A8A', onInk: '#fff' };
const IMG = '/images/case-studies/sary-report';
const ease = [0.22, 1, 0.36, 1] as const;

/* 01 · how many shoppers reached each step */
export function CountBoard() {
  const shown = useTick(FUNNEL.length + 2, 900) + 1;
  return (
    <Board style={{ background: TONE.bg, color: TONE.ink }}>
      <ol className="grid w-full max-w-[600px] gap-4">
        {FUNNEL.map((f, i) => (
          <li key={f.k}>
            <p className="mb-1.5 flex items-baseline justify-between text-[15px] font-semibold">
              {f.k}
              <span className="tabular-nums">{f.n.toLocaleString('en-US')}</span>
            </p>
            <span className="block h-7 overflow-hidden rounded-[8px] bg-white">
              <motion.span className="block h-full origin-left rounded-[8px]" style={{ background: i === FUNNEL.length - 1 ? '#8B5CF6' : TONE.on, width: `${f.pct}%` }} initial={false} animate={{ scaleX: i < shown ? 1 : 0 }} transition={{ duration: 0.6, ease }} />
            </span>
          </li>
        ))}
      </ol>
    </Board>
  );
}

/* 02 · each campaign surface beside the quarter before */
export function QuarterBoard() {
  const on = useTick(4, 1300) >= 1;
  const rows = TILES.filter((t) => t.q.Q3 && t.q.Q4);
  return (
    <Board style={{ background: TONE.bg, color: TONE.ink }}>
      <div className="grid w-full max-w-[600px] gap-7">
        {rows.map((r) => (
          <div key={r.k}>
            <p className="mb-2 text-[16px] font-semibold">{r.k}</p>
            {(['Q3', 'Q4'] as const).map((q) => {
              const v = r.q[q]![0];
              return (
                <div key={q} className="mb-1.5 grid grid-cols-[32px_minmax(0,1fr)_60px] items-center gap-3 text-[14px]">
                  <span style={{ color: TONE.sub }}>{q}</span>
                  <span className="h-6 overflow-hidden rounded-[7px] bg-white">
                    <motion.span className="block h-full origin-left rounded-[7px]" style={{ background: q === 'Q4' ? TONE.on : '#9DB4DC', width: `${v * 2}%` }} initial={false} animate={{ scaleX: q === 'Q3' || on ? 1 : 0 }} transition={{ duration: 0.6, ease }} />
                  </span>
                  <span className="text-right font-semibold tabular-nums">{v}%</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </Board>
  );
}

const pic = (img: string, w: number) => <img src={`${IMG}/${img}.webp`} alt="" width={w} className="block h-auto rounded-[16px] shadow-[0_18px_36px_-18px_rgba(30,58,138,0.5)]" />;

/* 03 · where people tapped, screen by screen */
export function HeatBoard() {
  const { stacked } = useLive();
  const k = useTick(HEAT.length, 1700, -1);
  const w = stacked ? 68 : 148;
  return (
    <Board style={{ background: TONE.bg, color: TONE.ink, padding: stacked ? '20px 8px' : '18px 24px' }}>
      <div className="flex w-max justify-center gap-2 md:gap-6">
        {HEAT.map((h, i) => (
          <figure key={h.img} style={{ width: w }}>
            <motion.div initial={false} animate={{ opacity: k === -1 || i === k ? 1 : 0.55 }} transition={{ duration: 0.4 }}>
              {pic(h.img, w)}
            </motion.div>
            <figcaption className="mt-2.5 text-center text-[13px] font-semibold leading-tight">{h.t}</figcaption>
          </figure>
        ))}
      </div>
    </Board>
  );
}

/* 04 · the list the team left with */
export const FixBoard = () => <ListBoard tone={TONE} items={FIXES.map((t) => ({ t }))} />;

/* why this fix: what the board showed, then what I asked for */
export function EvidenceBoard({ img, saw, fix }: { img: string; saw: string; fix: string }) {
  const { stacked } = useLive();
  const on = useTick(4, 1400) >= 1;
  return (
    <Board style={{ background: TONE.bg, color: TONE.ink, padding: stacked ? 20 : '18px 28px' }}>
      <div className={stacked ? 'grid w-full justify-items-center gap-6' : 'grid max-w-[640px] grid-cols-[auto_minmax(0,1fr)] items-center gap-12'}>
        {pic(img, stacked ? 170 : 196)}
        <dl className="grid gap-6">
          <div>
            <dt className="mb-1 text-[14px]" style={{ color: TONE.sub }}>
              What the board showed
            </dt>
            <dd className="text-[19px] font-semibold leading-snug">{saw}</dd>
          </div>
          <motion.div initial={false} animate={{ opacity: on ? 1 : 0, y: on ? 0 : 12 }} transition={{ duration: 0.45, ease }}>
            <dt className="mb-1 text-[14px]" style={{ color: TONE.sub }}>
              What I asked for
            </dt>
            <dd className="text-[19px] font-semibold leading-snug">{fix}</dd>
          </motion.div>
        </dl>
      </div>
    </Board>
  );
}
