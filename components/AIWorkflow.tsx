import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { SectionHeader } from './SectionHeader';
import { IPhone } from './IPhone';
import { SaryPhone } from './case-studies/sary/SaryPhone';
import { FreshPhone, type PhoneState } from './case-studies/fresh/FreshPhone';

/* ── Designing with AI ───────────────────────────────
   Under the case studies, built like the Shots stage: a pinned panel
   that changes stop as you scroll, a road of tools along the bottom
   and a ruler on the right. Each stop is one place AI sits in my
   work, what it does there, and what stays my call. The prompts and
   notes shown are examples, labelled as such; the phones are real
   iPhone bezels around screens from my own case studies. */

type Tool = 'Claude' | 'ChatGPT' | 'Figma' | 'Claude Code';
type T2 = [string, string];
/* fit: the design width of a window visual, scaled down to fit its box */
type Stop = { id: string; tool: Tool; kind: T2; title: T2; how: T2; mine: T2; fit?: number; Visual: (p: { on: boolean }) => ReactNode };

const TOOL: Record<Tool, { surface: string; accent: string; ink: string; mark: ReactNode }> = {
  Claude: { surface: '#2A1912', accent: '#D97757', ink: '#2A1912', mark: <span className="font-serif text-[1.05em] leading-none">C</span> },
  ChatGPT: { surface: '#0C2620', accent: '#10A37F', ink: '#0C2620', mark: <span className="font-bold leading-none">G</span> },
  Figma: { surface: '#1C1530', accent: '#A259FF', ink: '#1C1530', mark: <span className="font-bold leading-none">F</span> },
  'Claude Code': { surface: '#161514', accent: '#D97757', ink: '#161514', mark: <span className="font-mono text-[0.8em] font-bold leading-none">&gt;_</span> },
};

const EASE = [0.22, 1, 0.36, 1] as const;

function Mark({ tool, size = 32 }: { tool: Tool; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full text-white" style={{ width: size, height: size, background: TOOL[tool].accent, fontSize: size * 0.5 }} aria-hidden>
      {TOOL[tool].mark}
    </span>
  );
}

/* a desktop window, for the tools that aren't phones */
function Window({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-[18px] bg-[#FAF9F5] text-[#1F1E1D] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)] ${className}`}>
      <div className="flex items-center gap-2 border-b border-black/[0.07] px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
        <span className="ms-2 text-[12px] font-medium text-black/50">{title}</span>
      </div>
      {children}
    </div>
  );
}

/* lines that arrive one by one while the stop is on */
function Lines({ on, items, step = 0.12, delay = 0.2 }: { on: boolean; items: ReactNode[]; step?: number; delay?: number }) {
  const reduced = useReducedMotion();
  return (
    <>
      {items.map((it, i) => (
        <motion.div key={i} initial={false} animate={on || reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }} transition={{ duration: 0.5, ease: EASE, delay: on && !reduced ? delay + i * step : 0 }}>
          {it}
        </motion.div>
      ))}
    </>
  );
}

const Example = () => <p className="px-5 pb-4 text-[11px] text-black/40">Example prompt</p>;

/* 01 · Claude: the brief, pressure-tested */
function BriefVisual({ on }: { on: boolean }) {
  return (
    <Window title="Claude" className="w-full">
      <div className="grid gap-3 p-5 text-[14px] leading-snug">
        <Lines
          on={on}
          items={[
            <p key="u" className="ms-auto max-w-[80%] rounded-2xl bg-[#EDE9E0] px-4 py-2.5">Here’s the brief for a Buy Again hub for grocery stores. What am I assuming, and what should I ask store owners first?</p>,
            <p key="h" className="font-semibold">Assumptions in the brief</p>,
            <ul key="a" className="grid gap-1.5 text-black/75">
              <li>· Owners reorder roughly the same basket each week</li>
              <li>· They trust a one tap add if they can review it after</li>
              <li>· Price changes since the last order won’t put them off</li>
            </ul>,
            <p key="q" className="font-semibold">Ask first</p>,
            <ul key="b" className="grid gap-1.5 text-black/75">
              <li>· How do you decide what to restock today?</li>
              <li>· When did a reorder last go wrong, and why?</li>
            </ul>,
          ]}
        />
      </div>
      <Example />
    </Window>
  );
}

/* 02 · ChatGPT: notes into themes I then check */
const NOTES = ['“I order the same things every Sunday”', '“Prices changed and nobody told me”', '“I’m scared of ordering the wrong size”', '“Searching takes my whole break”', '“I don’t trust the total until I see it”', '“I keep a list on paper”'];
const THEMES: [string, number[]][] = [
  ['Time to reorder', [0, 3, 5]],
  ['Trust in the price', [1, 4]],
  ['Fear of mistakes', [2]],
];
function ThemesVisual({ on }: { on: boolean }) {
  const reduced = useReducedMotion();
  const [sorted, setSorted] = useState(false);
  useEffect(() => {
    if (!on || reduced) return setSorted(!!reduced || false);
    const t = setTimeout(() => setSorted(true), 1100);
    return () => clearTimeout(t);
  }, [on, reduced]);
  return (
    <Window title="ChatGPT · interview notes" className="w-full">
      <div className="grid grid-cols-3 gap-3 p-5">
        {THEMES.map(([name, ids]) => (
          <div key={name} className="rounded-2xl border border-black/[0.08] bg-white p-3">
            <p className="mb-2 text-[13px] font-semibold">{name}</p>
            <div className="grid min-h-[150px] content-start gap-2">
              {ids.map((k, j) => (
                <motion.p
                  key={k}
                  layout
                  initial={false}
                  animate={sorted ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5, ease: EASE, delay: sorted ? j * 0.12 : 0 }}
                  className="rounded-lg bg-[#FFF3C4] px-2.5 py-2 text-[11.5px] leading-snug text-black/80"
                >
                  {NOTES[k]}
                </motion.p>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between px-5 pb-4 text-[12px] text-black/50">
        <span>Example notes</span>
        <span className="rounded-full bg-black/[0.06] px-2.5 py-1 font-medium text-black/70">Every theme checked against the source</span>
      </div>
    </Window>
  );
}

/* 03 · Figma: the layout tested against awkward data */
const EDGES = ['Long Arabic store name', 'Price up since last order', 'Item out of stock', 'Empty basket'];
function EdgeVisual({ on }: { on: boolean }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="h-[92%]" style={{ aspectRatio: '1350 / 2760' }}>
        <PhoneFit>{(w) => <IPhone width={w}>{(sw) => <SaryPhone device state="review" width={sw} />}</IPhone>}</PhoneFit>
      </div>
      <div className="absolute inset-y-0 end-0 hidden flex-col justify-center gap-3 md:flex lg:end-[2%]">
        <Lines
          on={on}
          step={0.15}
          delay={0.35}
          items={EDGES.map((e) => (
            <span key={e} className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[13px] font-medium text-[#1C1530] shadow-[0_16px_30px_-16px_rgba(0,0,0,0.6)]">
              <span className="h-2 w-2 rounded-full bg-[#A259FF]" />
              {e}
            </span>
          ))}
        />
      </div>
    </div>
  );
}

/* a window drawn at its design width, scaled down to fit the box */
function Fit({ w, children }: { w: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const b = box.current;
    const i = inner.current;
    if (!b || !i) return;
    const fit = () => setK(Math.min(1, b.clientWidth / w, b.clientHeight / Math.max(1, i.offsetHeight)));
    const ro = new ResizeObserver(fit);
    ro.observe(b);
    ro.observe(i);
    fit();
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={box} className="absolute inset-0">
      <div ref={inner} className="absolute left-1/2 top-1/2" style={{ width: w, transform: `translate(-50%, -50%) scale(${k})` }}>
        {children}
      </div>
    </div>
  );
}

/* the phone at the height its box gives it */
function PhoneFit({ children }: { children: (w: number) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="h-full w-full">
      {w > 0 && children(w)}
    </div>
  );
}

/* 04 · Claude Code: a prototype that runs */
const SEQ: { s: PhoneState; ms: number }[] = [
  { s: 'placing', ms: 5000 },
  { s: 'edit-address', ms: 2400 },
  { s: 'burst', ms: 900 },
  { s: 'placed', ms: 2600 },
];
function ProtoVisual({ on }: { on: boolean }) {
  const reduced = useReducedMotion();
  const [k, setK] = useState(0);
  const [prog, setProg] = useState(0);
  useEffect(() => {
    if (!on || reduced) return;
    let raf = 0;
    let idx = 0;
    let t0 = performance.now();
    const tick = (t: number) => {
      const el = t - t0;
      if (el > SEQ[idx].ms) {
        idx = (idx + 1) % SEQ.length;
        t0 = t;
        setK(idx);
      }
      if (idx === 0) setProg(Math.min(1, el / SEQ[0].ms));
      raf = requestAnimationFrame(tick);
    };
    setK(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, reduced]);
  const st = reduced ? 'placed' : SEQ[k].s;
  return (
    <div className="relative flex h-full w-full items-center justify-center gap-[4%]">
      <div className="hidden w-[52%] max-w-[380px] md:block">
        <div className="overflow-hidden rounded-[16px] bg-[#0E0E0D] font-mono text-[12px] leading-relaxed text-white/80 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
          <div className="border-b border-white/10 px-4 py-2 text-[11px] text-white/45">claude · ~/fresh-checkout</div>
          <div className="grid gap-1 p-4">
            <Lines
              on={on}
              step={0.35}
              items={[
                <p key="1"><span className="text-[#D97757]">›</span> Build the screen after Pay as a five second window: a ring, then edit address or items, then placed.</p>,
                <p key="2" className="text-white/50">Reading FreshPhone.tsx, tokens.ts</p>,
                <p key="3"><span className="text-[#10A37F]">✓</span> Placing state with a 5s ring</p>,
                <p key="4"><span className="text-[#10A37F]">✓</span> Edit address sheet, clock paused</p>,
                <p key="5"><span className="text-[#10A37F]">✓</span> Placed, then tracking</p>,
                <p key="6" className="text-white/50">I review the diff, then run it on the phone.</p>,
              ]}
            />
          </div>
        </div>
        <p className="mt-3 text-[11px] text-white/40">Example session</p>
      </div>
      <div className="h-[92%]" style={{ aspectRatio: '1350 / 2760' }}>
        <PhoneFit>{(w) => <IPhone width={w}>{(sw) => <FreshPhone device state={st} progress={st === 'placing' ? prog : st === 'edit-address' ? 0.38 : 1} width={sw} />}</IPhone>}</PhoneFit>
      </div>
    </div>
  );
}

/* 05 · Claude Code: this site, shipped */
function ShipVisual({ on }: { on: boolean }) {
  return (
    <div className="relative w-full pb-6">
      <div className="overflow-hidden rounded-[16px] bg-[#111] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
        <div className="flex items-center gap-2 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="mx-auto rounded-md bg-white/[0.08] px-10 py-1 text-[11px] text-white/60">deeb.design</span>
        </div>
        <img src="/images/ai/deeb-home.webp" alt="" loading="lazy" decoding="async" className="block w-full" />
      </div>
      <div className="absolute bottom-0 start-5 flex flex-wrap gap-2">
        <Lines
          on={on}
          step={0.15}
          delay={0.4}
          items={['React · TypeScript', 'English and Arabic', 'Reviewed and pushed by me'].map((t) => (
            <span key={t} className="inline-block rounded-full bg-[#D97757] px-3.5 py-2 text-[12.5px] font-semibold text-[#161514]">
              {t}
            </span>
          ))}
        />
      </div>
    </div>
  );
}

const STOPS: Stop[] = [
  {
    id: 'brief',
    tool: 'Claude',
    kind: ['Thinking partner', 'شريك تفكير'],
    title: ['Pressure-testing the brief before I design', 'أختبر الموجز قبل أن أصمم'],
    how: ['I give Claude the brief and ask what it assumes and what I should ask users first.', 'أعطي Claude الموجز وأسأله: ما الذي يفترضه، وما الذي يجب أن أسأل المستخدمين عنه أولًا؟'],
    mine: ['Which questions are worth a user’s time', 'أي الأسئلة تستحق وقت المستخدم'],
    fit: 560,
    Visual: BriefVisual,
  },
  {
    id: 'themes',
    tool: 'ChatGPT',
    kind: ['Research synthesis', 'تلخيص البحث'],
    title: ['Sorting interview notes into themes', 'أرتّب ملاحظات المقابلات في محاور'],
    how: ['A first pass at themes from my notes, with the quotes behind each one.', 'مسودة أولى للمحاور من ملاحظاتي، ومع كل محور الاقتباسات التي يستند إليها.'],
    mine: ['Checking every theme against what people actually said', 'مطابقة كل محور مع ما قاله الناس فعلًا'],
    fit: 600,
    Visual: ThemesVisual,
  },
  {
    id: 'edges',
    tool: 'Figma',
    kind: ['Design', 'التصميم'],
    title: ['Designing for the awkward data, not the happy path', 'أصمم للبيانات الصعبة، لا للحالة المثالية'],
    how: ['AI writes the hard cases: long Arabic names, price changes, missing items. I design the screen around them.', 'الذكاء الاصطناعي يكتب الحالات الصعبة: أسماء عربية طويلة، تغيّر الأسعار، منتجات ناقصة. وأنا أصمم الشاشة حولها.'],
    mine: ['The layout, the hierarchy and the taste', 'التخطيط والتسلسل والذوق'],
    Visual: EdgeVisual,
  },
  {
    id: 'proto',
    tool: 'Claude Code',
    kind: ['Prototyping', 'النماذج الأولية'],
    title: ['Prototypes that run, not click-throughs', 'نماذج تعمل فعلًا، لا شاشات متصلة'],
    how: ['I build prototypes in code with Claude Code, so timing and states are real. This fresh screen runs as code.', 'أبني النماذج بالكود مع Claude Code، فيكون التوقيت والحالات حقيقية. شاشة فريش هذه تعمل بالكود.'],
    mine: ['Reviewing every change before it runs', 'مراجعة كل تغيير قبل تشغيله'],
    Visual: ProtoVisual,
  },
  {
    id: 'ship',
    tool: 'Claude Code',
    kind: ['Front-end', 'الواجهة الأمامية'],
    title: ['This portfolio, built and shipped by me', 'هذا الموقع، بنيته ونشرته بنفسي'],
    how: ['React, TypeScript and motion, in English and Arabic, built with Claude Code.', 'React وTypeScript والحركة، بالعربية والإنجليزية، مبني مع Claude Code.'],
    mine: ['Every design call, and the push to live', 'كل قرار تصميم، وقرار النشر'],
    fit: 640,
    Visual: ShipVisual,
  },
];

const ROAD_H = 56;
const roadY = (t: number) => ROAD_H / 2 + Math.sin(t * Math.PI * 3) * 11;
const roadD = (w: number) => Array.from({ length: 81 }, (_, k) => `${k ? 'L' : 'M'}${((k / 80) * w).toFixed(1)},${roadY(k / 80).toFixed(2)}`).join(' ');

function Stage() {
  const { tr } = useLang();
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const n = STOPS.length;
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] });
  const along = useTransform(scrollYProgress, (v) => (Math.min(n - 1, Math.max(0, v * n - 0.5)) + 0.5) / n);
  const left = useTransform(along, (p) => `${p * 100}%`);
  const top = useTransform(along, (p) => roadY(p));
  const rulerY = useTransform(scrollYProgress, (v) => -v * 14 * 12 * n);
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState(1);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const k = Math.min(n - 1, Math.max(0, Math.floor(v * n)));
    if (k !== at) {
      setDir(k > at ? 1 : -1);
      setAt(k);
    }
  });
  const road = useRef<HTMLElement>(null);
  const [roadW, setRoadW] = useState(1000);
  useEffect(() => {
    const el = road.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setRoadW(el.clientWidth || 1000));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const stop = STOPS[at];
  const t = TOOL[stop.tool];
  const go = (i: number) => {
    const el = wrap.current;
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY + ((i + 0.5) / n) * (el.offsetHeight - window.innerHeight);
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  };
  const push = reduce ? 0 : 1;
  const V = stop.Visual;
  return (
    <div ref={wrap} className="relative" style={{ height: `calc(${n} * 80svh + 20svh)` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col px-3 pb-3 pt-[76px] md:px-6 md:pb-5 md:pt-[84px]" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
        <motion.div
          className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] text-white md:rounded-[36px]"
          animate={{ backgroundColor: t.surface }}
          transition={{ duration: reduce ? 0 : 0.6, ease: EASE }}
        >
          <div className="grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] gap-4 p-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-1 md:gap-8 md:px-10 md:py-6 lg:px-14">
            <div className="relative flex min-w-0 flex-col justify-center">
              <div className="mb-3 flex items-center gap-3 text-[13px] tabular-nums md:mb-6" style={{ opacity: 0.7 }}>
                <span>{String(at + 1).padStart(2, '0')}</span>
                <span className="h-px w-8 bg-current opacity-50" />
                <span>{String(n).padStart(2, '0')}</span>
              </div>
              <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                <motion.div
                  key={stop.id}
                  initial={{ opacity: 0, y: 28 * dir * push }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 * dir * push }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  <div className="mb-3 flex items-center gap-2.5 md:mb-4">
                    <Mark tool={stop.tool} size={28} />
                    <span className="text-[15px] font-semibold">{stop.tool}</span>
                    <span className="text-[14px] opacity-60">{tr(stop.kind[0], stop.kind[1])}</span>
                  </div>
                  <h3 className="max-w-[16ch] text-[26px] leading-[1.08] md:text-[40px] lg:text-[46px]">{tr(stop.title[0], stop.title[1])}</h3>
                  <p className="mt-4 max-w-[34rem] text-[15px] leading-snug text-white/75 md:mt-5 md:text-[17px]">{tr(stop.how[0], stop.how[1])}</p>
                  <p className="mt-4 hidden max-w-[34rem] items-start gap-2.5 text-[14px] leading-snug md:flex md:text-[15px]">
                    <span className="mt-[7px] h-[2px] w-5 flex-none rounded-full" style={{ background: t.accent }} />
                    <span>
                      <span className="text-white/55">{tr('What stays mine: ', 'ما يبقى لي: ')}</span>
                      {tr(stop.mine[0], stop.mine[1])}
                    </span>
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="relative grid min-h-0 place-items-center" aria-hidden>
              <AnimatePresence initial={false} custom={dir}>
                <motion.div
                  key={stop.id}
                  className="absolute inset-0 grid place-items-center"
                  initial={{ x: `${30 * dir * push}%`, opacity: push ? 0 : 1 }}
                  animate={{ x: '0%', opacity: 1 }}
                  exit={{ x: `${-20 * dir * push}%`, opacity: 0 }}
                  transition={{ duration: 0.7, ease: EASE }}
                >
                  {stop.fit ? (
                    <Fit w={stop.fit}>
                      <V on />
                    </Fit>
                  ) : (
                    <V on />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="mx-5 mb-4 md:mx-14 md:mb-6">
            <div className="mb-2 flex items-center justify-between gap-4 text-[13px] md:text-[14px]">
              <span className="flex min-w-0 items-center gap-2 opacity-70">
                <ArrowDown size={14} className="shrink-0" aria-hidden />
                {at < n - 1 ? tr('AI drafts. I decide.', 'الذكاء الاصطناعي يقترح، وأنا أقرر.') : tr('Last stop. Keep scrolling', 'المحطة الأخيرة. تابع التمرير')}
              </span>
              {at < n - 1 && (
                <button type="button" onClick={() => go(at + 1)} className="flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap font-semibold">
                  <span className="font-normal opacity-60">{tr('Next', 'التالي')}</span>
                  <Mark tool={STOPS[at + 1].tool} size={26} />
                  <span className="hidden sm:inline">{STOPS[at + 1].tool}</span>
                  <ArrowRight size={14} aria-hidden className="rtl:-scale-x-100" />
                </button>
              )}
            </div>
            <nav ref={road} aria-label={tr('How I work with AI', 'كيف أعمل مع الذكاء الاصطناعي')} className="relative" style={{ height: ROAD_H + 46 }} dir="ltr">
              <svg width={roadW} height={ROAD_H} className="absolute left-0 top-0 overflow-visible" aria-hidden>
                <path d={roadD(roadW)} fill="none" stroke="currentColor" strokeOpacity={0.22} strokeWidth={2} strokeDasharray="2 7" strokeLinecap="round" />
                <motion.path d={roadD(roadW)} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" style={{ pathLength: along }} />
              </svg>
              <motion.span aria-hidden className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current" style={{ left, top }} />
              {STOPS.map((s, i) => {
                const tt = (i + 0.5) / n;
                const on = i === at;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => go(i)}
                    aria-current={on ? 'step' : undefined}
                    aria-label={`${s.tool}: ${tr(s.title[0], s.title[1])}`}
                    className="absolute flex -translate-x-1/2 flex-col items-center"
                    style={{ left: `${tt * 100}%`, top: roadY(tt) - 22 }}
                  >
                    <span className="grid place-items-center" style={{ width: 56, height: 56, margin: -6 }}>
                      <span
                        className="grid place-items-center rounded-full transition-all duration-300"
                        style={{ width: on ? 52 : 40, height: on ? 52 : 40, background: t.surface, boxShadow: on ? '0 0 0 3px #fff' : '0 0 0 2px currentColor' }}
                      >
                        <Mark tool={s.tool} size={on ? 44 : 34} />
                      </span>
                    </span>
                    <span
                      className={`items-center whitespace-nowrap text-[13px] transition-opacity duration-300 ${on ? 'flex' : 'hidden md:flex'}`}
                      style={{ marginTop: ROAD_H / 2 + 10 - roadY(tt) + (on ? 6 : 0), opacity: on ? 1 : i < at ? 0.5 : 0.7, fontWeight: on ? 650 : 500 }}
                    >
                      {tr(s.kind[0], s.kind[1])}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div
            aria-hidden
            className="pointer-events-none absolute bottom-[150px] right-3 top-6 hidden w-14 overflow-hidden md:block lg:right-5"
            style={{ maskImage: 'linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent)' }}
          >
            <motion.div className="absolute inset-x-0 top-0" style={{ y: reduce ? 0 : rulerY }}>
              {Array.from({ length: 14 * n + 40 }, (_, k) => (
                <div key={k} className="flex h-3 items-center justify-end">
                  <span className="block bg-current" style={{ height: 1, width: k % 14 === 0 ? 26 : k % 7 === 0 ? 16 : 9, opacity: k % 14 === 0 ? 0.7 : 0.3 }} />
                </div>
              ))}
            </motion.div>
            <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-end gap-2">
              <span className="text-[11px] font-semibold tabular-nums">{String(at + 1).padStart(2, '0')}</span>
              <span className="block h-[2px] w-8 rounded-full" style={{ background: t.accent }} />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export function AIWorkflow() {
  const { tr } = useLang();
  return (
    <div className="relative w-full pb-24">
      <div className="mx-auto mb-10 max-w-[1320px] px-4 md:px-8" role="separator" aria-hidden>
        <div className="mb-24 h-px w-full bg-white/10" />
      </div>
      <SectionHeader
        title={tr('Designing', 'أصمم')}
        flourish={tr('with AI.', 'مع الذكاء الاصطناعي.')}
        subtitle={tr(
          'Where Claude, ChatGPT and Claude Code sit in my work, what they speed up, and what I keep for myself.',
          'أين يدخل Claude وChatGPT وClaude Code في عملي، وما الذي يسرّعونه، وما الذي أحتفظ به لنفسي.',
        )}
        maxWidth={1120}
        marginBottom={40}
      />
      <Stage />
    </div>
  );
}
