import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { ChapterTitle } from './ChapterTitle';
import { reveal } from './CaseBits';
import type { Chapter } from './types';

/* ── Section ──
   One chapter of a case study: the chapter opener, a heading, an
   optional lead line, then the chapter's content. */
export function Section({
  chapter,
  total,
  tone,
  title,
  lead,
  children,
}: {
  chapter: Chapter;
  total?: string;
  tone?: 'teal';
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <>
      <ChapterTitle chapter={chapter} total={total} tone={tone} />
      <section id={chapter.id} className="mb-28 md:mb-36 scroll-mt-24">
        <motion.h2 {...reveal} className="text-white text-3xl md:text-5xl font-semibold tracking-[-0.03em] leading-[1.05] max-w-3xl">
          {title}
        </motion.h2>
        {lead && (
          <motion.p {...reveal} className="text-white/55 text-base md:text-lg leading-relaxed max-w-2xl mt-4">
            {lead}
          </motion.p>
        )}
        <motion.div {...reveal} className="mt-10 md:mt-12">
          {children}
        </motion.div>
      </section>
    </>
  );
}
