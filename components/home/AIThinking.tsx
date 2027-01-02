import { AnimatePresence, motion, useTransform, type MotionValue } from 'motion/react';
import { useRef, useState } from 'react';
import { scrollPageTo } from '../../lib/homeScroll';
import { useLang } from '../../lib/i18n';
import { BrandMark, type Brand } from '../BrandMarks';
import { SectionHeader } from '../SectionHeader';
import { MotionToggle } from '../case-studies/_shared/Live';
import { useMedia } from '../case-studies/_shared/ScrollStory';
import { AlignCanvas } from './AlignCanvas';
import { HeroSpace } from './HeroSpace';
import { WorkflowBoard } from './WorkflowBoards';
import { clamp01, useActive, useStill, useTrack } from './scenes';

/* ── How I work with AI ──────────────────────────────
   Under the case studies, in three parts:
   1. Design thinking, product thinking and AI, one world each, lining up
      into an eclipse as you scroll.
   2. The workflow in five steps, each run by a Skill Ahmad wrote, with the
      call that stays his. No case studies here, at his request.
   3. What it runs on. Gold is the only colour. */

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

type Step = { name: T2; title: T2; text: T2; call: T2 };
const STEPS: Step[] = [
  {
    name: ['Design', 'التصميم'],
    title: ['From an idea to something people can try', 'من فكرة إلى شيء يمكن تجربته'],
    text: ['I set the direction in Figma and build a working prototype with Claude Code. My deeb-tweaks Skill then lists what to improve, and why.', 'أحدد الاتجاه في Figma وأبني نموذجًا يعمل مع Claude Code. ثم تسرد مهارة deeb-tweaks ما يمكن تحسينه ولماذا.'],
    call: ['I accept or reject every change.', 'أقبل أو أرفض كل تغيير.'],
  },
  {
    name: ['Design system', 'نظام التصميم'],
    title: ['Rules written once, checked every time', 'قواعد تُكتب مرة وتُراجع كل مرة'],
    text: ['I write tokens, components and naming into a Skill. Claude reads it before it touches a screen and flags anything that doesn’t match.', 'أكتب الرموز والمكوّنات والتسميات في مهارة. يقرؤها Claude قبل أن يلمس أي شاشة، وينبّه إلى ما لا يطابقها.'],
    call: ['I decide when a rule should change.', 'أقرر متى تتغير القاعدة.'],
  },
  {
    name: ['Design reviews', 'مراجعات التصميم'],
    title: ['The basics are checked before we meet', 'الأساسيات تُراجع قبل أن نجتمع'],
    text: ['My review Skill reads the Jira task, the spec and the design system. Every comment says where it comes from and why it matters.', 'تقرأ مهارة المراجعة مهمة Jira والمواصفات ونظام التصميم. وكل تعليق يوضح مصدره وسبب أهميته.'],
    call: ['We meet only for the real trade-offs.', 'نجتمع للمفاضلات الحقيقية فقط.'],
  },
  {
    name: ['Handoff', 'التسليم'],
    title: ['One design, ready for every team', 'تصميم واحد جاهز لكل فريق'],
    text: ['Claude turns the approved design into a Jira task, a Confluence spec and an organised Figma board, so each team gets what it needs.', 'يحوّل Claude التصميم المعتمد إلى مهمة Jira ومواصفات Confluence ولوحة Figma منظمة، فيحصل كل فريق على ما يحتاجه.'],
    call: ['Nothing is sent before I read it.', 'لا يُرسل شيء قبل أن أقرأه.'],
  },
  {
    name: ['Insights', 'الرؤى'],
    title: ['Design decisions anyone can follow', 'قرارات تصميم يفهمها الجميع'],
    text: ['My rough notes become a weekly page in Confluence: what changed, why, and how we’ll measure it.', 'تتحول ملاحظاتي السريعة إلى صفحة أسبوعية في Confluence: ما تغيّر، ولماذا، وكيف سنقيسه.'],
    call: ['I choose what is worth telling.', 'أختار ما يستحق أن يُقال.'],
  },
];
const N = STEPS.length;

function StoryHead() {
  const { tr } = useLang();
  return (
    <h3 className="text-balance text-[clamp(18px,5.7vw,28px)] font-semibold leading-[1.08] tracking-[-0.03em] text-white md:text-[clamp(30px,3vw,44px)]">
      {tr('I turn the way I work into Skills.', 'أحوّل طريقة عملي إلى مهارات.')}
      <span className="mt-1 block text-[15px] font-normal leading-snug tracking-normal text-white/65 lg:mt-2 lg:text-[18px]">{tr('Claude runs the repeated parts. I make the calls.', 'ينفّذ Claude الأجزاء المتكررة، وأنا أتخذ القرارات.')}</span>
    </h3>
  );
}

function Name({ s }: { s: Step }) {
  const { tr } = useLang();
  return (
    <span className="block text-[15px] font-semibold" style={{ color: GOLD }}>
      {tr(...s.name)}
    </span>
  );
}

function Words({ s }: { s: Step }) {
  const { tr } = useLang();
  return (
    <>
      {tr(...s.text)}
      <span className="mt-1.5 block font-semibold text-white">{tr(...s.call)}</span>
    </>
  );
}

/* dark glass, lit from above by the same gold as the eclipse */
const PANEL = { background: 'radial-gradient(90% 60% at 50% -12%, rgba(242,190,110,0.17), transparent 70%), #12100E', boxShadow: 'inset 0 0 0 1px rgba(242,190,110,0.2)' };

function Story() {
  const { tr } = useLang();
  const track = useRef<HTMLDivElement>(null);
  const p = useTrack(track);
  const at = useActive(p, N);
  const wide = useMedia('(min-width: 1024px)');
  const roomy = useMedia('(min-width: 640px)');
  const [paused, setPaused] = useState(false);
  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    scrollPageTo(el.getBoundingClientRect().top + window.scrollY + ((i + 0.4) / N) * (el.offsetHeight - window.innerHeight));
  };
  const s = STEPS[at];
  return (
    <div ref={track} className="relative h-[400svh]">
      <div className="sticky top-0 mx-auto flex h-[100svh] max-w-[1400px] flex-col gap-3 px-5 pb-5 pt-[88px] sm:gap-5 md:px-10 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14 lg:pb-6 lg:pt-[88px]">
        <div className="min-w-0">
          <StoryHead />
          {wide ? (
            <ol className="mt-[clamp(12px,3svh,28px)]">
              {STEPS.map((x, i) => {
                const on = i === at;
                return (
                  <li key={x.name[0]} className="relative border-t border-white/15">
                    <Fill p={p} i={i} />
                    <button type="button" onClick={() => go(i)} aria-current={on ? 'step' : undefined} className="block w-full py-[clamp(6px,1.4svh,14px)] text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                      <span className="block transition-opacity duration-300" style={{ opacity: on ? 1 : 0.7 }}>
                        <Name s={x} />
                      </span>
                      <span className={`mt-0.5 block text-[19px] font-semibold leading-tight tracking-[-0.02em] transition-colors duration-300 xl:text-[22px] ${on ? 'text-white' : 'text-white/60'}`}>{tr(...x.title)}</span>
                      <span className="grid transition-[grid-template-rows,opacity] duration-500 ease-out" style={{ gridTemplateRows: on ? '1fr' : '0fr', opacity: on ? 1 : 0 }}>
                        <span className="overflow-hidden">
                          <span className="block max-w-[50ch] pt-2 text-[15px] leading-relaxed text-white/75 xl:text-[16px]">
                            <Words s={x} />
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : (
            <>
              <div className="grid grid-cols-5 gap-1.5 sm:mt-3">
                {STEPS.map((x, i) => (
                  <button key={x.name[0]} type="button" onClick={() => go(i)} aria-current={i === at ? 'step' : undefined} aria-label={`${tr(...x.name)}: ${tr(...x.title)}`} className="relative h-9">
                    <span className="absolute inset-x-0 top-1/2 h-[3px] rounded-full bg-white/15" />
                    <Fill p={p} i={i} thick />
                  </button>
                ))}
              </div>
              <div className="min-h-[204px] sm:min-h-[132px]">
                <motion.div key={at} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }}>
                  <Name s={s} />
                  <p className="mt-0.5 text-balance text-[21px] font-semibold leading-tight tracking-[-0.02em] text-white">{tr(...s.title)}</p>
                  <p className="mt-1.5 text-[15px] leading-snug text-white/75">
                    <Words s={s} />
                  </p>
                </motion.div>
              </div>
            </>
          )}
        </div>
        <div dir="ltr" className="relative min-h-0 flex-1 overflow-hidden rounded-[24px] lg:h-[min(74svh,660px)] lg:flex-none lg:rounded-[32px]" style={PANEL}>
          <AnimatePresence initial={false}>
            <motion.div key={at} className="absolute inset-x-0 bottom-9 top-0 lg:bottom-10" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.4, ease: EASE }}>
              <WorkflowBoard i={at} still={paused} small={!roomy} />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-x-4 bottom-2 flex items-center justify-between lg:inset-x-6 lg:bottom-4">
            <span className="text-[12px] text-white/60">{tr('Example screen, my real steps', 'شاشة للمثال، وخطواتي الحقيقية')}</span>
            <MotionToggle paused={paused} onToggle={() => setPaused((x) => !x)} />
          </div>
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

/* what it runs on: the Skills, the connections and the limits */
const SETUP: { t: T2; d: T2; tools: Brand[] }[] = [
  { t: ['Skills I wrote', 'مهارات كتبتها'], d: ['Plain files that hold how I design, review, name, hand over and report. A correction that keeps coming back becomes a rule in the file.', 'ملفات بسيطة تحفظ كيف أصمم وأراجع وأسمّي وأسلّم وأكتب التقارير. والتصحيح الذي يتكرر يصبح قاعدة في الملف.'], tools: ['Claude'] },
  { t: ['Connected tools', 'الأدوات المتصلة'], d: ['Claude reads and writes in Figma, Jira and Confluence through MCP, so nobody has to copy and paste between them.', 'يقرأ Claude ويكتب في Figma وJira وConfluence عبر MCP، فلا يحتاج أحد إلى النسخ واللصق بينها.'], tools: ['Figma', 'Jira', 'Confluence'] },
  { t: ['Prototypes in code', 'نماذج بالكود'], d: ['I build them with Claude Code. This website was made the same way.', 'أبنيها مع Claude Code. وهذا الموقع صُنع بالطريقة نفسها.'], tools: ['Claude Code'] },
  { t: ['What stays with me', 'ما يبقى لي'], d: ['The design decision, and the final check before anything goes out. Company data stays out of tools the company hasn’t approved.', 'قرار التصميم، والمراجعة الأخيرة قبل أن يخرج أي شيء. وبيانات الشركة لا تدخل أدوات لم تعتمدها.'], tools: [] },
];

function Setup() {
  const { tr } = useLang();
  const still = useStill();
  const rise = (i: number) => (still ? {} : { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.3 }, transition: { duration: 0.7, ease: EASE, delay: i * 0.08 } });
  return (
    <div className="mx-auto grid max-w-[1400px] gap-8 px-5 pb-28 pt-16 md:px-10 md:pb-36 md:pt-24 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-14">
      <h3 className="text-[30px] font-semibold leading-[1.06] tracking-[-0.035em] text-white md:text-[clamp(34px,3.4vw,50px)]">{tr('What it runs on', 'على ماذا يعمل')}</h3>
      <ul>
        {SETUP.map((x, i) => (
          <motion.li key={x.t[0]} {...rise(i)} className="grid gap-x-8 gap-y-2 border-t border-white/15 py-6 sm:grid-cols-[minmax(0,3fr)_minmax(0,6fr)_72px] sm:items-start">
            <p className="text-[20px] font-semibold leading-snug text-white">{tr(...x.t)}</p>
            <p className="text-[16px] leading-relaxed text-white/75">{tr(...x.d)}</p>
            {x.tools.length > 0 && (
              <span className="flex -space-x-1.5 sm:justify-end rtl:space-x-reverse">
                {x.tools.map((t) => (
                  <BrandMark key={t} tool={t} size={28} ring="#000" />
                ))}
              </span>
            )}
          </motion.li>
        ))}
      </ul>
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
      <div className="mt-20">
        <StoryHead />
        <ol className="mt-8 grid gap-12">
          {STEPS.map((s, i) => (
            <li key={s.name[0]} className="grid items-center gap-6 border-t border-white/15 pt-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
              <div>
                <Name s={s} />
                <p className="mt-1 text-[24px] font-semibold leading-tight text-white">{tr(...s.title)}</p>
                <p className="mt-2 text-[16px] leading-relaxed text-white/75">
                  <Words s={s} />
                </p>
              </div>
              <div dir="ltr" className="relative h-[290px] overflow-hidden rounded-[24px] sm:h-[460px]" style={PANEL}>
                <WorkflowBoard i={i} still small={!roomy} />
              </div>
            </li>
          ))}
        </ol>
      </div>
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
