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
   board is cut off. One button pauses every board in the chapter.
   Another chapter can use the scene with its own accent and label. */

const TONE = '#FF8A8A';
const LABEL = 'The problem, step by step';

export function ProblemSteps({ steps, accent = TONE, label = LABEL }: { steps: StoryStep[]; accent?: string; label?: string }) {
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  const stack = useMedia(STACK_QUERY);
  const [paused, setPaused] = useState(false);
  const control = reduce ? null : <MotionToggle paused={paused} onToggle={() => setPaused((p) => !p)} />;

  if (stack) return <StackedSteps steps={steps} label={label} paused={paused} control={control} />;
  if (reduce || narrow) {
    return (
      <LiveContext.Provider value={{ on: true, paused, stacked: false }}>
        <ScrollSteps steps={steps} accent={accent} label={label} control={control} />
      </LiveContext.Provider>
    );
  }
  return <StepsPinned steps={steps} accent={accent} paused={paused} control={control} />;
}
