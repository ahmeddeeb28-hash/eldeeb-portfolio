import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useLang } from '../lib/i18n';

/* ── Visual hooks ─────────────────────────────────────
   A carousel of real app screens from the Figma files, one product per
   slide. The screen in the middle is the one being talked about; its
   neighbours sit behind it so you can see where the flow goes. It walks
   through the screens on its own, then moves on to the next product.
   Tap a screen, a step, or swipe to take over. It stops when it is off
   screen, while you hover it, and never auto-plays with reduced motion. */

type Shot = { id: string; label: [string, string]; line: [string, string] };
type Product = {
  key: string;
  name: string;
  kind: [string, string];
  pitch: [string, string];
  dir: string;
  tint: string;
  accent: string;
  caseId?: string;
  shots: Shot[];
};

const PRODUCTS: Product[] = [
  {
    key: 'fresh',
    name: 'fresh',
    kind: ['Food and grocery app', 'تطبيق طعام وبقالة'],
    pitch: [
      'The food does the selling. Big dishes, a chef you can put a face to, and bundles that already know what you need.',
      'الأكل هو اللي يبيع. أطباق كبيرة وواضحة، وشيف تعرف وجهه، وباقات تعرف مسبقاً ما تحتاجه.',
    ],
    dir: '/images/case-studies/hooks/fresh',
    tint: '#0C1712',
    accent: '#2E9E68',
    caseId: 'fresh-order-placed',
    shots: [
      { id: 'home', label: ['Home', 'الرئيسية'], line: ['Food, grocery and dine out one tap away, with your live order right on top.', 'طعام وبقالة ومطاعم بلمسة واحدة، وطلبك الحالي أمامك في الأعلى.'] },
      { id: 'dish', label: ['Dish', 'الطبق'], line: ['Take out what you don’t want, add what you do, and watch the price follow.', 'احذف ما لا تريده وأضف ما تريده، والسعر يتغيّر معك.'] },
      { id: 'kit', label: ['Bundle', 'الباقة'], line: ['A recipe kit with everything in it. Untick what’s already in your kitchen.', 'باقة وصفة فيها كل شيء. ألغِ ما هو موجود في مطبخك.'] },
      { id: 'chef', label: ['Chef', 'الشيف'], line: ['A real person behind the food, in their own words, with the dishes they’re proud of.', 'شخص حقيقي خلف الأكل، بكلماته، ومعه الأطباق التي يفخر بها.'] },
      { id: 'product', label: ['Details', 'التفاصيل'], line: ['Packs show the saving before you pick one, not after.', 'العبوات توضّح التوفير قبل أن تختار، لا بعده.'] },
      { id: 'restaurant', label: ['Restaurant', 'المطعم'], line: ['Offers, and how close you are to free delivery, while you’re still browsing.', 'العروض، وكم بقي لك على التوصيل المجاني، وأنت ما زلت تتصفّح.'] },
      { id: 'tracking', label: ['Tracking', 'التتبّع'], line: ['Who’s bringing it, when it lands, and a tip in one tap.', 'من يوصل طلبك، ومتى يصل، والإكرامية بلمسة واحدة.'] },
    ],
  },
  {
    key: 'courier',
    name: 'Launchpad',
    kind: ['Driver app', 'تطبيق السائق'],
    pitch: [
      'A long day on the road, one screen at a time. Each one tells the driver the next thing to do, and nothing else.',
      'يوم طويل على الطريق، شاشة بعد شاشة. كل شاشة تقول للسائق الخطوة التالية فقط، ولا شيء غيرها.',
    ],
    dir: '/images/case-studies/hooks/courier',
    tint: '#0B1024',
    accent: '#4C63E6',
    shots: [
      { id: 'shift', label: ['Shift', 'الوردية'], line: ['The whole day at a glance, and the one task that comes next.', 'اليوم كله في نظرة، والمهمة التالية فقط.'] },
      { id: 'route', label: ['Route', 'المسار'], line: ['Every stop in order, on the map, before the engine starts.', 'كل المحطات بالترتيب على الخريطة قبل أن تبدأ.'] },
      { id: 'gate', label: ['Gate', 'البوابة'], line: ['At the warehouse it’s one big number. You read it from the driver’s seat.', 'في المستودع رقم واحد كبير، تقرؤه وأنت في مقعدك.'] },
      { id: 'customer', label: ['On the way', 'في الطريق'], line: ['The store, the owner’s note, and how long is left.', 'المتجر، وملاحظة صاحبه، وكم بقي من الوقت.'] },
      { id: 'cash', label: ['Cash', 'الدفع'], line: ['Cash taken, change worked out for you.', 'استلمت النقد، والباقي محسوب لك.'] },
      { id: 'delivered', label: ['Delivered', 'تم التسليم'], line: ['Confirmed, and what’s next is already waiting.', 'تم التأكيد، والخطوة التالية جاهزة.'] },
      { id: 'wallet', label: ['Wallet', 'المحفظة'], line: ['What you’re carrying, what you owe, what you earned today.', 'ما تحمله، وما عليك، وما كسبته اليوم.'] },
    ],
  },
];

const STEP_MS = 3400;
const EASE = [0.22, 1, 0.36, 1] as const;

function Phone({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) {
  return (
    <div
      className="relative w-full overflow-hidden bg-black"
      style={{
        aspectRatio: '440 / 956',
        borderRadius: '13% / 6%',
        boxShadow:
          '0 0 0 7px #07090C, 0 0 0 8px #5E6167, 0 0 0 9.5px #2B2E33, 0 40px 80px -30px rgba(0,0,0,0.8)',
      }}
    >
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-cover object-top"
      />
    </div>
  );
}

export function VisualHooks({ onOpen }: { onOpen?: (id: string) => void }) {
  const { tr, isAr } = useLang();
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { margin: '-15% 0px -15% 0px' });
  const [p, setP] = useState(0);
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const [touched, setTouched] = useState(false);

  const prod = PRODUCTS[p];
  const n = prod.shots.length;
  const playing = inView && !hold && !reduce && !touched;
  const t = (pair: [string, string]) => tr(pair[0], pair[1]);

  const go = useCallback(
    (step: number) => {
      const next = i + step;
      if (next >= n) {
        setP((p + 1) % PRODUCTS.length);
        setI(0);
      } else if (next < 0) {
        const pp = (p - 1 + PRODUCTS.length) % PRODUCTS.length;
        setP(pp);
        setI(PRODUCTS[pp].shots.length - 1);
      } else setI(next);
    },
    [i, n, p],
  );

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => go(1), STEP_MS);
    return () => window.clearTimeout(id);
  }, [playing, go, p, i]);

  // after a manual pick, hand control back once the visitor leaves it alone
  useEffect(() => {
    if (!touched) return;
    const id = window.setTimeout(() => setTouched(false), 9000);
    return () => window.clearTimeout(id);
  }, [touched, p, i]);

  const pick = (fn: () => void) => {
    setTouched(true);
    fn();
  };

  const onKey = (e: React.KeyboardEvent) => {
    const fwd = isAr ? 'ArrowLeft' : 'ArrowRight';
    const back = isAr ? 'ArrowRight' : 'ArrowLeft';
    if (e.key === fwd) pick(() => go(1));
    if (e.key === back) pick(() => go(-1));
  };

  return (
    <div
      ref={root}
      className="relative mx-auto w-full max-w-[1200px] px-4 md:px-8"
      style={{ marginTop: 56, marginBottom: 72 }}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHold(true)}
      onPointerLeave={() => setHold(false)}
    >
      {/* product switch */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div role="tablist" className="flex gap-2">
          {PRODUCTS.map((x, k) => (
            <button
              key={x.key}
              role="tab"
              aria-selected={k === p}
              onClick={() => pick(() => { setP(k); setI(0); })}
              className="whitespace-nowrap rounded-full px-4 py-2 text-[13px] transition-colors"
              style={{
                fontFamily: 'Inter, system-ui, sans-serif',
                background: k === p ? '#FFFFFF' : 'rgba(255,255,255,0.06)',
                color: k === p ? '#0A0A0A' : 'rgba(255,255,255,0.7)',
                fontWeight: 500,
              }}
            >
              {x.name}
              <span className="hidden sm:inline" style={{ opacity: 0.55, marginInlineStart: 6 }}>{t(x.kind)}</span>
            </button>
          ))}
        </div>
        <div className="hidden gap-2 sm:flex">
          {[-1, 1].map((d) => (
            <button
              key={d}
              aria-label={d < 0 ? tr('Previous screen', 'الشاشة السابقة') : tr('Next screen', 'الشاشة التالية')}
              onClick={() => pick(() => go(d))}
              className="grid h-10 w-10 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/15"
              style={{ background: 'rgba(255,255,255,0.06)' }}
            >
              {(d < 0) !== isAr ? <ArrowLeft size={17} /> : <ArrowRight size={17} />}
            </button>
          ))}
        </div>
      </div>

      <motion.div
        tabIndex={0}
        onKeyDown={onKey}
        aria-roledescription="carousel"
        aria-label={tr('App screens', 'شاشات التطبيقات')}
        className="relative grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[28px] outline-none md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]"
        animate={{ backgroundColor: prod.tint }}
        transition={{ duration: 0.8, ease: EASE }}
        style={{ border: '1px solid rgba(255,255,255,0.08)' }}
      >
        {/* words */}
        <div className="relative z-[2] order-2 flex flex-col justify-between gap-8 p-6 md:order-1 md:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={prod.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <h3
                className="text-white"
                style={{
                  fontFamily: "'Inter Tight', Inter, system-ui, sans-serif",
                  fontSize: 'clamp(26px, 2.6vw, 36px)',
                  fontWeight: 600,
                  letterSpacing: '-0.035em',
                  lineHeight: 1.05,
                  margin: 0,
                }}
              >
                {prod.name}
              </h3>
              <p className="mt-3 max-w-[420px] text-[15px] leading-[1.6] text-white/60" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                {t(prod.pitch)}
              </p>
            </motion.div>
          </AnimatePresence>

          <div>
            <div className="relative min-h-[88px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={prod.key + i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <div className="text-[13px] text-white/45" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                    {String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
                  </div>
                  <div className="mt-1 text-[20px] font-medium tracking-[-0.02em] text-white" style={{ fontFamily: "'Inter Tight', Inter, system-ui, sans-serif" }}>
                    {t(prod.shots[i].label)}
                  </div>
                  <p className="mt-1 max-w-[400px] text-[14px] leading-[1.55] text-white/60" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                    {t(prod.shots[i].line)}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* steps */}
            <div className="-mx-1 mt-5 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
              {prod.shots.map((s, k) => (
                <button
                  key={s.id}
                  onClick={() => pick(() => setI(k))}
                  aria-current={k === i}
                  className="relative shrink-0 overflow-hidden rounded-full px-3 py-1.5 text-[12.5px] transition-colors"
                  style={{
                    fontFamily: 'Inter, system-ui, sans-serif',
                    background: k === i ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.05)',
                    color: k === i ? '#fff' : 'rgba(255,255,255,0.55)',
                  }}
                >
                  {k === i && playing && (
                    <motion.span
                      key={prod.key + i}
                      className="absolute inset-y-0 start-0 block"
                      style={{ background: prod.accent, opacity: 0.35 }}
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: STEP_MS / 1000, ease: 'linear' }}
                    />
                  )}
                  <span className="relative">{t(s.label)}</span>
                </button>
              ))}
            </div>

            {prod.caseId && onOpen && (
              <button
                onClick={() => onOpen(prod.caseId!)}
                className="mt-6 inline-flex items-center gap-1.5 text-[14px] text-white/80 transition-colors hover:text-white"
                style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
              >
                {tr('Read the case study', 'اقرأ دراسة الحالة')}
                <ArrowUpRight size={15} />
              </button>
            )}
          </div>
        </div>

        {/* phones */}
        <Stage prod={prod} i={i} reduce={!!reduce} isAr={isAr} onPick={(k) => pick(() => setI(k))} onSwipe={(d) => pick(() => go(d))} />
      </motion.div>
    </div>
  );
}

function Stage({
  prod,
  i,
  reduce,
  isAr,
  onPick,
  onSwipe,
}: {
  prod: Product;
  i: number;
  reduce: boolean;
  isAr: boolean;
  onPick: (k: number) => void;
  onSwipe: (d: number) => void;
}) {
  const n = prod.shots.length;
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const dir = isAr ? -1 : 1;

  return (
    <motion.div
      className="relative order-1 h-[460px] cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing sm:h-[540px] md:order-2 md:h-[620px]"
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.12}
      dragSnapToOrigin
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 40) onSwipe(info.offset.x < 0 ? dir : -dir);
      }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        setTilt({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 });
      }}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      style={{ perspective: 1400 }}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={prod.key}
          className="absolute inset-0"
          initial={{ opacity: 0, x: 60 * dir }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -60 * dir }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          {prod.shots.map((s, k) => {
            let d = k - i;
            if (d > n / 2) d -= n;
            if (d < -n / 2) d += n;
            const a = Math.abs(d);
            if (a > 2) return null;
            const centre = d === 0;
            return (
              <motion.button
                key={s.id}
                type="button"
                aria-label={s.label[0]}
                tabIndex={centre ? -1 : 0}
                onClick={() => !centre && onPick(k)}
                className="absolute left-1/2 top-1/2 block w-[200px] sm:w-[232px] md:w-[262px]"
                initial={false}
                animate={{
                  x: `calc(-50% + ${d * dir * 64}%)`,
                  y: '-50%',
                  scale: centre ? 1 : a === 1 ? 0.8 : 0.64,
                  opacity: centre ? 1 : a === 1 ? 0.5 : 0,
                  rotateY: centre ? tilt.x * 6 : -d * dir * 8,
                  rotateX: centre ? -tilt.y * 5 : 0,
                }}
                transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 170, damping: 26, mass: 0.9 }}
                style={{ zIndex: 10 - a, transformStyle: 'preserve-3d', cursor: centre ? 'inherit' : 'pointer' }}
              >
                <Phone src={`${prod.dir}/${s.id}.webp`} alt={s.label[0]} eager={a <= 1} />
              </motion.button>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
