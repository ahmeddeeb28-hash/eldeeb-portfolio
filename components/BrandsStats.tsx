import { useRef } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { useLang } from "../lib/i18n";
import { SectionHeader } from "./SectionHeader";
import { clamp01, useArrive, useStill, useTrack } from "./home/scenes";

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
  { name: 'Majara',                   src: '/images/brands/image 6.png', ratio: 1.38 },
  { name: 'Sary',                     src: '/images/brands/image 8.png', ratio: 2.68 },
  { name: 'Elcoach',                  src: '/images/brands/image 13.png', ratio: 3.06 },
  { name: 'Aqarmap',                  src: '/images/brands/English Logo.png', ratio: 5.2 },
  { name: 'Auto Store',               src: '/images/brands/Layer 2.png', ratio: 3.1 },
  { name: 'Hakbah',                   src: '/images/brands/g8.png', ratio: 2.76 },
  { name: 'Zyda',                     src: '/images/brands/Group 1000005970.png', ratio: 3.49 },
  { name: 'Harvard Business Review',  src: '/images/brands/Group 1000005971.png', ratio: 1.01 },
  { name: 'Mrsool',                   src: '/images/brands/Group 1000005972.png', ratio: 1 },
  { name: 'Saudi Central Bank',       src: '/images/brands/Group 1000005973.png', ratio: 3.01 },
  { name: 'Nafas',                    src: '/images/brands/Component 6 \u2013 1.png', ratio: 4.51 },
];

/* ── The wall ────────────────────────────────────────
   All twelve logos stay on screen in one grid. The rows close in from both
   sides as the section arrives, then a light passes from logo to logo as
   you scroll: each steps forward in turn and stays lit. Every logo is drawn
   in white so they read as one set. */
const WHITE = 'brightness(0) invert(1)';

function BrandCell({ brand, i, p, arrive, still }: { brand: (typeof brandLogos)[number]; i: number; p: MotionValue<number>; arrive: MotionValue<number>; still: boolean }) {
  // where this logo's turn comes, leaving a rest at the end with all lit
  const turn = useTransform(p, (v) => clamp01((v / 0.82) * (brandLogos.length + 1) - i));
  const opacity = useTransform(turn, [0, 0.6, 1], [0.5, 1, 0.9]);
  const scale = useTransform(turn, [0, 0.5, 1], [0.84, 1.14, 1]);
  const line = useTransform(turn, [0, 0.6], [0, 1]);
  const x = useTransform(arrive, (a) => `${(1 - a) * (Math.floor(i / 4) % 2 ? 22 : -22)}vw`);
  return (
    <motion.li className="relative grid h-[clamp(84px,14svh,170px)] place-items-center" style={{ x: still ? 0 : x }}>
      <motion.img
        src={brand.src}
        alt={brand.name}
        draggable={false}
        className="max-w-[86%] object-contain [--s:50px] md:[--s:clamp(70px,6.4vw,96px)]"
        style={{ width: `calc(var(--s) * ${Math.sqrt(brand.ratio).toFixed(2)})`, filter: WHITE, opacity: still ? 0.9 : opacity, scale: still ? 1 : scale }}
      />
      <span aria-hidden className="absolute inset-x-3 bottom-0 h-px bg-white/[0.09] md:inset-x-6">
        <motion.span className="block h-full origin-left bg-white/40" style={{ scaleX: still ? 0 : line }} />
      </span>
    </motion.li>
  );
}

export function BrandsStats() {
  const { tr } = useLang();
  const still = useStill();
  const track = useRef<HTMLElement>(null);
  const p = useTrack(track);
  const arrive = useArrive(track);
  return (
    <section ref={track} id="brands" className={`relative bg-black ${still ? 'py-24' : 'h-[230svh]'}`}>
      <div className={still ? '' : 'sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-[64px]'}>
        <SectionHeader
          title={tr("Brands I’ve", "علامات تجارية")}
          flourish={tr("designed for.", "صمّمت لها.")}
          marginBottom={'clamp(20px, 5svh, 56px)'}
          style={{ width: '100%' }}
        />
        <ul className="mx-auto grid w-full max-w-[1280px] grid-cols-3 px-3 md:grid-cols-4 md:px-10" dir="ltr">
          {brandLogos.map((brand, i) => (
            <BrandCell key={brand.name} brand={brand} i={i} p={p} arrive={arrive} still={still} />
          ))}
        </ul>
      </div>
    </section>
  );
}
