import { useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { LiveContext, MotionToggle } from './Live';
import { ScrollSteps } from './ScrollSteps';
import { STACK_QUERY, StackedSteps } from './StackedSteps';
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
  const stack = useMedia(STACK_QUERY);
  const [paused, setPaused] = useState(false);
  const control = reduce ? null : <MotionToggle paused={paused} onToggle={() => setPaused((p) => !p)} />;

  if (stack) return <StackedSteps steps={steps} label={LABEL} paused={paused} control={control} />;
  if (reduce || narrow) {
    return (
      <LiveContext.Provider value={{ on: true, paused, stacked: false }}>
        <ScrollSteps steps={steps} accent={TONE} label={LABEL} control={control} />
      </LiveContext.Provider>
    );
  }
  return <StepsPinned steps={steps} accent={TONE} paused={paused} control={control} />;
}
