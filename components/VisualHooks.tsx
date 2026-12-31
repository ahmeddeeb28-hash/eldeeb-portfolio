import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown, ArrowLeft, ArrowRight, Leaf, Maximize2, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useLang } from '../lib/i18n';
import { SectionHeader } from './SectionHeader';
import { MeteorCanvas } from './home/MeteorCanvas';
import { spaceSound } from '../lib/spaceSound';
import { ShotPlanet } from './home/ShotPlanet';
import { Bezel, type IPhoneFinish } from './IPhone';
import { LiveBasket } from './live/LiveBasket';
import { LiveRoute } from './live/LiveRoute';
import { LiveHomes } from './live/LiveHomes';
import { along as onPath, BareStage, isTouch, stageStyle, usePageScrolling } from './live/LiveKit';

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
  /** two or three words for the stop on the road */
  short: [string, string];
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
  [F + 'p-grocery']: ['Sunday groceries', 'بقالة الأحد'],
  [F + 'p-food']: ['Late night food', 'طعام آخر الليل'],
  [F + 'p-dine']: ['Weekend brunch', 'فطور نهاية الأسبوع'],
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

const PROJECTS: Record<Project, { kind: [string, string]; accent: string }> = {
  fresh: { kind: ['Food and grocery app', 'تطبيق طعام وبقالة'], accent: '#0F7D53' },
  Sary: { kind: ['Driver app', 'تطبيق السائق'], accent: '#1B2A8C' },
};

const FINISH: Record<Project, IPhoneFinish> = { fresh: 'silver', Sary: 'deep-blue' };

const SHOTS: Shot[] = [
  {
    id: 'lp-route',
    widgets: ['start', 'cart', 'drive', 'skip', 'payment', 'arrived', 'check'],
    project: 'Sary',
    title: ['One order on the map at a time', 'طلب واحد على الخريطة في كل مرة'],
    short: ['Delivery stop', 'محطة التوصيل'],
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
    title: ['See how far you are from free delivery', 'اعرف كم يبعدك عن التوصيل المجاني'],
    short: ['Basket', 'السلة'],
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
    title: ['Owners wait less when told early', 'أصحاب المتاجر ينتظرون أقل حين يُبلَّغون مبكراً'],
    short: ['Running late', 'التأخير'],
    layout: 'single',
    bg: '#F6DDD8',
    screens: [C + 'late'],
    cycle: [C + 'customer', C + 'late'],
    palette: ['#D9483B', '#1B2A8C', '#F6DDD8', '#FFF6D6', '#0B1024'],
  },
  {
    id: 'fresh-store',
    widgets: ['st-a', 'st-b', 'st-c', 'st-d', 'st-e', 'st-f'],
    project: 'fresh',
    title: ['Six layouts for one grocery store', 'ستة تصاميم لمتجر بقالة واحد'],
    short: ['Store layouts', 'تصاميم المتجر'],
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
    title: ['Home depends on what you came for', 'الرئيسية تتغيّر حسب ما جئت من أجله'],
    short: ['Home', 'الرئيسية'],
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
    what: ['The store gets the new arrival time as soon as the driver falls behind.', 'يصل المتجر وقت الوصول الجديد فور تأخر السائق.'],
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
    name: ['Sunday groceries', 'بقالة الأحد'],
    what: ['The holiday band sets the mood, then Order again, aisles and Featured get the basket done. Store, recipes and deals come after.', 'شريط المناسبة يضبط الجو، ثم اطلب مجدداً والممرات والمميز تُنجز السلة. المتجر والوصفات والعروض تأتي بعدها.'],
    why: ['Weekly shops repeat, so restocking comes first and discovery later.', 'تسوّق الأسبوع يتكرر، لذا تأتي إعادة التعبئة أولاً والاكتشاف لاحقاً.'],
    shown: ['Grocery regulars on weekend mornings', 'زبائن البقالة الدائمون صباح نهاية الأسبوع'],
    measured: ['Time to checkout, reorder taps, basket size', 'الوقت حتى الدفع، ولمسات إعادة الطلب، وحجم السلة'],
  },
  'p-food': {
    name: ['Late night food', 'طعام آخر الليل'],
    what: ['The late night band, then mood tiles and what’s on fire this week. Popular places and deals close the choice; brands and places come last.', 'شريط آخر الليل، ثم بطاقات المزاج والأكثر طلباً هذا الأسبوع. الأماكن الرائجة والعروض تحسم الاختيار، والعلامات والأماكن في الأخير.'],
    why: ['At night people choose by craving, so moods come before restaurants.', 'في الليل يختار الناس حسب ما يشتهون، لذا تأتي الأمزجة قبل المطاعم.'],
    shown: ['Food users after 10 pm', 'مستخدمو الطعام بعد العاشرة مساءً'],
    measured: ['Time to first add, mood taps, late orders', 'الوقت حتى أول إضافة، ولمسات المزاج، وطلبات آخر الليل'],
  },
  'p-dine': {
    name: ['Weekend brunch', 'فطور نهاية الأسبوع'],
    what: ['The brunch band with bookable places, then weekend plans, brunch tables with daytime slots, a chef event and what others booked.', 'شريط الفطور مع أماكن قابلة للحجز، ثم خطط نهاية الأسبوع، وطاولات بمواعيد نهارية، وفعالية طاهٍ، وما حجزه الآخرون.'],
    why: ['Booking is planned, so the page answers where, when and with whom.', 'الحجز يُخطط له مسبقاً، لذا تجيب الصفحة: أين ومتى ومع من.'],
    shown: ['Dine out users, Friday to Sunday mornings', 'مستخدمو المطاعم من صباح الجمعة حتى الأحد'],
    measured: ['Bookings from Home, slot taps', 'الحجوزات من الرئيسية، ولمسات المواعيد'],
  },

  'st-a': {
    name: ['Products in a side scroll row', 'منتجات في صف يُسحب جانبياً'],
    what: ['Store header with products that scroll sideways.', 'ترويسة المتجر مع منتجات تُسحب جانبياً.'],
    why: ['This is the current direction. The other five are compared to it.', 'الاتجاه الحالي، والأساس الذي تُقارن به البقية.'],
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

function Phone({ finish, children }: { finish?: IPhoneFinish; children?: React.ReactNode }) {
  return (
    <div className="relative w-full" style={{ aspectRatio: '440 / 956' }}>
      <div className="absolute inset-0 overflow-hidden bg-white" style={{ borderRadius: '14% / 6.5%', boxShadow: '0 30px 60px -24px rgba(0,0,0,0.45)' }}>
        {children}
      </div>
      <Bezel finish={finish} />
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
            <Phone finish={FINISH[shot.project]}>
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
              <Phone finish={FINISH[shot.project]}>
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
              {tr(meta.kind[0], meta.kind[1])} · Ahmad Eldeeb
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
                        <Phone finish={FINISH[shot.project]}>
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

/* ── the stage ─────────────────────────────────────────
   One shot at a time on a pinned stage: night sky, and the Earth in the
   app's own colour. The phone stands still and solid, facing you, and the
   scroll only plays the app inside it. The other shots wait in a switcher
   beside the Earth, so nobody has to scroll through all of them. */
const GOLD = '#F2BE6E';

/* the six store layouts: each tile is cut to its own widget (top and bottom
   in the 640px-wide screen). The one being described is shown large; the
   other five sit in these smaller places beside it, overlapping a little.
   d: wide screens, s: phones, as [left %, top %, turn in degrees]. */
const CUTS: [number, number][] = [[140, 582], [140, 602], [140, 652], [140, 672], [130, 792], [118, 642]];
const SIDE: { d: [number, number, number][]; s: [number, number, number][] } = {
  d: [[58, 3, 2.5], [75, 15, -2], [59, 35, -2.5], [75, 50, 2], [60, 68, 3]],
  s: [[0, 60, -2], [35, 62, 2], [70, 60, 2.5], [16, 79, 2], [54, 80, -2]],
};

/* how many screens of scroll each demo gets to play */
const PLAY: Record<string, number> = { 'lp-route': 2.5, 'fresh-basket': 2.4, 'lp-late': 0.9, 'fresh-store': 1.5, 'fresh-homes': 2.4 };

/* fixed star positions, so they never jump between renders */
const SKY = Array.from({ length: 90 }, (_, k) => {
  const r = (m: number) => ((Math.sin((k + 1) * m) * 43758.5453) % 1 + 1) % 1;
  return `${(r(12.9898) * 100).toFixed(2)}vw ${(r(78.233) * 100).toFixed(2)}vh 0 ${(r(39.425) * 0.7).toFixed(2)}px rgba(255,255,255,${(0.25 + r(93.989) * 0.6).toFixed(2)})`;
}).join(',');

/* the device around a screen: Apple's own iPhone 17 Pro bezel, the one the case studies use */
function Device({ project, children }: { project: Project; children: ReactNode }) {
  return (
    <>
      <span aria-hidden className="absolute bg-black" style={{ inset: 'calc(var(--ph) * -0.016)', borderRadius: 'calc(var(--ph) * 0.087)' }} />
      {children}
      <Bezel finish={FINISH[project]} className="z-[2]" />
    </>
  );
}

/* the shot on the stage. `play` runs 0 to 1 with the scroll and drives the app inside the phone;
   the phone itself never fades, turns or shrinks */
function Flight({ shot, play, onOpen, onStep, label }: { shot: Shot; play: MotionValue<number>; onOpen: () => void; onStep: (key: string) => void; label: string }) {
  const reduce = useReducedMotion();
  const wall = shot.layout === 'wall';
  const count = shot.cycle.length;
  const [step, setStep] = useState(0);
  useMotionValueEvent(play, 'change', (p) => {
    if (count > 1) setStep(Math.min(count - 1, Math.floor(p * count)));
  });
  /* the live scenes name their own steps; the still ones go by the count */
  const [focus, setFocus] = useState(shot.widgets[0]);
  const key = shot.live ? focus : shot.widgets[Math.min(step, shot.widgets.length - 1)];
  useEffect(() => onStep(key), [key, onStep]);
  const live = { playing: false, still: !!reduce, scrub: reduce ? undefined : play, onFocus: setFocus };
  const [small, setSmall] = useState(false);
  /* the pointer leans the wall of layouts a little, in layers */
  const tilt = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!wall || reduce) return;
    let raf = 0, tx = 0, ty = 0, x = 0, y = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = (e.clientX / innerWidth - 0.5) * 2;
      ty = (e.clientY / innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(run);
    };
    const run = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      tilt.current?.style.setProperty('--mx', x.toFixed(3));
      tilt.current?.style.setProperty('--my', y.toFixed(3));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(run) : 0;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
    };
  }, [wall, reduce]);
  useEffect(() => {
    const m = matchMedia('(max-width: 767px)');
    const f = () => setSmall(m.matches);
    f();
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center">
      <div className={`relative ${wall ? 'aspect-[1/1.5] w-[min(80vw,calc(var(--ph)*0.62))] md:aspect-[1/0.82] md:w-[min(94%,calc(var(--ph)*1.16))]' : 'h-[var(--ph)] w-[calc(var(--ph)*0.46025)]'}`}>
        {wall ? (
          <span ref={tilt} className="absolute inset-0 block" style={{ perspective: '1400px' }}>
            {!reduce && (
              <style>{`
                @keyframes wl-float { 0%,100% { transform: translate3d(0,0,0) rotate(0deg) } 50% { transform: translate3d(var(--fx),var(--fy),0) rotate(var(--fr)) } }
                @keyframes wl-pop { 0% { transform: scale(.94) } 60% { transform: scale(1.025) } 100% { transform: scale(1) } }
                @keyframes wl-pan { 0%,100% { transform: scale(1.0) translateX(0) } 50% { transform: scale(1.06) translateX(-2.2%) } }
                @keyframes wl-shine { 0%,62% { transform: translateX(-130%) skewX(-18deg) } 100% { transform: translateX(330%) skewX(-18deg) } }
                @keyframes wl-ring { 0%,100% { box-shadow: 0 0 0 3px ${GOLD}, 0 0 0 0 rgba(242,190,110,.0), 0 30px 60px -22px rgba(0,0,0,.75) } 50% { box-shadow: 0 0 0 3px ${GOLD}, 0 0 34px 2px rgba(242,190,110,.38), 0 30px 60px -22px rgba(0,0,0,.75) } }
              `}</style>
            )}
            {shot.screens.map((src, k) => {
              const cut = CUTS[k % CUTS.length];
              const on = k === step;
              /* the one being described is large; the rest take the small places in order */
              const slot = (small ? SIDE.s : SIDE.d)[k - (k > step ? 1 : 0)] ?? [0, 0, 0];
              const big = small ? { l: 9, w: 82 } : { l: 0, w: 54 };
              /* each card sits at its own depth, so the group shifts in layers as the pointer moves */
              const depth = on ? 1 : 0.35 + ((k * 7) % 5) * 0.22;
              return (
                <span
                  key={src}
                  className="absolute block transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
                  style={{
                    left: `${on ? big.l : slot[0]}%`,
                    top: on ? (small ? '0%' : '50%') : `${slot[1]}%`,
                    width: `${on ? big.w : small ? 30 : 25}%`,
                    aspectRatio: `640 / ${cut[1] - cut[0]}`,
                    transform: `${on ? (small ? '' : 'translateY(-50%)') : `rotate(${slot[2]}deg)`} translate3d(calc(var(--mx,0) * ${(depth * 16).toFixed(1)}px), calc(var(--my,0) * ${(depth * 12).toFixed(1)}px), 0)`,
                    zIndex: on ? 9 : 2 + ((k * 3) % 5),
                  }}
                >
                  {/* the slow drift: every card on its own clock */}
                  <span
                    className="absolute inset-0 block"
                    style={
                      reduce
                        ? undefined
                        : ({
                            '--fx': `${on ? 0 : (k % 2 ? 5 : -5)}px`,
                            '--fy': `${on ? -5 : -9 - (k % 3) * 3}px`,
                            '--fr': `${on ? 0 : k % 2 ? 1.2 : -1.2}deg`,
                            animation: `wl-float ${5.5 + (k % 4) * 1.3}s ease-in-out ${-k * 0.9}s infinite`,
                          } as CSSProperties)
                    }
                  >
                    <span
                      key={on ? 'on' : 'off'}
                      className="absolute inset-0 block overflow-hidden bg-[#F1F0EB]"
                      style={{
                        borderRadius: on ? (small ? 18 : 26) : small ? 10 : 14,
                        boxShadow: on ? `0 0 0 3px ${GOLD}, 0 30px 60px -22px rgba(0,0,0,0.75)` : '0 0 0 1px rgba(0,0,0,0.18), 0 14px 30px -16px rgba(0,0,0,0.65)',
                        animation: reduce ? undefined : on ? 'wl-pop .7s cubic-bezier(.22,1,.36,1), wl-ring 3.6s ease-in-out .7s infinite' : undefined,
                      }}
                    >
                      <img
                        src={src + '.webp'}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="block w-full select-none"
                        style={{ marginTop: `${(-cut[0] / 640) * 100}%`, transformOrigin: '30% 60%', animation: reduce || !on ? undefined : 'wl-pan 9s ease-in-out infinite' }}
                      />
                      {on && !reduce && (
                        <span aria-hidden className="absolute inset-y-0 left-0 w-1/3" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)', animation: 'wl-shine 5.2s ease-in-out infinite' }} />
                      )}
                    </span>
                  </span>
                </span>
              );
            })}
          </span>
        ) : (
          <Device project={shot.project}>
            {/* the live scenes draw their screen in the middle of a 1200 x 900 box */}
            {shot.live ? (
              <div inert className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[#121614]" style={{ height: 'calc(var(--ph) * 1.0638)', width: 'calc(var(--ph) * 1.4184)' }}>
                <BareStage.Provider value={true}>
                  {shot.live === 'route' ? <LiveRoute {...live} /> : shot.live === 'homes' ? <LiveHomes {...live} /> : <LiveBasket {...live} />}
                </BareStage.Provider>
              </div>
            ) : (
              <span className="absolute inset-0 overflow-hidden bg-white" style={{ borderRadius: '14% / 6.5%' }}>
                {(count ? shot.cycle : shot.screens).map((src, k) => (
                  <img key={src} src={src + '.webp'} alt="" loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full select-none object-cover object-top transition-opacity duration-500" style={{ opacity: k <= step || reduce ? 1 : 0 }} />
                ))}
              </span>
            )}
          </Device>
        )}
        {/* the whole phone opens the shot */}
        <button type="button" onClick={onOpen} aria-label={label} className="pointer-events-auto absolute inset-0 z-[4]" style={{ borderRadius: wall ? 24 : '14% / 6.5%' }} />
      </div>
    </div>
  );
}

function ShotStage({ list, onOpen }: { list: Shot[]; onOpen: (s: Shot) => void }) {
  const { tr } = useLang();
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const near = useInView(wrap, { margin: '60% 0px 60% 0px', once: true });
  const n = list.length;
  const [at, setAt] = useState(0);
  const shot = list[Math.min(at, n - 1)];
  const { scrollYProgress: raw } = useScroll({ target: wrap, offset: ['start start', 'end end'] });
  /* the app plays across the middle of the scroll, with a held frame at each end */
  const play = useTransform(raw, [0.06, 0.92], [0, 1], { clamp: true });
  /* the Earth turns to a new face for each shot and comes closer as the app plays */
  const travel = useTransform(raw, (v) => at + 0.14 + v * 0.36);
  const rush = useTransform(raw, (v) => 1.08 + v * 0.2);
  useEffect(() => travel.set(at + 0.14 + raw.get() * 0.36), [at, travel, raw]);
  const [step, setStep] = useState(shot.widgets[0]);
  const [narrow, setNarrow] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const [hov, setHov] = useState<number | null>(null);
  const [rocks, setRocks] = useState(false);
  useEffect(() => {
    const m = matchMedia('(max-width: 1023px)');
    const f = () => setNarrow(m.matches);
    f();
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  /* switching starts the new shot from its first frame */
  const pick = (i: number) => {
    if (i === at) return;
    spaceSound.fx('pick');
    setAt(i);
    setStep(list[i].widgets[0]);
    const el = wrap.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'auto' });
  };
  const brand = BRAND[shot.project];
  const meta = PROJECTS[shot.project];
  const now = WIDGETS[shot.widgets.includes(step) ? step : shot.widgets[0]];
  /* the reason behind it; where the headline is already the reason, what happens */
  const say = now.why[0].startsWith(shot.title[0]) ? now.what : now.why;
  return (
    <div ref={wrap} className="relative" style={{ height: reduce ? '100svh' : `${((PLAY[shot.id] ?? 1) + 1.4) * 100}svh` }}>
      <div ref={stage} className="sticky top-0 h-[100svh] overflow-hidden bg-black text-white [--ph:max(300px,calc(95svh-318px))] lg:[--ph:min(calc(95svh-190px),82vw)] [@media(min-width:768px)_and_(max-height:500px)]:[--ph:calc(95svh-120px)]" style={{ fontFamily: 'Inter, system-ui, sans-serif', touchAction: 'pan-y pinch-zoom' }}>
        {/* the sky */}
        <motion.div aria-hidden className="absolute inset-0 will-change-transform" style={{ scale: reduce ? 1.08 : rush, transformOrigin: narrow ? '50% 60%' : '66% 48%' }}>
          <span className="absolute left-0 top-0 h-px w-px rounded-full" style={{ boxShadow: SKY }} />
        </motion.div>
        {/* now and then a shooting star crosses the sky */}
        {!reduce &&
          [
            { l: '72%', t: '9%', d: 4, w: 11 },
            { l: '30%', t: '4%', d: 10.5, w: 14 },
          ].map((m) => (
            <motion.span
              key={m.l}
              aria-hidden
              className="absolute h-px w-[150px] origin-right rounded-full"
              style={{ left: m.l, top: m.t, rotate: -34, background: 'linear-gradient(90deg, rgba(255,255,255,0.9), transparent)' }}
              initial={{ opacity: 0, x: 0, y: 0 }}
              animate={{ opacity: [0, 1, 0], x: [0, -260], y: [0, 175] }}
              transition={{ duration: 0.9, ease: 'easeIn', delay: m.d, repeat: Infinity, repeatDelay: m.w }}
            />
          ))}
        {/* one container for everything on the stage: the same margin left and right, centred on wide screens */}
        <div className="absolute inset-y-0 left-1/2 w-full max-w-[1480px] -translate-x-1/2 [container-type:inline-size]">
        {/* the planet, in the colour of the app on stage. It sits whole inside the
            stage, glow included, so no edge of it is ever cut */}
        <ShotPlanet app={shot.project} stage={stage} travel={travel} still={!!reduce} className="left-1/2 top-[60%] w-[108vw] lg:left-[58%] lg:top-1/2 lg:w-[84svh]" />

        {/* the headline runs over the planet's lit edge: shade it there so the words stay easy to read */}
        <div aria-hidden className="absolute inset-y-0 left-[calc(50%-50vw)] hidden w-[calc(50vw)] lg:block" style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.62) 62%, transparent)' }} />

        {/* the shot: one phone, solid, the same size from the first frame to the last */}
        <div className="absolute inset-x-0 bottom-[84px] top-[218px] lg:bottom-[56px] lg:left-[34%] lg:right-[188px] lg:top-[114px]">
          {near && <Flight key={shot.id} shot={shot} play={play} onStep={setStep} onOpen={() => onOpen(shot)} label={`${tr('View shot', 'شاهد اللقطة')}: ${shot.project}, ${tr(shot.title[0], shot.title[1])}`} />}
        </div>

        {/* the words */}
        <div className={`pointer-events-none absolute inset-x-5 top-[84px] lg:inset-x-auto lg:bottom-[64px] lg:left-16 lg:top-[84px] lg:flex lg:flex-col lg:justify-center ${shot.layout === 'wall' ? 'lg:w-[32%]' : 'lg:w-[40%]'}`}>
          <div key={shot.id}>
            <div className="mb-3 flex items-center gap-2.5 lg:mb-4">
              <Logo project={shot.project} size={28} round />
              <span className="text-[15px] font-semibold">{shot.project}</span>
              <span className="text-[14px] text-white/65">{tr(meta.kind[0], meta.kind[1])}</span>
            </div>
            <h3 className="max-w-[16ch] text-balance text-[26px] font-semibold leading-[1.06] tracking-[-0.03em] md:text-[34px] lg:text-[clamp(34px,min(4.6cqw,8svh),92px)] lg:[@media(max-height:760px)]:text-[min(4.6cqw,7svh)]" style={{ fontFamily: "'Inter Tight', Inter, system-ui, sans-serif" }}>{tr(shot.title[0], shot.title[1])}</h3>
            {/* what is happening on the phone right now */}
            {!reduce && (
              <div className="relative mt-6 hidden min-h-[96px] max-w-[34ch] lg:block lg:min-h-[4.9em] lg:max-w-[min(100%,32cqw)] lg:text-[clamp(18px,1.5cqw,24px)] lg:[@media(max-height:760px)]:mt-4 [@media(max-height:560px)]:!hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p key={now.name[0]} className="text-pretty text-[17px] leading-[1.5] text-white/80 lg:text-[1em] lg:text-white/90" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4, ease: EASE }}>
                    <span className="font-semibold text-[#F4C988]">{tr(now.name[0], now.name[1])}.</span> {tr(say[0], say[1])}
                  </motion.p>
                </AnimatePresence>
              </div>
            )}
            <button
              type="button"
              onClick={() => onOpen(shot)}
              className="pointer-events-auto mt-7 hidden h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold transition-transform hover:scale-105 lg:inline-flex lg:h-12 lg:px-6 lg:text-[16px] lg:[@media(max-height:760px)]:mt-4"
              style={{ background: brand.accent, color: brand.onAccent }}
            >
              <Play size={13} fill="currentColor" />
              {tr('View shot', 'شاهد اللقطة')}
            </button>
          </div>
        </div>

        {/* the other shots, beside the Earth: pick one and it takes the stage */}
        {n > 1 && (
          <nav ref={navRef} aria-label={tr('Shots', 'اللقطات')} className="absolute inset-x-0 bottom-2 flex items-start gap-3 overflow-x-auto px-5 pt-2 [--tw:44px] [scrollbar-width:none] lg:inset-x-auto lg:bottom-auto lg:right-16 lg:top-1/2 lg:-translate-y-1/2 lg:flex-col lg:items-end lg:gap-[min(38px,3.8svh)] lg:overflow-visible lg:p-0 lg:[--tw:min(64px,8svh)]">
            {/* meteors on an arc around the Earth: point at one to see its design, click to put it on stage */}
            {list.map((s, i) => {
              const on = i === at;
              const d = i - (n - 1) / 2;
              return (
                <motion.button
                  key={s.id}
                  type="button"
                  onClick={() => pick(i)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setHov(i)}
                  onPointerLeave={() => setHov((h) => (h === i ? null : h))}
                  onFocus={() => setHov(i)}
                  onBlur={() => setHov((h) => (h === i ? null : h))}
                  aria-pressed={on}
                  aria-label={`${s.project}: ${tr(s.title[0], s.title[1])}`}
                  className="relative flex shrink-0 flex-col items-center gap-1.5 rounded-full outline-none focus-visible:[&_[data-rock]]:outline focus-visible:[&_[data-rock]]:outline-2 focus-visible:[&_[data-rock]]:outline-offset-4 focus-visible:[&_[data-rock]]:outline-[#F2BE6E]"
                  style={{ marginInlineEnd: narrow ? 0 : d * d * 13 }}
                  animate={reduce || narrow ? { y: 0 } : { y: [0, i % 2 ? 5 : -5, 0] }}
                  transition={{ duration: 5 + i * 0.7, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <span className="relative block" style={{ width: 'var(--tw)', height: 'var(--tw)' }}>
                    {/* the trail it leaves across the sky */}
                    <span aria-hidden className={`pointer-events-none absolute left-1/2 top-1/2 hidden h-[2px] origin-left rounded-full ${rocks ? '' : 'lg:block'}`} style={{ width: on ? 'calc(var(--tw)*2.1)' : 'calc(var(--tw)*1.5)', transform: 'rotate(-34deg)', background: `linear-gradient(90deg, ${on ? GOLD : 'rgba(255,255,255,0.7)'}, transparent)` }} />
                    <span aria-hidden className={`pointer-events-none absolute left-1/2 top-1/2 hidden h-[calc(var(--tw)*0.5)] rounded-full opacity-25 blur-[6px] ${rocks ? '' : 'lg:block'}`} style={{ width: 'calc(var(--tw)*1.3)', transform: 'translateY(-50%) rotate(-34deg)', transformOrigin: '0 50%', background: `linear-gradient(90deg, ${on ? GOLD : '#fff'}, transparent)` }} />
                    {/* the rock is drawn on the canvas over this slot; this plain stone shows until it is ready */}
                    <span data-rock className="absolute inset-0 rounded-full" style={rocks ? undefined : { background: 'radial-gradient(circle at 32% 30%, #8d857b, #3a3531 58%, #171514)', boxShadow: on ? `0 0 0 2px ${GOLD}` : undefined }} />
                  </span>
                  <span className="whitespace-nowrap text-[11px] leading-none lg:hidden" style={{ color: on ? GOLD : 'rgba(255,255,255,0.75)', fontWeight: on ? 650 : 500 }}>{tr(s.short[0], s.short[1])}</span>
                  {/* its design, shown while the pointer is on it */}
                  <AnimatePresence>
                    {hov === i && !narrow && (
                      <motion.span
                        aria-hidden
                        className="pointer-events-none absolute right-[calc(100%+46px)] top-1/2 z-10 block w-[168px] overflow-hidden rounded-[18px] bg-[#0C0E12] text-start"
                        style={{ y: '-50%', boxShadow: `0 0 0 1.5px ${GOLD}` }}
                        initial={{ opacity: 0, x: 14, scale: 0.94 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 8, scale: 0.97 }}
                        transition={{ duration: 0.28, ease: EASE }}
                      >
                        <span className="relative block w-full overflow-hidden" style={{ aspectRatio: '10 / 13', background: s.bg }}>
                          <img src={s.screens[0] + '.webp'} alt="" decoding="async" draggable={false} className="absolute left-0 top-0 w-full" />
                        </span>
                        <span className="flex items-center gap-2 px-3 py-2.5">
                          <Logo project={s.project} size={22} round />
                          <span className="min-w-0">
                            <span className="block truncate text-[13px] font-semibold text-white">{tr(s.short[0], s.short[1])}</span>
                            <span className="block text-[11.5px] text-white/65">{on ? tr('On stage now', 'معروضة الآن') : tr('Click to play it', 'انقر لتشغيلها')}</span>
                          </span>
                        </span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </nav>
        )}
        {n > 1 && near && <MeteorCanvas key={list.length} nav={navRef} active={at} hover={hov} still={!!reduce} onReady={setRocks} />}

        {!reduce && (
          <span className="absolute bottom-5 left-16 hidden items-center gap-2 text-[14px] text-white/70 lg:flex">
            <ArrowDown size={14} aria-hidden />
            {tr('Scroll to play the app', 'مرّر لتشغيل التطبيق')}
          </span>
        )}
        </div>
      </div>
    </div>
  );
}

export function VisualHooks() {
  const { tr } = useLang();
  const [open, setOpen] = useState<number | null>(null);
  const [only, setOnly] = useState<Project | null>(null);

  const shown = useMemo(() => (only ? SHOTS.filter((x) => x.project === only) : SHOTS), [only]);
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

      <ShotStage key={only ?? 'all'} list={shown} onOpen={(x) => setOpen(SHOTS.indexOf(x))} />

      {/* separator before the case studies */}
      <div className="mx-auto mt-16 max-w-[1320px] px-4 md:px-8" role="separator" aria-hidden>
        <div className="h-px w-full" style={{ background: 'rgba(255,255,255,0.1)' }} />
      </div>

      <AnimatePresence>{open !== null && <Viewer index={open} onClose={() => setOpen(null)} onGo={setOpen} />}</AnimatePresence>
    </div>
  );
}
