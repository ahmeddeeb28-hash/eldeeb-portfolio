import { ArrowUpRight, ArrowUp, ArrowDown, Check, Copy, FileText, Linkedin, PenLine, Users } from 'lucide-react';
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { HeroSpace } from './home/HeroSpace';
import { SunCanvas } from './home/SunCanvas';
import { scrollPageTo } from '../lib/homeScroll';
import { SECTION_IDS, scrollToSection } from '../lib/scrollToSection';
import { useLang } from '../lib/i18n';

const EMAIL = 'ahmeddeeb28@gmail.com';
const CONTACT_EMAIL = `mailto:${EMAIL}`;
const CV_URL = '/cv/Ahmad_Eldeeb_Lead_Product_Designer_CV.pdf';
const GOLD = '#F2BE6E';

/* The hour where Ahmad is, kept fresh while the page is open. */
function useHisTime() {
  const read = () => {
    const d = new Date();
    const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', ...o }).format(d);
    return { clock: f({ hour: '2-digit', minute: '2-digit' }), hour: Number(f({ hour: '2-digit', hour12: false })) };
  };
  const [t, setT] = useState(read);
  useEffect(() => {
    const id = window.setInterval(() => setT(read()), 30000);
    return () => window.clearInterval(id);
  }, []);
  return t;
}

interface FooterProps {
  onOpenAboutPage?: () => void;
  onOpenPodcastPage?: () => void;
  onOpenConnectPage?: () => void;
}

/* ── The last screen ─────────────────────────────────
   The page ends the way it began, in the sky. One small star sits alone in
   it; as the page reaches its end the star swells into a warm dawn, and the
   email address rises out of that light as the one thing left to read.
   Under it: the few links that matter, and a line at the very end that says
   the page is over. With less motion asked for, everything is simply there. */
export function Footer({ onOpenAboutPage, onOpenPodcastPage, onOpenConnectPage }: FooterProps) {
  const { tr } = useLang();
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const mailRef = useRef<HTMLDivElement>(null);
  const seen = useInView(mailRef, { once: true, margin: '-12% 0px' });
  const [copied, setCopied] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const [year] = useState(new Date().getFullYear());
  const time = useHisTime();
  const night = time.hour >= 22 || time.hour < 8;

  const { scrollYProgress } = useScroll({ target: rootRef, offset: ['start end', 'end end'] });
  const starScale = useTransform(scrollYProgress, [0, 0.35, 1], [0.012, 0.03, 1]);
  const starGlow = useTransform(scrollYProgress, [0, 0.4, 0.8, 1], [0, 0.25, 0.9, 1]);
  const coreScale = useTransform(scrollYProgress, [0, 0.85], [0.16, 1]);
  const [sun, setSun] = useState(true);

  useEffect(() => {
    const check = () =>
      setAtEnd(window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24);
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = CONTACT_EMAIL;
    }
  };

  /* the four ways out, laid like cards dropped on a table: each at its own angle, overlapping its neighbour */
  const links = [
    { label: 'LinkedIn', note: tr('Profile', 'الملف الشخصي'), href: 'https://www.linkedin.com/in/el-deeb-39032b131/', Icon: Linkedin, turn: -5, drop: 6, down: false },
    { label: tr('Download CV', 'حمّل السيرة الذاتية'), note: 'PDF', href: CV_URL, Icon: FileText, turn: 3.5, drop: -8, down: true },
    { label: 'ADPList', note: tr('Mentoring', 'إرشاد'), href: 'https://adplist.org/mentors/ahmad-el-deeb', Icon: Users, turn: -2.5, drop: 10, down: false },
    { label: 'Medium', note: tr('Articles', 'مقالات'), href: 'https://medium.com/@ahmedmohammedeldeeb', Icon: PenLine, turn: 6, drop: -4, down: false },
  ];

  /* Mirrors the top nav so the footer never points somewhere the page does not have. */
  const navLinks: { label: string; href: string; onClick?: () => void }[] = [
    { label: tr('Work', 'أعمالي'), href: `#${SECTION_IDS.work}`, onClick: () => scrollToSection(SECTION_IDS.work) },
    { label: tr('My story', 'قصتي'), href: '/about', onClick: onOpenAboutPage },
    { label: tr('Podcast', 'البودكاست'), href: '/podcast', onClick: onOpenPodcastPage },
    // Hidden with the Mentorship section in App.tsx — restore together.
    { label: tr('Speaking', 'محاضرات'), href: `#${SECTION_IDS.speaking}`, onClick: () => scrollToSection(SECTION_IDS.speaking) },
    { label: tr('Articles', 'مقالات'), href: `#${SECTION_IDS.articles}`, onClick: () => scrollToSection(SECTION_IDS.articles) },
    { label: tr('Connect', 'روابطي'), href: '/connect', onClick: onOpenConnectPage },
  ];

  const letters = EMAIL.split('');

  return (
    <footer
      ref={rootRef}
      id="footer-section-lock"
      data-track-area="footer"
      className="footer-locked relative overflow-hidden bg-black"
    >
      {/* the sky, and the star that becomes the dawn */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-[70svh] [mask-image:linear-gradient(#000_55%,transparent)]">
          <HeroSpace still={!!reduce} />
        </div>
        <motion.div
          className="absolute left-1/2 top-[26svh] h-[150vmax] w-[150vmax] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            scale: reduce ? 1 : starScale,
            opacity: reduce ? 0.9 : starGlow,
            background:
              'radial-gradient(closest-side, rgba(242,190,110,0.34), rgba(242,190,110,0.13) 32%, rgba(242,190,110,0.04) 58%, transparent 74%)',
          }}
        />
        {/* the sun itself: far and small at first, close by the end */}
        <motion.div
          className="absolute left-1/2 top-[26svh] h-[clamp(240px,46vmin,460px)] w-[clamp(240px,46vmin,460px)] -translate-x-1/2 -translate-y-1/2"
          style={{ scale: reduce ? 1 : coreScale }}
        >
          <SunCanvas still={!!reduce} onReady={setSun} />
          {!sun && <span className="absolute left-1/2 top-1/2 h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFE9B8]" style={{ boxShadow: `0 0 40px 10px ${GOLD}` }} />}
        </motion.div>
      </div>

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1480px] flex-col px-6 pt-[46svh] text-center lg:px-16">
        <div ref={mailRef} className="flex flex-1 flex-col items-center">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={seen ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-[15px] text-white/65 md:text-[17px]"
          >
            {tr('For a role, a product, or a talk. Or only to say hello.', 'لوظيفة، أو منتج، أو محاضرة. أو لمجرد التحية.')}
          </motion.p>

          <h2 className="sr-only">{tr('Contact', 'تواصل')}</h2>
          <a
            href={CONTACT_EMAIL}
            dir="ltr"
            aria-label={`${tr('Email', 'راسل')} ${EMAIL}`}
            className="group mt-5 inline-block max-w-full whitespace-nowrap font-semibold leading-none text-white no-underline outline-none"
            style={{ fontFamily: "'Inter Tight', Inter, system-ui, sans-serif", fontSize: 'clamp(21px, 6.5vw, 104px)', letterSpacing: '-0.045em' }}
          >
            {letters.map((ch, i) => (
              <motion.span
                key={i}
                aria-hidden
                initial={reduce ? false : { opacity: 0, y: '0.35em', color: GOLD }}
                animate={seen ? { opacity: 1, y: 0, color: ch === '@' || ch === '.' ? GOLD : '#ffffff' } : {}}
                transition={{ duration: 0.7, delay: 0.15 + i * 0.035, ease: [0.22, 1, 0.36, 1], color: { duration: 1.1, delay: 0.45 + i * 0.035 } }}
                className="inline-block transition-[text-shadow] duration-500 group-hover:[text-shadow:0_0_28px_rgba(242,190,110,0.55)] group-focus-visible:[text-shadow:0_0_28px_rgba(242,190,110,0.55)]"
              >
                {ch}
              </motion.span>
            ))}
          </a>

          {/* the line that says the page is over, and the one thing to do about it */}
          <div className="mt-5 h-10">
            <AnimatePresence>
              {(atEnd || reduce) && (
                <motion.button
                  type="button"
                  onClick={copy}
                  initial={reduce ? false : { opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-[#F2BE6E]/45 bg-[#F2BE6E]/10 px-4 text-[13px] font-medium text-[#F2BE6E] transition-colors hover:bg-[#F2BE6E]/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2BE6E]"
                >
                  {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
                  <span aria-live="polite">
                    {copied
                      ? tr('Copied. Talk soon.', 'تم النسخ. نتحدث قريبًا.')
                      : tr('That’s the whole page. Copy my email.', 'هذه نهاية الصفحة. انسخ بريدي.')}
                  </span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          <ul className="mt-10 flex flex-wrap items-center justify-center gap-y-4 px-2 md:mt-12">
            {links.map((l, i) => (
              <motion.li
                key={l.href}
                initial={reduce ? false : { opacity: 0, y: 40, rotate: l.turn * 3 }}
                animate={seen ? { opacity: 1, y: l.drop, rotate: l.turn } : {}}
                whileHover={reduce ? undefined : { y: l.drop - 10, rotate: 0, scale: 1.06, zIndex: 5 }}
                transition={{ type: 'spring', stiffness: 220, damping: 18, delay: seen ? 0 : 0.8 + i * 0.09 }}
                className="relative -mx-1.5 md:-mx-2.5"
                style={{ zIndex: i % 2 ? 2 : 1 }}
              >
                <motion.div
                  animate={reduce ? undefined : { y: [0, i % 2 ? 5 : -5, 0] }}
                  transition={{ duration: 5 + i * 0.8, repeat: Infinity, ease: 'easeInOut', delay: i * 0.6 }}
                >
                  <a
                    href={l.href}
                    {...(l.down ? { download: true } : { target: '_blank', rel: 'noopener noreferrer' })}
                    className="group/l flex w-[150px] flex-col gap-5 rounded-2xl border border-white/15 bg-[#17130d] p-4 text-start no-underline shadow-[0_18px_40px_-18px_rgba(0,0,0,0.9)] transition-colors duration-300 hover:border-[#F2BE6E]/70 hover:bg-[#211a10] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2BE6E] md:w-[178px] md:p-5"
                  >
                    <span className="flex items-center justify-between">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-[#F2BE6E]/12 text-[#F2BE6E]">
                        <l.Icon className="h-4 w-4" aria-hidden />
                      </span>
                      {l.down ? (
                        <ArrowDown className="h-4 w-4 text-white/45 transition-all group-hover/l:translate-y-0.5 group-hover/l:text-[#F2BE6E]" aria-hidden />
                      ) : (
                        <ArrowUpRight className="h-4 w-4 text-white/45 transition-all group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5 group-hover/l:text-[#F2BE6E] rtl:-scale-x-100" aria-hidden />
                      )}
                    </span>
                    <span>
                      <span className="block text-[11px] font-medium uppercase tracking-[0.12em] text-white/50">{l.note}</span>
                      <span className="mt-1 block text-[15px] font-semibold text-white md:text-[16px]">{l.label}</span>
                    </span>
                  </a>
                </motion.div>
              </motion.li>
            ))}
          </ul>

          <nav aria-label={tr('Footer', 'أسفل الصفحة')} className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  if (!link.onClick) return;
                  e.preventDefault();
                  link.onClick();
                }}
                className="text-[13px] font-medium text-white/55 no-underline transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-14 grid grid-cols-1 items-center gap-3 border-t border-white/10 py-6 text-[12.5px] text-white/55 md:grid-cols-3">
          <p className="md:text-start">© {year} {tr('Ahmad Eldeeb, product designer.', 'أحمد الديب، مصمم منتجات.')}</p>
          <p>
            <button
              type="button"
              onClick={() => scrollPageTo(0)}
              className="inline-flex items-center gap-1 border-b border-white/25 pb-0.5 text-white/75 transition-colors hover:border-white hover:text-white"
            >
              {tr('Back to top', 'إلى الأعلى')}
              <ArrowUp className="h-3 w-3" aria-hidden />
            </button>
          </p>
          <p className="md:text-end" dir="ltr">
            {night
              ? tr(`It’s ${time.clock} for me. I’ll read it in the morning.`, `الساعة عندي ${time.clock}. سأقرأه في الصباح.`)
              : tr(`It’s ${time.clock} for me right now.`, `الساعة عندي الآن ${time.clock}.`)}
          </p>
        </div>
      </div>
    </footer>
  );
}
