import { type ReactNode } from 'react';
import { motion } from 'motion/react';
import { Board, useStill, useTick } from '../_shared/Live';

/* ── Fresh problem boards ───────────────────────────
   The seconds after Pay as people met them, before any answer: a
   spinner to watch, a mistake noticed too late, cancel as the only way
   out, and the support messages that followed. Each plays live;
   reduced motion shows the settled state. The order is sample data. */

const ui = 'Inter, system-ui, -apple-system, sans-serif';
const ease = [0.22, 1, 0.36, 1] as const;
const INK = '#0F1F17';
const SUB = '#5B6B62';
const LINE = '#E6E8E3';
const RED = '#CE2C31';

const SURFACE = { background: '#F6F6F3', fontFamily: ui, color: INK };

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`w-full max-w-[380px] rounded-[20px] border bg-white p-5 shadow-[0_20px_40px_-24px_rgba(15,31,23,0.35)] ${className}`} style={{ borderColor: LINE }}>
      {children}
    </div>
  );
}

function Spinner() {
  const still = useStill();
  return (
    <motion.span
      className="block h-9 w-9 rounded-full border-[3px]"
      style={{ borderColor: '#DCE5DF', borderTopColor: '#1F9D63' }}
      animate={still ? { rotate: 0 } : { rotate: 360 }}
      transition={still ? { duration: 0 } : { duration: 1, repeat: Infinity, ease: 'linear' }}
    />
  );
}

/* 01 · paid, and nothing to do but watch */
export function SpinnerBoard() {
  const s = useTick(12, 1000) + 1;
  return (
    <Board style={SURFACE}>
      <Card className="flex flex-col items-center py-10 text-center">
        <Spinner />
        <p className="mt-5 text-[17px] font-semibold">Placing your order</p>
        <p className="mt-1 text-[13px]" style={{ color: SUB }}>
          Please wait
        </p>
        <p className="mt-6 text-[12px] tabular-nums" style={{ color: SUB }}>
          Watching for {s}s · nothing to tap
        </p>
      </Card>
    </Board>
  );
}

/* 02 · the mistake shows up now, while the spinner turns */
export function MistakeBoard() {
  const k = useTick(4, 1400);
  const seen = k >= 1;
  return (
    <Board style={SURFACE}>
      <div className="relative w-full max-w-[380px]">
        <Card>
          <div className="mb-4 flex items-center gap-3">
            <span className="scale-75">
              <Spinner />
            </span>
            <p className="text-[15px] font-semibold">Placing your order</p>
          </div>
          <div className="grid gap-2 text-[13px]">
            <div className="rounded-[12px] border px-3 py-2.5 transition-colors duration-300" style={{ borderColor: seen ? RED : LINE, background: seen ? '#FDECEC' : 'white' }}>
              <p className="text-[11px]" style={{ color: SUB }}>
                Delivering to
              </p>
              <p className="font-semibold">Home · Al Olaya, Building 12</p>
            </div>
            <div className="rounded-[12px] border px-3 py-2.5" style={{ borderColor: LINE }}>
              <p className="text-[11px]" style={{ color: SUB }}>
                Items
              </p>
              <p className="font-semibold">Chicken shawarma, fries, water</p>
            </div>
          </div>
        </Card>
        <motion.p
          initial={false}
          animate={{ opacity: seen ? 1 : 0, y: seen ? 0 : 6 }}
          transition={{ duration: 0.3, ease }}
          className="absolute -top-4 right-2 rounded-[12px] rounded-br-none px-3 py-2 text-[12.5px] font-medium text-white"
          style={{ background: INK }}
        >
          That’s my old address.
        </motion.p>
      </div>
    </Board>
  );
}

/* 03 · the only control on the screen cancels everything */
export function CancelBoard() {
  const k = useTick(4, 1400);
  const press = k >= 2;
  return (
    <Board style={SURFACE}>
      <Card>
        <p className="text-[15px] font-semibold">Need to change something?</p>
        <p className="mt-1 text-[13px]" style={{ color: SUB }}>
          Your whole order will be cancelled.
        </p>
        <div className="mt-5 grid gap-2">
          <motion.span
            initial={false}
            animate={{ scale: press ? 0.97 : 1 }}
            transition={{ duration: 0.2 }}
            className="grid h-10 place-items-center rounded-[12px] text-[13px] font-semibold text-white"
            style={{ background: RED }}
          >
            Cancel order
          </motion.span>
        </div>
      </Card>
    </Board>
  );
}

/* 04 · and then, support */
export function SupportBoard() {
  const msgs = ['The address on my order is wrong', 'Where’s my food?', 'I picked the wrong item, can I change it?', 'Any update on my order?'];
  const n = useTick(msgs.length + 2, 1100);
  const shown = Math.min(n + 1, msgs.length);
  return (
    <Board style={SURFACE}>
      <Card>
        <p className="mb-4 flex items-center justify-between text-[15px] font-semibold">
          Support
          <span className="text-[12px] font-normal tabular-nums" style={{ color: SUB }}>
            {shown} new
          </span>
        </p>
        <ol className="grid gap-2">
          {msgs.map((m, i) => (
            <motion.li key={m} initial={false} animate={{ opacity: i < shown ? 1 : 0, y: i < shown ? 0 : 8 }} transition={{ duration: 0.3, ease }} className="w-fit max-w-[85%] rounded-[14px] rounded-bl-none px-3 py-2 text-[13px]" style={{ background: '#EEF1EC' }}>
              {m}
            </motion.li>
          ))}
        </ol>
      </Card>
    </Board>
  );
}
