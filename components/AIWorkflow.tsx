import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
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
/* bg and ink: the panel's own colour; ink clears 4.5:1 on bg */
type Stop = { id: string; tool: Tool; kind: T2; title: T2; how: T2; mine: T2; bg: string; ink: string; fit?: number; Visual: (p: { on: boolean }) => ReactNode };

const TOOL: Record<Tool, { surface: string; accent: string; ink: string; mark: ReactNode }> = {
  Claude: { surface: '#2A1912', accent: '#D97757', ink: '#2A1912', mark: <span className="font-serif text-[1.05em] leading-none">C</span> },
  ChatGPT: { surface: '#0C2620', accent: '#10A37F', ink: '#0C2620', mark: <span className="font-bold leading-none">G</span> },
  Figma: { surface: '#1C1530', accent: '#A259FF', ink: '#1C1530', mark: <span className="font-bold leading-none">F</span> },
  'Claude Code': { surface: '#161514', accent: '#D97757', ink: '#161514', mark: <span className="font-mono text-[0.8em] font-bold leading-none">&gt;_</span> },
};

const EASE = [0.22, 1, 0.36, 1] as const;

function Mark({ tool, size = 32, ring }: { tool: Tool; size?: number; ring?: string }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full text-white" style={{ width: size, height: size, background: TOOL[tool].accent, fontSize: size * 0.5, boxShadow: ring ? `0 0 0 2px ${ring}` : undefined }} aria-hidden>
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

/* a panel you've already passed keeps its content when it peeks back in */
const Seen = createContext(false);

/* lines that arrive one by one the first time the stop is on */
function Lines({ on, items, step = 0.12, delay = 0.2 }: { on: boolean; items: ReactNode[]; step?: number; delay?: number }) {
  const rm = useReducedMotion();
  const seen = useContext(Seen);
  const reduced = rm || seen;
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
  const seen = useContext(Seen);
  const [sorted, setSorted] = useState(false);
  useEffect(() => {
    if (seen) return setSorted(true);
    if (!on || reduced) return setSorted(!!reduced || false);
    const t = setTimeout(() => setSorted(true), 1100);
    return () => clearTimeout(t);
  }, [on, reduced, seen]);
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
        <p className="mt-3 text-[11px] opacity-60">Example session</p>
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
    bg: '#E8835F',
    ink: '#1E0F08',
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
    bg: '#19B98C',
    ink: '#022218',
    Visual: ThemesVisual,
  },
  {
    id: 'edges',
    tool: 'Figma',
    kind: ['Design', 'التصميم'],
    title: ['Designing for the awkward data, not the happy path', 'أصمم للبيانات الصعبة، لا للحالة المثالية'],
    how: ['AI writes the hard cases: long Arabic names, price changes, missing items. I design the screen around them.', 'الذكاء الاصطناعي يكتب الحالات الصعبة: أسماء عربية طويلة، تغيّر الأسعار، منتجات ناقصة. وأنا أصمم الشاشة حولها.'],
    mine: ['The layout, the hierarchy and the taste', 'التخطيط والتسلسل والذوق'],
    bg: '#7B3FE4',
    ink: '#FFFFFF',
    Visual: EdgeVisual,
  },
  {
    id: 'proto',
    tool: 'Claude Code',
    kind: ['Prototyping', 'النماذج الأولية'],
    title: ['Prototypes that run, not click-throughs', 'نماذج تعمل فعلًا، لا شاشات متصلة'],
    how: ['I build prototypes in code with Claude Code, so timing and states are real. This fresh screen runs as code.', 'أبني النماذج بالكود مع Claude Code، فيكون التوقيت والحالات حقيقية. شاشة فريش هذه تعمل بالكود.'],
    mine: ['Reviewing every change before it runs', 'مراجعة كل تغيير قبل تشغيله'],
    bg: '#F5B83D',
    ink: '#1F1503',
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
    bg: '#2563EB',
    ink: '#FFFFFF',
    Visual: ShipVisual,
  },
];

const ROAD_H = 56;
const roadY = (t: number) => ROAD_H / 2 + Math.sin(t * Math.PI * 3) * 11;
const roadD = (w: number) => Array.from({ length: 81 }, (_, k) => `${k ? 'L' : 'M'}${((k / 80) * w).toFixed(1)},${roadY(k / 80).toFixed(2)}`).join(' ');

/* one stop as a panel on the track: the one in the middle is full size,
   its neighbours sit back a little and wait */
function Panel({ stop, i, n, pos, on }: { stop: Stop; i: number; n: number; pos: MotionValue<number>; on: boolean }) {
  const { tr, isAr } = useLang();
  const reduce = useReducedMotion();
  const near = useTransform(pos, (p) => Math.min(1, Math.abs(p - i)));
  const scale = useTransform(near, [0, 1], [1, 0.9]);
  const opacity = useTransform(near, [0, 1], [1, 0.55]);
  const V = stop.Visual;
  /* seen once it has been on and then left */
  const [seen, setSeen] = useState(false);
  const was = useRef(false);
  useEffect(() => {
    if (on) was.current = true;
    else if (was.current) setSeen(true);
  }, [on]);
  const sub = stop.ink === '#FFFFFF' ? 'rgba(255,255,255,0.9)' : `${stop.ink}C0`;
  return (
    <motion.article
      dir={isAr ? 'rtl' : 'ltr'}
      aria-label={`${i + 1} of ${n}: ${tr(stop.title[0], stop.title[1])}`}
      className="relative grid h-full w-[86vw] flex-none grid-rows-[auto_minmax(0,1fr)] gap-4 overflow-hidden rounded-[28px] p-5 md:w-[76vw] md:max-w-[1180px] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-1 md:gap-8 md:rounded-[36px] md:px-10 md:py-8 lg:px-14"
      style={{ background: stop.bg, color: stop.ink, scale: reduce ? 1 : scale, opacity: reduce ? 1 : opacity }}
    >
      <div className="relative flex min-w-0 flex-col justify-center">
        <p className="mb-3 text-[64px] font-semibold leading-none tracking-[-0.05em] tabular-nums opacity-25 md:mb-5 md:text-[120px]">{String(i + 1).padStart(2, '0')}</p>
        <div className="mb-3 flex items-center gap-2.5 md:mb-4">
          <Mark tool={stop.tool} size={28} ring={stop.ink} />
          <span className="text-[15px] font-semibold">{stop.tool}</span>
          <span className="text-[14px]" style={{ color: sub }}>{tr(stop.kind[0], stop.kind[1])}</span>
        </div>
        <h3 className="max-w-[16ch] text-[26px] leading-[1.08] md:text-[40px] lg:text-[46px]">{tr(stop.title[0], stop.title[1])}</h3>
        <p className="mt-4 max-w-[34rem] text-[15px] leading-snug md:mt-5 md:text-[17px]" style={{ color: sub }}>{tr(stop.how[0], stop.how[1])}</p>
        <p className="mt-4 hidden max-w-[34rem] items-start gap-2.5 text-[14px] leading-snug md:flex md:text-[15px]">
          <span className="mt-[7px] h-[2px] w-5 flex-none rounded-full" style={{ background: stop.ink }} />
          <span>
            <span style={{ color: sub }}>{tr('What stays mine: ', 'ما يبقى لي: ')}</span>
            <b className="font-semibold">{tr(stop.mine[0], stop.mine[1])}</b>
          </span>
        </p>
      </div>
      <div className="relative min-h-0" aria-hidden dir="ltr">
        <Seen.Provider value={seen}>
        <div className="absolute inset-0 grid place-items-center">
          {stop.fit ? (
            <Fit w={stop.fit}>
              <V on={on} />
            </Fit>
          ) : (
            <V on={on} />
          )}
        </div>
        </Seen.Provider>
      </div>
    </motion.article>
  );
}

function Stage() {
  const { tr } = useLang();
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const n = STOPS.length;
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] });
  /* a short hold at each end, so the first and last panels settle */
  const prog = useTransform(scrollYProgress, [0.04, 0.96], [0, 1], { clamp: true });
  const pos = useTransform(prog, (p) => p * (n - 1));
  const [span, setSpan] = useState({ shift: 0, pad: 0 });
  useEffect(() => {
    const measure = () => {
      const v = view.current;
      const t = track.current;
      if (!v || !t) return;
      const first = t.firstElementChild as HTMLElement | null;
      const pw = first?.offsetWidth ?? v.clientWidth;
      const pad = (v.clientWidth - pw) / 2;
      setSpan({ shift: t.scrollWidth - pw, pad });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (view.current) ro.observe(view.current);
    return () => ro.disconnect();
  }, []);
  const x = useTransform(prog, (p) => -p * span.shift);
  const along = useTransform(pos, (p) => (p + 0.5) / n);
  const left = useTransform(along, (p) => `${p * 100}%`);
  const top = useTransform(along, (p) => roadY(p));
  const [at, setAt] = useState(0);
  useMotionValueEvent(pos, 'change', (p) => {
    const k = Math.round(p);
    if (k !== at) setAt(k);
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
  const go = (i: number) => {
    const el = wrap.current;
    if (!el) return;
    const f = 0.04 + (i / (n - 1)) * 0.92;
    const y = el.getBoundingClientRect().top + window.scrollY + f * (el.offsetHeight - window.innerHeight);
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  };
  return (
    <div ref={wrap} className="relative" style={{ height: `${n * 90 + 20}svh` }}>
      <div ref={view} className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-3 pt-[76px] md:pb-5 md:pt-[84px]" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
        {/* the track: scrolling down moves it sideways */}
        <motion.div ref={track} dir="ltr" className="flex min-h-0 flex-1 gap-4 md:gap-6" style={{ x, paddingLeft: span.pad, paddingRight: span.pad }}>
          {STOPS.map((s, i) => (
            <Panel key={s.id} stop={s} i={i} n={n} pos={pos} on={i === at} />
          ))}
        </motion.div>

        {/* progress: a line that fills in the current stop's colour, then the road of tools */}
        <div className="mx-auto mt-4 w-full max-w-[1180px] px-5 text-white md:mt-5 md:px-10">
          <div className="mb-3 flex items-center justify-between gap-4 text-[13px] md:text-[14px]">
            <span className="flex min-w-0 items-center gap-2 opacity-70">
              <ArrowDown size={14} className="shrink-0" aria-hidden />
              {at < n - 1 ? tr('Keep scrolling. AI drafts, I decide.', 'تابع التمرير. الذكاء الاصطناعي يقترح، وأنا أقرر.') : tr('Last stop. Keep scrolling', 'المحطة الأخيرة. تابع التمرير')}
            </span>
            {at < n - 1 && (
              <button type="button" onClick={() => go(at + 1)} className="flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap font-semibold">
                <span className="font-normal opacity-60">{tr('Next', 'التالي')}</span>
                <Mark tool={STOPS[at + 1].tool} size={24} />
                <span className="hidden sm:inline">{tr(STOPS[at + 1].kind[0], STOPS[at + 1].kind[1])}</span>
                <ArrowRight size={14} aria-hidden className="rtl:-scale-x-100" />
              </button>
            )}
          </div>
          <nav ref={road} aria-label={tr('How I work with AI', 'كيف أعمل مع الذكاء الاصطناعي')} className="relative" style={{ height: ROAD_H + 40 }} dir="ltr">
            <svg width={roadW} height={ROAD_H} className="absolute left-0 top-0 overflow-visible" aria-hidden>
              <path d={roadD(roadW)} fill="none" stroke="currentColor" strokeOpacity={0.22} strokeWidth={2} strokeDasharray="2 7" strokeLinecap="round" />
              <motion.path d={roadD(roadW)} fill="none" stroke={stop.bg} strokeWidth={3} strokeLinecap="round" style={{ pathLength: along, transition: 'stroke .5s' }} />
            </svg>
            <motion.span aria-hidden className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left, top, background: stop.bg }} />
            {STOPS.map((s, i) => {
              const tt = (i + 0.5) / n;
              const on = i === at;
              const done = i < at;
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
                      style={{ width: on ? 52 : 40, height: on ? 52 : 40, background: done || on ? s.bg : '#000', boxShadow: on ? '0 0 0 3px #fff' : `0 0 0 2px ${done ? s.bg : 'rgba(255,255,255,0.5)'}` }}
                    >
                      <Mark tool={s.tool} size={on ? 44 : 34} />
                    </span>
                  </span>
                  <span
                    className={`items-center whitespace-nowrap text-[13px] transition-opacity duration-300 ${on ? 'flex' : 'hidden md:flex'}`}
                    style={{ marginTop: ROAD_H / 2 + 6 - roadY(tt) + (on ? 6 : 0), opacity: on ? 1 : done ? 0.55 : 0.75, fontWeight: on ? 650 : 500 }}
                  >
                    {tr(s.kind[0], s.kind[1])}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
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
