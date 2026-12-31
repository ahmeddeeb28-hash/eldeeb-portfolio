import { motion, useInView, useReducedMotion } from 'motion/react';
import { useRef, type ReactNode } from 'react';
import { reveal } from './CaseBits';
import { LiveContext } from './Live';
import type { StoryStep } from './ScrollStory';

/* ── Stacked steps ───────────────────────────────────
   A step story on phones and very short screens: one card per step at
   its full height, so no board is cut off. A board plays only while
   its card is on screen. */

export const STACK_QUERY = '(max-width: 767px), (max-height: 560px)';

export type StackStep = StoryStep & { out?: string[] };

export function StackedSteps({ steps, label, paused, control }: { steps: StackStep[]; label: string; paused: boolean; control: ReactNode }) {
  return (
    <ol aria-label={label} className="mx-auto grid max-w-[640px] gap-5">
      {steps.map((s, i) => (
        <StackedStep key={s.t} step={s} i={i} n={steps.length} paused={paused} control={control} />
      ))}
    </ol>
  );
}

function StackedStep({ step, i, n, paused, control }: { step: StackStep; i: number; n: number; paused: boolean; control: ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  const on = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  return (
    <li ref={ref}>
      <motion.div {...(reduce ? {} : reveal)} className="rounded-[24px] border border-white/[0.07] bg-[#0F0F12] p-4">
        <div className="overflow-hidden rounded-[16px]">
          <LiveContext.Provider value={{ on, paused, stacked: true }}>{step.visual}</LiveContext.Provider>
        </div>
        <div className="px-1 pb-1 pt-4">
          <div className="mb-2 flex min-h-9 items-center justify-between gap-4">
            <p className="text-sm tabular-nums text-white/60">
              <span className="text-white">{String(i + 1).padStart(2, '0')}</span> / {String(n).padStart(2, '0')}
            </p>
            {control}
          </div>
          <h3 className="mb-2 text-xl font-semibold leading-tight tracking-[-0.03em] text-white">{step.t}</h3>
          <p className="text-base leading-relaxed text-white/65">{step.d}</p>
          {step.out && (
            <div className="mt-4 flex flex-wrap gap-2">
              {step.out.map((o) => (
                <span key={o} className="inline-flex items-center rounded-full border border-white/15 px-3 py-1 text-[13px] font-medium text-white/75">
                  {o}
                </span>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </li>
  );
}
