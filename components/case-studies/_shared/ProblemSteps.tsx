import { motion, useInView, useReducedMotion } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import { reveal } from './CaseBits';
import { LiveContext, MotionToggle } from './Live';
import { ScrollSteps } from './ScrollSteps';
import { StepsPinned, useMedia, useNarrow, type StoryStep } from './ScrollStory';

/* ── The Problem chapter ─────────────────────────────
   The same scene in every case: the problem only, one step at a time,
   with a board per step. Wide screens pin it to the scroll; phones and
   very short screens get one card per step at its full height, so no
   board is cut off. One button pauses every board in the chapter. */

const TONE = '#FF8A8A';
const LABEL = 'The problem, step by step';

export function ProblemSteps({ steps }: { steps: StoryStep[] }) {
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  const stack = useMedia('(max-width: 767px), (max-height: 560px)');
  const [paused, setPaused] = useState(false);
  const control = reduce ? null : <MotionToggle paused={paused} onToggle={() => setPaused((p) => !p)} />;

  if (stack) {
    return (
      <ol aria-label={LABEL} className="mx-auto grid max-w-[640px] gap-5">
        {steps.map((s, i) => (
          <StackedStep key={s.t} step={s} i={i} n={steps.length} paused={paused} control={control} />
        ))}
      </ol>
    );
  }
  if (reduce || narrow) {
    return (
      <LiveContext.Provider value={{ on: true, paused, stacked: false }}>
        <ScrollSteps steps={steps} accent={TONE} label={LABEL} control={control} />
      </LiveContext.Provider>
    );
  }
  return <StepsPinned steps={steps} accent={TONE} paused={paused} control={control} />;
}

function StackedStep({ step, i, n, paused, control }: { step: StoryStep; i: number; n: number; paused: boolean; control: ReactNode }) {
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
        </div>
      </motion.div>
    </li>
  );
}
