import { useEffect, useRef, useState, type RefObject } from "react";
import { motion, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { useLang } from "../lib/i18n";
import { SectionHeader } from "./SectionHeader";
import { clamp01, useStill, useTrack } from "./home/scenes";

/* ──────────────────────────────────────────────────────────────
 * BRAND LOGOS
 * Vector files in public/images/brands/, white on clear, so they stay
 * sharp at any size. `ratio` is width over height: it gives every logo the
 * same area on the wall, so a square one looks no smaller than a wide one.
 * `in` is what the brand does, for the bubbles under the wall.
 * ──────────────────────────────────────────────────────────── */
type Industry = 'commerce' | 'saas' | 'fintech' | 'property' | 'health' | 'media' | 'telecom' | 'cars';
type Brand = { name: string; src: string; ratio: number; in: Industry[] };
const BRANDS: Brand[] = [
  { name: 'Zain', src: '/images/brands/zain.svg', ratio: 2.53, in: ['telecom'] },
  { name: 'Mrsool', src: '/images/brands/mrsool.svg', ratio: 1.27, in: ['commerce'] },
  { name: 'Hakbah', src: '/images/brands/hakbah.svg', ratio: 2.75, in: ['fintech'] },
  { name: 'Aqarmap', src: '/images/brands/aqarmap.svg', ratio: 5.2, in: ['property'] },
  { name: 'Saudi Central Bank', src: '/images/brands/saudi-central-bank.svg', ratio: 3.03, in: ['fintech'] },
  { name: 'Zyda', src: '/images/brands/zyda.svg', ratio: 3.48, in: ['commerce', 'saas'] },
  { name: 'Sary', src: '/images/brands/sary.svg', ratio: 2.68, in: ['commerce'] },
  { name: 'Majara', src: '/images/brands/majara.svg', ratio: 1.39, in: ['media'] },
  { name: 'Ministry of Education, Kingdom of Bahrain', src: '/images/brands/bahrain-education.svg', ratio: 6.35, in: ['media'] },
  { name: 'Auto Store', src: '/images/brands/auto-store.svg', ratio: 3.11, in: ['cars'] },
  { name: 'Elcoach', src: '/images/brands/elcoach.svg', ratio: 3.44, in: ['health'] },
  { name: 'Harvard Business Review', src: '/images/brands/harvard-business-review.svg', ratio: 1.39, in: ['media'] },
  { name: 'Shafra', src: '/images/brands/shafra.svg', ratio: 3.31, in: ['health'] },
  { name: 'Nafas', src: '/images/brands/nafas.svg', ratio: 4.51, in: ['health'] },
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

/* ── The pull-back, then the bubbles ─────────────────
   The title opens alone, large, in the middle of the screen. Scrolling
   pulls the camera back: the title rises to its place while the logos come
   in from around the camera, each from its own depth, and settle into one
   wall. Then each industry lights in turn: its bubble fills and a bubble of
   the same colour rises behind each of its logos. The wall ends with every
   logo bright. Pointing at a bubble, or pressing it, picks that industry. */
const WIDE = [5, 4, 5];
const NARROW = [3, 3, 3, 2, 3];
/* on phones the long ministry logo shares a row with one other */
const NARROW_ORDER = ['Zain', 'Mrsool', 'Hakbah', 'Aqarmap', 'Saudi Central Bank', 'Zyda', 'Sary', 'Majara', 'Elcoach', 'Ministry of Education, Kingdom of Bahrain', 'Auto Store', 'Harvard Business Review', 'Shafra', 'Nafas'];
const DEPTH = [2.1, 2.9, 1.8, 2.5, 1.9, 2.6, 3.2, 2, 2.8, 1.8, 2.3, 2.7, 2.1];
const FIRST = 0.6; // the wall has settled
const LAST = 0.95; // every industry has had its turn

const settle = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);

function Logo({ brand, i, p, still, stage, tint, dim }: { brand: Brand; i: number; p: MotionValue<number>; still: boolean; stage: RefObject<HTMLElement | null>; tint?: string; dim: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const [at, setAt] = useState({ x: 0, y: 0 });
  // where this logo rests: across from the middle of the screen, and down from
  // just under the title, so a large logo never runs over it
  useEffect(() => {
    const li = ref.current;
    const st = stage.current;
    if (!li || !st || still) return;
    const measure = () => {
      let x = li.offsetWidth / 2;
      let y = li.offsetHeight / 2;
      for (let e: HTMLElement | null = li; e && e !== st; e = e.offsetParent as HTMLElement | null) {
        x += e.offsetLeft;
        y += e.offsetTop;
      }
      setAt({ x: x - st.clientWidth / 2, y: y - (li.closest('div')?.offsetTop ?? 0) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(st);
    return () => ro.disconnect();
  }, [stage, still]);

  // a very long logo gets a wider place, so its small lettering can be read
  const wideMark = brand.ratio > 6;
  const near = DEPTH[i % DEPTH.length];
  const back = useTransform(p, (v) => settle((v - 0.11 - (i % 5) * 0.015) / 0.42));
  const scale = useTransform(back, (b) => 1 / (1 / near + (1 - 1 / near) * b));
  const x = useTransform(scale, (s) => at.x * (s - 1));
  const y = useTransform(scale, (s) => at.y * (s - 1));
  const opacity = useTransform(back, (b) => clamp01(b * 1.7 - 0.2));
  // the colour stays while the bubble shrinks away
  const last = useRef(tint);
  if (tint) last.current = tint;
  const c = last.current;
  return (
    <motion.li ref={ref} className={`relative grid h-[clamp(52px,9svh,164px)] place-items-center md:h-[clamp(72px,14svh,156px)] ${wideMark ? 'w-[62%] max-w-[400px] md:w-[30%]' : 'w-[30%] max-w-[230px] md:w-[18%]'}`} style={still ? undefined : { x, y, scale, opacity }}>
      {/* its bubble: a big one behind the logo and two small ones beside it */}
      <span aria-hidden className={`pointer-events-none absolute inset-0 grid place-items-center transition-[opacity,transform] motion-reduce:transition-none ${tint ? 'scale-100 opacity-100 duration-700 ease-[cubic-bezier(0.34,1.45,0.5,1)]' : 'scale-[0.55] opacity-0 duration-300'}`}>
        {c && (
          <span className={`relative block h-[132%] ${wideMark ? 'w-[104%]' : 'aspect-square'} rounded-full`} style={bubble(c)}>
            <span className="absolute -right-[5%] top-[2%] block h-[20%] max-h-6 aspect-square rounded-full" style={bubble(c)} />
            <span className="absolute -left-[2%] bottom-[8%] block h-[12%] max-h-4 aspect-square rounded-full" style={bubble(c)} />
          </span>
        )}
      </span>
      <img
        src={brand.src}
        alt={brand.name}
        draggable={false}
        className={`relative max-w-[88%] object-contain transition-opacity duration-500 [--s:50px] md:[--s:clamp(66px,6.8vw,108px)] ${dim ? 'opacity-35' : 'opacity-100'}`}
        style={{ width: `calc(var(--s) * ${(wideMark ? 3.6 : Math.sqrt(brand.ratio)).toFixed(2)})` }}
      />
    </motion.li>
  );
}

/* light from the upper left, a bright rim, almost clear in the middle */
const bubble = (c: string) => ({
  background: `radial-gradient(circle at 32% 24%, rgba(255,255,255,0.38), transparent 20%), radial-gradient(circle at 50% 50%, color-mix(in srgb, ${c} 16%, transparent) 40%, color-mix(in srgb, ${c} 52%, transparent) 100%)`,
  boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${c} 60%, transparent), 0 0 44px -6px color-mix(in srgb, ${c} 55%, transparent)`,
});

function useWide() {
  const q = '(min-width: 768px)';
  const [wide, setWide] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setWide(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return wide;
}

export function BrandsStats() {
  const { tr } = useLang();
  const still = useStill();
  const wide = useWide();
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const p = useTrack(track);
  // the title starts in the middle of the screen, then rises to its place
  const rise = useTransform(p, (v) => settle(v / 0.2));
  const titleY = useTransform(rise, (r) => {
    const t = title.current;
    const s = stage.current;
    return t && s ? (s.clientHeight / 2 - (t.offsetTop + t.offsetHeight / 2)) * (1 - r) : 0;
  });
  const titleScale = useTransform(rise, [0, 1], [wide ? 1.7 : 1.15, 1]);
  const chips = useTransform(p, [0.42, 0.56], [0, 1]);
  const chipsY = useTransform(chips, [0, 1], [24, 0]);

  // the scroll lights one industry after another; a pointer or a press takes over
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
  const tint = INDUSTRIES.find((x) => x.id === active)?.tint;

  const brands = wide ? BRANDS : NARROW_ORDER.map((n) => BRANDS.find((b) => b.name === n)!);
  let from = 0;
  const rows = (wide ? WIDE : NARROW).map((n) => brands.slice(from, (from += n)));

  return (
    <section ref={track} id="brands" className={`relative bg-black ${still ? 'py-24' : 'h-[360svh]'}`}>
      <div ref={stage} className={still ? '' : 'sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-[64px]'}>
        <motion.div ref={title} style={still ? undefined : { y: titleY, scale: titleScale }}>
          <SectionHeader title={tr('Brands I’ve', 'علامات تجارية')} flourish={tr('designed for.', 'صمّمت لها.')} marginBottom={'clamp(12px, 3.6svh, 44px)'} style={{ width: '100%' }} />
        </motion.div>
        <div dir="ltr">
          {rows.map((row, r) => (
            <ul key={r} className="mx-auto flex w-full max-w-[1320px] justify-center px-3 md:gap-x-[1.5%] md:px-10">
              {row.map((b) => (
                <Logo key={b.name} brand={b} i={brands.indexOf(b)} p={p} still={still} stage={stage} tint={active && b.in.includes(active) ? tint : undefined} dim={Boolean(active) && !b.in.includes(active!)} />
              ))}
            </ul>
          ))}
        </div>
        <motion.div
          role="group"
          aria-label={tr('Show brands by industry', 'اعرض العلامات حسب المجال')}
          className="mx-auto mt-[clamp(14px,3.4svh,40px)] flex max-w-[1320px] flex-wrap justify-center gap-x-1.5 gap-y-1.5 px-3 md:gap-x-2.5 md:gap-y-3"
          style={still ? undefined : { opacity: chips, y: chipsY }}
        >
          {INDUSTRIES.map((x, k) => {
            const on = x.id === active;
            return (
              <button
                key={x.id}
                type="button"
                aria-pressed={on}
                onClick={() => setPicked(picked === x.id ? null : x.id)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(x.id)}
                onPointerLeave={() => setHover(null)}
                className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[13px] md:gap-2 font-medium text-white outline-none transition-[background-color,border-color,transform,box-shadow] duration-500 focus-visible:ring-2 focus-visible:ring-white md:min-h-[44px] md:px-4 md:text-[15px] motion-safe:animate-[bubble-bob_6s_ease-in-out_infinite]"
                style={{
                  animationDelay: `${-k * 0.9}s`,
                  borderColor: `color-mix(in srgb, ${x.tint} ${on ? 85 : 28}%, transparent)`,
                  backgroundColor: `color-mix(in srgb, ${x.tint} ${on ? 30 : 8}%, transparent)`,
                  boxShadow: on ? `0 0 36px -6px ${x.tint}` : 'none',
                }}
              >
                <span aria-hidden className="h-2.5 w-2.5 rounded-full md:h-3 md:w-3" style={bubble(x.tint)} />
                {tr(...x.label)}
              </button>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
