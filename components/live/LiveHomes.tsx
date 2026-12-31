import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Clock, Heart, Home as HomeIcon, MapPin, Mic, Plus, Receipt, Search, ShoppingBag, User } from 'lucide-react';
import { Finger, LiveProps, Stage, useFocus } from './LiveKit';

/* ── fresh: one Home per purpose, live ────────────────
   The three Homes from the Figma file (Grocery · Sunday restock,
   Food · Late night craving, Dine out · Weekend brunch), rebuilt so
   they can be switched. The service tabs move between Homes: the band,
   its colours, the search and the rail slide across together. Inside a
   Home, the category tabs switch the band: the tab slides under the new
   category, the title and the photo change, and the rail brings that
   category's items to the front.

   It taps through on its own; any tap takes over for a few seconds.
   Copy, prices and photos come from the Figma frames. */

const I = '/images/case-studies/hooks/fresh/hm/';
const DISPLAY = '"Bricolage Grotesque", Inter, system-ui, sans-serif';
const UI = 'Manrope, Inter, system-ui, sans-serif';
const INK = '#111512';
const MUTED = '#667068';
const GREEN = '#103F2D';

type Cat = { label: string; img: string; t1: string; t2: string; title: string; tint: string; hot?: boolean };
type Item = {
  cats: number[];
  img: string;
  tag?: string;
  size: string;
  price: string;
  was?: string;
  save?: string;
  name: string;
  time: string;
  meta: string;
  attr: string;
};
type HomeId = 'food' | 'grocery' | 'dine';
type Home = {
  id: HomeId;
  tab: [string, string, string];
  search: string;
  kicker: string;
  kickerColor: string;
  titleColor: string;
  stops: [string, string];
  stroke: string;
  ticket: [string, string];
  side: string;
  book?: boolean;
  metaIcon: 'pin' | 'bag';
  link: string;
  cats: Cat[];
  items: Item[];
};

const HOMES: Home[] = [
  {
    id: 'food',
    tab: ['Food', '25 min', 'burger'],
    search: 'Search burgers, sushi or a place',
    kicker: 'CRAVING SOMETHING?',
    kickerColor: '#D9483B',
    titleColor: '#C93A2E',
    stops: ['#FFEBE3', '#FFF8F5'],
    stroke: '#F0A894',
    ticket: ['#FBE4DC', '#A33A22'],
    side: 'pasta',
    metaIcon: 'pin',
    link: 'More like this ›',
    cats: [
      { label: 'Burgers', img: 'burger', t1: 'Under', t2: '$10', title: 'Late night bites', tint: '#FFC2A8' },
      { label: 'Pizza', img: 'pizza', t1: '2 for', t2: '$20', title: 'Pizza, 2 for $20', tint: '#FFB59E', hot: true },
      { label: 'Sushi', img: 'sushi', t1: 'From', t2: '$9', title: 'Sushi from $9', tint: '#FFC9B3' },
      { label: 'Pasta', img: 'pasta', t1: 'Under', t2: '$10', title: 'Pasta under $10', tint: '#FFC6A1' },
      { label: 'Wraps', img: 'wrap', t1: 'Under', t2: '$8', title: 'Wraps under $8', tint: '#FFD3A6' },
    ],
    items: [
      { cats: [0], img: 'burger', tag: 'Bestseller', size: '1 burger', price: '$8.90', was: '$10.40', save: '$1.50 off', name: 'Double smash burger with cheese', time: '25 min', meta: '1.2 km', attr: 'Beef · Spicy' },
      { cats: [1], img: 'pizza', size: '12 in', price: '$12.50', name: 'Pepperoni pizza, thin crust', time: '30 min', meta: '2.0 km', attr: 'Stone oven · Share' },
      { cats: [2], img: 'sushi', tag: 'New', size: '8 pcs', price: '$14.00', was: '$16.00', save: '$2.00 off', name: 'Salmon sushi set', time: '35 min', meta: '3.1 km', attr: 'Raw · Rice' },
      { cats: [3], img: 'pasta', size: '1 plate', price: '$9.80', name: 'Spaghetti al pomodoro', time: '25 min', meta: '1.8 km', attr: 'Veggie · Basil' },
      { cats: [4], img: 'wrap', size: '1 wrap', price: '$6.23', was: '$8.90', save: '$2.67 off', name: 'Peri-peri chicken wrap', time: '20 min', meta: 'Nando’s', attr: 'Free delivery' },
    ],
  },
  {
    id: 'grocery',
    tab: ['Grocery', '15 min', 'salad'],
    search: 'Search milk, eggs or bread',
    kicker: 'CELEBRATE',
    kickerColor: '#E35D3B',
    titleColor: '#D0532F',
    stops: ['#F7ECDB', '#FBF7F1'],
    stroke: '#E0C49A',
    ticket: ['#F2E7E2', '#994A1F'],
    side: 'muffin',
    metaIcon: 'bag',
    link: 'More like this ›',
    cats: [
      { label: 'Bread', img: 'bread', t1: 'Under', t2: '$5', title: 'Holiday baking', tint: '#FFD999' },
      { label: 'Pastries', img: 'croissant', t1: 'Under', t2: '$4', title: 'Pastries under $4', tint: '#FFCF85' },
      { label: 'Cakes', img: 'cheesecake', t1: 'From', t2: '$6', title: 'Cakes and desserts', tint: '#FFC7BE' },
      { label: 'Coffee', img: 'beans', t1: 'Save', t2: '20%', title: 'Coffee, 20% off', tint: '#F2C79B', hot: true },
      { label: 'Hampers', img: 'hamper', t1: 'From', t2: '$25', title: 'Gift hampers', tint: '#FFE08A' },
    ],
    items: [
      { cats: [0], img: 'sourdough', tag: 'Trending', size: '800 g', price: '$4.20', was: '$5.00', save: '$0.80 off', name: 'Sourdough loaf, stone baked', time: '15 min', meta: '3 left', attr: 'Organic · Vegan' },
      { cats: [1], img: 'croissant', size: '4 pcs', price: '$3.60', was: '$4.10', save: '$0.50 off', name: 'Butter croissants, pack of 4', time: '15 min', meta: '6 left', attr: 'Fresh · Butter' },
      { cats: [2], img: 'cinnamon', size: '2 pcs', price: '$3.20', name: 'Cinnamon rolls with icing', time: '15 min', meta: '2 left', attr: 'Sweet · Warm' },
      { cats: [2], img: 'muffin', size: '4 pcs', price: '$3.90', name: 'Blueberry muffins', time: '15 min', meta: '5 left', attr: 'Fresh · Berries' },
    ],
  },
  {
    id: 'dine',
    tab: ['Dine out', 'Book a table', 'latte'],
    search: 'Search a place or a cuisine',
    kicker: 'BOOK A TABLE',
    kickerColor: '#2F6B47',
    titleColor: '#1E5B3C',
    stops: ['#EAF2EA', '#F8FBF7'],
    stroke: '#9FC7AA',
    ticket: ['#E4F0E6', '#1E6B45'],
    side: 'croissant',
    book: true,
    metaIcon: 'pin',
    link: 'Similar places ›',
    cats: [
      { label: 'Brunch', img: 'salad', t1: 'From', t2: '$14', title: 'Brunch club', tint: '#BFE5C8' },
      { label: 'Coffee', img: 'latte', t1: 'Under', t2: '$6', title: 'Coffee under $6', tint: '#E3E7BE' },
      { label: 'Desserts', img: 'cheesecake', t1: 'From', t2: '$7', title: 'Desserts from $7', tint: '#F5D4CB' },
      { label: 'Italian', img: 'pasta', t1: 'From', t2: '$18', title: 'Italian from $18', tint: '#F4D3B4' },
      { label: 'Sushi', img: 'sushi', t1: 'From', t2: '$22', title: 'Sushi from $22', tint: '#C8E3D4' },
    ],
    items: [
      { cats: [0], img: 'salad', tag: 'Open now', size: 'For 2', price: '$24', was: '$30', save: '20% off the bill', name: 'Sunday brunch at Mercer Café', time: '11:00', meta: '12 min', attr: 'Outdoor · Wifi' },
      { cats: [1, 2], img: 'cheesecake', size: 'For 2', price: '$12', name: 'Cake and coffee at Bakehouse', time: '16:30', meta: '8 min', attr: 'Cosy · Quiet' },
      { cats: [3], img: 'pasta', tag: 'Popular', size: 'For 4', price: '$18', was: '$22', save: 'Free dessert', name: 'Pasta night at Vapiano', time: '12:30', meta: '15 min', attr: 'Family · Indoor' },
      { cats: [4], img: 'sushi', size: 'For 2', price: '$28', name: 'Sushi counter at Wagamama', time: '21:00', meta: '20 min', attr: 'Counter · Late' },
    ],
  },
];

/* layout, in the 440 x 956 screen */
const TABS_Y = 114;
const BAND_Y = 178;
const BAND_H = 298;
const ROW_Y = 129; // the category row, inside the band
const RAIL_Y = BAND_Y + BAND_H + 18;
const CHIP = 101.5;
const chipX = (i: number, shift: number) => 11 + i * CHIP + shift;
const tabX = (i: number) => 18 + i * 138;
const EASE = [0.22, 1, 0.36, 1] as const;

type Act = { svc?: number; cat?: number; scroll?: number };
/* the demo: a few categories in each Home, a look at what sits under them, then on to the next Home */
/* each Home does something different, so the loop never repeats itself */
const SCRIPT: Act[] = [
  { cat: 1 }, { cat: 2 }, { svc: 1 },
  { cat: 3 }, { scroll: 1 }, { scroll: 0 }, { svc: 2 },
  { scroll: 1 }, { scroll: 0 }, { cat: 4 }, { svc: 0 },
];
const SCROLL = 430; // how far the Home scrolls to show what sits under the rail
const NEXT_Y = 708; // where the next block starts, under the band, as in Figma

/* each Home's band, from the Figma frames */
type Theme = {
  band: [string, string, string];
  well: [string, string];
  tab: [string, string];
  line: [string, string];
  title: [string, string];
  light: string;
  ticketLine: string;
  right: { img: string; x: number; y: number; w: number; h: number };
  left: { x: number; y: number; w: number; h: number };
};
const THEME: Record<HomeId, Theme> = {
  grocery: {
    band: ['#FFD999', '#FFEFD2', '#FFFAF1'],
    well: ['#FFE7BF', '#FFF3DE'],
    tab: ['#F0D7B4', '#F8EBDA'],
    line: ['#664C32', '#DFC6AB'],
    title: ['#EE7650', '#B9442A'],
    light: '#FFFAF0',
    ticketLine: 'rgba(153,74,31,0.28)',
    right: { img: 'muffin', x: 360, y: 23, w: 83, h: 80 },
    left: { x: -20, y: 26, w: 108, h: 80 },
  },
  food: {
    band: ['#FFC2A8', '#FFE6DA', '#FFF8F4'],
    well: ['#FFDCCD', '#FFF0E9'],
    tab: ['#FFD0C0', '#FFEDE6'],
    line: ['#E8A08C', '#825A4E'],
    title: ['#E2472A', '#A8261A'],
    light: '#FFFBE8',
    ticketLine: 'rgba(163,58,34,0.28)',
    right: { img: 'pasta', x: 359, y: 25, w: 117, h: 98 },
    left: { x: -52, y: 22, w: 113, h: 84 },
  },
  dine: {
    band: ['#BFE5C8', '#E4F4E7', '#F7FCF8'],
    well: ['#D3EDD9', '#EBF7EE'],
    tab: ['#CFE4D3', '#E9F3EA'],
    line: ['#7FAF92', '#7FAF92'],
    title: ['#1E7A55', '#103F2D'],
    light: '#FBFFFA',
    ticketLine: 'rgba(8,127,85,0.28)',
    right: { img: 'croissant', x: 352, y: 45, w: 124, h: 83 },
    left: { x: -18, y: 23, w: 104, h: 90 },
  },
};

let fontsAsked = false;
function useFreshFonts() {
  useEffect(() => {
    if (fontsAsked || typeof document === 'undefined') return;
    fontsAsked = true;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Manrope:wght@500;600;700;800&display=swap';
    document.head.appendChild(l);
  }, []);
}

/* the same tour laid out along the scroll: what is on screen from each point
   on, and where the finger taps to get there */
type Beat = { from: number; svc: number; cat: number; scroll: number; opening?: 'grow' | 'open' };
const BEATS: Beat[] = [
  { from: 0, svc: 0, cat: 0, scroll: 0 },
  { from: 0.08, svc: 0, cat: 1, scroll: 0 },
  { from: 0.17, svc: 0, cat: 2, scroll: 0 },
  { from: 0.27, svc: 0, cat: 2, scroll: 0, opening: 'grow' },
  { from: 0.35, svc: 1, cat: 0, scroll: 0, opening: 'open' },
  { from: 0.42, svc: 1, cat: 0, scroll: 0 },
  { from: 0.48, svc: 1, cat: 3, scroll: 0 },
  { from: 0.56, svc: 1, cat: 3, scroll: 1 },
  { from: 0.65, svc: 1, cat: 3, scroll: 0 },
  { from: 0.71, svc: 1, cat: 3, scroll: 0, opening: 'grow' },
  { from: 0.79, svc: 2, cat: 0, scroll: 0, opening: 'open' },
  { from: 0.86, svc: 2, cat: 0, scroll: 0 },
  { from: 0.92, svc: 2, cat: 0, scroll: 1 },
];

export function LiveHomes({ playing, still, onFocus, scrub }: LiveProps) {
  useFreshFonts();
  const [svc, setSvc] = useState(still ? 1 : 0);
  const [cat, setCat] = useState(0);
  const [dir, setDir] = useState(1);
  const [catDir, setCatDir] = useState(1);
  const [finger, setFinger] = useState<{ x: number; y: number } | null>(null);
  const [press, setPress] = useState(false);
  const [scroll, setScroll] = useState(0);
  const hold = useRef(0); // auto play waits until this time after a hand tap
  const step = useRef(0);
  const home = HOMES[svc];
  useFocus('p-' + home.id, onFocus);

  /* switching Home is a grand opening: the tab grows to fill the screen in the
     new Home's colours, its dish lands in the middle while the name rises, then
     the screen parts like two doors and the new Home settles in behind them */
  const [opening, setOpening] = useState<{ to: number; phase: 'grow' | 'open'; n: number } | null>(null);
  const opened = useRef(0);
  const openTimers = useRef<number[]>([]);
  useEffect(() => () => openTimers.current.forEach(clearTimeout), []);
  const goSvc = (i: number) => {
    if (i === svc || opening) return;
    const n = ++opened.current;
    setDir(i > svc ? 1 : -1);
    setOpening({ to: i, phase: 'grow', n });
    const at = (ms: number, f: () => void) => openTimers.current.push(window.setTimeout(f, ms));
    at(620, () => {
      setSvc(i);
      setCat(0);
      setScroll(0);
    });
    at(1250, () => setOpening({ to: i, phase: 'open', n }));
    at(2350, () => setOpening(null));
  };
  const goCat = (i: number) => {
    if (i === cat) return;
    setCatDir(i > cat ? 1 : -1);
    setCat(i);
    setScroll(0);
  };

  /* the demo finger */
  const state = useRef({ svc, cat });
  state.current = { svc, cat };
  useEffect(() => {
    if (!playing || still || scrub) return;
    let alive = true;
    const timers: number[] = [];
    const at = (ms: number, f: () => void) => timers.push(window.setTimeout(() => alive && f(), ms));
    const tick = () => {
      if (Date.now() < hold.current) {
        setFinger(null);
        at(800, tick);
        return;
      }
      const a = SCRIPT[step.current % SCRIPT.length];
      step.current++;
      if (a.scroll !== undefined) {
        /* a swipe: down the Home to see what sits under the rail, or back up */
        const up = a.scroll === 1;
        setFinger({ x: 300, y: up ? 760 : 380 });
        at(500, () => setPress(true));
        at(620, () => {
          setFinger({ x: 300, y: up ? 380 : 760 });
          setScroll(a.scroll!);
        });
        at(1100, () => setPress(false));
        at(up ? 2600 : 1700, tick);
        return;
      }
      const { cat: c } = state.current;
      const shift = (a.cat ?? c) >= 4 ? -CHIP : 0;
      const p = a.svc !== undefined ? { x: tabX(a.svc) + 64, y: TABS_Y + 27 } : { x: chipX(a.cat!, shift) + 47, y: BAND_Y + ROW_Y + 58 };
      setFinger(p);
      at(650, () => setPress(true));
      at(780, () => {
        if (a.svc !== undefined) goSvcRef.current(a.svc);
        else goCatRef.current(a.cat!);
      });
      at(900, () => setPress(false));
      at(a.svc !== undefined ? 3900 : 2000, tick);
    };
    at(900, tick);
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      setFinger(null);
      setPress(false);
    };
  }, [playing, still, scrub]);
  useEffect(() => {
    if (!scrub) return;
    let was = -1;
    let tap = '';
    const run = (p: number) => {
      let k = 0;
      while (k + 1 < BEATS.length && p >= BEATS[k + 1].from) k++;
      const b = BEATS[k];
      const next = BEATS[k + 1];
      if (k !== was) {
        const old = BEATS[Math.max(0, was)];
        setDir(b.svc >= old.svc ? 1 : -1);
        setCatDir(b.cat >= old.cat ? 1 : -1);
        setSvc(b.svc);
        setCat(b.cat);
        setScroll(b.scroll);
        if (b.opening) opened.current = 1;
        const to = b.opening === 'grow' ? b.svc + 1 : b.svc;
        setOpening(b.opening ? { to, phase: b.opening, n: to } : null);
        was = k;
      }
      /* the finger comes in just before the tap */
      const gap = next ? next.from - p : 1;
      const shows = !!next && next.opening !== 'open' && !b.opening && gap < 0.05;
      const sig = shows ? k + (gap < 0.012 ? 'p' : '') : '';
      if (sig === tap) return;
      tap = sig;
      setPress(sig.endsWith('p'));
      setFinger(
        !shows
          ? null
          : next.opening
            ? { x: tabX(next.svc + 1) + 64, y: TABS_Y + 27 }
            : next.scroll !== b.scroll
              ? { x: 300, y: (next.scroll === 1) !== (gap < 0.012) ? 700 : 440 }
              : { x: chipX(next.cat, next.cat >= 4 ? -CHIP : 0) + 47, y: BAND_Y + ROW_Y + 58 },
      );
    };
    run(scrub.get());
    return scrub.on('change', run);
  }, [scrub]);
  const goSvcRef = useRef(goSvc);
  goSvcRef.current = goSvc;
  const goCatRef = useRef(goCat);
  goCatRef.current = goCat;

  const byHand = (f: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation();
    hold.current = Date.now() + 6000;
    setFinger(null);
    f();
  };

  return (
    <Stage bg="#E3EEE6">
      {() => (
        <div className="absolute inset-0 select-none overflow-hidden bg-white" style={{ fontFamily: UI, color: INK }}>
          <motion.div
            key={'screen-' + svc}
            className="absolute inset-0 bg-white"
            initial={opened.current ? { scale: 1.16 } : false}
            animate={{ scale: 1 }}
            transition={{ duration: 1.3, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
          {/* status bar */}
          <div className="absolute left-0 right-0 top-0 flex h-[50px] items-center justify-between px-[44px] pt-[6px] text-[16px] font-semibold" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
            <span>13:13</span>
            <span className="flex items-center gap-[6px]">
              <svg width="19" height="12" viewBox="0 0 19 12" aria-hidden>
                {[0, 1, 2, 3].map((k) => (
                  <rect key={k} x={k * 5} y={9 - k * 3} width="3.4" height={3 + k * 3} rx="1" fill={INK} />
                ))}
              </svg>
              <svg width="26" height="13" viewBox="0 0 26 13" aria-hidden>
                <rect x="0.5" y="0.5" width="22" height="12" rx="3.5" fill="none" stroke={INK} opacity="0.4" />
                <rect x="2.5" y="2.5" width="18" height="8" rx="2" fill={INK} />
                <rect x="24" y="4.5" width="1.6" height="4" rx="0.8" fill={INK} opacity="0.4" />
              </svg>
            </span>
          </div>

          {/* search */}
          <div className="absolute left-[18px] right-[18px] top-[56px] flex h-[50px] items-center gap-[12px] rounded-[16px] bg-[#F3F3F1] px-[16px]">
            <Search size={20} strokeWidth={2.2} />
            <div className="relative h-[22px] flex-1 overflow-hidden">
              <AnimatePresence initial={false} custom={dir}>
                <motion.span
                  key={home.search}
                  className="absolute inset-0 truncate text-[16px] font-medium text-[#6F746F]"
                  initial={{ y: 22, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -22, opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  {home.search}
                </motion.span>
              </AnimatePresence>
            </div>
            <Mic size={19} color="#6F746F" />
          </div>

          {/* service tabs: one Home each */}
          <div className="absolute left-0 right-0" style={{ top: TABS_Y, height: 54 }}>
            {HOMES.map((h, i) => (
              <button
                key={h.id}
                type="button"
                onClick={byHand(() => goSvc(i))}
                className="absolute flex h-[54px] w-[128px] items-center gap-[9px] rounded-[18px] pl-[8px] text-start"
                style={{ left: tabX(i) }}
              >
                {i === svc && (
                  <motion.span
                    layoutId="fresh-svc"
                    layoutDependency={svc}
                    className="absolute inset-0 rounded-[18px]"
                    style={{ background: h.stops[0] }}
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                  />
                )}
                <span className="relative grid h-[38px] w-[38px] shrink-0 place-items-center overflow-hidden rounded-full bg-[#F4F1EC]">
                  <img src={I + h.tab[2] + '.webp'} alt="" className="h-[32px] w-[32px] object-contain" draggable={false} />
                </span>
                <span className="relative min-w-0 leading-tight">
                  <span className="block text-[14.5px] font-extrabold">{h.tab[0]}</span>
                  <span className="block truncate text-[11.5px] font-semibold" style={{ color: i === svc ? '#087F55' : MUTED }}>
                    {h.tab[1]}
                  </span>
                </span>
              </button>
            ))}
          </div>

          {/* the Home: a new one opens out of the tab that was tapped, over the old one */}
          <div className="absolute inset-x-0 overflow-hidden" style={{ top: BAND_Y, height: 956 - BAND_Y - 86 }}>
            <AnimatePresence initial={false}>
              <motion.div key={home.id} className="absolute inset-0 bg-white">
                <motion.div
                  className="absolute inset-x-0 top-0"
                  style={{ height: NEXT_Y + 560 }}
                  initial={false}
                  animate={{ y: -scroll * SCROLL }}
                  transition={{ type: 'spring', stiffness: 120, damping: 22 }}
                  onWheel={(e) => {
                    hold.current = Date.now() + 6000;
                    setScroll(e.deltaY > 0 ? 1 : 0);
                  }}
                >
                  <Band home={home} cat={cat} catDir={catDir} onCat={(i) => byHand(() => goCat(i))} />
                  <Rail home={home} cat={cat} />
                  {/* what sits under the rail on this Home, as designed in Figma */}
                  <img src={I + 'next-' + home.id + '.webp'} alt="" draggable={false} className="absolute left-0 w-[440px]" style={{ top: NEXT_Y }} />
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* tab bar */}
          <div className="absolute inset-x-0 bottom-0 h-[86px] bg-white">
            <div className="grid grid-cols-4 pt-[12px] text-center text-[12.5px] font-semibold" style={{ color: MUTED }}>
              {[
                [HomeIcon, 'Home'],
                [Search, 'Search'],
                [Receipt, 'Orders'],
                [User, 'Account'],
              ].map(([Icon, label], k) => {
                const C = Icon as typeof HomeIcon;
                return (
                  <span key={label as string} className="flex flex-col items-center gap-[3px]" style={{ color: k === 0 ? GREEN : undefined }}>
                    <C size={24} strokeWidth={2} />
                    {label as string}
                  </span>
                );
              })}
            </div>
            <span className="absolute bottom-[8px] left-1/2 h-[5px] w-[140px] -translate-x-1/2 rounded-full bg-[#111]" />
          </div>

          </motion.div>
          <AnimatePresence>{opening && <Opening key={opening.n} home={HOMES[opening.to]} from={tabX(opening.to)} phase={opening.phase} />}</AnimatePresence>
          <Finger at={finger} press={press} />
        </div>
      )}
    </Stage>
  );
}

/* the grand opening between Homes: one bold colour per Home and a diamond.
   A diamond grows out of the tapped tab and floods the screen, the dish spins
   onto its plate while the name rises out of a mask, then the screen breaks
   into four triangles that fly apart and open a diamond onto the new Home. */
const OPEN: Record<HomeId, { bg: string; ink: string; plate: string }> = {
  food: { bg: '#E2402A', ink: '#FFF4EC', plate: '#FFB08F' },
  grocery: { bg: '#F2921D', ink: '#FFF8EC', plate: '#FFD27A' },
  dine: { bg: '#17573A', ink: '#F1FBF4', plate: '#4E9B71' },
};
const diamond = (cx: number, cy: number, r: number) => `polygon(${cx}px ${cy - r}px, ${cx + r}px ${cy}px, ${cx}px ${cy + r}px, ${cx - r}px ${cy}px)`;
const SHARDS = [
  { clip: 'polygon(-4px -4px, 444px -4px, 220px 479px)', to: { y: -560 } },
  { clip: 'polygon(444px -4px, 444px 960px, 219px 478px)', to: { x: 300 } },
  { clip: 'polygon(-4px 960px, 444px 960px, 220px 477px)', to: { y: 560 } },
  { clip: 'polygon(-4px -4px, -4px 960px, 221px 478px)', to: { x: -300 } },
];

function OpeningFace({ home, still }: { home: Home; still?: boolean }) {
  const o = OPEN[home.id];
  return (
    <div className="absolute left-0 top-0 h-[956px] w-[440px] overflow-hidden" style={{ background: o.bg }}>
      <motion.span
        className="absolute rounded-full"
        style={{ left: 220 - 125, top: 330 - 125, width: 250, height: 250, background: o.plate }}
        initial={still ? false : { scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.12 }}
      />
      {/* the Home's own picks fly in from the edges and gather on the plate */}
      {!still &&
        home.cats.map((c, k) => {
          const ang = (k / home.cats.length) * Math.PI * 2 - Math.PI / 2 + 0.4;
          return (
            <motion.img
              key={c.label}
              src={I + c.img + '.webp'}
              alt=""
              draggable={false}
              className="absolute h-[96px] w-[96px] object-contain"
              style={{ left: 220 - 48, top: 330 - 48 }}
              initial={{ x: Math.cos(ang) * 300, y: Math.sin(ang) * 380, scale: 1.1, rotate: k % 2 ? 40 : -40, opacity: 1 }}
              animate={{ x: 0, y: 0, scale: 0.35, rotate: 0, opacity: [1, 1, 0] }}
              transition={{ duration: 0.42, ease: [0.5, 0, 0.75, 0.2], delay: 0.12 + k * 0.05, opacity: { duration: 0.42, times: [0, 0.8, 1], delay: 0.12 + k * 0.05 } }}
            />
          );
        })}
      <motion.p
        className="absolute inset-x-0 top-[506px] text-center text-[14px] font-extrabold"
        style={{ color: o.ink, opacity: 0.8, letterSpacing: '0.2em' }}
        initial={still ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 0.8, y: 0 }}
        transition={{ delay: 0.45, duration: 0.35 }}
      >
        {home.kicker}
      </motion.p>
      <p className="absolute inset-x-0 top-[530px] h-[104px] overflow-hidden text-center text-[92px] leading-[104px]" style={{ fontFamily: DISPLAY, fontWeight: 800, letterSpacing: '-0.04em', color: o.ink }}>
        {[...home.tab[0]].map((ch, n) => (
          <motion.span
            key={n}
            className="inline-block whitespace-pre"
            initial={still ? false : { y: 110 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: 0.32 + n * 0.04 }}
          >
            {ch}
          </motion.span>
        ))}
      </p>
      <motion.p
        className="absolute inset-x-0 top-[640px] text-center text-[18px] font-bold"
        style={{ color: o.ink }}
        initial={still ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.35 }}
      >
        {home.tab[1]}
      </motion.p>
    </div>
  );
}

function Opening({ home, from, phase }: { home: Home; from: number; phase: 'grow' | 'open' }) {
  const open = phase === 'open';
  const cx = from + 64;
  const cy = TABS_Y + 27;
  return (
    <motion.div className="pointer-events-none absolute inset-0 z-[40]" exit={{ opacity: 0, transition: { duration: 0.15 } }}>
      {!open ? (
        <motion.div
          className="absolute inset-0"
          initial={{ clipPath: diamond(cx, cy, 0) }}
          animate={{ clipPath: diamond(cx, cy, 1500) }}
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
        >
          <OpeningFace home={home} />
        </motion.div>
      ) : (
        SHARDS.map((sh, k) => (
          <motion.div
            key={k}
            className="absolute inset-0"
            style={{ clipPath: sh.clip, transformOrigin: '220px 478px' }}
            initial={{ x: 0, y: 0 }}
            animate={sh.to}
            transition={{ duration: 0.95, ease: [0.7, 0, 0.2, 1] }}
          >
            {/* the face is already played out, so it is drawn still */}
            <OpeningFace home={home} still />
          </motion.div>
        ))
      )}
      {/* the dish spins in from the tab, onto the plate, then drops toward you */}
      <motion.img
        src={I + home.tab[2] + '.webp'}
        alt=""
        draggable={false}
        className="absolute left-[120px] top-[230px] h-[200px] w-[200px] object-contain"
        style={{ filter: open ? undefined : SHADOW }}
        initial={{ x: 0, y: 0, scale: 0, rotate: -25 }}
        animate={open ? { x: 0, y: 40, scale: 2.8, rotate: 30, opacity: 0 } : { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }}
        transition={open ? { duration: 0.7, ease: [0.55, 0, 0.75, 0.3] } : { type: 'spring', stiffness: 380, damping: 16, delay: 0.42 + home.cats.length * 0.05 }}
      />
    </motion.div>
  );
}

/* the themed band with its category tabs, built from the Figma frames */
const TAB_H = BAND_H - ROW_Y; // 169
const tabPath = (x: number) =>
  `M0,${TAB_H} L${x},${TAB_H} C${x + 9},${TAB_H} ${x + 13.5},${TAB_H - 4.5} ${x + 13.5},${TAB_H - 13.5} L${x + 13.5},24.8 C${x + 13.5},8.3 ${x + 21.8},0 ${x + 38.4},0 L${x + 83.5},0 C${x + 100},0 ${x + 108.3},8.3 ${x + 108.3},24.8 L${x + 108.3},${TAB_H - 13.5} C${x + 108.3},${TAB_H - 4.5} ${x + 112.8},${TAB_H} ${x + 121.8},${TAB_H} L440,${TAB_H}`;
const tabFill = (x: number) =>
  `M${x},${TAB_H} C${x + 9},${TAB_H} ${x + 13.5},${TAB_H - 4.5} ${x + 13.5},${TAB_H - 13.5} L${x + 13.5},24.8 C${x + 13.5},8.3 ${x + 21.8},0 ${x + 38.4},0 L${x + 83.5},0 C${x + 100},0 ${x + 108.3},8.3 ${x + 108.3},24.8 L${x + 108.3},${TAB_H - 13.5} C${x + 108.3},${TAB_H - 4.5} ${x + 112.8},${TAB_H} ${x + 121.8},${TAB_H} Z`;
const SHADOW = 'drop-shadow(0 9px 9px rgba(60,30,10,0.16))';

function Band({ home, cat, catDir, onCat }: { home: Home; cat: number; catDir: number; onCat: (i: number) => (e: React.MouseEvent) => void }) {
  const t = THEME[home.id];
  const c = home.cats[cat];
  const shift = cat >= 4 ? -CHIP : 0;
  /* the tab slides; its outline and the line it sits on follow as one path */
  const tx = useMotionValue(chipX(cat, shift) - 13.5);
  useEffect(() => {
    const ctl = animate(tx, chipX(cat, shift) - 13.5, { type: 'spring', stiffness: 230, damping: 26 });
    return () => ctl.stop();
  }, [cat, shift, tx]);
  const line = useTransform(tx, tabPath);
  const fill = useTransform(tx, tabFill);
  const seamX = useTransform(tx, (x) => x + 13.5);
  return (
    <div className="absolute inset-x-0 top-0 overflow-hidden" style={{ height: BAND_H }}>
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ background: `linear-gradient(180deg, ${c.tint} 0%, ${t.band[1]} 45%, ${t.band[2]} 100%)` }}
        transition={{ duration: 0.6 }}
      />
      <Effects id={home.id} />

      {/* scalloped top edge */}
      <svg className="absolute left-0 top-0" width="440" height="9" aria-hidden>
        {Array.from({ length: 29 }, (_, k) => (
          <circle key={k} cx={3 + k * 15.8} cy={0} r={8} fill="#fff" />
        ))}
      </svg>

      {home.id === 'grocery' && <DealBadge />}
      <motion.img
        src={I + t.right.img + '.webp'}
        alt=""
        draggable={false}
        className="absolute object-contain"
        style={{ left: t.right.x, top: t.right.y, width: t.right.w, height: t.right.h, filter: SHADOW }}
        animate={{ y: [0, -4, 0], rotate: [0, 2, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* the category's photo, swapped in on the left */}
      <AnimatePresence initial={false} custom={catDir}>
        <motion.img
          key={c.img}
          src={I + c.img + '.webp'}
          alt=""
          draggable={false}
          className="absolute object-contain"
          style={{ left: t.left.x, top: t.left.y, width: t.left.w, height: t.left.h, filter: SHADOW }}
          custom={catDir}
          variants={{ in: (d: number) => ({ x: -70 * d, rotate: -24, opacity: 0, scale: 0.8 }), on: { x: 0, rotate: -6, opacity: 1, scale: 1 }, out: { x: -60, rotate: 10, opacity: 0, scale: 0.85 } }}
          initial="in"
          animate="on"
          exit="out"
          transition={{ type: 'spring', stiffness: 170, damping: 20 }}
        />
      </AnimatePresence>

      <p className="absolute inset-x-0 top-[41px] text-center text-[13.5px] font-extrabold" style={{ color: home.kickerColor, letterSpacing: '0.14em' }}>
        {home.kicker}
      </p>
      <div className="absolute inset-x-[64px] top-[66px] h-[48px] overflow-hidden" style={{ filter: 'drop-shadow(0 1px 0 rgba(255,255,255,0.9))' }}>
        <AnimatePresence initial={false}>
          <motion.p
            key={c.title}
            aria-label={c.title}
            className="absolute inset-0 whitespace-pre text-center text-[34px] leading-[46px]"
            style={{ fontFamily: DISPLAY, fontWeight: 800, letterSpacing: '-0.02em' }}
            exit={{ opacity: 0, y: -14, transition: { duration: 0.18 } }}
          >
            {[...c.title].map((ch, n) => (
              <motion.span
                key={n}
                className="inline-block"
                style={{ backgroundImage: `linear-gradient(180deg, ${t.title[0]}, ${t.title[1]})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}
                initial={{ y: 38, rotate: 8 * catDir, opacity: 0 }}
                animate={{ y: 0, rotate: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24, delay: 0.12 + n * 0.022 }}
              >
                {ch}
              </motion.span>
            ))}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* the category row: the folder tab, its outline and the line it sits on */}
      <div className="absolute inset-x-0" style={{ top: ROW_Y, height: TAB_H }}>
        <svg className="absolute inset-0 overflow-visible" width="440" height={TAB_H} aria-hidden>
          <defs>
            <linearGradient id={`tf-${home.id}`} x1="0" y1="0" x2="0" y2={TAB_H} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={t.tab[0]} />
              <stop offset="0.55" stopColor={t.tab[1]} />
              <stop offset="1" stopColor="#fff" />
            </linearGradient>
            <linearGradient id={`tl-${home.id}`} x1="0" y1="0" x2="0" y2={TAB_H} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={t.line[0]} />
              <stop offset="1" stopColor={t.line[1]} />
            </linearGradient>
            <linearGradient id={`tg-${home.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <motion.path d={fill} fill={`url(#tf-${home.id})`} />
          <motion.path d={line} fill="none" stroke={`url(#tl-${home.id})`} strokeWidth={1.5} />
          <motion.rect x={seamX} y={TAB_H - 1.5} width={95} height={3} fill="#fff" />
        </svg>

        <motion.div className="absolute inset-0" initial={false} animate={{ x: shift }} transition={{ type: 'spring', stiffness: 220, damping: 28 }}>
          {home.cats.map((k, i) => {
            const on = i === cat;
            return (
              <button key={k.label} type="button" onClick={onCat(i)} className="absolute top-0 h-full w-[95px]" style={{ left: chipX(i, 0) }}>
                {/* the photo well, left behind when the photo comes forward */}
                <motion.span
                  className="absolute left-[7px] top-[16px] h-[81px] w-[81px] rounded-full"
                  style={{ background: `linear-gradient(180deg, ${t.well[0]}, ${t.well[1]})` }}
                  initial={false}
                  animate={{ opacity: on ? 0 : 1, scale: on ? 0.6 : 1 }}
                  transition={{ duration: 0.3 }}
                />
                <motion.img
                  src={I + k.img + '.webp'}
                  alt=""
                  draggable={false}
                  className="absolute left-[6px] top-[17px] h-[83px] w-[83px] object-contain"
                  style={{ filter: SHADOW }}
                  initial={false}
                  animate={on ? { scale: 1, y: [0, -14, 0], rotate: [0, -6, 0] } : { scale: 0.74, y: 0, rotate: 0 }}
                  transition={on ? { duration: 0.55, ease: EASE, scale: { type: 'spring', stiffness: 300, damping: 16 } } : { duration: 0.3 }}
                />
                <motion.span className="absolute inset-0" initial={false} animate={on ? { rotate: [0, -10, 6, 0] } : { rotate: 0 }} transition={{ duration: 0.6, delay: 0.1 }} style={{ transformOrigin: '47px 79px' }}>
                  <Ticket t1={k.t1} t2={k.t2} hot={k.hot} colors={home.ticket} line={t.ticketLine} />
                </motion.span>
                <span className="absolute inset-x-0 top-[122px] text-center text-[14px] leading-[21px]" style={{ fontWeight: on ? 800 : 600, color: INK }}>
                  {k.label}
                </span>
              </button>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}

/* the effect layer of each Home: crisp shapes, no fog */
function Effects({ id }: { id: HomeId }) {
  if (id === 'grocery')
    return (
      <div className="pointer-events-none absolute inset-0">
        {/* sprinkles */}
        {[
          [96, 22, '#FF8A3D', 20], [140, 118, '#FFB800', -30], [318, 112, '#E35D3B', 45], [286, 14, '#FFB800', 10], [60, 132, '#E35D3B', 70], [392, 10, '#FF8A3D', -50],
        ].map(([x, y, c, r], k) => (
          <motion.span
            key={k}
            className="absolute h-[5px] w-[14px] rounded-full"
            style={{ left: x as number, top: y as number, background: c as string, rotate: r as number }}
            animate={{ y: [0, -5, 0], rotate: [r as number, (r as number) + 25, r as number] }}
            transition={{ duration: 3 + (k % 3), repeat: Infinity, ease: 'easeInOut', delay: k * 0.3 }}
          />
        ))}
      </div>
    );
  if (id === 'food')
    return (
      <div className="pointer-events-none absolute inset-0">
        {[
          [34, -9, 31, 55],
          [65, -17, 19, 44],
          [384, -17, 29, 55],
          [358, -7, 19, 40],
        ].map(([x, y, w, h], k) => (
          <motion.span
            key={k}
            className="absolute rounded-full"
            style={{ left: x, top: y, width: w, height: h, background: 'linear-gradient(0deg, rgba(255,255,255,0.9), rgba(255,255,255,0))' }}
            animate={{ y: [14, -10], opacity: [0, 1, 0], scaleX: [0.8, 1.15] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut', delay: k * 0.6 }}
          />
        ))}
      </div>
    );
  return (
    <div className="pointer-events-none absolute inset-0">
      {[
        [300, 0.6, 0],
        [350, 0.45, 1.2],
        [240, 0.35, 2.1],
      ].map(([x, a, dl], k) => (
        <motion.span
          key={k}
          className="absolute"
          style={{ left: x, top: -60, width: 70, height: 300, transformOrigin: '50% 0%', background: `linear-gradient(180deg, rgba(255,255,255,${a}), rgba(255,255,255,0))` }}
          animate={{ rotate: [28, 34, 28] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: dl }}
        />
      ))}
    </div>
  );
}
function DealBadge() {
  const pts = Array.from({ length: 24 }, (_, k) => {
    const r = k % 2 ? 0.84 * 55 : 55;
    const a = (k / 24) * Math.PI * 2 - Math.PI / 2;
    return `${63.5 + r * Math.cos(a)},${63.5 + r * Math.sin(a)}`;
  }).join(' ');
  return (
    <motion.svg className="absolute" style={{ left: 292, top: -2 }} width="127" height="127" viewBox="0 0 127 127" aria-hidden animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}>
      <polygon points={pts} fill="#FAE9CC" stroke="#FAE9CC" strokeWidth="10" strokeLinejoin="round" />
      <text x="63.5" y="84" textAnchor="middle" fontSize="51" fontWeight="800" fill="#F1D7AA" style={{ fontFamily: UI }}>
        %
      </text>
    </motion.svg>
  );
}

function Ticket({ t1, t2, hot, colors, line }: { t1: string; t2: string; hot?: boolean; colors: [string, string]; line: string }) {
  const bg = hot ? '#C2335A' : colors[0];
  const fg = hot ? '#fff' : colors[1];
  return (
    <span className="absolute left-1/2 top-[79px] h-[36px] w-[52px] -translate-x-1/2">
      <svg className="absolute inset-0" width="52" height="36" viewBox="0 0 52 36" aria-hidden>
        <path d="M6,0 H46 A6,6 0 0 0 52,6 V14 A4,4 0 0 0 52,22 V30 A6,6 0 0 0 46,36 H6 A6,6 0 0 0 0,30 V22 A4,4 0 0 0 0,14 V6 A6,6 0 0 0 6,0 Z" fill={bg} stroke={hot ? bg : line} strokeWidth="1" />
      </svg>
      <span className="relative block pt-[4px] text-center text-[9.5px] font-bold leading-[12px]" style={{ color: fg, opacity: 0.85 }}>
        {t1}
      </span>
      <span className="relative block text-center text-[14px] font-extrabold leading-[16px]" style={{ color: fg }}>
        {t2}
      </span>
    </span>
  );
}

/* the rail: the chosen category's items come to the front */
function Rail({ home, cat }: { home: Home; cat: number }) {
  const order = [...home.items.map((it, k) => ({ it, k }))].sort((a, b) => Number(b.it.cats.includes(cat)) - Number(a.it.cats.includes(cat)) || a.k - b.k);
  return (
    <div className="absolute inset-x-0" style={{ top: RAIL_Y - BAND_Y, height: 320 }}>
      <AnimatePresence>
      <motion.div key={cat} className="absolute inset-0" exit={{ opacity: 0, transition: { duration: 0.12 } }}>
      {order.map(({ it, k }, pos) => {
        const hit = it.cats.includes(cat);
        return (
          <motion.div
            key={k}
            className="absolute top-0 w-[126px]"
            initial={{ opacity: 0, y: 70, rotate: 7, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 210, damping: 21, delay: 0.08 + pos * 0.07 }}
            style={{ left: 18 + pos * 138, transformOrigin: '50% 100%' }}
          >
            <div className="relative h-[135px] overflow-hidden rounded-[18px] bg-[#F3F4F1]">
              <motion.img
                key={hit ? `${k}-${cat}` : k}
                src={I + it.img + '.webp'}
                alt=""
                draggable={false}
                className="absolute left-[14px] top-[18px] h-[90px] w-[98px] object-contain"
                initial={hit ? { scale: 0.8, rotate: -6 } : false}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 14 }}
              />
              {it.tag && (
                <span className="absolute left-0 top-0 rounded-br-[10px] px-[9px] py-[4px] text-[11px] font-extrabold" style={{ background: home.book ? '#E2F1E6' : '#FCE3C9', color: home.book ? '#1E6B45' : '#9A4A1E' }}>
                  {it.tag}
                </span>
              )}
              <span className="absolute right-[6px] top-[6px] grid h-[32px] w-[32px] place-items-center rounded-full bg-white/90">
                <Heart size={16} strokeWidth={2.2} />
              </span>
              <span className="absolute bottom-[10px] left-[7px] rounded-[7px] bg-white px-[7px] py-[3px] text-[12px] font-extrabold">{it.size}</span>
              {home.book ? (
                <span className="absolute bottom-[8px] right-[7px] rounded-[11px] px-[12px] py-[8px] text-[13px] font-extrabold text-white" style={{ background: GREEN }}>
                  Book
                </span>
              ) : (
                <span className="absolute bottom-[8px] right-[7px] grid h-[36px] w-[36px] place-items-center rounded-[11px] text-white" style={{ background: GREEN }}>
                  <Plus size={18} strokeWidth={2.6} />
                </span>
              )}
            </div>
            <p className="mt-[13px] flex items-baseline gap-[6px]">
              <span className="text-[18px] font-extrabold">{it.price}</span>
              {it.was && <span className="text-[13px] font-bold text-[#9AA39D] line-through decoration-1">{it.was}</span>}
            </p>
            <div className="h-[26px] pt-[3px]">
              {it.save && (
                <span className="inline-block rounded-[7px] px-[7px] py-[2px] text-[12px] font-extrabold" style={home.book ? { background: '#E2F1E6', color: '#1E6B45' } : { background: 'rgba(194,51,90,0.1)', color: '#C2335A' }}>
                  {it.save}
                </span>
              )}
            </div>
            <p className="mt-[2px] line-clamp-2 h-[40px] text-[15px] font-bold leading-[20px]">{it.name}</p>
            <p className="mt-[4px] flex items-center gap-[4px] whitespace-nowrap text-[12.5px] font-bold">
              <Clock size={14} strokeWidth={2.2} />
              {it.time}
              <span className="ms-[6px] inline-flex items-center gap-[3px]" style={{ color: home.metaIcon === 'bag' ? '#C2335A' : INK, fontWeight: home.metaIcon === 'bag' ? 800 : 700 }}>
                {home.metaIcon === 'bag' ? <ShoppingBag size={13} strokeWidth={2.2} /> : <MapPin size={13} strokeWidth={2.2} />}
                {it.meta}
              </span>
            </p>
            <p className="mt-[3px] truncate text-[12.5px] font-semibold" style={{ color: MUTED }}>
              {it.attr}
            </p>
            <p className="mt-[3px] whitespace-nowrap text-[13.5px] font-extrabold text-[#087F55]">{home.link}</p>
          </motion.div>
        );
      })}
      </motion.div>
      </AnimatePresence>
    </div>
  );
}
