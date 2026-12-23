import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown, ArrowLeft, ArrowRight, Leaf, Maximize2, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { SectionHeader } from './SectionHeader';
import { LiveBasket } from './live/LiveBasket';
import { LiveRoute } from './live/LiveRoute';
import { LiveHomes } from './live/LiveHomes';
import { BareStage, isTouch, stageStyle, usePageScrolling } from './live/LiveKit';

/* ── Shots ────────────────────────────────────────────
   Project shots from the fresh and Sary Figma files, shown as
   widget cards: the project's logo and name on top, the shot in the
   middle, the shot's name underneath. Click one and it opens in a
   viewer with two views, Animation and Shot. The full scroll homes
   scroll inside the phone; the flows step through their screens.
   It sits above the case studies with a rule between them, so the two
   never read as the same thing. */

type Project = 'fresh' | 'Sary';
type Layout = 'single' | 'pair' | 'trio' | 'wall';
type Shot = {
  id: string;
  project: Project;
  title: [string, string];
  /** the widgets the shot walks through, in order (keys of WIDGETS) */
  widgets: string[];
  layout: Layout;
  bg: string;
  /** screens in the scene, main one first */
  screens: string[];
  /** screens the main phone steps through in the animation (empty: none) */
  cycle: string[];
  palette: string[];
  /** a coded, playable scene instead of the stepped screens */
  live?: 'route' | 'basket' | 'homes';
};

const F = '/images/case-studies/hooks/fresh/';
const C = '/images/case-studies/hooks/courier/';

/* plain names for each screen, shown under it and in the full size view */
const SCREEN_NAMES: Record<string, [string, string]> = {
  [C + 'customer']: ['On the way to the store', 'في الطريق إلى المتجر'],
  [C + 'arrived']: ['Arrived at the store', 'الوصول إلى المتجر'],
  [C + 'late']: ['Running late', 'التأخير عن الموعد'],
  [F + 'hm-food']: ['Food home', 'رئيسية الطعام'],
  [F + 'hm-grocery']: ['Grocery home', 'رئيسية البقالة'],
  [F + 'hm-dine']: ['Dine out home', 'رئيسية المطاعم'],
  [F + 'p-grocery']: ['Grocery · Sunday restock', 'البقالة · تسوّق الأحد'],
  [F + 'p-food']: ['Food · Late night craving', 'الطعام · جوع آخر الليل'],
  [F + 'p-dine']: ['Dine out · Weekend brunch', 'المطاعم · فطور نهاية الأسبوع'],
  [F + 'st-a']: ['Store layout A', 'تصميم المتجر أ'],
  [F + 'st-b']: ['Store layout B', 'تصميم المتجر ب'],
  [F + 'st-c']: ['Store layout C', 'تصميم المتجر ج'],
  [F + 'st-d']: ['Store layout D', 'تصميم المتجر د'],
  [F + 'st-e']: ['Store layout E', 'تصميم المتجر هـ'],
  [F + 'st-f']: ['Store layout F', 'تصميم المتجر و'],
};

/* full scroll screens: how much of the image one phone screen shows */
const TALL: Record<string, number> = {
  [F + 'hm-food']: 0.2151,
  [F + 'hm-grocery']: 0.2653,
  [F + 'hm-dine']: 0.3852,
  /* 440 wide exports: one 956 tall screen over the page height */
  [F + 'p-grocery']: 956 / 3309,
  [F + 'p-food']: 956 / 2999,
  [F + 'p-dine']: 956 / 2197,
};

/* each project's accent: the filter pills, the card's items and its button */
const BRAND: Record<Project, { surface: string; accent: string; onAccent: string; glow: string }> = {
  fresh: { surface: '#0F3B2A', accent: '#9BE3B5', onAccent: '#0B2A1E', glow: 'rgba(15,125,83,0.7)' },
  Sary: { surface: '#10175A', accent: '#F5B800', onAccent: '#141A33', glow: 'rgba(0,204,188,0.6)' },
};

const PROJECTS: Record<Project, { kind: [string, string]; platform: string; accent: string }> = {
  fresh: { kind: ['Food and grocery app', 'تطبيق طعام وبقالة'], platform: 'iOS', accent: '#0F7D53' },
  Sary: { kind: ['Driver app', 'تطبيق السائق'], platform: 'Android', accent: '#1B2A8C' },
};

const SHOTS: Shot[] = [
  {
    id: 'lp-route',
    widgets: ['start', 'cart', 'drive', 'skip', 'payment', 'arrived', 'check'],
    project: 'Sary',
    title: ['One delivery stop, start to handover', 'محطة توصيل واحدة، من البدء حتى التسليم'],
    layout: 'pair',
    bg: '#1B2A8C',
    screens: [C + 'customer', C + 'arrived'],
    cycle: [],
    palette: ['#1B2A8C', '#F5B800', '#2DA562', '#E8ECF7', '#0B1024'],
    live: 'route',
  },
  {
    id: 'fresh-basket',
    widgets: ['bar', 'basket', 'placed'],
    project: 'fresh',
    title: ['Basket bar counting down to free delivery', 'شريط سلة يعدّ المتبقي للتوصيل المجاني'],
    layout: 'pair',
    bg: '#EFE9DC',
    screens: [F + 'hm-grocery'],
    cycle: [],
    palette: ['#1E5B3C', '#0F7D53', '#E0483E', '#EFE9DC', '#121614'],
    live: 'basket',
  },
  {
    id: 'lp-late',
    widgets: ['late'],
    project: 'Sary',
    title: ['Telling the store you’re late, in one tap', 'إبلاغ المتجر بالتأخير بلمسة واحدة'],
    layout: 'single',
    bg: '#F6DDD8',
    screens: [C + 'late'],
    cycle: [],
    palette: ['#D9483B', '#1B2A8C', '#F6DDD8', '#FFF6D6', '#0B1024'],
  },
  {
    id: 'fresh-store',
    widgets: ['st-a', 'st-b', 'st-c', 'st-d', 'st-e', 'st-f'],
    project: 'fresh',
    title: ['Six ways to show a grocery store', 'ست طرق لعرض متجر البقالة'],
    layout: 'wall',
    bg: '#EFE9DC',
    screens: [F + 'st-a', F + 'st-b', F + 'st-c', F + 'st-d', F + 'st-e', F + 'st-f'],
    cycle: [F + 'st-a', F + 'st-b', F + 'st-c', F + 'st-d', F + 'st-e', F + 'st-f'],
    palette: ['#1E5B3C', '#E0483E', '#C9A24A', '#EFE9DC', '#121614'],
  },
  {
    id: 'fresh-homes',
    widgets: ['p-food', 'p-grocery', 'p-dine'],
    project: 'fresh',
    title: ['Home · One page per purpose', 'الرئيسية · صفحة لكل غرض'],
    layout: 'trio',
    bg: '#E3EEE6',
    screens: [F + 'p-food', F + 'p-grocery', F + 'p-dine'],
    cycle: [],
    palette: ['#1E5B3C', '#E0583A', '#F2B33D', '#F4EDE4', '#121614'],
    live: 'homes',
  },
];

/* ── widgets: what each one is and why it exists ──────
   Sary copy comes from the sticky notes in the Figma file. */
type Widget = { name: [string, string]; what: [string, string]; why: [string, string]; shown?: [string, string]; measured?: [string, string] };
const WIDGETS: Record<string, Widget> = {
  start: {
    name: ['Slide to start the stop', 'اسحب لبدء المحطة'],
    what: ['One order on the map, the store pin, and a slide to start.', 'طلب واحد على الخريطة، ودبوس المتجر، وسحب للبدء.'],
    why: ['One order at a time removes the mixed map confusion.', 'طلب واحد في كل مرة يزيل لبس الخريطة المزدحمة.'],
    shown: ['Courier before each stop', 'المندوب قبل كل محطة'],
    measured: ['Time from start to arrival', 'الوقت من البدء حتى الوصول'],
  },
  drive: {
    name: ['Live route to the store', 'المسار المباشر إلى المتجر'],
    what: ['Street route, the note from the store, and the arrive by track.', 'مسار الشارع، وملاحظة المتجر، وشريط موعد الوصول.'],
    why: ['The drive view must answer where and how long.', 'شاشة القيادة يجب أن تجيب: إلى أين وكم من الوقت.'],
    shown: ['Courier driving to a store', 'المندوب أثناء القيادة إلى المتجر'],
    measured: ['ETA accuracy', 'دقة وقت الوصول المتوقع'],
  },
  cart: {
    name: ['What the store ordered', 'ما طلبه المتجر'],
    what: ['What this store ordered, with photos.', 'ما طلبه هذا المتجر، مع الصور.'],
    why: ['Couriers prepare cartons before arriving.', 'المندوب يجهّز الكراتين قبل الوصول.'],
    shown: ['Courier checking the order', 'المندوب أثناء مراجعة الطلب'],
    measured: ['Unload time', 'وقت التفريغ'],
  },
  payment: {
    name: ['Amount to collect', 'المبلغ المطلوب تحصيله'],
    what: ['How much to collect and how.', 'كم المبلغ وكيف يُحصّل.'],
    why: ['Knowing the amount early avoids awkward moments.', 'معرفة المبلغ مبكراً تجنّب المواقف المحرجة.'],
    shown: ['Courier before arrival', 'المندوب قبل الوصول'],
    measured: ['Payment disputes', 'خلافات الدفع'],
  },
  skip: {
    name: ['Skip a closed store', 'تخطّي متجر مغلق'],
    what: ['Leave a stop with a reason. A closed store moves to the end of the route.', 'اترك المحطة مع السبب. المتجر المغلق ينتقل لآخر المسار.'],
    why: ['A closed store should not hold up the rest of the route.', 'المتجر المغلق لا يجب أن يوقف بقية المسار.'],
    shown: ['Courier who can’t finish a stop', 'المندوب الذي لا يستطيع إنهاء المحطة'],
  },
  late: {
    name: ['Late notice to the store', 'إشعار التأخير للمتجر'],
    what: ['Late notice to the store in one tap.', 'إشعار التأخير للمتجر بلمسة واحدة.'],
    why: ['Owners wait less when told early.', 'أصحاب المتاجر ينتظرون أقل حين يُبلَّغون مبكراً.'],
    shown: ['Courier behind ETA', 'المندوب المتأخر عن الموعد'],
    measured: ['Owner complaints on lateness', 'شكاوى أصحاب المتاجر من التأخير'],
  },
  arrived: {
    name: ['Arrival check in', 'تسجيل الوصول'],
    what: ['Arrival zone reached, start the drop off.', 'وصلت منطقة التسليم، ابدأ التسليم.'],
    why: ['Checking in at the right place proves the visit.', 'تسجيل الوصول في المكان الصحيح يثبت الزيارة.'],
    shown: ['Courier at the store', 'المندوب عند المتجر'],
    measured: ['Arrival to handover time', 'الوقت من الوصول حتى التسليم'],
  },
  check: {
    name: ['Count items with the owner', 'عدّ المنتجات مع المالك'],
    what: ['Each product ticked with the owner before the drop off can be confirmed.', 'كل منتج يُراجع مع المالك قبل تأكيد التسليم.'],
    why: ['Both sides agree on what was handed over, so there is nothing to argue about later.', 'الطرفان يتفقان على ما سُلّم، فلا خلاف لاحقاً.'],
    shown: ['Courier and owner at handover', 'المندوب والمالك عند التسليم'],
  },
  bad: {
    name: ['Low rating asks for a reason', 'التقييم المنخفض يطلب سبباً'],
    what: ['A bad answer turns red and leads to a short note.', 'الإجابة السيئة تتحوّل للأحمر وتقود إلى ملاحظة قصيرة.'],
    why: ['Reasons make feedback actionable.', 'الأسباب تجعل الملاحظات قابلة للتنفيذ.'],
    shown: ['Courier giving a low rating', 'المندوب عند التقييم المنخفض'],
    measured: ['Feedback with reasons', 'الملاحظات المرفقة بأسباب'],
  },
  good: {
    name: ['Good stop in one tap', 'محطة جيدة بلمسة واحدة'],
    what: ['Both green, confirm in one tap.', 'كلاهما أخضر، أكّد بلمسة واحدة.'],
    why: ['Couriers keep reporting when they see impact.', 'المندوبون يستمرون في التقييم حين يرون أثره.'],
    shown: ['Courier after a good stop', 'المندوب بعد محطة جيدة'],
    measured: ['Repeat feedback rate', 'معدل تكرار التقييم'],
  },
  note: {
    name: ['Write what went wrong', 'اكتب ما حدث'],
    what: ['A note with quick adds for the most common problems.', 'ملاحظة مع اختيارات سريعة لأكثر المشاكل شيوعاً.'],
    why: ['Some problems need words.', 'بعض المشاكل تحتاج كلمات.'],
    shown: ['Courier after reasons', 'المندوب بعد اختيار الأسباب'],
    measured: ['Notes per bad rating', 'الملاحظات لكل تقييم سيئ'],
  },
  bar: {
    name: ['Free delivery progress bar', 'شريط التقدم نحو التوصيل المجاني'],
    what: ['What you added, the total, and how far you are from free delivery.', 'ما أضفته، والمجموع، وكم يبعدك عن التوصيل المجاني.'],
    why: ['You keep browsing and still see the total and the free delivery gap.', 'تواصل التصفح وأنت ترى المجموع والمتبقي للتوصيل المجاني.'],
  },
  basket: {
    name: ['Basket split by store', 'السلة مقسّمة حسب المتجر'],
    what: ['Items grouped by store, with amounts you can change in place.', 'المنتجات مجمّعة حسب المتجر، مع كميات تتغيّر في مكانها.'],
    why: ['Grouping by store shows who delivers what before you pay.', 'التجميع حسب المتجر يوضح من يوصّل ماذا قبل الدفع.'],
  },
  placed: {
    name: ['Five seconds to undo the order', 'خمس ثوانٍ للتراجع عن الطلب'],
    what: ['A five second window to edit or cancel, then the bag, the arrival time, what you saved and the receipt.', 'خمس ثوانٍ للتعديل أو الإلغاء، ثم الحقيبة ووقت الوصول وما وفّرته والإيصال.'],
    why: ['A wrong address is the most expensive mistake. This catches it before the kitchen starts.', 'العنوان الخاطئ أغلى خطأ. هذه الثواني تلتقطه قبل أن يبدأ المطبخ.'],
  },

  'p-grocery': {
    name: ['Grocery · Sunday restock', 'البقالة · تسوّق الأحد'],
    what: ['The holiday band sets the mood, then Order again, aisles and Featured get the basket done. Store, recipes and deals come after.', 'شريط المناسبة يضبط الجو، ثم اطلب مجدداً والممرات والمميز تُنجز السلة. المتجر والوصفات والعروض تأتي بعدها.'],
    why: ['Weekly shops repeat, so restocking comes first and discovery later.', 'تسوّق الأسبوع يتكرر، لذا تأتي إعادة التعبئة أولاً والاكتشاف لاحقاً.'],
    shown: ['Grocery regulars on weekend mornings', 'زبائن البقالة الدائمون صباح نهاية الأسبوع'],
    measured: ['Time to checkout, reorder taps, basket size', 'الوقت حتى الدفع، ولمسات إعادة الطلب، وحجم السلة'],
  },
  'p-food': {
    name: ['Food · Late night craving', 'الطعام · جوع آخر الليل'],
    what: ['The late night band, then mood tiles and what’s on fire this week. Popular places and deals close the choice; brands and places come last.', 'شريط آخر الليل، ثم بطاقات المزاج والأكثر طلباً هذا الأسبوع. الأماكن الرائجة والعروض تحسم الاختيار، والعلامات والأماكن في الأخير.'],
    why: ['At night people choose by craving, not by restaurant.', 'في الليل يختار الناس حسب ما يشتهون، لا حسب المطعم.'],
    shown: ['Food users after 10 pm', 'مستخدمو الطعام بعد العاشرة مساءً'],
    measured: ['Time to first add, mood taps, late orders', 'الوقت حتى أول إضافة، ولمسات المزاج، وطلبات آخر الليل'],
  },
  'p-dine': {
    name: ['Dine out · Weekend brunch', 'المطاعم · فطور نهاية الأسبوع'],
    what: ['The brunch band with bookable places, then weekend plans, brunch tables with daytime slots, a chef event and what others booked.', 'شريط الفطور مع أماكن قابلة للحجز، ثم خطط نهاية الأسبوع، وطاولات بمواعيد نهارية، وفعالية طاهٍ، وما حجزه الآخرون.'],
    why: ['Booking is planned, so the page answers where, when and with whom.', 'الحجز يُخطط له مسبقاً، لذا تجيب الصفحة: أين ومتى ومع من.'],
    shown: ['Dine out users, Friday to Sunday mornings', 'مستخدمو المطاعم من صباح الجمعة حتى الأحد'],
    measured: ['Bookings from Home, slot taps', 'الحجوزات من الرئيسية، ولمسات المواعيد'],
  },

  'st-a': {
    name: ['Products in a side scroll row', 'منتجات في صف يُسحب جانبياً'],
    what: ['Store header with products that scroll sideways.', 'ترويسة المتجر مع منتجات تُسحب جانبياً.'],
    why: ['The current direction, the baseline the other five are compared to.', 'الاتجاه الحالي، والأساس الذي تُقارن به البقية.'],
  },
  'st-b': {
    name: ['One big deal, three small rows', 'عرض كبير وثلاثة صفوف صغيرة'],
    what: ['One hero deal with three rows beside it.', 'عرض رئيسي واحد مع ثلاثة صفوف بجانبه.'],
    why: ['One strong offer reads faster than a row of equal ones.', 'عرض واحد قوي يُقرأ أسرع من صف عروض متساوية.'],
  },
  'st-c': {
    name: ['Store brand on a green band', 'هوية المتجر على شريط أخضر'],
    what: ['Store identity on a green band above the products.', 'هوية المتجر على شريط أخضر فوق المنتجات.'],
    why: ['The store is recognised before its products are.', 'المتجر يُعرف قبل منتجاته.'],
  },
  'st-d': {
    name: ['Aisle tabs with a delivery goal', 'تبويبات الممرات مع هدف التوصيل'],
    what: ['Tabs switch the row between aisles, a free delivery strip closes the card.', 'تبويبات تبدّل الصف بين الممرات، وشريط التوصيل المجاني يختم البطاقة.'],
    why: ['Aisles let one card cover more of the store without getting longer.', 'الممرات تجعل بطاقة واحدة تغطي المتجر دون أن تطول.'],
  },
  'st-e': {
    name: ['Logos that switch the store', 'شعارات تبدّل المتجر'],
    what: ['Logos on top switch the featured store below.', 'الشعارات في الأعلى تبدّل المتجر المعروض أسفلها.'],
    why: ['Comparing stores takes one tap.', 'مقارنة المتاجر تحتاج لمسة واحدة.'],
  },
  'st-f': {
    name: ['One swipeable card per store', 'بطاقة لكل متجر تُسحب جانبياً'],
    what: ['One card per store in a swipeable rail.', 'بطاقة لكل متجر في شريط قابل للسحب.'],
    why: ['Each store keeps its own free delivery line, so the cheapest basket is easy to spot.', 'كل متجر يحتفظ بخط التوصيل المجاني، فيسهل رؤية السلة الأوفر.'],
  },
};

const EASE = [0.22, 1, 0.36, 1] as const;

/* ── project logos ─────────────────────────────────── */
function Logo({ project, size = 32, round }: { project: Project; size?: number; round?: boolean }) {
  if (project === 'fresh')
    return (
      <span className="grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size, background: '#0F7D53' }} aria-hidden>
        <Leaf size={size * 0.5} color="#fff" fill="#fff" strokeWidth={1.5} />
      </span>
    );
  return (
    <span className="grid shrink-0 place-items-center" style={{ width: size, height: size, borderRadius: round ? '50%' : size * 0.28, background: '#00CCBC' }} aria-hidden>
      <img src={C + 'sary-word.webp'} alt="" style={{ width: size * 0.72 }} />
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
  wall: [],
};
const OPEN: Record<Layout, Partial<Spot>[]> = {
  single: [{ y: 7 }],
  pair: [{ x: 33, y: 8, r: -2 }, { x: 69, y: 20, r: 2 }],
  trio: [{ y: 7 }, { x: 18, y: 19, r: -3 }, { x: 82, y: 19, r: 3 }],
  wall: [],
};

/* a wall of one component: the part of each screen that changes, cropped
   out and laid in a 3 by 2 grid. The active one lifts; the rest step back. */
function Wall({ shot, active, playing, rise }: { shot: Shot; active: number | null; playing?: boolean; rise?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className="absolute inset-0 grid grid-cols-3 content-center gap-[3%] px-[6%]" style={stageStyle(shot.bg)}>
      {shot.screens.map((src, k) => {
        const on = active === null || active === k;
        return (
          <motion.div
            key={src}
            className="relative overflow-hidden rounded-[10%] bg-white"
            style={{ aspectRatio: '320 / 330', boxShadow: on && active !== null ? '0 0 0 2px #0F7D53, 0 22px 40px -18px rgba(15,60,40,0.55)' : '0 10px 26px -16px rgba(0,0,0,0.35)' }}
            initial={rise && !reduce ? { opacity: 0, y: 40, scale: 0.94 } : false}
            animate={{ opacity: on ? 1 : 0.55, y: 0, scale: on && active !== null && playing ? 1.05 : 1 }}
            transition={{ duration: 0.7, delay: rise ? 0.1 + k * 0.08 : 0, ease: EASE }}
          >
            <img src={src + '.webp'} alt="" draggable={false} className="block w-full select-none" style={{ marginTop: '-21.7%' }} />
          </motion.div>
        );
      })}
    </div>
  );
}

/* the still / hover scene used on cards and in "Shot" view */
function Scene({ shot, open, ring, eager }: { shot: Shot; open?: boolean; ring: number; eager?: boolean }) {
  const reduce = useReducedMotion();
  if (shot.layout === 'wall') return <Wall shot={shot} active={null} />;
  return (
    <div className="absolute inset-0 overflow-hidden" style={stageStyle(shot.bg)}>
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
type SceneProps = { shot: Shot; ring: number; playing: boolean; runKey: number; onFocus?: (key: string) => void };
function AnimatedScene({ shot, ring, playing, runKey, onFocus }: SceneProps) {
  if (shot.live === 'route') return <LiveRoute key={runKey} playing={playing} onFocus={onFocus} />;
  if (shot.live === 'basket') return <LiveBasket key={runKey} playing={playing} full={ring > 4} onFocus={onFocus} />;
  if (shot.live === 'homes') return <LiveHomes key={runKey} playing={playing} onFocus={onFocus} />;
  return <SteppedScene shot={shot} ring={ring} playing={playing} runKey={runKey} onFocus={onFocus} />;
}

function SteppedScene({ shot, ring, playing, runKey, onFocus }: SceneProps) {
  const [step, setStep] = useState(0);
  useEffect(() => setStep(0), [shot.id, runKey]);
  useEffect(() => {
    const w = shot.widgets[shot.cycle.length > 1 ? step : 0];
    if (w) onFocus?.(w);
  }, [step, shot, onFocus]);
  useEffect(() => {
    if (!playing || shot.cycle.length < 2) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % shot.cycle.length), 2400);
    return () => window.clearInterval(id);
  }, [playing, shot.id, shot.cycle.length, runKey]);

  if (shot.layout === 'wall')
    return (
      <div key={shot.id + runKey} className="absolute inset-0 overflow-hidden">
        <Wall shot={shot} active={step} playing={playing} rise />
      </div>
    );
  return (
    <div key={shot.id + runKey} className="absolute inset-0 overflow-hidden" style={stageStyle(shot.bg)}>
      {shot.screens.map((src, k) => {
        const s = SPOTS[shot.layout][k];
        const main = k === 0 && shot.cycle.length > 1;
        return (
          <motion.div
            key={src}
            className="absolute"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, x: '-50%', zIndex: s.z }}
            initial={{ y: '110%', rotate: k === 0 ? 0 : k === 1 ? -8 : 8, opacity: 0 }}
            animate={{ y: '0%', rotate: 0, opacity: 1 }}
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
              style={{ width: k === step ? 18 : 6, background: shot.bg === '#1B2A8C' || shot.bg === 'transparent' ? '#fff' : '#111', opacity: k === step ? 0.85 : 0.25 }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ── widget card ───────────────────────────────────── */
function Card({ shot, onOpen, paused, snap }: { shot: Shot; onOpen: () => void; paused: boolean; snap?: boolean }) {
  const { tr } = useLang();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '0px -4% 0px -4%' });
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (inView) setSeen(true);
  }, [inView]);
  const meta = PROJECTS[shot.project];
  const brand = BRAND[shot.project];
  const live = seen && !reduce;
  const scrolling = usePageScrolling();
  /* the live shots re-render every frame, so they also rest while the page scrolls */
  const run = inView && !paused && !scrolling;
  /* the title and button rest out of sight and come up over a dark fade
     on hover or focus; on a phone the first tap shows them, the next opens */
  const [shown, setShown] = useState(false);
  const armed = useRef(false);
  useEffect(() => {
    if (!inView) setShown(false);
  }, [inView]);
  const label = `${tr('View shot', 'شاهد اللقطة')}: ${shot.project}, ${tr(shot.title[0], shot.title[1])}`;
  return (
    <div
      ref={ref}
      onPointerDownCapture={() => {
        if (!isTouch()) return;
        armed.current = shown;
        setShown(true);
      }}
      onClick={() => {
        if (isTouch() && !armed.current) return;
        onOpen();
      }}
      data-shown={shown || undefined}
      className={`${snap ? 'snap-start ' : ''}group relative block w-[86vw] max-w-[600px] shrink-0 cursor-pointer overflow-hidden rounded-[24px] text-start transition-transform duration-500 hover:-translate-y-1 focus-within:ring-2 focus-within:ring-white/70 sm:w-[480px] lg:w-[580px]`}
      style={{ background: '#121214', fontFamily: 'Inter, system-ui, sans-serif', isolation: 'isolate' }}
    >
      <div className={`relative w-full ${shot.live ? 'aspect-[4/5] sm:aspect-[5/4]' : 'aspect-[5/4]'}`}>
        <div className="absolute inset-0 transition-transform duration-[1200ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.03] group-data-[shown]:scale-[1.03]">
          {shot.live ? (
            shot.live === 'route' ? (
              <LiveRoute playing={live && run} still={!!reduce} />
            ) : shot.live === 'homes' ? (
              <LiveHomes playing={live && run} still={!!reduce} />
            ) : (
              <LiveBasket playing={live && run} still={!!reduce} />
            )
          ) : live ? (
            <AnimatedScene shot={shot} ring={4} playing={inView && !paused} runKey={0} />
          ) : (
            <Scene shot={shot} ring={4} />
          )}
        </div>
      </div>

      {/* who it's for: a small chip that stays, so the card still says whose it is */}
      <div
        className="pointer-events-none absolute left-3 top-3 z-[2] flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 text-[12.5px] font-semibold text-[#0D0C22] transition-opacity duration-300"
        style={{ boxShadow: '0 4px 14px -6px rgba(0,0,0,0.35)' }}
      >
        <Logo project={shot.project} size={24} round />
        {shot.project}
      </div>

      {/* dark fade from the bottom, under the title */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[72%] opacity-0 transition-opacity duration-500 group-focus-within:opacity-100 group-hover:opacity-100 group-data-[shown]:opacity-100"
        style={{ background: 'linear-gradient(to top, rgba(8,8,10,0.96) 0%, rgba(8,8,10,0.86) 30%, rgba(8,8,10,0.45) 62%, rgba(8,8,10,0) 100%)' }}
      />

      <div className="absolute inset-x-0 bottom-0 z-[2] flex translate-y-4 items-end gap-4 p-5 opacity-0 transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 group-data-[shown]:translate-y-0 group-data-[shown]:opacity-100 sm:p-6">
        <div className="min-w-0 flex-1">
          <div className="mb-1 text-[13px] text-white/65">{tr(meta.kind[0], meta.kind[1])}</div>
          <div className="line-clamp-2 text-[19px] font-semibold leading-[1.18] tracking-[-0.025em] text-white sm:text-[23px]">{tr(shot.title[0], shot.title[1])}</div>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          aria-label={label}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-semibold outline-none transition-transform hover:scale-105"
          style={{ background: brand.accent, color: brand.onAccent }}
        >
          <Play size={13} fill="currentColor" />
          {tr('View shot', 'شاهد اللقطة')}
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
  const [focus, setFocus] = useState(shot.widgets[0]);
  const [zoom, setZoom] = useState<number | null>(null);
  const screensN = new Set([...shot.screens, ...shot.cycle]).size;
  const panel = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const step = Math.max(0, shot.widgets.indexOf(focus));

  /* keep the playing step in view inside the rail, without moving the page */
  useEffect(() => {
    const r = rail.current;
    const b = r?.querySelector<HTMLElement>('[data-on]');
    if (!r || !b) return;
    const rr = r.getBoundingClientRect(), br = b.getBoundingClientRect();
    r.scrollTo({ left: r.scrollLeft + br.left - rr.left - (rr.width - br.width) / 2, behavior: reduce ? 'auto' : 'smooth' });
  }, [step, reduce]);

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
      if (zoom !== null) {
        if (e.key === 'Escape') setZoom(null);
        if (e.key === 'ArrowRight') setZoom((z) => (z === null ? z : (z + 1) % screensN));
        if (e.key === 'ArrowLeft') setZoom((z) => (z === null ? z : (z - 1 + screensN) % screensN));
        return;
      }
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [go, onClose, zoom, screensN]);

  useEffect(() => {
    setPlaying(true);
    setZoom(null);
    setFocus(SHOTS[index].widgets[0]);
    panel.current?.scrollTo({ top: 0 });
  }, [index]);
  const widget = WIDGETS[focus] ?? WIDGETS[shot.widgets[0]];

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

      <AnimatePresence>
        {zoom !== null && screens[zoom] && (
          <motion.div
            className="fixed inset-0 z-[10] flex items-center justify-center bg-black/85 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setZoom(null)}
          >
            <div className="flex max-h-full flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
              <div className="flex w-[min(400px,88vw)] items-center justify-between gap-3 text-white">
                <span className="truncate text-[14px]">
                  <span className="me-2 tabular-nums text-white/60">{zoom + 1}/{screens.length}</span>
                  {SCREEN_NAMES[screens[zoom]] ? tr(SCREEN_NAMES[screens[zoom]][0], SCREEN_NAMES[screens[zoom]][1]) : ''}
                </span>
                <button onClick={() => setZoom(null)} aria-label={tr('Close', 'إغلاق')} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 hover:bg-white/20">
                  <X size={16} />
                </button>
              </div>
              <motion.div
                key={screens[zoom]}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25, ease: EASE }}
                className="w-[min(400px,88vw)] overflow-y-auto overscroll-contain rounded-[28px] bg-white"
                style={{ maxHeight: 'calc(100dvh - 120px)' }}
              >
                <img src={screens[zoom] + '.webp'} alt="" className="block w-full select-none" draggable={false} />
              </motion.div>
              {TALL[screens[zoom]] && <span className="text-[12.5px] text-white/60">{tr('Scroll to see the whole page', 'مرّر لرؤية الصفحة كاملة')}</span>}
            </div>
            {screens.length > 1 &&
              [-1, 1].map((d) => (
                <button
                  key={d}
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoom((z) => (z === null ? z : (z + d + screens.length) % screens.length));
                  }}
                  aria-label={d < 0 ? tr('Previous screen', 'الشاشة السابقة') : tr('Next screen', 'الشاشة التالية')}
                  className={`absolute top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25 ${d < 0 ? 'left-2 sm:left-8' : 'right-2 sm:right-8'}`}
                >
                  {d < 0 ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
                </button>
              ))}
          </motion.div>
        )}
      </AnimatePresence>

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
          <div className="mb-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <span />
            <div className="inline-flex rounded-full bg-[#F3F3F4] p-1">
              {(['anim', 'shot'] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  aria-pressed={view === v}
                  className="relative rounded-full px-5 py-1.5 text-[13.5px] font-medium transition-colors"
                  style={{ color: view === v ? '#0D0C22' : '#6E6D7A' }}
                >
                  {view === v && (
                    <motion.span layoutId="viewPill" className="absolute inset-0 rounded-full bg-white" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.12)' }} transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
                  )}
                  <span className="relative">{v === 'anim' ? tr('Animation', 'الحركة') : tr('Shot', 'اللقطة')}</span>
                </button>
              ))}
            </div>
            {view === 'anim' && (
              <div className="flex gap-1.5 justify-self-end">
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
            {view === 'anim' ? <AnimatedScene shot={shot} ring={6} playing={playing} runKey={run} onFocus={setFocus} /> : <Scene shot={shot} ring={6} eager />}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={view === 'anim' ? focus : 'shot'}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25 }}
                className="pointer-events-none absolute left-3 top-3 z-[6] flex max-w-[calc(100%-24px)] items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#0D0C22] sm:left-4 sm:top-4"
                style={{ boxShadow: '0 4px 14px -6px rgba(0,0,0,0.3)' }}
              >
                {view === 'anim' && shot.widgets.length > 1 && (
                  <span className="tabular-nums text-[#8A8A96]">{String(Math.max(0, shot.widgets.indexOf(focus)) + 1).padStart(2, '0')}/{String(shot.widgets.length).padStart(2, '0')}</span>
                )}
                <span className="truncate">{view === 'anim' ? tr(widget.name[0], widget.name[1]) : tr(shot.title[0], shot.title[1])}</span>
              </motion.div>
            </AnimatePresence>
          </div>

            {shot.widgets.length > 1 && (
              <div className="mx-auto mt-8 max-w-[1120px]">
                <div className="mb-2.5 flex items-baseline justify-between text-[13px] text-[#8A8A96]">
                  <span>{tr('Step', 'الخطوة')} <span className="tabular-nums text-[#0D0C22]">{step + 1}</span> / <span className="tabular-nums">{shot.widgets.length}</span></span>
                  <span className="hidden sm:inline">{tr('Tap a step to jump to it', 'اضغط خطوة للانتقال إليها')}</span>
                </div>
                <div className="mb-3 flex gap-1" aria-hidden>
                  {shot.widgets.map((k, n) => (
                    <span key={k} className="h-[3px] flex-1 rounded-full transition-colors duration-300" style={{ background: n <= step ? meta.accent : '#E7E7E9' }} />
                  ))}
                </div>
                <div ref={rail} className="-mx-1 flex gap-1.5 overflow-x-auto px-1 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ maskImage: 'linear-gradient(90deg, transparent, #000 16px, #000 calc(100% - 28px), transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 16px, #000 calc(100% - 28px), transparent)' }}>
                  <div className="mx-auto flex w-max gap-2">
                  {shot.widgets.map((k, n) => {
                    const on = n === step;
                    const done = n < step;
                    return (
                      <button
                        key={k}
                        type="button"
                        data-on={on || undefined}
                        onClick={() => setFocus(k)}
                        aria-current={on ? 'step' : undefined}
                        className="relative flex shrink-0 items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-4 text-[14px] font-medium transition-[color,border-color,transform] duration-200 hover:-translate-y-px"
                        style={{ borderColor: on ? 'transparent' : '#E7E7E9', color: on ? '#fff' : done ? '#0D0C22' : '#8A8A96', background: on ? 'transparent' : '#fff' }}
                      >
                        {on && (
                          <motion.span
                            layoutId={`stepPill-${shot.id}`}
                            className="absolute inset-[-1px] rounded-full"
                            style={{ background: meta.accent, boxShadow: `0 8px 20px -10px ${meta.accent}` }}
                            transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                          />
                        )}
                        <span
                          className="relative grid h-[24px] w-[24px] place-items-center rounded-full text-[11.5px] font-semibold tabular-nums transition-colors duration-200"
                          style={{ background: on ? '#fff' : done ? meta.accent : '#F3F3F4', color: on ? meta.accent : done ? '#fff' : '#8A8A96' }}
                        >
                          {done ? '✓' : n + 1}
                        </span>
                        <span className="relative">{tr(WIDGETS[k].name[0], WIDGETS[k].name[1])}</span>
                      </button>
                    );
                  })}
                  </div>
                </div>
              </div>
            )}
          <div className="mx-auto mt-8 max-w-[680px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={focus} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.22 }}>
                <div className="grid gap-x-12 gap-y-8 md:grid-cols-[minmax(0,1fr)_240px]">
                  <div>
                    <h3 className="text-[22px] font-semibold leading-[1.25] tracking-[-0.015em] text-[#0D0C22]">{tr(widget.name[0], widget.name[1])}</h3>
                    <p className="mt-2 text-[16px] leading-[1.6] text-[#4A4A5A]">{tr(widget.what[0], widget.what[1])}</p>
                    {widget.why && (
                      <div className="mt-7">
                        <div className="text-[13px] font-medium text-[#8A8A96]">{tr('Why I designed it this way', 'لماذا صمّمته هكذا')}</div>
                        <p className="mt-1.5 text-[17px] leading-[1.55] text-[#0D0C22]">{tr(widget.why[0], widget.why[1])}</p>
                      </div>
                    )}
                  </div>
                  <dl className={`self-start border-t border-[#E7E7E9] text-[14px] ${widget.shown || widget.measured ? '' : 'hidden'}`}>
                    {(
                      [
                        [tr('Who sees it', 'لمن يظهر'), widget.shown && tr(widget.shown[0], widget.shown[1])],
                        [tr('How I’d measure it', 'كيف يُقاس'), widget.measured && tr(widget.measured[0], widget.measured[1])],
                      ] as const
                    )
                      .filter(([, v]) => v)
                      .map(([label, v]) => (
                        <div key={label} className="flex items-baseline justify-between gap-4 border-b border-[#E7E7E9] py-2.5">
                          <dt className="shrink-0 text-[#8A8A96]">{label}</dt>
                          <dd className="text-end text-[#0D0C22]">{v}</dd>
                        </div>
                      ))}
                  </dl>
                </div>
              </motion.div>
            </AnimatePresence>

          </div>

          <section className="mx-auto mt-14 max-w-[1120px]">
            <div className="mb-5 text-center">
              <h4 className="text-[20px] font-semibold tracking-[-0.01em] text-[#0D0C22]">{tr('The screens', 'الشاشات')}</h4>
              <p className="mt-1 text-[14px] text-[#6E6D7A]">
                {screens.length === 1 ? tr('1 screen', 'شاشة واحدة') : tr(`${screens.length} screens`, `${screens.length} شاشات`)} · {tr('tap one to open it full size', 'اضغط على شاشة لفتحها بالحجم الكامل')}
              </p>
            </div>
            <div className="overflow-x-auto rounded-[16px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={stageStyle(shot.bg)}>
              <div className="mx-auto flex w-max gap-5 px-6 py-9 sm:gap-8 sm:px-10 sm:py-12">
                {screens.map((src, n) => {
                  const name = SCREEN_NAMES[src];
                  return (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setZoom(n)}
                      aria-label={`${tr('Open', 'افتح')} ${name ? tr(name[0], name[1]) : n + 1}`}
                      className="group flex w-[150px] shrink-0 flex-col items-center gap-4 sm:w-[210px]"
                    >
                      <div className="relative w-full transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
                        <Phone ring={3}>
                          <Screen src={src} />
                        </Phone>
                        <span className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full bg-white text-[#0D0C22] opacity-0 shadow-[0_4px_12px_-4px_rgba(0,0,0,0.35)] transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                          <Maximize2 size={14} />
                        </span>
                      </div>
                      <span className="flex max-w-full items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#0D0C22] shadow-[0_4px_14px_-6px_rgba(0,0,0,0.3)]">
                        <span className="tabular-nums text-[#8A8A96]">{String(n + 1).padStart(2, '0')}</span>
                        <span className="truncate">{name ? tr(name[0], name[1]) : tr('Screen', 'شاشة')}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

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
/* ── the route ─────────────────────────────────────────
   The shots sit on one pinned stage. Scrolling drives a marker along a
   road with a stop per shot, the way a driver moves through the stops in
   Sary, and each stop swaps the shot in like an app pushes a screen. The
   stage takes the shot's own colour, so the phone sits on its canvas. */
const ROAD_H = 56;
const roadY = (t: number) => ROAD_H / 2 + Math.sin(t * Math.PI * 3) * 11;
const roadD = (w: number) => Array.from({ length: 81 }, (_, k) => `${k ? 'L' : 'M'}${((k / 80) * w).toFixed(1)},${roadY(k / 80).toFixed(2)}`).join(' ');
const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 140;
};

function ShotStage({ list, paused, onOpen }: { list: Shot[]; paused: boolean; onOpen: (s: Shot) => void }) {
  const { tr } = useLang();
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, { margin: '-15% 0px -15% 0px' });
  const n = list.length;
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] });
  /* where the marker is on the road: it reaches stop i as shot i takes the stage */
  const along = useTransform(scrollYProgress, (v) => (Math.min(n - 1, Math.max(0, v * n - 0.5)) + 0.5) / n);
  const left = useTransform(along, (p) => `${p * 100}%`);
  const top = useTransform(along, (p) => roadY(p));
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState(1);
  /* how far through the current stop the scroll is, 0 to 1: drives the
     phone's lift and the notes on either side */
  const seg = useTransform(scrollYProgress, (v) => {
    const f = v * n;
    return Math.min(1, Math.max(0, f - Math.min(n - 1, Math.floor(f))));
  });
  const lift = useTransform(seg, [0, 0.4, 0.75, 1], [0.92, 1.06, 1.06, 1]);
  const rise = useTransform(seg, [0, 0.4, 1], [40, 10, -10]);
  /* grab and drag: a cursor that trails the mouse over the shot, and a
     sideways drag that pulls the next or last shot in */
  const panel = useRef<HTMLDivElement>(null);
  const mx = useSpring(0, { stiffness: 420, damping: 32 });
  const my = useSpring(0, { stiffness: 420, damping: 32 });
  const [hover, setHover] = useState(false);
  const [grab, setGrab] = useState(false);
  const pull = useSpring(0, { stiffness: 380, damping: 30 });
  const tilt = useTransform(pull, (x) => x * 0.025);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const aim = (e: React.PointerEvent) => {
    const r = panel.current?.getBoundingClientRect();
    if (!r) return;
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };
  const onDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
    setGrab(true);
  };
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') aim(e);
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    /* only a sideways pull moves the stage; up and down stay with the phone */
    if (Math.abs(dx) < Math.abs(e.clientY - d.y)) return;
    if (Math.abs(dx) > 8) d.moved = true;
    pull.set(dx * 0.45);
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    setGrab(false);
    pull.set(0);
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(e.clientY - d.y)) go(Math.min(n - 1, Math.max(0, at + (dx < 0 ? 1 : -1))));
    if (d.moved) {
      /* a drag is not a click: keep the viewer closed */
      const stop = (ev: Event) => {
        ev.stopPropagation();
        ev.preventDefault();
      };
      window.addEventListener('click', stop, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', stop, { capture: true }), 0);
    }
  };
  const road = useRef<HTMLElement>(null);
  const [roadW, setRoadW] = useState(1000);
  useEffect(() => {
    const el = road.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setRoadW(el.clientWidth || 1000));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const m = matchMedia('(max-width: 767px)');
    const f = () => setNarrow(m.matches);
    f();
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const k = Math.min(n - 1, Math.max(0, Math.floor(v * n)));
    if (k !== at) {
      setDir(k > at ? 1 : -1);
      setAt(k);
    }
  });
  useEffect(() => setAt((k) => Math.min(k, n - 1)), [n]);
  const shot = list[Math.min(at, n - 1)];
  /* the stage wears the app's own brand colour, dark like a film still */
  const stageBg = BRAND[shot.project].surface;
  const dark = isDark(stageBg);
  const ink = dark ? '#fff' : '#0D0C22';
  const brand = BRAND[shot.project];
  const meta = PROJECTS[shot.project];
  const go = (i: number) => {
    const el = wrap.current;
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY + ((i + 0.5) / n) * (el.offsetHeight - window.innerHeight);
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  };
  const push = reduce ? 0 : 1;
  return (
    <div ref={wrap} className="relative" style={{ height: `calc(${n} * 80svh + 20svh)` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col px-3 pb-3 pt-[76px] md:px-6 md:pb-5 md:pt-[84px]" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
        <motion.div
          ref={panel}
          className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] md:rounded-[36px]"
          animate={{ backgroundColor: stageBg, color: ink }}
          transition={{ duration: reduce ? 0 : 0.6, ease: EASE }}
        >
          <div className="grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] gap-4 p-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-1 md:gap-8 md:px-10 md:py-6 lg:px-14 lg:py-6">
            {/* the words */}
            <div className="relative flex min-w-0 flex-col justify-center">
              <div className="mb-3 flex items-center gap-3 text-[13px] tabular-nums md:mb-6" style={{ opacity: 0.7 }}>
                <span>{String(at + 1).padStart(2, '0')}</span>
                <span className="h-px w-8" style={{ background: 'currentColor', opacity: 0.5 }} />
                <span>{String(n).padStart(2, '0')}</span>
              </div>
              <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                <motion.div
                  key={shot.id}
                  custom={dir}
                  initial={{ opacity: 0, y: 28 * dir * push }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 * dir * push }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  <div className="mb-3 flex items-center gap-2.5 md:mb-4">
                    <Logo project={shot.project} size={28} round />
                    <span className="text-[15px] font-semibold">{shot.project}</span>
                    <span className="text-[14px]" style={{ opacity: 0.6 }}>{tr(meta.kind[0], meta.kind[1])}</span>
                  </div>
                  <h3 className="max-w-[16ch] text-[26px] font-semibold leading-[1.08] tracking-[-0.03em] md:text-[40px] lg:text-[48px]">{tr(shot.title[0], shot.title[1])}</h3>
                  <button
                    type="button"
                    onClick={() => onOpen(shot)}
                    className="mt-5 hidden h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold transition-transform hover:scale-105 md:mt-8 md:inline-flex"
                    style={dark ? { background: brand.accent, color: brand.onAccent } : { background: brand.surface, color: '#fff' }}
                  >
                    <Play size={13} fill="currentColor" />
                    {tr('View shot', 'شاهد اللقطة')}
                  </button>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* the shot: pushed in like the next screen of an app */}
            <motion.div
              className="relative grid min-h-0 touch-pan-y select-none place-items-center [@media(pointer:fine)]:cursor-none"
              style={{ containerType: 'size', x: pull, rotate: tilt }}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'mouse') return;
                aim(e);
                setHover(true);
              }}
              onPointerLeave={() => {
                setHover(false);
                if (drag.current) {
                  drag.current = null;
                  setGrab(false);
                  pull.set(0);
                }
              }}
              /* capture phase: the live phones handle their own scrolls and
                 slides, and stop the event before it would reach here */
              onPointerDownCapture={onDown}
              onPointerMoveCapture={onMove}
              onPointerUpCapture={onUp}
              onPointerCancelCapture={() => {
                drag.current = null;
                setGrab(false);
                pull.set(0);
              }}
            >
              {/* a fingertip swipes across as the next shot comes in */}
              {!reduce && (
                <AnimatePresence initial={false}>
                  <motion.span
                    key={'swipe' + shot.id}
                    aria-hidden
                    className="pointer-events-none absolute left-1/2 top-[58%] z-10 h-11 w-11 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.55)', boxShadow: 'inset 0 0 0 2px #fff' }}
                    initial={{ x: `${(dir > 0 ? 260 : -360)}%`, opacity: 0, scale: 0.7 }}
                    animate={{ x: [`${dir > 0 ? 260 : -360}%`, `${dir > 0 ? -360 : 260}%`], opacity: [0, 1, 1, 0], scale: [0.7, 1, 1, 0.8] }}
                    transition={{ duration: 0.75, ease: EASE, times: [0, 0.2, 0.75, 1] }}
                  />
                </AnimatePresence>
              )}
              <AnimatePresence initial={false} custom={dir}>
                <motion.button
                  type="button"
                  key={shot.id}
                  onClick={() => onOpen(shot)}
                  aria-label={`${tr('View shot', 'شاهد اللقطة')}: ${shot.project}, ${tr(shot.title[0], shot.title[1])}`}
                  className="absolute rounded-[22px] text-start"
                  style={{
                    ...(narrow && shot.live ? { width: 'min(100cqw, 80cqh)', aspectRatio: '4 / 5' } : { width: 'min(100cqw, 125cqh)', aspectRatio: '5 / 4' }),
                    /* a phone the shot crops at the bottom fades out instead of ending on a hard edge */
                    ...(!shot.live && shot.layout === 'single' ? { maskImage: 'linear-gradient(to bottom, #000 80%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, #000 80%, transparent)' } : {}),
                  }}
                  initial={{ x: `${42 * dir * push}%`, opacity: push ? 0 : 1 }}
                  animate={{ x: '0%', opacity: 1 }}
                  exit={{ x: `${-26 * dir * push}%`, opacity: 0 }}
                  transition={{ duration: 0.7, ease: EASE }}
                >
                  {/* the scroll lifts the phone toward you, then lets it settle */}
                  <motion.div className="absolute inset-0" style={reduce || shot.layout === 'wall' ? undefined : { scale: lift, y: rise }}>
                    <BareStage.Provider value={true}>
                      {reduce ? <Scene shot={{ ...shot, bg: 'transparent' }} ring={4} /> : <AnimatedScene shot={{ ...shot, bg: 'transparent' }} ring={4} playing={inView && !paused} runKey={0} />}
                    </BareStage.Provider>
                  </motion.div>
                </motion.button>
              </AnimatePresence>

            </motion.div>
          </div>

          {/* the road: where you are, what's next, and every stop by name */}
          <div className="mx-5 mb-4 md:mx-14 md:mb-6">
            <div className="mb-2 flex items-center justify-between gap-4 text-[13px] md:text-[14px]">
              <span className="flex min-w-0 items-center gap-2" style={{ opacity: 0.7 }}>
                <ArrowDown size={14} className="shrink-0" aria-hidden />
                {at < n - 1 ? (
                  <>
                    <span className="md:hidden">{tr('Scroll', 'مرّر')}</span>
                    <span className="hidden md:inline">{tr('Scroll to drive to the next stop', 'مرّر للانتقال إلى المحطة التالية')}</span>
                  </>
                ) : (
                  tr('Last stop. Keep scrolling for the case studies', 'المحطة الأخيرة. تابع التمرير لقصص العمل')
                )}
              </span>
              {at < n - 1 && (
                <button type="button" onClick={() => go(at + 1)} className="flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap font-semibold">
                  <span style={{ opacity: 0.6, fontWeight: 400 }}>{tr('Next', 'التالي')}</span>
                  <Logo project={list[at + 1].project} size={26} round />
                  {list[at + 1].project}
                  <ArrowRight size={14} aria-hidden />
                </button>
              )}
            </div>
            <nav ref={road} aria-label={tr('Shots', 'اللقطات')} className="relative" style={{ height: ROAD_H + 46 }}>
              <svg width={roadW} height={ROAD_H} className="absolute left-0 top-0 overflow-visible" aria-hidden>
                <path d={roadD(roadW)} fill="none" stroke="currentColor" strokeOpacity={0.22} strokeWidth={2} strokeDasharray="2 7" strokeLinecap="round" />
                <motion.path d={roadD(roadW)} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" style={{ pathLength: along }} />
              </svg>
              <motion.span aria-hidden className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left, top, background: 'currentColor' }} />
              {list.map((s, i) => {
                const t = (i + 0.5) / n;
                const on = i === at;
                const done = i < at;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => go(i)}
                    aria-current={on ? 'step' : undefined}
                    aria-label={`${s.project}: ${tr(s.title[0], s.title[1])}`}
                    className="absolute flex -translate-x-1/2 flex-col items-center"
                    style={{ left: `${t * 100}%`, top: roadY(t) - 22 }}
                  >
                    {/* each stop is the app's own logo, sitting on the road */}
                    <span className="grid place-items-center" style={{ width: 56, height: 56, margin: -6 }}>
                      <span
                        className="grid place-items-center rounded-full transition-all duration-300"
                        style={{
                          width: (on ? 56 : 44) - (narrow ? 12 : 0),
                          height: (on ? 56 : 44) - (narrow ? 12 : 0),
                          background: stageBg,
                          boxShadow: on ? `0 0 0 3px ${dark ? '#fff' : BRAND[s.project].surface}` : '0 0 0 2px currentColor',
                        }}
                      >
                        <Logo project={s.project} size={(on ? 48 : 38) - (narrow ? 12 : 0)} round />
                      </span>
                    </span>
                    <span
                      className={`items-center whitespace-nowrap text-[13px] transition-opacity duration-300 ${on ? 'flex' : 'hidden md:flex'}`}
                      style={{ marginTop: ROAD_H / 2 + 10 - roadY(t) + (on ? 6 : 0), opacity: on ? 1 : done ? 0.5 : 0.7, fontWeight: on ? 650 : 500 }}
                    >
                      {s.project}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* the cursor: sticks to the mouse a beat behind, says what a drag does */}
          <AnimatePresence>
            {hover && !reduce && (
              <motion.span
                aria-hidden
                className="pointer-events-none absolute left-0 top-0 z-20 hidden items-center justify-center gap-1 rounded-full text-[13px] font-semibold md:flex"
                style={{ width: 84, height: 84, marginLeft: -42, marginTop: -42, x: mx, y: my , background: brand.accent, color: brand.onAccent }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: grab ? 0.78 : 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              >
                <ArrowLeft size={13} strokeWidth={2.6} />
                {grab ? tr('Pull', 'اسحب') : tr('Drag', 'اسحب')}
                <ArrowRight size={13} strokeWidth={2.6} />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}

export function VisualHooks() {
  const { tr } = useLang();
  const [open, setOpen] = useState<number | null>(null);
  const [only, setOnly] = useState<Project | null>(null);

  const shown = only ? SHOTS.filter((x) => x.project === only) : SHOTS;
  const pick = (p: Project | null) => setOnly(p);

  return (
    <div className="relative w-full" style={{ marginBottom: 104 }}>
      <div className="mx-auto mb-10 flex max-w-[1320px] flex-col items-center px-4 text-center md:px-8">
        <SectionHeader
          title={tr('Shots', 'لقطات')}
          flourish={tr('that move.', 'تتحرك.')}
          subtitle={tr('Real screens from two products I designed. Open any shot to watch the flow play out.', 'شاشات حقيقية من منتجين صمّمتهما. افتح أي لقطة لتشاهد التجربة تتحرك.')}
          marginBottom={0}
          style={{ padding: 0 }}
        />
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2" role="group" aria-label={tr('Filter shots by project', 'تصفية اللقطات حسب المشروع')} style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
          {([null, 'fresh', 'Sary'] as const).map((p) => {
            const on = only === p;
            const n = p ? SHOTS.filter((x) => x.project === p).length : SHOTS.length;
            const b = p ? BRAND[p] : null;
            return (
              <button
                key={p ?? 'all'}
                type="button"
                onClick={() => pick(p)}
                aria-pressed={on}
                className="inline-flex h-11 items-center gap-2.5 rounded-full pe-2 text-[14px] font-medium transition-colors"
                style={{
                  paddingInlineStart: p ? 6 : 18,
                  background: on ? (b ? b.surface : '#fff') : 'rgba(255,255,255,0.04)',
                  color: on ? (b ? '#fff' : '#0D0C22') : 'rgba(255,255,255,0.8)',
                  boxShadow: `inset 0 0 0 1px ${on && b ? b.accent : 'rgba(255,255,255,0.1)'}`,
                }}
              >
                {p && <Logo project={p} size={32} round />}
                <span>
                  {p ?? tr('All', 'الكل')}
                  {p && <span className="ms-1.5 hidden text-[12.5px] opacity-60 sm:inline">{tr(PROJECTS[p].kind[0], PROJECTS[p].kind[1])}</span>}
                </span>
                <span
                  className="grid h-7 min-w-7 place-items-center rounded-full px-1.5 text-[12px] font-semibold tabular-nums"
                  style={{ background: on ? (b ? b.accent : '#0D0C22') : 'rgba(255,255,255,0.08)', color: on ? (b ? b.onAccent : '#fff') : 'rgba(255,255,255,0.7)' }}
                >
                  {n}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <ShotStage list={shown} paused={open !== null} onOpen={(x) => setOpen(SHOTS.indexOf(x))} />

      {/* separator before the case studies */}
      <div className="mx-auto mt-16 max-w-[1320px] px-4 md:px-8" role="separator" aria-hidden>
        <div className="h-px w-full" style={{ background: 'rgba(255,255,255,0.1)' }} />
      </div>

      <AnimatePresence>{open !== null && <Viewer index={open} onClose={() => setOpen(null)} onGo={setOpen} />}</AnimatePresence>
    </div>
  );
}
