import { motion } from 'motion/react';
import { CaseShell } from './_shared/CaseShell';
import { ChapterTitle } from './_shared/ChapterTitle';
import { CaseIntro, Learnings } from './_shared/CaseLayout';
import { reveal } from './_shared/CaseBits';
import { chapterOf, spine } from './_shared/spine';
import type { CaseStudyComponentProps } from './_shared/types';
import { ReportFilm } from './report/ReportFilm';

/* ── Sary · Usability performance report ─────────────
   One unbroken scroll: a hundred shoppers open the catalogue, ten reach
   Discover, and following them leads to three fixes. The dots and the
   three phones stay from the first question to the last answer, and
   the report's own funnel, heatmaps and banner chart join them on the
   same stage. See report/story.ts for the words.
   Source: the two "Usability Performance Report" Figma files, Q4 2022. */

const ACCENT = '#F2BE6E';

const CHAPTERS = spine([
  ['overview', 'Overview', 'One report, every quarter.'],
  ['problem', 'Problem', 'Where shoppers stop.'],
  ['why', 'Why', 'What the ten found.'],
  ['process', 'Process', 'Following one shopper.'],
  ['solution', 'Solution', 'Three fixes.'],
  ['why-this', 'Why this', 'What each fix rests on.'],
  ['ai', 'With AI', 'How I rebuilt it with Claude.'],
]);

export function SaryReportCaseStudy({ onBack, onNext }: CaseStudyComponentProps) {
  return (
    <CaseShell chapters={CHAPTERS} metaLine="Sary · Usability report" onBack={onBack} onNext={onNext} resetKey="sary-usability-report" pillId="report-tab-pill">
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-16">
        <ChapterTitle chapter={chapterOf(CHAPTERS, 'overview')} />
        <section id="overview" className="mb-24 scroll-mt-24">
          <CaseIntro
            meta={[
              ['Company', 'Sary'],
              ['Role', 'Senior Product Designer · Experience Design'],
              ['Year', 'Q4 2022'],
            ]}
            glance={{
              problem: '34,860 shoppers opened the catalogue. Only 3,357 reached Discover.',
              role: 'Senior Product Designer, Experience Design',
              result: 'Three fixes the team could act on, each tied to something shoppers did.',
            }}
            title="Only 9.63% of shoppers reached Discover."
          >
            <p>Every quarter I wrote one report on how Sary’s app was doing: what converted, where shoppers dropped off, and what we should fix next.</p>
            <p>This is the one on Discover, banners and promotions. I’ll walk you through it the way I worked through it.</p>
          </CaseIntro>
        </section>

        <ReportFilm chapters={CHAPTERS} />

        <div className="pt-24">
          <ChapterTitle chapter={chapterOf(CHAPTERS, 'ai')} />
        </div>
        <section id="ai" className="mb-16 scroll-mt-24">
          <motion.p {...reveal} className="max-w-3xl text-2xl font-semibold leading-snug tracking-[-0.02em] text-white md:text-[34px]">
            The board was finished in 2022 and read once. This year I rebuilt it with Claude, so you can walk through it instead.
          </motion.p>
          <motion.p {...reveal} className="mt-6 max-w-2xl text-lg leading-relaxed text-white/65">
            I set the brief, chose what to keep and pushed back when it felt generated. Claude read the board, checked the numbers and wrote the code.
          </motion.p>
          <Learnings accent={ACCENT}>
            <p>A report only matters if it changes what the team does next. Putting the numbers next to the screens is what turned a quarterly deck into a list of fixes.</p>
          </Learnings>
          <p className="mt-16 max-w-3xl text-xs leading-relaxed text-white/50">
            Figures are from Sary’s Q4 2022 report. The dots round them to people out of 100. The funnel and banner charts are redrawn from the report, and the heatmaps are the originals. The other screens are redrawn in English with sample products, prices and codes, and the ten taps are placed from the report’s Discover heatmap.
          </p>
        </section>
      </div>
    </CaseShell>
  );
}
