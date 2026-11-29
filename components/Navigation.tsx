import { useCallback, useEffect, useState } from 'react';
import { useScroll } from 'motion/react';
import { FloatingNav } from './FloatingNav';
import { ARABIC_ENABLED, useLang } from '../lib/i18n';
import { SECTION_IDS, scrollToSection, scrollToTop } from '../lib/scrollToSection';

/* ── Landing-page navigation ─────────────────────────
   The floating pill (FloatingNav) wired to the window: progress
   through the page, the section links, and the page scroll lock
   while the menu is open. */

interface NavigationProps {
  onOpenAboutPage?: () => void;
  onOpenPodcastPage?: () => void;
  onOpenConnectPage?: () => void;
}

export function Navigation({ onOpenAboutPage, onOpenPodcastPage, onOpenConnectPage }: NavigationProps) {
  const { scrollYProgress } = useScroll();
  const [activeId, setActiveId] = useState<string | null>(null);

  const { tr } = useLang();
  const sections: { label: string; targetId?: string; onClick?: () => void; href?: string }[] = [
    { label: tr('Work', 'أعمالي'), targetId: SECTION_IDS.work },
    { label: tr('My Story', 'قصتي'), onClick: onOpenAboutPage, href: '/about' },
    { label: tr('Podcast', 'البودكاست'), onClick: onOpenPodcastPage, href: '/podcast' },
    // Hidden with the Mentorship section in App.tsx — restore together.
    // { label: 'Mentorship', targetId: SECTION_IDS.mentorship },
    { label: tr('Speaking', 'محاضرات'), targetId: SECTION_IDS.speaking },
    { label: tr('Articles', 'مقالات'), targetId: SECTION_IDS.articles },
    { label: tr('Connect', 'روابطي'), onClick: onOpenConnectPage, href: '/connect' },
  ];

  // Highlight the section in view inside the menu
  useEffect(() => {
    const nodes = sections
      .map((i) => i.targetId && document.getElementById(i.targetId))
      .filter((n): n is HTMLElement => Boolean(n));
    if (!nodes.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActiveId(hit.target.id);
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lock the page behind the open menu without moving it
  const lockScroll = useCallback(() => {
    const html = document.documentElement;
    const gap = window.innerWidth - html.clientWidth;
    const prev = { overflow: html.style.overflow, pad: html.style.paddingRight };
    html.style.overflow = 'hidden';
    if (gap > 0) html.style.paddingRight = `${gap}px`;
    return () => {
      html.style.overflow = prev.overflow;
      html.style.paddingRight = prev.pad;
    };
  }, []);

  return (
    <FloatingNav
      progress={scrollYProgress}
      logoLabel={tr("Eldeeb, back to top", "الديب، العودة إلى الأعلى")}
      langSwitch={ARABIC_ENABLED}
      onLogo={scrollToTop}
      lockScroll={lockScroll}
      items={sections.map((s) => ({
        label: s.label,
        href: s.targetId ? `#${s.targetId}` : s.href ?? '/about',
        active: Boolean(s.targetId && activeId === s.targetId),
        onSelect: () => (s.onClick ? s.onClick() : s.targetId && scrollToSection(s.targetId)),
      }))}
    />
  );
}
