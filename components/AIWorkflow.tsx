import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useLang } from '../lib/i18n';
import { SectionHeader } from './SectionHeader';
import { IPhone } from './IPhone';
import { BrandMark } from './BrandMarks';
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
type Flow = { input: T2; ai: T2; gate: T2; output: T2 };
type Stop = { id: string; stage: T2; tools: Tool[]; title: T2; flow: Flow; bg: string; ink: string; fit?: number; Visual: (p: { on: boolean }) => ReactNode };


const EASE = [0.22, 1, 0.36, 1] as const;

function Mark({ tool, size = 32, ring }: { tool: Tool; size?: number; ring?: string }) {
  return <BrandMark tool={tool} size={size} ring={ring} />;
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

/* the framework: four stages of the Double Diamond, each with what I
   give the tools, what they draft, the gate where the call is mine,
   and what comes out */
const STOPS: Stop[] = [
  {
    id: 'discover',
    stage: ['Discover', 'الاستكشاف'],
    tools: ['Claude'],
    title: ['Context in, sharper questions out', 'سياق يدخل، وأسئلة أدق تخرج'],
    flow: {
      input: ['The brief, what we know so far, the constraints', 'الموجز، وما نعرفه حتى الآن، والقيود'],
      ai: ['Hidden assumptions, open questions, risks', 'الافتراضات الخفية، والأسئلة المفتوحة، والمخاطر'],
      gate: ['I pick which questions are worth a user’s time', 'أختار الأسئلة التي تستحق وقت المستخدم'],
      output: ['An interview guide', 'دليل للمقابلات'],
    },
    bg: '#E8835F',
    ink: '#1E0F08',
    fit: 560,
    Visual: BriefVisual,
  },
  {
    id: 'define',
    stage: ['Define', 'التحديد'],
    tools: ['ChatGPT'],
    title: ['Notes in, themes I can trace', 'ملاحظات تدخل، ومحاور يمكن تتبّعها'],
    flow: {
      input: ['Interview and usability notes', 'ملاحظات المقابلات واختبارات الاستخدام'],
      ai: ['A first pass at themes, with quotes', 'مسودة أولى للمحاور، مع الاقتباسات'],
      gate: ['Every theme traced back to what people said', 'كل محور أعود به إلى ما قاله الناس'],
      output: ['The problem worth solving', 'المشكلة التي تستحق الحل'],
    },
    bg: '#19B98C',
    ink: '#022218',
    fit: 600,
    Visual: ThemesVisual,
  },
  {
    id: 'develop',
    stage: ['Develop', 'التطوير'],
    tools: ['Figma', 'Claude'],
    title: ['Layouts tested against the awkward data', 'تصاميم تُختبر أمام البيانات الصعبة'],
    flow: {
      input: ['My layouts and the design system', 'تصاميمي ونظام التصميم'],
      ai: ['Hard cases: long Arabic names, price changes, missing items', 'الحالات الصعبة: أسماء عربية طويلة، تغيّر الأسعار، منتجات ناقصة'],
      gate: ['Hierarchy, taste and components stay mine', 'التسلسل والذوق والمكوّنات تبقى قراري'],
      output: ['Screens that hold up in real use', 'شاشات تصمد في الاستخدام الحقيقي'],
    },
    bg: '#7B3FE4',
    ink: '#FFFFFF',
    Visual: EdgeVisual,
  },
  {
    id: 'deliver',
    stage: ['Deliver', 'التسليم'],
    tools: ['Claude Code'],
    title: ['Designs in, running code out', 'تصميم يدخل، وكود يعمل يخرج'],
    flow: {
      input: ['The screens, states and timing', 'الشاشات والحالات والتوقيت'],
      ai: ['A working prototype or front-end in React', 'نموذج يعمل أو واجهة أمامية بـ React'],
      gate: ['I review every change and test it on a phone', 'أراجع كل تغيير وأجرّبه على الهاتف'],
      output: ['A prototype people can use. This site was built this way', 'نموذج يستخدمه الناس فعلًا. وهذا الموقع بُني بالطريقة نفسها'],
    },
    bg: '#F5B83D',
    ink: '#1F1503',
    Visual: ProtoVisual,
  },
];

/* the Double Diamond as the section's map. Each half is its stage's
   shape in its stage's colour: Discover opens out, Define closes in,
   then Develop and Deliver. A stage fills as you reach it, so the map
   grows in colour as you scroll; the gates sit at the two points. */
const DD = { w: 520, h: 100 };
const C = 50;
const HALVES = [
  '8,50 134,4 134,96',
  '134,4 260,50 134,96',
  '260,50 386,4 386,96',
  '386,4 512,50 386,96',
];
/* where each stage's logo and label sit along the map */
const DD_X = [92, 176, 344, 428];
function DiamondMap({ pos, at, onGo }: { pos: MotionValue<number>; at: number; onGo: (i: number) => void }) {
  const { tr } = useLang();
  const id = 'dd' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  /* the wipe: a stage is full once you're on it */
  const wipe = useTransform(pos, (p) => 126 + 126 * Math.min(STOPS.length - 1, Math.max(0, p)));
  return (
    <nav aria-label={tr('Framework stages', 'مراحل الإطار')} className="mx-auto w-full max-w-[600px] px-4 text-white" dir="ltr">
      <div className="relative">
        <svg viewBox={`0 0 ${DD.w} ${DD.h}`} className="block h-auto w-full overflow-visible" aria-hidden>
          <defs>
            <clipPath id={`${id}-w`}>
              <motion.rect x={8} y={0} height={DD.h} width={wipe} />
            </clipPath>
          </defs>
          {HALVES.map((pts, i) => (
            <polygon key={`b${i}`} points={pts} fill={STOPS[i].bg} fillOpacity={0.14} stroke={STOPS[i].bg} strokeOpacity={0.45} strokeWidth={1.2} strokeLinejoin="round" />
          ))}
          <g clipPath={`url(#${id}-w)`}>
            {HALVES.map((pts, i) => (
              <polygon key={`f${i}`} points={pts} fill={STOPS[i].bg} stroke={STOPS[i].bg} strokeWidth={1.2} strokeLinejoin="round" />
            ))}
          </g>
          {/* the gates: where the call is mine */}
          {[260, 512].map((gx) => (
            <rect key={gx} x={gx - 6} y={C - 6} width={12} height={12} transform={`rotate(45 ${gx} ${C})`} fill="#fff" stroke="#000" strokeWidth={2} />
          ))}
        </svg>
        {STOPS.map((s, i) => (
          <span key={s.id} className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-transform duration-300" style={{ left: `${(DD_X[i] / DD.w) * 100}%`, transform: `translate(-50%, -50%) scale(${i === at ? 1.15 : 0.9})` }}>
            <span className="flex -space-x-1.5">
              {s.tools.map((t) => (
                <Mark key={t} tool={t} size={24} ring={i <= at ? '#fff' : undefined} />
              ))}
            </span>
          </span>
        ))}
      </div>
      <div className="relative mt-2 h-11">
        {STOPS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onGo(i)}
            aria-current={i === at ? 'step' : undefined}
            className="absolute top-0 flex min-h-11 -translate-x-1/2 items-start justify-center whitespace-nowrap text-[13px] transition-opacity duration-300 md:text-[14px]"
            style={{ left: `${(DD_X[i] / DD.w) * 100}%`, opacity: i === at ? 1 : i < at ? 0.7 : 0.5, fontWeight: i === at ? 650 : 500, color: i <= at ? s.bg : undefined }}
          >
            {tr(s.stage[0], s.stage[1])}
          </button>
        ))}
      </div>
    </nav>
  );
}

/* one stage as a panel on the track: the headline, then the flow from
   input to output with my gate marked, and the artefact beside it */
function Panel({ stop, i, n, pos, on }: { stop: Stop; i: number; n: number; pos: MotionValue<number>; on: boolean }) {
  const { tr, isAr } = useLang();
  const reduce = useReducedMotion();
  const near = useTransform(pos, (p) => Math.min(1, Math.abs(p - i)));
  const scale = useTransform(near, [0, 1], [1, 0.9]);
  const opacity = useTransform(near, [0, 1], [1, 0.55]);
  const V = stop.Visual;
  const [seen, setSeen] = useState(false);
  const was = useRef(false);
  useEffect(() => {
    if (on) was.current = true;
    else if (was.current) setSeen(true);
  }, [on]);
  const light = stop.ink === '#FFFFFF';
  const sub = light ? 'rgba(255,255,255,0.88)' : `${stop.ink}C8`;
  const rows: { k: T2; v: T2; gate?: boolean }[] = [
    { k: ['In', 'المُدخل'], v: stop.flow.input },
    { k: ['AI drafts', 'الذكاء الاصطناعي يقترح'], v: stop.flow.ai },
    { k: ['I decide', 'أنا أقرر'], v: stop.flow.gate, gate: true },
    { k: ['Out', 'المُخرج'], v: stop.flow.output },
  ];
  return (
    <motion.article
      dir={isAr ? 'rtl' : 'ltr'}
      aria-label={`${i + 1} of ${n}: ${tr(stop.stage[0], stop.stage[1])}. ${tr(stop.title[0], stop.title[1])}`}
      className="relative grid h-full w-[86vw] flex-none grid-rows-[auto_minmax(0,1fr)] gap-4 overflow-hidden rounded-[28px] p-5 md:w-[76vw] md:max-w-[1180px] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:grid-rows-1 md:gap-8 md:rounded-[36px] md:px-10 md:py-8 lg:px-14"
      style={{ background: stop.bg, color: stop.ink, scale: reduce ? 1 : scale, opacity: reduce ? 1 : opacity }}
    >
      <div className="relative flex min-w-0 flex-col justify-center">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 md:mb-4">
          <span className="text-[15px] font-semibold tabular-nums">{String(i + 1).padStart(2, '0')} · {tr(stop.stage[0], stop.stage[1])}</span>
          <span className="flex items-center gap-1.5">
            {stop.tools.map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5 rounded-full py-1 pe-2.5 ps-1 text-[12.5px] font-medium" style={{ background: light ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.1)' }}>
                <Mark tool={t} size={20} />
                {t}
              </span>
            ))}
          </span>
        </div>
        <h3 className="max-w-[18ch] text-[26px] leading-[1.06] md:text-[38px] lg:text-[44px]">{tr(stop.title[0], stop.title[1])}</h3>
        {/* the flow, top to bottom; the gate is the solid step */}
        <ol className="relative mt-5 grid gap-2.5 md:mt-7 md:gap-3">
          <span aria-hidden className="absolute bottom-3 top-3 w-px start-[9px]" style={{ background: stop.ink, opacity: 0.3 }} />
          {rows.map((r, k) => (
            <li key={k} className={`relative grid grid-cols-[20px_minmax(0,1fr)] items-start gap-3 ${k === 1 || k === 3 ? 'hidden md:grid' : ''}`}>
              <span
                aria-hidden
                className="relative mt-[3px] h-[18px] w-[18px] rounded-full"
                style={r.gate ? { background: stop.ink, transform: 'rotate(45deg)', borderRadius: 4 } : { background: stop.bg, boxShadow: `inset 0 0 0 2px ${stop.ink}` }}
              />
              <p className="text-[14px] leading-snug md:text-[16px]">
                <span className="me-2 font-semibold" style={r.gate ? undefined : { color: sub }}>{tr(r.k[0], r.k[1])}</span>
                <span className={r.gate ? 'font-semibold' : ''}>{tr(r.v[0], r.v[1])}</span>
              </p>
            </li>
          ))}
        </ol>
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
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const n = STOPS.length;
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] });
  /* a short hold at each end, so the first and last panels settle */
  const prog = useTransform(scrollYProgress, [0.05, 0.95], [0, 1], { clamp: true });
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
      // move the last panel to where the first one sits
      const last = t.lastElementChild as HTMLElement | null;
      setSpan({ shift: last && first ? last.offsetLeft - first.offsetLeft : 0, pad });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (view.current) ro.observe(view.current);
    return () => ro.disconnect();
  }, []);
  const x = useTransform(prog, (p) => -p * span.shift);
  const [at, setAt] = useState(0);
  useMotionValueEvent(pos, 'change', (p) => {
    const k = Math.round(p);
    if (k !== at) setAt(k);
  });
  const go = (i: number) => {
    const el = wrap.current;
    if (!el) return;
    const f = 0.05 + (i / (n - 1)) * 0.9;
    const y = el.getBoundingClientRect().top + window.scrollY + f * (el.offsetHeight - window.innerHeight);
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  };
  return (
    <div ref={wrap} className="relative" style={{ height: `${n * 100 + 20}svh` }}>
      <div ref={view} className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-3 pt-[76px] md:pb-5 md:pt-[84px]" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
        {/* the track: scrolling down moves it sideways */}
        <motion.div ref={track} dir="ltr" className="flex min-h-0 flex-1 gap-4 md:gap-6" style={{ x, paddingLeft: span.pad, paddingRight: span.pad }}>
          {STOPS.map((s, i) => (
            <Panel key={s.id} stop={s} i={i} n={n} pos={pos} on={i === at} />
          ))}
        </motion.div>
        <div className="mt-4 md:mt-5">
          <DiamondMap pos={pos} at={at} onGo={go} />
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
        title={tr('AI drafts.', 'الذكاء الاصطناعي يقترح.')}
        flourish={tr('I decide.', 'وأنا أقرر.')}
        subtitle={tr(
          'How I design with Claude, ChatGPT and Claude Code: the four stages of the Double Diamond, each with a gate where the call stays mine.',
          'كيف أصمم مع Claude وChatGPT وClaude Code: أربع مراحل من الماسة المزدوجة، وفي كل مرحلة نقطة يبقى فيها القرار لي.',
        )}
        maxWidth={1120}
        marginBottom={40}
      />
      <Stage />
    </div>
  );
}
