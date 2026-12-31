import { scrollPageTo } from './homeScroll';

/* Smooth-scrolls to a landing-page section, leaving room for the
   floating nav pill so the section heading is not tucked under it.
   Shared by the nav, the hero CTA and the footer so every in-page
   link lands in the same place. */
export const SECTION_IDS = {
  work: 'selected-work-section-lock',
  mentorship: 'mentorship',
  speaking: 'proof-of-presence-section-lock',
  articles: 'articles-activities',
} as const;

const NAV_OFFSET = 96;

/** Where a section starts on the page. A pinned section reports where it is
    stuck, so a stacked one is read from the marker left above it. */
export function sectionTop(id: string): number | null {
  const el = document.getElementById(id);
  if (!el) return null;
  const at = el.closest('[data-stack-layer]')?.previousElementSibling ?? el;
  return at.getBoundingClientRect().top + window.scrollY;
}

export function scrollToSection(id: string) {
  const top = sectionTop(id);
  if (top === null) return;
  const y = top - NAV_OFFSET;
  scrollPageTo(y);
}

export function scrollToTop() {
  scrollPageTo(0);
}

