import { ArrowUpRight, ArrowUp, ArrowDown, Check, Copy } from 'lucide-react';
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

/* the brands' own marks, as published (paths from Simple Icons, CC0), shown solid white */
const MARK = {
  instagram: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',
  youtube: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  x: 'M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z',
};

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

  const links: { label: string; href: string; down?: boolean }[] = [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/el-deeb-39032b131/' },
    { label: tr('Download CV', 'حمّل السيرة الذاتية'), href: CV_URL, down: true },
    { label: tr('Mentoring', 'إرشاد'), href: 'https://adplist.org/mentors/ahmad-el-deeb' },
    { label: 'Medium', href: 'https://medium.com/@ahmedmohammedeldeeb' },
  ];

  const socials = [
    { label: 'Instagram', href: 'https://www.instagram.com/ahmaddeeb199/', mark: MARK.instagram },
    { label: 'YouTube', href: 'https://www.youtube.com/@Deeb_Talks', mark: MARK.youtube },
    { label: 'X', href: 'https://x.com/eldeeb422', mark: MARK.x },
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

          {/* the links land one after another, each dropping into place */}
          <ul className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[13.5px] md:text-[14px]">
            {links.map((l, i) => (
              <motion.li
                key={l.href}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={seen ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.55, delay: 1.0 + i * 0.14, ease: [0.22, 1, 0.36, 1] }}
              >
                <a
                  href={l.href}
                  {...(l.down ? { download: true } : { target: '_blank', rel: 'noopener noreferrer' })}
                  className="group/l inline-flex items-center gap-1.5 border-b border-white/30 pb-[3px] text-white/85 no-underline transition-colors hover:border-[#F2BE6E] hover:text-[#F2BE6E]"
                >
                  {l.label}
                  {l.down ? (
                    <ArrowDown className="h-3 w-3 transition-transform group-hover/l:translate-y-0.5" aria-hidden />
                  ) : (
                    <ArrowUpRight className="h-3 w-3 transition-transform group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5 rtl:-scale-x-100" aria-hidden />
                  )}
                </a>
              </motion.li>
            ))}
          </ul>
          <ul className="mt-6 flex items-center justify-center gap-2">
            {socials.map((x, i) => (
              <motion.li
                key={x.href}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={seen ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 1.6 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              >
                <a
                  href={x.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={x.label}
                  className="grid h-11 w-11 place-items-center rounded-full text-white transition-colors hover:text-[#F2BE6E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F2BE6E]"
                >
                  <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="currentColor" aria-hidden>
                    <path d={x.mark} />
                  </svg>
                </a>
              </motion.li>
            ))}
          </ul>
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
