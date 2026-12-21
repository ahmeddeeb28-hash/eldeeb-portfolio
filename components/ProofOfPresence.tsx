import { motion, useInView } from 'motion/react';
import { useRef, useState } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { SectionHeader } from './SectionHeader';
import { useLang } from '../lib/i18n';

/* ──────────────────────────────────────────────────────────────
 * BEYOND THE SCREEN — Public talks, workshops & community activities.
 *
 * IMAGES live in:  public/images/beyond-the-screen/
 * See that folder's README.md for slot specs.
 * Swap the paths below to point at your own photos.
 * ──────────────────────────────────────────────────────────── */
/* Each image maps to the slot whose CAPTION matches its actual vibe.
 * Aspect ratios in the JSX below match each file's NATURAL ratio so
 * the full image is always visible — no crops.
 *
 * File                          Natural   →  Slot
 * ─────────────────────────────  ────────    ───────────────────────
 * PoadCasting.jpeg               9:16       Hero · Podcast / On Air
 * Observing.jpeg                 4:3        Speaking · Talk
 * teamwork.jpeg                  3:4        Workshop
 * malmo-castle-corridor.jpeg     3:4        Between the Talks
 * Looking.jpeg                   16:9       Audience · Listening
 * Community.jpeg                 ~9:20      Community · Meetup
 */
const IMAGES = {
  heroTalk: '/images/beyond-the-screen/PoadCasting.jpeg',
  talk: '/images/beyond-the-screen/Observing.jpeg',
  workshop: '/images/beyond-the-screen/teamwork.jpeg',
  between: '/images/beyond-the-screen/malmo-castle-corridor.jpeg',
  audience: '/images/beyond-the-screen/Looking.jpeg',
  meetup: '/images/beyond-the-screen/Community.jpeg',
  gathering: '/images/beyond-the-screen/Gathering.jpeg',
} as const;

/* ── Editorial photo tile ──────────────────────────────────── */
const CAPTION_AR: Record<string, string> = {
  Talk: 'محاضرة',
  Workshop: 'ورشة عمل',
  'Between talks': 'بين المحاضرات',
  Audience: 'الحضور',
  'Community meetup': 'لقاء مجتمع',
  Gathering: 'تجمّع',
};

function PhotoTile({
  src,
  alt,
  caption,
  aspect,
  maxWidth,
  objectPosition = 'center',
  index,
  priority = false,
}: {
  src: string;
  alt: string;
  caption: string;
  /** Container aspect ratio (e.g. "4/3", "9/16"). Set to match each image's
   *  NATURAL aspect so `object-cover` fills the frame with zero crop AND
   *  zero letterbox — the two failure modes we want to avoid. */
  aspect: string;
  /** Optional cap on tile width in px. Prevents extreme-portrait images
   *  (9:16, 9:20) from becoming unreasonably tall in wide columns. The
   *  tile centers horizontally within its grid column when capped. */
  maxWidth?: number;
  /** Where object-cover crops from when aspects don't perfectly match. */
  objectPosition?: string;
  index: number;
  /** Above-the-fold hero tile — decode eagerly and paint with fetch priority
   *  so it never renders soft/scaled on first paint. */
  priority?: boolean;
}) {
  const { isAr } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [hovered, setHovered] = useState(false);

  return (
    <motion.figure
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{
        duration: 0.9,
        delay: 0.06 * index,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        margin: '0 auto',
        position: 'relative',
        width: '100%',
        maxWidth,
        aspectRatio: aspect,
        cursor: 'default',
      }}
    >
      {/* Offset gold matte frame — a thin hairline sitting behind + right */}
      <div
        aria-hidden
        className="hidden md:block"
        style={{
          position: 'absolute',
          inset: 0,
          transform: hovered ? 'translate(14px, 14px)' : 'translate(10px, 10px)',
          borderWidth: 1,
          borderStyle: 'solid',
          borderColor: hovered
            ? 'rgba(220,190,140,0.4)'
            : 'rgba(220,190,140,0.22)',
          transition: 'transform 700ms cubic-bezier(0.22,1,0.36,1), border-color 700ms',
        }}
      />

      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          background: '#111',
        }}
      >
        <ImageWithFallback
          src={src}
          alt={alt}
          className="w-full h-full object-cover absolute inset-0"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          style={{
            objectPosition,
            transform: hovered ? 'scale(1.045)' : 'scale(1)',
            // Native brightness at rest; a barely-perceptible warm lift on hover.
            filter: hovered ? 'brightness(1.04) saturate(1.05)' : 'brightness(1)',
            transition: 'transform 900ms cubic-bezier(0.22,1,0.36,1), filter 700ms',
            imageRendering: 'auto',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transformStyle: 'preserve-3d',
          }}
        />

        {/* Soft caption scrim — narrow and light so it doesn't dim the frame */}
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.05) 30%, transparent 55%)',
          }}
        />

        {/* Bottom hover caption reveal */}
        <div
          className="absolute bottom-4 left-4 right-4 z-10"
          style={{
            transform: hovered ? 'translateY(0)' : 'translateY(4px)',
            opacity: hovered ? 1 : 0.68,
            transition: 'transform 500ms cubic-bezier(0.22,1,0.36,1), opacity 500ms',
          }}
        >
          <span
            dir={isAr ? 'rtl' : undefined}
            className="inline-flex items-center rounded-full border border-white/15 bg-black px-3 py-1 text-[13px] font-medium text-white/75"
          >
            {isAr ? CAPTION_AR[caption] ?? caption : caption}
          </span>
        </div>
      </div>
    </motion.figure>
  );
}

export function ProofOfPresence(_props: { onOpenPodcastPage?: () => void } = {}) {
  const { tr } = useLang();
  return (
    <section
      id="proof-of-presence-section-lock"
      className="proof-of-presence-locked bg-black relative"
      style={{ paddingTop: 72, paddingBottom: 112 }}
    >
      <SectionHeader
        title={tr('Talks and', 'محاضرات')}
        flourish={tr('workshops.', 'وورش عمل.')}
        subtitle={tr('Photos from talks, workshops and meetups I’ve been part of.', 'صور من محاضرات وورش عمل ولقاءات شاركت فيها.')}
        marginBottom={72}
      />

      <div
        className="container mx-auto max-w-[1560px] relative"
        style={{ paddingLeft: 40, paddingRight: 40 }}
      >
        <div dir="ltr">
        {/* Row A: the talk (4:3) and the workshop (3:4). Each tile keeps
            its image's natural aspect, so nothing is cropped. */}
        <div
          className="grid gap-y-6 lg:gap-10 items-end"
          style={{
            gridTemplateColumns: 'repeat(12, minmax(0, 1fr))',
            marginBottom: 72,
          }}
        >
          <div className="col-span-12 lg:col-span-8">
            <PhotoTile
              src={IMAGES.talk}
              alt="On stage, welcoming attendees to the session"
              caption="Talk"
              aspect="4 / 3"
              index={0}
            />
          </div>
          <div className="col-span-12 lg:col-span-4">
            <PhotoTile
              src={IMAGES.workshop}
              alt="Hands-on workshop"
              caption="Workshop"
              aspect="3 / 4"
              index={1}
            />
          </div>
        </div>

        {/* Row B: between talks (3:4) and the audience (16:9) */}
        <div
          className="grid gap-y-6 lg:gap-10 items-end"
          style={{
            gridTemplateColumns: 'repeat(12, minmax(0, 1fr))',
            marginBottom: 72,
          }}
        >
          <div className="col-span-12 lg:col-span-4">
            <PhotoTile
              src={IMAGES.between}
              alt="Malmö castle corridor between talks"
              caption="Between talks"
              aspect="3 / 4"
              index={2}
            />
          </div>
          <div className="col-span-12 lg:col-span-8">
            <PhotoTile
              src={IMAGES.audience}
              alt="Audience listening in on a panel"
              caption="Audience"
              aspect="16 / 9"
              index={3}
            />
          </div>
        </div>

        {/* Row C: two compact 4:5 plates side by side, centred */}
        <div
          className="grid gap-y-6 lg:gap-10 items-center"
          style={{
            gridTemplateColumns: 'repeat(12, minmax(0, 1fr))',
          }}
        >
          <div className="col-span-12 lg:col-span-3 lg:col-start-4">
            <PhotoTile
              src={IMAGES.meetup}
              alt="At a Salon community meetup"
              caption="Community meetup"
              aspect="4 / 5"
              maxWidth={260}
              objectPosition="center 22%"
              index={4}
            />
          </div>
          <div className="col-span-12 lg:col-span-3">
            <PhotoTile
              src={IMAGES.gathering}
              alt="Group gathering after a session"
              caption="Gathering"
              aspect="4 / 5"
              maxWidth={260}
              objectPosition="center center"
              index={5}
            />
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
