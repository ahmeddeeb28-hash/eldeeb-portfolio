import { motion, useInView, useReducedMotion } from 'motion/react';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useLang } from '../lib/i18n';
import { SectionHeader } from './SectionHeader';
import { IPhone } from './IPhone';
import { BrandMark } from './BrandMarks';
import { SaryPhone } from './case-studies/sary/SaryPhone';
import { FreshPhone, type PhoneState } from './case-studies/fresh/FreshPhone';

/* ── AI drafts, I decide ────────────────────────────
   Written for a design manager skimming the page: one claim, three
   proofs from my own work, where AI stops, and the rules I keep.
   The claim comes from my CV: I use Claude and Claude Code to build
   working prototypes and front-end, so ideas get validated faster.
   No invented numbers; the session shown is labelled as an example,
   and the commits listed are real ones from this site's history. */

type Tool = 'Claude' | 'ChatGPT' | 'Figma' | 'Claude Code';
type T2 = [string, string];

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
      <div className="h-[92%]" style={{ aspectRatio: '1350 / 2760' }}>
        <PhoneFit>{(w) => <IPhone width={w}>{(sw) => <FreshPhone device state={st} progress={st === 'placing' ? prog : st === 'edit-address' ? 0.38 : 1} width={sw} />}</IPhone>}</PhoneFit>
      </div>
    </div>
  );
}

/* the edge cases, with the phone */
function EdgeProof({ on }: { on: boolean }) {
  return <EdgeVisual on={on} />;
}

/* 03 · this site: real commits, reviewed and pushed by me */
const COMMITS = [
  'Swap in the new CV and match the site’s numbers to it',
  'Shots: drop the drag cursor, add a scrolling ruler',
  'Sampo: scroll scene, page colour bands and focus-in headlines',
  ];
function SiteProof({ on }: { on: boolean }) {
  return (
    <div className="w-full max-w-[460px] overflow-hidden rounded-[16px] bg-[#0E0E0D] font-mono text-[12px] leading-relaxed text-white/80 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-[11px] text-white/45">
        <span>git log · eldeeb-portfolio</span>
        <span>React · TypeScript</span>
      </div>
      <div className="grid gap-1.5 p-4">
        <Lines
          on={on}
          step={0.18}
          items={[
            ...COMMITS.map((c) => (
              <p key={c}>
                <span className="text-[#F5B83D]">●</span> {c}
              </p>
            )),
            <p key="n" className="pt-1 text-white/50">Over 300 commits, English and Arabic, each one reviewed by me before it went live.</p>,
          ]}
        />
      </div>
    </div>
  );
}

type Proof = { id: string; n: string; title: T2; body: T2; tools: Tool[]; link?: { id: string; label: T2 }; bg: string; ink: string; Visual: (p: { on: boolean }) => ReactNode };
const PROOFS: Proof[] = [
  {
    id: 'proto',
    n: '01',
    title: ['You see it working, not described', 'ترى الفكرة تعمل، لا مجرد وصف'],
    body: [
      'I build the risky flows as coded prototypes with Claude Code: real timers, real states, on a real phone. Ideas get tested before anyone commits to them.',
      'أبني التدفقات الحساسة كنماذج مبرمجة مع Claude Code: مؤقتات وحالات حقيقية على هاتف حقيقي. تُختبر الفكرة قبل أن يلتزم بها أحد.',
    ],
    tools: ['Claude Code'],
    link: { id: 'fresh-order-placed', label: ['See the fresh case', 'شاهد دراسة fresh'] },
    bg: '#F5B83D',
    ink: '#1F1503',
    Visual: ProtoVisual,
  },
  {
    id: 'edges',
    n: '02',
    title: ['Hard cases caught before handoff', 'الحالات الصعبة تُكتشف قبل التسليم'],
    body: [
      'I ask AI to break my layouts with awkward data: long Arabic names, price changes, missing items. Engineering gets every state, not surprises.',
      'أطلب من الذكاء الاصطناعي أن يكسر تصاميمي ببيانات صعبة: أسماء عربية طويلة، تغيّر الأسعار، منتجات ناقصة. يستلم المهندسون كل الحالات بلا مفاجآت.',
    ],
    tools: ['Figma', 'Claude'],
    link: { id: 'sary-repeat-customers', label: ['See the Sary case', 'شاهد دراسة ساري'] },
    bg: '#7B3FE4',
    ink: '#FFFFFF',
    Visual: EdgeProof,
  },
  {
    id: 'site',
    n: '03',
    title: ['This site is the proof', 'هذا الموقع هو الدليل'],
    body: [
      'I designed and built deeb.design with Claude Code. I set the direction, review every change and test it on a phone before it goes live.',
      'صممت deeb.design وبنيته مع Claude Code. أحدد الاتجاه، وأراجع كل تغيير وأجرّبه على الهاتف قبل نشره.',
    ],
    tools: ['Claude Code'],
    bg: '#2563EB',
    ink: '#FFFFFF',
    Visual: SiteProof,
  },
];

function ProofCard({ p, onOpen }: { p: Proof; onOpen?: (id: string) => void }) {
  const { tr, isAr } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { amount: 0.45 });
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (on) setSeen(true);
  }, [on]);
  const light = p.ink === '#FFFFFF';
  const V = p.Visual;
  return (
    <article ref={ref} dir={isAr ? 'rtl' : 'ltr'} className="flex flex-col overflow-hidden rounded-[28px] md:rounded-[32px]" style={{ background: p.bg, color: p.ink }}>
      <div className="flex-1 p-6 md:p-8">
        <div className="mb-4 flex items-center gap-3">
          <span className="text-[15px] font-semibold tabular-nums opacity-70">{p.n}</span>
          <span className="flex -space-x-1.5">
            {p.tools.map((t) => (
              <BrandMark key={t} tool={t} size={26} />
            ))}
          </span>
        </div>
        <h3 className="text-[26px] leading-[1.08] md:text-[30px]">{tr(p.title[0], p.title[1])}</h3>
        <p className="mt-3 text-[15px] leading-relaxed md:text-[16px]" style={{ opacity: light ? 0.9 : 0.82 }}>
          {tr(p.body[0], p.body[1])}
        </p>
        {p.link && onOpen && (
          <button type="button" onClick={() => onOpen(p.link!.id)} className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold underline decoration-2 underline-offset-4">
            {tr(p.link.label[0], p.link.label[1])} <span aria-hidden>{isAr ? '←' : '→'}</span>
          </button>
        )}
      </div>
      <div className="relative h-[380px] shrink-0 md:h-[420px]" aria-hidden dir="ltr">
        <Seen.Provider value={seen && !on}>
          <div className="absolute inset-x-5 bottom-6 top-0 flex items-center justify-center">
            <V on={on || seen} />
          </div>
        </Seen.Provider>
      </div>
    </article>
  );
}

/* where AI helps in each stage, and where it stops */
const STAGES: { stage: T2; tools: Tool[]; ai: T2; me: T2; c: string }[] = [
  { stage: ['Discover', 'الاستكشاف'], tools: ['Claude'], ai: ['Finds the assumptions in a brief', 'يكشف الافتراضات في الموجز'], me: ['Which questions are worth a user’s time', 'أي الأسئلة تستحق وقت المستخدم'], c: '#E8835F' },
  { stage: ['Define', 'التحديد'], tools: ['ChatGPT'], ai: ['Groups research notes into themes', 'يجمع ملاحظات البحث في محاور'], me: ['Every theme traced back to what people said', 'كل محور أعود به إلى ما قاله الناس'], c: '#19B98C' },
  { stage: ['Develop', 'التطوير'], tools: ['Figma', 'Claude'], ai: ['Stress-tests layouts with awkward data', 'يختبر التصاميم ببيانات صعبة'], me: ['Hierarchy, taste and the design system', 'التسلسل والذوق ونظام التصميم'], c: '#A57BFF' },
  { stage: ['Deliver', 'التسليم'], tools: ['Claude Code'], ai: ['Writes the prototype and front-end code', 'يكتب كود النموذج والواجهة'], me: ['Reviewing every change, testing on a phone', 'مراجعة كل تغيير وتجربته على الهاتف'], c: '#F5B83D' },
];

const RULES: T2[] = [
  ['Company and user data stay out of tools the company hasn’t approved.', 'بيانات الشركة والمستخدمين لا تدخل أدوات لم تعتمدها الشركة.'],
  ['No research finding without the quote behind it.', 'لا نتيجة بحثية بلا اقتباس يدعمها.'],
  ['No code goes live without my review.', 'لا كود يُنشر دون مراجعتي.'],
  ['The design decision is never handed to a tool.', 'قرار التصميم لا يُسلَّم لأداة أبدًا.'],
];

export function AIWorkflow({ onOpen }: { onOpen?: (id: string) => void }) {
  const { tr, isAr } = useLang();
  return (
    <div className="relative w-full pb-24" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div className="mx-auto mb-10 max-w-[1320px] px-4 md:px-8" role="separator" aria-hidden>
        <div className="mb-24 h-px w-full bg-white/10" />
      </div>
      <SectionHeader
        title={tr('Ideas tested sooner.', 'أفكار تُختبر أسرع.')}
        flourish={tr('Decisions still mine.', 'والقرار يبقى لي.')}
        subtitle={tr(
          'I use Claude and Claude Code to get from idea to something people can try, faster. Here is what that gives a team, where AI stops, and the rules I hold myself to.',
          'أستخدم Claude وClaude Code لأصل من الفكرة إلى شيء يجرّبه الناس بشكل أسرع. إليك ما يقدّمه ذلك للفريق، وأين يتوقف الذكاء الاصطناعي، والقواعد التي ألتزم بها.',
        )}
        maxWidth={1120}
        marginBottom={48}
      />
      <div className="mx-auto max-w-[1320px] px-4 md:px-8" dir={isAr ? 'rtl' : 'ltr'}>
        {/* what a team gets: three proofs from my own work */}
        <h3 className="mb-5 text-[20px] text-white md:text-[24px]">{tr('What it gives your team', 'ما يقدّمه لفريقك')}</h3>
        <div className="grid gap-4 md:gap-5 lg:grid-cols-3">
          {PROOFS.map((p) => (
            <ProofCard key={p.id} p={p} onOpen={onOpen} />
          ))}
        </div>

        {/* where AI helps, and where it stops */}
        <h3 className="mb-2 mt-20 text-[20px] text-white md:text-[24px]">{tr('Where AI helps, and where it stops', 'أين يساعد الذكاء الاصطناعي، وأين يتوقف')}</h3>
        <p className="mb-6 max-w-[60ch] text-[15px] text-white/60">{tr('The four stages of the Double Diamond. In each one AI drafts, and one call stays mine.', 'المراحل الأربع للماسة المزدوجة. في كل منها يقترح الذكاء الاصطناعي، ويبقى قرار واحد لي.')}</p>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STAGES.map((s, i) => (
            <li key={s.stage[0]} className="rounded-[24px] bg-white/[0.05] p-5 ring-1 ring-white/10">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-[15px] font-semibold" style={{ color: s.c }}>
                  {String(i + 1).padStart(2, '0')} · {tr(s.stage[0], s.stage[1])}
                </span>
                <span className="flex -space-x-1.5">
                  {s.tools.map((t) => (
                    <BrandMark key={t} tool={t} size={26} />
                  ))}
                </span>
              </div>
              <p className="text-[13px] text-white/50">{tr('AI drafts', 'الذكاء الاصطناعي يقترح')}</p>
              <p className="mt-1 text-[15px] leading-snug text-white/85">{tr(s.ai[0], s.ai[1])}</p>
              <div className="my-4 h-px bg-white/10" />
              <p className="text-[13px] font-semibold" style={{ color: s.c }}>{tr('I decide', 'أنا أقرر')}</p>
              <p className="mt-1 text-[15px] font-semibold leading-snug text-white">{tr(s.me[0], s.me[1])}</p>
            </li>
          ))}
        </ol>

        {/* the rules: what a manager would want to know before trusting it */}
        <div className="mt-20 grid gap-8 rounded-[28px] bg-[#F2F0EA] p-6 text-[#151412] md:p-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <div>
            <h3 className="text-[26px] leading-[1.08] md:text-[34px]">{tr('What I never hand over', 'ما لا أسلّمه أبدًا')}</h3>
            <p className="mt-3 max-w-[40ch] text-[15px] text-black/60">{tr('AI makes me faster. It doesn’t change who is accountable for the work.', 'الذكاء الاصطناعي يجعلني أسرع، لكنه لا يغيّر من يتحمّل مسؤولية العمل.')}</p>
          </div>
          <ol className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {RULES.map((r, i) => (
              <li key={i} className="flex gap-3 border-t border-black/10 pt-4">
                <span className="mt-[3px] h-3.5 w-3.5 shrink-0 rotate-45 rounded-[3px] bg-[#151412]" aria-hidden />
                <p className="text-[16px] font-medium leading-snug">{tr(r[0], r[1])}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
