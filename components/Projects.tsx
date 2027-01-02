/* ────────────────────────────────────────────────────────────────────────
 * CASE STUDY IMAGES
 * Drop files in `public/images/case-studies/` and they resolve at the
 * paths below. To use an Unsplash/remote image, replace the value with
 * the full URL. See `public/images/case-studies/README.md` for slots.
 * ──────────────────────────────────────────────────────────────────────── */
const CASE_STUDY_IMAGES = {
  // Slot 1 — amber — Sary Grocery App
  saryGrocery:
    'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=1200',
  // Slot 2 — teal — Landing Page & Use-Case System
  landingPage:
    'https://images.unsplash.com/photo-1553484771-371a605b060b?auto=format&fit=crop&q=80&w=1200',
  // Slot 3 — lavender — Vendor & Product SaaS Management Dashboard
  saasDashboard:
    'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?auto=format&fit=crop&q=80&w=1200',
  // Slot 4 — warm gold — Hakbah Fintech Growth
  hakbahFintech:
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200',
  // Slot 5 — cool cyan — SAMPO AI Pricing Tool
  sampoAi:
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200',
  // Slot 6 — fiery red — Jackaroo Gaming UI
  jackarooGaming:
    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=1200',
  // Slot 7 — fresh green — fresh "Order placed" (poster for the film)
  freshOrderPlaced: '/images/case-studies/fresh/poster.webp',
} as const;


import { useLang } from '../lib/i18n';
import { HIDDEN_PROJECTS } from './case-studies/registry';
import { CaseReel } from './CaseReel';
import { SectionHeader } from './SectionHeader';
import { VisualHooks } from './VisualHooks';
import { AIThinking } from './home/AIThinking';

interface ProjectsProps {
  onProjectClick?: (id: string) => void;
  /* true while a case study or the About page covers the homepage:
     the live card animations stop until it closes */
  paused?: boolean;
}

/*
   Ordered chronologically — the sticky rail reads as one continuous
   timeline (2020 → 2022 → 2023 → 2024 → 2025 → 2026 → Now), each year mapped
   to the career era the case study belongs to (Zyda SaaS → Sary B2B →
   Landing/product story → Hakbah growth → SAMPO AI → Lobah gaming).
   Distinct years per row so the rail's year labels never repeat.

   `hasStudy` gates the "Explore →" CTA and the row's click handler.
   Rows whose id is *not* registered in App.tsx's CASE_STUDY_REGISTRY
   set `hasStudy: false` so they read as inline chapters rather than
   opening a blank overlay.
*/
const allProjects = [
  {
    id: 'shorefield-holidays',
    image: CASE_STUDY_IMAGES.saasDashboard,
    year: '2020',
    category: 'SaaS · Zyda era',
    title: 'Vendor & Product SaaS Management Dashboard',
    summary:
      'A single command surface for vendor operators: one dashboard to run catalogue, pricing, and fulfilment. Cut time-to-resolve by 43%.',
    accentColor: 'rgba(160,125,195,0.9)',
    hasStudy: true,
  },
  {
    id: 'sary-repeat-customers',
    image: CASE_STUDY_IMAGES.saryGrocery,
    year: '2023',
    category: 'Grocery Marketplace · Sary era',
    title: 'Sary: Restock in 3 Taps, Not 39',
    summary:
      'Restocking 18 usual items went from 39 taps to 3. A Buy Again hub for grocery stores lifted repeat purchases 28% and order value 27%.',
    accentColor: 'rgba(255,160,90,0.95)',
    stage: 'sary' as const,
    hasStudy: true,
  },
  {
    id: 'sary-usability-report',
    image: CASE_STUDY_IMAGES.saryGrocery,
    year: "Q4 '22",
    category: 'Usability & Conversion · Sary',
    title: 'Sary: Usability Performance Report',
    summary:
      'Only 9.63% of shoppers reached Discover. My quarterly report on funnels, conversion and heatmaps, and the fixes that came out of it.',
    accentColor: 'rgba(150,190,235,0.9)',
    stage: 'report' as const,
    hasStudy: true,
  },
  {
    id: 'health-ladder',
    image: CASE_STUDY_IMAGES.landingPage,
    year: '2023',
    category: 'Product Story · Marketing',
    title: 'Landing Page & Use-Case System',
    summary:
      'A modular landing framework (hero, use-case gallery, proof rails) built so the same product could speak to five buyer types without a rebuild.',
    accentColor: 'rgba(120,205,195,0.9)',
    hasStudy: true,
  },
  {
    id: 'global-payments',
    image: CASE_STUDY_IMAGES.hakbahFintech,
    year: '2024',
    category: 'Fintech Growth · Hakbah era',
    title: 'Behavior-Driven Retention for Saudi Fintech',
    summary:
      'A health-scoring framework that flagged at-risk savers 3 weeks earlier and cut churn 22% through targeted intervention flows.',
    accentColor: 'rgba(200,150,80,0.9)',
    hasStudy: true,
  },
  {
    id: 'sampo-ai-pricing',
    image: CASE_STUDY_IMAGES.sampoAi,
    year: '2025',
    category: 'AI Pricing · Sampo',
    title: 'Sampo AI: Pricing Merchants Can Trust',
    summary:
      'An AI that sets store prices, made trustworthy: every strategy explained, A/B tested in three modes before anything goes live, and undone in one click.',
    accentColor: 'rgba(139,133,255,0.95)',
    stage: 'sampo' as const,
    hasStudy: true,
  },
  {
    id: 'vault-split',
    image: CASE_STUDY_IMAGES.hakbahFintech,
    year: '2026',
    category: 'Fintech · Buy now, pay later · Concept',
    title: 'Vault Split: See Your Real Plan Before You Buy',
    summary:
      'Buy now, pay later that shows the real first payment, the reason behind it and three ways forward, on the product page instead of the last step.',
    accentColor: 'rgba(169,235,96,0.95)',
    hasStudy: true,
  },
  {
    id: 'jackaroo-game-ui',
    image: CASE_STUDY_IMAGES.jackarooGaming,
    year: '2026',
    category: 'Gaming UI/UX · Lobah',
    title: 'Jackaroo: Real-Time Multiplayer Game UI',
    summary:
      'The classic board reimagined for touch. An interface that stays out of the game, with motion, feedback, and turn-state clarity tuned for competitive play.',
    accentColor: 'rgba(215,110,90,0.9)',
    hasStudy: false,
  },
  {
    id: 'fresh-order-placed',
    image: CASE_STUDY_IMAGES.freshOrderPlaced,
    stage: 'fresh' as const,
    year: 'Now',
    category: 'Food Delivery · fresh · Freelance',
    title: 'fresh: The Five Seconds After Pay',
    summary:
      'I replaced the spinner after Pay with a 5 second window to fix the address or items, then a direct handoff to tracking.',
    accentColor: 'rgba(95,224,162,0.9)',
    hasStudy: true,
  },
  {
    id: 'sary-design-leadership',
    image: CASE_STUDY_IMAGES.saryGrocery,
    year: '2021 to now',
    category: 'Design Leadership',
    title: 'How I Lead Design Teams',
    summary:
      'My leadership playbook: five principles, a rhythm from a day to a quarter, one owner per objective, and one bar for hiring. I used it at Sary and Lobah.',
    accentColor: 'rgba(3,67,248,0.95)',
    hasStudy: true,
  },
];

const projects = allProjects.filter((p) => !HIDDEN_PROJECTS.has(p.id));

/* ─────────────────────────────────────────────────────────────────────── */

export function Projects({ onProjectClick }: ProjectsProps) {
  const { tr } = useLang();

  return (
    <section
      id="selected-work-section-lock"
      className="bg-black relative"
      style={{ paddingTop: '96px' }}
    >
      <VisualHooks />

      <SectionHeader
        title={tr('Case', 'قصص')}
        flourish={tr('studies.', 'من داخل العمل')}
        subtitle={tr(
          'Restocking and a usability report at Sary, AI pricing at Sampo AI, a buy now, pay later concept, the seconds after Pay at fresh, and how I lead design teams.',
          'التموين وتقرير سهولة الاستخدام في ساري، والتسعير بالذكاء الاصطناعي في Sampo AI، وفكرة للشراء الآن والدفع لاحقًا، والثواني التي تلي الدفع في فريش، وكيف أقود فرق التصميم.',
        )}
        maxWidth={1120}
        marginBottom={96}
      />

      {/* The case reel: large panels set left and right in turn, each
         playing its own story as it scrolls in. */}
      <CaseReel projects={projects} onOpen={onProjectClick} />

      {/* how design thinking, product thinking and AI work together */}
      <AIThinking onOpen={onProjectClick} />
    </section>
  );
}
