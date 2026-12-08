import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Leaf, Pause, Play, Rocket, RotateCcw, X } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { LiveBasket } from './live/LiveBasket';
import { LiveRoute } from './live/LiveRoute';

/* ── Shots ────────────────────────────────────────────
   Project shots from the fresh and Launchpad Figma files, shown as
   widget cards: the project's logo and name on top, the shot in the
   middle, the shot's name underneath. Click one and it opens in a
   viewer with two views, Animation and Shot. The full scroll homes
   scroll inside the phone; the flows step through their screens.
   It sits above the case studies with a rule between them, so the two
   never read as the same thing. */

type Project = 'fresh' | 'Launchpad';
type Layout = 'single' | 'pair' | 'trio';
type Shot = {
  id: string;
  project: Project;
  title: [string, string];
  about: [string, string];
  layout: Layout;
  bg: string;
  /** screens in the scene, main one first */
  screens: string[];
  /** screens the main phone steps through in the animation (empty: none) */
  cycle: string[];
  palette: string[];
  tags: string[];
  /** a coded, playable scene instead of the stepped screens */
  live?: 'route' | 'basket';
};

const F = '/images/case-studies/hooks/fresh/';
const C = '/images/case-studies/hooks/courier/';

/* full scroll screens: how much of the image one phone screen shows */
const TALL: Record<string, number> = {
  [F + 'hm-food']: 0.2151,
  [F + 'hm-grocery']: 0.2653,
  [F + 'hm-dine']: 0.3852,
};

const PROJECTS: Record<Project, { kind: [string, string]; platform: string }> = {
  fresh: { kind: ['Food and grocery app', 'تطبيق طعام وبقالة'], platform: 'iOS' },
  Launchpad: { kind: ['Courier app', 'تطبيق المندوب'], platform: 'Android' },
};

const SHOTS: Shot[] = [
  {
    id: 'lp-route',
    project: 'Launchpad',
    title: ['On the road to the next stop', 'في الطريق إلى المحطة التالية'],
    about: [
      'Driving mode, built in code. The map follows the van heading up and turns with it, the banner counts down to each turn, and the sheet holds the stop chain. At the store you slide to start the drop off, tick the bags, and the next leg draws in. Drag the map to look around, or pull the sheet up.',
      'وضع القيادة مبني بالكود. الخريطة تتبع الشاحنة وتدور معها، واللافتة تعدّ المسافة لكل منعطف، والورقة تحمل سلسلة المحطات. عند المتجر تسحب لبدء التسليم وتؤكد الأكياس ثم يظهر المسار التالي. اسحب الخريطة أو ارفع الورقة.',
    ],
    layout: 'pair',
    bg: '#1B2A8C',
    screens: [C + 'customer', C + 'arrived'],
    cycle: [],
    palette: ['#1B2A8C', '#F5B800', '#2DA562', '#E8ECF7', '#0B1024'],
    tags: ['Live map', 'Route', 'Interactive'],
    live: 'route',
  },
  {
    id: 'fresh-basket',
    project: 'fresh',
    title: ['From home to order placed', 'من الرئيسية حتى تأكيد الطلب'],
    about: [
      'The real Food and Grocery homes, working. Add the pasta from what’s on fire, switch to Grocery, pick a few things, and watch each one land in the basket while the free delivery goal fills. Then open the basket, change an amount and place the order. Every tap works by hand too.',
      'رئيسيتا الطعام والبقالة الحقيقيتان وهما تعملان. أضف الباستا، انتقل للبقالة، اختر بعض المنتجات وشاهد كل منها يدخل السلة بينما يمتلئ هدف التوصيل المجاني. ثم افتح السلة وغيّر كمية وأكد الطلب. كل لمسة تعمل يدوياً أيضاً.',
    ],
    layout: 'pair',
    bg: '#EFE9DC',
    screens: [F + 'st-d', F + 'st-a'],
    cycle: [],
    palette: ['#1E5B3C', '#0F7D53', '#E0483E', '#EFE9DC', '#121614'],
    tags: ['Basket', 'Delivery goal', 'Interactive'],
    live: 'basket',
  },
  {
    id: 'fresh-homes',
    project: 'fresh',
    title: ['Three homes, one app', 'ثلاث رئيسيات في تطبيق واحد'],
    about: [
      'Food, Grocery and Dine out each get their own home and their own rhythm of sections. Offers and rewards up top, then cravings, stores, plans for tonight and the people behind the food.',
      'الطعام والبقالة والمطاعم، لكل منها رئيسيته وإيقاع أقسامه. العروض والمكافآت في الأعلى، ثم الشهيات والمتاجر وخطط الليلة والناس خلف الأكل.',
    ],
    layout: 'trio',
    bg: '#E3EEE6',
    screens: [F + 'hm-food', F + 'hm-grocery', F + 'hm-dine'],
    cycle: [],
    palette: ['#1E5B3C', '#E0583A', '#F2B33D', '#F4EDE4', '#121614'],
    tags: ['Home', 'Full scroll', 'Food delivery'],
  },
  {
    id: 'fresh-food',
    project: 'fresh',
    title: ['Food home, top to bottom', 'رئيسية الطعام من الأعلى للأسفل'],
    about: [
      'The whole Food home in one scroll: a welcome gift, the first six orders path, what you’re craving, eat by mood, what’s on fire this week, the makers, and dishes on offer.',
      'رئيسية الطعام كاملة في تمريرة واحدة: هدية الترحيب، أول ست طلبات، ما تشتهيه، الأكل حسب المزاج، الأكثر طلباً هذا الأسبوع، الطهاة، والأطباق المخفّضة.',
    ],
    layout: 'single',
    bg: '#F4E3D7',
    screens: [F + 'hm-food'],
    cycle: [],
    palette: ['#E0583A', '#1E5B3C', '#F4E3D7', '#FFFFFF', '#141414'],
    tags: ['Home', 'Rewards', 'Merchandising'],
  },
  {
    id: 'fresh-store',
    project: 'fresh',
    title: ['Store card, six ways', 'بطاقة المتجر بست طرق'],
    about: [
      'Six takes on how fresh Market shows up on the home: a product row, a featured deal, a brand header, aisle tabs with a delivery goal, a store switcher and a swipeable rail of stores.',
      'ست محاولات لظهور فريش ماركت في الرئيسية: صف منتجات، وعرض مميز، وترويسة العلامة، وتبويبات الممرات مع هدف التوصيل، ومبدّل المتاجر، وشريط متاجر قابل للسحب.',
    ],
    layout: 'trio',
    bg: '#EFE9DC',
    screens: [F + 'st-c', F + 'st-a', F + 'st-e'],
    cycle: [F + 'st-c', F + 'st-a', F + 'st-b', F + 'st-d', F + 'st-e', F + 'st-f'],
    palette: ['#1E5B3C', '#E0483E', '#C9A24A', '#EFE9DC', '#121614'],
    tags: ['Grocery', 'Iterations', 'Cards'],
  },
  {
    id: 'lp-go',
    project: 'Launchpad',
    title: ['Go to customer', 'الطريق إلى العميل'],
    about: [
      'One order and everything the courier needs on the way: slide to start, the store on the map, the cart and payment tabs, and a clear moment when you’ve arrived.',
      'طلب واحد وكل ما يحتاجه المندوب في الطريق: اسحب للبدء، والمتجر على الخريطة، وتبويبات السلة والدفع، ولحظة واضحة عند الوصول.',
    ],
    layout: 'trio',
    bg: '#1B2A8C',
    screens: [C + 'ready', C + 'customer', C + 'arrived'],
    cycle: [C + 'ready', C + 'customer', C + 'carttab', C + 'arrived'],
    palette: ['#1B2A8C', '#2B3FA8', '#F5B800', '#E8ECF7', '#0B1024'],
    tags: ['Navigation', 'Map', 'Delivery'],
  },
  {
    id: 'lp-late',
    project: 'Launchpad',
    title: ['Running late, or skip for now', 'متأخر، أو تخطَّ الآن'],
    about: [
      'When the day goes sideways. Running late tells the store the new time in one tap, and skipping moves the stop to the end of the route with a reason.',
      'حين يتغيّر اليوم. التأخير يخبر المتجر بالوقت الجديد بلمسة، والتخطي ينقل المحطة لآخر المسار مع السبب.',
    ],
    layout: 'pair',
    bg: '#F6DDD8',
    screens: [C + 'late', C + 'skip'],
    cycle: [C + 'late', C + 'skip'],
    palette: ['#D9483B', '#1B2A8C', '#F6DDD8', '#FFF6D6', '#0B1024'],
    tags: ['Edge cases', 'Map', 'Delivery'],
  },
  {
    id: 'lp-feedback',
    project: 'Launchpad',
    title: ['How was this stop?', 'كيف كانت هذه المحطة؟'],
    about: [
      'Two taps after every drop off. A bad answer turns red and asks what went wrong, with quick adds for the usual problems and room for a short note.',
      'لمستان بعد كل تسليم. الإجابة السيئة تتحوّل للأحمر وتسأل عمّا حدث، مع اختيارات سريعة للمشاكل المعتادة ومساحة لملاحظة قصيرة.',
    ],
    layout: 'trio',
    bg: '#E3F1E6',
    screens: [C + 'fb-bad', C + 'fb-good', C + 'fb-note'],
    cycle: [C + 'fb-good', C + 'fb-bad', C + 'fb-note'],
    palette: ['#2DA562', '#D9483B', '#1B2A8C', '#E3F1E6', '#0B1024'],
    tags: ['Feedback', 'Rating', 'Bottom sheet'],
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

/* ── project logos ─────────────────────────────────── */
function Logo({ project, size = 32 }: { project: Project; size?: number }) {
  if (project === 'fresh')
    return (
      <span className="grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size, background: '#0F7D53' }} aria-hidden>
        <Leaf size={size * 0.5} color="#fff" fill="#fff" strokeWidth={1.5} />
      </span>
    );
  return (
    <span className="grid shrink-0 place-items-center" style={{ width: size, height: size, borderRadius: size * 0.28, background: '#1B2A8C' }} aria-hidden>
      <Rocket size={size * 0.5} color="#F5B800" fill="#F5B800" strokeWidth={1.5} />
    </span>
  );
}

/* ── phone ─────────────────────────────────────────── */
function Screen({ src, scroll, eager }: { src: string; scroll?: boolean; eager?: boolean }) {
  const reduce = useReducedMotion();
  const vis = TALL[src];
  if (vis) {
    const end = `${-(1 - vis) * 100}%`;
    return (
      <motion.img
        src={src + '.webp'}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        className="absolute inset-x-0 top-0 block w-full select-none"
        initial={{ y: '0%' }}
        animate={scroll && !reduce ? { y: ['0%', '0%', end, end, '0%'] } : { y: '0%' }}
        transition={scroll && !reduce ? { duration: 16, times: [0, 0.08, 0.6, 0.72, 1], ease: 'easeInOut', repeat: Infinity } : { duration: 0.6 }}
      />
    );
  }
  return (
    <img
      src={src + '.webp'}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className="absolute inset-0 h-full w-full select-none object-cover object-top"
    />
  );
}

function Phone({ ring = 4, children }: { ring?: number; children?: React.ReactNode }) {
  return (
    <div
      className="relative w-full overflow-hidden bg-white"
      style={{
        aspectRatio: '440 / 956',
        borderRadius: '14% / 6.5%',
        boxShadow: `0 0 0 ${ring}px #0A0C0F, 0 0 0 ${ring + 1}px #5E6167, 0 30px 60px -24px rgba(0,0,0,0.45)`,
      }}
    >
      {children}
    </div>
  );
}

/* where each phone sits in a 4:3 scene: left/top in %, width in % */
type Spot = { x: number; y: number; w: number; r: number; z: number };
const SPOTS: Record<Layout, Spot[]> = {
  single: [{ x: 50, y: 10, w: 38, r: 0, z: 3 }],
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
const OPEN: Record<Layout, Partial<Spot>[]> = {
  single: [{ y: 7 }],
  pair: [{ x: 33, y: 8, r: -2 }, { x: 69, y: 20, r: 2 }],
  trio: [{ y: 7 }, { x: 18, y: 19, r: -3 }, { x: 82, y: 19, r: 3 }],
};

/* the still / hover scene used on cards and in "Shot" view */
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
            <Phone ring={ring}>
              <Screen src={src} eager={eager} />
            </Phone>
          </motion.div>
        );
      })}
    </div>
  );
}

/* the animation: phones rise in; full scrolls scroll, flows step */
function AnimatedScene({ shot, ring, playing, runKey }: { shot: Shot; ring: number; playing: boolean; runKey: number }) {
  if (shot.live === 'route') return <LiveRoute key={runKey} playing={playing} />;
  if (shot.live === 'basket') return <LiveBasket key={runKey} playing={playing} full={ring > 4} />;
  return <SteppedScene shot={shot} ring={ring} playing={playing} runKey={runKey} />;
}

function SteppedScene({ shot, ring, playing, runKey }: { shot: Shot; ring: number; playing: boolean; runKey: number }) {
  const [step, setStep] = useState(0);
  useEffect(() => setStep(0), [shot.id, runKey]);
  useEffect(() => {
    if (!playing || shot.cycle.length < 2) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % shot.cycle.length), 2400);
    return () => window.clearInterval(id);
  }, [playing, shot.id, shot.cycle.length, runKey]);

  return (
    <div key={shot.id + runKey} className="absolute inset-0 overflow-hidden" style={{ background: shot.bg }}>
      {shot.screens.map((src, k) => {
        const s = SPOTS[shot.layout][k];
        const main = k === 0 && shot.cycle.length > 1;
        return (
          <motion.div
            key={src}
            className="absolute"
            style={{ left: `${s.x}%`, width: `${s.w}%`, x: '-50%', zIndex: s.z }}
            initial={{ top: '100%', rotate: k === 0 ? 0 : k === 1 ? -8 : 8, opacity: 0 }}
            animate={{ top: `${s.y}%`, rotate: 0, opacity: 1 }}
            transition={{ duration: 1.1, delay: 0.15 + k * 0.14, ease: EASE }}
          >
            <motion.div
              animate={playing ? { y: [0, k === 0 ? -6 : -10, 0] } : { y: 0 }}
              transition={{ duration: 5 + k, repeat: Infinity, ease: 'easeInOut', delay: 1.3 + k * 0.4 }}
            >
              <Phone ring={ring}>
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
                  <Screen src={src} scroll={playing} eager />
                )}
              </Phone>
            </motion.div>
          </motion.div>
        );
      })}
      {shot.cycle.length > 1 && (
        <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
          {shot.cycle.map((_, k) => (
            <span
              key={k}
              className="block h-1.5 rounded-full transition-all duration-500"
              style={{ width: k === step ? 18 : 6, background: shot.bg === '#1B2A8C' ? '#fff' : '#111', opacity: k === step ? 0.85 : 0.25 }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ── widget card ───────────────────────────────────── */
function Card({ shot, onOpen, paused }: { shot: Shot; onOpen: () => void; paused: boolean }) {
  const { tr } = useLang();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '0px -4% 0px -4%' });
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (inView) setSeen(true);
  }, [inView]);
  const meta = PROJECTS[shot.project];
  const count = new Set([...shot.screens, ...shot.cycle]).size;
  const live = seen && !reduce;
  return (
    <div
      ref={ref}
      onClick={onOpen}
      className="group block w-[86vw] max-w-[600px] shrink-0 cursor-pointer rounded-[26px] p-3 text-start transition-transform duration-500 hover:-translate-y-1 focus-within:ring-2 focus-within:ring-white/70 sm:w-[480px] lg:w-[580px]"
      style={{ background: '#121214', border: '1px solid rgba(255,255,255,0.09)', fontFamily: 'Inter, system-ui, sans-serif' }}
    >
      <div className="flex items-center gap-3 px-2 pb-3 pt-1.5">
        <Logo project={shot.project} size={38} />
        <div className="min-w-0 flex-1">
          <div className="text-[17px] font-semibold leading-tight tracking-[-0.015em] text-white">{shot.project}</div>
          <div className="truncate text-[12.5px] text-white/50">{tr(meta.kind[0], meta.kind[1])}</div>
        </div>
        <span className="rounded-full border border-white/12 px-3 py-1 text-[11.5px] text-white/65">{meta.platform}</span>
      </div>

      <div className={`relative w-full overflow-hidden rounded-[18px] ${shot.live ? 'aspect-[4/5] sm:aspect-[4/3]' : 'aspect-[4/3]'}`}>
        {shot.live ? (
          shot.live === 'route' ? <LiveRoute playing={live && inView && !paused} still={!!reduce} /> : <LiveBasket playing={live && inView && !paused} still={!!reduce} />
        ) : live ? (
          <AnimatedScene shot={shot} ring={4} playing={inView && !paused} runKey={0} />
        ) : (
          <Scene shot={shot} ring={4} />
        )}
      </div>

      <div className="flex items-center gap-3 px-2 pb-1.5 pt-3.5">
        <div className="min-w-0 flex-1">
          <div className="truncate text-[16px] font-medium tracking-[-0.01em] text-white">{tr(shot.title[0], shot.title[1])}</div>
          <div className="text-[12.5px] text-white/50">
            {shot.live
              ? tr(shot.live === 'route' ? 'Interactive · drag the map or the stop sheet' : 'Interactive · tap + or switch homes', shot.live === 'route' ? 'تفاعلية · اسحب الخريطة أو قائمة المحطات' : 'تفاعلية · اضغط + أو بدّل الرئيسية')
              : shot.screens.some((x) => TALL[x])
              ? tr(count > 1 ? `${count} full scrolls` : 'Full scroll', count > 1 ? `${count} صفحات كاملة` : 'صفحة كاملة')
              : `${count} ${tr('screens', 'شاشات')}`}
          </div>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          aria-label={`${tr('View shot', 'شاهد اللقطة')}: ${shot.project}, ${tr(shot.title[0], shot.title[1])}`}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-white px-3.5 text-[13px] font-medium text-black outline-none transition-transform group-hover:scale-105 sm:px-4"
        >
          <Play size={13} fill="currentColor" />
          <span className="hidden sm:inline">{tr('View shot', 'شاهد اللقطة')}</span>
        </button>
      </div>
    </div>
  );
}

/* ── viewer ────────────────────────────────────────── */
function Viewer({ index, onClose, onGo }: { index: number; onClose: () => void; onGo: (i: number) => void }) {
  const { tr } = useLang();
  const reduce = useReducedMotion();
  const shot = SHOTS[index];
  const meta = PROJECTS[shot.project];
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

  const more = SHOTS.filter((s) => s.project === shot.project && s.id !== shot.id);
  const screens = Array.from(new Set([...shot.screens, ...shot.cycle]));

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[200] flex items-start justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      role="dialog"
      aria-modal="true"
      aria-label={`${shot.project}: ${tr(shot.title[0], shot.title[1])}`}
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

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
        <div className="sticky top-0 z-[5] flex items-center gap-3 bg-white/95 px-5 py-4 backdrop-blur sm:px-10">
          <Logo project={shot.project} size={40} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[16px] font-semibold tracking-[-0.01em]">
              {shot.project} <span className="font-normal text-[#6E6D7A]">· {tr(shot.title[0], shot.title[1])}</span>
            </div>
            <div className="text-[13px] text-[#6E6D7A]">
              {tr(meta.kind[0], meta.kind[1])} · {meta.platform} · Ahmad Eldeeb
            </div>
          </div>
          <button onClick={onClose} aria-label={tr('Close', 'إغلاق')} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#F3F3F4] transition-colors hover:bg-[#E7E7E9]">
            <X size={18} />
          </button>
        </div>

        <div className="px-3 pb-12 sm:px-10">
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

          <div className={`relative w-full overflow-hidden rounded-[12px] ${shot.live && view === 'anim' ? 'aspect-[3/4] sm:aspect-[4/3]' : 'aspect-[4/3]'}`}>
            {view === 'anim' ? <AnimatedScene shot={shot} ring={6} playing={playing} runKey={run} /> : <Scene shot={shot} ring={6} eager />}
          </div>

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

            <div className="mt-10">
              <div className="mb-3 text-[14px] font-semibold">{tr('Screens', 'الشاشات')}</div>
              <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]">
                {screens.map((src) => (
                  <div key={src} className="relative w-[120px] shrink-0 overflow-hidden rounded-[12px] bg-[#F3F3F4]" style={{ aspectRatio: '440 / 956' }}>
                    <Screen src={src} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {more.length > 0 && (
            <div className="mt-12 border-t border-[#E7E7E9] pt-8">
              <div className="mb-4 flex items-center gap-2 text-[15px] font-semibold">
                <Logo project={shot.project} size={22} />
                {tr(`More from ${shot.project}`, `المزيد من ${shot.project}`)}
              </div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {more.map((s) => (
                  <button key={s.id} onClick={() => onGo(SHOTS.indexOf(s))} className="group text-start">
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
  const reduce = useReducedMotion();
  const row = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [hold, setHold] = useState(false);
  const inView = useInView(row, { margin: '-10% 0px -10% 0px' });
  const nudge = useRef(0);

  /* the row drifts on its own; the list is doubled so it can loop */
  const drifting = inView && !hold && open === null && !reduce;
  useEffect(() => {
    const el = row.current;
    if (!el || !drifting) return;
    let raf = 0;
    let last = performance.now();
    let acc = el.scrollLeft;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      if (performance.now() > nudge.current) {
        acc += dt * 0.045;
        const half = el.scrollWidth / 2;
        if (acc >= half) acc -= half;
        el.scrollLeft = acc;
      } else acc = el.scrollLeft;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [drifting]);

  const scroll = (d: number) => {
    const el = row.current;
    if (!el) return;
    nudge.current = performance.now() + 900;
    const half = el.scrollWidth / 2;
    if (d < 0 && el.scrollLeft < 700) el.scrollLeft += half;
    el.scrollBy({ left: d * Math.min(el.clientWidth * 0.7, 600), behavior: 'smooth' });
  };

  const list = reduce ? SHOTS : [...SHOTS, ...SHOTS];

  return (
    <div className="relative w-full" style={{ marginBottom: 104 }}>
      <div className="mx-auto mb-10 flex max-w-[1320px] flex-col items-center px-4 text-center md:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 1.0, ease: EASE }}
          className="m-0"
          style={{ fontSize: 'clamp(40px, 5.6vw, 80px)', fontFamily: "'Inter Tight', Inter, system-ui, sans-serif", fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1 }}
        >
          <span style={{ color: '#fff' }}>{tr('Shots', 'لقطات')}</span>{' '}
          <span style={{ color: 'rgba(255,255,255,0.42)' }}>{tr('that move.', 'تتحرك.')}</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.9, delay: 0.15, ease: EASE }}
          className="mx-auto mt-5 max-w-[560px] text-[16px] leading-[1.6] text-white/60"
          style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        >
          {tr('Real screens from two products I designed. Open any shot to watch the flow play out.', 'شاشات حقيقية من منتجين صمّمتهما. افتح أي لقطة لتشاهد التجربة تتحرك.')}
        </motion.p>
        <div className="mt-6 flex items-center gap-2" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
          {(['fresh', 'Launchpad'] as const).map((p) => (
            <span key={p} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pe-3.5 ps-1.5 text-[13.5px] font-medium text-white/85">
              <Logo project={p} size={24} /> {p}
            </span>
          ))}
        </div>
      </div>

      <div
        ref={row}
        dir="ltr"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHold(true)}
        onPointerLeave={() => setHold(false)}
        onTouchStart={() => (nudge.current = performance.now() + 2500)}
        onWheel={() => (nudge.current = performance.now() + 1200)}
        className="flex gap-5 overflow-x-auto px-4 pb-3 [scrollbar-width:none] md:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {list.map((s, k) => (
          <Card key={s.id + k} shot={s} paused={open !== null} onOpen={() => setOpen(k % SHOTS.length)} />
        ))}
      </div>

      <div className="mx-auto mt-5 flex max-w-[1320px] justify-center gap-2 px-4 md:px-8">
        {[-1, 1].map((d) => (
          <button
            key={d}
            onClick={() => scroll(d)}
            aria-label={d < 0 ? tr('Scroll back', 'رجوع') : tr('Scroll forward', 'التالي')}
            className="grid h-11 w-11 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/15"
            style={{ background: 'rgba(255,255,255,0.06)' }}
          >
            {d < 0 ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
          </button>
        ))}
      </div>

      {/* separator before the case studies */}
      <div className="mx-auto mt-20 max-w-[1320px] px-4 md:px-8" role="separator" aria-hidden>
        <div className="h-px w-full" style={{ background: 'rgba(255,255,255,0.1)' }} />
      </div>

      <AnimatePresence>{open !== null && <Viewer index={open} onClose={() => setOpen(null)} onGo={setOpen} />}</AnimatePresence>
    </div>
  );
}
