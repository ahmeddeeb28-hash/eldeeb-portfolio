import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { useLang } from '../lib/i18n';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SaryPhone } from './case-studies/sary/SaryPhone';
import { FreshPhone, type PhoneState } from './case-studies/fresh/FreshPhone';
import { DesktopFrame, PreviewView, type ModeId } from './case-studies/sampo/SampoUI';
import { track } from '../lib/analytics';
import { IPhone, iphoneW } from './IPhone';

/* ── Case reel ───────────────────────────────────────
   The Work section as one scroll sequence. Each case is a large card
   that slides in from its side, pins under the nav and plays its
   app's key moment on the real screens while you keep scrolling;
   then the next card slides up over it and the one beneath sinks
   back a little. Scrolling back plays everything in reverse.

     Sary     home → Buy Again hub → Add all → in the cart (39 → 3 taps)
     Report   the funnel narrows to 3,357, then the Discover heatmap
     Sampo    the mode selector: Careful → High Impact → Balanced → live
     fresh    Pay → the five second window runs → placed, to tracking

   With reduced motion the cards still stack but every screen rests
   on its final moment. */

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

const COPY: Record<string, { name: string; line: string; tint: string; beats: string[] }> = {
  'sary-design-leadership': {
    name: 'How I lead design teams',
    line: 'One owner per objective, a steady rhythm, one source of truth. I used it at Sary and Lobah.',
    tint: '#0343F8',
    beats: ['Building the team behind the product', 'Making a priority actionable', 'Turning critique into a decision', 'Coaching through the work'],
  },
  'sary-repeat-customers': {
    name: 'Restock in 3 taps, not 39',
    line: 'A Buy Again hub for grocery stores. Repeat purchases up 28%, order value up 27%.',
    tint: '#1D368D',
    beats: ['A store owner opens Sary to restock', 'The Buy Again hub has the usual basket ready', 'Add all: 18 items in the cart in one tap'],
  },
  'sary-usability-report': {
    name: 'Where shoppers dropped off, and why',
    line: 'My quarterly usability report: the catalogue funnel and the heatmaps behind it.',
    tint: '#1E3A8A',
    beats: ['34,860 shoppers opened the catalogue', 'Every step lost more of them', 'Only 3,357 reached Discover, and the heatmap shows why'],
  },
  'sampo-ai-pricing': {
    name: 'AI pricing merchants can trust',
    line: 'An AI that sets store prices, with every strategy explained, previewed and reversible.',
    tint: '#4338CA',
    beats: ['Careful: small, safe nudges', 'High Impact: more reach, less profit', 'Balanced: best profit for moderate risk', 'Tested before anything goes live'],
  },
  'vault-split': {
    name: 'See your real plan before you buy',
    line: 'Buy now, pay later that shows the real first payment, and why, on the product page.',
    tint: '#16280F',
    beats: ['Choose how to pay', 'A 10-second check', 'The real plan, with a reason', 'Same plan at checkout'],
  },
  'fresh-order-placed': {
    name: 'Five seconds to fix an order',
    line: 'The spinner after Pay became a window to change the address or items, then tracking.',
    tint: '#0E7A4E',
    beats: ['Pay, and a five second window opens', 'Fix the address or the items while it runs', 'Placed, and straight on to tracking'],
  },
};

/* Arabic copy for the cards, same order as COPY and STATS */
const COPY_AR: Record<string, { name: string; line: string; beats: string[] }> = {
  'sary-design-leadership': {
    name: 'هكذا أقود فرق التصميم',
    line: 'لكل هدف صاحب واحد، وللعمل إيقاع ثابت، وللقرار مرجع واحد. استخدمتها في ساري وفي Lobah.',
    beats: ['أبني الفريق قبل المنتج', 'أحوّل الأولوية إلى خطوة لها صاحب', 'أحوّل النقد إلى قرار', 'وأدرّب الفريق داخل العمل نفسه'],
  },
  'sary-repeat-customers': {
    name: '3 لمسات للتموين بدل 39',
    line: 'صاحب البقالة يطلب السلة نفسها كل أسبوع، فجعلتها جاهزة له في «اطلب مجددًا». ارتفعت المشتريات المتكررة 28٪ وقيمة الطلب 27٪ بعدها.',
    beats: ['صاحب محل يفتح ساري ليملأ رفوفه', 'سلّته المعتادة تنتظره جاهزة', '«أضف الكل»: 18 منتجًا في السلة بلمسة واحدة'],
  },
  'sary-usability-report': {
    name: 'أين توقّف المتسوقون، ولماذا',
    line: 'تقريري الفصلي عن سهولة الاستخدام: تتبّعت رحلة المتسوق في الكتالوج خطوة بخطوة، وخرائط الحرارة كشفت السبب.',
    beats: ['34,860 متسوقًا فتحوا الكتالوج', 'ومع كل خطوة كنا نخسر بعضهم', '3,357 فقط وصلوا إلى «اكتشف»، وخريطة الحرارة تقول لماذا'],
  },
  'sampo-ai-pricing': {
    name: 'تسعير ذكي يثق به التاجر',
    line: 'ذكاء اصطناعي يقترح أسعار المتجر، والقرار يبقى للتاجر: يرى سبب كل استراتيجية، ويجرّبها قبل أن تعمل، ويتراجع عنها متى شاء.',
    beats: ['الحذر: خطوات صغيرة وآمنة', 'الأثر الأكبر: وصول أوسع وربح أقل', 'المتوازن: أفضل ربح بمخاطرة محسوبة', 'لا شيء يعمل قبل أن يُختبر'],
  },
  'vault-split': {
    name: 'خطتك الحقيقية، قبل أن تشتري',
    line: 'اشترِ الآن وادفع لاحقًا، من دون مفاجآت: الدفعة الأولى الحقيقية وسببها أمامك على صفحة المنتج.',
    beats: ['اختر طريقة الدفع', 'فحص يستغرق 10 ثوانٍ', 'خطتك الحقيقية، ومعها السبب', 'والخطة نفسها عند الدفع'],
  },
  'fresh-order-placed': {
    name: 'خمس ثوانٍ لتصحيح الطلب',
    line: 'بدل أن ينتظر العميل دائرة التحميل بعد الدفع، صارت تلك الثواني فرصة لتعديل العنوان أو المنتجات، ثم التتبع مباشرة.',
    beats: ['تدفع، فتبدأ خمس ثوانٍ', 'عدّل العنوان أو المنتجات خلالها', 'تم الطلب، وإلى التتبع مباشرة'],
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
   One hero screen per card, standing in its panel and running off the
   bottom edge. It drifts up slowly on a spring as the story plays, and
   its moments crossfade rather than jump, so the panel stays calm. */

const SOFT = 'transition-opacity duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]';

function Rise({ p, top = '9%', className = '', children }: { p: MotionValue<number>; top?: string; className?: string; children: ReactNode }) {
  const reduced = useReducedMotion();
  const raw = useTransform(p, [0, 1], [56, -8]);
  const y = useSpring(raw, { stiffness: 50, damping: 22, mass: 0.8 });
  return (
    <motion.div className={`absolute left-1/2 ${className}`} style={{ top, x: '-50%', y: reduced ? 0 : y }}>
      {children}
    </motion.div>
  );
}

/* a real iPhone that starts near the top and runs a little past the bottom */
const phoneW = (box: { w: number; h: number }, cap = 0.6) => Math.min(box.w * cap, iphoneW(box.h * 1.02));

function SaryStage({ p }: { p: MotionValue<number> }) {
  const v = useStep(p);
  const [ref, box] = useBox<HTMLDivElement>();
  const w = phoneW(box);
  return (
    <div ref={ref} className="absolute inset-0">
      {w > 0 && (
        <Rise p={p}>
          <IPhone width={w} finish="deep-blue">{(sw) => (
          <SaryPhone
            device
            state={v < 0.22 ? 'home' : 'hub'}
            width={sw}
            pressed={v >= 0.5 && v < 0.58}
            flying={v >= 0.58 && v < 0.7}
            added={v >= 0.7}
            badge={v >= 0.7 ? 21 : undefined}
            cartBar={v >= 0.7}
          />
          )}</IPhone>
        </Rise>
      )}
    </div>
  );
}

function ReportStage({ p }: { p: MotionValue<number> }) {
  const [ref, box] = useBox<HTMLDivElement>();
  const w = phoneW(box);
  return (
    <div ref={ref} className="absolute inset-0">
      {w > 0 && (
        <Rise p={p}>
          {/* the heatmap screenshot is cropped to its content, so the
              status bar sits above it */}
          <IPhone width={w}>
            {(sw) => (
              <div className="flex h-full flex-col">
                <div className="flex flex-none items-center justify-between font-semibold text-[#0F1B3D]" style={{ height: sw * 0.13, padding: `0 ${sw * 0.09}px`, fontSize: sw * 0.042 }}>
                  <span>9:41</span>
                  <span style={{ width: sw * 0.06, height: sw * 0.028, borderRadius: sw * 0.008, border: '1.5px solid rgba(15,27,61,0.7)' }} />
                </div>
                <img src="/images/case-studies/sary-report/heat-2-screen.webp" alt="" aria-hidden className="min-h-0 w-full flex-1 object-cover object-top" />
              </div>
            )}
          </IPhone>
        </Rise>
      )}
    </div>
  );
}

function SampoStage({ p }: { p: MotionValue<number> }) {
  const v = useStep(p);
  const sel = pick<ModeId>(v, [0.3, 0.52], ['careful', 'high', 'balanced']);
  const stage = pick(v, [0.72, 0.86], ['preview', 'confirm', 'live'] as const);
  return (
    <div className="absolute inset-0">
      {/* the dashboard runs off the right and bottom edges, larger than
          the panel, so it reads as a view into the product, not a slide */}
      <Rise p={p} top="11%" className="w-[128%] min-w-[640px] max-w-[980px] !left-[8%]">
        <div style={{ transform: 'translateX(50%)' }}>
          <div className="rounded-xl overflow-hidden shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
            <DesktopFrame canvasH={830} url="app.sampo.ai/strategies/returning-visitor">
              <PreviewView selected={sel} stage={stage} interactive={false} />
            </DesktopFrame>
          </div>
        </div>
      </Rise>
    </div>
  );
}

function FreshStage({ p }: { p: MotionValue<number> }) {
  const v = useStep(p);
  const [ref, box] = useBox<HTMLDivElement>();
  const w = phoneW(box);
  const pay = clamp01(v / 0.38);
  const state: PhoneState = v < 0.38 ? 'placing' : v < 0.45 ? 'sent' : v < 0.7 ? 'edit-address' : v < 0.78 ? 'burst' : 'placed';
  return (
    <div ref={ref} className="absolute inset-0">
      {w > 0 && (
        <Rise p={p}>
          <IPhone width={w}>{(sw) => <FreshPhone device state={state} progress={v < 0.38 ? pay : v < 0.7 ? 0.38 : 1} width={sw} />}</IPhone>
        </Rise>
      )}
    </div>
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
  const beat = Math.min(3, Math.floor(clamp01(v) * 4 * 0.999));
  const reduced = useReducedMotion();
  const raw = useTransform(p, [0, 1], [24, -6]);
  const y = useSpring(raw, { stiffness: 50, damping: 22, mass: 0.8 });
  const show = (k: number): CSSProperties => ({ opacity: beat >= k ? 1 : 0, transform: `translateY(${beat >= k ? 0 : 10}px)`, transition: 'opacity .7s cubic-bezier(.22,1,.36,1), transform .7s cubic-bezier(.22,1,.36,1)' });
  const font = 'Inter, system-ui, sans-serif';
  const dx = (i: number) => 66 + i * 66.9;
  return (
    <div className="absolute inset-0 grid place-items-center p-[5%]">
      <motion.svg viewBox="0 0 600 600" className="h-full w-full max-w-[680px]" style={{ y: reduced ? 0 : y, fontFamily: font }}>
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

/* Vault Split: one phone, the Nafath check giving way to the real plan */
const VAULT_BACK = '/images/case-studies/vault/check.webp';
const VAULT_FRONT = '/images/case-studies/vault/plan-reason.webp';
function VaultStage({ p }: { p: MotionValue<number> }) {
  const v = useStep(p);
  const [ref, box] = useBox<HTMLDivElement>();
  const w = phoneW(box);
  const plan = v >= 0.35;
  return (
    <div ref={ref} className="absolute inset-0">
      {w > 0 && (
        <Rise p={p}>
          <IPhone width={w}>
            {(sw) => (
              <>
                {/* the plan screenshot starts below the status bar */}
                <div className="absolute inset-0 flex flex-col bg-white">
                  <div className="flex-none" style={{ height: sw * 0.13 }} />
                  <img src={VAULT_FRONT} alt="" draggable={false} className="block w-full" style={{ clipPath: `inset(0 round ${sw * 0.1}px ${sw * 0.1}px 0 0)` }} />
                </div>
                <img src={VAULT_BACK} alt="" draggable={false} className={`absolute inset-0 h-full w-full object-cover object-top ${SOFT}`} style={{ opacity: plan ? 0 : 1 }} />
              </>
            )}
          </IPhone>
        </Rise>
      )}
    </div>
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

/* the numbers count up with the card's story */
function Stats({ p, stats, th, size = 'clamp(56px,6vw,104px)' }: { p: MotionValue<number>; stats: Stat[]; th: Theme; size?: string }) {
  const v = useStep(p);
  const t = clamp01(v / 0.45);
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
      {rest.length > 0 && <dl className="grid gap-3 pb-1 ps-6 xl:ps-8" style={{ borderInlineStart: `1px solid ${th.tile.border}` }}>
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
const GAP_VH = 0.9; // scroll spent on each card's story, in viewport heights

function Beat({ p, beats, th }: { p: MotionValue<number>; beats: string[]; th: Theme }) {
  const v = useStep(p);
  const i = Math.min(beats.length - 1, Math.floor(clamp01(v) * beats.length * 0.999));
  return (
    <div className="min-h-[2.6em] max-w-xl">
      <AnimatePresence mode="wait" initial={false}>
        <motion.p key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="text-sm md:text-base font-medium leading-snug" style={{ color: th.sub }}>
          {beats[i]}
        </motion.p>
      </AnimatePresence>
      <div className="flex gap-1.5 mt-2.5">
        {beats.map((b, k) => (
          <span key={b} className="h-1 flex-1 rounded-full transition-colors duration-300" style={{ background: k <= i ? th.beatOn : th.beatOff }} />
        ))}
      </div>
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
  onOpen,
}: {
  project: Project;
  i: number;
  n: number;
  enter: MotionValue<number>;
  story: MotionValue<number>;
  cover: MotionValue<number>;
  onOpen?: () => void;
}) {
  const reduced = useReducedMotion();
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
      className="sticky w-full"
      style={{ top: STICK + i * 12, height: `min(880px, calc(100svh - ${STICK + 16 + (n - 1) * 12}px))`, zIndex: i + 1, marginBottom: i < n - 1 ? `${GAP_VH * 100}svh` : 0 }}
    >
      <motion.div
        onClick={onOpen}
        className={`relative h-full w-full overflow-hidden rounded-[30px] md:rounded-[40px] grid grid-rows-[auto_minmax(0,1fr)] lg:grid-rows-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] gap-2 md:gap-4 p-2.5 md:p-4 lg:p-5 ${onOpen ? 'cursor-pointer' : ''}`}
        style={{
          x: reduced ? 0 : x,
          rotate: reduced ? 0 : rot,
          scale: reduced ? 1 : scale,
          transformOrigin: right ? '100% 0%' : '0% 0%',
          background: th.bg,
          border: `1px solid ${th.border}`,
          boxShadow: '0 -30px 60px -30px rgba(0,0,0,0.9)',
        }}
      >
        {/* the words, on paper */}
        <div className="relative z-10 flex flex-col justify-between gap-5 p-4 md:p-6 lg:p-8 rtl:[--dir:-1]">
          <div>
            <div className="mb-5 md:mb-7">
              <Tag th={th}>{isAr ? cv.tagAr : cv.tag}</Tag>
            </div>
            <h3 className="leading-[1.02] max-w-[14ch]" style={{ fontSize: 'clamp(32px, 3.6vw, 62px)', color: th.ink }}>
              {copy.name}
            </h3>
            <p className="text-base md:text-[19px] leading-snug mt-4 md:mt-6 max-w-[34rem]" style={{ color: th.sub }}>
              {copy.line}
            </p>
          </div>
          <div className="grid gap-6">
            {stats && (
              <div className="hidden lg:block">
                <Stats p={story} stats={stats} th={th} size="clamp(44px,4.4vw,76px)" />
              </div>
            )}
            <div className="hidden lg:block">
              <Beat p={story} beats={copy.beats} th={th} />
            </div>
            {onOpen && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpen();
                }}
                className="group flex-none w-fit inline-flex items-center gap-2 rounded-full text-[15px] md:text-base font-semibold ps-6 pe-5 py-3 md:py-3.5 transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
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
        <motion.span aria-hidden className="pointer-events-none absolute inset-0 z-20 bg-black" style={{ opacity: reduced ? 0 : dim }} />
      </motion.div>
    </motion.div>
  );
}

export function CaseReel({ projects, onOpen }: { projects: (Project & { category?: string })[]; onOpen?: (id: string) => void }) {
  const list = projects.filter((p) => STAGE[p.id]);
  const n = list.length;
  const reduced = useReducedMotion();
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
    useTransform(rel, (r) => (reduced ? 1 : clamp01((r - (i * geo.current.step - geo.current.vh * 0.85)) / (geo.current.vh * 0.85)))),
  );
  const stories = list.map((_, i) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useTransform(rel, (r) => (reduced ? 1 : clamp01((r - (i * geo.current.step - geo.current.vh * 0.2)) / (geo.current.vh * GAP_VH * 0.95)))),
  );
  const covers = list.map((_, i) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useTransform(rel, (r) => (i === n - 1 ? 0 : clamp01((r - ((i + 1) * geo.current.step - geo.current.vh * 0.85)) / (geo.current.vh * 0.85)))),
  );

  return (
    <div ref={ref} className="relative mx-auto max-w-[1440px] px-3 md:px-6 pb-24">
      {list.map((p, i) => (
        <Card key={p.id} project={p} i={i} n={n} enter={enters[i]} story={stories[i]} cover={covers[i]} onOpen={onOpen && p.hasStudy ? () => onOpen(p.id) : undefined} />
      ))}
      {/* a margin on the last card would cut its pin short, so it gets room here */}
      <div aria-hidden style={{ height: `${GAP_VH * 100}svh` }} />
    </div>
  );
}
