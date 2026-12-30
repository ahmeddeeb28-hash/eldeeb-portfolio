import { useCallback, useState } from 'react';
import { useMotionValueEvent, useScroll } from 'motion/react';
import { FloatingNav } from './FloatingNav';
import { ARABIC_ENABLED, useLang } from '../lib/i18n';
import { SECTION_IDS, scrollToSection, scrollToTop, sectionTop } from '../lib/scrollToSection';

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
  const { scrollY, scrollYProgress } = useScroll();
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
  const markActive = () => {
    const line = window.scrollY + window.innerHeight * 0.45;
    let at: string | null = null;
    sections.forEach((s) => {
      const top = s.targetId ? sectionTop(s.targetId) : null;
      if (s.targetId && top !== null && top <= line) at = s.targetId;
    });
    setActiveId(at);
  };
  useMotionValueEvent(scrollY, 'change', markActive);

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
