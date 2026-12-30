import { motion } from "motion/react";
import { useLang } from "../lib/i18n";
import { SectionHeader } from "./SectionHeader";

/* ──────────────────────────────────────────────────────────────
 * BRAND LOGOS
 * Local PNG/SVG assets in public/images/brands/. To swap a logo,
 * drop a new file in that folder and update the `src` below.
 * See public/images/brands/README.md for format & sizing specs.
 * ──────────────────────────────────────────────────────────── */
const brandLogos: { name: string; src: string }[] = [
  { name: 'Zain',                     src: '/images/brands/image 1.png' },
  { name: 'Majara',                   src: '/images/brands/image 6.png' },
  { name: 'Sary',                     src: '/images/brands/image 8.png' },
  { name: 'Elcoach',                  src: '/images/brands/image 13.png' },
  { name: 'Aqarmap',                  src: '/images/brands/English Logo.png' },
  { name: 'Auto Store',               src: '/images/brands/Layer 2.png' },
  { name: 'Hakbah',                   src: '/images/brands/g8.png' },
  { name: 'Zyda',                     src: '/images/brands/Group 1000005970.png' },
  { name: 'Harvard Business Review',  src: '/images/brands/Group 1000005971.png' },
  { name: 'Mrsool',                   src: '/images/brands/Group 1000005972.png' },
  { name: 'Saudi Central Bank',       src: '/images/brands/Group 1000005973.png' },
  { name: 'Nafas',                    src: '/images/brands/Component 6 \u2013 1.png' },
];

export function BrandsStats() {
  const { tr } = useLang();
  return (
    <section
      id="brands"
      className="relative px-6"
      style={{
        background: "#000000",
        paddingTop: "120px",
        paddingBottom: "120px",
      }}
    >
      <div className="relative mx-auto max-w-7xl">
        <SectionHeader
          title={tr("Brands I’ve", "علامات تجارية")}
          flourish={tr("designed for.", "صمّمت لها.")}
          marginBottom={24}
        />

        {/* Brands & Social Proof Subsection */}
        <div
          className="w-full flex flex-col items-center"
          style={{
            paddingTop: "20px",
            paddingBottom: "40px",
          }}
        >
          {/*
            Full-bleed flowing logo strip. Breaks out of `max-w-7xl + px-6`
            to span full viewport width, then masks edges so logos appear to
            flow into the black background on left and right.
          */}
          <div
            className="group/strip"
            style={{
              width: '100vw',
              marginLeft: 'calc(50% - 50vw)',
              marginRight: 'calc(50% - 50vw)',
              overflow: 'hidden',
              paddingTop: '20px',
              paddingBottom: '20px',
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, transparent 18%, black 32%, black 68%, transparent 82%, transparent 100%)',
              maskImage:
                'linear-gradient(to right, transparent 0%, transparent 18%, black 32%, black 68%, transparent 82%, transparent 100%)',
            }}
          >
            <motion.div
              animate={{ x: ['0%', '-50%'] }}
              transition={{
                duration: 60,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '96px',
                width: 'max-content',
              }}
              className="group-hover/strip:[animation-play-state:paused]"
            >
              {[...brandLogos, ...brandLogos].map((brand, i) => (
                <div
                  key={`${brand.name}-${i}`}
                  className="group/logo flex-shrink-0 flex items-center justify-center"
                  style={{ height: '72px', width: '176px' }}
                  aria-hidden={i >= brandLogos.length ? true : undefined}
                >
                  <img
                    src={brand.src}
                    alt={i >= brandLogos.length ? '' : brand.name}
                    loading="lazy"
                    draggable={false}
                    style={{
                      maxHeight: '46px',
                      maxWidth: '152px',
                      width: 'auto',
                      height: 'auto',
                      objectFit: 'contain',
                      opacity: 0.55,
                      filter: 'grayscale(1) brightness(1.9) contrast(0.85)',
                      transition: 'opacity 400ms ease, filter 400ms ease, transform 400ms ease',
                    }}
                    className="group-hover/logo:!opacity-100 group-hover/logo:![filter:none] group-hover/logo:scale-105"
                  />
                </div>
              ))}
            </motion.div>
          </div>
        </div>

      </div>
    </section>
  );
}