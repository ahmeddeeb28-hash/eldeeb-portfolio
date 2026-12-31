import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { useContext, useEffect, useRef } from 'react';
import { CaseScrollRoot } from '../_shared/CaseShell';
import { PIN_TOP, useMedia } from '../_shared/ScrollStory';
import { IMPACT, LEARNED } from './story';

/* ── Learnings ───────────────────────────────────────
   The last thing the scroll does: the light reads the lesson word by word,
   then each finding from the report runs across to what the team got for it.
   Everything is a function of how far the section has been scrolled, so it
   plays backwards too. Reduced motion and short screens get it all lit. */

const GOLD = '#F2BE6E';
const WORDS = LEARNED.split(' ');
const READ = 0.46; // the share of the scroll spent reading the sentence
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);

function paint(root: HTMLElement, p: number) {
  const at = (p / READ) * (WORDS.length + 2);
  root.querySelectorAll<HTMLElement>('[data-w]').forEach((el, i) => {
    const d = at - i; // how long ago the light reached this word
    const on = clamp(d);
    const hot = on * (1 - clamp((d - 1) / 3));
    el.style.color = `color-mix(in srgb, ${GOLD} ${Math.round(hot * 100)}%, rgba(255,255,255,${(0.3 + 0.7 * on).toFixed(2)}))`;
    el.style.textShadow = hot > 0.05 ? `0 0 34px rgba(242,190,110,${(hot * 0.55).toFixed(2)})` : 'none';
  });
  root.querySelectorAll<HTMLElement>('[data-row]').forEach((el, i) => {
    const a = READ + 0.04 + i * 0.15;
    el.style.setProperty('--in', ease((p - a) / 0.07).toFixed(3));
    el.style.setProperty('--run', ease((p - a - 0.04) / 0.08).toFixed(3));
    el.style.setProperty('--fix', ease((p - a - 0.09) / 0.06).toFixed(3));
  });
}

function Stage({ bind, at }: { bind?: (fn: (p: number) => void) => void; at?: number }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = root.current;
    if (!r) return;
    bind?.((p) => paint(r, p));
    paint(r, at ?? 0);
  }, [bind, at]);
  return (
    <div ref={root} className="flex h-full flex-col justify-center gap-8 lg:gap-12">
      <h2 className="text-[32px] font-semibold leading-none tracking-[-0.04em] text-white lg:text-[clamp(40px,7svh,68px)]">Learnings</h2>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-16">
        <p className="text-balance text-[24px] font-semibold leading-[1.22] tracking-[-0.025em] sm:text-[30px] lg:text-[clamp(30px,3vw,44px)]">
          {WORDS.map((w, i) => (
            <span key={i} data-w style={{ color: 'rgba(255,255,255,.3)' }}>
              {w}{' '}
            </span>
          ))}
        </p>
        <ul className="grid gap-0">
          {IMPACT.map((x) => (
            <li key={x.fix} data-row className="grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-2 border-t border-white/10 py-4 last:border-b sm:grid-cols-[minmax(0,1fr)_56px_minmax(0,1fr)] sm:items-center lg:py-6" style={{ opacity: 'var(--in, 0)', transform: 'translateY(calc((1 - var(--in, 0)) * 18px))' }}>
              <span className="text-[15px] leading-snug text-white/70 lg:text-[17px]">
                <b className="mr-2 text-[26px] font-semibold tracking-[-0.03em] tabular-nums text-white lg:text-[34px]">{x.n}</b>
                {x.saw}
              </span>
              <span aria-hidden className="hidden h-px origin-left sm:block" style={{ background: GOLD, transform: 'scaleX(var(--run, 0))' }} />
              <span className="text-[17px] font-semibold leading-snug lg:text-[21px]" style={{ color: `color-mix(in srgb, ${GOLD} calc(var(--fix, 0) * 100%), rgba(255,255,255,.3))` }}>
                {x.fix}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ReportLearnings() {
  const reduce = useReducedMotion();
  const short = useMedia('(max-height: 640px)');
  if (reduce || short)
    return (
      <section className="pt-24">
        <Stage at={1} />
      </section>
    );
  return <Scrubbed />;
}

function Scrubbed() {
  const scroller = useContext(CaseScrollRoot);
  const wrap = useRef<HTMLDivElement>(null);
  const draw = useRef<(p: number) => void>(() => {});
  const { scrollYProgress } = useScroll({ target: wrap, container: scroller ?? undefined, offset: [`start ${PIN_TOP + 200}px`, 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => draw.current(v));
  return (
    <section ref={wrap} className="relative" style={{ height: '260svh' }}>
      <div className="sticky" style={{ top: PIN_TOP, height: `calc(100svh - ${PIN_TOP + 20}px)` }}>
        <Stage bind={(fn) => void (draw.current = fn)} />
      </div>
    </section>
  );
}
