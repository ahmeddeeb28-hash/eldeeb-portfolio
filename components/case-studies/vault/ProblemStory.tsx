import { useEffect, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

/* ── Vault problem boards ───────────────────────────
   The plan as a shopper meets it today, before any answer: a small
   pay-today on the product page, the steps of committing, and a
   different number at the last step with no reason. Each plays live;
   reduced motion shows the settled state. Figures are the case's own
   example (SAR 999.75 shown, SAR 2,499 asked). */

const ui = 'Inter, system-ui, -apple-system, sans-serif';
const ease = [0.22, 1, 0.36, 1] as const;
const INK = '#151412';
const SUB = '#6B6A63';
const LINE = '#E6E4DD';
const RED = '#E5484D';

function useTick(n: number, ms: number) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(reduce ? n - 1 : 0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), ms);
    return () => clearInterval(t);
  }, [n, ms, reduce]);
  return i;
}

function Board({ children }: { children: ReactNode }) {
  return (
    <div className="grid h-full w-full place-items-center p-5 md:p-8" style={{ background: '#F2F0EA', fontFamily: ui, color: INK }}>
      {children}
    </div>
  );
}

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`w-full max-w-[380px] rounded-[20px] border bg-white p-5 shadow-[0_20px_40px_-24px_rgba(21,20,18,0.35)] ${className}`} style={{ borderColor: LINE }}>
      {children}
    </div>
  );
}

/* 01 · the product page: a small number, and it reads like the plan */
export function ShownBoard() {
  const k = useTick(4, 1400);
  return (
    <Board>
      <Card>
        <p className="text-[13px]" style={{ color: SUB }}>
          Pay today
        </p>
        <motion.p
          initial={false}
          animate={{ scale: k >= 1 ? 1.04 : 1 }}
          transition={{ duration: 0.4, ease }}
          className="origin-left text-[40px] font-extrabold tabular-nums tracking-[-0.04em]"
        >
          SAR 999.75
        </motion.p>
        <p className="text-[13px]" style={{ color: SUB }}>
          Then the same each month. 0% interest.
        </p>
        <span className="mt-5 grid h-11 place-items-center rounded-[12px] text-[14px] font-semibold text-white" style={{ background: INK }}>
          Continue to checkout
        </span>
      </Card>
    </Board>
  );
}

/* 02 · committing: cart, address, ID check, OTP, one after another */
export function CommitBoard() {
  const steps = ['Cart', 'Address', 'ID check', 'OTP'];
  const k = useTick(steps.length + 2, 1000);
  const done = Math.min(k, steps.length);
  return (
    <Board>
      <Card>
        <p className="mb-4 text-[15px] font-semibold">Checkout</p>
        <ol className="grid gap-2">
          {steps.map((s, i) => {
            const ok = i < done;
            const now = i === done;
            return (
              <li key={s} className="flex items-center justify-between rounded-[12px] border px-3 py-2.5 text-[13px]" style={{ borderColor: now ? INK : LINE }}>
                <span className={ok || now ? 'font-semibold' : ''} style={{ color: ok || now ? INK : SUB }}>
                  {s}
                </span>
                <motion.span initial={false} animate={{ opacity: ok ? 1 : 0, scale: ok ? 1 : 0.6 }} transition={{ duration: 0.25 }} className="text-[12px] font-semibold" style={{ color: '#1F9D63' }}>
                  Done
                </motion.span>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-[12px]" style={{ color: SUB }}>
          The plan is still SAR 999.75 today, as far as the shopper knows.
        </p>
      </Card>
    </Board>
  );
}

/* 03 · the last step: a different number, no reason, accept or leave */
export function ChangedBoard() {
  const reduce = useReducedMotion();
  const k = useTick(5, 1300);
  const changed = reduce || k >= 1;
  return (
    <Board>
      <Card>
        <p className="text-[13px]" style={{ color: SUB }}>
          Pay today
        </p>
        <div className="relative h-[52px]">
          <motion.p initial={false} animate={{ opacity: changed ? 0 : 1, y: changed ? -14 : 0 }} transition={{ duration: 0.4, ease }} className="absolute text-[40px] font-extrabold tabular-nums tracking-[-0.04em]">
            SAR 999.75
          </motion.p>
          <motion.p initial={false} animate={{ opacity: changed ? 1 : 0, y: changed ? 0 : 14 }} transition={{ duration: 0.4, ease }} className="absolute text-[40px] font-extrabold tabular-nums tracking-[-0.04em]" style={{ color: RED }}>
            SAR 2,499
          </motion.p>
        </div>
        <p className="text-[13px]" style={{ color: SUB }}>
          No reason given.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <span className="grid h-11 place-items-center rounded-[12px] border text-[14px] font-semibold" style={{ borderColor: LINE }}>
            Leave
          </span>
          <span className="grid h-11 place-items-center rounded-[12px] text-[14px] font-semibold text-white" style={{ background: INK }}>
            Accept
          </span>
        </div>
      </Card>
    </Board>
  );
}
