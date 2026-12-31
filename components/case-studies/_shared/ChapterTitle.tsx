import { motion } from 'motion/react';
import type { Chapter } from './types';

/* ── Chapter opener ───────────────────────────────────
   The start of each chapter: a thin rule, then the section's name as a
   large headline with its one line beside it. No colour, so the work
   itself carries the page. `tone` and `total`
   are kept so callers don't change. */
export function ChapterTitle({
  chapter,
}: {
  chapter: Chapter;
  tone?: 'white' | 'teal' | 'red';
  total?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="pt-6 mb-10 md:mb-12 border-t border-white/10"
    >
      <p className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
        <span className="text-[40px] font-semibold leading-none tracking-[-0.04em] text-white md:text-[64px]">{chapter.label}</span>
        <span className="text-base text-white/60 md:text-lg">{chapter.beat}</span>
      </p>
    </motion.div>
  );
}
