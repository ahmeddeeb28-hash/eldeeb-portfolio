import { AnimatePresence, motion, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { scrollPageTo } from '../../lib/homeScroll';
import { useLang } from '../../lib/i18n';
import { BrandMark, type Brand } from '../BrandMarks';
import { SectionHeader } from '../SectionHeader';
import { LiveContext, MotionToggle } from '../case-studies/_shared/Live';
import { useMedia } from '../case-studies/_shared/ScrollStory';
import { LeftOffBoard } from '../case-studies/sampo/ProblemStory';
import { PromptBoard, SuccessBoard, TestingBoard } from '../case-studies/sampo/ProcessStory';
import { DesktopFrame, PreviewView, type ModeId } from '../case-studies/sampo/SampoUI';
import { AlignCanvas } from './AlignCanvas';
import { HeroSpace } from './HeroSpace';
import { clamp01, useActive, useStill, useTrack } from './scenes';

/* ── How I decide what to build with AI ──────────────
   Under the case studies, in three parts:
   1. Design thinking, product thinking and AI, one world each. They line up
      as you scroll, and the idea worth building is where they meet.
   2. The same three on one real product, Sampo AI, from the problem to what
      testing changed. Every line and board comes from that case study.
   3. Results from the CV, where AI works with me today, and what it never
      decides. Gold is the only colour. */

type T2 = [string, string];
const GOLD = '#F2BE6E';
const EASE = [0.22, 1, 0.36, 1] as const;

const WORLDS: { name: T2; ask: T2 }[] = [
  { name: ['Design thinking', 'التفكير التصميمي'], ask: ['What are people really struggling with?', 'ما الذي يعاني منه الناس فعلًا؟'] },
  { name: ['Product thinking', 'التفكير في المنتج'], ask: ['Is it worth solving, and how will we know it worked?', 'هل يستحق الحل، وكيف سنعرف أنه نجح؟'] },
  { name: ['AI', 'الذكاء الاصطناعي'], ask: ['How soon can people try it?', 'متى يستطيع الناس تجربته؟'] },
];
const MEET: [T2, T2] = [
  ['I build the idea where all three meet.', 'أبني الفكرة التي يلتقي عندها الثلاثة.'],
  ['A real problem, a result we can measure, and something people can try.', 'مشكلة حقيقية، ونتيجة يمكن قياسها، وشيء يستطيع الناس تجربته.'],
];

function Header() {
  const { tr } = useLang();
  return (
    <SectionHeader
      title={tr('How I decide what to build', 'كيف أقرر ما نبنيه')}
      flourish={tr('with AI.', 'مع الذكاء الاصطناعي.')}
      subtitle={tr('AI makes building faster. Choosing the right thing to build is still the hard part, and that’s my job.', 'الذكاء الاصطناعي يسرّع البناء. لكن اختيار ما يستحق البناء يبقى الجزء الأصعب، وهذا عملي.')}
      maxWidth={1120}
      marginBottom={0}
    />
  );
}

/* a plain stone sphere, until the canvas is ready or when there isn't one */
const STONE = 'radial-gradient(circle at 32% 26%, #d5cdc3 0%, #8a837b 34%, #2b2826 72%, #0d0c0b 100%)';

function Worlds() {
  const { tr } = useLang();
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const p = useTrack(track);
  const [ready, setReady] = useState(false);
  const words = useTransform(p, (v) => 1 - clamp01((v - 0.14) / 0.14));
  const head = useTransform(p, (v) => 1 - clamp01((v - 0.26) / 0.16));
  const meet = useTransform(p, (v) => clamp01((v - 0.76) / 0.14));
  const meetY = useTransform(meet, [0, 1], [18, 0]);
  return (
    <div ref={track} className="relative h-[240svh]">
      <div ref={stage} className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-8 pt-[92px] md:pb-12 md:pt-[112px]">
        <HeroSpace still={false} />
        <AlignCanvas stage={stage} p={p} onReady={setReady} />
        <motion.div className="relative" style={{ opacity: head }}>
          <Header />
        </motion.div>
        <ul className="relative mx-auto grid min-h-0 w-full max-w-[1180px] flex-1 content-evenly gap-4 px-6 md:grid-cols-3 md:content-center md:gap-10 md:px-10">
          {WORLDS.map((w) => (
            <li key={w.name[0]} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5 md:grid-cols-1 md:content-start md:justify-items-center md:gap-9 md:text-center">
              <motion.span aria-hidden data-world className="block aspect-square w-[min(23vw,12svh)] rounded-full md:w-[min(17vw,27svh)]" style={{ background: ready ? undefined : STONE, opacity: ready ? 1 : words }} />
              <motion.div style={{ opacity: words }}>
                <h3 className="text-[22px] font-semibold leading-tight text-white md:text-[28px]">{tr(...w.name)}</h3>
                <p className="mt-1.5 max-w-[26ch] text-[16px] leading-snug text-white/70 md:mx-auto md:mt-2 md:text-[18px]">{tr(...w.ask)}</p>
              </motion.div>
            </li>
          ))}
        </ul>
        {/* where they meet: the words sit on the dark face of the eclipse */}
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div data-meet className="relative grid aspect-square w-[min(84vw,64svh)] place-items-center rounded-full [container-type:inline-size]">
            {!ready && <motion.span aria-hidden className="absolute inset-0 rounded-full bg-[#070605]" style={{ opacity: meet, boxShadow: `0 0 3px 1px ${GOLD}, 0 0 90px 10px rgba(242,190,110,0.45)` }} />}
            <motion.div className="relative w-[78%] text-center" style={{ opacity: meet, y: meetY }}>
              <p className="text-balance font-semibold leading-[1.06] tracking-[-0.035em]" style={{ color: GOLD, fontSize: 'clamp(24px, 9.4cqw, 60px)' }}>
                {tr(...MEET[0])}
              </p>
              <p className="mx-auto mt-4 max-w-[32ch] text-balance text-[16px] leading-snug text-white/80 md:mt-5 md:text-[19px]">{tr(...MEET[1])}</p>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* the prototype itself, with the modes being tried one after another */
function Prototype({ on }: { on: boolean }) {
  const order: ModeId[] = ['balanced', 'careful', 'high'];
  const [k, setK] = useState(0);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setK((x) => (x + 1) % order.length), 2400);
    return () => clearInterval(t);
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div inert className="grid h-full w-full grid-cols-[100%] place-items-center bg-[#F6F5FB] p-7" aria-label="The Sampo AI prototype: three pricing modes, each previewed before anything goes live." role="img">
      {/* as large as the panel allows: the frame is 1180 by 870 */}
      <div className="grid h-full w-full place-items-center [container-type:size]">
        <div style={{ width: 'min(100cqw, 135.6cqh)' }}>
          <DesktopFrame canvasH={830}>
            <PreviewView selected={order[k]} stage="preview" interactive={false} />
          </DesktopFrame>
        </div>
      </div>
    </div>
  );
}

type Step = { lens: T2; title: T2; text: T2; tool?: Brand };
const STEPS: Step[] = [
  {
    lens: ['Design thinking', 'التفكير التصميمي'],
    title: ['Find the real problem', 'إيجاد المشكلة الحقيقية'],
    text: ['The AI pricing engine worked, but few merchants turned it on. They couldn’t see what it would do to their prices.', 'محرك التسعير كان يعمل، لكن قلة من التجار شغّلوه. لم يكونوا يرون ما سيفعله بأسعارهم.'],
  },
  {
    lens: ['Product thinking', 'التفكير في المنتج'],
    title: ['Agree what success means', 'الاتفاق على معنى النجاح'],
    text: ['Before any screen was final, we chose what to measure: do merchants start, how fast, and do they keep it on.', 'قبل اعتماد أي شاشة، اخترنا ما نقيسه: هل يبدأ التجار، وبأي سرعة، وهل يُبقونه مفعّلًا.'],
  },
  {
    lens: ['AI', 'الذكاء الاصطناعي'],
    title: ['Make it something people can use', 'تحويله إلى شيء يُستخدم'],
    text: ['I built the prototype with Claude. Merchants can compare three modes and preview each one before prices change.', 'بنيت النموذج مع Claude. يقارن التاجر بين ثلاثة أوضاع ويعاين كلًّا منها قبل أن تتغير الأسعار.'],
    tool: 'Claude',
  },
  {
    lens: ['Measure', 'القياس'],
    title: ['Test it, then fix it', 'اختباره ثم إصلاحه'],
    text: ['Every finding became a fix. In the pilot, the dashboards were used more and setup got easier.', 'كل ملاحظة تحولت إلى إصلاح. وفي التجربة الأولية زاد استخدام لوحات البيانات وصار الإعداد أسهل.'],
  },
];
const N = STEPS.length;

/* the boards are drawn for a smaller panel, so the big one shows them larger */
const Large = ({ k, children }: { k: number; children: ReactNode }) => (
  <div style={{ width: `${100 / k}%`, height: `${100 / k}%`, transform: `scale(${k})`, transformOrigin: '0 0' }}>{children}</div>
);

const board = (i: number, wide: boolean, on: boolean): ReactNode => {
  if (i === 2 && wide) return <Prototype on={on} />;
  const b = [<LeftOffBoard key="a" />, <SuccessBoard key="b" />, <PromptBoard key="c" />, <TestingBoard key="d" />][i];
  return <Large k={wide ? [1.4, 1.12, 1, 1.25][i] : i === 2 ? 0.85 : 1}>{b}</Large>;
};

const CASE = 'sampo-ai-pricing';
function CaseLink({ onOpen }: { onOpen?: (id: string) => void }) {
  const { tr, isAr } = useLang();
  return (
    <a
      href={`/work/${CASE}`}
      onClick={(e) => {
        if (!onOpen || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        onOpen(CASE);
      }}
      className="inline-flex min-h-11 items-center gap-1.5 text-[16px] font-semibold text-white underline decoration-white/40 decoration-2 underline-offset-4 transition-colors hover:decoration-white"
    >
      {tr('See the Sampo AI case', 'شاهد دراسة Sampo AI')} <span aria-hidden>{isAr ? '←' : '→'}</span>
    </a>
  );
}

function StoryHead() {
  const { tr } = useLang();
  return (
    <h3 className="text-balance text-[clamp(20px,6.3vw,28px)] font-semibold leading-[1.08] tracking-[-0.03em] text-white md:text-[clamp(30px,3vw,44px)]">
      {tr('How that worked on Sampo AI', 'كيف حدث ذلك في Sampo AI')}
      <span className="mt-1 block text-[16px] font-normal leading-snug tracking-normal text-white/65 lg:mt-2 md:text-[18px]">{tr('An AI pricing tool for online stores.', 'أداة تسعير بالذكاء الاصطناعي للمتاجر الإلكترونية.')}</span>
    </h3>
  );
}

function Lens({ s }: { s: Step }) {
  const { tr } = useLang();
  return (
    <span className="flex items-center gap-2 text-[15px] font-semibold" style={{ color: GOLD }}>
      {tr(...s.lens)}
      {s.tool && <BrandMark tool={s.tool} size={20} />}
    </span>
  );
}

function Story({ onOpen }: { onOpen?: (id: string) => void }) {
  const { tr } = useLang();
  const track = useRef<HTMLDivElement>(null);
  const p = useTrack(track);
  const at = useActive(p, N);
  const wide = useMedia('(min-width: 1024px)');
  const roomy = useMedia('(min-width: 640px)');
  const [paused, setPaused] = useState(false);
  const live = useMemo(() => ({ on: true, paused, stacked: false }), [paused]);
  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    scrollPageTo(el.getBoundingClientRect().top + window.scrollY + ((i + 0.4) / N) * (el.offsetHeight - window.innerHeight));
  };
  const s = STEPS[at];
  return (
    <div ref={track} className="relative h-[330svh]">
      <div className="sticky top-0 mx-auto flex h-[100svh] max-w-[1400px] flex-col gap-3 px-5 pb-5 pt-[88px] sm:gap-5 md:px-10 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14 lg:pb-6 lg:pt-[88px]">
        <div className="min-w-0">
          <StoryHead />
          {wide ? (
            <ol className="mt-[clamp(14px,3.4svh,32px)]">
              {STEPS.map((x, i) => {
                const on = i === at;
                return (
                  <li key={x.lens[0]} className="relative border-t border-white/15">
                    <Fill p={p} i={i} />
                    <button type="button" onClick={() => go(i)} aria-current={on ? 'step' : undefined} className="block w-full py-[clamp(9px,1.7svh,16px)] text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                      <span className="block transition-opacity duration-300" style={{ opacity: on ? 1 : 0.7 }}>
                        <Lens s={x} />
                      </span>
                      <span className={`mt-1 block text-[22px] font-semibold leading-tight tracking-[-0.02em] transition-colors duration-300 xl:text-[26px] ${on ? 'text-white' : 'text-white/60'}`}>{tr(...x.title)}</span>
                      <span className="grid transition-[grid-template-rows,opacity] duration-500 ease-out" style={{ gridTemplateRows: on ? '1fr' : '0fr', opacity: on ? 1 : 0 }}>
                        <span className="overflow-hidden">
                          <span className="block max-w-[46ch] pt-2 text-[16px] leading-relaxed text-white/75 xl:text-[17px]">{tr(...x.text)}</span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : (
            <>
              <div className="mt-1 grid grid-cols-4 sm:mt-4 gap-1.5">
                {STEPS.map((x, i) => (
                  <button key={x.lens[0]} type="button" onClick={() => go(i)} aria-current={i === at ? 'step' : undefined} aria-label={`${tr(...x.lens)}: ${tr(...x.title)}`} className="relative h-11">
                    <span className="absolute inset-x-0 top-1/2 h-[3px] rounded-full bg-white/15" />
                    <Fill p={p} i={i} thick />
                  </button>
                ))}
              </div>
              <div className="min-h-[132px] sm:min-h-[128px]" aria-live="off">
                <motion.div key={at} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }}>
                  <Lens s={s} />
                  <p className="mt-1 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-white">{tr(...s.title)}</p>
                  <p className="mt-2 text-[16px] leading-snug text-white/75">{tr(...s.text)}</p>
                </motion.div>
              </div>
            </>
          )}
          <div className="mt-2 flex items-center justify-between gap-4 lg:mt-5">
            <CaseLink onOpen={onOpen} />
            <MotionToggle paused={paused} onToggle={() => setPaused((x) => !x)} />
          </div>
        </div>
        <div dir="ltr" className="relative min-h-0 flex-1 overflow-hidden rounded-[24px] bg-[#F6F5FB] lg:h-[min(74svh,660px)] lg:flex-none lg:rounded-[32px]">
          <LiveContext.Provider value={live}>
            <AnimatePresence initial={false}>
              <motion.div key={`${at}-${roomy}`} className="absolute inset-0" initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: EASE }}>
                {board(at, roomy, !paused)}
              </motion.div>
            </AnimatePresence>
          </LiveContext.Provider>
        </div>
      </div>
    </div>
  );
}

/* the gold line over a step, filled by the scroll */
function Fill({ p, i, thick }: { p: MotionValue<number>; i: number; thick?: boolean }) {
  const { isAr } = useLang();
  const scaleX = useTransform(p, (v) => clamp01(v * N - i));
  return <motion.span aria-hidden className={`absolute inset-x-0 ${thick ? 'top-1/2 h-[3px] rounded-full' : '-top-px h-px'}`} style={{ background: GOLD, scaleX, transformOrigin: isAr ? '100% 50%' : '0% 50%' }} />;
}

/* the CV's own numbers */
const RESULTS: { n: T2; what: T2; where: T2 }[] = [
  { n: ['36%', '36%'], what: ['better order-closure accuracy', 'دقة أعلى في إغلاق الطلبات'], where: ['Delivery operations at Sary', 'عمليات التوصيل في ساري'] },
  { n: ['35%', '35%'], what: ['higher notification open rates', 'معدل فتح أعلى للإشعارات'], where: ['Notifications at Hakbah', 'الإشعارات في هكبة'] },
  { n: ['54% to 80%', '54% إلى 80%'], what: ['property-search relevance', 'دقة نتائج البحث عن العقارات'], where: ['Search at Aqarmap', 'البحث في عقار ماب'] },
];
const TODAY: { t: T2; d: T2; tools: Brand[] }[] = [
  { t: ['Prototypes', 'النماذج'], d: ['Ideas become something people can click before engineering commits to them.', 'تصبح الأفكار شيئًا يمكن تجربته قبل أن يلتزم بها المهندسون.'], tools: ['Claude Code', 'Figma'] },
  { t: ['Design reviews', 'مراجعات التصميم'], d: ['A Claude Skill linked to Jira, Confluence and our design system checks the basics first, so we meet to discuss the trade-offs.', 'مهارة Claude مرتبطة بـ Jira وConfluence ونظام التصميم تراجع الأساسيات أولًا، فنجتمع لمناقشة المفاضلات.'], tools: ['Claude', 'Jira', 'Confluence'] },
  { t: ['This website', 'هذا الموقع'], d: ['I designed and built it with Claude Code, in English and Arabic.', 'صممته وبنيته مع Claude Code، بالعربية والإنجليزية.'], tools: ['Claude Code'] },
];

function Proof() {
  const { tr } = useLang();
  const still = useStill();
  const rise = (i: number) => (still ? {} : { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.3 }, transition: { duration: 0.7, ease: EASE, delay: i * 0.1 } });
  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-28 pt-20 md:px-10 md:pb-36 md:pt-28">
      <h3 className="max-w-[22ch] text-balance text-[30px] font-semibold leading-[1.06] tracking-[-0.035em] text-white md:text-[clamp(36px,4vw,56px)]">{tr('I judge the work by what changed.', 'أحكم على العمل بما تغيّر.')}</h3>
      <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-white/70">{tr('These results come from my earlier product work. What I build with AI has to pass the same test.', 'هذه نتائج من عملي السابق على المنتجات. وما أبنيه بالذكاء الاصطناعي يمر بالاختبار نفسه.')}</p>
      <dl className="mt-10 grid gap-8 md:mt-14 md:grid-cols-3 md:gap-10">
        {RESULTS.map((r, i) => (
          <motion.div key={r.n[0]} {...rise(i)} className="flex flex-col border-t border-white/15 pt-5">
            <dt className="order-2 mt-3 text-[18px] leading-snug text-white">
              {tr(...r.what)}
              <span className="mt-1 block text-[15px] text-white/60">{tr(...r.where)}</span>
            </dt>
            <dd className="whitespace-nowrap font-semibold leading-none tracking-[-0.045em]" style={{ color: GOLD, fontSize: 'clamp(44px, 4.6vw, 72px)' }}>
              {tr(...r.n)}
            </dd>
          </motion.div>
        ))}
      </dl>
      <div className="mt-20 grid gap-8 md:mt-28 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-14">
        <div>
          <h3 className="text-[26px] font-semibold leading-[1.1] tracking-[-0.03em] text-white md:text-[34px]">{tr('Where AI works with me', 'أين يعمل الذكاء الاصطناعي معي')}</h3>
          <p className="mt-4 max-w-[40ch] text-[16px] leading-relaxed text-white/70">{tr('It never makes the design decision. Nothing goes live without my review, and company data stays out of tools the company hasn’t approved.', 'لا يتخذ قرار التصميم أبدًا. لا شيء يُنشر دون مراجعتي، وبيانات الشركة لا تدخل أدوات لم تعتمدها.')}</p>
        </div>
        <ul>
          {TODAY.map((x, i) => (
            <motion.li key={x.t[0]} {...rise(i)} className="grid gap-x-8 gap-y-2 border-t border-white/15 py-5 sm:grid-cols-[minmax(0,3fr)_minmax(0,6fr)_auto] sm:items-start">
              <p className="text-[20px] font-semibold leading-snug text-white">{tr(...x.t)}</p>
              <p className="text-[16px] leading-relaxed text-white/75">{tr(...x.d)}</p>
              <span className="flex -space-x-1.5 sm:w-[68px] sm:justify-end rtl:space-x-reverse">
                {x.tools.map((t) => (
                  <BrandMark key={t} tool={t} size={28} ring="#000" />
                ))}
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const STILL_BOARDS = [<LeftOffBoard key="a" />, <SuccessBoard key="b" />, <PromptBoard key="c" />, <TestingBoard key="d" />];

/* less motion, or a screen too short to pin: everything in a normal page */
const STILL = { on: false, paused: true, stacked: true };
function StillStory({ onOpen }: { onOpen?: (id: string) => void }) {
  const { tr } = useLang();
  return (
    <div className="mx-auto max-w-[1180px] px-5 md:px-10">
      <Header />
      <ul className="mt-14 grid gap-8 sm:grid-cols-3">
        {WORLDS.map((w) => (
          <li key={w.name[0]} className="border-t border-white/15 pt-5">
            <h3 className="text-[22px] font-semibold text-white">{tr(...w.name)}</h3>
            <p className="mt-1.5 text-[16px] leading-snug text-white/70">{tr(...w.ask)}</p>
          </li>
        ))}
      </ul>
      <p className="mt-14 text-balance text-[32px] font-semibold leading-tight tracking-[-0.03em] md:text-[44px]" style={{ color: GOLD }}>{tr(...MEET[0])}</p>
      <p className="mt-3 max-w-[46ch] text-[18px] leading-snug text-white/80">{tr(...MEET[1])}</p>
      <div className="mt-20">
        <StoryHead />
        <LiveContext.Provider value={STILL}>
          <ol className="mt-8 grid gap-12">
            {STEPS.map((s, i) => (
              <li key={s.lens[0]} className="grid items-center gap-6 border-t border-white/15 pt-6 md:grid-cols-2 md:gap-10">
                <div>
                  <Lens s={s} />
                  <p className="mt-1 text-[24px] font-semibold leading-tight text-white">{tr(...s.title)}</p>
                  <p className="mt-2 text-[16px] leading-relaxed text-white/75">{tr(...s.text)}</p>
                </div>
                <div dir="ltr" className="overflow-hidden rounded-[24px] bg-[#F6F5FB]">{STILL_BOARDS[i]}</div>
              </li>
            ))}
          </ol>
        </LiveContext.Provider>
        <div className="mt-8">
          <CaseLink onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

export function AIThinking({ onOpen }: { onOpen?: (id: string) => void }) {
  // a small phone has no room for the words and the board on one screen
  const small = useMedia('(max-width: 1023px) and (max-height: 600px)');
  const still = useStill() || small;
  return (
    <div className="relative w-full" data-track-area="ai-thinking" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      {still ? (
        <StillStory onOpen={onOpen} />
      ) : (
        <>
          <Worlds />
          <Story onOpen={onOpen} />
        </>
      )}
      <Proof />
    </div>
  );
}
