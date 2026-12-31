import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useTransform, type MotionValue } from 'motion/react';
import { useLang } from '../lib/i18n';
import { SectionHeader } from './SectionHeader';
import { Grain } from './home/Grain';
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
const INDUSTRIES: { id: Industry; label: [string, string]; tint: string }[] = [
  { id: 'commerce', label: ['E-commerce', 'تجارة إلكترونية'], tint: '#F5A524' },
  { id: 'saas', label: ['SaaS', 'منصات أعمال'], tint: '#8B85FF' },
  { id: 'fintech', label: ['Fintech', 'تقنية مالية'], tint: '#34D399' },
  { id: 'property', label: ['Real estate', 'عقارات'], tint: '#2DD4DF' },
  { id: 'cars', label: ['Automotive', 'سيارات'], tint: '#F87171' },
  { id: 'telecom', label: ['Telecom', 'اتصالات'], tint: '#C084FC' },
  { id: 'health', label: ['Health & fitness', 'صحة ولياقة'], tint: '#F472B6' },
  { id: 'media', label: ['Media & education', 'إعلام وتعليم'], tint: '#60A5FA' },
];

/* ── One calm wall ───────────────────────────────────
   Small logos of one visual weight, natural gaps, nothing drawn on them.
   Scrolling brings them into focus from the middle outwards. Then the line
   above names each industry in turn: its logos stay white, the others
   step back, and the light behind takes the industry's colour. It ends with
   every logo bright. Pointing at a name, or pressing it, picks it. */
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
        className={`block h-auto max-w-none transition-opacity duration-700 [--s:clamp(36px,10.4vw,52px)] md:[--s:clamp(50px,4.5vw,86px)] ${dim ? 'opacity-[0.32]' : 'opacity-100'}`}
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
        {/* the header's dusk light, low behind the wall, tinted by the industry */}
        <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={still ? undefined : { opacity: light }}>
          <div className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: active ? 0.35 : 1, background: 'radial-gradient(60% 46% at 24% 108%, rgba(196,98,48,0.46), transparent 74%), radial-gradient(56% 46% at 80% 110%, rgba(74,118,206,0.42), transparent 74%)' }} />
          {INDUSTRIES.map((x) => (
            <div key={x.id} className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: active === x.id ? 1 : 0, background: `radial-gradient(74% 52% at 50% 112%, color-mix(in srgb, ${x.tint} 40%, transparent), transparent 76%)` }} />
          ))}
          <Grain />
        </motion.div>

        <SectionHeader title={tr('Brands I’ve', 'علامات تجارية')} flourish={<span className="text-white/60">{tr('designed for.', 'صمّمت لها.')}</span>} marginBottom={'clamp(12px, 3.4svh, 36px)'} style={{ width: '100%', position: 'relative' }} />

        {/* the industries, large and above the wall, so the eye meets the name
            before the logos answer it. On smaller screens it is one strip that
            keeps the current name in the middle. */}
        <motion.div
          ref={strip}
          role="group"
          aria-label={tr('Show brands by industry', 'اعرض العلامات حسب المجال')}
          className="relative mb-[clamp(26px,7svh,80px)] flex w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-lg:px-[50%] max-lg:[mask-image:linear-gradient(90deg,transparent,#000_16%,#000_84%,transparent)] lg:justify-center lg:gap-x-[clamp(0px,0.5vw,12px)]"
          style={still ? undefined : { opacity: line }}
        >
          {INDUSTRIES.map((x) => {
            const on = x.id === active;
            return (
              <button
                key={x.id}
                type="button"
                data-industry={x.id}
                aria-pressed={on}
                onClick={() => setPicked(picked === x.id ? null : x.id)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(x.id)}
                onPointerLeave={() => setHover(null)}
                className="relative min-h-[56px] lg:[--f:1.72vw] flex-none whitespace-nowrap rounded-lg px-3 pb-2 font-semibold tracking-[-0.025em] outline-none transition-[color,text-shadow] duration-500 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                style={{
                  fontFamily: "'Inter Tight', Inter, system-ui, sans-serif",
                  fontSize: 'clamp(18px, var(--f, 22px), 32px)',
                  color: on ? `color-mix(in srgb, ${x.tint} 82%, #fff)` : 'rgba(255,255,255,0.58)',
                  textShadow: on ? `0 0 1.1em color-mix(in srgb, ${x.tint} 75%, transparent)` : 'none',
                }}
              >
                {tr(...x.label)}
                <span aria-hidden className="absolute inset-x-3 bottom-1 h-[3px] origin-left rounded-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none rtl:origin-right" style={{ backgroundColor: x.tint, transform: `scaleX(${on ? 1 : 0})` }} />
              </button>
            );
          })}
        </motion.div>

        <div dir="ltr" className="relative flex flex-col gap-y-[clamp(18px,5.6svh,64px)]">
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
