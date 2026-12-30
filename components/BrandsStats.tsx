import { useEffect, useRef, useState, type RefObject } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { useLang } from "../lib/i18n";
import { SectionHeader } from "./SectionHeader";
import { clamp01, useStill, useTrack } from "./home/scenes";

/* ──────────────────────────────────────────────────────────────
 * BRAND LOGOS
 * Local PNG/SVG assets in public/images/brands/. To swap a logo,
 * drop a new file in that folder and update the `src` below.
 * `ratio` is width over height: it gives every logo the same area on
 * the wall, so a square one looks no smaller than a wide one.
 * See public/images/brands/README.md for format & sizing specs.
 * ──────────────────────────────────────────────────────────── */
const brandLogos: { name: string; src: string; ratio: number }[] = [
  { name: 'Zain',                     src: '/images/brands/image 1.png', ratio: 3.69 },
  { name: 'Mrsool',                   src: '/images/brands/Group 1000005972.png', ratio: 1 },
  { name: 'Hakbah',                   src: '/images/brands/g8.png', ratio: 2.76 },
  { name: 'Aqarmap',                  src: '/images/brands/English Logo.png', ratio: 5.2 },
  { name: 'Saudi Central Bank',       src: '/images/brands/Group 1000005973.png', ratio: 3.01 },
  { name: 'Zyda',                     src: '/images/brands/Group 1000005970.png', ratio: 3.49 },
  { name: 'Sary',                     src: '/images/brands/image 8.png', ratio: 2.68 },
  { name: 'Majara',                   src: '/images/brands/image 6.png', ratio: 1.38 },
  { name: 'Ministry of Education, Kingdom of Bahrain', src: '/images/brands/bahrain-education.png', ratio: 6.14 },
  { name: 'Auto Store',               src: '/images/brands/Layer 2.png', ratio: 3.1 },
  { name: 'Elcoach',                  src: '/images/brands/image 13.png', ratio: 3.06 },
  { name: 'Harvard Business Review',  src: '/images/brands/Group 1000005971.png', ratio: 1.01 },
  { name: 'Shafra', src: '/images/brands/shafra.png', ratio: 3.34 },
  { name: 'Nafas',                    src: '/images/brands/Component 6 \u2013 1.png', ratio: 4.51 },
];

/* ── The pull-back ───────────────────────────────────
   The title opens alone, large, in the middle of the screen. Scrolling
   pulls the camera back: the title rises to its place while the logos come
   in from around the camera, each from its own depth, and settle into one
   wall. A light then crosses the wall and leaves every logo bright. All of
   them stay in view, drawn in white so they read as one set. */
const WHITE = 'brightness(0) invert(1)';
const ROWS = { wide: [5, 4, 5], narrow: [3, 3, 2, 1, 2, 3] };
const DEPTH = [2.1, 2.9, 1.8, 2.5, 1.9, 2.6, 3.2, 2, 2.8, 1.8, 2.3, 2.7, 2.1];

const settle = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);

function Logo({ brand, i, p, still, stage }: { brand: (typeof brandLogos)[number]; i: number; p: MotionValue<number>; still: boolean; stage: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLLIElement>(null);
  const [at, setAt] = useState({ x: 0, y: 0, across: 0 });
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
      setAt({ x: x - st.clientWidth / 2, y: y - (li.closest('div')?.offsetTop ?? 0), across: x / st.clientWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(st);
    return () => ro.disconnect();
  }, [stage, still]);

  // a very long logo gets a wider place, so its small lettering can be read
  const wideMark = brand.ratio > 6;
  const near = DEPTH[i % DEPTH.length];
  const back = useTransform(p, (v) => settle((v - 0.13 - (i % 5) * 0.02) / 0.5));
  const scale = useTransform(back, (b) => 1 / (1 / near + (1 - 1 / near) * b));
  const x = useTransform(scale, (s) => at.x * (s - 1));
  const y = useTransform(scale, (s) => at.y * (s - 1));
  const opacity = useTransform([back, p], ([b, v]: number[]) => clamp01(b * 2.4 - 0.25) * (0.6 + 0.4 * clamp01((v - 0.6 - at.across * 0.16) / 0.08)));
  return (
    <motion.li ref={ref} className={`grid h-[clamp(56px,10.4svh,164px)] place-items-center md:h-[clamp(76px,15svh,164px)] ${wideMark ? 'w-[72%] max-w-[400px] md:w-[30%]' : 'w-[30%] max-w-[230px] md:w-[18%]'}`} style={still ? undefined : { x, y, scale, opacity }}>
      <img
        src={brand.src}
        alt={brand.name}
        draggable={false}
        className="max-w-[88%] object-contain [--s:50px] md:[--s:clamp(66px,7vw,112px)]"
        style={{ width: `calc(var(--s) * ${(wideMark ? 3.6 : Math.sqrt(brand.ratio)).toFixed(2)})`, filter: WHITE }}
      />
    </motion.li>
  );
}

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
  const rise = useTransform(p, (v) => settle(v / 0.24));
  const titleY = useTransform(rise, (r) => {
    const t = title.current;
    const s = stage.current;
    return t && s ? (s.clientHeight / 2 - (t.offsetTop + t.offsetHeight / 2)) * (1 - r) : 0;
  });
  const titleScale = useTransform(rise, [0, 1], [wide ? 1.7 : 1.15, 1]);
  let from = 0;
  const rows = (wide ? ROWS.wide : ROWS.narrow).map((n) => brandLogos.slice(from, (from += n)));

  return (
    <section ref={track} id="brands" className={`relative bg-black ${still ? 'py-24' : 'h-[270svh]'}`}>
      <div ref={stage} className={still ? '' : 'sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-[64px]'}>
        <motion.div ref={title} style={still ? undefined : { y: titleY, scale: titleScale }}>
          <SectionHeader title={tr('Brands I’ve', 'علامات تجارية')} flourish={tr('designed for.', 'صمّمت لها.')} marginBottom={'clamp(16px, 5svh, 56px)'} style={{ width: '100%' }} />
        </motion.div>
        <div dir="ltr">
          {rows.map((row, r) => (
            <ul key={r} className="mx-auto flex w-full max-w-[1320px] justify-center px-3 md:gap-x-[1.5%] md:px-10">
              {row.map((b) => (
                <Logo key={b.name} brand={b} i={brandLogos.indexOf(b)} p={p} still={still} stage={stage} />
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
