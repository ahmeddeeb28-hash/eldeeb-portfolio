import { AnimatePresence, motion } from 'motion/react';
import { memo, useMemo, useReducer, useRef } from 'react';
import { Check, ChevronLeft, ChevronsRight, Headset, Map as MapIcon, Navigation, RotateCcw, Store, X } from 'lucide-react';
import { approach, clamp, Finger, LiveProps, SH, Stage, useFocus, useFrames, usePageScrolling, useScrub } from './LiveKit';

/* ── Sary driver app: the trip, live ─────────────────
   Built from the Go to customer, Cart and Skip screens. It opens on
   the stop with the route dotted to the store, peeks at the cart,
   then slides to start the trip. The map tilts into driving mode and
   follows the van along the arrive-by track. On the way the driver
   checks the payment, taps back, weighs the skip reasons and keeps going. In the arrival
   zone one slide starts the drop off, each product is checked with
   the owner, then one slide confirms it. Every control works by hand. */

const NAVY = '#1F2E8F';
const NAVY2 = '#2B3BA6';
const LAV = '#EEF0FB';
const YELLOW = '#F5B800';
const GREEN = '#2DA562';
const PURPLE = '#7B61FF';
const INK = '#141A33';
const TILE = '#F3F4F8';
const FONT = 'Poppins, Inter, system-ui, sans-serif';
const C = '/images/case-studies/hooks/courier/';

/* the leg, on the coded map (1 unit ≈ 2.25 m) */
type Pt = [number, number];
const PTS: Pt[] = [[400, 1200], [400, 1040], [720, 1040], [720, 720]];
const STORE: Pt = [778, 720];
const M_PER = 2.25;
const MINS = 8;
const SEGS = (() => {
  let acc = 0;
  return PTS.slice(1).map((b, i) => {
    const a = PTS[i];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    const s = { a, dx, dy, len, from: acc, head: (Math.atan2(dx, -dy) * 180) / Math.PI };
    acc += len;
    return s;
  });
})();
const TOTAL = SEGS.reduce((a, s) => a + s.len, 0);
const ROUTE_D = 'M' + PTS.map((p) => p.join(' ')).join(' L');
function at(dist: number) {
  const d = clamp(dist, 0, TOTAL);
  let i = SEGS.findIndex((s) => d <= s.from + s.len);
  if (i < 0) i = SEGS.length - 1;
  const s = SEGS[i];
  const f = s.len ? (d - s.from) / s.len : 0;
  return { x: s.a[0] + s.dx * f, y: s.a[1] + s.dy * f, i, into: d - s.from, head: s.head };
}
const angleTo = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;

const PRODUCTS = [
  { name: 'Noor sunflower oil', sub: 'Carton · 6 × 320 ml', img: C + 'pr-oil.webp' },
  { name: 'Galaxy hazelnut', sub: 'Carton · 6 packs', img: C + 'pr-galaxy.webp' },
  { name: 'Oreo family pack', sub: 'Carton · 6 packs', img: C + 'pr-oreo.webp' },
];
const REASONS = [
  { t: 'Store is closed', s: 'Try again at the end of the route', note: 'Hayat moves to the end of your route. Next: Bin Saleh, 4 min away.' },
  { t: 'Road is blocked', s: 'We’ll re plan the route', note: 'We’ll find another way in. Your next stops stay the same.' },
  { t: 'Store asked to come later', s: 'Pick a new time with the owner', note: 'Pick a time with Saeed, then Hayat moves to that slot.' },
];

/* ── layout (phone units, 440 x 956) ── */
const PAD = 18;
const FOOT_Y = SH - 14 - PAD - 28; // centre of the card footers
const TAB_Y = 146;
const TAB_X = [92, 220, 348];
const THUMB_X0 = 16 + PAD + 56 + 10 + 4 + 24;
const TRACK_W = 440 - 32 - PAD * 2 - 66;
const SLIDE = TRACK_W - 56;
const SKIP_H = 486;
const SKIP_TOP = SH - 12 - SKIP_H;
const OPT_Y = (i: number) => SKIP_TOP + 22 + 34 + 44 + 16 + i * 74 + 32;
const CHECK_TOP = SH - 14 - 378;
const BACK = { x: 16 + 12 + 22, y: 50 + 12 + 28 };
const ROW_Y = (i: number) => CHECK_TOP + PAD + 64 + 12 + 22 + 8 + i * 56 + 28;

/* ── the map, drawn once ── */
const G0 = -400;
const G1 = 2000;
const LINES = Array.from({ length: (G1 - G0) / 160 + 1 }, (_, k) => G0 + k * 160);
const MAJOR_X = [720, 1360];
const MAJOR_Y = [1040, 240];
const NAMES_X: Record<number, string> = { 80: 'St 77', 240: 'Al Nady St', 400: 'Sekat Hadid St', 720: 'St 250', 1040: 'St 257', 1360: 'Al Gwolf St' };
const NAMES_Y: Record<number, string> = { 1040: 'Abd Al Monem Riyad St', 560: 'St 274', 240: 'St 275', 1360: 'St 22', 720: 'St 256', 880: 'St 24' };
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const MapArt = memo(function MapArt({ east }: { east: boolean }) {
  const blocks = useMemo(() => {
    const r = rng(11);
    const out: { x: number; y: number; w: number; h: number }[] = [];
    for (const x of LINES.slice(0, -1))
      for (const y of LINES.slice(0, -1)) {
        if (x === 880 && (y === 240 || y === 400)) continue; // the training centre grounds
        const n = 2 + Math.floor(r() * 3);
        for (let k = 0; k < n; k++) {
          const w = 34 + r() * 50;
          const h = 30 + r() * 50;
          out.push({ x: x + 20 + r() * (120 - w), y: y + 20 + r() * (120 - h), w, h });
        }
      }
    return out;
  }, []);
  return (
    <svg className="absolute" style={{ left: G0, top: G0 }} width={G1 - G0} height={G1 - G0} viewBox={`${G0} ${G0} ${G1 - G0} ${G1 - G0}`}>
      <rect x={G0} y={G0} width={G1 - G0} height={G1 - G0} fill="#EDEEF1" />
      {blocks.map((b, i) => (
        <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={4} fill="#E2E3E8" />
      ))}
      <rect x={892} y={252} width={136} height={296} rx={14} fill="#E0E1E6" />
      <path d="M-400 -40 C 40 60, 320 -120, 760 -400 L -400 -400 Z" fill="#D6E4F2" />
      {LINES.map((x) => (
        <line key={'x' + x} x1={x} y1={G0} x2={x} y2={G1} stroke="#fff" strokeWidth={MAJOR_X.includes(x) ? 30 : 18} />
      ))}
      {LINES.map((y) => (
        <line key={'y' + y} x1={G0} y1={y} x2={G1} y2={y} stroke="#fff" strokeWidth={MAJOR_Y.includes(y) ? 30 : 18} />
      ))}
      <g fontFamily={FONT} fontSize={14} fill="#8D919C" stroke="#EDEEF1" strokeWidth={4} paintOrder="stroke" textAnchor="middle">
        {Object.entries(NAMES_X).map(([x, n]) =>
          [320, 880, 1280].map((y) => (
            <text key={n + y} transform={`translate(${+x - 22} ${y}) rotate(${east ? 90 : -90})`}>
              {n}
            </text>
          )),
        )}
        {Object.entries(NAMES_Y).map(([y, n]) =>
          [480, 1120].map((x) => (
            <text key={n + x} x={x} y={+y - 22}>
              {n}
            </text>
          )),
        )}
        <text x={960} y={392} fontSize={15}>
          The Olympic Center
        </text>
        <text x={960} y={412} fontSize={15}>
          for Training
        </text>
        <text x={1180} y={800} fontSize={15}>
          The Vegan Kitchen
        </text>
      </g>
    </svg>
  );
});

type Phase = 'ready' | 'drive' | 'arrived' | 'check' | 'done' | 'skipped' | 'reset';
type Tab = 'delivery' | 'cart' | 'payment';
const P = 900;
const HOME_CAM = { cx: 612, cy: 960, th: 0, zoom: 0.62, tilt: 0, ay: 405 };

export function LiveRoute({ playing, still, onFocus, scrub }: LiveProps) {
  const [, render] = useReducer((x: number) => x + 1, 0);
  const first = () => ({
    phase: 'ready' as Phase,
    t: 0,
    tab: 'delivery' as Tab,
    dist: 0,
    speed: 0,
    head: SEGS[0].head,
    cam: { ...HOME_CAM },
    slider: 0,
    grab: false,
    skip: false,
    pick: 0,
    st: 0,
    checks: [false, false, false],
    pan: { x: 0, y: 0 },
    panning: false,
    panIdle: 9,
    auto: !still,
    idle: 0,
    fade: 0,
    swapped: false,
    cartPeek: false,
    skipPeek: false,
    finger: null as { x: number; y: number } | null,
    press: false,
  });
  const s = useRef(first()).current;

  const user = () => {
    s.auto = false;
    s.idle = 0;
    s.finger = null;
  };
  const restart = () => Object.assign(s, { phase: 'reset', t: 0, swapped: false });
  const go = (x: number, y: number) => (s.finger = { x, y });

  const tick = (dt: number) => {
    s.t += dt;
    s.idle += dt;
    s.press = false;
    if (!s.auto && s.idle > 9 && !s.grab && !s.panning) {
      s.auto = true;
      if (s.phase === 'ready' || s.phase === 'skipped') restart();
    }
    const A = s.auto;

    if (s.phase === 'ready') {
      if (A) {
        const t = s.t;
        if (t > 1.0 && t < 1.5) go(TAB_X[1], TAB_Y);
        if (t > 1.5 && t < 1.65) {
          s.press = true;
          s.tab = 'cart';
        }
        if (t > 3.7 && t < 4.2) go(TAB_X[0], TAB_Y);
        if (t > 4.2 && t < 4.35) {
          s.press = true;
          s.tab = 'delivery';
        }
        if (t > 4.9 && t < 5.4) go(THUMB_X0, FOOT_Y);
        if (t > 5.4) {
          s.press = true;
          s.slider = Math.min(1, s.slider + dt / 0.8);
          go(THUMB_X0 + s.slider * SLIDE, FOOT_Y);
        }
      }
      if (s.slider >= 1 && !s.grab) Object.assign(s, { phase: 'drive', t: 0, slider: 0, finger: null, tab: 'delivery', st: 0 });
    } else if (s.phase === 'drive') {
      const p = at(s.dist);
      const dNext = p.i < SEGS.length - 1 ? SEGS[p.i].len - p.into : Infinity;
      const dPrev = p.i > 0 ? p.into : Infinity;
      const d = Math.min(dNext, dPrev, (TOTAL - s.dist) * 1.5);
      const vt = s.skip ? 0 : 45 + 105 * clamp(d / 110);
      s.speed = approach(s.speed, vt, s.skip ? 5 : 2.4, dt);
      s.dist += s.speed * dt;

      /* the demo opens Skip once, weighs the reasons, keeps going */
      if (A && !s.skipPeek && s.dist > TOTAL * 0.28) {
        s.st += dt;
        if (!s.skip && s.st < 0.5) go(BACK.x, BACK.y);
        if (!s.skip && s.st >= 0.5) {
          s.press = true;
          s.skip = true;
          s.pick = 0;
          s.st = 0.6;
        }
        if (s.skip) {
          const k = s.st - 0.6;
          if (k > 0.8 && k < 1.2) go(220, OPT_Y(1));
          if (k > 1.2 && k < 1.35) {
            s.press = true;
            s.pick = 1;
          }
          if (k > 2.4 && k < 2.8) go(220, OPT_Y(2));
          if (k > 2.8 && k < 2.95) {
            s.press = true;
            s.pick = 2;
          }
          if (k > 4.0 && k < 4.4) go(124, FOOT_Y + 2);
          if (k >= 4.4) Object.assign(s, { press: true, skip: false, skipPeek: true, finger: null, st: 0 });
        }
      }
      /* and checks the payment on the way */
      if (A && s.skipPeek && !s.cartPeek && s.dist > TOTAL * 0.62) {
        s.st += dt;
        if (s.st < 0.4) go(TAB_X[2], TAB_Y);
        else if (s.st < 0.55) {
          s.press = true;
          s.tab = 'payment';
        } else if (s.st > 2.4 && s.st < 2.8) go(TAB_X[0], TAB_Y);
        else if (s.st >= 2.8) Object.assign(s, { press: true, tab: 'delivery', cartPeek: true, finger: null });
      }
      if (s.dist >= TOTAL) Object.assign(s, { dist: TOTAL, phase: 'arrived', t: 0, speed: 0, finger: null, tab: 'delivery', skip: false });
    } else if (s.phase === 'arrived') {
      if (A && !s.grab && s.t > 1.6) {
        if (s.t < 2.1) go(THUMB_X0, FOOT_Y);
        else {
          s.press = true;
          s.slider = Math.min(1, s.slider + dt / 0.8);
          go(THUMB_X0 + s.slider * SLIDE, FOOT_Y);
        }
      }
      if (s.slider >= 1 && !s.grab) Object.assign(s, { phase: 'check', t: 0, slider: 0, finger: null });
    } else if (s.phase === 'check') {
      if (A && !s.grab) {
        const k = Math.floor((s.t - 0.9) / 0.65);
        if (k >= 0 && k < 3) {
          go(392, ROW_Y(k));
          if ((s.t - 0.9) % 0.65 > 0.35) {
            s.press = true;
            s.checks[k] = true;
          }
        } else if (k >= 3) {
          const t2 = s.t - 0.9 - 3 * 0.65;
          if (t2 < 0.5) go(THUMB_X0, FOOT_Y);
          else {
            s.press = true;
            s.slider = Math.min(1, s.slider + dt / 0.8);
            go(THUMB_X0 + s.slider * SLIDE, FOOT_Y);
          }
        }
      }
      if (s.slider >= 1 && !s.grab) Object.assign(s, { phase: 'done', t: 0, slider: 0, finger: null });
    } else if (s.phase === 'done' || s.phase === 'skipped') {
      if (s.t > (s.phase === 'done' ? 3 : 3.4)) restart();
    } else if (s.phase === 'reset') {
      s.fade = s.t < 0.4 ? s.t / 0.4 : Math.max(0, 1 - (s.t - 0.4) / 0.4);
      if (s.t >= 0.4 && !s.swapped) {
        s.swapped = true;
        Object.assign(s, { tab: 'delivery', dist: 0, speed: 0, head: SEGS[0].head, slider: 0, skip: false, pick: 0, st: 0, checks: [false, false, false], cartPeek: false, skipPeek: false, finger: null });
        Object.assign(s.cam, HOME_CAM);
      }
      if (s.t > 0.8) Object.assign(s, { phase: 'ready', t: 0, fade: 0 });
    }

    /* camera */
    const q = at(s.dist);
    s.head += angleTo(s.head, q.head) * (1 - Math.exp(-4.5 * dt));
    const c = s.cam;
    const tg =
      s.phase === 'ready' || s.phase === 'reset' || s.phase === 'skipped'
        ? { ...HOME_CAM, r: 2.6 }
        : s.phase === 'drive'
          ? { cx: q.x, cy: q.y, th: s.head, zoom: 1.15, tilt: 42, ay: 440, r: s.t < 1.4 ? 2.4 : 8 }
          : { cx: STORE[0] - 20, cy: STORE[1], th: s.head, zoom: 0.95, tilt: 18, ay: 470, r: 2.4 };
    c.cx = approach(c.cx, tg.cx, tg.r, dt);
    c.cy = approach(c.cy, tg.cy, tg.r, dt);
    c.th += angleTo(c.th, tg.th) * (1 - Math.exp(-(s.phase === 'drive' ? 5 : 2.2) * dt));
    c.zoom = approach(c.zoom, tg.zoom, 2.2, dt);
    c.tilt = approach(c.tilt, tg.tilt, 2.2, dt);
    c.ay = approach(c.ay, tg.ay, 2.2, dt);
    s.panIdle += dt;
    if (!s.panning && s.panIdle > 2.6) {
      s.pan.x = approach(s.pan.x, 0, 4, dt);
      s.pan.y = approach(s.pan.y, 0, 4, dt);
    }
  };
  useFrames(playing && !scrub, (dt) => {
    tick(dt);
    render();
  });
  /* on the scroll it goes straight from start to handover, without the skip
     detour. How long that takes comes from running it once. */
  /* the map keeps its drawn picture while the page moves, and is drawn sharp
     again once it rests */
  const moving = usePageScrolling() && !!scrub;
  const reset = () => Object.assign(s, first(), { auto: true, skipPeek: true });
  const length = useRef(0);
  useScrub(scrub, {
    reset,
    step: tick,
    render,
    seconds: (p) => {
      if (!length.current) {
        reset();
        let n = 0;
        while (s.phase !== 'done' && n < 60 * 60) (tick(1 / 60), n++);
        length.current = n / 60 + 1.2;
        reset();
      }
      return 0.6 + p * (length.current - 0.6);
    },
  });

  /* projection, the same maths as the CSS transform on the map */
  const c = s.cam;
  const ax = 220 + s.pan.x;
  const ay = c.ay + s.pan.y;
  const th = (-c.th * Math.PI) / 180;
  const ti = (c.tilt * Math.PI) / 180;
  const project = (wx: number, wy: number) => {
    const dx = (wx - c.cx) * c.zoom;
    const dy = (wy - c.cy) * c.zoom;
    const x1 = dx * Math.cos(th) - dy * Math.sin(th);
    const y1 = dx * Math.sin(th) + dy * Math.cos(th);
    const k = P / (P - y1 * Math.sin(ti));
    return { x: ax + x1 * k, y: ay + y1 * Math.cos(ti) * k, k };
  };

  const q = at(s.dist);
  const van = project(q.x, q.y);
  const store = project(STORE[0], STORE[1]);
  const storeTop = project(STORE[0], STORE[1] - 0).y - 120 * c.zoom * store.k * Math.cos(ti);
  const left = TOTAL - s.dist;
  const km = ((left * M_PER) / 1000).toFixed(1);
  const mins = Math.max(1, Math.ceil((left / TOTAL) * MINS));
  const ready = s.phase === 'ready' || s.phase === 'reset';
  const there = s.phase === 'arrived' || s.phase === 'check' || s.phase === 'done';
  const allChecked = s.checks.every(Boolean);
  useFocus(
    s.skip ? 'skip' : s.tab === 'cart' ? 'cart' : s.tab === 'payment' ? 'payment' : s.phase === 'drive' ? 'drive' : s.phase === 'arrived' ? 'arrived' : s.phase === 'check' || s.phase === 'done' ? 'check' : s.phase === 'skipped' ? 'skip' : 'start',
    onFocus,
  );

  /* pointer handlers */
  const k = useRef(1);
  const drag = useRef({ x: 0, y: 0, px: 0, py: 0 });
  const mapDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, px: s.pan.x, py: s.pan.y };
    s.panning = true;
  };
  const mapMove = (e: React.PointerEvent) => {
    if (!s.panning) return;
    const dx = (e.clientX - drag.current.x) / k.current;
    const dy = (e.clientY - drag.current.y) / k.current;
    if (Math.abs(dx) + Math.abs(dy) > 3) user();
    s.pan.x = clamp(drag.current.px + dx, -220, 220);
    s.pan.y = clamp(drag.current.py + dy, -300, 300);
    s.panIdle = 0;
    render();
  };
  const mapUp = () => {
    s.panning = false;
    s.panIdle = 0;
  };
  const sl = useRef({ x: 0, v: 0 });
  const canSlide = s.phase === 'ready' || s.phase === 'arrived' || (s.phase === 'check' && allChecked);
  const thumbDown = (e: React.PointerEvent) => {
    if (!canSlide) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    sl.current = { x: e.clientX, v: s.slider };
    s.grab = true;
    user();
  };
  const thumbMove = (e: React.PointerEvent) => {
    if (!s.grab) return;
    s.slider = clamp(sl.current.v + (e.clientX - sl.current.x) / k.current / SLIDE);
    render();
  };
  const thumbUp = () => {
    if (!s.grab) return;
    s.grab = false;
    s.slider = s.slider > 0.8 ? 1 : 0;
    render();
  };
  const act = (fn: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation();
    user();
    fn();
    render();
  };

  const tile = (icon: string, v: string, l: string) => (
    <div key={l} className="h-[96px] rounded-[16px] px-3 pt-3" style={{ background: TILE }}>
      <img src={icon} alt="" className="h-7 w-7 object-contain" draggable={false} />
      <div className="mt-1.5 text-[18px] font-semibold leading-tight text-[#141A33] tabular-nums">{v}</div>
      <div className="whitespace-nowrap text-[12px] text-[#6B7090]">{l}</div>
    </div>
  );
  const headset = (
    <span className="grid h-[56px] w-[56px] shrink-0 place-items-center rounded-[16px]" style={{ background: TILE }}>
      <Headset size={24} color={INK} strokeWidth={2} />
    </span>
  );
  const slideBar = (label: string, enabled: boolean) => (
    <div className="flex h-[56px] gap-2.5">
      {headset}
      <div className="relative flex-1 overflow-hidden rounded-[16px]" style={{ background: enabled ? NAVY : TILE, transition: 'background 0.3s' }}>
        {enabled && <div className="absolute inset-y-0 left-0 rounded-[16px]" style={{ width: 56 + s.slider * SLIDE, background: NAVY2 }} />}
        <span className="absolute inset-0 grid place-items-center ps-12 text-[15.5px] font-medium" style={{ opacity: 1 - s.slider * 1.5, color: enabled ? '#fff' : '#A4A8B8' }}>
          {label}
        </span>
        <span
          onPointerDown={thumbDown}
          onPointerMove={thumbMove}
          onPointerUp={thumbUp}
          onPointerCancel={thumbUp}
          onClick={(e) => e.stopPropagation()}
          className="absolute top-1 grid h-12 w-12 place-items-center rounded-[12px]"
          style={{ left: 4 + s.slider * SLIDE, background: enabled ? YELLOW : '#fff', touchAction: 'none', cursor: enabled ? 'grab' : 'default' }}
        >
          <ChevronsRight size={24} color={enabled ? NAVY : '#A4A8B8'} strokeWidth={2.4} />
        </span>
      </div>
    </div>
  );
  const pill = (txt: string, col: string) => (
    <span className="mb-0.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-[2px] text-[12px] font-medium" style={{ background: col === GREEN ? '#E5F5EB' : LAV, color: col }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: col }} />
      {txt}
    </span>
  );
  const storeRow = (p: React.ReactNode) => (
    <div className="flex h-[64px] items-center gap-3">
      <span className="grid h-[58px] w-[58px] shrink-0 place-items-center rounded-[16px] border border-[#ECEDF3] bg-white">
        <img src={C + 'i-store.webp'} alt="" className="h-10 w-10" draggable={false} />
      </span>
      <div className="min-w-0 flex-1">
        {p}
        <div className="truncate text-[21px] font-semibold leading-tight tracking-[-0.01em] text-[#141A33]">Hayat Grocery</div>
        <div className="text-[13.5px] text-[#6B7090]">Saeed M. · Owner</div>
      </div>
      <span className="grid h-11 w-11 place-items-center rounded-full" style={{ background: LAV }}>
        <Navigation size={18} color={NAVY} fill={NAVY} />
      </span>
      <img src={C + 'i-phone.webp'} alt="" className="h-11 w-11 object-contain" draggable={false} />
    </div>
  );

  let card: React.ReactNode;
  let cardKey: string;
  if (s.tab === 'cart') {
    cardKey = 'cart';
    card = (
      <div>
        <div className="flex h-[30px] items-center justify-between">
          <span className="text-[19px] font-semibold text-[#141A33]">6 cartons · 3 products</span>
          <span className="rounded-full px-3 py-1 text-[12.5px] text-[#4A5070]" style={{ background: TILE }}>
            Read only
          </span>
        </div>
        <div className="mt-2">
          {PRODUCTS.map((p, i) => (
            <motion.div key={p.name} className="flex h-[64px] items-center gap-3 border-b border-[#EEEFF4] last:border-0" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.06 }}>
              <img src={p.img} alt="" className="h-[50px] w-[50px] rounded-[12px] object-cover" draggable={false} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[15.5px] font-medium text-[#141A33]">{p.name}</div>
                <div className="text-[13px] text-[#6B7090]">{p.sub}</div>
              </div>
              <span className="text-[16px] font-semibold text-[#141A33]">×2</span>
            </motion.div>
          ))}
        </div>
        <div className="mt-2.5 flex h-[44px] items-center gap-2.5 whitespace-nowrap rounded-[14px] px-3.5 text-[12.5px] font-medium" style={{ background: LAV, color: NAVY }}>
          <span className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full text-[11px] font-bold leading-none text-white" style={{ background: NAVY }}>
            i
          </span>
          You’ll check each product with the owner on arrival
        </div>
      </div>
    );
  } else if (s.tab === 'payment') {
    cardKey = 'pay';
    card = (
      <div>
        <div className="text-[19px] font-semibold text-[#141A33]">Collect on delivery · by card</div>
        <div className="mt-3 rounded-[16px] p-4" style={{ background: TILE }}>
          <div className="flex items-baseline justify-between">
            <span className="text-[14px] text-[#6B7090]">Card from Saeed M.</span>
            <span className="text-[26px] font-semibold text-[#141A33]">SR 95.00</span>
          </div>
          <div className="mt-2 flex justify-between text-[13px] text-[#6B7090]">
            <span>6 cartons · 3 products</span>
            <span>Invoice #12347</span>
          </div>
        </div>
      </div>
    );
  } else if (ready) {
    cardKey = 'ready';
    card = (
      <div>
        {storeRow(pill('Next stop', NAVY))}
        <div className="mt-3.5 grid grid-cols-3 gap-2.5">
          {tile(C + 'i-pin.webp', '1.8 km', 'Distance')}
          {tile(C + 'i-timer.webp', '8 min', 'Drive')}
          {tile(C + 'i-flag.webp', '11:05', 'Arrive by')}
        </div>
        <div className="mt-3.5">{slideBar('Slide to start trip', true)}</div>
      </div>
    );
  } else if (s.phase === 'drive') {
    cardKey = 'drive';
    card = (
      <div>
        {storeRow(pill('On the way', NAVY))}
        <div className="mt-4 flex gap-2">
          <span className="w-[18px] shrink-0 pt-1 text-[30px] font-bold leading-[0.8]" style={{ color: YELLOW }}>
            “
          </span>
          <div className="flex-1 rounded-[16px] px-4 py-3" style={{ background: '#FFF4D2' }}>
            <div className="text-[14.5px] leading-snug text-[#141A33]">If I’m not at the counter, give it to Ahmed in the back</div>
            <div className="mt-0.5 text-[12.5px] text-[#9A7400]">Note from the store</div>
          </div>
        </div>
        <div className="mt-5 flex items-baseline justify-between">
          <span className="text-[15px] font-semibold text-[#141A33]">Arrive by 11:05</span>
          <span className="text-[15px] font-semibold tabular-nums" style={{ color: GREEN }}>
            {mins} min left
          </span>
        </div>
        <div className="relative mt-3 h-[34px]">
          <div className="absolute left-0 right-[40px] top-1/2 h-[8px] -translate-y-1/2 rounded-full bg-[#ECEDF2]" />
          <div className="absolute left-0 top-1/2 h-[8px] -translate-y-1/2 rounded-full" style={{ width: `calc((100% - 40px) * ${s.dist / TOTAL})`, background: GREEN }} />
          <img src={C + 'i-van.webp'} alt="" draggable={false} className="absolute top-1/2 h-auto w-[40px] -translate-y-1/2" style={{ left: `calc((100% - 40px) * ${s.dist / TOTAL} - 22px)` }} />
          <img src={C + 'i-store.webp'} alt="" draggable={false} className="absolute right-0 top-1/2 h-[30px] w-[30px] -translate-y-1/2" />
        </div>
        <div className="mt-4">{slideBar('Slide when you arrive', false)}</div>
      </div>
    );
  } else if (s.phase === 'arrived') {
    cardKey = 'arrived';
    card = (
      <div>
        {storeRow(pill('You’ve arrived · 11:03', GREEN))}
        <div className="mt-3.5 grid grid-cols-3 gap-2.5">
          {tile(C + 'i-box.webp', '6 cartons', 'To check')}
          {tile(C + 'i-code.webp', 'Code', 'From the owner')}
          {tile(C + 'i-coins.webp', 'SR 95', 'By card')}
        </div>
        <div className="mt-3.5">{slideBar('Slide to start drop off', true)}</div>
      </div>
    );
  } else if (s.phase === 'check') {
    cardKey = 'check';
    card = (
      <div>
        {storeRow(pill('Drop off · 11:04', GREEN))}
        <div className="mt-3 flex h-[22px] items-center justify-between text-[15px]">
          <span className="font-semibold text-[#141A33]">Check with Saeed</span>
          <span className="text-[#6B7090] tabular-nums">{s.checks.filter(Boolean).length}/3</span>
        </div>
        <div className="mt-2">
          {PRODUCTS.map((p, i) => (
            <button key={p.name} type="button" onClick={act(() => (s.checks[i] = !s.checks[i]))} className="flex h-[56px] w-full items-center gap-3 text-start">
              <img src={p.img} alt="" className="h-[42px] w-[42px] rounded-[10px] object-cover" draggable={false} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[15px] font-medium text-[#141A33]">{p.name}</div>
                <div className="text-[12.5px] text-[#6B7090]">×2 · {p.sub}</div>
              </div>
              <motion.span className="grid h-7 w-7 place-items-center rounded-[9px]" animate={{ backgroundColor: s.checks[i] ? GREEN : '#FFFFFF', scale: s.checks[i] ? [1, 1.2, 1] : 1 }} style={{ boxShadow: s.checks[i] ? 'none' : 'inset 0 0 0 2px #CBD0E4' }}>
                {s.checks[i] && <Check size={16} color="#fff" strokeWidth={3.2} />}
              </motion.span>
            </button>
          ))}
        </div>
        <div className="mt-3">{slideBar(allChecked ? 'Slide to confirm drop off' : 'Check all 3 to confirm', allChecked)}</div>
      </div>
    );
  } else if (s.phase === 'done') {
    cardKey = 'done';
    card = (
      <div className="flex items-center gap-4 py-3">
        <motion.img src={C + 'i-check.webp'} alt="" className="h-[68px] w-[68px]" draggable={false} initial={{ scale: 0.3, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 14 }} />
        <div>
          <div className="text-[21px] font-semibold text-[#141A33]">Delivered to Hayat</div>
          <div className="text-[14px] text-[#6B7090]">11:03 · 6 cartons · SR 95 collected</div>
          <div className="mt-2 inline-flex rounded-full px-3 py-1 text-[13px] font-medium" style={{ background: LAV, color: NAVY }}>
            Next: Bin Saleh · 4 min away
          </div>
        </div>
      </div>
    );
  } else {
    cardKey = 'skipped';
    card = (
      <div className="flex items-start gap-3 rounded-[16px] p-4 text-[15px] font-medium" style={{ background: '#FFF6D6', color: '#7A5A00' }}>
        <RotateCcw size={20} className="mt-0.5 shrink-0" />
        {REASONS[s.pick].note}
      </div>
    );
  }

  return (
    <Stage bg={NAVY}>
      {(scale) => {
        k.current = scale;
        return (
          <div className="absolute inset-0 select-none overflow-hidden bg-[#EDEEF1]" style={{ fontFamily: FONT }} onClick={(e) => e.stopPropagation()}>
            {/* map */}
            <div
              className="absolute inset-0"
              style={{ perspective: P, perspectiveOrigin: `${ax}px ${ay}px`, touchAction: 'pan-y', cursor: s.panning ? 'grabbing' : 'grab' }}
              onPointerDown={mapDown}
              onPointerMove={mapMove}
              onPointerUp={mapUp}
              onPointerCancel={mapUp}
            >
              <div className="absolute left-0 top-0" style={{ transformOrigin: '0 0', willChange: moving ? 'transform' : undefined, transform: `translate(${ax}px, ${ay}px) rotateX(${c.tilt}deg) rotate(${-c.th}deg) scale(${c.zoom}) translate(${-c.cx}px, ${-c.cy}px)` }}>
                {/* street names turn over when the van heads east, so none reads upside down */}
                <MapArt east={c.th > 45} />
                <svg className="absolute" style={{ left: G0, top: G0, overflow: 'visible' }} width={G1 - G0} height={G1 - G0} viewBox={`${G0} ${G0} ${G1 - G0} ${G1 - G0}`}>
                  {ready ? (
                    <circle cx={STORE[0]} cy={STORE[1]} r={120} fill="rgba(245,184,0,0.2)" stroke={YELLOW} strokeWidth={4} strokeDasharray="14 10" />
                  ) : (
                    <circle cx={STORE[0]} cy={STORE[1]} r={120} fill={there ? 'rgba(45,165,98,0.08)' : 'none'} stroke={there ? GREEN : '#9B8CF5'} strokeWidth={4} />
                  )}
                  {there && (
                    <motion.circle cx={STORE[0]} cy={STORE[1]} fill="none" stroke={GREEN} strokeWidth={5} initial={{ r: 30, opacity: 0.9 }} animate={{ r: 170, opacity: 0 }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }} />
                  )}
                  {ready ? (
                    <path d={ROUTE_D} fill="none" stroke={NAVY} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0.1 22" />
                  ) : (
                    <>
                      <path d={ROUTE_D} fill="none" stroke="rgba(31,46,143,0.14)" strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" />
                      <path d={ROUTE_D} fill="none" stroke={NAVY} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`0 ${s.dist} ${TOTAL} ${TOTAL}`} />
                    </>
                  )}
                </svg>
              </div>
            </div>

            {/* store marker */}
            {ready ? (
              <div className="pointer-events-none absolute z-[5] flex flex-row-reverse items-center gap-2" style={{ right: 440 - store.x - 32, top: store.y - 32 }}>
                <span className="grid h-16 w-16 place-items-center rounded-full border-[3px] border-[#F5D35C] bg-white shadow-[0_8px_18px_rgba(20,26,51,0.2)]">
                  <img src={C + 'i-store.webp'} alt="" className="h-10 w-10" draggable={false} />
                </span>
                <span className="rounded-full px-3.5 py-1.5 text-[14px] font-medium text-white" style={{ background: '#1B2035' }}>
                  Hayat Grocery
                </span>
              </div>
            ) : (
              <div className="pointer-events-none absolute z-[5] flex items-center gap-2 whitespace-nowrap rounded-full bg-white py-1.5 pe-4 ps-1.5 shadow-[0_8px_18px_rgba(20,26,51,0.2)]" style={{ left: store.x, top: storeTop, transform: 'translate(-50%, -110%)' }}>
                <span className="grid h-8 w-8 place-items-center rounded-full" style={{ background: there ? GREEN : '#22B573' }}>
                  <Store size={16} color="#fff" />
                </span>
                <span className="text-[15px] font-semibold text-[#141A33]">Hayat Grocery</span>
              </div>
            )}

            {/* van */}
            {ready ? (
              <div className="pointer-events-none absolute z-[6] flex items-center gap-2" style={{ left: van.x - 42, top: van.y - 44 }}>
                <img src={C + 'i-van.webp'} alt="" className="h-auto w-[84px]" draggable={false} />
                <span className="rounded-full px-4 py-2 text-[15px] font-semibold text-white shadow-[0_8px_18px_rgba(31,46,143,0.35)]" style={{ background: NAVY }}>
                  8 min · 1.8 km
                </span>
              </div>
            ) : (
              <div className="pointer-events-none absolute z-[6]" style={{ left: van.x, top: van.y }}>
                {!there && (
                  <span className="absolute right-[30px] top-0 -translate-y-1/2 whitespace-nowrap rounded-full px-4 py-2 text-[15px] font-semibold text-white tabular-nums shadow-[0_8px_18px_rgba(31,46,143,0.35)]" style={{ background: NAVY }}>
                    {mins} min · {km} km
                  </span>
                )}
                {s.phase === 'drive' && <span className="absolute left-0 top-0 h-[70px] w-[70px] -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full" style={{ background: 'rgba(123,97,255,0.22)', animationDuration: '2s' }} />}
                <span className="absolute left-0 top-0 grid h-[38px] w-[38px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[4px] border-white shadow-[0_6px_14px_rgba(123,97,255,0.45)]" style={{ background: PURPLE }}>
                  <span className="h-3 w-3 rounded-full bg-white" />
                </span>
              </div>
            )}

            {s.fade > 0 && <div className="pointer-events-none absolute inset-0 z-[60] bg-[#EDEEF1]" style={{ opacity: s.fade }} />}

            {/* status bar, over a haze so the map never runs through it */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-[19] h-[96px]" style={{ background: 'linear-gradient(#EDEEF1 42%, rgba(237,238,241,0))' }} />
            <div className="pointer-events-none absolute inset-x-0 top-0 z-[20] flex h-[48px] items-center justify-between px-9 text-[15px] font-semibold text-[#141A33]">
              <span>9:41</span>
              <svg width="62" height="14" viewBox="0 0 62 14" fill={INK} aria-hidden>
                <path d="M8 12.6 0.6 4.2a11 11 0 0 1 14.8 0Z" />
                <path d="M34 1v12H21.5Z" />
                <rect x="41" y="1.5" width="17" height="11" rx="3" />
                <rect x="59" y="5" width="2" height="4" rx="1" />
              </svg>
            </div>

            {/* order header with tabs */}
            <div className="absolute left-4 right-4 top-[50px] z-[20] rounded-[24px] bg-white p-3 shadow-[0_12px_30px_-14px_rgba(20,26,51,0.35)]">
              <div className="flex h-[56px] items-center gap-3">
                <button type="button" aria-label="Leave this stop" onClick={act(() => s.phase === 'drive' && ((s.skip = true), (s.pick = 0)))} className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-[#F3F4F8]">
                  <ChevronLeft size={20} color={INK} />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[17px] font-semibold tracking-[-0.01em] text-[#141A33]">Stop 4 · Hayat Grocery</div>
                  <div className="text-[13px] text-[#6B7090]">Order #12347 · arrive by 11:05</div>
                </div>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px]" style={{ background: LAV }}>
                  <MapIcon size={19} color={NAVY} />
                </span>
              </div>
              <div className="mt-2 grid h-[40px] grid-cols-3">
                {(['delivery', 'cart', 'payment'] as Tab[]).map((t) => (
                  <button key={t} type="button" onClick={act(() => (s.tab = t))} className="relative flex items-center justify-center gap-1.5 text-[15px] font-medium" style={{ color: s.tab === t ? '#fff' : '#4A5070' }}>
                    {s.tab === t && <motion.span layoutId="sary-tab" layoutDependency={s.tab} className="absolute inset-0 rounded-[12px]" style={{ background: NAVY }} transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                    <span className="relative capitalize">{t}</span>
                    {t === 'cart' && (
                      <span className="relative grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-semibold" style={{ background: s.tab === t ? YELLOW : LAV, color: NAVY }}>
                        6
                      </span>
                    )}
                    {t === 'payment' && (
                      <span className="relative rounded-full px-1.5 text-[11px] font-semibold" style={{ background: '#E5F5EB', color: GREEN }}>
                        95
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* bottom card. The scene draws every frame, so layout is measured only
                when the card itself changes */}
            <motion.div layout layoutDependency={cardKey} transition={{ type: 'spring', stiffness: 300, damping: 32 }} className="absolute bottom-[14px] left-4 right-4 z-[20] overflow-hidden rounded-[26px] bg-white shadow-[0_-10px_34px_-16px_rgba(20,26,51,0.35)]" style={{ padding: PAD }}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={cardKey} layout="position" layoutDependency={cardKey} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.28 }}>
                  {card}
                </motion.div>
              </AnimatePresence>
            </motion.div>

            {/* skip sheet */}
            <AnimatePresence>
              {s.skip && <motion.div key="dim" className="absolute inset-0 z-[30]" style={{ background: 'rgba(31,46,143,0.32)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={act(() => (s.skip = false))} />}
              {s.skip && (
                <motion.div
                  key="skip"
                  className="absolute inset-x-3 bottom-3 z-[31] rounded-[30px] bg-white p-[22px]"
                  style={{ height: SKIP_H }}
                  initial={{ y: SKIP_H + 30 }}
                  animate={{ y: 0 }}
                  exit={{ y: SKIP_H + 30 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex h-[34px] items-center justify-between">
                    <span className="text-[20px] font-semibold tracking-[-0.01em] text-[#141A33]">Skip Hayat Grocery for now?</span>
                    <button type="button" aria-label="Close" onClick={act(() => (s.skip = false))} className="grid h-9 w-9 place-items-center rounded-full bg-[#F3F4F8]">
                      <X size={16} />
                    </button>
                  </div>
                  <div className="h-[44px] pt-1 text-[13.5px] leading-snug text-[#6B7090]">You can only start the next stop once this one is done or skipped</div>
                  <div className="mt-4 flex flex-col gap-[10px]">
                    {REASONS.map((r, i) => (
                      <button
                        key={r.t}
                        type="button"
                        onClick={act(() => (s.pick = i))}
                        className="flex h-[64px] items-center gap-3.5 rounded-[18px] px-4 text-start transition-colors"
                        style={{ background: s.pick === i ? LAV : '#fff', boxShadow: s.pick === i ? `inset 0 0 0 2px ${NAVY}` : 'inset 0 0 0 1.5px #E6E8F0' }}
                      >
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full" style={{ boxShadow: `inset 0 0 0 2px ${s.pick === i ? NAVY : '#C7CBDB'}` }}>
                          {s.pick === i && <motion.span layoutId="sary-radio" layoutDependency={s.pick} className="h-3 w-3 rounded-full" style={{ background: NAVY }} />}
                        </span>
                        <span>
                          <span className="block text-[15.5px] font-semibold text-[#141A33]">{r.t}</span>
                          <span className="block text-[13px] text-[#6B7090]">{r.s}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={s.pick} className="mt-3 flex h-[60px] items-center gap-2.5 rounded-[16px] px-4 text-[13px] font-medium leading-snug" style={{ background: '#FFF6D6', color: '#7A5A00' }} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                      <RotateCcw size={18} className="shrink-0" />
                      {REASONS[s.pick].note}
                    </motion.div>
                  </AnimatePresence>
                  <div className="absolute inset-x-[22px] bottom-[22px] flex gap-3">
                    <button type="button" onClick={act(() => (s.skip = false))} className="h-[52px] flex-1 rounded-[16px] bg-[#F3F4F8] text-[16px] font-semibold text-[#141A33]">
                      Keep going
                    </button>
                    <button type="button" onClick={act(() => Object.assign(s, { skip: false, phase: 'skipped', t: 0, tab: 'delivery' }))} className="h-[52px] flex-1 rounded-[16px] text-[16px] font-semibold text-white" style={{ background: NAVY }}>
                      Skip for now
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <Finger at={s.finger} press={s.press} />
          </div>
        );
      }}
    </Stage>
  );
}
