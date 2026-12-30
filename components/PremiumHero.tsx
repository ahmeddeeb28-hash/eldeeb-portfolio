import { ArrowRight } from 'lucide-react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react';
import { useLang } from '../lib/i18n';
import { SECTION_IDS, scrollToSection } from '../lib/scrollToSection';
import { LitWords } from './home/LitWords';
import { LOOKS, PixelPortrait } from './home/PixelPortrait';
import { SKY_CSS, SkyCanvas } from './home/SkyCanvas';
import { pixelClip, span } from './home/pixels';

/* ── The opening ─────────────────────────────────────
   One pinned screen that scrolling plays through, then hands over to the
   rest of the page on black:

     0.00  who I am, what I do, the two buttons. Daylight.
     0.16  text and photo break into blocks and become the second line
     0.50  the photo leaves, dusk falls
     0.60  the short bio lights up word by word as the sky goes black

   Everything a recruiter needs is on the first screen before any scroll.
   With reduced motion, or on a screen too short to pin (a phone on its
   side), the same words and photo sit in a normal page. */

const EASE = [0.22, 1, 0.36, 1] as const;
const TITLE = { fontSize: 'clamp(2.1rem, 4.6vw, 4.1rem)' };

function useTooShort() {
  const q = '(max-height: 559px)';
  const [short, setShort] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setShort(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return short;
}

function useCopy() {
  const { tr } = useLang();
  return {
    tr,
    name: tr('Ahmad Eldeeb, Lead Product Designer', 'أحمد الديب، قائد تصميم المنتجات'),
    pitch: tr(
      'E-commerce, fintech, SaaS, AI and games. I lead design teams and I still design the hard parts myself. If that’s what your product needs, I can help.',
      'عشر سنوات بين التجارة الإلكترونية والتقنية المالية ومنصات الأعمال والذكاء الاصطناعي والألعاب.',
    ),
    lead: tr('I lead design teams.', 'أقود فرق التصميم.'),
    hard: tr('I still design the hard parts myself.', 'وما زلت أصمم الأجزاء الصعبة بنفسي.'),
    span: tr(
      'My work spans e-commerce, SaaS, fintech, AI and gaming, with teams across Europe and the Gulf.',
      'عملت في التجارة الإلكترونية ومنصات الأعمال والتقنية المالية والذكاء الاصطناعي والألعاب، مع فرق في أوروبا والخليج.',
    ),
    bio: tr(
      'I lead product design teams and design digital products, design systems and AI tools for companies from early-stage startups to established platforms.',
      'أقود فرق تصميم المنتجات، وأصمم منتجات رقمية وأنظمة تصميم وأدوات ذكاء اصطناعي لشركات من الناشئة إلى المنصات الراسخة.',
    ),
  };
}

function Intro({ onFocus }: { onFocus?: (e: FocusEvent) => void }) {
  const { tr, name, pitch } = useCopy();
  const toWork = (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToSection(SECTION_IDS.work);
  };
  return (
    <div onFocus={onFocus}>
      <p className="mb-3 text-[15px] text-white/90 md:text-lg lg:mb-6">{name}</p>
      <h1 className="mb-4 font-semibold leading-[1.06] tracking-[-0.035em] text-white lg:mb-7" style={TITLE}>
        {tr('I design products ', 'أصمم منتجات ')}
        <motion.a
          href={`#${SECTION_IDS.work}`}
          onClick={toWork}
          title={tr('See the work', 'شاهد الأعمال')}
          className="cursor-pointer rounded-[0.12em] px-[0.06em] outline-none [box-decoration-break:clone] [-webkit-box-decoration-break:clone] focus-visible:ring-2 focus-visible:ring-white"
          style={{ color: 'rgba(255,255,255,0.78)', backgroundImage: 'linear-gradient(rgba(255,255,255,.55), rgba(255,255,255,.55))', backgroundRepeat: 'no-repeat', backgroundPosition: '0 96%' }}
          initial={{ backgroundSize: '0% 0.06em' }}
          animate={{ backgroundSize: '100% 0.06em' }}
          whileHover={{ color: '#fff' }}
          whileFocus={{ color: '#fff' }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          {tr('people buy and come back to.', 'يشتريها الناس ويعودون إليها.')}
        </motion.a>
      </h1>
      <p className="mb-5 max-w-xl text-base leading-normal text-white md:text-xl md:leading-relaxed lg:mb-10">{pitch}</p>
      <div className="flex flex-wrap items-center gap-3">
        <a
          href="mailto:ahmeddeeb28@gmail.com?subject=Hiring%3A%20Lead%20Product%20Designer"
          className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-7 text-[15px] font-semibold text-black outline-none transition-colors hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#134A80]"
        >
          {tr('Email me', 'راسلني')}
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 rtl:-scale-x-100" />
        </a>
        <a
          href={`#${SECTION_IDS.work}`}
          onClick={toWork}
          className="inline-flex h-12 items-center rounded-full bg-[#0A1F36]/60 px-6 text-[15px] font-medium text-white outline-none backdrop-blur-md transition-colors hover:bg-[#0A1F36]/80 focus-visible:ring-2 focus-visible:ring-white"
        >
          {tr('See the work', 'شاهد الأعمال')}
        </a>
      </div>
    </div>
  );
}

function Second() {
  const { lead, hard, span: work } = useCopy();
  return (
    <>
      <h2 className="mb-4 leading-[1.06] text-white lg:mb-7" style={TITLE}>
        {lead} <span className="block text-white/80">{hard}</span>
      </h2>
      <p className="max-w-xl text-base leading-normal text-white md:text-xl md:leading-relaxed">{work}</p>
    </>
  );
}

const COLUMN = 'relative mx-auto h-full w-full max-w-[1280px] px-6 md:px-10 lg:px-14';
const BIO = 'mx-auto max-w-[22em] text-center font-semibold leading-[1.22] tracking-[-0.03em] text-white';
const BIO_SIZE = { fontSize: 'clamp(1.6rem, 3.1vw, 2.9rem)', textWrap: 'balance' as const };

export function PremiumHero() {
  const reduced = useReducedMotion();
  const short = useTooShort();
  return reduced || short ? <StillHero /> : <ScrollHero />;
}

function StillHero() {
  const { bio } = useCopy();
  return (
    <section data-track-area="hero" className="relative bg-black">
      <div className="relative overflow-hidden" style={{ background: SKY_CSS }}>
        <div className={`${COLUMN} grid items-end gap-8 pt-28 lg:grid-cols-2`}>
          <div className="self-center lg:pb-16">
            <Intro />
          </div>
          <img src={LOOKS[0].src} width={1100} height={980} alt="Ahmad Eldeeb" className="mx-auto h-auto w-full max-w-[560px]" />
        </div>
      </div>
      <div className="px-6 py-24">
        <div className="mx-auto mb-20 max-w-3xl">
          <Second />
        </div>
        <p className={BIO} style={BIO_SIZE}>{bio}</p>
      </div>
    </section>
  );
}

/* one line of the story, cut into blocks as it comes and goes */
function Beat({ children, clip }: { children: ReactNode; clip: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={clip} className="col-start-1 row-start-1 self-start lg:self-center">
      {children}
    </div>
  );
}

function ScrollHero() {
  const { tr, bio } = useCopy();
  const track = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  // a little weight, so a wheel notch glides instead of stepping
  const p = useSpring(scrollYProgress, { stiffness: 170, damping: 32, mass: 0.6, restDelta: 0.0005 });
  const swap = useTransform(p, [0.16, 0.36], [0, 1]);
  const leave = useTransform(p, [0.5, 0.64], [0, 1]);
  const night = useTransform(p, [0.4, 0.84], [0, 1]);
  const lift = useTransform(p, [0, 0.64], ['0%', '3%']);
  const grow = useTransform(p, [0, 0.64], [1, 1.06]);
  const hint = useTransform(p, [0, 0.06], [1, 0]);

  const one = useRef<HTMLDivElement>(null);
  const two = useRef<HTMLDivElement>(null);
  const three = useRef<HTMLDivElement>(null);

  const cut = (el: HTMLDivElement | null, inK: number, outK: number) => {
    if (!el) return;
    const k = outK > 0 ? outK : inK;
    const clip = pixelClip(el.offsetWidth, el.offsetHeight, k, outK <= 0);
    el.style.clipPath = clip;
    const force = k > 0 && k < 1 ? Math.sin(Math.PI * k) : 0;
    el.style.textShadow = force ? `${-7 * force}px 0 rgba(240,86,63,.75), ${7 * force}px 0 rgba(143,228,255,.75)` : 'none';
    el.style.pointerEvents = clip === 'none' ? 'auto' : 'none';
  };
  const paint = () => {
    const v = p.get();
    cut(one.current, 1, span(v, 0.16, 0.34));
    cut(two.current, span(v, 0.2, 0.38), span(v, 0.5, 0.62));
    if (three.current) {
      const k = span(v, 0.6, 0.67);
      three.current.style.opacity = String(k);
      three.current.style.filter = k > 0 && k < 1 ? `blur(${(1 - k) * 14}px)` : 'none';
    }
  };
  useMotionValueEvent(p, 'change', paint);
  useEffect(() => {
    paint();
    window.addEventListener('resize', paint);
    return () => window.removeEventListener('resize', paint);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // tabbing back to the buttons after they have dissolved brings them back
  const showIntro = () => {
    if (scrollYProgress.get() > 0.12) window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <section ref={track} data-track-area="hero" className="relative h-[340svh] bg-black lg:h-[400svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div aria-hidden className="absolute inset-0" style={{ background: SKY_CSS, opacity: useTransform(night, [0.3, 1], [1, 0]) }} />
        <SkyCanvas night={night} progress={p} />

        {/* the photo: the lower part of a phone, the right side of a desktop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="absolute bottom-0 left-1/2 aspect-[1100/980] h-[max(200px,calc(100svh-452px))] max-h-[92vw] -translate-x-1/2 lg:left-auto lg:h-[min(80svh,42vw)] lg:max-h-none lg:translate-x-0 lg:end-[-2vw]"
        >
          <motion.div className="h-full w-full origin-bottom" style={{ y: lift, scale: grow }}>
            <PixelPortrait swap={swap} leave={leave} />
          </motion.div>
        </motion.div>

        <div className={`${COLUMN} pointer-events-none grid pt-[88px] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:pt-14`}>
          <Beat clip={one}>
            <Intro onFocus={showIntro} />
          </Beat>
          <Beat clip={two}>
            <Second />
          </Beat>
        </div>

        <div ref={three} className="pointer-events-none absolute inset-0 grid place-items-center px-6 lg:px-28" style={{ opacity: 0 }}>
          <p className={BIO} style={BIO_SIZE}>
            <LitWords text={bio} progress={p} from={0.64} to={0.92} />
          </p>
        </div>

        <motion.div aria-hidden className="absolute bottom-6 start-14 hidden items-center gap-3 text-[13px] font-medium text-[#0A2A45] lg:flex" style={{ opacity: hint }}>
          <span className="relative block h-8 w-px overflow-hidden bg-[#0A2A45]/30">
            <span className="hero-hint absolute inset-x-0 top-0 h-3 bg-[#0A2A45]" />
          </span>
          {tr('Scroll', 'مرّر')}
        </motion.div>
      </div>
    </section>
  );
}
