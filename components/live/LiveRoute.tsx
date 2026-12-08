import { AnimatePresence, motion } from 'motion/react';
import { memo, useMemo, useReducer, useRef } from 'react';
import { ArrowUp, Check, CornerUpLeft, CornerUpRight, Flag, LocateFixed, Navigation, Store } from 'lucide-react';
import { approach, clamp, ease, Finger, LiveProps, SH, SW, Stage, useFrames } from './LiveKit';

/* ── Launchpad: live route ────────────────────────────
   A coded map in driving mode. The camera follows the van heading up
   and tilts like a real navigation view, turns rotate the whole map,
   the turn banner counts down to the next turn, and the sheet holds
   the stop chain (drag it up). At the stop the camera settles over
   the store, you slide to start the drop off, tick the bags, and the
   next leg draws in from an overview. Drag the map to look around. */

const NAVY = '#1B2A8C';
const YELLOW = '#F5B800';
const GREEN = '#2DA562';
const INK = '#0B1024';
const MUTED = '#6B7090';
const LINE = '#E3E6F2';

type Pt = [number, number];
type Leg = { pts: Pt[]; streets: string[]; stop: number; bags: string[] };

const STOPS = [
  { name: 'Al Nady Bakery', time: '09:40', note: '2 bags' },
  { name: 'Zeera Cafe', time: '10:05', note: '1 box' },
  { name: 'The Vegan Kitchen', time: '10:30', note: '4 bags' },
  { name: 'Hayat Grocery', time: '11:03', note: '3 bags · Cash $24.50' },
  { name: 'Nour Pharmacy', time: '11:25', note: '2 bags · Keep upright' },
  { name: 'Olympic Center', time: '11:50', note: '6 boxes' },
];

const LEGS: Leg[] = [
  {
    pts: [[240, 1360], [240, 1040], [720, 1040], [720, 560], [1040, 560], [1040, 400]],
    streets: ['Al Nady St', 'Abd Al Monem Riyad St', 'St 250', 'St 274', 'St 257'],
    stop: 3,
    bags: ['Bag 1 · Chilled', 'Bag 2', 'Bag 3 · Eggs, handle with care'],
  },
  {
    pts: [[1040, 400], [1040, 240], [1360, 240], [1360, 720]],
    streets: ['St 257', 'St 275', 'Al Gwolf St'],
    stop: 4,
    bags: ['Bag 1 · Sealed', 'Bag 2 · Keep upright'],
  },
];

function geo(leg: Leg) {
  let acc = 0;
  const segs = leg.pts.slice(1).map((b, i) => {
    const a = leg.pts[i];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    const s = { a, dx, dy, len, from: acc, head: (Math.atan2(dx, -dy) * 180) / Math.PI };
    acc += len;
    return s;
  });
  const xs = leg.pts.map((p) => p[0]);
  const ys = leg.pts.map((p) => p[1]);
  return {
    segs,
    total: acc,
    d: 'M' + leg.pts.map((p) => p.join(' ')).join(' L'),
    box: { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) },
  };
}
const GEO = LEGS.map(geo);

function at(g: ReturnType<typeof geo>, dist: number) {
  const d = clamp(dist, 0, g.total);
  let i = g.segs.findIndex((s) => d <= s.from + s.len);
  if (i < 0) i = g.segs.length - 1;
  const s = g.segs[i];
  const f = s.len ? (d - s.from) / s.len : 0;
  return { x: s.a[0] + s.dx * f, y: s.a[1] + s.dy * f, i, into: d - s.from, head: s.head };
}
/* +1 right, -1 left, for the turn at the end of segment i */
function turn(g: ReturnType<typeof geo>, i: number) {
  const a = g.segs[i];
  const b = g.segs[i + 1];
  if (!b) return 0;
  return Math.sign(a.dx * b.dy - a.dy * b.dx);
}
const angleTo = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;
const meters = (m: number) => (m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.max(10, Math.round(m / 10) * 10)} m`);

/* ── the map, drawn once ── */
const G0 = -400;
const G1 = 2000;
const STEP = 160;
const LINES = Array.from({ length: (G1 - G0) / STEP + 1 }, (_, k) => G0 + k * STEP);
const MAJOR_X = [720, 1360];
const MAJOR_Y = [1040, 240];
const NAMES_X: Record<number, string> = { 240: 'Al Nady St', 400: 'Sekat Hadid St', 720: 'St 250', 880: 'Al Sherifa Donya St', 1040: 'St 257', 1360: 'Al Gwolf St' };
const NAMES_Y: Record<number, string> = { 1040: 'Abd Al Monem Riyad St', 560: 'St 274', 240: 'St 275', 1360: 'St 24', 720: 'St 256', 880: 'St 22' };

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MapArt = memo(function MapArt() {
  const blocks = useMemo(() => {
    const r = rng(7);
    const out: { x: number; y: number; w: number; h: number }[] = [];
    for (const x of LINES.slice(0, -1))
      for (const y of LINES.slice(0, -1)) {
        if (x === 560 && (y === 720 || y === 880)) continue; // park
        const n = 2 + Math.floor(r() * 3);
        for (let k = 0; k < n; k++) {
          const w = 34 + r() * 50;
          const h = 30 + r() * 50;
          out.push({ x: x + 20 + r() * (120 - w), y: y + 20 + r() * (120 - h), w, h });
        }
      }
    return out;
  }, []);
  const street = (major: boolean) => ({ casing: major ? 34 : 22, fill: major ? 28 : 17 });
  return (
    <svg className="absolute" style={{ left: G0, top: G0 }} width={G1 - G0} height={G1 - G0} viewBox={`${G0} ${G0} ${G1 - G0} ${G1 - G0}`}>
      <rect x={G0} y={G0} width={G1 - G0} height={G1 - G0} fill="#F1F1EE" />
      {blocks.map((b, i) => (
        <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={4} fill="#E4E5E1" />
      ))}
      <rect x={572} y={732} width={136} height={296} rx={14} fill="#D5EACD" />
      {[[600, 770], [660, 800], [620, 880], [680, 930], [600, 980], [650, 1000]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={11} fill="#BFDDB3" />
      ))}
      <path d="M-400 -40 C 40 60, 320 -120, 760 -400 L -400 -400 Z" fill="#CFE2F3" />
      {LINES.map((x) => (
        <line key={'cx' + x} x1={x} y1={G0} x2={x} y2={G1} stroke="#DCDDD8" strokeWidth={street(MAJOR_X.includes(x)).casing} />
      ))}
      {LINES.map((y) => (
        <line key={'cy' + y} x1={G0} y1={y} x2={G1} y2={y} stroke="#DCDDD8" strokeWidth={street(MAJOR_Y.includes(y)).casing} />
      ))}
      {LINES.map((x) => (
        <line key={'fx' + x} x1={x} y1={G0} x2={x} y2={G1} stroke={MAJOR_X.includes(x) ? '#FFF6D8' : '#fff'} strokeWidth={street(MAJOR_X.includes(x)).fill} />
      ))}
      {LINES.map((y) => (
        <line key={'fy' + y} x1={G0} y1={y} x2={G1} y2={y} stroke={MAJOR_Y.includes(y) ? '#FFF6D8' : '#fff'} strokeWidth={street(MAJOR_Y.includes(y)).fill} />
      ))}
      <g fontFamily="Inter, system-ui, sans-serif" fontSize={13} fontWeight={500} fill="#80858F" stroke="#F1F1EE" strokeWidth={4} paintOrder="stroke" textAnchor="middle">
        {Object.entries(NAMES_X).map(([x, n]) =>
          [320, 800, 1280].map((y) => (
            <text key={n + y} x={0} y={0} transform={`translate(${+x - 22} ${y}) rotate(-90)`}>
              {n}
            </text>
          )),
        )}
        {Object.entries(NAMES_Y).map(([y, n]) =>
          [480, 1120].map((x) => (
            <text key={n + x} x={x} y={+y - 20}>
              {n}
            </text>
          )),
        )}
        <text x={640} y={880} fill="#5E8F55">
          Al Nady Park
        </text>
      </g>
      {[
        [470, 1200, 'Zeera Cafe', '#E07A3A'],
        [880, 820, 'The Vegan Kitchen', GREEN],
        [1200, 1120, 'Olympic Center', '#7A6BD0'],
        [1200, 480, 'City Pharmacy', '#D9483B'],
        [300, 700, 'Al Nady Bakery', '#C08A2E'],
      ].map(([x, y, n, c]) => (
        <g key={n as string}>
          <circle cx={x as number} cy={y as number} r={9} fill={c as string} stroke="#fff" strokeWidth={3} />
          <text x={(x as number) + 16} y={(y as number) + 5} fontFamily="Inter, system-ui, sans-serif" fontSize={14} fontWeight={600} fill="#5C616B" stroke="#F1F1EE" strokeWidth={4} paintOrder="stroke">
            {n}
          </text>
        </g>
      ))}
    </svg>
  );
});

/* top-down van */
function Van() {
  return (
    <svg width={40} height={66} viewBox="0 0 40 66" style={{ overflow: 'visible' }}>
      <ellipse cx={20} cy={36} rx={22} ry={33} fill="rgba(11,16,36,0.18)" />
      <rect x={3} y={3} width={34} height={60} rx={9} fill={NAVY} stroke="#fff" strokeWidth={2.5} />
      <rect x={7} y={7} width={26} height={13} rx={4} fill="#A9BBFF" />
      <rect x={3} y={30} width={34} height={6} fill={YELLOW} />
      <rect x={9} y={42} width={22} height={2} rx={1} fill="rgba(255,255,255,0.35)" />
      <rect x={9} y={48} width={22} height={2} rx={1} fill="rgba(255,255,255,0.35)" />
      <rect x={7} y={1.5} width={7} height={3.5} rx={1.5} fill="#FFE38A" />
      <rect x={26} y={1.5} width={7} height={3.5} rx={1.5} fill="#FFE38A" />
    </svg>
  );
}

const OPEN = (() => {
  const dist = GEO[0].segs[0].len - 70;
  const p = at(GEO[0], dist);
  return { dist, x: p.x, y: p.y, head: p.head };
})();

type Phase = 'overview' | 'drive' | 'arrived' | 'handover' | 'delivered' | 'reset';
const P = 900; // perspective
const SHEET = { drive: 222, open: 640, arrived: 262, delivered: 240 };

export function LiveRoute({ playing, still }: LiveProps) {
  const [, render] = useReducer((x: number) => x + 1, 0);
  const s = useRef({
    leg: 0,
    /* open mid-drive, just before the first turn: the most telling frame */
    phase: 'drive' as Phase,
    t: 2,
    dist: OPEN.dist,
    speed: 220,
    head: OPEN.head,
    cam: { cx: OPEN.x, cy: OPEN.y, th: OPEN.head, zoom: 1.1, tilt: 54, ay: 650 },
    drawn: 1,
    slider: 0,
    grab: false,
    bags: [] as boolean[],
    sheet: SHEET.drive,
    open: false,
    sheetDrag: false,
    peek: -1,
    pan: { x: 0, y: 0 },
    panning: false,
    panIdle: 0,
    auto: !still,
    idle: 0,
    fade: 0,
    swapped: false,
    finger: null as { x: number; y: number } | null,
    press: false,
  }).current;

  const leg = LEGS[s.leg];
  const g = GEO[s.leg];
  const stop = STOPS[leg.stop];
  const next = STOPS[leg.stop + 1];

  const user = () => {
    s.auto = false;
    s.idle = 0;
    s.finger = null;
  };

  const startLeg = (i: number) => {
    Object.assign(s, { leg: i, phase: 'overview', t: 0, dist: 0, speed: 0, drawn: 0, slider: 0, bags: LEGS[i].bags.map(() => false), open: false, peek: -1 });
    s.head = GEO[i].segs[0].head;
  };
  if (!s.bags.length) s.bags = leg.bags.map(() => false);

  useFrames(playing, (dt) => {
    s.t += dt;
    s.idle += dt;
    if (!s.auto && s.idle > 8) s.auto = true;
    s.press = false;
    const p = at(g, s.dist);

    if (s.phase === 'overview') {
      s.drawn = ease(clamp((s.t - 0.3) / 1.1));
      if (s.t > 2.1) Object.assign(s, { phase: 'drive', t: 0 });
    } else if (s.phase === 'drive') {
      const dNext = p.i < g.segs.length - 1 ? g.segs[p.i].len - p.into : Infinity;
      const dPrev = p.i > 0 ? p.into : Infinity;
      const d = Math.min(dNext, dPrev, (g.total - s.dist) * 1.6);
      const vt = 60 + 240 * clamp(d / 150);
      s.speed = approach(s.speed, vt, 2.6, dt);
      s.dist += s.speed * dt;
      // the demo peeks at the stop chain once, on the first leg
      if (s.auto && s.leg === 0 && s.peek < 0 && s.dist > g.total * 0.3) {
        s.peek = 0;
        s.finger = { x: 220, y: SH - SHEET.drive + 18 };
      }
      if (s.peek >= 0 && s.peek < 99) {
        s.peek += dt;
        if (s.peek > 0.45 && s.peek < 0.6) s.press = true;
        if (s.peek > 0.55 && s.auto) s.open = true;
        if (s.peek > 0.8) s.finger = null;
        if (s.peek > 3.4) {
          if (s.auto) s.open = false;
          s.peek = 99;
        }
      }
      if (s.dist >= g.total) Object.assign(s, { dist: g.total, phase: 'arrived', t: 0, speed: 0, open: false, finger: null });
    } else if (s.phase === 'arrived') {
      if (s.auto && !s.grab) {
        if (s.t > 1.1 && s.t < 1.6) s.finger = { x: 58, y: SH - 120 };
        if (s.t > 1.6) {
          s.press = true;
          s.slider = Math.min(1, s.slider + dt / 0.75);
          s.finger = { x: 58 + s.slider * 324, y: SH - 120 };
        }
      }
      if (s.slider >= 1) Object.assign(s, { phase: 'handover', t: 0, finger: null });
    } else if (s.phase === 'handover') {
      if (s.auto) {
        const n = s.bags.length;
        const k = Math.floor((s.t - 0.5) / 0.6);
        const rowY = (i: number) => SH - 125 - (n - i) * 62;
        if (k >= 0 && k < n) {
          s.finger = { x: 52, y: rowY(k) };
          if ((s.t - 0.5) % 0.6 > 0.3) {
            s.press = true;
            s.bags[k] = true;
          }
        } else if (k >= n) {
          s.finger = { x: 220, y: SH - 116 };
          if (s.t > 0.5 + n * 0.6 + 0.5) s.press = true;
          if (s.t > 0.5 + n * 0.6 + 0.65) Object.assign(s, { phase: 'delivered', t: 0, finger: null });
        }
      }
    } else if (s.phase === 'delivered') {
      if (s.t > 2.6) {
        if (s.leg < LEGS.length - 1) startLeg(s.leg + 1);
        else Object.assign(s, { phase: 'reset', t: 0, swapped: false });
      }
    } else if (s.phase === 'reset') {
      s.fade = s.t < 0.45 ? s.t / 0.45 : Math.max(0, 1 - (s.t - 0.45) / 0.45);
      if (s.t >= 0.45 && !s.swapped) {
        s.swapped = true;
        startLeg(0);
        s.phase = 'reset';
        s.t = 0.45;
        Object.assign(s.cam, { cx: 640, cy: 880, th: 0, zoom: 0.5, tilt: 0, ay: 430 });
      }
      if (s.t > 0.9) Object.assign(s, { phase: 'overview', t: 0, fade: 0 });
    }

    /* camera */
    const q = at(GEO[s.leg], s.dist);
    s.head += angleTo(s.head, q.head) * (1 - Math.exp(-5 * dt));
    const c = s.cam;
    let tg: { cx: number; cy: number; th: number; zoom: number; tilt: number; ay: number; rate: number };
    if (s.phase === 'overview' || s.phase === 'reset') {
      const b = GEO[s.leg].box;
      const zoom = Math.min(330 / (b.x1 - b.x0 + 200), 470 / (b.y1 - b.y0 + 200));
      tg = { cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2, th: 0, zoom, tilt: 0, ay: 440, rate: 3.2 };
    } else if (s.phase === 'drive') {
      tg = { cx: q.x, cy: q.y, th: s.head, zoom: 1.1, tilt: 54, ay: 650, rate: s.t < 1.2 ? 3 : 10 };
    } else {
      tg = { cx: q.x, cy: q.y, th: s.head, zoom: 1.75, tilt: 34, ay: 470, rate: 2.6 };
    }
    c.cx = approach(c.cx, tg.cx, tg.rate, dt);
    c.cy = approach(c.cy, tg.cy, tg.rate, dt);
    c.th += angleTo(c.th, tg.th) * (1 - Math.exp(-(s.phase === 'drive' ? 6 : 2.4) * dt));
    c.zoom = approach(c.zoom, tg.zoom, 2.4, dt);
    c.tilt = approach(c.tilt, tg.tilt, 2.4, dt);
    c.ay = approach(c.ay, tg.ay, 2.4, dt);

    s.panIdle += dt;
    if (!s.panning && s.panIdle > 2.6) {
      s.pan.x = approach(s.pan.x, 0, 4, dt);
      s.pan.y = approach(s.pan.y, 0, 4, dt);
    }
    if (!s.sheetDrag) {
      const h = s.phase === 'drive' || s.phase === 'overview' || s.phase === 'reset' ? (s.open ? SHEET.open : SHEET.drive) : s.phase === 'arrived' ? SHEET.arrived : s.phase === 'handover' ? 150 + s.bags.length * 62 + 76 : SHEET.delivered;
      s.sheet = approach(s.sheet, h, 9, dt);
    }
    render();
  });

  /* projection, the same maths as the CSS transform below */
  const c = s.cam;
  const ax = SW / 2 + s.pan.x;
  const ay = c.ay + s.pan.y;
  const th = (-c.th * Math.PI) / 180;
  const ti = (c.tilt * Math.PI) / 180;
  const project = (wx: number, wy: number) => {
    const dx = (wx - c.cx) * c.zoom;
    const dy = (wy - c.cy) * c.zoom;
    const x1 = dx * Math.cos(th) - dy * Math.sin(th);
    const y1 = dx * Math.sin(th) + dy * Math.cos(th);
    const z = y1 * Math.sin(ti);
    const k = P / (P - z);
    return { x: ax + x1 * k, y: ay + y1 * Math.cos(ti) * k, k };
  };

  const q = at(g, s.dist);
  const van = project(q.x, q.y);
  const remaining = g.total - s.dist;
  const mins = Math.max(1, Math.ceil(remaining / 260));
  const kmh = Math.round((s.speed / 300) * 52);
  const driving = s.phase === 'drive' || s.phase === 'overview' || s.phase === 'reset';

  /* turn banner */
  const lastSeg = q.i >= g.segs.length - 1;
  const tdir = turn(g, q.i);
  const toTurn = lastSeg ? remaining : g.segs[q.i].len - q.into;
  const then = !lastSeg && q.i < g.segs.length - 2 ? turn(g, q.i + 1) : 0;

  /* pointer: pan the map */
  const k = useRef(1);
  const drag = useRef({ x: 0, y: 0, px: 0, py: 0, moved: false });
  const mapDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, px: s.pan.x, py: s.pan.y, moved: false };
    s.panning = true;
  };
  const mapMove = (e: React.PointerEvent) => {
    if (!s.panning) return;
    const dx = (e.clientX - drag.current.x) / k.current;
    const dy = (e.clientY - drag.current.y) / k.current;
    if (Math.abs(dx) + Math.abs(dy) > 3) {
      drag.current.moved = true;
      user();
    }
    s.pan.x = clamp(drag.current.px + dx, -260, 260);
    s.pan.y = clamp(drag.current.py + dy, -360, 360);
    s.panIdle = 0;
    render();
  };
  const mapUp = () => {
    s.panning = false;
    s.panIdle = 0;
  };

  /* pointer: the sheet */
  const sh = useRef({ y: 0, h: 0, moved: false });
  const sheetDown = (e: React.PointerEvent) => {
    if (!driving) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    sh.current = { y: e.clientY, h: s.sheet, moved: false };
    s.sheetDrag = true;
  };
  const sheetMove = (e: React.PointerEvent) => {
    if (!s.sheetDrag) return;
    const dy = (e.clientY - sh.current.y) / k.current;
    if (Math.abs(dy) > 4) sh.current.moved = true;
    s.sheet = clamp(sh.current.h - dy, SHEET.drive, SHEET.open);
    render();
  };
  const sheetUp = () => {
    if (!s.sheetDrag) return;
    s.sheetDrag = false;
    user();
    s.open = sh.current.moved ? s.sheet > (SHEET.drive + SHEET.open) / 2 : !s.open;
    s.peek = 99;
    render();
  };

  /* pointer: slide to start */
  const sl = useRef({ x: 0, v: 0 });
  const thumbDown = (e: React.PointerEvent) => {
    if (s.phase !== 'arrived') return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    sl.current = { x: e.clientX, v: s.slider };
    s.grab = true;
    user();
  };
  const thumbMove = (e: React.PointerEvent) => {
    if (!s.grab) return;
    s.slider = clamp(sl.current.v + (e.clientX - sl.current.x) / k.current / 300);
    render();
  };
  const thumbUp = () => {
    if (!s.grab) return;
    s.grab = false;
    if (s.slider > 0.8) Object.assign(s, { slider: 1, phase: 'handover', t: 0 });
    else s.slider = 0;
    render();
  };

  const allBags = s.bags.every(Boolean);
  const chainFill = (i: number) => (i < leg.stop - 1 ? 1 : i === leg.stop - 1 ? (driving ? (s.phase === 'drive' ? s.dist / g.total : 0) : 1) : 0);

  return (
    <Stage bg={NAVY}>
      {(scale) => {
        k.current = scale;
        return (
          <div className="absolute inset-0 select-none overflow-hidden bg-[#F1F1EE]" onClick={(e) => e.stopPropagation()}>
            {/* map */}
            <div
              className="absolute inset-0"
              style={{ perspective: P, perspectiveOrigin: `${ax}px ${ay}px`, touchAction: 'pan-y', cursor: s.panning ? 'grabbing' : 'grab' }}
              onPointerDown={mapDown}
              onPointerMove={mapMove}
              onPointerUp={mapUp}
              onPointerCancel={mapUp}
            >
              <div
                className="absolute left-0 top-0"
                style={{
                  transformOrigin: '0 0',
                  transform: `translate(${ax}px, ${ay}px) rotateX(${c.tilt}deg) rotate(${-c.th}deg) scale(${c.zoom}) translate(${-c.cx}px, ${-c.cy}px)`,
                }}
              >
                <MapArt />
                <svg className="absolute" style={{ left: G0, top: G0, overflow: 'visible' }} width={G1 - G0} height={G1 - G0} viewBox={`${G0} ${G0} ${G1 - G0} ${G1 - G0}`}>
                  {/* geofence */}
                  <circle cx={leg.pts[leg.pts.length - 1][0]} cy={leg.pts[leg.pts.length - 1][1]} r={70} fill="rgba(27,42,140,0.08)" stroke="rgba(27,42,140,0.4)" strokeWidth={2} strokeDasharray="6 7" />
                  {!driving && (
                    <motion.circle
                      cx={leg.pts[leg.pts.length - 1][0]}
                      cy={leg.pts[leg.pts.length - 1][1]}
                      fill="none"
                      stroke={GREEN}
                      strokeWidth={4}
                      initial={{ r: 20, opacity: 0.9 }}
                      animate={{ r: 110, opacity: 0 }}
                      transition={{ duration: 1.7, repeat: Infinity, ease: 'easeOut' }}
                    />
                  )}
                  <path d={g.d} fill="none" stroke="#AEB6D6" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${s.dist} ${g.total + 10}`} />
                  <path d={g.d} fill="none" stroke="#fff" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`0 ${s.dist} ${s.drawn * remaining} ${g.total + 10}`} />
                  <path d={g.d} fill="none" stroke={NAVY} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`0 ${s.dist} ${s.drawn * remaining} ${g.total + 10}`} />
                </svg>
              </div>
            </div>

            {/* stop pins stand up off the tilted map */}
            {LEGS.map((l, i) => {
              const e = l.pts[l.pts.length - 1];
              const f = l.pts[l.pts.length - 2];
              const len = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1;
              /* the store sits on the right side of the street */
              const pp = project(e[0] - ((e[1] - f[1]) / len) * 58, e[1] + ((e[0] - f[0]) / len) * 58);
              const done = i < s.leg || (i === s.leg && (s.phase === 'handover' || s.phase === 'delivered'));
              const cur = i === s.leg;
              const sc = clamp(pp.k * (0.55 + c.zoom * 0.35), 0.5, 1.25);
              return (
                <div key={i} className="pointer-events-none absolute" style={{ left: pp.x, top: pp.y, transform: `translate(-50%, -100%) scale(${sc})`, transformOrigin: '50% 100%', opacity: cur || done ? 1 : 0.75 }}>
                  <div className="flex flex-col items-center">
                    <div className="mb-1.5 whitespace-nowrap rounded-full bg-white px-3 py-1 text-[13px] font-semibold text-[#0B1024] shadow-[0_4px_12px_rgba(11,16,36,0.18)]">{STOPS[l.stop].name}</div>
                    <div className="grid h-11 w-11 place-items-center rounded-[14px] border-[3px] border-white shadow-[0_6px_14px_rgba(11,16,36,0.3)]" style={{ background: done ? GREEN : cur ? NAVY : '#8A8FA8' }}>
                      {done ? <Check size={20} color="#fff" strokeWidth={3} /> : <Store size={19} color="#fff" />}
                    </div>
                    <div className="h-3 w-[3px] rounded-b bg-white" />
                  </div>
                </div>
              );
            })}

            {/* van */}
            <div className="pointer-events-none absolute" style={{ left: van.x, top: van.y, transform: `translate(-50%, -50%) scale(${clamp(0.7 + c.zoom * 0.25, 0.75, 1.2)})` }}>
              {s.phase === 'drive' && <span className="absolute left-1/2 top-1/2 h-[90px] w-[90px] -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-[#1B2A8C]/15" style={{ animationDuration: '2s' }} />}
              <div style={{ transform: `rotate(${s.head - c.th}deg)` }}>
                <Van />
              </div>
            </div>

            {/* fade for the loop */}
            {s.fade > 0 && <div className="pointer-events-none absolute inset-0 z-[40] bg-[#F1F1EE]" style={{ opacity: s.fade }} />}

            {/* status bar */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-[20] flex h-[42px] items-center justify-between px-8 text-[15px] font-semibold text-white" style={{ background: NAVY }}>
              <span>{stop.time}</span>
              <span className="h-[10px] w-[20px] rounded-[3px] border-2 border-white/90" />
            </div>

            {/* turn banner */}
            <div className="pointer-events-none absolute left-3 right-3 top-[50px] z-[20]">
              <div className="flex items-center gap-4 rounded-[22px] px-5 py-4 text-white shadow-[0_14px_30px_-12px_rgba(11,16,36,0.6)]" style={{ background: driving ? NAVY : GREEN, transition: 'background 0.4s' }}>
                <span className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-[14px] bg-white/12">
                  {!driving ? <Flag size={28} /> : s.phase !== 'drive' ? <Navigation size={26} /> : lastSeg ? <Flag size={28} /> : tdir > 0 ? <CornerUpRight size={30} strokeWidth={2.4} /> : tdir < 0 ? <CornerUpLeft size={30} strokeWidth={2.4} /> : <ArrowUp size={30} />}
                </span>
                <div className="min-w-0">
                  {s.phase === 'drive' ? (
                    <>
                      <div className="text-[28px] font-semibold leading-none tracking-[-0.02em] tabular-nums">{meters(toTurn)}</div>
                      <div className="mt-1.5 truncate text-[16px] text-white/80">{lastSeg ? `${stop.name} on the right` : `Turn ${tdir > 0 ? 'right' : 'left'} onto ${leg.streets[q.i + 1]}`}</div>
                    </>
                  ) : driving ? (
                    <>
                      <div className="text-[22px] font-semibold leading-tight">Route to {stop.name}</div>
                      <div className="mt-1 text-[15px] text-white/75">{(g.total / 1000).toFixed(1)} km · {Math.ceil(g.total / 260)} min · via {leg.streets[1]}</div>
                    </>
                  ) : (
                    <>
                      <div className="text-[22px] font-semibold leading-tight">{s.phase === 'delivered' ? 'Stop complete' : 'Inside the store zone'}</div>
                      <div className="mt-1 text-[15px] text-white/80">{stop.name} · {stop.time}</div>
                    </>
                  )}
                </div>
              </div>
              <AnimatePresence>
                {s.phase === 'drive' && then !== 0 && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="ms-3 mt-[-4px] inline-flex items-center gap-1.5 rounded-b-[14px] px-4 pb-2 pt-3 text-[14px] text-white" style={{ background: '#2B3FA8' }}>
                    Then {then > 0 ? <CornerUpRight size={16} /> : <CornerUpLeft size={16} />}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* speed + recenter */}
            {driving && (
              <div className="pointer-events-none absolute left-4 z-[20] grid h-[68px] w-[68px] place-items-center rounded-full bg-white text-center shadow-[0_8px_20px_-6px_rgba(11,16,36,0.35)]" style={{ bottom: s.sheet + 14 }}>
                <div>
                  <div className="text-[24px] font-semibold leading-none text-[#0B1024] tabular-nums">{kmh}</div>
                  <div className="text-[11px] text-[#6B7090]">km/h</div>
                </div>
              </div>
            )}
            {Math.abs(s.pan.x) + Math.abs(s.pan.y) > 8 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  s.panIdle = 99;
                }}
                className="absolute right-4 z-[20] flex h-[48px] items-center gap-2 rounded-full bg-white px-4 text-[15px] font-medium text-[#1B2A8C] shadow-[0_8px_20px_-6px_rgba(11,16,36,0.35)]"
                style={{ bottom: s.sheet + 18 }}
              >
                <LocateFixed size={18} /> Re-center
              </button>
            )}

            {/* sheet */}
            <div className="absolute inset-x-0 bottom-0 z-[30] overflow-hidden rounded-t-[30px] bg-white" style={{ height: s.sheet, boxShadow: '0 -12px 34px -12px rgba(11,16,36,0.3)' }}>
              {driving ? (
                <>
                  <div
                    className="cursor-grab px-6 pb-3 pt-3"
                    style={{ touchAction: 'none' }}
                    onPointerDown={sheetDown}
                    onPointerMove={sheetMove}
                    onPointerUp={sheetUp}
                    onPointerCancel={sheetUp}
                  >
                    <div className="mx-auto mb-4 h-[5px] w-11 rounded-full bg-[#DADCE6]" />
                    <div className="flex items-end justify-between">
                      <div>
                        <div className="text-[34px] font-semibold leading-none tracking-[-0.02em] tabular-nums" style={{ color: GREEN }}>
                          {mins} min
                        </div>
                        <div className="mt-2 text-[15px] text-[#6B7090] tabular-nums">
                          {(remaining / 1000).toFixed(1)} km · arrive {stop.time}
                        </div>
                      </div>
                      <div className="text-end">
                        <div className="text-[13px] text-[#6B7090]">Stop {leg.stop + 1} of 6</div>
                        <div className="text-[16px] font-semibold text-[#0B1024]">{stop.name}</div>
                      </div>
                    </div>
                    {/* chain, folded */}
                    <div className="relative mt-5 flex items-center justify-between">
                      <div className="absolute inset-x-3 top-1/2 h-[4px] -translate-y-1/2 rounded-full" style={{ background: LINE }} />
                      <div className="absolute left-3 top-1/2 h-[4px] -translate-y-1/2 rounded-full" style={{ background: GREEN, width: `calc((100% - 24px) * ${(leg.stop - 1 + chainFill(leg.stop - 1)) / 5})`, transition: 'width 0.1s linear' }} />
                      {STOPS.map((x, i) => {
                        const done = i < leg.stop;
                        const cur = i === leg.stop;
                        return (
                          <span key={x.name} className="relative z-[1] grid h-6 w-6 place-items-center rounded-full" style={{ background: done ? GREEN : cur ? NAVY : '#fff', boxShadow: done || cur ? '0 0 0 3px #fff' : 'inset 0 0 0 2.5px #CBD0E4, 0 0 0 3px #fff' }}>
                            {done && <Check size={13} color="#fff" strokeWidth={3.2} />}
                            {cur && <span className="h-2 w-2 rounded-full bg-white" />}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  {/* chain, unfolded */}
                  <div className="px-6 pt-4">
                    <div className="mb-3 flex items-baseline justify-between border-t pt-4" style={{ borderColor: LINE }}>
                      <span className="text-[19px] font-semibold text-[#0B1024]">Today’s route</span>
                      <span className="text-[14px] text-[#6B7090]">{leg.stop} of 6 done</span>
                    </div>
                    {STOPS.map((x, i) => {
                      const done = i < leg.stop;
                      const cur = i === leg.stop;
                      return (
                        <div key={x.name} className="relative flex gap-4" style={{ height: 62 }}>
                          {i < STOPS.length - 1 && (
                            <div className="absolute left-[11px] top-[28px] h-[36px] w-[3px] overflow-hidden rounded" style={{ background: LINE }}>
                              <div className="w-full rounded" style={{ height: `${chainFill(i) * 100}%`, background: i < leg.stop - 1 ? GREEN : NAVY }} />
                            </div>
                          )}
                          <span className="relative z-[1] mt-[3px] grid h-6 w-6 shrink-0 place-items-center rounded-full" style={{ background: done ? GREEN : cur ? NAVY : '#fff', boxShadow: done || cur ? 'none' : 'inset 0 0 0 2.5px #CBD0E4' }}>
                            {done && <Check size={13} color="#fff" strokeWidth={3.2} />}
                            {cur && <span className="h-2 w-2 rounded-full bg-white" />}
                            {cur && <span className="absolute inset-[-7px] animate-ping rounded-full bg-[#1B2A8C]/20" style={{ animationDuration: '1.8s' }} />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="truncate text-[16px] font-medium" style={{ color: i > leg.stop ? MUTED : INK }}>
                                {x.name}
                              </span>
                              <span className="shrink-0 text-[14px] tabular-nums" style={{ color: cur ? NAVY : MUTED, fontWeight: cur ? 600 : 400 }}>
                                {cur ? `${mins} min` : x.time}
                              </span>
                            </div>
                            <div className="truncate text-[13.5px] text-[#8A8FA8]">{done ? `Delivered · ${x.time}` : x.note}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : s.phase === 'arrived' ? (
                <div className="px-6 pt-6">
                  <div className="text-[28px] font-semibold tracking-[-0.02em] text-[#0B1024]">You’ve arrived</div>
                  <div className="mt-1 text-[15px] text-[#6B7090]">
                    {stop.name} · {stop.note}
                  </div>
                  <div className="relative mt-6 h-[68px] overflow-hidden rounded-full" style={{ background: NAVY }}>
                    <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: 68 + s.slider * 324, background: '#2B3FA8' }} />
                    <span className="absolute inset-0 grid place-items-center ps-12 text-[17px] font-medium text-white" style={{ opacity: 1 - s.slider * 1.5 }}>
                      Slide to start drop off
                    </span>
                    <span
                      onPointerDown={thumbDown}
                      onPointerMove={thumbMove}
                      onPointerUp={thumbUp}
                      onPointerCancel={thumbUp}
                      className="absolute top-[4px] grid h-[60px] w-[60px] place-items-center rounded-full"
                      style={{ left: 4 + s.slider * 324, background: YELLOW, touchAction: 'none', cursor: s.grab ? 'grabbing' : 'grab' }}
                    >
                      <Navigation size={24} color={NAVY} fill={NAVY} style={{ transform: 'rotate(90deg)' }} />
                    </span>
                  </div>
                </div>
              ) : s.phase === 'handover' ? (
                <div className="px-6 pt-6">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[26px] font-semibold tracking-[-0.02em] text-[#0B1024]">Hand over {s.bags.length} bags</span>
                    <span className="text-[15px] text-[#6B7090] tabular-nums">
                      {s.bags.filter(Boolean).length}/{s.bags.length}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-col gap-2">
                    {leg.bags.map((b, i) => (
                      <button
                        key={b}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          user();
                          s.bags[i] = !s.bags[i];
                          render();
                        }}
                        className="flex h-[54px] items-center gap-3 rounded-[16px] px-4 text-start text-[16px] transition-colors"
                        style={{ background: s.bags[i] ? '#E7F5EC' : '#F4F5F9', color: INK }}
                      >
                        <motion.span className="grid h-7 w-7 place-items-center rounded-[8px]" animate={{ background: s.bags[i] ? GREEN : '#fff', scale: s.bags[i] ? [1, 1.18, 1] : 1 }} style={{ boxShadow: s.bags[i] ? 'none' : 'inset 0 0 0 2px #CBD0E4' }}>
                          {s.bags[i] && <Check size={16} color="#fff" strokeWidth={3.2} />}
                        </motion.span>
                        {b}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!allBags) return;
                      user();
                      Object.assign(s, { phase: 'delivered', t: 0 });
                    }}
                    className="mt-4 h-[56px] w-full rounded-full text-[17px] font-semibold transition-colors"
                    style={{ background: allBags ? NAVY : '#E3E6F2', color: allBags ? '#fff' : '#9AA0BA' }}
                  >
                    Confirm drop off
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-5 px-6 pt-8">
                  <svg width={72} height={72} viewBox="0 0 72 72" className="shrink-0">
                    <motion.circle cx={36} cy={36} r={34} fill={GREEN} initial={{ scale: 0.3 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 15 }} style={{ transformOrigin: '36px 36px' }} />
                    <motion.path d="M22 37 L32 47 L51 27" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, delay: 0.2 }} />
                  </svg>
                  <div>
                    <div className="text-[26px] font-semibold tracking-[-0.02em] text-[#0B1024]">Delivered · {stop.time}</div>
                    <div className="mt-1 text-[15px] text-[#6B7090]">{next ? `Next: ${next.name} · ${next.time}` : 'Last stop today'}</div>
                  </div>
                </div>
              )}
            </div>

            <Finger at={s.finger} press={s.press} />
          </div>
        );
      }}
    </Stage>
  );
}
