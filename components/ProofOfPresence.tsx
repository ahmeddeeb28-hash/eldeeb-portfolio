import { motion, useTransform, type MotionValue } from 'motion/react';
import { useRef, type RefObject } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SectionHeader } from './SectionHeader';
import { useLang } from '../lib/i18n';
import { JourneySky } from './home/JourneySky';
import { focusScene, useActive, useScene, useStill, useTrack } from './home/scenes';

/* ── Talks and workshops ─────────────────────────────
   One photo and one thought at a time. The photos come from
   public/images/beyond-the-screen, unedited. Every line is
   Ahmad's own, word for word from his Medium articles, and links to the
   article it comes from. Behind them the scroll plays one long shot, from
   the ground on Earth to the moon (JourneySky). `tint` is the colour behind
   a photo where that film doesn't run: less motion asked for, or no WebGL. */

const ARTICLES = {
  critique: { title: 'Design Critique Fundamentals', href: 'https://medium.com/@ahmedmohammedeldeeb/design-critique-fundamentals-part-1-1fc08a15674' },
  questions: { title: 'Mastering the Art of Asking Targeted Questions', href: 'https://medium.com/design-bootcamp/mastering-the-art-of-asking-targeted-questions-c6e5fd2f5b87' },
  leadership: { title: 'Redefining Design Leadership', href: 'https://medium.com/@ahmedmohammedeldeeb/redefining-design-leadership-navigating-uncharted-responsibilities-114c5ce3ba0c' },
} as const;

type Moment = { src: string; alt: string; caption: [string, string]; w: number; h: number; quote: string; from: keyof typeof ARTICLES; tint: string };

const MOMENTS: Moment[] = [
  // the blue of the UX Salon banner
  { src: 'Observing.jpeg', alt: 'On stage, welcoming attendees to the session', caption: ['Talk', 'محاضرة'], w: 1280, h: 960, quote: 'Curiosity often leads to questions that promote learning and discovery.', from: 'questions', tint: '#0B2A66' },
  // the yellow shirt in the front row
  { src: 'Looking.jpeg', alt: 'Audience listening in on a panel', caption: ['Audience', 'الحضور'], w: 1600, h: 900, quote: 'Listen more, and always take notes.', from: 'critique', tint: '#523B06' },
  // the night sky and the trees
  { src: 'teamwork.jpeg', alt: 'With four others after a hands-on workshop', caption: ['Workshop', 'ورشة عمل'], w: 1200, h: 1600, quote: 'We criticize the design not you personally.', from: 'critique', tint: '#26264F' },
  // the wood of the hall
  { src: 'malmo-castle-corridor.jpeg', alt: 'Speaking on stage in a wood-panelled hall', caption: ['On stage', 'على المسرح'], w: 1200, h: 1600, quote: 'It’s about effecting change, not merely assessing designs and offering feedback.', from: 'leadership', tint: '#57290F' },
  // the red painting on the wall. Framed inside the phone app's own buttons
  { src: 'Community.jpeg', alt: 'Being filmed at a UX Salon community meetup', caption: ['Community meetup', 'لقاء مجتمع'], w: 740, h: 1100, quote: 'Conversation rather than command.', from: 'critique', tint: '#561725' },
  // the green scarf
  { src: 'Gathering.jpeg', alt: 'Talking with attendees at the edge of the stage after a session', caption: ['Gathering', 'تجمّع'], w: 1200, h: 1600, quote: 'Empower the person facing a challenge by letting them try something new.', from: 'leadership', tint: '#0C4229' },
];
const N = MOMENTS.length;
const src = (m: Moment) => `/images/beyond-the-screen/${m.src}`;

/* the photo with its gold hairline frame and caption */
function Photo({ m, className }: { m: Moment; className?: string }) {
  const { tr } = useLang();
  return (
    <figure className={`relative ${className ?? ''}`} style={{ aspectRatio: `${m.w} / ${m.h}` }}>
      <span aria-hidden className="absolute inset-0 hidden translate-x-[10px] translate-y-[10px] border border-[#DCBE8C]/40 md:block" />
      <img src={src(m)} alt={m.alt} loading="lazy" decoding="async" draggable={false} className="relative block h-full w-full object-cover" style={{ objectPosition: '50% 55%' }} />
      <figcaption className="absolute bottom-3 start-3 inline-flex items-center rounded-full border border-white/15 bg-black px-3 py-1 text-[13px] font-medium text-white/80 md:bottom-4 md:start-4">
        {tr(...m.caption)}
      </figcaption>
    </figure>
  );
}

function Words({ m }: { m: Moment }) {
  const a = ARTICLES[m.from];
  return (
    <figure className="relative isolate max-w-[34rem]">
      {/* a soft shade, so the words hold over clouds and moonlight */}
      <span aria-hidden className="pointer-events-none absolute -inset-x-16 -bottom-14 -top-16 -z-10" style={{ background: 'radial-gradient(closest-side, rgba(0,0,0,0.72), rgba(0,0,0,0.55) 55%, transparent)' }} />
      <blockquote className="font-semibold tracking-[-0.035em] text-white" style={{ fontFamily: "'Inter Tight', Inter, system-ui, sans-serif", fontSize: 'clamp(1.6rem, 3.5vw, 3.5rem)', lineHeight: 1.08, textWrap: 'balance' }}>
        “{m.quote}”
      </blockquote>
      <figcaption className="mt-3 md:mt-7">
        <a
          href={a.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex min-h-[44px] items-center gap-1.5 rounded-md text-[15px] text-white/90 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white"
        >
          {a.title}
          <ArrowUpRight aria-hidden className="h-4 w-4 flex-none transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </figcaption>
    </figure>
  );
}

function Scene({ m, i, p, at, track }: { m: Moment; i: number; p: MotionValue<number>; at: number; track: RefObject<HTMLElement | null> }) {
  const { come, go, opacity } = useScene(p, i, N);
  const y = useTransform([come, go], ([c, g]: number[]) => `${(1 - c) * 55 - g * 6}%`);
  const scale = useTransform([come, go], ([c, g]: number[]) => 1.06 - 0.06 * c - 0.07 * g);
  const rotate = useTransform(come, [0, 1], [i % 2 ? 4 : -4, 0]);
  const wordsY = useTransform([come, go], ([c, g]: number[]) => (1 - c) * 90 - g * 50);
  return (
    <motion.div
      className="absolute inset-0 mx-auto grid max-w-[1440px] grid-rows-[minmax(0,1fr)_auto] gap-5 px-6 pb-12 pt-[88px] md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:grid-rows-1 md:items-center md:gap-[5vw] md:px-14 md:pb-14"
      style={{ opacity, pointerEvents: at === i ? 'auto' : 'none' }}
      onFocus={focusScene(track, i, N, at)}
    >
      <div className="grid h-full min-h-0 place-items-center [container-type:size]">
        <motion.div style={{ y, scale, rotate, width: `min(100cqw, calc(100cqh * ${m.w / m.h}))` }}>
          <Photo m={m} />
        </motion.div>
      </div>
      <motion.div className="min-h-[176px] md:min-h-0" style={{ y: wordsY }}>
        <Words m={m} />
      </motion.div>
    </motion.div>
  );
}

export function ProofOfPresence() {
  const { tr } = useLang();
  const still = useStill();
  const track = useRef<HTMLDivElement>(null);
  const p = useTrack(track);
  const at = useActive(p, N);
  const stops = MOMENTS.flatMap((_, i) => (i ? [(i - 0.12) / N, (i + 0.16) / N] : [0]));
  const tint = useTransform(p, stops, MOMENTS.flatMap((m, i) => (i ? [MOMENTS[i - 1].tint, m.tint] : [m.tint])));

  const header = (
    <SectionHeader
      title={tr('Talks and', 'محاضرات')}
      flourish={<span className="text-white/70">{tr('workshops.', 'وورش عمل.')}</span>}
      subtitle={<span className="text-white/80">{tr('Photos from talks, workshops and meetups I’ve been part of, with lines from my articles.', 'صور من محاضرات وورش عمل ولقاءات شاركت فيها، مع سطور من مقالاتي.')}</span>}
      marginBottom={still ? 72 : 0}
    />
  );

  if (still)
    return (
      <section id="proof-of-presence-section-lock" className="relative bg-black py-24">
        {header}
        <div className="mx-auto grid max-w-5xl gap-16 px-6">
          {MOMENTS.map((m) => (
            <div key={m.src} className="grid items-center gap-8 rounded-[28px] p-6 md:grid-cols-2 md:p-10" style={{ background: m.tint }}>
              <Photo m={m} className="mx-auto w-full max-w-[420px]" />
              <Words m={m} />
            </div>
          ))}
        </div>
      </section>
    );

  return (
    <motion.section id="proof-of-presence-section-lock" className="relative pt-[112px]" style={{ backgroundColor: tint }}>
      <div aria-hidden className="absolute inset-0">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <JourneySky progress={p} stops={N} />
        </div>
      </div>
      <div className="relative">{header}</div>
      <div ref={track} className="relative h-[520svh]">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          {MOMENTS.map((m, i) => (
            <Scene key={m.src} m={m} i={i} p={p} at={at} track={track} />
          ))}
          {/* where you are in the set */}
          <div aria-hidden className="absolute inset-x-6 bottom-5 mx-auto flex max-w-[1328px] gap-1.5 md:inset-x-14">
            {MOMENTS.map((m, i) => (
              <span key={m.src} className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${i <= at ? 'bg-white/80' : 'bg-white/25'}`} />
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
