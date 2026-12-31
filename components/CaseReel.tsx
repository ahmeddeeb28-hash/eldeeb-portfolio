import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { useLang } from '../lib/i18n';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SaryPhone } from './case-studies/sary/SaryPhone';
import { FreshPhone, type PhoneState } from './case-studies/fresh/FreshPhone';
import { DesktopFrame, PreviewView, type ModeId } from './case-studies/sampo/SampoUI';
import { track } from '../lib/analytics';
import { IPhone, iphoneW } from './IPhone';
import { Heat, NewDiscover, OldDiscover, PH, PW, Screen } from './case-studies/report/ReportScreens';
import { useStill } from './home/scenes';

/* ── Case reel ───────────────────────────────────────
   The Work section as one scroll sequence. Each case is a large card
   that slides in from its side, pins under the nav and plays its
   app's key moment on the real screens while you keep scrolling;
   then the next card slides up over it and the one beneath sinks
   back a little. Scrolling back plays everything in reverse.

   Every card tells the case in the same five steps: the problem, why
   it happened, the challenge, the solution, and why this solution. The
   screen follows them, from the problem on the old screen to the
   result on the new one.

     Sary     the old home → new home → Buy Again hub → 18 items added
     Report   the funnel runs into Discover → its heatmap → the new Discover
     Sampo    one switch → three previewed modes → a test → live
     Vault    advertised plan → 10-second check → real plan → checkout
     fresh    the spinner → five second window → fix → placed

   With reduced motion, or on a very short screen, the cards are a plain
   list: all five steps written out, every screen on its final moment. */

type Project = { id: string; title: string; category?: string; hasStudy?: boolean };

/* real figures from each case study; `lead` is drawn larger */
type Stat = { v: number; pre?: string; suf?: string; dp?: number; k: string; note?: string };
const STATS: Record<string, Stat[]> = {
  'sary-design-leadership': [
    { v: 8, k: 'Designers led at Sary' },
    { v: 25, suf: '+', k: 'Engineers on one system' },
    { v: 30, suf: '%', k: 'Faster handoff' },
  ],
  'sary-repeat-customers': [
    { v: 28, pre: '+', suf: '%', k: 'Repeat purchases' },
    { v: 27, pre: '+', suf: '%', k: 'Average order value' },
    { v: 42, pre: '+', suf: '%', k: 'Use of suggestions' },
  ],
  'sary-usability-report': [
    { v: 9.63, suf: '%', dp: 2, k: 'Of shoppers reached Discover' },
  ],
  'vault-split': [
    { v: 10, suf: 's', k: 'To see your real plan', note: 'est.' },
    { v: 5, k: 'Steps to 1 before the real plan' },
    { v: 3, k: 'Ways forward instead of accept or leave' },
  ],
  'fresh-order-placed': [
    { v: 5, suf: 's', k: 'To fix the address or items after Pay' },
  ],
};

/* the same five steps for every case, in the case study's own words */
const STEPS: [string, string][] = [
  ['Problem', 'المشكلة'],
  ['Why', 'السبب'],
  ['Challenge', 'التحدي'],
  ['Solution', 'الحل'],
  ['Why this solution', 'لماذا هذا الحل'],
];
const COPY: Record<string, { name: string; tint: string; steps: string[] }> = {
  'sary-design-leadership': {
    name: 'How I lead design teams',
    tint: '#0343F8',
    steps: [
      'Keeping a growing design team aligned across several product streams.',
      'Shared goals drift when no one owns them.',
      'Designers work day to day with a stream and its PM, and still need to be one team.',
      'One owner per objective, a steady rhythm, one source of truth.',
      'Small, regular rituals beat big meetings. Everyone knows when work gets seen.',
    ],
  },
  'sary-repeat-customers': {
    name: 'Restock in 3\u00a0taps, not\u00a039',
    tint: '#1D368D',
    steps: [
      'Stores ordered the same basket every week, and found every item again, one by one.',
      'The first screen was built for discovery: campaigns and sponsored products, the same for every store.',
      'Returning stores aren’t browsing. The reorder had to start on the first screen.',
      'A Buy Again hub with the usual basket ready. One tap adds all 18 items.',
      'One order turns into a weekly habit. That’s the lever for repeat customers.',
    ],
  },
  'sary-usability-report': {
    name: 'Where shoppers dropped off, and why',
    tint: '#1E3A8A',
    steps: [
      '34,860 shoppers opened the catalogue. Only 3,357 reached Discover.',
      'Discover was new, and shoppers barely tapped beyond the categories.',
      'The funnel showed where shoppers dropped off. It took the heatmaps to show why.',
      'A quarterly fix list. For Discover: sections built from what shoppers search for and the ads they open.',
      'The sections come from what shoppers already search for and open.',
    ],
  },
  'sampo-ai-pricing': {
    name: 'AI pricing merchants can trust',
    tint: '#4338CA',
    steps: [
      'The engine was ready. Merchants left it off.',
      'One forecast and one switch felt like a promise, and a permanent one.',
      'Merchants wouldn’t hand their prices to an AI they couldn’t see into.',
      'Every strategy explained, previewed in three modes, tested, and undone in one click.',
      'A test lets their own store answer, and a trial is safe to start.',
    ],
  },
  'vault-split': {
    name: 'See your real plan before you buy',
    tint: '#16280F',
    steps: [
      'The product page said SAR 999.75 today. The last step said SAR 2,499.',
      'The plan is advertised before anyone knows the shopper’s limit.',
      'Never advertise a plan the shopper might not get.',
      'A 10-second check next to the price shows the real first payment, the reason, and three ways forward.',
      'Shoppers decide on the product page, so the real number has to be there.',
    ],
  },
  'fresh-order-placed': {
    name: 'Five seconds to fix an order',
    tint: '#0E7A4E',
    steps: [
      'After Pay, the screen showed a spinner. That’s when people noticed a wrong address or item.',
      'Cancel was the only option, so a small mistake became a lost order and a refund.',
      'Catch a wrong address or item before the kitchen starts.',
      'A five-second window to fix the address or items, then straight to tracking.',
      'People are already watching the screen after Pay. Now that attention has something to do.',
    ],
  },
};

/* Arabic copy for the cards, same order as COPY and STATS */
const COPY_AR: Record<string, { name: string; steps: string[] }> = {
  'sary-design-leadership': {
    name: 'هكذا أقود فرق التصميم',
    steps: [
      'إبقاء فريق تصميم يكبر على اتجاه واحد عبر عدة مسارات للمنتج.',
      'الأهداف المشتركة تضيع حين لا يملكها أحد.',
      'كل مصمم يعمل يوميًا مع مسار ومدير منتجه، ومع ذلك يجب أن يبقوا فريقًا واحدًا.',
      'لكل هدف صاحب واحد، وللعمل إيقاع ثابت، وللقرار مرجع واحد.',
      'لقاءات صغيرة ومنتظمة أفضل من اجتماعات كبيرة. والكل يعرف متى يُراجَع العمل.',
    ],
  },
  'sary-repeat-customers': {
    name: '3 لمسات للتموين بدل 39',
    steps: [
      'المتاجر تطلب السلة نفسها كل أسبوع، وتبحث عن كل منتج من جديد.',
      'الشاشة الأولى صُممت للاكتشاف: حملات ومنتجات ممولة، نفسها لكل متجر.',
      'المتجر العائد لا يتصفح. يجب أن تبدأ إعادة الطلب من الشاشة الأولى.',
      'صفحة «اطلب مجددًا» والسلة المعتادة جاهزة. لمسة واحدة تضيف 18 منتجًا.',
      'الطلب الواحد يصبح عادة أسبوعية، وهذا ما يعيد العملاء.',
    ],
  },
  'sary-usability-report': {
    name: 'أين توقّف المتسوقون، ولماذا',
    steps: [
      '34,860 متسوقًا فتحوا الكتالوج. 3,357 فقط وصلوا إلى «اكتشف».',
      '«اكتشف» كانت جديدة، ونادرًا ما ضغط المتسوقون على غير الفئات.',
      'مسار المتسوقين أظهر أين توقفوا، وخرائط الحرارة أظهرت السبب.',
      'قائمة إصلاحات كل ربع. ولصفحة «اكتشف»: أقسام مبنية على ما يبحث عنه المتسوقون والإعلانات التي يفتحونها.',
      'الأقسام مأخوذة مما يبحث عنه المتسوقون ويفتحونه فعلًا.',
    ],
  },
  'sampo-ai-pricing': {
    name: 'تسعير ذكي يثق به التاجر',
    steps: [
      'المحرك كان جاهزًا، والتجار تركوه مغلقًا.',
      'توقع واحد وزر واحد بدَوا كوعد، ووعد دائم.',
      'التاجر لن يسلّم أسعاره لذكاء اصطناعي لا يفهم ما بداخله.',
      'كل استراتيجية مشروحة، تُعاين بثلاثة أوضاع، وتُختبر، ويُتراجع عنها بضغطة.',
      'الاختبار يجعل متجره هو من يجيب، والتجربة آمنة.',
    ],
  },
  'vault-split': {
    name: 'خطتك الحقيقية، قبل أن تشتري',
    steps: [
      'صفحة المنتج قالت 999.75 ريالًا اليوم، والخطوة الأخيرة قالت 2,499.',
      'تُعرض الخطة قبل أن يعرف أحد حد المتسوق.',
      'لا تعرض خطة قد لا يحصل عليها المتسوق.',
      'فحص من 10 ثوانٍ بجانب السعر يُظهر الدفعة الأولى الحقيقية وسببها وثلاثة خيارات.',
      'المتسوق يقرر على صفحة المنتج، فيجب أن يكون الرقم الحقيقي هناك.',
    ],
  },
  'fresh-order-placed': {
    name: 'خمس ثوانٍ لتصحيح الطلب',
    steps: [
      'بعد الدفع تظهر دائرة تحميل، وعندها يلاحظ الناس خطأ في العنوان أو المنتجات.',
      'الإلغاء كان الخيار الوحيد، فيتحول خطأ صغير إلى طلب ضائع ومبلغ مسترد.',
      'اكتشاف الخطأ قبل أن يبدأ المطبخ.',
      'خمس ثوانٍ لتعديل العنوان أو المنتجات، ثم إلى التتبع مباشرة.',
      'الناس ينظرون إلى الشاشة بعد الدفع أصلًا، والآن صار لانتباههم فائدة.',
    ],
  },
};
const STATS_AR: Record<string, { k: string; note?: string; pre?: string; suf?: string }[]> = {
  'sary-design-leadership': [{ k: 'مصممين في فريقي' }, { k: 'مهندسًا على نظام واحد' }, { k: 'تسليم أسرع' }],
  'sary-repeat-customers': [{ k: 'المشتريات المتكررة' }, { k: 'متوسط قيمة الطلب' }, { k: 'استخدام الاقتراحات' }],
  'sary-usability-report': [{ k: 'من المتسوقين وصلوا إلى «اكتشف»' }],
  'vault-split': [{ k: 'لترى خطتك الحقيقية', note: 'تقديرًا', pre: 'ث\u00a0\u200e', suf: '' }, { k: 'خطوات اختُصرت في واحدة' }, { k: 'خيارات بدل «اقبل أو غادر»' }],
  'fresh-order-placed': [{ k: 'لتعديل العنوان أو المنتجات بعد الدفع', pre: 'ث\u00a0\u200e', suf: '' }],
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pick = <T,>(p: number, cuts: number[], vals: T[]) => vals[cuts.filter((c) => p >= c).length];

/* p as React state, for screens that take props rather than motion values */
function useStep(p: MotionValue<number>) {
  const [v, setV] = useState(p.get());
  useMotionValueEvent(p, 'change', (x) => setV(Math.round(x * 100) / 100));
  return v;
}

/* the box a screen has to fit in */
function useBox<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, box] as const;
}

/* ── the screens ───────────────────────────────────────────────────
   One device per card. With room, the whole of it stands in the middle of
   its panel; on a small screen it is larger and runs off the bottom edge.
   It drifts slowly as the story plays, and its moments crossfade. */

const FADE = 'transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]';

function useDrift(p: MotionValue<number>, by: number) {
  const reduced = useReducedMotion();
  const y = useSpring(useTransform(p, [0, 1], [by, -by]), { stiffness: 50, damping: 22, mass: 0.8 });
  return reduced ? 0 : y;
}

function Phone({ p, finish, children }: { p: MotionValue<number>; finish?: 'silver' | 'deep-blue'; children: (screenW: number) => ReactNode }) {
  const [ref, box] = useBox<HTMLDivElement>();
  const whole = box.h > 460;
  const w = whole ? Math.min(box.w * 0.72, iphoneW(box.h * 0.88)) : Math.min(box.w * 0.64, 250);
  const y = useDrift(p, whole ? 10 : 18);
  return (
    <div ref={ref} className={`absolute inset-0 flex justify-center ${whole ? 'items-center' : 'items-start pt-7'}`}>
      {w > 0 && (
        <motion.div style={{ y }}>
          <IPhone width={w} finish={finish}>
            {children}
          </IPhone>
        </motion.div>
      )}
    </div>
  );
}

/* layers of one screen, the current one in front */
function Layer({ on, children, className = '' }: { on: boolean; children: ReactNode; className?: string }) {
  return <div className={`absolute inset-0 ${FADE} ${className}`} style={{ opacity: on ? 1 : 0 }}>{children}</div>;
}

/* which version of the product is on screen */
function When({ before, dark }: { before: boolean; dark?: boolean }) {
  const { tr } = useLang();
  return (
    <span className="absolute start-4 top-4 z-10 rounded-full px-3 py-1.5 text-[13px] font-semibold md:start-6 md:top-6" style={dark ? { background: 'rgba(255,255,255,0.14)', color: '#fff' } : { background: 'rgba(255,255,255,0.8)', color: '#0A3D27' }}>
      {before ? tr('Before', 'قبل') : tr('After', 'بعد')}
    </span>
  );
}

function SaryStage({ p }: { p: MotionValue<number> }) {
  const v = useStep(p);
  return (
    <>
      <When before={v < 0.4} dark />
      <Phone p={p} finish="deep-blue">
        {(sw) => (
          <>
            <SaryPhone device state={v < 0.6 ? 'home' : 'hub'} width={sw} pressed={v >= 0.68 && v < 0.72} flying={v >= 0.72 && v < 0.78} added={v >= 0.78} badge={v >= 0.78 ? 21 : undefined} cartBar={v >= 0.78} />
            <Layer on={v < 0.4} className="bg-white">
              {/* the old app's own home screen, cropped past its rounded corners */}
              <img src="/images/case-studies/sary/compare/before-home.webp" alt="" draggable={false} className="absolute left-0 w-full scale-[1.035]" style={{ top: sw * 0.055 }} />
              {/* its own status bar would sit under the phone's island */}
              <div className="absolute inset-x-0 top-0 flex items-end justify-between bg-white font-semibold text-[#0F1B3D]" style={{ height: sw * 0.145, padding: `0 ${sw * 0.09}px ${sw * 0.045}px`, fontSize: sw * 0.042 }}>
                <span>9:41</span>
                <span style={{ width: sw * 0.06, height: sw * 0.028, borderRadius: sw * 0.008, border: '1.5px solid rgba(15,27,61,0.7)' }} />
              </div>
            </Layer>
          </>
        )}
      </Phone>
    </>
  );
}

/* The report's funnel and the screen it ends on, as one picture. The band is
   the shoppers, its height in proportion to the count at each step, and it
   runs straight into Discover on the phone. From the point where it arrives
   the heatmap spreads over the same screen, then his own design takes its
   place, scrolls, and lights the section built from past orders. */
const FUNNEL = [34860, 21999, 8122, 3357];
const FLAT = [[0, 0.17], [0.31, 0.45], [0.58, 0.72], [0.84, 1]];

function ReportStage({ p }: { p: MotionValue<number> }) {
  const v = useStep(p);
  const { tr } = useLang();
  const [ref, { w, h }] = useBox<HTMLDivElement>();
  const y = useDrift(p, 8);
  const whole = h > 460;
  const pw = whole ? Math.min(w * 0.47, iphoneW(h * 0.88)) : Math.min(w * 0.5, 220);
  const ph = pw / iphoneW(1);
  const left = w - pw - w * (whole ? 0.075 : 0.06);
  const top = whole ? (h - ph) / 2 : 26;
  const cy = whole ? h * 0.56 : h * 0.62;
  const end = left + pw * 0.06;
  const full = h * (whole ? 0.44 : 0.4);
  const at = FUNNEL.map((n, i) => ({ n, a: FLAT[i][0] * end, b: FLAT[i][1] * end, r: ((n / FUNNEL[0]) * full) / 2 }));
  const edge = (s: 1 | -1) => at.map((d, i) => {
    const x = at[i + 1];
    const m = x && (d.b + x.a) / 2;
    return `L${d.b} ${cy + s * d.r}${x ? `C${m} ${cy + s * d.r} ${m} ${cy + s * x.r} ${x.a} ${cy + s * x.r}` : ''}`;
  });
  const back = [...at].reverse().map((d, i, all) => {
    const x = all[i + 1];
    const m = x && (d.a + x.b) / 2;
    return `L${d.a} ${cy + d.r}${x ? `C${m} ${cy + d.r} ${m} ${cy + x.r} ${x.b} ${cy + x.r}` : ''}`;
  });
  const band = `M0 ${cy - at[0].r}${edge(-1).join('')}L${end} ${cy + at[3].r}${back.join('')}Z`;
  const drawn = clamp01(0.3 + v / 0.17);
  const heat = clamp01((v - 0.19) / 0.14);
  const fixed = v >= 0.6;
  const down = clamp01((v - 0.66) / 0.14);
  const num = (n: number) => n.toLocaleString('en-US');
  const label = (i: number) => ({ opacity: drawn >= FLAT[i][0] + 0.06 ? 1 : 0 });
  return (
    <div ref={ref} className="absolute inset-0 text-[#0F1B3D]">
      {w > 0 && h > 0 && (
        <>
          <svg className="absolute inset-0" width={w} height={h} style={{ clipPath: `inset(0 ${w - end * drawn}px 0 0)` }}>
            <defs>
              <linearGradient id="report-band" x1="0" x2={end} y1="0" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#9DB4E4" />
                <stop offset="0.55" stopColor="#4A67B8" />
                <stop offset="1" stopColor="#1E3A8A" />
              </linearGradient>
              <linearGradient id="report-sheen">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.5" stopColor="#fff" stopOpacity="0.38" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <clipPath id="report-clip">
                <path d={band} />
              </clipPath>
            </defs>
            <path d={band} fill="url(#report-band)" />
            <g clipPath="url(#report-clip)">
              <rect className="report-flow" x={-end * 0.5} y={0} width={end * 0.5} height={h} fill="url(#report-sheen)" style={{ '--run': `${end * 1.5}px` } as CSSProperties} />
            </g>
          </svg>
          <div className={`absolute ${FADE}`} style={{ left: w * 0.05, bottom: h - (cy - at[0].r) + 12, maxWidth: left * 0.8, ...label(0) }}>
            <p className="font-bold leading-none tracking-[-0.04em] tabular-nums" style={{ fontSize: `clamp(24px,${w * 0.068}px,50px)` }}>{num(FUNNEL[0])}</p>
            <p className="mt-1.5 text-[13px] leading-tight text-[#3D4A66] md:text-[15px]">{tr('opened the catalogue', 'فتحوا الكتالوج')}</p>
          </div>
          {whole && w > 520 && [1, 2].map((i) => (
            <p key={i} className={`absolute whitespace-nowrap text-center text-[15px] font-semibold tabular-nums ${FADE}`} style={{ left: at[i].a, width: at[i].b - at[i].a, top: cy + at[i].r + 10, ...label(i) }}>{num(FUNNEL[i])}</p>
          ))}
          <div className={`absolute text-end ${FADE}`} style={{ right: w - left + 12, top: cy + at[whole && w > 520 ? 2 : 3].r + (whole ? 44 : 34), maxWidth: left * 0.9, ...label(3) }}>
            <p className="font-bold leading-none tracking-[-0.04em] tabular-nums text-[#1E3A8A]" style={{ fontSize: `clamp(24px,${w * 0.068}px,50px)` }}>{num(FUNNEL[3])}</p>
            <p className="mt-1.5 text-[13px] leading-tight text-[#3D4A66] md:text-[15px]">{tr('reached Discover', 'وصلوا إلى «اكتشف»')}</p>
          </div>
          <motion.div className="absolute" style={{ left, top, y }}>
            <IPhone width={pw} finish="deep-blue">
              {(sw) => {
                // the band's own height on the glass, carried on from outside
                const in_ = cy - top - (ph - sw * 2.174) / 2;
                const k = sw / PW;
                return (
                  <div className="absolute left-0 top-0 origin-top-left" style={{ width: PW, height: PH, transform: `scale(${k})`, '--y': down, '--spot-b': v >= 0.82 ? 1 : 0 } as CSSProperties}>
                    <Screen>
                      <OldDiscover />
                      <Heat k="discover" style={{ clipPath: `circle(${heat * 135}% at 0 ${in_ / k}px)` }} />
                      <span className="absolute left-0 rounded-e-full" style={{ top: (in_ - at[3].r) / k, height: (at[3].r * 2) / k, width: 200, background: 'linear-gradient(90deg,#1E3A8A,rgba(30,58,138,0))', opacity: drawn < 1 ? 0 : 1 - heat, transition: 'opacity .4s' }} />
                      <Layer on={fixed} className="bg-white [&>div:first-child]:transition-transform [&>div:first-child]:duration-500 [&_[style*='--spot-b']]:transition-opacity [&_[style*='--spot-b']]:duration-500">
                        <NewDiscover />
                        <span className="absolute rounded-[20px]" style={{ left: 6, top: 316, width: 402, height: 306, border: '4px solid #F2BE6E', boxShadow: '0 0 0 1400px rgba(6,10,16,.5), 0 0 34px 4px rgba(242,190,110,.55)', opacity: 'var(--spot-b)' }} />
                      </Layer>
                    </Screen>
                  </div>
                );
              }}
            </IPhone>
          </motion.div>
        </>
      )}
    </div>
  );
}

function SampoStage({ p }: { p: MotionValue<number> }) {
  const v = useStep(p);
  const sel = pick<ModeId>(v, [0.5, 0.6], ['careful', 'high', 'balanced']);
  const stage = pick(v, [0.7, 0.82], ['preview', 'confirm', 'live'] as const);
  const [ref, box] = useBox<HTMLDivElement>();
  const whole = box.h > 460;
  const w = whole ? Math.min(box.w * 0.92, box.h * 1.14) : Math.max(box.w * 1.35, 480);
  const y = useDrift(p, 10);
  return (
    <>
      <When before={v < 0.4} dark />
      <div ref={ref} className={`absolute inset-0 flex ${whole ? 'items-center justify-center' : 'items-start justify-start ps-4 pt-16'}`}>
        {w > 0 && box.h > 0 && (
          <motion.div className="relative flex-none overflow-hidden rounded-xl bg-white shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]" style={{ width: w, y }}>
            <DesktopFrame canvasH={830} url="app.sampo.ai/strategies/returning-visitor">
              <PreviewView selected={sel} stage={stage} interactive={false} />
            </DesktopFrame>
            <Layer on={v < 0.4} className="bg-white">
              <img src="/images/case-studies/sampo/iteration-toggle.webp" alt="" draggable={false} className="w-full" />
            </Layer>
          </motion.div>
        )}
      </div>
    </>
  );
}

function FreshStage({ p }: { p: MotionValue<number> }) {
  const v = useStep(p);
  const state: PhoneState = v < 0.62 ? 'placing' : v < 0.8 ? 'edit-address' : v < 0.86 ? 'burst' : 'placed';
  return (
    <>
      <When before={v < 0.4} />
      <Phone p={p}>
        {(sw) => (
          <>
            <FreshPhone device state={state} progress={v < 0.62 ? clamp01((v - 0.4) / 0.22) * 0.6 : v < 0.8 ? 0.6 : 1} width={sw} />
            <Layer on={v < 0.4} className="bg-white text-[#0A3D27]">
              <div className="flex h-full flex-col items-center justify-center text-center" style={{ fontSize: sw * 0.056 }}>
                <span className="animate-spin rounded-full motion-reduce:animate-none" style={{ width: sw * 0.17, height: sw * 0.17, border: `${sw * 0.014}px solid #DCEBE3`, borderTopColor: '#0E7A4E' }} />
                <p className="font-semibold" style={{ marginTop: sw * 0.08 }}>Placing your order</p>
                <p className="absolute font-semibold text-[#B3261E]" style={{ bottom: sw * 0.16, fontSize: sw * 0.045 }}>Cancel order</p>
              </div>
            </Layer>
          </>
        )}
      </Phone>
    </>
  );
}

/* the leadership story as one diagram that builds with the beats:
   the team shape at Sary, then one owner per objective, then the
   critique lane, then 1:1s with every designer. Facts from the
   leadership case study. */
const L = { ink: '#101216', sub: '#55565E', blue: '#0343F8', line: 'rgba(16,18,22,0.16)', tile: '#FFFFFF' };
const STREAMS: [string, string][] = [
  ['Demand', 'Retailers'],
  ['Supply', 'Suppliers'],
  ['Logistics', 'Drivers'],
];
function TeamStage({ p }: { p: MotionValue<number> }) {
  const v = useStep(p);
  const beat = pick(v, [0.4, 0.6, 0.8], [0, 1, 2, 3]);
  const y = useDrift(p, 10);
  const show = (k: number): CSSProperties => ({ opacity: beat >= k ? 1 : 0, transform: `translateY(${beat >= k ? 0 : 10}px)`, transition: 'opacity .7s cubic-bezier(.22,1,.36,1), transform .7s cubic-bezier(.22,1,.36,1)' });
  const font = 'Inter, system-ui, sans-serif';
  const dx = (i: number) => 66 + i * 66.9;
  return (
    <div className="absolute inset-0 grid place-items-center p-[5%]">
      <motion.svg viewBox="0 0 600 600" className="h-full w-full max-w-[680px]" style={{ y, fontFamily: font }}>
        <text x="20" y="34" fontSize="22" fontWeight="650" fill={L.ink} letterSpacing="-0.4">How my team ran at Sary</text>
        <text x="20" y="60" fontSize="15" fill={L.sub}>Three streams, one design team behind them</text>

        {/* the streams, each with its PM */}
        {STREAMS.map(([n, who], i) => {
          const x = 20 + i * 193;
          return (
            <g key={n}>
              <rect x={x} y="88" width="174" height="96" rx="18" fill={L.tile} stroke={L.line} />
              <text x={x + 18} y="122" fontSize="19" fontWeight="650" fill={L.ink}>{n}</text>
              <text x={x + 18} y="146" fontSize="14" fill={L.sub}>{who}</text>
              <rect x={x + 18} y="157" width="36" height="18" rx="9" fill="none" stroke={L.line} />
              <text x={x + 36} y="170" fontSize="11" fontWeight="600" fill={L.sub} textAnchor="middle">PM</text>
              <g style={show(1)}>
                <rect x={x + 62} y="157" width="94" height="18" rx="9" fill={L.blue} />
                <text x={x + 109} y="170" fontSize="11" fontWeight="600" fill="#fff" textAnchor="middle">One owner</text>
              </g>
              <line x1={x + 87} y1="184" x2={x + 87} y2="212" stroke={L.ink} strokeOpacity="0.35" strokeWidth="1.5" />
            </g>
          );
        })}
        <line x1="107" y1="212" x2="493" y2="212" stroke={L.ink} strokeOpacity="0.35" strokeWidth="1.5" />

        {/* eight designers, each working day to day with a stream */}
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i}>
            <line x1={dx(i)} y1="212" x2={dx(i)} y2="236" stroke={L.ink} strokeOpacity="0.2" strokeWidth="1.2" />
            <circle cx={dx(i)} cy="256" r="18" fill={L.ink} />
            <circle cx={dx(i)} cy="251" r="5.5" fill="#F2F3EE" />
            <path d={`M${dx(i) - 9},${266} a9,7 0 0 1 18,0`} fill="#F2F3EE" />
            <circle cx={dx(i)} cy="256" r="25" fill="none" stroke={L.blue} strokeWidth="2.5" style={show(3)} />
          </g>
        ))}
        <text x="300" y="312" fontSize="15" fill={L.sub} textAnchor="middle">
          {beat >= 3 ? 'Bi-weekly 1:1s with every designer, each with a growth plan' : '8 designers, each paired with a stream and its PM'}
        </text>

        {/* the critique lane: work from every stream, one decision */}
        <g style={show(2)}>
          {[['Design review', 20], ['Design crit', 213], ['Decision recorded', 406]].map(([t, x], i) => (
            <g key={t as string}>
              <rect x={x as number} y="344" width="174" height="52" rx="26" fill={i === 2 ? L.blue : L.tile} stroke={i === 2 ? L.blue : L.line} />
              <text x={(x as number) + 87} y="375" fontSize="15" fontWeight="600" fill={i === 2 ? '#fff' : L.ink} textAnchor="middle">{t as string}</text>
              {i < 2 && <path d={`M${(x as number) + 178},370 l13,0 m-5,-5 l5,5 l-5,5`} fill="none" stroke={L.ink} strokeOpacity="0.5" strokeWidth="1.6" />}
            </g>
          ))}
          <text x="20" y="420" fontSize="13" fill={L.sub}>Weekly, across all three streams</text>
        </g>

        {/* one team underneath: the system the engineers build from */}
        <rect x="20" y="448" width="560" height="128" rx="22" fill={L.ink} />
        <text x="44" y="486" fontSize="19" fontWeight="650" fill="#fff">One design team</text>
        <text x="44" y="512" fontSize="14" fill="rgba(255,255,255,0.7)">The design system, research and one standard</text>
        <rect x="44" y="532" width="250" height="26" rx="13" fill="rgba(255,255,255,0.1)" />
        <text x="169" y="550" fontSize="13" fontWeight="600" fill="#fff" textAnchor="middle">25+ engineers build from it</text>
        <rect x="306" y="532" width="250" height="26" rx="13" fill={L.blue} />
        <text x="431" y="550" fontSize="13" fontWeight="600" fill="#fff" textAnchor="middle">Handoff 30% faster</text>
      </motion.svg>
    </div>
  );
}

/* Vault Split: the plan as advertised, the check, the real plan, checkout */
const VAULT = '/images/case-studies/vault';
function VaultStage({ p }: { p: MotionValue<number> }) {
  const v = useStep(p);
  const at = pick(v, [0.6, 0.69, 0.8], [0, 1, 2, 3]);
  const shot = (name: string, more = '') => <img src={`${VAULT}/${name}.webp`} alt="" draggable={false} className={`block w-full ${more}`} />;
  return (
    <Phone p={p}>
      {(sw) => (
        <>
          {/* these two screenshots start below the status bar */}
          <Layer on={at === 0} className="overflow-hidden bg-white">
            <div style={{ height: sw * 0.13 }} />
            <div className="overflow-hidden">{shot('cmp-promise-vault', 'scale-[1.03]')}</div>
            <div className="absolute inset-x-0 top-0 bg-white" style={{ height: sw * 0.15 }} />
          </Layer>
          <Layer on={at === 2} className="bg-white">
            <div style={{ height: sw * 0.13 }} />
            {shot('plan-reason')}
          </Layer>
          <Layer on={at === 1}>{shot('check', 'h-full object-cover object-top')}</Layer>
          <Layer on={at === 3} className="bg-white">{shot('checkout', 'h-full object-cover object-top')}</Layer>
        </>
      )}
    </Phone>
  );
}

const STAGE: Record<string, (props: { p: MotionValue<number> }) => ReactNode> = {
  'sary-design-leadership': TeamStage,
  'sary-repeat-customers': SaryStage,
  'sary-usability-report': ReportStage,
  'sampo-ai-pricing': SampoStage,
  'vault-split': VaultStage,
  'fresh-order-placed': FreshStage,
};

/* ── themes: each card dressed in its own product ───────────────────
   Sary in its navy with the wordmark, the report as a printed page,
   Sampo in indigo with its mode dial, fresh in its own mint. One
   motif each, kept faint, so the screens stay the focus. */
type Theme = {
  bg: string;
  border: string;
  kicker: string;
  ink: string;
  sub: string;
  lead: { bg: string; ink: string; sub: string; border: string };
  tile: { bg: string; ink: string; sub: string; border: string };
  btn: { bg: string; ink: string };
  beatOn: string;
  beatOff: string;
  decor?: ReactNode;
};

const THEMES: Record<string, Theme> = {
  'vault-split': {
    // the product's own forest green and lime
    bg: '#16280F',
    border: 'rgba(169,235,96,0.22)',
    kicker: 'rgba(221,245,194,0.7)',
    ink: '#FFFFFF',
    sub: 'rgba(230,245,215,0.75)',
    lead: { bg: '#A9EB60', ink: '#16280F', sub: 'rgba(22,40,15,0.75)', border: 'transparent' },
    tile: { bg: 'rgba(169,235,96,0.1)', ink: '#FFFFFF', sub: 'rgba(221,245,194,0.7)', border: 'rgba(169,235,96,0.22)' },
    btn: { bg: '#A9EB60', ink: '#16280F' },
    beatOn: '#A9EB60',
    beatOff: 'rgba(169,235,96,0.2)',
  },
  'sary-design-leadership': {
    // the illustrations' own paper, ink and royal blue
    bg: '#F2F3EE',
    border: 'rgba(16,18,22,0.12)',
    kicker: '#55565E',
    ink: '#101216',
    sub: '#3F4048',
    lead: { bg: '#0343F8', ink: '#FFFFFF', sub: 'rgba(255,255,255,0.8)', border: 'transparent' },
    tile: { bg: '#FFFFFF', ink: '#101216', sub: '#55565E', border: 'rgba(16,18,22,0.14)' },
    btn: { bg: '#101216', ink: '#F2F3EE' },
    beatOn: '#0343F8',
    beatOff: 'rgba(16,18,22,0.14)',
  },
  'sary-repeat-customers': {
    bg: '#1D368D',
    border: 'rgba(255,255,255,0.16)',
    kicker: 'rgba(255,255,255,0.66)', // 5.6:1 on the Sary navy
    ink: '#FFFFFF',
    sub: 'rgba(255,255,255,0.7)',
    lead: { bg: '#FFFFFF', ink: '#1D368D', sub: '#4A5A8C', border: 'transparent' },
    tile: { bg: 'rgba(255,255,255,0.1)', ink: '#FFFFFF', sub: 'rgba(255,255,255,0.65)', border: 'rgba(255,255,255,0.14)' },
    btn: { bg: '#FFFFFF', ink: '#1D368D' },
    beatOn: '#FFFFFF',
    beatOff: 'rgba(255,255,255,0.2)',
  },
  'sary-usability-report': {
    bg: '#F2F6FB',
    border: 'rgba(30,58,138,0.14)',
    kicker: '#5B6478',
    ink: '#0F1B3D',
    sub: '#3D4A66',
    lead: { bg: '#1E3A8A', ink: '#FFFFFF', sub: 'rgba(255,255,255,0.75)', border: 'transparent' },
    tile: { bg: '#FFFFFF', ink: '#1E3A8A', sub: '#5B6478', border: 'rgba(30,58,138,0.12)' },
    btn: { bg: '#1E3A8A', ink: '#FFFFFF' },
    beatOn: '#1E3A8A',
    beatOff: 'rgba(30,58,138,0.15)',
    decor: (
      <>
        <div aria-hidden className="absolute left-0 right-0 top-0 h-1.5 bg-[#1E3A8A] pointer-events-none" />
      </>
    ),
  },
  'sampo-ai-pricing': {
    bg: '#211A60',
    border: 'rgba(139,133,255,0.28)',
    kicker: 'rgba(207,203,255,0.7)',
    ink: '#FFFFFF',
    sub: 'rgba(225,222,255,0.75)',
    lead: { bg: '#8B85FF', ink: '#14122B', sub: 'rgba(20,18,43,0.7)', border: 'transparent' },
    tile: { bg: 'rgba(139,133,255,0.12)', ink: '#FFFFFF', sub: 'rgba(207,203,255,0.7)', border: 'rgba(139,133,255,0.25)' },
    btn: { bg: '#8B85FF', ink: '#14122B' },
    beatOn: '#8B85FF',
    beatOff: 'rgba(139,133,255,0.2)',
  },
  'fresh-order-placed': {
    bg: '#E6F6ED',
    border: 'rgba(14,122,78,0.18)',
    kicker: '#3E7A5C',
    ink: '#0A3D27',
    sub: '#2F5E47',
    lead: { bg: '#0E7A4E', ink: '#FFFFFF', sub: 'rgba(255,255,255,0.8)', border: 'transparent' },
    tile: { bg: '#FFFFFF', ink: '#0A3D27', sub: '#4E7A63', border: 'rgba(14,122,78,0.14)' },
    btn: { bg: '#0E7A4E', ink: '#FFFFFF' },
    beatOn: '#0E7A4E',
    beatOff: 'rgba(14,122,78,0.18)',
  },
};

/* ── the cover: a cream card, with the app in its own colour panel ──
   The words sit on paper and the product sits in a panel of its own
   colour, like a cover. The chip names the product, the proof slot
   carries the case study's own numbers. */
/* the panel is a step lighter or darker than the card, in the product's own colour */
const COVER: Record<string, { panel: string; tag: string; tagAr: string }> = {
  'sary-design-leadership': { panel: '#E2E4DA', tag: 'Leadership playbook', tagAr: 'دليل القيادة' },
  'sary-repeat-customers': { panel: '#2A47A6', tag: 'Sary · Buy Again', tagAr: 'ساري · اطلب مجددًا' },
  'sary-usability-report': { panel: '#DFE7F3', tag: 'Sary · Usability report', tagAr: 'ساري · تقرير سهولة الاستخدام' },
  'sampo-ai-pricing': { panel: '#2E2683', tag: 'Sampo AI · Pricing', tagAr: 'سامبو · التسعير' },
  'vault-split': { panel: '#223B18', tag: 'Vault Split · Concept', tagAr: 'فولت سبليت · فكرة' },
  'fresh-order-placed': { panel: '#CDEBDA', tag: 'fresh · Order placed', tagAr: 'فريش · تم الطلب' },
};

/* a chip with a few tabs peeking out behind it */
function Tag({ th, children }: { th: Theme; children: ReactNode }) {
  return (
    <span className="relative inline-flex">
      {[3, 2, 1].map((k) => (
        <span
          key={k}
          aria-hidden
          className="absolute inset-0 rounded-[12px] border"
          style={{ transform: `translateX(calc(${k * 9}px * var(--dir, 1)))`, background: th.bg, borderColor: th.tile.border, opacity: 1 - k * 0.22 }}
        />
      ))}
      <span className="relative rounded-[12px] border px-3.5 py-2 text-[14px] md:text-[15px] font-medium" style={{ background: th.bg, borderColor: th.tile.border, color: th.ink }}>
        <span aria-hidden className="absolute inset-0 rounded-[12px]" style={{ background: th.tile.bg }} />
        <span className="relative">{children}</span>
      </span>
    </span>
  );
}

/* the numbers count up as the card arrives */
function Stats({ p, stats, th, size = 'clamp(56px,6vw,104px)' }: { p: MotionValue<number>; stats: Stat[]; th: Theme; size?: string }) {
  const v = useStep(p);
  const t = clamp01(v / 0.12);
  const eased = 1 - Math.pow(1 - t, 3);
  const show = (s: Stat) => {
    const n = s.v * eased;
    const body = s.dp ? n.toFixed(s.dp) : Math.round(n).toLocaleString('en-US');
    return `${s.pre ?? ''}${body}${s.suf ?? ''}`;
  };
  const [lead, ...rest] = stats;
  return (
    <div className="flex items-end gap-8 xl:gap-12">
      <div className="min-w-0">
        <p dir="ltr" className="font-extrabold tabular-nums leading-[0.85] tracking-[-0.06em] whitespace-nowrap rtl:text-right" style={{ color: th.beatOn, fontSize: size }}>
          {show(lead)}
        </p>
        <p className="text-sm md:text-base mt-3 leading-snug" style={{ color: th.sub }}>
          {lead.k}
          {lead.note && <span className="opacity-70"> · {lead.note}</span>}
        </p>
      </div>
      {rest.length > 0 && <dl className="grid gap-3 pb-1 ps-6 xl:ps-8 max-xl:hidden" style={{ borderInlineStart: `1px solid ${th.tile.border}` }}>
        {rest.map((s2) => (
          <div key={s2.k} className="flex items-baseline gap-2.5 whitespace-nowrap">
            <dt className="sr-only">{s2.k}</dt>
            <dd dir="ltr" className="text-xl xl:text-2xl font-bold tabular-nums tracking-[-0.04em]" style={{ color: th.ink }}>
              {show(s2)}
            </dd>
            <span aria-hidden className="text-sm" style={{ color: th.sub }}>
              {s2.k}
            </span>
          </div>
        ))}
      </dl>}
    </div>
  );
}

/* ── one card ──────────────────────────────────────────────────────── */

const STICK = 88; // under the floating nav
const GAP_VH = 1.4; // scroll spent on each card's story, in viewport heights

/* the case in five steps. On screen one at a time, all of them always
   there for screen readers. `still` writes all five out. */
function Steps({ p, steps, th, still }: { p: MotionValue<number>; steps: string[]; th: Theme; still: boolean }) {
  const v = useStep(p);
  const { tr } = useLang();
  const now = Math.min(STEPS.length - 1, Math.floor(clamp01(v) * STEPS.length * 0.999));
  return (
    <div className="max-w-[36rem]">
      {!still && (
        <div aria-hidden className="mb-3 flex gap-1.5 lg:mb-[clamp(10px,2.2svh,20px)] lg:gap-2.5">
          {STEPS.map((s, k) => (
            <span key={s[0]} className="flex-1 lg:flex-auto">
              <span className="block h-1 rounded-full transition-colors duration-300" style={{ background: k <= now ? th.beatOn : th.beatOff }} />
              <span className="mt-2 hidden whitespace-nowrap text-[13px] font-semibold transition-opacity duration-300 lg:block" style={{ color: th.ink, opacity: k === now ? 1 : 0.72 }}>
                {tr(...s)}
              </span>
            </span>
          ))}
        </div>
      )}
      <ol className={still ? 'grid gap-3.5 lg:mb-5' : 'grid'}>
        {steps.map((t, k) => (
          <li
            key={t}
            className={still ? '' : 'col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'}
            style={still ? undefined : { opacity: k === now ? 1 : 0, transform: `translateY(${k === now ? 0 : k < now ? -10 : 10}px)` }}
          >
            <span className={`block text-[14px] font-semibold ${still ? '' : 'lg:sr-only'}`} style={{ color: th.ink }}>
              {tr(...STEPS[k])}
            </span>
            <span className={`mt-0.5 block text-pretty leading-snug ${still ? 'text-[15px] md:text-base' : 'text-base md:text-[clamp(17px,2.4svh,21px)] md:leading-[1.35] max-lg:[@media(max-height:740px)]:text-[15px]'}`} style={{ color: still ? th.sub : th.ink }}>
              {t}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Card({
  project,
  i,
  n,
  enter,
  story,
  cover,
  still,
  onOpen,
}: {
  project: Project;
  i: number;
  n: number;
  enter: MotionValue<number>;
  story: MotionValue<number>;
  cover: MotionValue<number>;
  still: boolean;
  onOpen?: () => void;
}) {
  const right = i % 2 === 1;
  const { isAr, tr } = useLang();
  const copy = isAr && COPY_AR[project.id] ? { ...COPY[project.id], ...COPY_AR[project.id] } : COPY[project.id];
  const stats = STATS[project.id]?.map((s, k) => (isAr && STATS_AR[project.id]?.[k] ? { ...s, ...STATS_AR[project.id][k] } : s));
  const th = THEMES[project.id];
  const cv = COVER[project.id];
  const Stage = STAGE[project.id];
  const x = useTransform(enter, [0, 1], [right ? '14%' : '-14%', '0%']);
  const rot = useTransform(enter, [0, 1], [right ? 4 : -4, 0]);
  const scale = useTransform([enter, cover], ([e, c]: number[]) => (0.88 + 0.12 * e) * (1 - 0.07 * c));
  const dim = useTransform(cover, [0, 1], [0, 0.55]);

  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const logged = useRef(false);
  if (seen && !logged.current) {
    logged.current = true;
    track('case_card_view', { id: project.id });
  }

  return (
    <motion.div
      ref={ref}
      className={still ? 'mb-6 w-full' : 'sticky w-full'}
      style={still ? undefined : { top: STICK + i * 12, height: `min(880px, calc(100svh - ${STICK + 16 + (n - 1) * 12}px))`, zIndex: i + 1, marginBottom: i < n - 1 ? `${GAP_VH * 100}svh` : 0 }}
    >
      <motion.div
        onClick={onOpen}
        className={`relative h-full w-full overflow-hidden rounded-[30px] md:rounded-[40px] grid ${still ? 'grid-rows-[auto_360px] lg:grid-rows-[minmax(680px,auto)]' : 'grid-rows-[auto_minmax(0,1fr)] lg:grid-rows-1'} lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] gap-2 md:gap-4 p-2.5 md:p-4 lg:p-5 ${onOpen ? 'cursor-pointer' : ''}`}
        style={{
          x: still ? 0 : x,
          rotate: still ? 0 : rot,
          scale: still ? 1 : scale,
          transformOrigin: right ? '100% 0%' : '0% 0%',
          background: th.bg,
          border: `1px solid ${th.border}`,
          boxShadow: '0 -30px 60px -30px rgba(0,0,0,0.9)',
        }}
      >
        {/* the words, on paper */}
        <div className="relative z-10 flex flex-col justify-between gap-4 p-4 md:p-6 lg:px-8 lg:py-[clamp(14px,3.4svh,32px)] rtl:[--dir:-1]">
          <div>
            <div className="mb-4 md:mb-[clamp(12px,2.6svh,24px)] max-lg:[@media(max-height:740px)]:hidden">
              <Tag th={th}>{isAr ? cv.tagAr : cv.tag}</Tag>
            </div>
            <h3 className="leading-[1.02] max-w-[15ch] text-balance text-[clamp(26px,3.6vw+16px,46px)] lg:text-[clamp(32px,min(3.6vw,6svh),62px)]" style={{ color: th.ink }}>
              {copy.name}
            </h3>
            <div className="mt-4 lg:mt-[clamp(14px,4svh,38px)]">
              <Steps p={story} steps={copy.steps} th={th} still={still} />
            </div>
          </div>
          <div className="grid gap-[clamp(14px,2.6svh,24px)]">
            {stats && (
              <div className="hidden lg:block">
                <Stats p={story} stats={stats} th={th} size="clamp(40px,min(4.4vw,8svh),76px)" />
              </div>
            )}
            {onOpen && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpen();
                }}
                className="group flex-none w-fit inline-flex items-center gap-2 rounded-full text-[15px] md:text-base font-semibold ps-6 pe-5 py-3 md:py-[clamp(10px,1.6svh,14px)] transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ background: th.btn.bg, color: th.btn.ink, outlineColor: th.btn.bg }}
              >
                {tr('View case', 'عرض الدراسة')}
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
              </button>
            )}
          </div>
        </div>
        {/* the app, in its own colour */}
        <div className="relative min-h-0 overflow-hidden rounded-[22px] md:rounded-[30px]" style={{ background: cv.panel }} aria-hidden dir="ltr">
          {Stage && <Stage p={story} />}
        </div>
        {/* sinks back as the next card covers it */}
        <motion.span aria-hidden className="pointer-events-none absolute inset-0 z-20 bg-black" style={{ opacity: still ? 0 : dim }} />
      </motion.div>
    </motion.div>
  );
}

export function CaseReel({ projects, onOpen }: { projects: (Project & { category?: string })[]; onOpen?: (id: string) => void }) {
  const list = projects.filter((p) => STAGE[p.id]);
  const n = list.length;
  const still = useStill();
  const ref = useRef<HTMLDivElement>(null);
  // where the reel starts on the page, and the card rhythm, in px
  const geo = useRef({ top: 0, vh: 800, step: 800 + 720 });
  useEffect(() => {
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      const first = el.firstElementChild as HTMLElement | null;
      const vh = window.innerHeight;
      const cardH = first?.offsetHeight ?? vh * 0.8;
      geo.current = { top: el.getBoundingClientRect().top + window.scrollY, vh, step: cardH + vh * GAP_VH };
    };
    measure();
    window.addEventListener('resize', measure);
    const ro = new ResizeObserver(measure);
    if (ref.current) ro.observe(ref.current);
    return () => {
      window.removeEventListener('resize', measure);
      ro.disconnect();
    };
  }, []);

  const { scrollY } = useScroll();
  // scroll position measured from the moment card 0 would pin
  const rel = useTransform(scrollY, (y) => y - (geo.current.top - STICK));
  const enters = list.map((_, i) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useTransform(rel, (r) => (still ? 1 : clamp01((r - (i * geo.current.step - geo.current.vh * 0.85)) / (geo.current.vh * 0.85)))),
  );
  const stories = list.map((_, i) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useTransform(rel, (r) => (still ? 1 : clamp01((r - (i * geo.current.step - geo.current.vh * 0.2)) / (geo.current.vh * GAP_VH * 0.95)))),
  );
  const covers = list.map((_, i) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useTransform(rel, (r) => (i === n - 1 ? 0 : clamp01((r - ((i + 1) * geo.current.step - geo.current.vh * 0.85)) / (geo.current.vh * 0.85)))),
  );

  return (
    <div ref={ref} className="relative mx-auto max-w-[1440px] px-3 md:px-6 pb-24">
      {list.map((p, i) => (
        <Card key={p.id} project={p} i={i} n={n} enter={enters[i]} story={stories[i]} cover={covers[i]} still={still} onOpen={onOpen && p.hasStudy ? () => onOpen(p.id) : undefined} />
      ))}
      {/* a margin on the last card would cut its pin short, so it gets room here */}
      {!still && <div aria-hidden style={{ height: `${GAP_VH * 100}svh` }} />}
    </div>
  );
}
