import { CaseShell } from './_shared/CaseShell';
import { ChapterTitle } from './_shared/ChapterTitle';
import { CaseIntro, Learnings } from './_shared/CaseLayout';
import { chapterOf, spine } from './_shared/spine';
import type { CaseStudyComponentProps } from './_shared/types';
import { ReportFilm } from './report/ReportFilm';

/* ── Sary · Usability performance report ─────────────
   One unbroken scroll: the report's funnel, heatmaps and banner chart,
   the app as it was, and the designs that answered it. See report/story.ts for the words.
   Source: the two "Usability Performance Report" Figma files, Q4 2022. */

const ACCENT = '#F2BE6E';

const CHAPTERS = spine([
  ['overview', 'Overview', 'One report, every quarter.'],
  ['problem', 'Problem', 'Where shoppers stop.'],
  ['why', 'Why', 'Where they tap.'],
  ['process', 'Process', 'Following one shopper.'],
  ['solution', 'Solution', 'Three fixes.'],
  ['why-this', 'Why this', 'What each fix rests on.'],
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

        <section className="mb-16 pt-24">
          <Learnings accent={ACCENT}>
            <p>A report only matters if it changes what the team does next. Putting the numbers next to the screens is what turned a quarterly deck into a list of fixes.</p>
          </Learnings>
          <p className="mt-16 max-w-3xl text-xs leading-relaxed text-white/50">
            Figures are from Sary’s Q4 2022 report. The funnel, the banner chart and the heatmaps are redrawn from it. The 2022 screens are redrawn in English from the report’s screenshots, with stand-in products. The three fixes are my own Sary designs, set in English here, and they came after the report.
          </p>
        </section>
      </div>
    </CaseShell>
  );
}
