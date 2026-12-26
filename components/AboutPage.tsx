import { motion } from 'motion/react';
import { useState } from 'react';
import { Mail, Linkedin, Download, Check } from 'lucide-react';
import { CaseShell } from './case-studies/_shared/CaseShell';
import type { Chapter } from './case-studies/_shared/types';
import { ds } from '../styles/designSystem';

/* About page type: one display face for headings, one serif for a few
   large gold accents, Inter for everything you read. Sentence case
   throughout; no tracked caps, no small italics. */
const DISPLAY = '"Inter Tight", Inter, system-ui, sans-serif';
const SERIF = '"Instrument Serif", Georgia, serif';
const ABOUT_TYPE_CSS = `
.about-type h2, .about-type h3, .about-type h4 { font-family: ${DISPLAY}; }
`;

const LINKEDIN_URL = 'https://www.linkedin.com/in/el-deeb-39032b131/';
const RESUME_URL = '/cv/Ahmad_Eldeeb_Lead_Product_Designer_CV.pdf';

/* ── Chapter spine — mirrors the case-study cinematic language but with
   a warmer, more personal set of beats. ────────────────────────────── */
const CHAPTERS: Chapter[] = [
  { id: 'intro', num: '01', roman: 'I', label: 'Intro', beat: 'Who I am.' },
  { id: 'what', num: '02', roman: 'II', label: 'What I do', beat: 'Where I help teams most.' },
  { id: 'experience', num: '03', roman: 'III', label: 'Experience', beat: 'Where I\u2019ve done the work.' },
  { id: 'timeline', num: '04', roman: 'IV', label: 'Timeline', beat: 'The milestones behind the titles.' },
  { id: 'beyond', num: '05', roman: 'V', label: 'Beyond work', beat: 'Outside work.' },
  { id: 'connect', num: '06', roman: 'VI', label: 'Connect', beat: 'Email or LinkedIn.' },
];

/* Section heading: two-tone h2 in Inter Tight 600. The label reads in
   white, the optional beat follows in a dimmer white on the same line. */
function SectionHeader({
  label,
  beat,
  align = 'left',
}: {
  label: string;
  beat?: string;
  align?: 'left' | 'center';
}) {
  const centered = align === 'center';
  return (
    <div className={`mb-12 md:mb-16 ${centered ? 'text-center' : ''}`}>
      <h2
        style={{
          fontFamily: DISPLAY,
          fontWeight: 600,
          fontSize: 'clamp(34px, 4.2vw, 58px)',
          letterSpacing: '-0.042em',
          lineHeight: 1.02,
          color: '#FFFFFF',
        }}
      >
        {label}.
        {beat && (
          <>
            {' '}
            <span style={{ color: 'rgba(255,255,255,0.42)' }}>{beat}</span>
          </>
        )}
      </h2>
    </div>
  );
}

/* ── 01 · Intro ─────────────────────────────────────────────────────
   Who I am in two sentences, under a round portrait, with one way to
   start working together. The résumé sits beside it for recruiters. */
const ACCENT = 'rgba(220,190,140,1)';

function IntroSection() {
  return (
    <section id="intro" data-track-area="about-intro" className="relative px-6 pt-20 md:pt-28 pb-24 md:pb-32">
      <div className="mx-auto max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-12 w-40 h-40 md:w-48 md:h-48 rounded-full overflow-hidden"
          style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.12), 0 30px 60px -20px rgba(0,0,0,0.8)' }}
        >
          <img src="/images/profile.jpg" alt="Ahmad Eldeeb" className="w-full h-full object-cover" />
        </motion.div>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="text-white leading-[1.25] tracking-[-0.01em] mb-6"
          style={{ fontSize: 'clamp(1.5rem, 3.4vw, 2.6rem)' }}
        >
          <span style={{ color: ACCENT }}>I’m Ahmad.</span> I lead product design teams and design digital products, design
          systems and AI tools for companies from early-stage startups to established platforms.
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="text-white leading-[1.25] tracking-[-0.01em]"
          style={{ fontSize: 'clamp(1.5rem, 3.4vw, 2.6rem)' }}
        >
          My work spans e-commerce, SaaS, fintech, AI and gaming, with teams across Europe and the Gulf.
        </motion.p>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-6 mt-12"
        >
          <a
            href="mailto:ahmeddeeb28@gmail.com"
            className="inline-flex items-center gap-2.5 h-12 px-7 rounded-full bg-white text-black text-[15px] font-semibold transition-colors hover:bg-white/90"
            style={{ textDecoration: 'none' }}
          >
            <Mail size={16} strokeWidth={2.25} /> Email me
          </a>
          <a
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-white/70 hover:text-white text-[15px] font-medium transition-colors"
            style={{ textDecoration: 'none' }}
          >
            <Download size={15} strokeWidth={2.25} /> Download CV
          </a>
        </motion.div>
      </div>
    </section>
  );
}

/* ── 02 · What I do ─────────────────────────────────────────────────
   One statement of the job, then the work in three columns. */
const WHAT: [string, string[]][] = [
  ['Leadership and strategy', ['Design team leadership', 'Design reviews and mentoring', 'Product and design strategy']],
  ['Product design', ['App and web design', 'Design systems', 'Data-heavy dashboards']],
  ['AI and growth', ['AI-built prototypes', 'AI design workflows', 'Experiments and metrics']],
];

function WhatIDoSection() {
  return (
    <section id="what" className="relative px-6 py-24 md:py-32 border-t border-white/5">
      <div className="mx-auto" style={{ maxWidth: ds.layout.contentMaxWidth }}>
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px 0px' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-8 max-w-4xl mx-auto"
          style={{
            fontFamily: DISPLAY,
            fontWeight: 600,
            fontSize: 'clamp(34px, 4.2vw, 58px)',
            letterSpacing: '-0.042em',
            lineHeight: 1.02,
            color: '#FFFFFF',
          }}
        >
          I lead teams that turn complex problems into{' '}
          <span style={{ color: 'rgba(255,255,255,0.42)' }}>products people use.</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-80px 0px' }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-white/60 text-center text-[17px] leading-relaxed max-w-2xl mx-auto mb-20 md:mb-28"
        >
          I set direction, design the hard parts and coach designers.
        </motion.p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          {WHAT.map(([group, items], gi) => (
            <motion.div
              key={group}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px 0px' }}
              transition={{ duration: 0.6, delay: gi * 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="text-sm font-semibold mb-6" style={{ color: ACCENT }}>
                {group}
              </p>
              <ul className="grid gap-5">
                {items.map((it) => (
                  <li key={it} className="flex items-center gap-4 text-white text-lg md:text-xl">
                    <span className="w-8 h-8 rounded-full bg-white text-black grid place-items-center flex-none">
                      <Check size={16} strokeWidth={3} />
                    </span>
                    {it}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── 03 · Experience ──────────────────────────────────────────────────
   A quiet, scannable record of where I've done the work. Two current
   roles get room to breathe as small cards; earlier roles collapse into
   a compact linear list so the eye can travel the résumé in one glance
   instead of parsing paragraphs. Deliberately low-density — the Story
   chapter carries the emotional weight of the bio. */

/* Each role carries the city stamps for where the company operates —
   the same passport-stamp mark used in Beyond Work, borrowed here as
   a compact, glance-able location tag on the right edge of each card. */
type RoleLocation = { city: string; country: string; flag: string };
type Role = {
  role: string;
  company: string;
  domain: string;
  period: string;
  location: string;         // human-readable, e.g. "Poland & Saudi Arabia"
  stamps: RoleLocation[];   // rendered on the right side of the card
  lines: string[];          // 2–3 short sentences describing the work
  current?: boolean;
};

/* Each line is one shipped outcome, written outcome-first so the verb and
   the number land before the context does. Corporates read the top of each
   card for scope — team size, systems, cross-functional ownership. Startups
   read for velocity and lift. Every role carries both, in that order, and
   every claim traces back to the CV rather than to adjectives. */
const CURRENT_ROLE: Role = {
  role: 'Lead Game Product Designer',
  company: 'Lobah Gaming',
  domain: 'Gaming',
  period: 'Jan 2025 to now',
  location: 'Poland (Remote)',
  stamps: [{ city: 'Warsaw', country: 'PL', flag: 'PL' }],
  lines: [
    'Directing design across three titles (Samla, IceBreaker, Jackaroo) on one shared game design system.',
    'Redesigned how new players get into the game, so they reach play faster with less friction in their first sessions.',
    'Run UX review, game QA, and roadmap alignment across product, engineering, and art.',
  ],
  current: true,
};

const PAST_ROLES: Role[] = [
  {
    role: 'Product Design Consultant (Contract)',
    company: 'Sampo AI',
    domain: 'AI · SaaS',
    period: 'Nov 2024 to Dec 2025',
    location: 'Finland (Remote)',
    stamps: [{ city: 'Helsinki', country: 'FI', flag: 'FI' }],
    lines: [
      'Started as a freelance project and became a 14-month contract: owned end-to-end design for an early-stage AI pricing engine, from vision and structure to launch UX.',
      'Designed the pricing dashboards, onboarding and segmentation. In pilot testing the dashboards drew more usage and setup got easier.',
      'Designed acquisition journeys and partner-facing experiences, working directly with the founders on GTM and roadmap.',
    ],
  },
  {
    role: 'Product Design Lead',
    company: 'Hakbah',
    domain: 'Fintech',
    period: 'Oct 2023 to Dec 2024',
    location: 'Riyadh, Saudi Arabia',
    stamps: [{ city: 'Riyadh', country: 'SA', flag: 'SA' }],
    lines: [
      'Redesigned the core savings flows for a Saudi fintech and added a visual savings tracker, growing weekly active users.',
      'Rebuilt notification segmentation, raising open rates 35% and lifting feature adoption.',
      'Co-authored the Tawuniya partnership requirements, mentored the designers and set one design standard across app, web and notifications.',
    ],
  },
  {
    role: 'Product Design Lead',
    company: 'Sary',
    domain: 'B2B E-commerce',
    period: 'Sep 2021 to Sep 2023',
    location: 'Riyadh, Saudi Arabia & Egypt',
    stamps: [{ city: 'Riyadh', country: 'SA', flag: 'SA' }],
    lines: [
      'Senior Product Designer (Sep 2021 to Dec 2022), then Product Design Lead (Jan 2023 to Sep 2023): managed 8 designers across 3 product squads and set quarterly design OKRs with the VP of Product.',
      'Rolled out a tokenized design system to 25+ engineers, cutting handoff time 30%.',
      'Redesigned driver delivery (+36% order-closure accuracy, fewer delivery failures) and B2B purchasing journeys.',
    ],
  },
  {
    role: 'Senior Product Designer',
    company: 'Zyda',
    domain: 'SaaS · F&B Commerce',
    period: 'Jul 2020 to Aug 2021',
    location: 'Kuwait City, Kuwait',
    stamps: [{ city: 'Kuwait', country: 'KW', flag: 'KW' }],
    lines: [
      'Led design across 10+ web and app launches for a Gulf restaurant commerce platform.',
      'Optimized ordering journeys end to end, from visitor sign-up to successful and repeat orders.',
      'Launched storefronts, online ordering, dine-in and subscriptions.',
    ],
  },
  {
    role: 'Senior Product Designer',
    company: 'Nafas',
    domain: 'Wellness',
    period: 'Mar 2020 to Jun 2020',
    location: 'Riyadh, Saudi Arabia',
    stamps: [{ city: 'Riyadh', country: 'SA', flag: 'SA' }],
    lines: [
      'Helped shape the first version of a meditation and wellness app, from concept through development. It was later acquired.',
    ],
  },
  {
    role: 'Senior Product Designer',
    company: 'AqarMap',
    domain: 'Real Estate',
    period: 'May 2019 to Feb 2020',
    location: 'Cairo, Egypt',
    stamps: [{ city: 'Cairo', country: 'EG', flag: 'EG' }],
    lines: [
      'Rebuilt consumer search for Egypt\u2019s largest real-estate marketplace, lifting result relevance from 54% to 80%.',
      'Redesigned onboarding and notification journeys to raise new-user activation.',
    ],
  },
];

/* Numbers are what the eye actually stops on when someone is skimming ten
   résumés, so metrics get lifted out of the sentence with weight and the
   accent colour while the rest stays body copy. Splitting on a capturing
   group puts every match at an odd index, which avoids the stateful
   lastIndex trap that comes with reusing a /g regex.
   Matches percentages (40%, +34%), counts (10+, 25+), and bare
   team-scale figures (8 designers, 3 squads). */
const METRIC = /([+−-]?\d+(?:\.\d+)?%|\b\d+\+|\b\d+(?=\s(?:designers|engineers|squads|titles|features)))/g;

/* Twenty-five permanent underlines would turn a page of achievements into a
   page of stripes, so the line is treated as an instrument rather than a mark.
   It wipes in beneath the number, holds for a beat, then clears off to the
   right and leaves nothing behind. What stays is the colour, which the line
   appears to deposit on its way past.
   That split is the whole idea: the movement is what catches the eye, the
   colour is what keeps it, and because no rule ever settles the section can
   carry any number of metrics without accumulating clutter.
   The exit is a second scaleX collapse rather than a fade, with originX
   flipped to the right edge while the bar is still at full width, so the
   switch is invisible and the whole gesture stays on the compositor.
   `order` staggers figures inside one sentence so a line carrying three
   numbers reads as a sequence instead of a flash. */
function Metric({ children, order }: { children: React.ReactNode; order: number }) {
  const reveal = { once: true, margin: '-40px' } as const;
  const ease = [0.22, 1, 0.36, 1] as const;
  const delay = 0.1 + order * 0.13;
  return (
    <motion.span
      className="relative inline-block font-bold"
      initial={{ color: 'rgba(255,255,255,0.72)' }}
      whileInView={{ color: 'rgba(74,242,229,0.95)' }}
      viewport={reveal}
      transition={{ duration: 0.55, delay: delay + 0.14, ease }}
    >
      {children}
      <motion.span
        aria-hidden
        className="absolute left-0 right-0 block"
        style={{
          bottom: -2,
          height: 1.5,
          borderRadius: 1,
          background: 'rgba(74,242,229,0.5)',
        }}
        initial={{ scaleX: 0, originX: 0 }}
        whileInView={{ scaleX: [0, 1, 1, 0], originX: [0, 0, 1, 1] }}
        viewport={reveal}
        transition={{ duration: 1.2, delay, times: [0, 0.3, 0.55, 1], ease }}
      />
    </motion.span>
  );
}

/* Rendered as a real list item with its own marker. Bare stacked paragraphs
   collapse into one soft grey block; the marker column gives the achievements
   a repeating left edge so the eye can count them without reading them.
   Teal is spent only on the numbers, so the marker stays neutral and each
   block has exactly one thing competing for attention. `lg` is the current
   role, which should sit a half-step above the timeline entries below it. */
function AchievementLine({ text, size = 'sm' }: { text: string; size?: 'sm' | 'lg' }) {
  const lg = size === 'lg';
  return (
    <li className="grid grid-cols-[auto_1fr] gap-x-3 items-start">
      <span
        aria-hidden
        className="h-[4px] w-[4px] rounded-full shrink-0"
        style={{ marginTop: lg ? 8 : 7, background: 'rgba(255,255,255,0.28)' }}
      />
      <span
        className="text-white/70"
        style={{ fontSize: lg ? 16 : 15, lineHeight: 1.65 }}
      >
        {text.split(METRIC).map((part, i) =>
          i % 2 === 1 ? (
            <Metric key={i} order={(i - 1) / 2}>
              {part}
            </Metric>
          ) : (
            part
          ),
        )}
      </span>
    </li>
  );
}

/* Current role — 3-col hero row (no boxed card):
   [ CURRENT pill + date ] · [ role · company · description ] · [ locations ] */
function CurrentRoleRow({ role }: { role: Role }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="grid grid-cols-1 md:grid-cols-[minmax(140px,180px)_1fr_auto] gap-6 md:gap-10 mt-8 md:mt-14 py-8 md:py-10 border-t border-white/[0.08]"
    >
      {/* Left: CURRENT pill + date stacked */}
      <div className="flex flex-col gap-2">
        <span className="inline-flex items-center self-start rounded-full border border-white/15 px-3 py-1 text-[13px] font-medium text-white/75">
          Current
        </span>
        <span className="text-white/45 text-[12.5px] font-semibold">
          {role.period}
        </span>
      </div>

      {/* Middle: role title + company + description */}
      <div className="min-w-0">
        <h3
          className="text-white font-black tracking-tight mb-1"
          style={{ fontSize: 'clamp(22px, 1.8vw, 26px)', lineHeight: 1.15 }}
        >
          {role.role}
        </h3>
        <p
          className="mb-4"
          style={{
            color: 'rgba(220,190,140,0.9)',
            fontSize: '16px',
            fontWeight: 500,
          }}
        >
          {role.company}
          <span className="text-white/25 not-italic" style={{ margin: '0 0.5em' }}>·</span>
          <span
            className="text-white/50 not-italic"
            style={{ fontSize: '13px' }}
          >
            {role.domain}
          </span>
        </p>
        <ul className="flex flex-col gap-2">
          {role.lines.map((line, i) => (
            <AchievementLine key={i} text={line} size="lg" />
          ))}
        </ul>
      </div>

      {/* Right: locations, stacked on desktop */}
      <div className="flex md:flex-col flex-row flex-wrap gap-x-3 gap-y-1.5 md:gap-2 shrink-0 md:items-end md:min-w-[140px] md:pt-1">
        {role.stamps.map((stamp, i) => (
          <CountryChip
            key={`${stamp.city}-${i}`}
            city={stamp.city}
            code={stamp.country}
            size="sm"
          />
        ))}
      </div>
    </motion.div>
  );
}

/* Previously — vertical timeline. Hairline gold connecting line with
   a dot per role, year on the left, role details in the middle,
   locations on the right, hairline separator between rows. Replaces
   the previous stack of boxed cards for a lighter résumé rhythm. */
function PreviouslyTimeline({ roles }: { roles: Role[] }) {
  return (
    <div className="relative">
      {/* Vertical connecting line (desktop only) */}
      <div
        className="hidden md:block absolute top-4 bottom-4 w-px pointer-events-none"
        style={{
          left: 3,
          background: 'rgba(255,255,255,0.1)',
        }}
      />

      <div className="flex flex-col">
        {roles.map((role, i) => (
          <motion.div
            key={role.company}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            className={`relative grid grid-cols-1 md:grid-cols-[minmax(120px,160px)_1fr_auto] gap-4 md:gap-10 py-6 md:py-7 ${
              i > 0 ? 'border-t border-white/[0.06]' : ''
            }`}
          >
            {/* Timeline dot (desktop) */}
            <span
              className="hidden md:block absolute rounded-full"
              style={{
                left: 0,
                top: 30,
                width: 7,
                height: 7,
                background: 'rgba(220,190,140,0.75)',
                boxShadow: '0 0 0 4px #0A0A0A',
              }}
            />

            {/* Left: year period */}
            <div className="md:pl-6">
              <span className="text-white/45 text-[12.5px] font-semibold">
                {role.period}
              </span>
            </div>

            {/* Middle: role details */}
            <div className="min-w-0">
              <h4
                className="text-white font-black tracking-tight mb-0.5"
                style={{ fontSize: '18px', lineHeight: 1.25 }}
              >
                {role.role}
              </h4>
              <p
                className="mb-3"
                style={{
                  color: 'rgba(220,190,140,0.85)',
                  fontSize: '15px',
                  fontWeight: 500,
                }}
              >
                {role.company}
                <span className="text-white/25 not-italic" style={{ margin: '0 0.4em' }}>·</span>
                <span
                  className="text-white/45 not-italic"
                  style={{ fontSize: '11.5px' }}
                >
                  {role.domain}
                </span>
              </p>
              <ul className="flex flex-col gap-2">
                {role.lines.map((line, li) => (
                  <AchievementLine key={li} text={line} />
                ))}
              </ul>
            </div>

            {/* Right: locations */}
            <div className="flex md:flex-col flex-row flex-wrap gap-x-3 gap-y-1 shrink-0 md:items-end md:min-w-[130px]">
              {role.stamps.map((stamp, si) => (
                <CountryChip
                  key={`${stamp.city}-${si}`}
                  city={stamp.city}
                  code={stamp.country}
                  size="sm"
                />
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function ExperienceSection() {
  return (
    <section id="experience" className="relative px-6 py-14 md:py-20 border-t border-white/5">
      <div className="mx-auto" style={{ maxWidth: ds.layout.contentMaxWidth }}>
        <SectionHeader label="Experience" beat="Where I’ve done the work." />

        {/* Current role — 3-col hero row, no boxed card. */}
        <CurrentRoleRow role={CURRENT_ROLE} />

        {/* Previously — vertical timeline with connecting line + dots. */}
        <div className="mt-12 md:mt-16">
          <p className="text-sm font-semibold text-white/60 mb-6">Previously</p>
          <PreviouslyTimeline roles={PAST_ROLES} />
        </div>
      </div>
    </section>
  );
}

/* ── 04 · Timeline ────────────────────────────────────────────────── */
/* A horizontal spine: one hairline wire crosses the width, with each
   milestone hanging above or below on a short stem. Everything is
   visible at rest; hovering one milestone illuminates it while the
   others gently recede. On mobile the same beats become a horizontal
   snap-scroll journey where one milestone is centered with a glimpse
   of the next. */
const TIMELINE = [
  { year: '2015', role: 'Engineering beginnings', note: 'Built my first interface.' },
  { year: '2017', role: 'Product Designer', note: 'First product design job.' },
  { year: '2019', role: 'Senior Product Designer', note: 'Started owning design systems.' },
  { year: '2021', role: 'Senior Product Designer · Sary', note: 'Led mobile and web products.' },
  { year: '2023', role: 'Product Design Lead · Sary, Hakbah', note: 'Led 8 designers across 3 squads, then fintech.' },
  { year: 'Now', role: 'Lead Game Product Designer · Lobah', note: 'Three titles: Samla, IceBreaker, Jackaroo.' },
];

/* One horizontal milestone: year + role + note, stacked either above or
   below the shared horizontal spine. On hover, the whole row highlights
   and its dot swells; the surrounding milestones fade to give it focus.
   Every hover-driven property is animated with a soft spring so the
   feedback feels physical rather than snappy. */
const MILESTONE_SPRING = { type: 'spring' as const, stiffness: 260, damping: 26, mass: 0.9 };
const MILESTONE_EASE = { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] };

function HorizontalMilestone({
  item,
  index,
  side,
  dimmed,
  active,
  onEnter,
  onLeave,
}: {
  item: { year: string; role: string; note: string };
  index: number;
  side: 'above' | 'below';
  dimmed: boolean;
  active: boolean;
  onEnter: () => void;
  onLeave: () => void;
}) {
  const isNow = item.year === 'Now';
  const accent = isNow ? '#FFFFFF' : index % 2 === 0 ? '#4AF2E5' : '#DCBE8C';
  const stack = (
    <motion.div
      className="flex flex-col items-center text-center px-2 relative"
      style={{ width: 210, maxWidth: 210 }}
      animate={{ y: active ? -2 : 0 }}
      transition={MILESTONE_SPRING}
    >
      {/* "You are here" tag — only for the current/Now milestone */}
      {isNow && (
        <motion.span
          className="absolute -top-6 left-1/2 -translate-x-1/2 text-[12.5px] font-semibold"
          style={{
            color: '#4AF2E5',
            whiteSpace: 'nowrap',
          }}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          You are here
        </motion.span>
      )}
      <motion.span
        className={isNow ? 'font-black italic leading-none relative' : 'font-black italic leading-none'}
        style={{
          color: accent,
          fontFamily: SERIF,
          fontSize: isNow ? 54 : 34,
          letterSpacing: '-0.03em',
        }}
        animate={{ scale: active ? 1.08 : 1 }}
        transition={MILESTONE_EASE}
      >
        {item.year}
      </motion.span>
      <motion.span
        className={`mt-3 font-bold leading-tight ${isNow ? 'text-[15px]' : 'text-[13.5px]'}`}
        animate={{ color: active || isNow ? '#FFFFFF' : 'rgba(255,255,255,0.9)' }}
        transition={MILESTONE_EASE}
      >
        {item.role}
      </motion.span>
      <motion.span
        className={`mt-2 leading-snug ${isNow ? 'text-[15px]' : 'text-[14px]'}`}
        animate={{
          color: active
            ? 'rgba(255,255,255,0.9)'
            : isNow
              ? 'rgba(255,255,255,0.78)'
              : 'rgba(255,255,255,0.5)',
        }}
        transition={MILESTONE_EASE}
      >
        {item.note}
      </motion.span>
    </motion.div>
  );

  return (
    <motion.div
      className="relative flex flex-col items-center h-full cursor-default select-none"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      animate={{ opacity: dimmed ? 0.24 : 1, filter: dimmed ? 'blur(0.4px)' : 'blur(0px)' }}
      transition={MILESTONE_EASE}
    >
      {/* ABOVE-the-spine content */}
      {side === 'above' && (
        <div className="absolute bottom-1/2 left-1/2 -translate-x-1/2 flex flex-col items-center pb-3">
          {stack}
          {/* stem down to the dot */}
          <motion.span
            className="mt-3 block"
            style={{ width: 1, background: accent }}
            animate={{
              height: active ? 24 : 16,
              opacity: active ? 0.95 : 0.5,
            }}
            transition={MILESTONE_SPRING}
          />
        </div>
      )}

      {/* Dot on the spine (always vertically centered) */}
      <motion.span
        className="absolute top-1/2 left-1/2 rounded-full block"
        style={{ x: '-50%', y: '-50%', background: accent, zIndex: 2 }}
        animate={{
          width: active ? 16 : isNow ? 12 : 7,
          height: active ? 16 : isNow ? 12 : 7,
        }}
        transition={MILESTONE_SPRING}
      />

      {/* Halo ring — a steady ring around the "Now" dot, otherwise
          fades in only on hover */}
      <motion.span
        className="absolute top-1/2 left-1/2 rounded-full block pointer-events-none"
        style={{ x: '-50%', y: '-50%', border: `1px solid ${accent}`, zIndex: 1 }}
        animate={
          isNow
            ? {
                width: active ? 42 : 28,
                height: active ? 42 : 28,
                opacity: active ? 0.65 : 0.45,
              }
            : {
                width: active ? 34 : 14,
                height: active ? 34 : 14,
                opacity: active ? 0.5 : 0,
              }
        }
        transition={{ ...MILESTONE_SPRING, damping: 20 }}
      />

      {/* BELOW-the-spine content */}
      {side === 'below' && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 flex flex-col items-center pt-3">
          {/* stem up to the dot */}
          <motion.span
            className="mb-3 block"
            style={{ width: 1, background: accent }}
            animate={{
              height: active ? 24 : 16,
              opacity: active ? 0.95 : 0.5,
            }}
            transition={MILESTONE_SPRING}
          />
          {stack}
        </div>
      )}
    </motion.div>
  );
}

function TimelineSection() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <section id="timeline" className="relative px-6 border-t border-white/5">
      <div className="mx-auto" style={{ maxWidth: ds.layout.contentMaxWidth }}>
        <div className="pt-10 md:pt-14 pb-1 md:pb-2">
          <SectionHeader label="Timeline" beat="The milestones behind the titles." />
        </div>

        {/* ── DESKTOP horizontal spine ─────────────────────────────── */}
        <div className="hidden md:block">
          <div className="relative" style={{ height: 320 }}>
            {/* horizontal wire — draws in on view */}
            <motion.div
              className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px pointer-events-none origin-left"
              style={{ background: 'rgba(255,255,255,0.1)' }}
              initial={{ scaleX: 0, opacity: 0 }}
              whileInView={{ scaleX: 1, opacity: 1 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            />

            {/* start bead */}
            <span
              className="absolute top-1/2 -translate-y-1/2 rounded-full pointer-events-none"
              style={{
                left: 2,
                width: 4,
                height: 4,
                background: '#4AF2E5',
              }}
            />
            {/* end bead */}
            <span
              className="absolute top-1/2 -translate-y-1/2 rounded-full pointer-events-none"
              style={{
                right: 2,
                width: 4,
                height: 4,
                background: '#DCBE8C',
              }}
            />

            {/* six evenly-spaced milestones, revealed in a soft stagger */}
            <motion.div
              className="relative grid grid-cols-6 h-full"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-80px' }}
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.09, delayChildren: 0.25 } },
              }}
            >
              {TIMELINE.map((item, i) => (
                <motion.div
                  key={item.year}
                  variants={{
                    hidden: { opacity: 0, y: i % 2 === 0 ? -14 : 14 },
                    show: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                    },
                  }}
                >
                  <HorizontalMilestone
                    item={item}
                    index={i}
                    side={i % 2 === 0 ? 'above' : 'below'}
                    dimmed={hovered !== null && hovered !== i}
                    active={hovered === i}
                    onEnter={() => setHovered(i)}
                    onLeave={() => setHovered(null)}
                  />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* ── MOBILE horizontal snap-scroll ────────────────────────── */}
        <div className="md:hidden">
          <div
            className="overflow-x-auto snap-x snap-mandatory -mx-6 px-6 [&::-webkit-scrollbar]:hidden"
            style={{ scrollbarWidth: 'none' }}
          >
            <div className="flex gap-4 pb-2" style={{ width: 'max-content' }}>
              {TIMELINE.map((item, i) => {
                const isNow = item.year === 'Now';
                const accent = isNow ? '#FFFFFF' : i % 2 === 0 ? '#4AF2E5' : '#DCBE8C';
                return (
                  <div
                    key={item.year}
                    className="snap-start flex-shrink-0"
                    style={{ width: '78vw' }}
                  >
                    <div
                      className="relative rounded-lg p-5 h-full overflow-hidden"
                      style={{
                        background: 'rgba(255,255,255,0.025)',
                        border: isNow
                          ? '1px solid rgba(74,242,229,0.35)'
                          : '1px solid rgba(255,255,255,0.08)',
                      }}
                    >
                      {/* index + dot header */}
                      <div className="flex items-center gap-2 mb-4">
                        {isNow ? (
                          <span className="text-[12.5px] font-semibold" style={{ color: '#4AF2E5' }}>
                            You are here
                          </span>
                        ) : (
                          <span className="text-white/30 text-[12.5px] font-semibold">
                            {String(i + 1).padStart(2, '0')} / {String(TIMELINE.length).padStart(2, '0')}
                          </span>
                        )}
                        <span
                          className="block h-px flex-1"
                          style={{ background: accent, opacity: isNow ? 0.55 : 0.3 }}
                        />
                        <span
                          className="block rounded-full"
                          style={{ background: accent, width: isNow ? 10 : 8, height: isNow ? 10 : 8 }}
                        />
                      </div>
                      <div
                        className="italic leading-none mb-3"
                        style={{
                          color: accent,
                          fontFamily: SERIF,
                          fontSize: isNow ? 52 : 36,
                          letterSpacing: '-0.03em',
                        }}
                      >
                        {item.year}
                      </div>
                      <div
                        className="font-bold mb-3"
                        style={{
                          color: '#FFFFFF',
                          fontSize: isNow ? 16 : 14,
                        }}
                      >
                        {item.role}
                      </div>
                      <div
                        className="leading-relaxed"
                        style={{
                          color: isNow ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.6)',
                          fontSize: isNow ? 16 : 15,
                        }}
                      >
                        {item.note}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pb-10 md:pb-14" />
      </div>
    </section>
  );
}

/* ── 05 · Beyond Work ─────────────────────────────────────────────── */
/* An emotional travelogue: a scattered collage of photographs that
   develop in like film frames, then a thin route line traces between
   them — travel as the thread that connects curiosity. The whole
   sequence lands in ~2.3s so it stays cinematic without dragging. */

type CollagePhoto = {
  src: string;
  alt: string;
  /* Percent-based placement inside the 1100 × 560 viewport so the
     SVG route line can match the same coordinate space cleanly. */
  x: number; y: number;   // top-left of the frame, in %
  w: number; h: number;   // frame size, in %
  rotate: number;         // slight film-frame tilt
  z: number;              // stacking order
  delay: number;          // enter delay (s)
  /* Anchor point (in viewBox units) where the route line meets this
     frame — usually just under the corner, so the line reads like a
     handwritten pen mark across the prints. */
  ax: number; ay: number;
};

const COLLAGE_VB_W = 1100;
const COLLAGE_VB_H = 560;

const COLLAGE: CollagePhoto[] = [
  { src: '/images/beyond-work/aarhus-street.jpeg',        alt: 'A quiet street in Aarhus',        x:  2, y:  6, w: 22, h: 62, rotate: -3.2, z: 2, delay: 0.00, ax: 165, ay: 220 },
  { src: '/images/beyond-work/copenhagen-canal.jpeg',     alt: 'Along a Copenhagen canal',        x: 22, y: 44, w: 20, h: 52, rotate:  2.4, z: 3, delay: 0.14, ax: 355, ay: 380 },
  { src: '/images/beyond-work/tivoli-gardens-rain.jpeg',  alt: 'Rain at Tivoli Gardens',          x: 40, y:  2, w: 18, h: 46, rotate: -1.6, z: 2, delay: 0.28, ax: 540, ay: 160 },
  { src: '/images/beyond-work/malmo-castle-corridor.jpeg', alt: 'A gallery corridor in Malmö',    x: 56, y: 32, w: 20, h: 60, rotate:  3.0, z: 3, delay: 0.42, ax: 720, ay: 360 },
  { src: '/images/beyond-work/copenhagen-brunch.jpeg',    alt: 'Brunch in Copenhagen',            x: 74, y:  4, w: 20, h: 52, rotate: -2.6, z: 2, delay: 0.56, ax: 900, ay: 180 },
  { src: '/images/beyond-work/aarhus-history-wall.jpeg',  alt: 'Museum wall, Den Gamle By',       x: 82, y: 52, w: 16, h: 42, rotate:  2.2, z: 2, delay: 0.70, ax: 990, ay: 420 },
];

const ROUTE_PATH = (() => {
  /* Build a smooth curve through each anchor point using cubic Béziers.
     Read as: start at first anchor, then for each next anchor draw a
     C with tangents offset ±80px horizontally for a hand-drawn feel. */
  const pts = COLLAGE.map((p) => ({ x: p.ax, y: p.ay }));
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const c1x = prev.x + 80;
    const c1y = prev.y - (i % 2 === 0 ? 30 : -30);
    const c2x = curr.x - 80;
    const c2y = curr.y + (i % 2 === 0 ? -30 : 30);
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${curr.x} ${curr.y}`;
  }
  return d;
})();

function FilmFrame({ photo, index }: { photo: CollagePhoto; index: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <motion.div
      className="absolute overflow-hidden"
      style={{
        left: `${photo.x}%`,
        top: `${photo.y}%`,
        width: `${photo.w}%`,
        height: `${photo.h}%`,
        transformOrigin: '50% 60%',
        zIndex: photo.z,
        /* Sharp print corners, hair-thin ivory border, deep shadow to
           feel matted onto a dark tabletop. */
        border: '1px solid rgba(240,232,215,0.14)',
        boxShadow: '0 24px 48px -18px rgba(0,0,0,0.9), 0 4px 14px -4px rgba(0,0,0,0.7)',
        background: '#111',
      }}
      initial={{
        opacity: 0,
        scale: 0.92,
        y: 14,
        rotate: photo.rotate * 0.35,
        filter: 'blur(8px) saturate(0.6) brightness(0.7)',
      }}
      whileInView={{
        opacity: 1,
        scale: 1,
        y: 0,
        rotate: photo.rotate,
        filter: 'blur(0px) saturate(1) brightness(1)',
      }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{
        duration: 0.85,
        delay: photo.delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ rotate: 0, scale: 1.03, zIndex: 10, transition: { duration: 0.35 } }}
    >
      {failed ? (
        <div
          className="absolute inset-0 flex items-center justify-center px-2 text-center"
          style={{ background: '#141210' }}
        >
          <span
            style={{
              color: 'rgba(220,190,140,0.6)',
              fontSize: 12.5,
            }}
          >
            {photo.alt}
          </span>
        </div>
      ) : (
        <img
          src={photo.src}
          alt={photo.alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ display: 'block' }}
        />
      )}
      {/* Corner index tag — like a photo number scribbled in the margin. */}
      <span
        aria-hidden
        className="pointer-events-none absolute font-semibold"
        style={{
          left: 8,
          bottom: 6,
          color: 'rgba(240,232,215,0.7)',
          fontSize: 11,
          textShadow: '0 1px 2px rgba(0,0,0,0.7)',
        }}
      >
        {String(index + 1).padStart(2, '0')}
      </span>
    </motion.div>
  );
}

function BeyondWorkSection() {
  const totalDelay = COLLAGE[COLLAGE.length - 1].delay; // 0.70
  const routeStart = totalDelay + 0.15; // ~0.85s
  const routeDuration = 1.4;

  return (
    <section id="beyond" className="relative px-6 py-24 md:py-32 border-t border-white/5 overflow-hidden">
      <div className="mx-auto" style={{ maxWidth: ds.layout.contentMaxWidth }}>
        <SectionHeader label="Outside work" />

        {/* Emotional statement — the serif hero line, kept short so
            the collage does the emotional heavy lifting underneath. */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mb-12 md:mb-16"
        >
          <p
            className="italic tracking-tight leading-[1.08] text-white"
            style={{
              fontFamily: SERIF,
              fontSize: 'clamp(34px, 4.6vw, 60px)',
              fontWeight: 400,
            }}
          >
            I travel a lot, mostly for the history.
          </p>
        </motion.div>

        {/* ── Desktop collage + route line ────────────────────────────── */}
        <div className="hidden md:block">
          <div
            className="relative w-full"
            style={{ aspectRatio: `${COLLAGE_VB_W} / ${COLLAGE_VB_H}` }}
          >
            {COLLAGE.map((photo, i) => (
              <FilmFrame key={photo.src} photo={photo} index={i} />
            ))}

            {/* Route line — draws only after the frames have developed. */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox={`0 0 ${COLLAGE_VB_W} ${COLLAGE_VB_H}`}
              preserveAspectRatio="none"
              style={{ zIndex: 4 }}
              aria-hidden
            >
              {/* Faint under-path for depth. */}
              <motion.path
                d={ROUTE_PATH}
                stroke="rgba(240,232,215,0.08)"
                strokeWidth={1.2}
                fill="none"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ pathLength: { duration: routeDuration, delay: routeStart, ease: [0.65, 0, 0.35, 1] }, opacity: { duration: 0.4, delay: routeStart } }}
              />
              {/* Main route line — reads as pen-on-photograph. */}
              <motion.path
                d={ROUTE_PATH}
                stroke="rgba(220,190,140,0.7)"
                strokeWidth={1.6}
                fill="none"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ pathLength: { duration: routeDuration, delay: routeStart, ease: [0.65, 0, 0.35, 1] }, opacity: { duration: 0.5, delay: routeStart } }}
              />

              {/* Route waypoint dots that pop on as the line passes them. */}
              {COLLAGE.map((p, i) => (
                <motion.circle
                  key={`dot-${i}`}
                  cx={p.ax}
                  cy={p.ay}
                  r={i === 0 || i === COLLAGE.length - 1 ? 3.2 : 2.2}
                  fill={i === 0 ? '#4AF2E5' : i === COLLAGE.length - 1 ? '#DCBE8C' : 'rgba(240,232,215,0.85)'}
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{
                    duration: 0.35,
                    delay: routeStart + (i / (COLLAGE.length - 1)) * routeDuration * 0.9,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              ))}
            </svg>
          </div>
        </div>

        {/* ── Mobile: same photos, stacked snapshot roll ───────────────── */}
        <div className="md:hidden -mx-6 overflow-x-auto snap-x snap-mandatory">
          <div className="flex gap-4 px-6 pb-4">
            {COLLAGE.map((p, i) => (
              <motion.div
                key={`m-${p.src}`}
                initial={{ opacity: 0, y: 20, rotate: p.rotate * 0.4, filter: 'blur(6px)' }}
                whileInView={{ opacity: 1, y: 0, rotate: p.rotate, filter: 'blur(0px)' }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="snap-start shrink-0 relative overflow-hidden"
                style={{
                  width: '68vw',
                  aspectRatio: '3 / 4',
                  border: '1px solid rgba(240,232,215,0.12)',
                  boxShadow: '0 18px 34px -18px rgba(0,0,0,0.9)',
                  background: '#111',
                }}
              >
                <img
                  src={p.src}
                  alt={p.alt}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <span
                  aria-hidden
                  className="absolute font-semibold"
                  style={{
                    left: 10,
                    bottom: 8,
                    color: 'rgba(240,232,215,0.7)',
                    fontSize: 12,
                    textShadow: '0 1px 2px rgba(0,0,0,0.7)',
                  }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Places row: flag, city and country code for each stop. */}
        <PassportStrip routeStart={routeStart} routeDuration={routeDuration} />
      </div>
    </section>
  );
}

/* ── Places row ──────────────────────────────────────────────────── */

type Stamp = {
  city: string;
  country: string;   // short code, e.g. DK
  flag: string;
  current?: boolean;
};

const STAMPS: Stamp[] = [
  { city: 'Copenhagen', country: 'DK', flag: 'DK', current: true },
  { city: 'Malmö',      country: 'SE', flag: 'SE' },
  { city: 'Brussels',   country: 'BE', flag: 'BE' },
  { city: 'Amsterdam',  country: 'NL', flag: 'NL' },
  { city: 'Rome',       country: 'IT', flag: 'IT' },
  { city: 'Paris',      country: 'FR', flag: 'FR' },
  { city: 'Riyadh',     country: 'SA', flag: 'SA' },
  { city: 'Dubai',      country: 'AE', flag: 'AE' },
];

/* Emoji flag map — used by the simple CountryChip. Emoji flags read
   crisply at any size and let the location tag live inline next to
   the city name, no box required. */
const FLAG_EMOJI: Record<string, string> = {
  DK: '🇩🇰', SE: '🇸🇪', BE: '🇧🇪', NL: '🇳🇱',
  IT: '🇮🇹', FR: '🇫🇷', SA: '🇸🇦', AE: '🇦🇪',
  PL: '🇵🇱', FI: '🇫🇮', EG: '🇪🇬', KW: '🇰🇼',
};

/* Compact, boxless location chip: emoji flag + city + italic code.
   Used both by the Experience role cards and the Beyond Work strip
   so location reads the same way everywhere on the page. */
function CountryChip({
  city,
  code,
  size = 'md',
}: {
  city: string;
  code: string;
  size?: 'sm' | 'md';
}) {
  const isSm = size === 'sm';
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden style={{ fontSize: isSm ? 14 : 16, lineHeight: 1 }}>
        {FLAG_EMOJI[code] ?? ''}
      </span>
      <span
        className="font-semibold"
        style={{
          color: 'rgba(240,232,215,0.78)',
          fontSize: isSm ? 12.5 : 13.5,
        }}
      >
        {city}
      </span>
      <span
        style={{
          color: 'rgba(220,190,140,0.7)',
          fontSize: isSm ? 12 : 12.5,
        }}
      >
        · {code}
      </span>
    </span>
  );
}

function PassportStrip({
  routeStart,
  routeDuration,
}: {
  routeStart: number;
  routeDuration: number;
}) {
  const stripStart = routeStart + routeDuration * 0.55; // after most of the route has drawn
  return (
    <div className="mt-14 md:mt-16">
      <div className="flex items-center justify-center gap-x-6 gap-y-3 flex-wrap px-2">
        {STAMPS.map((s, i) => (
          <motion.span
            key={s.city}
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, delay: stripStart + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
          >
            <CountryChip city={s.city} code={s.country} />
          </motion.span>
        ))}
      </div>
    </div>
  );
}

/* ── 06 · Connect ─────────────────────────────────────────────────── */
function ConnectSection() {
  return (
    <section id="connect" data-track-area="about-connect" className="relative px-6 pt-24 md:pt-32 pb-32 md:pb-40 border-t border-white/5">
      <div className="mx-auto" style={{ maxWidth: ds.layout.narrowMaxWidth }}>
        <SectionHeader label="Connect" align="center" />
        <p className="text-white/60 text-[17px] leading-relaxed -mt-6 md:-mt-10 mb-10 mx-auto max-w-md text-center">
          Email me or message me on LinkedIn.
        </p>
        <div className="flex items-center justify-center gap-3">
          <a
            href="mailto:ahmeddeeb28@gmail.com"
            className="inline-flex items-center gap-2.5 h-12 px-7 rounded-full bg-white text-black text-[15px] font-semibold transition-colors hover:bg-white/90"
            style={{ textDecoration: 'none' }}
          >
            <Mail size={16} strokeWidth={2.25} /> Email me
          </a>
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="flex items-center justify-center w-[52px] h-[52px] rounded-full"
            style={{ background: 'rgba(74,242,229,1)', border: '1px solid rgba(255,255,255,0.2)', color: '#0A0A0A' }}
          >
            <Linkedin size={20} strokeWidth={2} fill="currentColor" />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ── AboutPage — assembled inside the shared CaseShell overlay ──────── */
export function AboutPage({
  onBack,
  onNavigate,
  onPage,
}: {
  onBack: () => void;
  onNavigate?: (sectionId: string | null) => void;
  onPage?: (page: 'about' | 'podcast' | 'connect') => void;
}) {
  return (
    <CaseShell
      chapters={CHAPTERS}
      metaLine="My story"
      onBack={onBack}
      pillId="about-tab-pill"
      siteNav={onNavigate ? { onNavigate, current: 'My Story', onPage } : undefined}
    >
      <style>{ABOUT_TYPE_CSS}</style>
      <div className="about-type">
      <IntroSection />
      <WhatIDoSection />
      <ExperienceSection />
      <TimelineSection />
      <BeyondWorkSection />
      <ConnectSection />
      </div>
    </CaseShell>
  );
}
