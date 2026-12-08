import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useLang } from '../lib/i18n';

/* ── Shots ────────────────────────────────────────────
   A row of Dribbble-style shots made from the real app screens in the
   Figma files. Each card is a composed scene on a flat colour. Hover
   and the phones open up a little. Click and the shot opens in a viewer
   with two views: Animation (the scene plays, the main phone steps
   through its screens) and Shot (the still, with its details and
   colours). No case study copy here, the case studies live below. */

type Layout = 'single' | 'pair' | 'trio';
type Shot = {
  id: string;
  app: 'fresh' | 'Launchpad';
  title: [string, string];
  about: [string, string];
  layout: Layout;
  bg: string;
  dark?: boolean;
  /** screens in the scene, main one first */
  screens: string[];
  /** screens the main phone steps through in the animation */
  cycle: string[];
  palette: string[];
  tags: string[];
};

const F = '/images/case-studies/hooks/fresh/';
const C = '/images/case-studies/hooks/courier/';

const SHOTS: Shot[] = [
  {
    id: 'fresh-home',
    app: 'fresh',
    title: ['fresh: home for food, grocery and dine out', 'فريش: رئيسية للطعام والبقالة والمطاعم'],
    about: [
      'One home for three ways to eat. The live order rides on top, the season’s offer gets the banner, and your usual order is a tap away.',
      'رئيسية واحدة لثلاث طرق للأكل. الطلب الحالي في الأعلى، وعرض الموسم في البانر، وطلبك المعتاد بلمسة.',
    ],
    layout: 'trio',
    bg: '#E4EFE7',
    screens: [F + 'home', F + 'dish', F + 'tracking'],
    cycle: [F + 'home', F + 'restaurant', F + 'product'],
    palette: ['#1E5B3C', '#2E9E68', '#F2B33D', '#F4EDE4', '#121614'],
    tags: ['Food delivery', 'Home', 'iOS'],
  },
  {
    id: 'fresh-dish',
    app: 'fresh',
    title: ['Build your pizza', 'اصنع البيتزا على ذوقك'],
    about: [
      'The dish fills the screen. Take out what you don’t want, add what you do, and the price at the bottom follows every tap.',
      'الطبق يملأ الشاشة. احذف ما لا تريده وأضف ما تريده، والسعر في الأسفل يتبع كل لمسة.',
    ],
    layout: 'single',
    bg: '#F6E1D3',
    screens: [F + 'dish'],
    cycle: [F + 'dish', F + 'kit', F + 'chef'],
    palette: ['#C8432B', '#1F7A4D', '#F6E1D3', '#FFFFFF', '#141414'],
    tags: ['Product detail', 'Customise', 'iOS'],
  },
  {
    id: 'fresh-bundle',
    app: 'fresh',
    title: ['Recipe kit and pack picker', 'باقة الوصفة واختيار العبوة'],
    about: [
      'Two ways to buy more without feeling sold to. A recipe kit where you untick what’s already at home, and packs that show the saving before you choose.',
      'طريقتان لشراء أكثر دون إحساس بالبيع. باقة وصفة تلغي منها ما عندك، وعبوات توضّح التوفير قبل أن تختار.',
    ],
    layout: 'pair',
    bg: '#EFE8DA',
    screens: [F + 'kit', F + 'product'],
    cycle: [F + 'kit', F + 'product'],
    palette: ['#1E5B3C', '#E0483E', '#EFE8DA', '#F7F3EC', '#121614'],
    tags: ['Bundles', 'Upsell', 'iOS'],
  },
  {
    id: 'fresh-chef',
    app: 'fresh',
    title: ['Meet the chef', 'تعرّف على الشيف'],
    about: [
      'A face and a few honest words behind the food, then the dishes they’re proud of. The restaurant page carries the same warmth.',
      'وجه وكلمات صادقة خلف الأكل، ثم الأطباق التي يفخر بها. وصفحة المطعم تحمل الدفء نفسه.',
    ],
    layout: 'pair',
    bg: '#F3DCD6',
    screens: [F + 'chef', F + 'restaurant'],
    cycle: [F + 'chef', F + 'restaurant'],
    palette: ['#B8392B', '#F3DCD6', '#1E5B3C', '#FFFFFF', '#141414'],
    tags: ['Restaurant', 'Trust', 'iOS'],
  },
  {
    id: 'fresh-tracking',
    app: 'fresh',
    title: ['Live order tracking', 'تتبّع الطلب مباشرة'],
    about: [
      'Who’s bringing it, the minutes left, the four steps and a tip in one tap. The map does the talking.',
      'من يوصل طلبك، والدقائق المتبقية، والخطوات الأربع، والإكرامية بلمسة. والخريطة تتكلم.',
    ],
    layout: 'single',
    bg: '#DCEBE1',
    screens: [F + 'tracking'],
    cycle: [F + 'tracking', F + 'home'],
    palette: ['#14422C', '#2E9E68', '#DCEBE1', '#FFFFFF', '#121614'],
    tags: ['Tracking', 'Map', 'iOS'],
  },
  {
    id: 'lp-shift',
    app: 'Launchpad',
    title: ['Launchpad: a driver’s day', 'لانشباد: يوم السائق'],
    about: [
      'The shift, the route and the warehouse gate. Each screen tells the driver the one thing to do next.',
      'الوردية والمسار وبوابة المستودع. كل شاشة تقول للسائق الخطوة التالية فقط.',
    ],
    layout: 'trio',
    bg: '#1B2A8C',
    dark: true,
    screens: [C + 'shift', C + 'route', C + 'gate'],
    cycle: [C + 'shift', C + 'customer', C + 'cash'],
    palette: ['#1B2A8C', '#2B3FA8', '#F5B800', '#EEF1FB', '#0B1024'],
    tags: ['Logistics', 'Driver app', 'Android'],
  },
  {
    id: 'lp-gate',
    app: 'Launchpad',
    title: ['Gate 5', 'البوابة ٥'],
    about: [
      'At the warehouse it’s one big number you can read from the driver’s seat, and three short steps under it.',
      'في المستودع رقم واحد كبير تقرؤه من مقعدك، وتحته ثلاث خطوات قصيرة.',
    ],
    layout: 'single',
    bg: '#F5B800',
    screens: [C + 'gate'],
    cycle: [C + 'gate', C + 'customer'],
    palette: ['#F5B800', '#141414', '#1B2A8C', '#FFFFFF', '#F7F7F2'],
    tags: ['Wayfinding', 'Driver app', 'Android'],
  },
  {
    id: 'lp-cash',
    app: 'Launchpad',
    title: ['Cash, change and done', 'النقد والباقي والتسليم'],
    about: [
      'Collect the cash, see the change worked out, confirm the drop. The next job is waiting before the door closes.',
      'استلم النقد، والباقي محسوب، وأكّد التسليم. والمهمة التالية جاهزة قبل أن يُغلق الباب.',
    ],
    layout: 'pair',
    bg: '#DDE5FA',
    screens: [C + 'cash', C + 'delivered'],
    cycle: [C + 'cash', C + 'delivered'],
    palette: ['#1B2A8C', '#2DA562', '#DDE5FA', '#FFFFFF', '#0B1024'],
    tags: ['Payments', 'Driver app', 'Android'],
  },
  {
    id: 'lp-wallet',
    app: 'Launchpad',
    title: ['Driver wallet', 'محفظة السائق'],
    about: [
      'What you’re carrying, what you owe and what you earned today, with every move listed underneath.',
      'ما تحمله، وما عليك، وما كسبته اليوم، وكل حركة مسجّلة تحتها.',
    ],
    layout: 'pair',
    bg: '#E9E4F7',
    screens: [C + 'wallet', C + 'customer'],
    cycle: [C + 'wallet', C + 'delivered'],
    palette: ['#1B2A8C', '#2DA562', '#E0483E', '#E9E4F7', '#0B1024'],
    tags: ['Wallet', 'Driver app', 'Android'],
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

/* ── phone ─────────────────────────────────────────── */
function Phone({ src, ring = 4, eager, children }: { src?: string; ring?: number; eager?: boolean; children?: React.ReactNode }) {
  return (
    <div
      className="relative w-full overflow-hidden bg-black"
      style={{
        aspectRatio: '440 / 956',
        borderRadius: '14% / 6.5%',
        boxShadow: `0 0 0 ${ring}px #0A0C0F, 0 0 0 ${ring + 1}px #5E6167, 0 30px 60px -24px rgba(0,0,0,0.45)`,
      }}
    >
      {src && (
        <img
          src={src + '.webp'}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className="absolute inset-0 h-full w-full select-none object-cover object-top"
        />
      )}
      {children}
    </div>
  );
}

/* where each phone sits in a 4:3 scene: left/top in %, width in % */
type Spot = { x: number; y: number; w: number; r: number; z: number };
const SPOTS: Record<Layout, Spot[]> = {
  single: [{ x: 50, y: 12, w: 38, r: 0, z: 3 }],
  pair: [
    { x: 36, y: 10, w: 31, r: 0, z: 3 },
    { x: 66, y: 22, w: 31, r: 0, z: 2 },
  ],
  trio: [
    { x: 50, y: 9, w: 29, r: 0, z: 3 },
    { x: 21, y: 21, w: 26, r: 0, z: 2 },
    { x: 79, y: 21, w: 26, r: 0, z: 2 },
  ],
};
/* the same spots, opened up on hover */
const OPEN: Record<Layout, Partial<Spot>[]> = {
  single: [{ y: 9 }],
  pair: [{ x: 33, y: 8, r: -2 }, { x: 69, y: 20, r: 2 }],
  trio: [{ y: 7 }, { x: 18, y: 19, r: -3 }, { x: 82, y: 19, r: 3 }],
};

/* ── the still / hover scene used on cards and in "Shot" view ── */
function Scene({ shot, open, ring, eager }: { shot: Shot; open?: boolean; ring: number; eager?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: shot.bg }}>
      {shot.screens.map((src, k) => {
        const s = { ...SPOTS[shot.layout][k], ...(open && !reduce ? OPEN[shot.layout][k] : {}) };
        return (
          <motion.div
            key={src}
            className="absolute"
            initial={false}
            animate={{ left: `${s.x}%`, top: `${s.y}%`, rotate: s.r }}
            transition={{ duration: 0.6, ease: EASE }}
            style={{ width: `${s.w}%`, x: '-50%', zIndex: s.z }}
          >
            <Phone src={src} ring={ring} eager={eager} />
          </motion.div>
        );
      })}
    </div>
  );
}

/* ── the animation: phones rise in, the main one steps through screens ── */
function AnimatedScene({ shot, ring, playing, runKey }: { shot: Shot; ring: number; playing: boolean; runKey: number }) {
  const [step, setStep] = useState(0);
  useEffect(() => setStep(0), [shot.id, runKey]);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % shot.cycle.length), 2400);
    return () => window.clearInterval(id);
  }, [playing, shot.id, shot.cycle.length, runKey]);

  return (
    <div key={shot.id + runKey} className="absolute inset-0 overflow-hidden" style={{ background: shot.bg }}>
      {shot.screens.map((src, k) => {
        const s = SPOTS[shot.layout][k];
        const main = k === 0;
        return (
          <motion.div
            key={src}
            className="absolute"
            style={{ left: `${s.x}%`, width: `${s.w}%`, x: '-50%', zIndex: s.z }}
            initial={{ top: '100%', rotate: main ? 0 : k === 1 ? -8 : 8, opacity: 0 }}
            animate={{ top: `${s.y}%`, rotate: 0, opacity: 1 }}
            transition={{ duration: 1.1, delay: 0.15 + k * 0.14, ease: EASE }}
          >
            <motion.div
              animate={playing ? { y: [0, main ? -6 : -10, 0] } : { y: 0 }}
              transition={{ duration: 5 + k, repeat: Infinity, ease: 'easeInOut', delay: 1.3 + k * 0.4 }}
            >
              <Phone ring={ring} eager>
                {main ? (
                  <AnimatePresence initial={false}>
                    <motion.img
                      key={shot.cycle[step]}
                      src={shot.cycle[step] + '.webp'}
                      alt=""
                      draggable={false}
                      className="absolute inset-0 h-full w-full select-none object-cover object-top"
                      initial={{ y: '100%' }}
                      animate={{ y: '0%' }}
                      exit={{ y: '-28%', opacity: 0.4 }}
                      transition={{ duration: 0.75, ease: EASE }}
                    />
                  </AnimatePresence>
                ) : (
                  <img src={src + '.webp'} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover object-top" />
                )}
              </Phone>
            </motion.div>
          </motion.div>
        );
      })}
      {/* screen dots */}
      {shot.cycle.length > 1 && (
        <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
          {shot.cycle.map((_, k) => (
            <span
              key={k}
              className="block h-1.5 rounded-full transition-all duration-500"
              style={{ width: k === step ? 18 : 6, background: shot.dark ? '#fff' : '#111', opacity: k === step ? 0.85 : 0.25 }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ── card ──────────────────────────────────────────── */
function Card({ shot, onOpen }: { shot: Shot; onOpen: () => void }) {
  const { tr } = useLang();
  const [hover, setHover] = useState(false);
  return (
    <div className="w-[78vw] max-w-[400px] shrink-0 snap-start sm:w-[360px] lg:w-[400px]">
      <button
        type="button"
        onClick={onOpen}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        aria-label={tr(shot.title[0], shot.title[1])}
        className="group relative block w-full overflow-hidden rounded-[14px] text-left outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        style={{ aspectRatio: '4 / 3' }}
      >
        <Scene shot={shot} open={hover} ring={3} />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <span className="truncate rounded-full bg-black/70 px-3 py-1.5 text-[13px] font-medium text-white backdrop-blur" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
            {tr(shot.title[0], shot.title[1])}
          </span>
          <span className="ms-3 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-black">
            <Play size={14} fill="currentColor" />
          </span>
        </div>
      </button>
      <div className="mt-3 flex items-center gap-2" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
        <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-[11px] font-bold text-black">d.</span>
        <span className="text-[13px] font-medium text-white/85">Ahmad Eldeeb</span>
        <span className="rounded-[5px] bg-white/10 px-1.5 py-0.5 text-[11px] text-white/60">{shot.app}</span>
      </div>
    </div>
  );
}

/* ── viewer ────────────────────────────────────────── */
function Viewer({ index, onClose, onGo }: { index: number; onClose: () => void; onGo: (i: number) => void }) {
  const { tr } = useLang();
  const reduce = useReducedMotion();
  const shot = SHOTS[index];
  const [view, setView] = useState<'anim' | 'shot'>(reduce ? 'shot' : 'anim');
  const [playing, setPlaying] = useState(true);
  const [run, setRun] = useState(0);
  const panel = useRef<HTMLDivElement>(null);

  const go = useCallback((d: number) => onGo((index + d + SHOTS.length) % SHOTS.length), [index, onGo]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [go, onClose]);

  useEffect(() => {
    setPlaying(true);
    panel.current?.scrollTo({ top: 0 });
  }, [index]);

  const more = SHOTS.filter((s) => s.app === shot.app && s.id !== shot.id);

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[200] flex items-start justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      role="dialog"
      aria-modal="true"
      aria-label={tr(shot.title[0], shot.title[1])}
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      {/* side arrows */}
      {[-1, 1].map((d) => (
        <button
          key={d}
          onClick={() => go(d)}
          aria-label={d < 0 ? tr('Previous shot', 'السابق') : tr('Next shot', 'التالي')}
          className={`absolute top-1/2 z-[3] hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 lg:grid ${d < 0 ? 'left-6' : 'right-6'}`}
        >
          {d < 0 ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
        </button>
      ))}

      <motion.div
        ref={panel}
        tabIndex={-1}
        className="relative z-[2] mt-4 h-[calc(100dvh-16px)] w-full max-w-[1040px] overflow-y-auto overscroll-contain rounded-t-[22px] bg-white text-[#0D0C22] outline-none sm:mt-6 sm:h-[calc(100dvh-24px)]"
        initial={{ y: 40 }}
        animate={{ y: 0 }}
        exit={{ y: 40 }}
        transition={{ duration: 0.45, ease: EASE }}
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
      >
        {/* header */}
        <div className="sticky top-0 z-[5] flex items-center gap-3 bg-white/95 px-5 py-4 backdrop-blur sm:px-10">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#0D0C22] text-[15px] font-bold text-white">d.</span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[16px] font-semibold tracking-[-0.01em]">{tr(shot.title[0], shot.title[1])}</div>
            <div className="text-[13px] text-[#6E6D7A]">Ahmad Eldeeb · {shot.app}</div>
          </div>
          <button onClick={onClose} aria-label={tr('Close', 'إغلاق')} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#F3F3F4] transition-colors hover:bg-[#E7E7E9]">
            <X size={18} />
          </button>
        </div>

        <div className="px-3 pb-12 sm:px-10">
          {/* view switch */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="inline-flex rounded-full bg-[#F3F3F4] p-1">
              {(['anim', 'shot'] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className="rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors"
                  style={{ background: view === v ? '#fff' : 'transparent', boxShadow: view === v ? '0 1px 3px rgba(0,0,0,0.12)' : 'none', color: view === v ? '#0D0C22' : '#6E6D7A' }}
                >
                  {v === 'anim' ? tr('Animation', 'الحركة') : tr('Shot', 'اللقطة')}
                </button>
              ))}
            </div>
            {view === 'anim' && (
              <div className="flex gap-1.5">
                <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? tr('Pause', 'إيقاف') : tr('Play', 'تشغيل')} className="grid h-9 w-9 place-items-center rounded-full bg-[#F3F3F4] hover:bg-[#E7E7E9]">
                  {playing ? <Pause size={15} /> : <Play size={15} />}
                </button>
                <button onClick={() => { setRun((r) => r + 1); setPlaying(true); }} aria-label={tr('Replay', 'إعادة')} className="grid h-9 w-9 place-items-center rounded-full bg-[#F3F3F4] hover:bg-[#E7E7E9]">
                  <RotateCcw size={15} />
                </button>
              </div>
            )}
          </div>

          {/* stage */}
          <div className="relative w-full overflow-hidden rounded-[12px]" style={{ aspectRatio: '4 / 3' }}>
            {view === 'anim' ? (
              <AnimatedScene shot={shot} ring={6} playing={playing} runKey={run} />
            ) : (
              <Scene shot={shot} ring={6} eager />
            )}
          </div>

          {/* details */}
          <div className="mx-auto mt-8 max-w-[680px]">
            <p className="text-[16px] leading-[1.65] text-[#3D3D4E]">{tr(shot.about[0], shot.about[1])}</p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              {shot.palette.map((c) => (
                <span key={c} title={c} className="h-6 w-6 rounded-full" style={{ background: c, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.08)' }} />
              ))}
              <span className="mx-2 h-5 w-px bg-[#E7E7E9]" />
              {shot.tags.map((t) => (
                <span key={t} className="rounded-full bg-[#F3F3F4] px-3 py-1 text-[12.5px] text-[#3D3D4E]">
                  {t}
                </span>
              ))}
            </div>

            {/* screens in this shot */}
            <div className="mt-10">
              <div className="mb-3 text-[14px] font-semibold">{tr('Screens', 'الشاشات')}</div>
              <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]">
                {Array.from(new Set([...shot.screens, ...shot.cycle])).map((src) => (
                  <div key={src} className="w-[120px] shrink-0 overflow-hidden rounded-[12px] bg-[#F3F3F4]">
                    <img src={src + '.webp'} alt="" loading="lazy" className="block w-full" style={{ aspectRatio: '440 / 956', objectFit: 'cover', objectPosition: 'top' }} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* more */}
          {more.length > 0 && (
            <div className="mt-12 border-t border-[#E7E7E9] pt-8">
              <div className="mb-4 text-[15px] font-semibold">{tr(`More from ${shot.app}`, `المزيد من ${shot.app}`)}</div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {more.map((s) => (
                  <button key={s.id} onClick={() => onGo(SHOTS.indexOf(s))} className="group text-left">
                    <div className="relative w-full overflow-hidden rounded-[10px]" style={{ aspectRatio: '4 / 3' }}>
                      <Scene shot={s} ring={2} />
                    </div>
                    <div className="mt-2 truncate text-[13px] text-[#3D3D4E] group-hover:text-[#0D0C22]">{tr(s.title[0], s.title[1])}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

/* ── section ───────────────────────────────────────── */
export function VisualHooks() {
  const { tr } = useLang();
  const row = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  const scroll = (d: number) => {
    const el = row.current;
    if (!el) return;
    el.scrollBy({ left: d * Math.min(el.clientWidth * 0.8, 840), behavior: 'smooth' });
  };

  return (
    <div className="relative mx-auto w-full max-w-[1320px]" style={{ marginTop: 56, marginBottom: 80 }}>
      <div className="mb-5 flex items-end justify-between gap-4 px-4 md:px-8">
        <div style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
          <div className="text-[20px] font-semibold tracking-[-0.02em] text-white" style={{ fontFamily: "'Inter Tight', Inter, system-ui, sans-serif" }}>
            {tr('Shots', 'لقطات')}
          </div>
          <div className="mt-1 text-[14px] text-white/50">{tr('Screens from fresh and Launchpad. Open one to watch it move.', 'شاشات من فريش ولانشباد. افتح أي لقطة لتشاهدها تتحرك.')}</div>
        </div>
        <div className="hidden gap-2 sm:flex">
          {[-1, 1].map((d) => (
            <button
              key={d}
              onClick={() => scroll(d)}
              aria-label={d < 0 ? tr('Scroll back', 'رجوع') : tr('Scroll forward', 'التالي')}
              className="grid h-10 w-10 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/15"
              style={{ background: 'rgba(255,255,255,0.06)' }}
            >
              {d < 0 ? <ArrowLeft size={17} /> : <ArrowRight size={17} />}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={row}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:px-8 [&::-webkit-scrollbar]:hidden"
        style={{ scrollPaddingInline: 16 }}
      >
        {SHOTS.map((s, k) => (
          <Card key={s.id} shot={s} onOpen={() => setOpen(k)} />
        ))}
      </div>

      <AnimatePresence>{open !== null && <Viewer index={open} onClose={() => setOpen(null)} onGo={setOpen} />}</AnimatePresence>
    </div>
  );
}
