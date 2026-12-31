import { motion } from 'motion/react';
import { Board, useLive, useTick } from '../_shared/Live';
import { C } from './SampoUI';

/* ── Problem boards ─────────────────────────────────
   The problem as merchants met it, before any answer: the engine left
   off, the settings they were asked for, the one number they had to
   trust, and the silence after. Two boards annotate the real earlier
   screens; the other two play the moment live. Reduced motion shows
   the settled state. */

const ui = 'Inter, system-ui, -apple-system, sans-serif';
const ease = [0.22, 1, 0.36, 1] as const;
const RED = '#CE2C31';

const SURFACE = { background: C.surf, fontFamily: ui, color: C.ink };

function Toggle({ on }: { on: boolean }) {
  return (
    <span className="relative inline-block h-[18px] w-8 shrink-0 rounded-full transition-colors duration-300" style={{ background: on ? C.indigo : '#D9D7E5' }}>
      <span className="absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white shadow transition-[left] duration-300" style={{ left: on ? 16 : 2 }} />
    </span>
  );
}

function Pointer() {
  return (
    <svg width="18" height="18" viewBox="0 0 14 14" aria-hidden>
      <path d="M1 1l11 5-5 1.5L5.5 13z" fill={C.ink} stroke="white" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

/* 01 · the engine is ready, the merchant hovers over the switch and leaves it */
export function LeftOffBoard() {
  const rows = ['Discount low stock', 'Discounts for returning customers', 'Markup for high traffic'];
  // 0 arrive, 1 hover, 2 doubt, 3 leave
  // at rest it stays on the doubt, which is the point of the step
  const k = useTick(5, 1300, 2);
  const at = { left: ['18%', '86%', '86%', '86%', '40%'][k], top: ['92%', '50%', '50%', '50%', '96%'][k] };
  return (
    <Board style={SURFACE}>
      <div className="relative w-full max-w-[460px]">
        <div className="rounded-[16px] border p-5" style={{ background: C.card, borderColor: C.line }}>
          <p className="text-[15px] font-semibold">Pricing strategies</p>
          <p className="mb-4 text-[12px]" style={{ color: C.sub }}>
            Ready to set your prices automatically
          </p>
          <ul className="grid gap-2">
            {rows.map((r) => (
              <li key={r} className="flex items-center justify-between gap-3 rounded-[10px] border px-3 py-2.5 text-[13px]" style={{ borderColor: C.line }}>
                {r}
                <Toggle on={false} />
              </li>
            ))}
          </ul>
        </div>
        {/* the doubt, at the switch */}
        <motion.div
          initial={false}
          animate={{ opacity: k === 2 || k === 3 ? 1 : 0, y: k === 2 || k === 3 ? 0 : 6 }}
          transition={{ duration: 0.3, ease }}
          className="absolute -top-3 right-0 rounded-[12px] rounded-br-none px-3 py-2 text-[12.5px] font-medium text-white"
          style={{ background: C.ink }}
        >
          What will this do to my prices?
        </motion.div>
        <motion.span className="absolute" initial={false} animate={at} transition={{ duration: 1, ease }}>
          <Pointer />
        </motion.span>
      </div>
    </Board>
  );
}

type Crop = [x0: number, y0: number, x1: number, y1: number];
type Note = { x: number; y: number; t: string; close: Crop };

/* a part of a screen; crop is in % of the whole screen */
function Cropped({ img, alt, crop, children }: { img: string; alt: string; crop: Crop; children?: React.ReactNode }) {
  const [x0, y0, x1, y1] = crop;
  const cw = x1 - x0;
  const ch = y1 - y0;
  return (
    <div
      className="relative w-full overflow-hidden rounded-[12px] bg-white"
      // the outline is a shadow: a real border would throw the crop off
      style={{ boxShadow: `0 0 0 1px ${C.line}, 0 20px 40px -24px rgba(20,18,43,0.4)`, aspectRatio: `${cw * 1.44} / ${ch}` }}
    >
      <img src={img} alt={alt} className="absolute block max-w-none" style={{ width: `${10000 / cw}%`, left: `${(-x0 * 100) / cw}%`, top: `${(-y0 * 100) / ch}%` }} />
      {children}
    </div>
  );
}

function Num({ children }: { children: number }) {
  return (
    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: RED }}>
      {children}
    </span>
  );
}

/* the real earlier screen, zoomed to the part that matters, with what
   a merchant had to make sense of. Notes are placed in % of the whole
   screen. On phones each note gets its own close-up instead, so the
   screen stays readable. */
function Annotated({ img, alt, crop, notes }: { img: string; alt: string; crop: Crop; notes: Note[] }) {
  const { stacked } = useLive();
  const k = useTick(notes.length + 1, 1600);
  const shown = Math.min(k + 1, notes.length);
  const [x0, y0, x1, y1] = crop;
  if (stacked) {
    return (
      <Board style={SURFACE}>
        <ol className="grid w-full max-w-[440px] gap-6">
          {notes.map((n, i) => (
            <li key={i}>
              <Cropped img={img} alt={i === 0 ? alt : ''} crop={n.close} />
              <p className="mt-2.5 flex gap-2 text-[14px] leading-snug">
                <Num>{i + 1}</Num>
                {n.t}
              </p>
            </li>
          ))}
        </ol>
      </Board>
    );
  }
  return (
    <Board style={SURFACE}>
      <div className="flex w-full max-w-[860px] flex-col gap-5">
        <Cropped img={img} alt={alt} crop={crop}>
          {notes.map((n, i) => (
            <motion.span
              key={i}
              aria-hidden
              initial={false}
              animate={{ opacity: i < shown ? 1 : 0, scale: i < shown ? 1 : 0.5 }}
              transition={{ duration: 0.3, ease }}
              className="absolute -ml-3.5 -mt-3.5 grid h-7 w-7 place-items-center rounded-full text-[13px] font-bold text-white ring-2 ring-white"
              style={{ left: `${((n.x - x0) / (x1 - x0)) * 100}%`, top: `${((n.y - y0) / (y1 - y0)) * 100}%`, background: RED }}
            >
              {i + 1}
            </motion.span>
          ))}
        </Cropped>
        <ol className="grid gap-4" style={{ gridTemplateColumns: `repeat(${notes.length}, minmax(0, 1fr))` }}>
          {notes.map((n, i) => (
            <motion.li key={i} initial={false} animate={{ opacity: i < shown ? 1 : 0.65 }} transition={{ duration: 0.3 }} className="flex gap-2 text-[13.5px] leading-snug">
              <Num>{i + 1}</Num>
              {n.t}
            </motion.li>
          ))}
        </ol>
      </div>
    </Board>
  );
}

/* 02 · the engine's own settings, handed to the merchant */
export function SettingsBoard() {
  return (
    <Annotated
      img="/images/case-studies/sampo/iteration-params.webp"
      alt="The earlier settings screen: stock thresholds and markup ranges"
      crop={[22, 33, 98, 63]}
      notes={[
        { x: 58, y: 36.4, t: 'A stock threshold, anywhere from 0 to 10,000,000', close: [42.1, 36.4, 64.5, 42.4] },
        { x: 86, y: 46.5, t: 'Markups set between 300% and 900%', close: [76.5, 48.6, 96, 54.6] },
        { x: 26.6, y: 57.3, t: 'A “negative” markup that quietly becomes a discount', close: [28.2, 55.2, 51, 61.4] },
      ]}
    />
  );
}

/* 03 · one forecast and one switch */
export function PromiseBoard() {
  return (
    <Annotated
      img="/images/case-studies/sampo/iteration-toggle.webp"
      alt="The earlier strategy screen: one forecast and one enable switch"
      crop={[22, 63, 98, 98]}
      notes={[
        { x: 31.2, y: 77.9, t: 'One forecast, +28% revenue, read as a promise', close: [23.3, 68.4, 46.5, 83.2] },
        { x: 83, y: 94, t: 'Live at once, with no test first', close: [55.6, 90.9, 82, 97.3] },
      ]}
    />
  );
}

/* 04 · live, and nothing to see: the days pass, the result stays empty */
export function SilentBoard() {
  const day = useTick(30, 220) + 1;
  return (
    <Board style={SURFACE}>
      <div className="w-full max-w-[460px] rounded-[16px] border p-5" style={{ background: C.card, borderColor: C.line }}>
        <div className="mb-4 flex items-center justify-between">
          <p className="text-[15px] font-semibold">Discounts for returning customers</p>
          <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: C.carefulBg, color: '#0F7A4E' }}>
            Active
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {['Revenue', 'Profit'].map((m) => (
            <div key={m} className="rounded-[10px] border px-3 py-3" style={{ borderColor: C.line }}>
              <p className="text-[11px]" style={{ color: C.sub }}>
                {m}
              </p>
              <p className="text-[22px] font-semibold" style={{ color: C.faint }}>
                —
              </p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between text-[12px]" style={{ color: C.sub }}>
          <span className="tabular-nums">Live for {day} {day === 1 ? 'day' : 'days'} · no result shown</span>
          <span className="rounded-[8px] border px-2.5 py-1 font-semibold" style={{ borderColor: C.line, color: C.ink }}>
            Disable
          </span>
        </div>
      </div>
    </Board>
  );
}
