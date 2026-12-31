import { motion, useTransform, type MotionValue } from 'motion/react';
import { Fragment, useRef } from 'react';
import { useLang } from '../../lib/i18n';
import { Grain } from './Grain';
import { clamp01, useStill, useTrack } from './scenes';

/* ── What the header goes on to say ──────────────────
   Three messages in the middle of a dark screen, words only. They arrive
   dim, then light up one word at a time: colour sweeps through the letters
   and the letters themselves glow. Most settle to white; the words that
   matter keep their colour. The industries use the same colours as the
   brands wall below. The lines come from the header and My Story. */

type Message = { title: [string, string]; quiet: [string, string]; keep: Record<string, string> };

const GOLD = '#F2BE6E';

const MESSAGES: Message[] = [
  { title: ['I lead design teams.', 'أقود فرق التصميم.'], quiet: ['I still design the hard parts myself.', 'وما زلت أصمم الأجزاء الصعبة بنفسي.'], keep: { hard: GOLD, parts: GOLD } },
  { title: ['E-commerce, fintech, SaaS,', 'التجارة الإلكترونية والتقنية المالية ومنصات الأعمال'], quiet: ['AI and games.', 'والذكاء الاصطناعي والألعاب.'], keep: { 'E-commerce,': '#F5A524', 'fintech,': '#34D399', 'SaaS,': '#9A94FF', AI: '#60A5FA', 'games.': '#F472B6' } },
  { title: ['With teams across', 'مع فرق في'], quiet: ['Europe and the Gulf.', 'أوروبا والخليج.'], keep: { Europe: GOLD, 'Gulf.': GOLD } },
];
const N = MESSAGES.length;

const TYPE = { fontSize: 'clamp(2.75rem, 7.4vw, 8rem)', lineHeight: 1.04, textWrap: 'balance' as const };
const ease = (v: number) => 1 - Math.pow(1 - clamp01(v), 4);
const GREY = '#979088';

/* Word n of `of`. The glow is a blurred copy of the word itself, so only its
   opacity moves while scrolling. */
function Word({ t, n, of, first, last, tint, children }: { t: MotionValue<number>; n: number; of: number; first: boolean; last: boolean; tint?: string; children: string }) {
  const c = tint ?? GOLD;
  const here = useTransform(t, (v) => (first ? 1 : ease((v - (n / of) * 0.1) / 0.16)));
  const gone = useTransform(t, (v) => (last ? 0 : Math.pow(clamp01((v - 0.88 - (n / of) * 0.04) / 0.08), 2)));
  const opacity = useTransform([here, gone], ([h, g]: number[]) => h * (1 - g));
  const y = useTransform([here, gone], ([h, g]: number[]) => `${(1 - h) * 0.45 - g * 0.35}em`);
  // how far the light has gone through this word
  const from = first ? 0.06 : 0.2;
  const k = useTransform(t, (v) => clamp01((((v - from) / 0.56) * of - n) / 1.5));
  const backgroundImage = useTransform(k, (v) => {
    const at = -30 + v * 190;
    const lit = tint ? `color-mix(in srgb, ${c} 88%, #fff)` : '#fff';
    return `linear-gradient(100deg, ${lit} ${(at - 34).toFixed(1)}%, color-mix(in srgb, ${c} 78%, #fff) ${at.toFixed(1)}%, ${GREY} ${(at + 26).toFixed(1)}%)`;
  });
  const glow = useTransform(k, (v) => {
    const flare = Math.sin(Math.PI * clamp01(v * 1.05));
    return Math.max(flare, tint ? 0.62 * clamp01(v * 1.6) : 0.12 * clamp01(v * 1.6));
  });
  return (
    <motion.span className="relative inline-block will-change-[opacity,transform]" style={{ opacity, y }}>
      <motion.span aria-hidden className="pointer-events-none absolute inset-0 select-none whitespace-nowrap blur-[0.2em] will-change-[opacity]" style={{ color: c, opacity: glow }}>
        {children}
      </motion.span>
      {/* the padding keeps descenders and tight letters inside the painted box */}
      <motion.span className="relative -mx-[0.06em] -my-[0.14em] inline-block bg-clip-text px-[0.06em] py-[0.14em] text-transparent" style={{ backgroundImage }}>
        {children}
      </motion.span>
    </motion.span>
  );
}

function Scene({ m, i, p }: { m: Message; i: number; p: MotionValue<number> }) {
  const { tr } = useLang();
  const t = useTransform(p, (v) => v * N - i);
  // out of its turn it isn't painted at all
  const visibility = useTransform(t, (v) => ((v > 0 || i === 0) && (v < 1 || i === N - 1) ? 'visible' : 'hidden'));
  const lines = [tr(...m.title).split(' '), tr(...m.quiet).split(' ')];
  const of = lines[0].length + lines[1].length;
  return (
    <motion.div className="absolute inset-0 grid place-items-center px-5" style={{ visibility }}>
      <h2 className="w-full text-center" style={TYPE}>
        {lines.map((words, l) => (
          <span key={l} className="block" style={{ textWrap: 'balance' }}>
            {words.map((w, x) => (
              <Fragment key={x}>
                <Word t={t} n={l * lines[0].length + x} of={of} first={i === 0} last={i === N - 1} tint={m.keep[w]}>
                  {w}
                </Word>{' '}
              </Fragment>
            ))}
          </span>
        ))}
      </h2>
    </motion.div>
  );
}

export function HeroMessages() {
  const { tr } = useLang();
  const still = useStill();
  const track = useRef<HTMLElement>(null);
  const p = useTrack(track);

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
        <div aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(60% 48% at 18% 108%, rgba(196,98,48,0.34), transparent 72%), radial-gradient(56% 48% at 88% -8%, rgba(74,118,206,0.34), transparent 72%)' }} />
        <Grain />
        {MESSAGES.map((m, i) => (
          <Scene key={m.title[0]} m={m} i={i} p={p} />
        ))}
      </div>
    </section>
  );
}
