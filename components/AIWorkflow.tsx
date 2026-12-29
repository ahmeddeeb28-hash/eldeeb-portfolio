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

type Tool = 'Claude' | 'ChatGPT' | 'Figma' | 'Claude Code' | 'Jira' | 'Confluence';
type T2 = [string, string];
/* fit: the design width of a window visual, scaled down to fit its box */
/* bg and ink: the panel's own colour; ink clears 4.5:1 on bg */
type Flow = { input: T2; ai: T2; gate: T2; output: T2 };
type Stop = { id: string; stage: T2; tools: Tool[]; title: T2; flow: Flow; bg: string; ink: string; fit?: number; link?: { id: string; label: T2 }; Visual: (p: { on: boolean }) => ReactNode };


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

/* ── live session pieces, shared by the widgets ──
   Each widget plays its stage as a session in progress: a bar with a
   live dot, what's running and a clock, then the work arriving step by
   step. Off screen or with reduced motion, the finished state shows. */

/* a step counter that walks 0..n, holds, then starts again while on */
function useLoop(on: boolean, n: number, ms: number, hold = 3) {
  const reduce = useReducedMotion();
  const [k, setK] = useState(n);
  useEffect(() => {
    if (reduce || !on) return setK(n);
    setK(0);
    const t = setInterval(() => setK((x) => (x >= n + hold ? 0 : x + 1)), ms);
    return () => clearInterval(t);
  }, [on, reduce, n, ms, hold]);
  return Math.min(k, n);
}

function useClock(on: boolean, start: number) {
  const reduce = useReducedMotion();
  const [sec, setSec] = useState(start);
  useEffect(() => {
    if (reduce || !on) return;
    const t = setInterval(() => setSec((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [on, reduce]);
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

function SessionBar({ on, label, what, start = 12, dark = false, right }: { on: boolean; label: string; what?: string; start?: number; dark?: boolean; right?: ReactNode }) {
  const clock = useClock(on, start);
  return (
    <div className={`flex items-center justify-between gap-3 border-b px-4 py-2.5 ${dark ? 'border-white/10 text-white' : 'border-black/[0.07]'}`}>
      <span className="flex min-w-0 items-center gap-2 text-[12.5px] font-semibold">
        <span className="h-2 w-2 shrink-0 rounded-full bg-[#1F9D63]" />
        <span className="shrink-0">{label}</span>
        {what && <span className={`hidden truncate font-normal md:inline ${dark ? 'text-white/45' : 'text-black/45'}`}>· {what}</span>}
      </span>
      <span className={`shrink-0 text-[11.5px] tabular-nums ${dark ? 'text-white/45' : 'text-black/45'}`}>{right ?? clock}</span>
    </div>
  );
}

/* three dots while something is being written */
function Typing({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-1 py-1" aria-hidden>
      {[0, 1, 2].map((d) => (
        <motion.span key={d} className={`h-1 w-1 rounded-full ${dark ? 'bg-white/45' : 'bg-black/35'}`} animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1, repeat: Infinity, delay: d * 0.2 }} />
      ))}
    </span>
  );
}

/* an item that arrives the moment its step is reached */
function Arrive({ show, children, className = '' }: { show: boolean; children: ReactNode; className?: string }) {
  return (
    <motion.div initial={false} animate={{ opacity: show ? 1 : 0, y: show ? 0 : 8 }} transition={{ duration: 0.35, ease: EASE }} className={className}>
      {children}
    </motion.div>
  );
}

const Tick = ({ on, c = '#1F9D63' }: { on: boolean; c?: string }) => (
  <motion.span initial={false} animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.5 }} transition={{ duration: 0.3, ease: EASE }} className="grid h-4 w-4 shrink-0 place-items-center rounded-full text-[9px] font-bold text-white" style={{ background: c }} aria-hidden>
    ✓
  </motion.span>
);

/* 01 · Claude: the brief, pressure-tested. Claude streams the
   assumptions and questions; then I pick the questions worth a user's
   time, and they get marked for the interview guide */
const ASSUME: T2[] = [
  ['Owners reorder roughly the same basket each week', 'يعيد الملّاك طلب السلة نفسها تقريبًا كل أسبوع'],
  ['They trust a one tap add if they can review it after', 'يثقون بالإضافة بلمسة إن استطاعوا مراجعتها بعد ذلك'],
  ['Price changes since the last order won’t put them off', 'تغيّر الأسعار منذ آخر طلب لن ينفّرهم'],
];
const ASK: T2[] = [
  ['How do you decide what to restock today?', 'كيف تقرر ما تعيد تخزينه اليوم؟'],
  ['When did a reorder last go wrong, and why?', 'متى أخطأ آخر طلب متكرر، ولماذا؟'],
];
function BriefVisual({ on }: { on: boolean }) {
  const { tr } = useLang();
  // 0 prompt · 1-3 assumptions · 4-5 questions · 6-7 my picks
  const k = useLoop(on, 8, 900);
  return (
    <div className="w-full overflow-hidden rounded-[18px] bg-[#FAF9F5] text-[#1F1E1D] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
      <SessionBar on={on} label="Claude" what={tr('Pressure-testing the brief', 'اختبار الموجز')} start={8} />
      <div className="grid gap-2.5 p-5 text-[14px] leading-snug">
        <p className="ms-auto max-w-[80%] rounded-2xl bg-[#EDE9E0] px-4 py-2.5">Here’s the brief for a Buy Again hub for grocery stores. What am I assuming, and what should I ask store owners first?</p>
        <Arrive show={k >= 1}>
          <p className="flex items-center gap-2 font-semibold">
            <Mark tool="Claude" size={18} />
            {tr('Assumptions in the brief', 'افتراضات في الموجز')}
          </p>
        </Arrive>
        <ul className="grid gap-1.5 text-black/75">
          {ASSUME.map((a, j) => (
            <Arrive key={j} show={k >= j + 1}>
              <li>· {tr(a[0], a[1])}</li>
            </Arrive>
          ))}
        </ul>
        <Arrive show={k >= 4}>
          <p className="font-semibold">{tr('Ask first', 'اسأل أولًا')}</p>
        </Arrive>
        <ul className="grid gap-1.5">
          {ASK.map((a, j) => (
            <Arrive key={j} show={k >= j + 4}>
              <li className="flex items-center justify-between gap-3 rounded-lg px-2 py-1 transition-colors duration-300" style={{ background: k >= j + 6 ? 'rgba(31,157,99,0.10)' : 'transparent' }}>
                <span className="text-black/75">{tr(a[0], a[1])}</span>
                <Tick on={k >= j + 6} />
              </li>
            </Arrive>
          ))}
        </ul>
        <div className="flex h-6 items-center text-[12px] text-black/50">
          {k < 6 ? (
            <Typing />
          ) : (
            <Arrive show>
              <span>
                <b className="font-semibold text-black/80">Ahmad</b> {tr('picked both for the interview guide', 'اختار السؤالين لدليل المقابلة')}
              </span>
            </Arrive>
          )}
        </div>
      </div>
      <Example />
    </div>
  );
}

/* 02 · ChatGPT: notes into themes I then check. Each quote leaves the
   notes and lands in its theme; I trace it back to the interview, and
   the counter in the bar keeps score */
const NOTES = ['“I order the same things every Sunday”', '“Prices changed and nobody told me”', '“I’m scared of ordering the wrong size”', '“Searching takes my whole break”', '“I don’t trust the total until I see it”', '“I keep a list on paper”'];
const THEMES: [string, number[]][] = [
  ['Time to reorder', [0, 3, 5]],
  ['Trust in the price', [1, 4]],
  ['Fear of mistakes', [2]],
];
function ThemesVisual({ on }: { on: boolean }) {
  const { tr } = useLang();
  // quotes land one per step, then each gets traced a beat later
  const k = useLoop(on, NOTES.length + 1, 850);
  const placed = (q: number) => k > q;
  const traced = (q: number) => k > q + 1;
  const count = NOTES.filter((_, q) => traced(q)).length;
  return (
    <div className="w-full overflow-hidden rounded-[18px] bg-[#FAF9F5] text-[#1F1E1D] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
      <SessionBar on={on} label="ChatGPT" what={tr('Sorting interview notes', 'فرز ملاحظات المقابلات')} right={`${count} / ${NOTES.length} ${tr('traced', 'موثّقة')}`} />
      <div className="grid grid-cols-3 gap-3 p-5">
        {THEMES.map(([name, ids]) => (
          <div key={name} className="rounded-2xl border border-black/[0.08] bg-white p-3">
            <p className="mb-2 text-[13px] font-semibold">{name}</p>
            <div className="grid min-h-[150px] content-start gap-2">
              {ids.map((q) => (
                <motion.div
                  key={q}
                  initial={false}
                  animate={placed(q) ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: -14, scale: 0.92 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="relative rounded-lg bg-[#FFF3C4] px-2.5 py-2 pe-6 text-[11.5px] leading-snug text-black/80"
                >
                  {NOTES[q]}
                  <span className="absolute end-1.5 top-1.5">
                    <Tick on={traced(q)} />
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between px-5 pb-4 text-[12px] text-black/50">
        <span>Example notes</span>
        <span className="font-medium text-black/70">{tr('Every theme checked against the source', 'كل محور يُراجع مقابل المصدر')}</span>
      </div>
    </div>
  );
}

/* 03 · Figma: the layout tested against awkward data. Claude throws
   one hard case at a time; each gets a verdict once the layout holds */
const EDGES = ['Long Arabic store name', 'Price up since last order', 'Item out of stock', 'Empty basket'];
function EdgeVisual({ on }: { on: boolean }) {
  const { tr } = useLang();
  // case j arrives at step 2j+1 and is checked at 2j+2
  const k = useLoop(on, EDGES.length * 2, 800);
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="h-[92%]" style={{ aspectRatio: '1350 / 2760' }}>
        <PhoneFit>{(w) => <IPhone width={w}>{(sw) => <SaryPhone device state="review" width={sw} />}</IPhone>}</PhoneFit>
      </div>
      <div className="absolute inset-y-0 end-0 hidden w-[240px] flex-col justify-center md:flex lg:end-[2%]">
        <div className="overflow-hidden rounded-[16px] bg-white text-[#1C1530] shadow-[0_24px_48px_-24px_rgba(0,0,0,0.6)]">
          <SessionBar on={on} label={tr('Hard cases', 'الحالات الصعبة')} start={21} />
          <ul className="grid gap-2 p-3">
            {EDGES.map((e, j) => (
              <Arrive key={e} show={k >= j * 2 + 1}>
                <li className="flex items-center justify-between gap-2 text-[12.5px] font-medium">
                  <span className="flex items-center gap-2">
                    <Mark tool="Claude" size={16} />
                    {e}
                  </span>
                  <Tick on={k >= j * 2 + 2} c="#7B3FE4" />
                </li>
              </Arrive>
            ))}
          </ul>
          <p className="border-t border-black/[0.07] px-3 py-2 text-[11.5px] text-black/55">
            {k >= EDGES.length * 2 ? tr('The layout holds in every case', 'التصميم يصمد في كل الحالات') : tr('Checking the layout', 'نختبر التصميم')}
          </p>
        </div>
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

/* 04 · Claude Code: a prototype that runs. The session writes it a
   line at a time; I review the diff and the last line is the test */
const TERM = [0, 1, 2, 3, 4, 5, 6];
const TERM_TEXT: ReactNode[] = [
  <p key="1"><span className="text-[#D97757]">›</span> Build the screen after Pay as a five second window: a ring, then edit address or items, then placed.</p>,
  <p key="2" className="text-white/50">Reading FreshPhone.tsx, tokens.ts</p>,
  <p key="3"><span className="text-[#10A37F]">✓</span> Placing state with a 5s ring</p>,
  <p key="4"><span className="text-[#10A37F]">✓</span> Edit address sheet, clock paused</p>,
  <p key="5"><span className="text-[#10A37F]">✓</span> Placed, then tracking</p>,
  <p key="6" className="text-white/60"><span className="text-[#F5B83D]">●</span> Ahmad reviewed the diff</p>,
  <p key="7" className="text-white/60"><span className="text-[#10A37F]">✓</span> Tested on the phone</p>,
];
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
  // the session types itself out, one line a beat, then holds
  const tl = useLoop(on, TERM.length - 1, 1000, 4);
  return (
    <div className="relative flex h-full w-full items-center justify-center gap-[4%]">
      <div className="hidden w-[52%] max-w-[380px] md:block">
        <div className="overflow-hidden rounded-[16px] bg-[#0E0E0D] font-mono text-[12px] leading-relaxed text-white/80 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
          <SessionBar on={on} dark label="claude" what="~/fresh-checkout" start={34} />
          <div className="grid gap-1 p-4">
            {TERM.map((line, j) => (
              <Arrive key={j} show={line >= 0 && tl >= j}>
                {TERM_TEXT[j]}
              </Arrive>
            ))}
            <div className="h-5">{tl < TERM.length - 1 && <Typing dark />}</div>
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
    title: ['Sharper questions before the first interview', 'أسئلة أدق قبل أول مقابلة'],
    flow: {
      input: ['The brief, what we know so far, the constraints', 'الموجز، وما نعرفه حتى الآن، والقيود'],
      ai: ['Hidden assumptions, open questions, risks', 'الافتراضات الخفية، والأسئلة المفتوحة، والمخاطر'],
      gate: ['I pick which questions are worth a user’s time', 'أختار الأسئلة التي تستحق وقت المستخدم'],
      output: ['Interviews that test the riskiest assumptions first', 'مقابلات تختبر أخطر الافتراضات أولًا'],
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
    title: ['Research themes backed by real quotes', 'محاور بحث تدعمها اقتباسات حقيقية'],
    flow: {
      input: ['Interview and usability notes', 'ملاحظات المقابلات واختبارات الاستخدام'],
      ai: ['A first pass at themes, with quotes', 'مسودة أولى للمحاور، مع الاقتباسات'],
      gate: ['Every theme traced back to what people said', 'كل محور أعود به إلى ما قاله الناس'],
      output: ['A problem statement everyone can check', 'تعريف للمشكلة يستطيع الجميع التحقق منه'],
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
    title: ['Screens checked against real data', 'شاشات مُختبرة على بيانات حقيقية'],
    flow: {
      input: ['My layouts and the design system', 'تصاميمي ونظام التصميم'],
      ai: ['Hard cases: long Arabic names, price changes, missing items', 'الحالات الصعبة: أسماء عربية طويلة، تغيّر الأسعار، منتجات ناقصة'],
      gate: ['I decide the hierarchy, the look and the components', 'أقرر التسلسل والشكل والمكوّنات'],
      output: ['Every state designed, fewer surprises for engineering', 'كل الحالات مصممة، ومفاجآت أقل للمهندسين'],
    },
    link: { id: 'sary-repeat-customers', label: ['See it in the Sary case', 'شاهدها في دراسة ساري'] },
    bg: '#7B3FE4',
    ink: '#FFFFFF',
    Visual: EdgeVisual,
  },
  {
    id: 'deliver',
    stage: ['Deliver', 'التسليم'],
    tools: ['Claude Code'],
    title: ['A prototype people can use, not a deck', 'نموذج يستخدمه الناس، لا عرض شرائح'],
    flow: {
      input: ['The screens, states and timing', 'الشاشات والحالات والتوقيت'],
      ai: ['A working prototype or front-end in React', 'نموذج يعمل أو واجهة أمامية بـ React'],
      gate: ['I review every change and test it on a phone', 'أراجع كل تغيير وأجرّبه على الهاتف'],
      output: ['Ideas tested before anyone commits to building them', 'أفكار تُختبر قبل أن يلتزم أحد ببنائها'],
    },
    link: { id: 'fresh-order-placed', label: ['See it in the fresh case', 'شاهدها في دراسة fresh'] },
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
/* the chapters either side of the four stages */
function Flank({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-current={on ? 'step' : undefined} className="min-h-11 justify-self-start rounded-full px-3 text-[13px] last:justify-self-end md:justify-self-auto font-medium transition-colors duration-300 md:px-4 md:text-[14px]" style={{ background: on ? '#fff' : 'rgba(255,255,255,0.08)', color: on ? '#000' : 'rgba(255,255,255,0.7)' }}>
      {label}
    </button>
  );
}

/* where each stage's label sits along the map */
const DD_X = [71, 197, 323, 449];

/* Ideas through gates. A swarm of dots (ideas) runs along the Double
   Diamond with the scroll: it spreads in Discover and Develop and narrows
   in Define and Deliver. At each point a gate stays shut until my "d."
   stamps it open; only the chosen ideas pass, the rest drop away, and
   one idea comes out the end. The dots are illustrative, not data. */
const IDEAS = (() => {
  let a = 7;
  const rnd = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const list = Array.from({ length: 26 }, (_, k) => ({ o: (rnd() * 2 - 1) * 0.9, lag: 4 + rnd() * 52, k }));
  /* the seven closest to the middle pass the first gate, the closest of those the second */
  const byMid = [...list].sort((x, y) => Math.abs(x.o) - Math.abs(y.o));
  const pass1 = new Set(byMid.slice(0, 7).map((d) => d.k));
  const pass2 = byMid[0].k;
  return list.map((d) => ({ ...d, pass1: pass1.has(d.k), pass2: d.k === pass2 }));
})();
const G1 = 260;
const G2 = 512;
/* half the diamond's height at x, a little inside its edge */
const env = (x: number) => {
  const h = 40;
  if (x <= 8 || x >= G2) return 0;
  const l = x < G1 ? x - 8 : x - G1;
  return (l <= 126 ? l / 126 : (252 - l) / 126) * h;
};
/* the front of the swarm, in map x: the middle of each stage when its panel is centred */
const front = (p: number) => Math.max(0, Math.min(570, 8 + (p - 0.5) * 126));

function DiamondMap({ pos, at: track, last, onGo }: { pos: MotionValue<number>; at: number; last: number; onGo: (i: number) => void }) {
  const at = track - 1;
  const { tr } = useLang();
  const reduce = useReducedMotion();
  const id = 'dd' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const wipe = useTransform(pos, (p) => Math.max(0, Math.min(504, front(p) - 8)));
  const dots = useRef<(SVGCircleElement | null)[]>([]);
  const [open, setOpen] = useState<[boolean, boolean]>([false, false]);
  const paint = (p: number) => {
    const F = front(p);
    IDEAS.forEach((d, k) => {
      const el = dots.current[k];
      if (!el) return;
      let x = F - d.lag;
      let y = C + d.o * env(x);
      let o = x <= 10 ? 0 : 1;
      const drop = (gx: number) => {
        const t = x - (gx - 8);
        x = gx - 8 + Math.min(t, 12) * 0.35;
        y = C + t * 0.9;
        o = Math.max(0, 1 - t / 22);
      };
      if (!d.pass1 && x > G1 - 8) drop(G1);
      else if (d.pass1 && !d.pass2 && x > G2 - 8) drop(G2);
      else if (d.pass2 && x > G2) {
        x = Math.min(x, G2 + 22);
        y = C;
      }
      el.setAttribute('cx', x.toFixed(1));
      el.setAttribute('cy', y.toFixed(1));
      el.setAttribute('opacity', o.toFixed(2));
    });
    const g: [boolean, boolean] = [F > G1 - 14, F > G2 - 14];
    setOpen((c) => (c[0] === g[0] && c[1] === g[1] ? c : g));
  };
  useMotionValueEvent(pos, 'change', paint);
  useEffect(() => paint(pos.get()), []); // eslint-disable-line react-hooks/exhaustive-deps
  /* called as a function, not a component, so its motion keeps state */
  const gate = (gx: number, on: boolean) => (
    <g key={gx}>
      {/* the doors slide apart once the call is made */}
      <motion.rect x={gx - 2} y={C - 15} width={4} height={14} rx={2} fill="#fff" initial={false} animate={{ y: on ? -14 : 0 }} transition={{ duration: reduce ? 0 : 0.5, ease: EASE }} />
      <motion.rect x={gx - 2} y={C + 1} width={4} height={14} rx={2} fill="#fff" initial={false} animate={{ y: on ? 14 : 0 }} transition={{ duration: reduce ? 0 : 0.5, ease: EASE }} />
      {/* my stamp */}
      <motion.g initial={false} animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 1.8 }} transition={{ duration: reduce ? 0 : 0.35, ease: EASE }} style={{ transformOrigin: `${gx}px ${C - 40}px`, transformBox: 'view-box' }}>
        <circle cx={gx} cy={C - 40} r={10} fill="#fff" />
        <text x={gx} y={C - 36.5} textAnchor="middle" fontSize={11} fontWeight={800} fill="#000" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
          d.
        </text>
      </motion.g>
    </g>
  );
  return (
    <nav aria-label={tr('Framework stages', 'مراحل الإطار')} className="mx-auto grid w-full max-w-[860px] grid-cols-2 items-center gap-x-2 px-3 text-white md:grid-cols-[auto_minmax(0,600px)_auto] md:gap-6" dir="ltr">
      <Flank on={track === 0} onClick={() => onGo(0)} label={tr('What I bring', 'ما أقدّمه')} />
      <div className="order-first col-span-2 md:order-none md:col-span-1">
        <div className="relative pt-5">
          <svg viewBox={`0 0 ${DD.w} ${DD.h}`} className="block h-auto w-full overflow-visible" aria-hidden>
            <defs>
              <clipPath id={`${id}-w`}>
                <motion.rect x={8} y={0} height={DD.h} width={wipe} />
              </clipPath>
            </defs>
            {HALVES.map((pts, i) => (
              <polygon key={`b${i}`} points={pts} fill={STOPS[i].bg} fillOpacity={0.1} stroke={STOPS[i].bg} strokeOpacity={0.5} strokeWidth={1.2} strokeLinejoin="round" />
            ))}
            <g clipPath={`url(#${id}-w)`}>
              {HALVES.map((pts, i) => (
                <polygon key={`f${i}`} points={pts} fill={STOPS[i].bg} fillOpacity={0.55} stroke={STOPS[i].bg} strokeWidth={1.2} strokeLinejoin="round" />
              ))}
            </g>
            {IDEAS.map((d, k) => (
              <circle
                key={k}
                ref={(el) => {
                  dots.current[k] = el;
                }}
                r={d.pass2 ? 4 : 2.6}
                fill="#fff"
                stroke={d.pass2 ? '#F5B83D' : 'none'}
                strokeWidth={d.pass2 ? 2 : 0}
                opacity={0}
              />
            ))}
            {gate(G1, open[0])}
            {gate(G2, open[1])}
          </svg>
        </div>
        <div className="relative mt-1 h-8 md:mt-2 md:h-11">
          {STOPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onGo(i + 1)}
              aria-current={i === at ? 'step' : undefined}
              className={`absolute top-0 min-h-11 -translate-x-1/2 items-start justify-center gap-1.5 whitespace-nowrap text-[13px] transition-opacity duration-300 md:flex md:text-[14px] ${i === at ? 'flex' : 'hidden'}`}
              style={{ left: `${(DD_X[i] / DD.w) * 100}%`, opacity: i === at ? 1 : i < at ? 0.75 : 0.5, fontWeight: i === at ? 650 : 500, color: i <= at ? s.bg : undefined }}
            >
              <span className="mt-[1px] flex -space-x-1">
                {s.tools.map((t) => (
                  <Mark key={t} tool={t} size={16} />
                ))}
              </span>
              {tr(s.stage[0], s.stage[1])}
            </button>
          ))}
        </div>
        <p className="mt-0.5 hidden text-center text-[12.5px] text-white/55 md:block">
          {tr('AI suggests more options. I choose which ones move forward.', 'الذكاء الاصطناعي يقترح خيارات أكثر، وأنا أختار ما يتقدّم منها.')}
        </p>
      </div>
      <Flank on={track > STOPS.length} onClick={() => onGo(track > STOPS.length ? last : STOPS.length + 1)} label={tr('Framework and proof', 'الإطار والدليل')} />
    </nav>
  );
}

/* one stage as a panel on the track: the headline, then the flow from
   input to output with my gate marked, and the artefact beside it */
/* every panel on the track: full size in the middle, smaller and dimmer
   at the edges */
function Shell({ i, pos, label, bg, ink, className = '', children }: { i: number; pos: MotionValue<number>; label: string; bg: string; ink: string; className?: string; children: ReactNode }) {
  const { isAr } = useLang();
  const reduce = useReducedMotion();
  const near = useTransform(pos, (p) => Math.min(1, Math.abs(p - i)));
  const scale = useTransform(near, [0, 1], [1, 0.9]);
  const opacity = useTransform(near, [0, 1], [1, 0.55]);
  return (
    <motion.article
      dir={isAr ? 'rtl' : 'ltr'}
      aria-label={label}
      className={`relative h-full w-[86vw] flex-none overflow-hidden rounded-[28px] p-5 md:w-[76vw] md:max-w-[1180px] md:rounded-[36px] md:px-10 md:py-8 lg:px-14 ${className}`}
      style={{ background: bg, color: ink, scale: reduce ? 1 : scale, opacity: reduce ? 1 : opacity }}
    >
      {children}
    </motion.article>
  );
}

function Panel({ stop, i, n, pos, on, onOpen }: { stop: Stop; i: number; n: number; pos: MotionValue<number>; on: boolean; onOpen?: (id: string) => void }) {
  const { tr, isAr } = useLang();
  const V = stop.Visual;
  const [seen, setSeen] = useState(false);
  const was = useRef(false);
  useEffect(() => {
    if (on) was.current = true;
    else if (was.current) setSeen(true);
  }, [on]);
  const light = stop.ink === '#FFFFFF';
  const sub = light ? 'rgba(255,255,255,0.88)' : `${stop.ink}C8`;
  const rows: { k: T2; v: T2; gate?: boolean; out?: boolean }[] = [
    { k: ['In', 'المُدخل'], v: stop.flow.input },
    { k: ['AI drafts', 'الذكاء الاصطناعي يقترح'], v: stop.flow.ai },
    { k: ['I decide', 'أنا أقرر'], v: stop.flow.gate, gate: true },
    { k: ['Your team gets', 'ما يحصل عليه فريقك'], v: stop.flow.output, out: true },
  ];
  return (
    <Shell
      i={i}
      pos={pos}
      bg={stop.bg}
      ink={stop.ink}
      label={`${i + 1} of ${n}: ${tr(stop.stage[0], stop.stage[1])}. ${tr(stop.title[0], stop.title[1])}`}
      className="grid grid-rows-[auto_minmax(0,1fr)] gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:grid-rows-1 md:gap-8"
    >
      <div className="relative flex min-w-0 flex-col justify-center">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 md:mb-4">
          <span className="text-[15px] font-semibold tabular-nums">{tr('Stage', 'المرحلة')} {String(i).padStart(2, '0')} · {tr(stop.stage[0], stop.stage[1])}</span>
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
            <li key={k} className={`relative grid grid-cols-[20px_minmax(0,1fr)] items-start gap-3 ${k === 1 ? 'hidden md:grid' : ''}`}>
              <span
                aria-hidden
                className="relative mt-[3px] h-[18px] w-[18px] rounded-full"
                style={r.gate ? { background: stop.ink, transform: 'rotate(45deg)', borderRadius: 4 } : { background: stop.bg, boxShadow: `inset 0 0 0 2px ${stop.ink}` }}
              />
              <p className="text-[14px] leading-snug md:text-[16px]">
                <span className="me-2 font-semibold" style={r.gate ? undefined : { color: sub }}>{tr(r.k[0], r.k[1])}</span>
                <span className={r.gate || r.out ? 'font-semibold' : ''}>{tr(r.v[0], r.v[1])}</span>
              </p>
            </li>
          ))}
        </ol>
        {stop.link && onOpen && (
          <button type="button" onClick={() => onOpen(stop.link!.id)} className="mt-4 inline-flex min-h-11 items-center gap-1.5 self-start text-[15px] font-semibold underline decoration-2 underline-offset-4 md:mt-5">
            {tr(stop.link.label[0], stop.link.label[1])} <span aria-hidden>{isAr ? '←' : '→'}</span>
          </button>
        )}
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
    </Shell>
  );
}

/* 03 · this site: real commits, reviewed and pushed by me */
const COMMITS = [
  'Swap in the new CV and match the site’s numbers to it',
  'Shots: drop the drag cursor, add a scrolling ruler',
  'Sampo: scroll scene, page colour bands and focus-in headlines',
  ];
function SiteProof({ on }: { on: boolean }) {
  const { tr } = useLang();
  // each commit is written, then marked reviewed a beat later
  const k = useLoop(on, COMMITS.length * 2, 900, 4);
  return (
    <div className="w-full max-w-[460px] overflow-hidden rounded-[16px] bg-[#0E0E0D] font-mono text-[12px] leading-relaxed text-white/80 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
      <SessionBar on={on} dark label="git log" what="eldeeb-portfolio" start={51} />
      <div className="grid gap-1.5 p-4">
        {COMMITS.map((c, j) => (
          <Arrive key={c} show={k >= j * 2 + 1}>
            <p className="flex items-start justify-between gap-3">
              <span>
                <span className="text-[#F5B83D]">●</span> {c}
              </span>
              <span className={`shrink-0 text-[11px] transition-colors duration-300 ${k >= j * 2 + 2 ? 'text-[#10A37F]' : 'text-white/25'}`}>{k >= j * 2 + 2 ? tr('reviewed', 'رُوجع') : tr('review', 'مراجعة')}</span>
            </p>
          </Arrive>
        ))}
        <div className="hidden h-5 md:block">{k < COMMITS.length * 2 && <Typing dark />}</div>
        <p className="text-white/50">Over 300 commits, English and Arabic, each one reviewed by me before it went live.</p>
      </div>
    </div>
  );
}

const RULES: T2[] = [
  ['Company and user data stay out of tools the company hasn’t approved.', 'بيانات الشركة والمستخدمين لا تدخل أدوات لم تعتمدها الشركة.'],
  ['No research finding without the quote behind it.', 'لا نتيجة بحثية بلا اقتباس يدعمها.'],
  ['No code goes live without my review.', 'لا كود يُنشر دون مراجعتي.'],
  ['The design decision is never handed to a tool.', 'قرار التصميم لا يُسلَّم لأداة أبدًا.'],
];

const CV = '/cv/Ahmad_Eldeeb_Lead_Product_Designer_CV.pdf';

/* 00 · the pitch: why hire me now, and the map of how */
const WHY: [T2, T2][] = [
  [['Prototypes people can use', 'نماذج يمكن استخدامها'], ['Not just mockups. Ideas get tried early.', 'لا مجرد تصاميم. تُجرَّب الأفكار مبكرًا.']],
  [['Every state before handoff', 'كل الحالات قبل التسليم'], ['Engineering gets the hard cases, not surprises.', 'يستلم المهندسون الحالات الصعبة بلا مفاجآت.']],
  [['Research with real quotes', 'بحث باقتباسات حقيقية'], ['Decisions rest on what people said.', 'القرارات مبنية على ما قاله الناس.']],
];
/* The claim, happening live: a prototype session in progress. Testers'
   cursors move over the prototype, their feedback streams in, Claude
   drafts a fix, I approve it, and the tracker shows Build still waiting
   for the test to finish. Sample session, made up for the picture. */
type Who = { name: T2; c: string; tool?: Tool };
const WHO: Record<string, Who> = {
  claude: { name: ['Claude', 'Claude'], c: '#D97757', tool: 'Claude' },
  me: { name: ['Ahmad', 'أحمد'], c: '#151412' },
  t2: { name: ['Tester 2', 'مختبر ٢'], c: '#2F6BFF' },
  t4: { name: ['Tester 4', 'مختبر ٤'], c: '#B5179E' },
};
const FEED: { who: keyof typeof WHO; text: T2; mark?: boolean }[] = [
  { who: 'claude', text: ['Prototype ready from the Figma flow', 'النموذج جاهز من تدفق فيجما'] },
  { who: 't2', text: ['Where is the delivery fee?', 'أين رسوم التوصيل؟'], mark: true },
  { who: 'claude', text: ['Draft fix: show the fee above Pay', 'اقتراح: أظهر الرسوم فوق زر الدفع'] },
  { who: 'me', text: ['Approved. Testing it again', 'موافق. نختبره مرة أخرى'] },
  { who: 't4', text: ['Clear now. I’d pay', 'واضح الآن. سأدفع'] },
];
const TRACK: T2[] = [['Idea', 'فكرة'], ['Prototype', 'نموذج'], ['User test', 'اختبار'], ['Build', 'بناء']];
// where each tester's cursor drifts on the prototype, in % of the screen
const PATH_A = { left: ['30%', '62%', '58%', '40%', '30%'], top: ['30%', '42%', '70%', '74%', '30%'] };
const PATH_B = { left: ['70%', '44%', '50%', '72%', '70%'], top: ['80%', '58%', '34%', '50%', '80%'] };

function LiveSession({ on }: { on: boolean }) {
  const { tr } = useLang();
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? FEED.length : 1);
  const [sec, setSec] = useState(42);
  useEffect(() => {
    if (reduce || !on) return;
    const t = setInterval(() => setN((x) => (x >= FEED.length + 3 ? 1 : x + 1)), 1600);
    const c = setInterval(() => setSec((x) => x + 1), 1000);
    return () => {
      clearInterval(t);
      clearInterval(c);
    };
  }, [on, reduce]);
  const shown = FEED.slice(0, Math.min(n, FEED.length));
  const fixed = n >= 3; // the fee line appears on the prototype once Claude drafts it
  const asked = n >= 2;
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  const drift = (p: typeof PATH_A, d: number) => (reduce ? {} : { animate: p, transition: { duration: d, repeat: Infinity, ease: 'easeInOut' as const } });
  return (
    <div className="w-full overflow-hidden rounded-[22px] bg-white text-[#151412] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)]">
      {/* session bar */}
      <div className="flex items-center justify-between border-b border-black/[0.07] px-4 py-3 md:px-5">
        <span className="flex items-center gap-2 text-[13px] font-semibold">
          <span className="h-2 w-2 rounded-full bg-[#1F9D63]" />
          {tr('Live user test', 'اختبار مباشر')}
          <span className="hidden font-normal text-black/45 md:inline">· {tr('Checkout prototype', 'نموذج الدفع')}</span>
        </span>
        <span className="text-[12px] tabular-nums text-black/45">
          {mm}:{ss}
        </span>
      </div>
      <div className="grid grid-cols-[minmax(0,4fr)_minmax(0,6fr)] gap-4 p-4 md:gap-5 md:p-5">
        {/* the prototype being tried, with the testers' cursors on it */}
        <div className="relative aspect-[9/16] max-h-[300px] overflow-hidden rounded-[14px] border border-black/10 bg-[#F7F6F2] p-3">
          <span className="block h-2 w-1/2 rounded bg-black/15" />
          <span className="mt-3 block h-14 rounded-lg bg-black/[0.06]" />
          <span className="mt-2 block h-2 w-3/4 rounded bg-black/10" />
          <span className="mt-1.5 block h-2 w-2/3 rounded bg-black/10" />
          <motion.span
            initial={false}
            animate={{ opacity: fixed ? 1 : 0, height: fixed ? 22 : 0, marginTop: fixed ? 12 : 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="flex items-center justify-between overflow-hidden rounded-md bg-[#1F9D63]/12 px-2 text-[9.5px] font-semibold text-[#1F7A4F]"
          >
            <span>{tr('Delivery fee', 'رسوم التوصيل')}</span>
            <span>SAR 15</span>
          </motion.span>
          <span className="absolute inset-x-3 bottom-3 grid h-7 place-items-center rounded-lg bg-[#151412] text-[10px] font-semibold text-white">{tr('Pay', 'ادفع')}</span>
          {/* the question, pinned where it was asked */}
          <motion.span
            initial={false}
            animate={{ opacity: asked && !fixed ? 1 : 0, scale: asked && !fixed ? 1 : 0.8 }}
            transition={{ duration: 0.3 }}
            className="absolute bottom-12 right-3 grid h-5 w-5 place-items-center rounded-full rounded-bl-none bg-[#2F6BFF] text-[10px] font-bold text-white"
          >
            ?
          </motion.span>
          <motion.span className="absolute" style={{ left: '30%', top: '30%' }} {...drift(PATH_A, 7)}>
            <Cursor c={WHO.t2.c} label="2" />
          </motion.span>
          <motion.span className="absolute" style={{ left: '70%', top: '80%' }} {...drift(PATH_B, 9)}>
            <Cursor c={WHO.t4.c} label="4" />
          </motion.span>
        </div>
        {/* what's happening, newest at the bottom */}
        <ol className="flex min-h-0 flex-col justify-end gap-2.5 overflow-hidden">
          {shown.map((f, k) => {
            const w = WHO[f.who];
            return (
              <motion.li key={k} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className="flex items-start gap-2">
                {w.tool ? <Mark tool={w.tool} size={20} /> : <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-[9px] font-bold text-white" style={{ background: w.c }}>{tr(w.name[0], w.name[1]).slice(0, 1)}</span>}
                <span className="min-w-0 text-[12px] leading-snug md:text-[13px]">
                  <span className="font-semibold" style={{ color: w.tool ? undefined : w.c }}>
                    {tr(w.name[0], w.name[1])}
                  </span>{' '}
                  <span className="text-black/70">{tr(f.text[0], f.text[1])}</span>
                </span>
              </motion.li>
            );
          })}
          {n <= FEED.length && !reduce && (
            <li className="flex items-center gap-1 pl-7 text-[11px] text-black/35">
              {[0, 1, 2].map((d) => (
                <motion.span key={d} className="h-1 w-1 rounded-full bg-black/35" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1, repeat: Infinity, delay: d * 0.2 }} />
              ))}
            </li>
          )}
        </ol>
      </div>
      {/* where the idea is: tested, and Build waits for it */}
      <div className="border-t border-black/[0.07] px-4 py-3.5 md:px-5">
        <ol className="grid grid-cols-4 gap-2">
          {TRACK.map((st, k) => {
            const done = k < 2;
            const now = k === 2;
            return (
              <li key={k} className="flex flex-col gap-1.5">
                <span className="h-[3px] rounded-full" style={{ background: done ? '#151412' : now ? '#1F9D63' : 'rgba(0,0,0,0.1)' }} />
                <span className={`text-[11.5px] md:text-[12px] ${done ? 'text-black/70' : now ? 'font-semibold text-[#1F7A4F]' : 'text-black/35'}`}>
                  {tr(st[0], st[1])}
                  {k === 3 && <span className="hidden text-black/35 md:inline"> · {tr('waits for the test', 'ينتظر الاختبار')}</span>}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

function Cursor({ c, label }: { c: string; label: string }) {
  return (
    <span className="flex items-start">
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
        <path d="M1 1l11 5-5 1.5L5.5 13z" fill={c} stroke="white" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
      <span className="-ml-0.5 mt-2.5 rounded-full px-1.5 text-[9px] font-semibold leading-[14px] text-white" style={{ background: c }}>
        {label}
      </span>
    </span>
  );
}

/* one claim, three reasons, and the picture of the claim */
function IntroPanel({ i, pos, on }: { i: number; pos: MotionValue<number>; on: boolean }) {
  const { tr } = useLang();
  return (
    <Shell i={i} pos={pos} bg="#F2F0EA" ink="#151412" label={tr('What I bring', 'ما أقدّمه')} className="grid grid-rows-[auto_minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:grid-rows-1 md:gap-12">
      <div className="flex min-w-0 flex-col justify-center">
        <p className="mb-3 text-[15px] font-semibold text-black/55">{tr('What I bring', 'ما أقدّمه')}</p>
        <h3 className="max-w-[18ch] text-[28px] leading-[1.05] md:text-[40px] lg:text-[48px]">{tr('I test ideas with a working prototype before anyone builds them.', 'أختبر الأفكار بنموذج يعمل قبل أن يبنيها أحد.')}</h3>
        <ol className="mt-9 hidden gap-4 md:grid">
          {WHY.map(([h, b], k) => (
            <li key={k} className="border-t border-black/15 pt-3">
              <p className="text-[16px] font-semibold leading-snug md:text-[17px]">{tr(h[0], h[1])}</p>
              <p className="hidden text-[15px] leading-snug text-black/60 md:block">{tr(b[0], b[1])}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="relative flex min-h-0 items-center [@media(max-height:760px)]:max-md:hidden" dir="ltr">
        <LiveSession on={on} />
      </div>
    </Shell>
  );
}

/* Framework 01 · design reviews. A Claude Skill connected to Jira,
   Confluence and the design system runs a first pass before the review;
   every comment says where it came from, and what we decide goes back
   into the Skill. From my "Better design reviews" deck: the example
   screen there is made up, and the results are given without numbers. */
const SOURCES: { tool: Tool; name: string; what: T2 }[] = [
  { tool: 'Jira', name: 'Jira', what: ['The task and its scope', 'المهمة ونطاقها'] },
  { tool: 'Confluence', name: 'Confluence', what: ['The spec and the business reason', 'المواصفات وسبب العمل'] },
  { tool: 'Figma', name: 'Design system', what: ['The components we already have', 'المكوّنات الموجودة لدينا'] },
];
const COMMENTS: { kind: T2; text: T2; c: string }[] = [
  { kind: ['Requirement', 'متطلب'], text: ['Show the 15 SAR fee before they confirm', 'أظهر رسوم 15 ريالًا قبل التأكيد'], c: '#0052CC' },
  { kind: ['Guideline', 'إرشاد'], text: ['“Proceed” doesn’t say what happens', '«متابعة» لا تقول ما الذي سيحدث'], c: '#7B3FE4' },
  { kind: ['Suggestion', 'اقتراح'], text: ['Show when the money arrives. Open to challenge', 'أظهر موعد وصول المال. قابل للنقاش'], c: '#C2410C' },
];
function ReviewDiagram({ on }: { on: boolean }) {
  const { tr } = useLang();
  const reduce = useReducedMotion();
  /* 0 sources · 1 the Skill · 2 first pass · 3 review · 4 back into the Skill */
  const [step, setStep] = useState(reduce ? 4 : -1);
  useEffect(() => {
    if (reduce || !on) return;
    setStep(0);
    const t = setInterval(() => setStep((k) => (k + 1) % 6), 1300);
    return () => clearInterval(t);
  }, [on, reduce]);
  const lit = (k: number) => !!reduce || step >= k;
  const fade = (k: number) => ({ initial: false as const, animate: { opacity: lit(k) ? 1 : 0.18, y: lit(k) ? 0 : 6 }, transition: { duration: 0.5, ease: EASE } });
  const Line = ({ k }: { k: number }) => (
    <div className="mx-auto h-4 w-0.5 overflow-hidden rounded bg-[#0B1A3D]/15 md:h-5">
      <motion.div initial={false} animate={{ scaleY: lit(k) ? 1 : 0 }} transition={{ duration: 0.45, ease: EASE }} className="h-full w-full origin-top bg-[#0B1A3D]" />
    </div>
  );
  return (
    <div className="relative w-full max-w-[540px] pe-7 text-[#0B1A3D]">
      <div className="mb-2 hidden overflow-hidden rounded-[12px] bg-white/70 md:block">
        <SessionBar on={on} label={tr('Review Skill', 'مهارة المراجعة')} what={tr(['Reading the sources', 'Claude, the Skill', 'Writing the first pass', 'Review together', 'Updating the Skill', 'Updating the Skill'][Math.max(0, step)], ['قراءة المصادر', 'المهارة', 'كتابة المراجعة الأولى', 'نراجع معًا', 'تحديث المهارة', 'تحديث المهارة'][Math.max(0, step)])} start={5} />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {SOURCES.map((sc) => (
          <motion.div key={sc.name} {...fade(0)} className="rounded-[14px] bg-white p-2.5 shadow-[0_12px_24px_-16px_rgba(11,26,61,0.5)]">
            <div className="flex items-center gap-1.5">
              <Mark tool={sc.tool} size={20} />
              <span className="truncate text-[12px] font-semibold md:text-[13px]">{sc.name}</span>
              <span className="ms-auto hidden md:inline">
                <Tick on={lit(0)} c="#0B1A3D" />
              </span>
            </div>
            <p className="mt-1 hidden text-[11px] leading-snug text-black/60 md:block">{tr(sc.what[0], sc.what[1])}</p>
          </motion.div>
        ))}
      </div>
      <Line k={1} />
      <motion.div
        initial={false}
        animate={{ opacity: lit(1) ? 1 : 0.18, boxShadow: step === 4 ? '0 0 0 3px #D97757' : '0 0 0 0px #D97757' }}
        transition={{ duration: 0.5, ease: EASE }}
        className="relative rounded-[16px] bg-[#0B1A3D] p-3 text-white md:p-3.5"
      >
        <div className="flex items-center gap-2">
          <Mark tool="Claude" size={24} />
          <span className="text-[13.5px] font-semibold md:text-[15px]">{tr('The review Skill', 'مهارة المراجعة')}</span>
        </div>
        <p className="mt-1 text-[11.5px] text-white/65 md:text-[12.5px]">{tr('It also knows our product, writing style and visual direction', 'وتعرف أيضًا منتجنا وأسلوب الكتابة والاتجاه البصري')}</p>
      </motion.div>
      <Line k={2} />
      <motion.div {...fade(2)} className="rounded-[16px] bg-white p-2.5 shadow-[0_12px_24px_-16px_rgba(11,26,61,0.5)] md:p-3">
        <p className="mb-1.5 text-[11.5px] font-semibold text-black/50 md:text-[12px]">{tr('First pass, before we meet', 'المراجعة الأولى، قبل أن نجتمع')}</p>
        <ul className="grid gap-1.5">
          {COMMENTS.map((cm, k) => (
            <motion.li
              key={k}
              initial={false}
              animate={{ opacity: lit(2) ? 1 : 0, x: lit(2) ? 0 : -8 }}
              transition={{ duration: 0.45, ease: EASE, delay: lit(2) && !reduce && step === 2 ? k * 0.15 : 0 }}
              className="flex items-start gap-2 text-[11.5px] leading-snug md:text-[12.5px]"
            >
              <span className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold text-white md:text-[11px]" style={{ background: cm.c }}>
                {tr(cm.kind[0], cm.kind[1])}
              </span>
              <span>{tr(cm.text[0], cm.text[1])}</span>
            </motion.li>
          ))}
        </ul>
      </motion.div>
      <Line k={3} />
      <div className="grid grid-cols-2 gap-2">
        <motion.div {...fade(3)} className="rounded-[14px] bg-white px-3 py-2 text-[12px] font-semibold md:text-[13px]">
          {tr('Review together', 'نراجع معًا')}
          <span className="block text-[11px] font-normal text-black/55 md:text-[11.5px]">{tr('Only the open trade-offs', 'المفاضلات المفتوحة فقط')}</span>
        </motion.div>
        <motion.div {...fade(4)} className="rounded-[14px] bg-[#D97757] px-3 py-2 text-[12px] font-semibold text-[#1E0F08] md:text-[13px]">
          {tr('Update the Skill', 'نحدّث المهارة')}
          <span className="block text-[11px] font-normal text-[#1E0F08]/75 md:text-[11.5px]">{tr('What we decided, and why', 'ما قررناه، ولماذا')}</span>
        </motion.div>
      </div>
      {/* the loop: what we decide goes back into the Skill */}
      <motion.div
        aria-hidden
        initial={false}
        animate={{ opacity: lit(4) ? 1 : 0.15 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="pointer-events-none absolute bottom-[22px] end-0 top-[86px] w-5 rounded-e-[12px] border-y-2 border-e-2 border-[#D97757] md:top-[146px]"
      />
    </div>
  );
}

function ReviewPanel({ i, pos, on }: { i: number; pos: MotionValue<number>; on: boolean }) {
  const { tr } = useLang();
  const RESULTS: T2[] = [
    ['Fewer review meetings', 'اجتماعات مراجعة أقل'],
    ['Fewer repeated comments', 'تعليقات مكررة أقل'],
    ['Meetings spent on trade-offs', 'اجتماعات للمفاضلات'],
  ];
  return (
    <Shell i={i} pos={pos} bg="#DCE6FF" ink="#0B1A3D" label={tr('Framework 01: design reviews', 'الإطار 01: مراجعات التصميم')} className="grid grid-rows-[auto_minmax(0,1fr)] gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:grid-rows-1 md:gap-8">
      <div className="flex min-w-0 flex-col justify-center">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 md:mb-4">
          <span className="text-[15px] font-semibold">{tr('Framework 01 · Design reviews', 'الإطار 01 · مراجعات التصميم')}</span>
          <span className="flex -space-x-1.5">
            {(['Jira', 'Confluence', 'Figma', 'Claude'] as Tool[]).map((t) => (
              <Mark key={t} tool={t} size={22} ring="#DCE6FF" />
            ))}
          </span>
        </div>
        <h3 className="max-w-[18ch] text-[26px] leading-[1.06] md:text-[38px] lg:text-[44px]">{tr('Design reviews that start with the basics already checked', 'مراجعات تصميم تبدأ والأساسيات مُراجعة مسبقًا')}</h3>
        <p className="mt-4 hidden max-w-[46ch] text-[16px] leading-relaxed text-[#0B1A3D]/80 md:block">
          {tr(
            'I connected a Claude Skill to Jira, Confluence and our design system. Designers run a first pass before we meet, and every comment says where it came from: a requirement, a guideline, or a suggestion anyone can challenge.',
            'ربطت مهارة Claude بـ Jira وConfluence ونظام التصميم. يجري المصممون مراجعة أولى قبل أن نجتمع، وكل تعليق يوضح مصدره: متطلب، أو إرشاد، أو اقتراح يمكن لأي أحد مناقشته.',
          )}
        </p>
        <ul className="mt-4 hidden flex-wrap gap-2 md:flex">
          {RESULTS.map((rs) => (
            <li key={rs[0]} className="rounded-full bg-[#0B1A3D] px-3 py-1.5 text-[13px] font-semibold text-white">{tr(rs[0], rs[1])}</li>
          ))}
        </ul>
      </div>
      <div className="relative flex min-h-0 items-center justify-center" aria-hidden dir="ltr">
        <ReviewDiagram on={on} />
      </div>
    </Shell>
  );
}

/* 06 · the proof: this site */
function ProofPanel({ i, pos, on }: { i: number; pos: MotionValue<number>; on: boolean }) {
  const { tr } = useLang();
  return (
    <Shell i={i} pos={pos} bg="#2563EB" ink="#FFFFFF" label={tr('The proof: this site', 'الدليل: هذا الموقع')} className="grid grid-rows-[auto_minmax(0,1fr)] gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:grid-rows-1 md:gap-8">
      <div className="flex min-w-0 flex-col justify-center">
        <div className="mb-3 flex items-center gap-3 md:mb-4">
          <span className="text-[15px] font-semibold">{tr('The proof', 'الدليل')}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 py-1 pe-2.5 ps-1 text-[12.5px] font-medium">
            <Mark tool="Claude Code" size={20} />
            Claude Code
          </span>
        </div>
        <h3 className="max-w-[18ch] text-[26px] leading-[1.06] md:text-[38px] lg:text-[44px]">{tr('This website is the proof', 'هذا الموقع هو الدليل')}</h3>
        <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-white/90 md:text-[17px]">
          {tr(
            'I designed and built deeb.design with Claude Code: React, TypeScript, English and Arabic. I set the direction, review every change and test it on a phone before it goes live.',
            'صممت deeb.design وبنيته مع Claude Code: React وTypeScript، بالعربية والإنجليزية. أحدد الاتجاه، وأراجع كل تغيير وأجرّبه على الهاتف قبل نشره.',
          )}
        </p>
      </div>
      <div className="relative min-h-0" aria-hidden dir="ltr">
        <div className="absolute inset-0 flex items-center justify-center">
          <SiteProof on={on} />
        </div>
      </div>
    </Shell>
  );
}

/* 06 · the rules, and the next step */
function RulesPanel({ i, pos }: { i: number; pos: MotionValue<number> }) {
  const { tr } = useLang();
  return (
    <Shell i={i} pos={pos} bg="#151412" ink="#FFFFFF" label={tr('What I never hand to AI', 'ما لا أسلّمه للذكاء الاصطناعي أبدًا')} className="grid content-center gap-6 ring-1 ring-white/15 md:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] md:gap-10">
      <div className="flex flex-col justify-center">
        <h3 className="max-w-[14ch] text-[26px] leading-[1.06] md:text-[38px] lg:text-[44px]">{tr('What I never hand to AI', 'ما لا أسلّمه للذكاء الاصطناعي أبدًا')}</h3>
        <p className="mt-3 max-w-[36ch] text-[15px] text-white/65 md:text-[16px]">{tr('AI makes me faster. It doesn’t change who is accountable for the work.', 'الذكاء الاصطناعي يجعلني أسرع، لكنه لا يغيّر من يتحمّل مسؤولية العمل.')}</p>
        <a href={CV} target="_blank" rel="noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-white px-5 text-[15px] font-semibold text-black">
          {tr('Download my CV', 'حمّل سيرتي الذاتية')}
        </a>
      </div>
      <ol className="grid content-center gap-x-8 gap-y-4 sm:grid-cols-2">
        {RULES.map((rl, k) => (
          <li key={k} className="flex gap-3 border-t border-white/15 pt-4">
            <span className="mt-[4px] h-3.5 w-3.5 shrink-0 rotate-45 rounded-[3px] bg-white" aria-hidden />
            <p className="text-[15px] font-medium leading-snug md:text-[17px]">{tr(rl[0], rl[1])}</p>
          </li>
        ))}
      </ol>
    </Shell>
  );
}

function Stage({ onOpen }: { onOpen?: (id: string) => void }) {
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const n = STOPS.length + 4;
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
    <div ref={wrap} className="relative" style={{ height: `${n * 85 + 20}svh` }}>
      <div ref={view} className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-3 pt-[76px] md:pb-5 md:pt-[84px]" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
        {/* the track: scrolling down moves it sideways */}
        <motion.div ref={track} dir="ltr" className="flex min-h-0 flex-1 gap-4 md:gap-6" style={{ x, paddingLeft: span.pad, paddingRight: span.pad }}>
          <IntroPanel i={0} pos={pos} on={at === 0} />
          {STOPS.map((s, k) => (
            <Panel key={s.id} stop={s} i={k + 1} n={n} pos={pos} on={k + 1 === at} onOpen={onOpen} />
          ))}
          <ReviewPanel i={n - 3} pos={pos} on={at === n - 3} />
          <ProofPanel i={n - 2} pos={pos} on={at === n - 2} />
          <RulesPanel i={n - 1} pos={pos} />
        </motion.div>
        <div className="mt-4 md:mt-5">
          <DiamondMap pos={pos} at={at} last={n - 1} onGo={go} />
        </div>
      </div>
    </div>
  );
}

export function AIWorkflow({ onOpen }: { onOpen?: (id: string) => void }) {
  const { tr } = useLang();
  return (
    <div className="relative w-full pb-24">
      <div className="mx-auto mb-10 max-w-[1320px] px-4 md:px-8" role="separator" aria-hidden>
        <div className="mb-24 h-px w-full bg-white/10" />
      </div>
      <SectionHeader
        title={tr('How I design', 'كيف أصمم')}
        flourish={tr('with AI.', 'مع الذكاء الاصطناعي.')}
        subtitle={tr(
          'I use Claude, ChatGPT and Claude Code to test ideas sooner and run faster design reviews. Every decision is still mine. Scroll sideways through the workflow, a framework I built for my team, and the proof.',
          'أستخدم Claude وChatGPT وClaude Code لأختبر الأفكار أسرع وأدير مراجعات تصميم أسرع. وكل قرار يبقى لي. مرّر لترى طريقة العمل، وإطارًا بنيته لفريقي، والدليل.',
        )}
        maxWidth={1120}
        marginBottom={40}
      />
      <Stage onOpen={onOpen} />
    </div>
  );
}
