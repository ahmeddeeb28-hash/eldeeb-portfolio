import { motion, useTransform, type MotionValue } from 'motion/react';
import { useRef } from 'react';
import { useLang } from '../../lib/i18n';
import { useActive, useScene, useStill, useTrack } from './scenes';

/* ── What the header goes on to say ──────────────────
   Three wide, centred messages after the first screen, each with its own
   colour and its own pictures: how I lead, what I've designed, where. The
   lines come from the header and My Story. Photos are shown as they are. */

type Message = { title: [string, string]; quiet: [string, string]; tint: string; ratio: string; shots: { src: string; alt: string }[] };

const MESSAGES: Message[] = [
  {
    title: ['I lead design teams.', 'أقود فرق التصميم.'],
    quiet: ['I still design the hard parts myself.', 'وما زلت أصمم الأجزاء الصعبة بنفسي.'],
    tint: '#0A1B52',
    ratio: '3 / 2',
    shots: [
      { src: '/images/case-studies/leadership/critique.webp', alt: 'Turning critique into a decision' },
      { src: '/images/case-studies/leadership/priority.webp', alt: 'Making a priority actionable' },
      { src: '/images/case-studies/leadership/coaching.webp', alt: 'Coaching through the work' },
    ],
  },
  {
    title: ['E-commerce, fintech, SaaS,', 'التجارة الإلكترونية والتقنية المالية ومنصات الأعمال'],
    quiet: ['AI and games.', 'والذكاء الاصطناعي والألعاب.'],
    tint: '#0B3324',
    ratio: '16 / 9',
    shots: [
      { src: '/images/case-studies/fresh/film-poster.webp', alt: 'fresh: the seconds after an order is placed' },
      { src: '/images/case-studies/sary/film-poster.webp', alt: 'Sary: the usual basket, ready on opening the app' },
      { src: '/images/case-studies/sampo/film-poster.webp', alt: 'Sampo AI: pricing strategies' },
    ],
  },
  {
    title: ['With teams across', 'مع فرق في'],
    quiet: ['Europe and the Gulf.', 'أوروبا والخليج.'],
    tint: '#4A2412',
    ratio: '3 / 4',
    shots: [
      { src: '/images/home/street.webp', alt: 'Ahmad on an old street in Aarhus' },
      { src: '/images/home/canal.webp', alt: 'Ahmad by a canal in Copenhagen' },
      { src: '/images/home/sunset.webp', alt: 'Ahmad on the rocks at sunset' },
    ],
  },
];

const TITLE = { fontSize: 'clamp(2.2rem, 6.2vw, 6.4rem)', lineHeight: 1.02, textWrap: 'balance' as const };

function Shot({ m, k, come, go }: { m: Message; k: number; come: MotionValue<number>; go: MotionValue<number> }) {
  // the middle one leads, the two beside it follow a little later
  const y = useTransform([come, go], ([c, g]: number[]) => `${(1 - Math.min(1, c * (k === 1 ? 1.25 : 1))) * (k === 1 ? 45 : 80) - g * 12}%`);
  const rotate = useTransform(come, [0, 1], [k === 0 ? -6 : k === 2 ? 6 : 0, 0]);
  const tall = m.ratio === '3 / 4';
  return (
    <motion.img
      src={m.shots[k].src}
      alt={m.shots[k].alt}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`shrink-0 select-none rounded-[16px] object-cover md:rounded-[24px] ${tall ? 'h-[min(48svh,112vw)] md:h-[54svh]' : 'w-[78vw] md:w-[min(46vw,84svh)]'}`}
      style={{ y, rotate, aspectRatio: m.ratio }}
    />
  );
}

function Scene({ m, i, p, on }: { m: Message; i: number; p: MotionValue<number>; on: boolean }) {
  const { tr } = useLang();
  const { come, go, opacity } = useScene(p, i, MESSAGES.length);
  const one = useTransform([come, go], ([c, g]: number[]) => `${(1 - c) * 60 - g * 40}%`);
  const two = useTransform([come, go], ([c, g]: number[]) => `${(1 - c) * 110 - g * 40}%`);
  return (
    <motion.div className="absolute inset-0 flex flex-col items-center justify-between gap-6 pt-[104px] md:pt-[112px]" style={{ opacity, pointerEvents: on ? 'auto' : 'none' }}>
      <h2 className="px-5 text-center text-white" style={TITLE}>
        <motion.span className="block" style={{ y: one }}>{tr(...m.title)}</motion.span>
        <motion.span className="block text-white/70" style={{ y: two }}>{tr(...m.quiet)}</motion.span>
      </h2>
      <div className="flex w-full min-h-0 flex-1 items-center justify-center gap-3 pb-8 md:gap-6 md:pb-10" dir="ltr">
        {m.shots.map((s, k) => (
          <Shot key={s.src} m={m} k={k} come={come} go={go} />
        ))}
      </div>
    </motion.div>
  );
}

export function HeroMessages() {
  const { tr } = useLang();
  const still = useStill();
  const track = useRef<HTMLElement>(null);
  const p = useTrack(track);
  const at = useActive(p, MESSAGES.length);
  // the colour turns with the message, and is back to the page's black at the end
  const tint = useTransform(p, [0.24, 0.4, 0.58, 0.74, 0.93, 1], [MESSAGES[0].tint, MESSAGES[1].tint, MESSAGES[1].tint, MESSAGES[2].tint, MESSAGES[2].tint, '#1C0E07']);

  if (still)
    return (
      <section className="bg-black px-6 py-24">
        <div className="mx-auto grid max-w-5xl gap-20">
          {MESSAGES.map((m) => (
            <div key={m.tint} className="rounded-[28px] px-5 py-12 text-center" style={{ background: m.tint }}>
              <h2 className="text-white" style={{ fontSize: 'clamp(2rem, 4.6vw, 4rem)', lineHeight: 1.05 }}>
                {tr(...m.title)} <span className="text-white/70">{tr(...m.quiet)}</span>
              </h2>
              <div className="mt-10 grid grid-cols-3 gap-3">
                {m.shots.map((s) => (
                  <img key={s.src} src={s.src} alt={s.alt} loading="lazy" className="w-full rounded-xl object-cover" style={{ aspectRatio: m.ratio }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    );

  return (
    <motion.section ref={track} data-track-area="hero-messages" className="relative h-[330svh]" style={{ backgroundColor: tint }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {MESSAGES.map((m, i) => (
          <Scene key={m.tint} m={m} i={i} p={p} on={at === i} />
        ))}
      </div>
    </motion.section>
  );
}
