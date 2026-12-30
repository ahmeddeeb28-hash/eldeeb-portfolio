import { motion, useTransform, type MotionValue } from 'motion/react';
import { useRef } from 'react';
import { useLang } from '../../lib/i18n';
import { Grain } from './Grain';
import { clamp01, useStill, useTrack } from './scenes';

/* ── What the header goes on to say ──────────────────
   Three messages in the middle of a dark screen, words only. Each line
   rises out of nothing, then a warm light crosses the second one and turns
   it from grey to white, the way the headline above fills. The lines come
   from the header and My Story. */

type Message = { title: [string, string]; quiet: [string, string] };

const MESSAGES: Message[] = [
  { title: ['I lead design teams.', 'أقود فرق التصميم.'], quiet: ['I still design the hard parts myself.', 'وما زلت أصمم الأجزاء الصعبة بنفسي.'] },
  { title: ['E-commerce, fintech, SaaS,', 'التجارة الإلكترونية والتقنية المالية ومنصات الأعمال'], quiet: ['AI and games.', 'والذكاء الاصطناعي والألعاب.'] },
  { title: ['With teams across', 'مع فرق في'], quiet: ['Europe and the Gulf.', 'أوروبا والخليج.'] },
];
const N = MESSAGES.length;

const TYPE = { fontSize: 'clamp(2.75rem, 7.4vw, 8rem)', lineHeight: 1.04, textWrap: 'balance' as const };
const ease = (v: number) => 1 - Math.pow(1 - clamp01(v), 4);
const GREY = '#979088';

/* a line that rises out of its own edge, and leaves the same way */
function Line({ t, late, first, last, light, children }: { t: MotionValue<number>; late: number; first: boolean; last: boolean; light?: boolean; children: string }) {
  const y = useTransform(t, (v) => {
    const come = first ? 1 : ease((v - late) / 0.24);
    const go = last ? 0 : Math.pow(clamp01((v - 0.86 - late * 0.5) / 0.14), 2);
    return `${(1 - come) * 112 - go * 112}%`;
  });
  // the light's edge, from before the first letter to past the last
  const lit = useTransform(t, (v) => {
    const at = -14 + clamp01((v - (first ? 0.12 : 0.26)) / 0.42) * 128;
    return `linear-gradient(100deg, #fff ${at - 12}%, #DCBE8C ${at}%, ${GREY} ${at + 12}%)`;
  });
  return (
    <span className="block overflow-hidden pb-[0.16em] -mb-[0.16em] px-[0.06em]">
      <motion.span className={`block pb-[0.16em] -mb-[0.16em] ${light ? 'bg-clip-text text-transparent' : 'text-white'}`} style={light ? { y, backgroundImage: lit } : { y }}>
        {children}
      </motion.span>
    </span>
  );
}

function Scene({ m, i, p }: { m: Message; i: number; p: MotionValue<number> }) {
  const { tr } = useLang();
  const t = useTransform(p, (v) => v * N - i);
  // out of its turn it isn't painted at all
  const visibility = useTransform(t, (v) => ((v > 0 || i === 0) && (v < 1 || i === N - 1) ? 'visible' : 'hidden'));
  const scale = useTransform(t, [0, 1], [0.97, 1.03]);
  return (
    <motion.div className="absolute inset-0 grid place-items-center px-5" style={{ visibility }}>
      <motion.h2 className="w-full text-center" style={{ ...TYPE, scale }}>
        <Line t={t} late={0} first={i === 0} last={i === N - 1}>{tr(...m.title)}</Line>
        <Line t={t} late={0.06} first={i === 0} last={i === N - 1} light>{tr(...m.quiet)}</Line>
      </motion.h2>
    </motion.div>
  );
}

export function HeroMessages() {
  const { tr } = useLang();
  const still = useStill();
  const track = useRef<HTMLElement>(null);
  const p = useTrack(track);
  // the header's light, crossing the screen once with each message
  const lightX = useTransform(p, (v) => `${-34 + clamp01(((Math.min(v * N, N - 0.001) % 1) - 0.1) / 0.75) * 68}vw`);
  const light = useTransform(p, (v) => Math.sin(Math.PI * clamp01(((Math.min(v * N, N - 0.001) % 1) + 0.12) / 1.12)) * 0.65 + 0.35);

  if (still)
    return (
      <section className="grid gap-16 bg-black px-6 py-24 text-center">
        {MESSAGES.map((m) => (
          <h2 key={m.title[0]} className="text-white" style={{ fontSize: 'clamp(2rem, 5vw, 4.5rem)', lineHeight: 1.08 }}>
            {tr(...m.title)} <span className="text-white/60">{tr(...m.quiet)}</span>
          </h2>
        ))}
      </section>
    );

  return (
    <section ref={track} data-track-area="hero-messages" className="relative h-[340svh] bg-black">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(60% 48% at 18% 108%, rgba(196,98,48,0.46), transparent 72%), radial-gradient(56% 48% at 88% -8%, rgba(74,118,206,0.44), transparent 72%)' }} />
        <motion.div aria-hidden className="absolute inset-0 grid place-items-center" style={{ x: lightX, opacity: light }}>
          <div className="h-[80vmin] w-[96vmin] flex-none" style={{ background: 'radial-gradient(closest-side, rgba(226,176,104,0.44), rgba(206,140,76,0.18) 50%, transparent)' }} />
        </motion.div>
        <Grain />
        {MESSAGES.map((m, i) => (
          <Scene key={m.title[0]} m={m} i={i} p={p} />
        ))}
      </div>
    </section>
  );
}
