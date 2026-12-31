import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react';
import { useLang } from '../lib/i18n';
import { SectionHeader } from './SectionHeader';
import { Grain } from './home/Grain';
import { PlanetCanvas } from './home/PlanetCanvas';
import { clamp01, useStill, useTrack } from './home/scenes';

/* ──────────────────────────────────────────────────────────────
 * BRAND LOGOS
 * Vector files in public/images/brands/, white on clear, so they stay
 * sharp at any size. `ratio` is width over height; every logo gets the same
 * area, then `size` evens out what the eye still sees as heavy or faint.
 * `in` is what the brand does, for the line above the wall.
 * ──────────────────────────────────────────────────────────── */
type Industry = 'commerce' | 'saas' | 'fintech' | 'property' | 'health' | 'media' | 'telecom' | 'cars';
type Brand = { name: string; src: string; ratio: number; size?: number; in: Industry[] };
const BRANDS: Brand[] = [
  { name: 'Zain', src: '/images/brands/zain.svg', ratio: 2.53, in: ['telecom'] },
  { name: 'Mrsool', src: '/images/brands/mrsool.svg', ratio: 1.27, size: 0.86, in: ['commerce'] },
  { name: 'Hakbah', src: '/images/brands/hakbah.svg', ratio: 2.75, in: ['fintech'] },
  { name: 'Aqarmap', src: '/images/brands/aqarmap.svg', ratio: 5.2, in: ['property'] },
  { name: 'Saudi Central Bank', src: '/images/brands/saudi-central-bank.svg', ratio: 3.03, size: 1.2, in: ['fintech'] },
  { name: 'Zyda', src: '/images/brands/zyda.svg', ratio: 3.48, size: 0.94, in: ['commerce', 'saas'] },
  { name: 'Sary', src: '/images/brands/sary.svg', ratio: 2.68, size: 0.86, in: ['commerce'] },
  { name: 'Majara', src: '/images/brands/majara.svg', ratio: 1.39, size: 0.84, in: ['media'] },
  { name: 'Ministry of Education, Kingdom of Bahrain', src: '/images/brands/bahrain-education.svg', ratio: 6.35, size: 1.5, in: ['media'] },
  { name: 'Auto Store', src: '/images/brands/auto-store.svg', ratio: 3.11, size: 1.16, in: ['cars'] },
  { name: 'Elcoach', src: '/images/brands/elcoach.svg', ratio: 3.44, in: ['health'] },
  { name: 'Harvard Business Review', src: '/images/brands/harvard-business-review.svg', ratio: 1.39, size: 0.98, in: ['media'] },
  { name: 'Shafra', src: '/images/brands/shafra.svg', ratio: 3.31, size: 1.04, in: ['health'] },
  { name: 'Nafas', src: '/images/brands/nafas.svg', ratio: 4.51, size: 0.96, in: ['health'] },
];
const INDUSTRIES: { id: Industry; label: [string, string] }[] = [
  { id: 'commerce', label: ['E-commerce', 'تجارة إلكترونية'] },
  { id: 'saas', label: ['SaaS', 'منصات أعمال'] },
  { id: 'fintech', label: ['Fintech', 'تقنية مالية'] },
  { id: 'property', label: ['Real estate', 'عقارات'] },
  { id: 'cars', label: ['Automotive', 'سيارات'] },
  { id: 'telecom', label: ['Telecom', 'اتصالات'] },
  { id: 'health', label: ['Health & fitness', 'صحة ولياقة'] },
  { id: 'media', label: ['Media & education', 'إعلام وتعليم'] },
];

/* ── One calm wall ───────────────────────────────────
   Small logos of one visual weight, natural gaps, nothing drawn on them.
   Scrolling brings them into focus from the middle outwards. Then the line
   above names each industry in turn. Every industry is a planet on one
   orbit: the current one comes closer and brightens, its logos stay white
   and the others step back. Stone and starlight, with the header's gold
   on the current name only, so the logos stay the loudest thing. It ends with every logo bright. Pointing
   at a planet, or pressing it, picks it. */
/* faint stars, kept away from the middle where the logos are */
const STARS = Array.from({ length: 64 }, (_, i) => {
  const r = (k: number) => Math.abs(Math.sin(i * 91.7 + k * 217.3) * 43758.5453) % 1;
  return { x: r(1) * 100, y: r(2) * 100, s: 1 + r(3) * 1.1, o: 0.14 + r(4) * 0.4 };
});
const WIDE = [5, 4, 5];
const NARROW = [3, 3, 3, 2, 3];
/* on phones the long ministry logo shares a row with one other */
const NARROW_ORDER = ['Zain', 'Mrsool', 'Hakbah', 'Aqarmap', 'Saudi Central Bank', 'Zyda', 'Sary', 'Majara', 'Elcoach', 'Ministry of Education, Kingdom of Bahrain', 'Auto Store', 'Harvard Business Review', 'Shafra', 'Nafas'];
const FIRST = 0.42; // every logo is in focus
const LAST = 0.94; // every industry has had its turn

const settle = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

function Logo({ brand, away, p, still, dim }: { brand: Brand; away: number; p: MotionValue<number>; still: boolean; dim: boolean }) {
  const t = useTransform(p, (v) => settle((v - 0.02 - away * 0.12) / 0.2));
  const y = useTransform(t, [0, 1], [30, 0]);
  const filter = useTransform(t, (k) => (k > 0.98 ? 'none' : `blur(${((1 - k) * 10).toFixed(1)}px)`));
  return (
    <motion.li className="flex-none" style={still ? undefined : { opacity: t, y, filter }}>
      <img
        src={brand.src}
        alt={brand.name}
        draggable={false}
        className={`block h-auto max-w-none transition-opacity duration-700 [--s:clamp(34px,min(10.4vw,5.6svh),52px)] md:[--s:clamp(50px,4.5vw,86px)] ${dim ? 'opacity-[0.32]' : 'opacity-100'}`}
        style={{ width: `calc(var(--s) * ${(Math.sqrt(brand.ratio) * (brand.size ?? 1)).toFixed(2)})`, aspectRatio: brand.ratio }}
      />
    </motion.li>
  );
}

function useWide() {
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const q = window.matchMedia('(min-width: 768px)');
    const f = () => setWide(q.matches);
    f();
    q.addEventListener('change', f);
    return () => q.removeEventListener('change', f);
  }, []);
  return wide;
}

export function BrandsStats() {
  const { tr } = useLang();
  const still = useStill();
  const wide = useWide();
  const track = useRef<HTMLElement>(null);
  const p = useTrack(track);
  const line = useTransform(p, [0, 0.12], [0.35, 1]);
  const light = useTransform(p, [0, 0.3], [0.25, 1]);

  // the scroll names one industry after another; a pointer or a press takes over
  const [turn, setTurn] = useState(-1);
  const [hover, setHover] = useState<Industry | null>(null);
  const [picked, setPicked] = useState<Industry | null>(null);
  useMotionValueEvent(p, 'change', (v) => {
    const k = Math.floor(((v - FIRST) / (LAST - FIRST)) * INDUSTRIES.length);
    const next = !still && k >= 0 && k < INDUSTRIES.length ? k : -1;
    if (next === turn) return;
    setTurn(next);
    setPicked(null);
  });
  const active = hover ?? picked ?? INDUSTRIES[turn]?.id ?? null;

  const strip = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [live, setLive] = useState(false);

  // where each planet's middle falls along the orbit, 0 to 1
  const [centres, setCentres] = useState<number[]>([]);
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const measure = () => setCentres([...el.querySelectorAll<HTMLElement>('[data-industry]')].map((b) => (b.offsetLeft + b.offsetWidth / 2) / el.offsetWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);
  const glint = useSpring(0, { stiffness: 60, damping: 16 });
  const glintFrom = useTransform(glint, (v) => v - 13);
  const glintTo = useTransform(glint, (v) => v + 13);
  useEffect(() => {
    const k = INDUSTRIES.findIndex((x) => x.id === active);
    if (k >= 0 && centres[k] !== undefined) glint.set(centres[k] * 100);
  }, [active, centres, glint]);
  const shown = active ?? INDUSTRIES[turn < 0 && p.get() > LAST ? INDUSTRIES.length - 1 : 0].id;
  useEffect(() => {
    const el = strip.current;
    const b = el?.querySelector<HTMLElement>(`[data-industry="${shown}"]`);
    if (!el || !b || el.scrollWidth <= el.clientWidth) return;
    const e = el.getBoundingClientRect();
    const r = b.getBoundingClientRect();
    el.scrollBy({ left: r.left + r.width / 2 - e.left - e.width / 2, behavior: still ? 'auto' : 'smooth' });
  }, [shown, still]);

  const brands = wide ? BRANDS : NARROW_ORDER.map((n) => BRANDS.find((b) => b.name === n)!);
  const shape = wide ? WIDE : NARROW;
  let from = 0;
  const rows = shape.map((n) => brands.slice(from, (from += n)));

  return (
    <section ref={track} id="brands" className={`relative bg-black ${still ? 'overflow-hidden py-24' : 'h-[320svh]'}`}>
      <div className={still ? '' : 'sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-[64px]'}>
        {/* the sky: a few stars, and dawn on the edge of a planet below */}
        <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={still ? undefined : { opacity: light }}>
          {STARS.map((d, i) => (
            <span key={i} className="absolute rounded-full bg-white" style={{ left: `${d.x}%`, top: `${d.y}%`, width: d.s, height: d.s, opacity: d.o }} />
          ))}
          <div className="absolute inset-x-0 bottom-0 h-[34%]" style={{ background: 'radial-gradient(75% 100% at 50% 112%, rgba(214,186,146,0.26), rgba(150,140,140,0.08) 52%, transparent 74%)' }} />
          <div className="absolute left-1/2 top-[calc(100%-clamp(24px,5.2svh,64px))] aspect-square w-[max(260vw,2200px)] -translate-x-1/2 rounded-full bg-[#060607]" style={{ boxShadow: '0 -1px 0 rgba(255,238,214,0.5), 0 -3px 22px rgba(236,207,160,0.28), inset 0 14px 60px -10px rgba(236,207,160,0.2)' }} />
          <Grain />
        </motion.div>

        <SectionHeader title={tr('Brands I’ve', 'علامات تجارية')} flourish={<span className="text-white/60">{tr('designed for.', 'صمّمت لها.')}</span>} marginBottom={'clamp(8px, 2.8svh, 34px)'} style={{ width: '100%', position: 'relative' }} />

        {/* the industries: planets on one orbit above the wall. On smaller
            screens it is a strip that keeps the current one in the middle. */}
        <motion.div className="relative mx-auto mb-[clamp(14px,3.6svh,44px)] w-full max-w-[1560px] [--h:clamp(68px,11.5svh,116px)] max-lg:[mask-image:linear-gradient(90deg,transparent,#000_16%,#000_84%,transparent)] lg:mb-[clamp(46px,8.4svh,96px)]" style={still ? undefined : { opacity: line }}>
          <svg aria-hidden viewBox="0 0 100 26" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-[calc(var(--h)/2)] hidden h-[26px] w-full overflow-visible lg:block">
            <defs>
              {/* a glint of gold that travels the orbit to the current planet */}
              <motion.linearGradient id="orbit-glint" gradientUnits="userSpaceOnUse" y1="0" y2="0" x1={glintFrom} x2={glintTo}>
                <stop offset="0" stopColor="#F2BE6E" stopOpacity="0" />
                <stop offset=".5" stopColor="#F2BE6E" stopOpacity=".95" />
                <stop offset="1" stopColor="#F2BE6E" stopOpacity="0" />
              </motion.linearGradient>
            </defs>
            <path d="M0 26Q50 -26 100 26" fill="none" stroke="rgba(255,255,255,0.15)" vectorEffect="non-scaling-stroke" />
            <path d="M0 26Q50 -26 100 26" fill="none" stroke="url(#orbit-glint)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" className="transition-opacity duration-700" style={{ opacity: active ? 1 : 0 }} />
          </svg>
          <div
            ref={strip}
            role="group"
            aria-label={tr('Show brands by industry', 'اعرض العلامات حسب المجال')}
            className="relative flex w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-lg:px-[50%] lg:overflow-visible lg:px-[clamp(8px,1.6vw,40px)]"
          >
            {INDUSTRIES.map((x, k) => {
              const on = x.id === active;
              const u = centres[k] ?? (k + 0.5) / INDUSTRIES.length;
              return (
                <button
                  key={x.id}
                  type="button"
                  data-industry={x.id}
                  aria-pressed={on}
                  onClick={() => setPicked(picked === x.id ? null : x.id)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(x.id)}
                  onPointerLeave={() => setHover(null)}
                  className="group relative flex w-[168px] flex-none cursor-pointer touch-manipulation flex-col items-center rounded-2xl pb-2 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white lg:w-auto lg:flex-auto lg:translate-y-[var(--arc)] lg:px-2"
                  style={{ '--arc': `${(26 * (1 - 2 * u) ** 2).toFixed(1)}px` } as CSSProperties}
                >
                  <span data-slot className="relative block h-[var(--h)] w-full">
                    <img
                      src={`/images/planets/${x.id}.webp`}
                      alt=""
                      width={300}
                      height={300}
                      draggable={false}
                      className="absolute left-1/2 top-1/2 -ml-[calc(var(--h)*0.8)] -mt-[calc(var(--h)*0.8)] h-[calc(var(--h)*1.6)] w-[calc(var(--h)*1.6)] max-w-none transition-[transform,filter] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                      style={{ transform: `scale(${on ? 0.94 : 0.46})`, filter: on || !active ? 'none' : 'brightness(0.6)', visibility: live ? 'hidden' : 'visible' }}
                    />
                  </span>
                  <span className={`mt-2 whitespace-nowrap text-[17px] font-semibold tracking-[-0.01em] transition-colors duration-500 lg:mt-3 lg:text-[clamp(14px,1.13vw,20px)] ${on ? 'text-[#F4C988] [text-shadow:0_0_0.9em_rgba(242,190,110,0.7)]' : active ? 'text-white/60 group-hover:text-white' : 'text-white/75 group-hover:text-white'}`} style={{ fontFamily: "'Inter Tight', Inter, system-ui, sans-serif" }}>
                    {tr(...x.label)}
                  </span>
                </button>
              );
            })}
          </div>
          {!reduced && <PlanetCanvas strip={strip} active={active} onReady={setLive} />}
        </motion.div>

        <div dir="ltr" className="relative flex flex-col gap-y-[clamp(14px,4.6svh,60px)]">
          {rows.map((row, r) => (
            <ul key={r} className="flex items-center justify-center gap-x-[clamp(22px,7.4vw,44px)] px-4 md:gap-x-[clamp(40px,5.4vw,104px)] md:px-10">
              {row.map((b, c) => {
                const away = (Math.abs(c - (row.length - 1) / 2) / 2 + Math.abs(r - (rows.length - 1) / 2) / ((rows.length - 1) / 2)) / 2;
                return <Logo key={b.name} brand={b} away={away} p={p} still={still} dim={Boolean(active) && !b.in.includes(active!)} />;
              })}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
