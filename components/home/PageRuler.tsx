import { useEffect, useState } from 'react';
import { useLang } from '../../lib/i18n';
import { SECTION_IDS, scrollToSection, scrollToTop } from '../../lib/scrollToSection';
import { track } from '../../lib/analytics';

/* ── The ruler ───────────────────────────────────────
   A measure down the right edge that shows where you are and jumps to any
   section. The names show during the opening; after that only the marks
   stay, inside the page margin, and the names come back when you point at
   it or tab into it. Desktop only: phones have the menu. */
export function PageRuler() {
  const { tr } = useLang();
  const items = [
    { id: null, label: tr('Intro', 'البداية') },
    { id: 'brands', label: tr('Brands', 'العلامات') },
    { id: SECTION_IDS.work, label: tr('Work', 'أعمالي') },
    { id: 'leadership-strategy', label: tr('Leadership', 'القيادة') },
    { id: 'recommendations', label: tr('Reviews', 'التوصيات') },
    { id: SECTION_IDS.speaking, label: tr('Speaking', 'محاضرات') },
    { id: SECTION_IDS.articles, label: tr('Articles', 'مقالات') },
    { id: 'footer-section-lock', label: tr('Contact', 'تواصل') },
  ];
  const [active, setActive] = useState(0);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const line = window.innerHeight * 0.5;
      let at = 0;
      items.forEach((it, i) => {
        const el = it.id && document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top <= line) at = i;
      });
      setActive(at);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = active === 0;
  return (
    <nav aria-label={tr('Sections on this page', 'أقسام الصفحة')} className="group/ruler fixed end-0 top-1/2 z-40 hidden -translate-y-1/2 lg:block">
      <ol className={`rounded-s-2xl py-2 ps-4 transition-colors duration-300 ${open ? 'bg-[#0A1F36]/60 backdrop-blur-md' : 'group-hover/ruler:bg-[#0E0E10]/90 group-has-[:focus-visible]/ruler:bg-[#0E0E10]/90 pointer-events-none group-hover/ruler:pointer-events-auto group-has-[:focus-visible]/ruler:pointer-events-auto'}`}>
        {items.map((it, i) => {
          const on = i === active;
          return (
            <li key={it.label}>
              <a
                href={it.id ? `#${it.id}` : '/'}
                aria-current={on ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  track('ruler_jump', { label: it.label });
                  if (it.id) scrollToSection(it.id);
                  else scrollToTop();
                }}
                className={`${open ? '' : 'pointer-events-none group-hover/ruler:pointer-events-auto'} relative flex h-8 items-center justify-end gap-3 rounded-md pe-1.5 text-[12px] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-white`}
              >
                <span
                  className={`transition-[opacity,transform] duration-300 ${on ? 'font-semibold' : ''} ${
                    open ? (on ? 'opacity-100' : 'opacity-90') : 'pointer-events-none translate-x-2 opacity-0 group-hover/ruler:translate-x-0 group-hover/ruler:opacity-100 group-has-[:focus-visible]/ruler:translate-x-0 group-has-[:focus-visible]/ruler:opacity-100'
                  }`}
                >
                  {it.label}
                </span>
                <span aria-hidden className="pointer-events-auto relative block h-full w-4">
                  {/* the long mark is the section, the short ones measure the space between */}
                  <span
                    className="absolute end-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full transition-all duration-300"
                    style={{ width: on ? 16 : 9, background: on ? '#DCBE8C' : 'rgba(255,255,255,0.7)' }}
                  />
                  {i < items.length - 1 && [0.75, 1, 1.25].map((y) => <span key={y} className="absolute end-0 h-px w-[4px] bg-white/45" style={{ top: `${y * 100}%` }} />)}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
