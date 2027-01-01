import { ArrowRight } from 'lucide-react';
import { motion, useMotionValue, useReducedMotion, useSpring, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useRef } from 'react';
import { useLang } from '../lib/i18n';
import { Grain } from './home/Grain';
import { HeroSpace } from './home/HeroSpace';

/* the line's point, in one colour: it underlines itself on load, fills in
   word by word as you start to scroll or when you point at it, and leads to
   the work. Then the header's other messages slide over (HeroMessages). */
const BUY = '#979088';

/* the photo's colours, already blurred: 64 px, so scrolling never has to blur the real one */
const HALO = 'data:image/webp;base64,UklGRjoDAABXRUJQVlA4WAoAAAAQAAAAPwAATwAAQUxQSPEBAAANCQVt2zCa0m7jT/lhiOj/BAS3htSAhPSClxYOCZAO0PiWJMmSJMm26vL/n3yvvKi/VfUVf4BA3xX4YyImAIEjmbFUb/3kh/5Z8CP6oOA37AMTWeioBo3tTPyENQMGACCgpe1XAAAWgc6GGJiOrhOhHcahgdEAgG90lnOWwQAAhpbAPdYPtmYIwA2kmckpkzIz7AFg9q6SdSamZZZ3CYB1yfZg4ygUlDZvG28B7bGQkI6eGdbV+0XcBmhoeZe6RxvxNktXaEALWbdGzhkN3rBvrgDL3qkYN1P3feenwd40mXMyb1rQwLfHLB9oi0WgAVDD4oPzCEQDAFhqhQ80X8YTGkYcZwK5jxoAWEwbHK4BJrIAAFPzAR4gmDMGzsMNgPxXEgNgDwDADYAOTbDj5wGCEQBYMqbjGmCi738a4z4DO/oEch9hndy7Ah2veYP0nW6NgZ0NIxCtZaDBGIt1GMNiEbUCGrD2ZZxT+jK3fNmAFuO+TfaO9c3UfYQGWrAudHyH0eAtLYAZ5s0y91g/md4FBXAf2352561lHYVlLa21GMC6ZHtssKMnKG3eeADA7F1lTYf3llneRQDcQJrJOZMyAwAYWsJlTogHW0dNE5YPsAwfjDSONc3xsAidZmIY96wea/CBhuacYo4zw+YDoPzdAgBWUDggIgEAAHANAJ0BKkAAUAA+jT6TSCUkIaE03EyQoBGJZQDFDEPLfDDy2hrDe/iPGUK3VK6tFWJnNcs4kEyltZeppXSpQJS7nDqwTL5tmE5Mu5X5ug/Wsz8RpyvBGrZii8vaCAaueWdzTMSWsQ+DGpKhM1/8oukYsKPQAP7z1yLMHR7FIs8yeTa3szHZnYOz6T7neVUfXaLHEJOO5RgY2ya41BD6PKEF7JboH/fT/y6Oq6b6WTFfvJFVlLsupepmTgLi6BivK5ouj8XXT7r+dfDTq6Iyz4j2dtZG18g+ZNZDol72691OQxIJ0zs6Zcn4HjBs3dDbdZ9xZmzLd1s77YcdvlBw5M6w5FDvbDy3DLzFT/Ivvunmeu/5hli4DYazh9ay2BY0TAAA';

/* one word of the point, going from its grey to white in its turn. It flares
   a little as the light reaches it, then keeps a faint warmth. */
function FillWord({ fill, i, n, text }: { fill: MotionValue<number>; i: number; n: number; text: string }) {
  const color = useTransform(fill, (f) => {
    const on = Math.max(0, Math.min(1, f * (n + 1) - i));
    return on ? `color-mix(in srgb, #fff ${Math.round(on * 100)}%, ${BUY})` : 'inherit';
  });
  const textShadow = useTransform(fill, (f) => {
    const t = f * (n + 1) - i;
    if (t <= 0) return 'none';
    const flare = Math.max(0, 1 - Math.abs(t - 0.9) / 1.3);
    return `0 0 0.55em rgba(236,200,140,${(Math.round((0.16 * Math.min(1, t) + 0.6 * flare) * 12) / 12).toFixed(2)})`;
  });
  return (
    <motion.span data-word style={{ color, textShadow }}>
      {text}
    </motion.span>
  );
}

export function PremiumHero() {
  const { tr } = useLang();
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const fill = useTransform(scrollY, (y) => (reduced ? 0 : Math.min(1, y / (window.innerHeight * (window.innerWidth >= 1024 ? 0.45 : 0.3)))));
  const point = tr('people buy and come back to.', 'يشتريها الناس ويعودون إليها.').split(' ');

  /* The light: it rests by the start of the line, then travels with the words
     as they fill in, and the whole screen warms with it. */
  const section = useRef<HTMLElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const lx = useSpring(x, { stiffness: 90, damping: 24 });
  const ly = useSpring(y, { stiffness: 90, damping: 24 });
  const warmth = useTransform(fill, [0, 1], [0.72, 1]);
  const halo = useTransform(fill, [0, 1], [0.4, 0.7]);
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let spots: { x: number; y: number }[] = [];
    const place = () => {
      if (!spots.length) return;
      const at = Math.max(0, Math.min(spots.length - 1, fill.get() * (spots.length + 1) - 1));
      const a = spots[Math.floor(at)];
      const b = spots[Math.ceil(at)];
      x.set(a.x + (b.x - a.x) * (at % 1));
      y.set(a.y + (b.y - a.y) * (at % 1));
    };
    const measure = () => {
      const o = el.getBoundingClientRect();
      const k = el.offsetWidth / Math.max(1, o.width); // the section may be sinking back
      spots = [...el.querySelectorAll('[data-word]')].map((w) => {
        const r = w.getBoundingClientRect();
        return { x: (r.left + r.width / 2 - o.left) * k, y: (r.top + r.height / 2 - o.top) * k };
      });
      place();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const off = fill.on('change', place);
    return () => {
      ro.disconnect();
      off();
    };
  }, [fill, x, y]);

  /* A plain, human first screen: who I am in one sentence, the proof a
     recruiter looks for, and a real photo, in a warm light. */
  return (
    <section ref={section} data-track-area="hero" className="relative min-h-screen flex items-center overflow-hidden bg-black">
      {/* dusk light from the photo's own colours: warm stone, autumn leaves, sky */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 motion-safe:animate-[hero-drift_18s_ease-in-out_infinite_alternate]" style={{ background: 'radial-gradient(46% 52% at 12% 104%, rgba(196,98,48,0.30), transparent 72%), radial-gradient(52% 46% at 52% 112%, rgba(214,164,92,0.20), transparent 72%), radial-gradient(44% 56% at 96% -6%, rgba(74,118,206,0.28), transparent 72%), radial-gradient(38% 40% at 30% -14%, rgba(58,84,160,0.20), transparent 74%)' }} />
        {/* space behind the words: quiet stars that answer the pointer and the scroll */}
        <HeroSpace still={!!reduced} />
        <motion.div className="absolute left-0 top-0 h-[70vmin] w-[86vmin]" style={{ x: lx, y: ly, opacity: warmth }}>
          <div className="h-full w-full -translate-x-1/2 -translate-y-1/2" style={{ background: 'radial-gradient(closest-side, rgba(226,176,104,0.50), rgba(206,140,76,0.20) 48%, transparent)' }} />
        </motion.div>
      </div>
      <Grain />
      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-6 md:px-10 lg:px-14 grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-12 lg:gap-20 items-center pt-32 pb-24 lg:pt-28 lg:pb-16">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="text-white/70 text-base md:text-lg mb-6"
          >
            {tr('Ahmad Eldeeb, Lead Product Designer', 'أحمد الديب، قائد تصميم المنتجات')}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
            className="text-white font-semibold tracking-[-0.035em] leading-[1.06] mb-7"
            style={{ fontSize: 'clamp(2.3rem, 4.6vw, 4.1rem)' }}
          >
            {tr('I design products ', 'أصمم منتجات ')}
            <motion.a
              href="#selected-work-section-lock"
              onClick={(e) => {
                const el = document.getElementById('selected-work-section-lock');
                if (el) {
                  e.preventDefault();
                  el.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              title={tr('See the work', 'شاهد الأعمال')}
              className="cursor-pointer rounded-[0.12em] px-[0.06em] outline-none [box-decoration-break:clone] [-webkit-box-decoration-break:clone] focus-visible:ring-2 focus-visible:ring-white/70"
              style={{ color: BUY, backgroundImage: `linear-gradient(${BUY}, ${BUY})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 94%' }}
              initial={{ backgroundSize: '0% 0.09em' }}
              animate={{ backgroundSize: '100% 0.09em' }}
              whileHover={{ color: '#fff' }}
              whileFocus={{ color: '#fff' }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              {point.map((w, i) => (
                <FillWord key={i} fill={fill} i={i} n={point.length} text={i < point.length - 1 ? `${w} ` : w} />
              ))}
            </motion.a>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.18 }}
            className="text-white/80 text-lg md:text-xl leading-relaxed max-w-2xl mb-10"
          >
            {tr(
              'E-commerce, fintech, SaaS, AI and games. I lead design teams and I still design the hard parts myself. If that’s what your product needs, I can help.',
              'عشر سنوات بين التجارة الإلكترونية والتقنية المالية ومنصات الأعمال والذكاء الاصطناعي والألعاب.',
            )}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.38 }}
            className="flex flex-wrap items-center gap-6"
          >
            <a
              href="mailto:ahmeddeeb28@gmail.com?subject=Hiring%3A%20Lead%20Product%20Designer"
              className="group inline-flex items-center gap-2.5 h-12 px-7 rounded-full bg-white text-black text-[15px] font-semibold transition-colors hover:bg-white/90"
            >
              {tr('Email me', 'راسلني')}
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 rtl:-scale-x-100" />
            </a>
            <a href="#selected-work-section-lock" onClick={(e) => { const el = document.getElementById('selected-work-section-lock'); if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); } }} className="text-white/70 hover:text-white text-[15px] font-medium transition-colors">
              {tr('See the work', 'شاهد الأعمال')}
            </a>
          </motion.div>
        </div>

        <motion.figure
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-[340px] lg:max-w-[420px] lg:ms-auto lg:me-0"
        >
          {/* the photo's own light, falling on the wall behind it */}
          <motion.span aria-hidden className="pointer-events-none absolute -inset-[35%] block" style={{ opacity: halo, background: `url(${HALO}) center / 100% 100% no-repeat` }} />
          <img src="/images/profile.jpg" alt="Ahmad Eldeeb" className="relative w-full aspect-[4/5] object-cover rounded-[20px]" />
        </motion.figure>
      </div>
    </section>
  );
}
