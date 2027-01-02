import { motion, useMotionValueEvent, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { scrollPageTo } from '../../lib/homeScroll';
import { useLang } from '../../lib/i18n';
import { BrandMark, type Brand } from '../BrandMarks';
import { SectionHeader } from '../SectionHeader';
import { MotionToggle } from '../case-studies/_shared/Live';
import { useMedia } from '../case-studies/_shared/ScrollStory';
import { AlignCanvas } from './AlignCanvas';
import { HeroSpace } from './HeroSpace';
import { MOMENTS, WorkflowBoard } from './WorkflowBoards';
import { StepMark, WorkflowGlance } from './WorkflowGlance';
import { clamp01, useStill, useTrack } from './scenes';

/* ── How I work with AI ──────────────────────────────
   Under the case studies, in three parts:
   1. Design thinking, product thinking and AI, one world each, lining up
      into an eclipse as you scroll.
   2. The workflow in five light cards that slide past: the claim and three
      points on one side, a picture of the step happening on the other. Each
      is run by a Skill Ahmad wrote. No case studies here, at his request.
   3. What it runs on, in the same card. */

type T2 = [string, string];
const GOLD = '#F2BE6E';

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
      title={tr('How I work', 'كيف أعمل')}
      flourish={tr('with AI.', 'مع الذكاء الاصطناعي.')}
      subtitle={tr('I bring the design and product thinking. AI takes on the repeated work around it.', 'أنا آتي بالتفكير التصميمي والتفكير في المنتج، والذكاء الاصطناعي يتولى العمل المتكرر حولهما.')}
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

/* Three points a step, in the plain words Ahmad uses. The last is always
   the part that stays with him. A phone leaves them to the picture. */
type Step = { name: T2; title: T2; points: [T2, T2][] };
const STEPS: Step[] = [
  {
    name: ['Design', 'التصميم'],
    title: ['I turn an idea into something people can try.', 'أحوّل الفكرة إلى شيء يمكن تجربته.'],
    points: [
      [['Figma sets the direction', 'Figma يحدد الاتجاه'], ['Claude Code turns it into a working prototype.', 'وClaude Code يحوّله إلى نموذج يعمل.']],
      [['My deeb-tweaks Skill checks it', 'مهارة deeb-tweaks تراجعه'], ['It lists what to improve, and why.', 'تسرد ما يمكن تحسينه ولماذا.']],
      [['I answer every change', 'أرد على كل تغيير'], ['Nothing is applied until I accept it.', 'لا يُطبَّق شيء حتى أقبله.']],
    ],
  },
  {
    name: ['Design system', 'نظام التصميم'],
    title: ['I write the rules once. Claude checks them every time.', 'أكتب القواعد مرة، ويراجعها Claude كل مرة.'],
    points: [
      [['The system lives in a Skill', 'النظام محفوظ في مهارة'], ['Tokens, components and names.', 'الرموز والمكوّنات والتسميات.']],
      [['Claude reads it first', 'يقرؤها Claude أولًا'], ['Then it flags what doesn’t match.', 'ثم ينبّه إلى ما لا يطابقها.']],
      [['I decide when a rule changes', 'أقرر متى تتغير القاعدة'], ['The Skill changes with it.', 'وتتغير المهارة معها.']],
    ],
  },
  {
    name: ['Design reviews', 'مراجعات التصميم'],
    title: ['The basics are checked before we meet.', 'الأساسيات تُراجع قبل أن نجتمع.'],
    points: [
      [['My review Skill does a first pass', 'مهارة المراجعة تبدأ أولًا'], ['It reads the task, the spec and the system.', 'تقرأ المهمة والمواصفات والنظام.']],
      [['Every comment has a source', 'لكل تعليق مصدر'], ['A requirement, a guideline or a suggestion.', 'متطلب أو إرشاد أو اقتراح.']],
      [['We meet for the real choices', 'نجتمع للقرارات الحقيقية'], ['Not to repeat the same comments.', 'لا لتكرار التعليقات نفسها.']],
    ],
  },
  {
    name: ['Handoff', 'التسليم'],
    title: ['One design, ready for every team.', 'تصميم واحد جاهز لكل فريق.'],
    points: [
      [['Engineering gets a Jira task', 'الهندسة تستلم مهمة Jira'], ['With the states, rules and open questions.', 'مع الحالات والقواعد والأسئلة المفتوحة.']],
      [['Product and art get theirs', 'والمنتج والفن يستلمان ما يخصهما'], ['A Confluence spec and an organised Figma board.', 'مواصفات Confluence ولوحة Figma منظمة.']],
      [['I read everything first', 'أقرأ كل شيء أولًا'], ['Nothing is sent before that.', 'لا يُرسل شيء قبل ذلك.']],
    ],
  },
  {
    name: ['Insights', 'الرؤى'],
    title: ['I explain design decisions so anyone can follow.', 'أشرح قرارات التصميم ليفهمها الجميع.'],
    points: [
      [['I write rough notes', 'أكتب ملاحظات سريعة'], ['The way I’d say them out loud.', 'كما أقولها بصوتي.']],
      [['Claude shapes the weekly page', 'يرتب Claude الصفحة الأسبوعية'], ['What changed, why, and how we’ll measure it.', 'ما تغيّر، ولماذا، وكيف سنقيسه.']],
      [['I choose what is worth telling', 'أختار ما يستحق أن يُقال'], ['Then it goes to Confluence.', 'ثم تُنشر في Confluence.']],
    ],
  },
];
const N = STEPS.length;

const PAPER = '#F2F0EA';
const INK = '#151412';
const CARD = 'rounded-[28px] p-5 md:rounded-[36px] md:px-10 md:py-9 lg:px-14';
const SPLIT = 'grid grid-rows-[auto_minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-1 lg:gap-10';

function StoryHead() {
  const { tr } = useLang();
  return (
    <div className="mx-auto max-w-[1180px] px-6 pb-4 pt-16 text-center md:pt-24">
      <h3 className="text-balance text-[32px] font-semibold leading-[1.06] tracking-[-0.035em] text-white md:text-[clamp(38px,4vw,60px)]">{tr('I turn the way I work into Skills.', 'أحوّل طريقة عملي إلى مهارات.')}</h3>
      <p className="mt-3 text-[17px] leading-snug text-white/70 md:text-[20px]">{tr('Claude runs the repeated parts. I make the calls.', 'ينفّذ Claude الأجزاء المتكررة، وأنا أتخذ القرارات.')}</p>
    </div>
  );
}

/* the picture plays its four moments, rests on the last, then starts again.
   Pausing holds it where it is; a card that isn't playing shows the end. */
function useMoment(play: boolean) {
  const [n, setN] = useState(MOMENTS - 1);
  useEffect(() => {
    if (!play) return;
    setN(0);
    const t = setInterval(() => setN((x) => (x + 1) % (MOMENTS + 1)), 2600);
    return () => clearInterval(t);
  }, [play]);
  return Math.min(n, MOMENTS - 1);
}

/* the claim and its three points, then a picture of the same thing */
function StepCard({ i, play, small }: { i: number; play: boolean; small: boolean }) {
  const { tr } = useLang();
  const s = STEPS[i];
  const at = useMoment(play);
  return (
    <>
      <div className="flex min-w-0 flex-col justify-center">
        <p className="flex items-center gap-3 text-[16px] font-semibold text-black/70 md:text-[18px]">
          <StepMark i={i} className="h-9 w-[54px] md:h-12 md:w-[72px]" />
          {tr(...s.name)}
        </p>
        <h4 className="mt-1.5 max-w-[19ch] text-balance text-[26px] font-semibold leading-[1.05] tracking-[-0.04em] md:mt-3 md:text-[38px] lg:text-[clamp(30px,min(3vw,5.6svh),46px)]">{tr(...s.title)}</h4>
        <ul className="grid max-md:sr-only md:mt-[clamp(16px,4svh,40px)] md:gap-[clamp(8px,1.8svh,18px)]">
          {s.points.map(([a, b]) => (
            <li key={a[0]} className="border-t border-black/15 pt-[clamp(8px,1.6svh,14px)]">
              <p className="text-[16px] font-semibold leading-snug md:text-[18px]">{tr(...a)}</p>
              <p className="text-[15px] leading-snug text-black/65 md:text-[16px]">{tr(...b)}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative min-h-0">
        <WorkflowBoard i={i} at={at} small={small} />
      </div>
    </>
  );
}

/* all five side by side, before going through them one by one */
function Glance({ onPick }: { onPick?: (i: number) => void }) {
  return (
    <div className={`mx-auto mt-8 w-[90vw] max-w-[1240px] md:mt-12 md:w-[80vw] lg:!px-10 ${CARD}`} style={{ background: PAPER, color: INK }}>
      <WorkflowGlance names={STEPS.map((s) => s.name)} onPick={onPick} />
    </div>
  );
}

/* one card on the track: full size in the middle, smaller and dimmer beside it */
function Slide({ i, pos, children }: { i: number; pos: MotionValue<number>; children: ReactNode }) {
  const { isAr } = useLang();
  const near = useTransform(pos, (v) => Math.min(1, Math.abs(v - i)));
  const scale = useTransform(near, [0, 1], [1, 0.91]);
  const opacity = useTransform(near, [0, 1], [1, 0.45]);
  return (
    <motion.li dir={isAr ? 'rtl' : 'ltr'} className={`h-full w-[90vw] max-w-[1240px] flex-none overflow-hidden md:w-[80vw] ${CARD} ${SPLIT}`} style={{ background: PAPER, color: INK, scale, opacity }}>
      {children}
    </motion.li>
  );
}

function Story() {
  const { tr } = useLang();
  const track = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const p = useTrack(track);
  /* each card rests in the middle for a moment before the next one comes */
  const pos = useTransform(p, (v) => {
    const t = clamp01((v - 0.04) / 0.92) * (N - 1);
    const k = Math.min(N - 2, Math.floor(t));
    const f = clamp01((t - k - 0.22) / 0.56);
    return k + f * f * (3 - 2 * f);
  });
  const roomy = useMedia('(min-width: 640px)');
  const [step, setStep] = useState(0);
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const measure = () => {
      const [a, b] = [el.children[0], el.children[1]] as HTMLElement[];
      setStep(b.offsetLeft - a.offsetLeft);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useMotionValueEvent(pos, 'change', (v) => setAt(Math.round(v)));
  const x = useTransform(pos, (v) => -v * step);
  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    scrollPageTo(el.getBoundingClientRect().top + window.scrollY + (0.04 + (i / (N - 1)) * 0.92) * (el.offsetHeight - window.innerHeight));
  };
  return (
    <>
      <StoryHead />
      <Glance onPick={go} />
      <div ref={track} className="relative h-[460svh]">
        <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-3 pt-[84px] md:pb-5 md:pt-[92px]">
          <motion.ul ref={row} dir="ltr" className="relative flex min-h-0 flex-1 gap-4 px-[5vw] md:gap-8 md:px-[max(10vw,calc(50vw-620px))]" style={{ x }}>
            {STEPS.map((s, i) => (
              <Slide key={s.name[0]} i={i} pos={pos}>
                <StepCard i={i} play={i === at && !paused} small={!roomy} />
              </Slide>
            ))}
          </motion.ul>
          <div className="mx-auto mt-3 flex w-full max-w-[1240px] items-center gap-3 px-5 md:mt-4 md:w-[80vw] md:px-0">
            <nav aria-label={tr('Workflow steps', 'خطوات العمل')} className="grid flex-1 grid-cols-5 gap-2 md:gap-4">
              {STEPS.map((s, i) => (
                <button key={s.name[0]} type="button" onClick={() => go(i)} aria-current={i === at ? 'step' : undefined} aria-label={tr(...s.name)} className="min-h-11 text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                  <Fill p={pos} i={i} />
                  <span className={`mt-2 hidden items-center gap-2 text-[14px] font-medium transition-colors duration-300 md:flex ${i === at ? 'text-white' : 'text-white/60'}`}>
                    <StepMark i={i} light className={`hidden h-6 w-9 transition-opacity duration-300 min-[1400px]:block ${i === at ? '' : 'opacity-60'}`} />
                    {tr(...s.name)}
                  </span>
                </button>
              ))}
            </nav>
            <span className="hidden text-[13px] text-white/60 lg:block">{tr('Example screen, my real steps', 'شاشة للمثال، وخطواتي الحقيقية')}</span>
            <MotionToggle paused={paused} onToggle={() => setPaused((v) => !v)} />
          </div>
          <p className="mx-auto w-full px-5 text-[12px] text-white/60 md:w-[80vw] md:px-0 lg:hidden">{tr('Example screen, my real steps', 'شاشة للمثال، وخطواتي الحقيقية')}</p>
        </div>
      </div>
    </>
  );
}

/* the line over a step's name, gold once its card has arrived */
function Fill({ p, i }: { p: MotionValue<number>; i: number }) {
  const { isAr } = useLang();
  const scaleX = useTransform(p, (v) => clamp01(v - i + 1));
  return (
    <span aria-hidden className="block h-[3px] overflow-hidden rounded-full bg-white/20">
      <motion.span className="block h-full rounded-full" style={{ background: GOLD, scaleX, transformOrigin: isAr ? '100% 50%' : '0% 50%' }} />
    </span>
  );
}

/* what it runs on: the Skills, the connections and the limits */
const SETUP: { t: T2; d: T2; tools: Brand[] }[] = [
  { t: ['Skills I wrote', 'مهارات كتبتها'], d: ['Plain files that hold how I design, review, name, hand over and report. A correction that keeps coming back becomes a rule in the file.', 'ملفات بسيطة تحفظ كيف أصمم وأراجع وأسمّي وأسلّم وأكتب التقارير. والتصحيح الذي يتكرر يصبح قاعدة في الملف.'], tools: ['Claude'] },
  { t: ['Connected tools', 'الأدوات المتصلة'], d: ['Claude reads and writes in Figma, Jira and Confluence through MCP, so nobody has to copy and paste between them.', 'يقرأ Claude ويكتب في Figma وJira وConfluence عبر MCP، فلا يحتاج أحد إلى النسخ واللصق بينها.'], tools: ['Figma', 'Jira', 'Confluence'] },
  { t: ['Prototypes in code', 'نماذج بالكود'], d: ['I build them with Claude Code. This website was made the same way.', 'أبنيها مع Claude Code. وهذا الموقع صُنع بالطريقة نفسها.'], tools: ['Claude Code'] },
  { t: ['What stays with me', 'ما يبقى لي'], d: ['The design decision, and the final check before anything goes out. Company data stays out of tools the company hasn’t approved.', 'قرار التصميم، والمراجعة الأخيرة قبل أن يخرج أي شيء. وبيانات الشركة لا تدخل أدوات لم تعتمدها.'], tools: [] },
];

function Setup() {
  const { tr } = useLang();
  return (
    <div className="mx-auto px-[5vw] pb-28 pt-12 md:w-[80vw] md:max-w-[1240px] md:px-0 md:pb-36 md:pt-20">
      <div className={`grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12 ${CARD} md:!py-14`} style={{ background: PAPER, color: INK }}>
        <h3 className="text-[30px] font-semibold leading-[1.05] tracking-[-0.04em] md:text-[clamp(34px,3.5vw,52px)]">{tr('What it runs on', 'على ماذا يعمل')}</h3>
        <ul className="grid gap-5">
          {SETUP.map((x) => (
            <li key={x.t[0]} className="grid gap-x-8 gap-y-1 border-t border-black/15 pt-4 sm:grid-cols-[minmax(0,1fr)_auto]">
              <p className="text-[18px] font-semibold leading-snug">{tr(...x.t)}</p>
              <p className="max-w-[58ch] text-[16px] leading-snug text-black/65 sm:row-start-2">{tr(...x.d)}</p>
              {x.tools.length > 0 && (
                <span className="mt-2 flex -space-x-1.5 self-center rtl:space-x-reverse sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:mt-0">
                  {x.tools.map((t) => (
                    <BrandMark key={t} tool={t} size={32} ring={PAPER} />
                  ))}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* less motion, or a screen too short to pin: everything in a normal page */
function StillStory() {
  const { tr } = useLang();
  const roomy = useMedia('(min-width: 640px)');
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
      <p className="mt-14 text-balance text-[32px] font-semibold leading-tight tracking-[-0.03em] md:text-[44px]" style={{ color: GOLD }}>
        {tr(...MEET[0])}
      </p>
      <p className="mt-3 max-w-[46ch] text-[18px] leading-snug text-white/80">{tr(...MEET[1])}</p>
      <StoryHead />
      <div className="-mx-5 md:mx-0">
        <Glance />
      </div>
      <ol className="mt-8 grid gap-6">
        {STEPS.map((s, i) => (
          <li key={s.name[0]} className={`${CARD} ${SPLIT} !grid-rows-[auto_420px] sm:!grid-rows-[auto_500px] lg:!grid-rows-[540px]`} style={{ background: PAPER, color: INK }}>
            <StepCard i={i} play={false} small={!roomy} />
          </li>
        ))}
      </ol>
      <p className="mt-4 text-[13px] text-white/60">{tr('Example screen, my real steps', 'شاشة للمثال، وخطواتي الحقيقية')}</p>
    </div>
  );
}

export function AIThinking() {
  // a small phone has no room for the words and the board on one screen
  const small = useMedia('(max-width: 1023px) and (max-height: 600px)');
  const still = useStill() || small;
  return (
    <div className="relative w-full" data-track-area="ai-thinking" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      {still ? (
        <StillStory />
      ) : (
        <>
          <Worlds />
          <Story />
        </>
      )}
      <Setup />
    </div>
  );
}
