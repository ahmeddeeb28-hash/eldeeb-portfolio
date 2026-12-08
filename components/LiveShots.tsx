import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronLeft, Leaf, Minus, Plus, Star } from 'lucide-react';

/* ── Live shots ───────────────────────────────────────
   Two coded scenes for the Shots row. They play on their own and
   take over when you touch them.
   Route (Launchpad): the van drives the real map to the next stop,
   the ETA counts down, the stop chain fills in, then you slide to
   start the drop off. Drag the map to move the van yourself.
   Basket (fresh): items get added from the store card, fly into the
   basket, and the free delivery goal fills up. Tap + or − to try.
   Everything is laid out on a 1200 x 900 stage and scaled to fit. */

const C = '/images/case-studies/hooks/courier/';
const F = '/images/case-studies/hooks/fresh/';
const W = 1200;
const H = 900;
/* the phone on the stage */
const PX = 420;
const PY = 58;
const PW = 360;
const PK = PW / 440; // phone content is drawn at 440 x 956
const FONT = 'Inter, system-ui, sans-serif';

type LiveProps = { playing: boolean; still?: boolean };

function useStageScale() {
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => setS(el.clientWidth / W);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, s] as const;
}

function Stage({ bg, scale, stageRef, children }: { bg: string; scale: number; stageRef: React.RefObject<HTMLDivElement | null>; children: React.ReactNode }) {
  return (
    <div ref={stageRef} className="absolute inset-0 overflow-hidden" style={{ background: bg, fontFamily: FONT }}>
      {scale > 0 && (
        <div className="absolute left-0 top-0" style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
          {children}
        </div>
      )}
    </div>
  );
}

function PhoneShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="absolute overflow-hidden bg-white"
      style={{
        left: PX,
        top: PY,
        width: PW,
        height: PW * (956 / 440),
        borderRadius: '14% / 6.5%',
        boxShadow: '0 0 0 9px #0A0C0F, 0 0 0 10px #5E6167, 0 50px 90px -30px rgba(0,0,0,0.55)',
      }}
    >
      <div className="absolute left-0 top-0" style={{ width: 440, height: 956, transform: `scale(${PK})`, transformOrigin: '0 0' }}>
        {children}
      </div>
    </div>
  );
}

/* a frame clock that only runs while playing */
function useFrames(playing: boolean, step: (dt: number) => void) {
  const fn = useRef(step);
  fn.current = step;
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      fn.current(dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (p: number) => p * p * (3 - 2 * p);

function Hint({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <div
      className="absolute rounded-full px-5 py-2.5 text-[17px]"
      style={{
        right: 64,
        bottom: 56,
        background: dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
        color: dark ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.6)',
      }}
    >
      {children}
    </div>
  );
}

/* ═════════════ Launchpad: live route ═════════════ */

const NAVY = '#1B2A8C';
const YELLOW = '#F5B800';
const GREEN = '#2DA562';

const STOPS = [
  { name: 'Al Nady Bakery', time: '09:40' },
  { name: 'Zeera Cafe', time: '10:05' },
  { name: 'The Vegan Kitchen', time: '10:30' },
  { name: 'Hayat Grocery', time: '11:03' },
  { name: 'Nour Pharmacy', time: '11:25' },
  { name: 'Olympic Center', time: '11:50' },
];
const FIRST = 2;
const LAST = 4;

/* the drive, on the map's own streets (phone coordinates) */
const ROUTE = 'M288 674 L255 625 L175 507 L298 435 L420 368 L404 329 L395 292';
const STORE = { x: 395, y: 292 };
const DRIVE = 8;
const WAIT = 2.2;
const SLIDE = 0.8;
const DONE = 2.6;
const TRACK = 360; // slider track width in phone units

type Phase = 'drive' | 'arrived' | 'sliding' | 'done';

export function LiveRoute({ playing, still }: LiveProps) {
  const [stageRef, scale] = useStageScale();
  const [, render] = useReducer((x: number) => x + 1, 0);
  const st = useRef({ phase: 'drive' as Phase, p: still ? 0.55 : 0, t: 0, c: 3, slider: 0, grab: false, scrub: false });
  const path = useRef<SVGPathElement>(null);
  const [len, setLen] = useState(0);
  useLayoutEffect(() => setLen(path.current?.getTotalLength() ?? 0), [scale]);

  useFrames(playing, (dt) => {
    const s = st.current;
    if (s.phase === 'drive') {
      if (!s.scrub) s.p += dt / DRIVE;
      if (s.p >= 1) Object.assign(s, { p: 1, phase: 'arrived', t: 0 });
    } else if (s.phase === 'arrived') {
      s.t += dt;
      if (!s.grab && s.t > WAIT) s.phase = 'sliding';
    } else if (s.phase === 'sliding') {
      s.slider += dt / SLIDE;
      if (s.slider >= 1) Object.assign(s, { slider: 1, phase: 'done', t: 0 });
    } else {
      s.t += dt;
      if (s.t > DONE) Object.assign(s, { phase: 'drive', p: 0, t: 0, slider: 0, c: s.c >= LAST ? FIRST : s.c + 1 });
    }
    render();
  });

  const s = st.current;
  const q = smooth(clamp(s.p));
  const mins = Math.max(1, Math.ceil(6 * (1 - q)));
  const km = (1.2 * (1 - q)).toFixed(1);
  const stop = STOPS[s.c];
  const next = STOPS[s.c + 1];
  const here = s.phase !== 'drive';

  let van = { x: 288, y: 674, flip: false };
  if (path.current && len) {
    const a = path.current.getPointAtLength(q * len);
    const b = path.current.getPointAtLength(Math.min(len, q * len + 2));
    van = { x: a.x, y: a.y, flip: b.x - a.x > 0.3 };
  }

  /* drag the map to move the van */
  const k = scale * PK;
  const drag = useRef({ x: 0, p: 0 });
  const mapDown = (e: React.PointerEvent) => {
    if (s.phase !== 'drive') return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, p: s.p };
    s.scrub = true;
  };
  const mapMove = (e: React.PointerEvent) => {
    if (!s.scrub || !k) return;
    s.p = clamp(drag.current.p + (e.clientX - drag.current.x) / k / 320);
    if (s.p >= 1) Object.assign(s, { p: 1, phase: 'arrived', t: 0, scrub: false });
    render();
  };
  const mapUp = () => {
    s.scrub = false;
  };

  /* slide to start drop off */
  const slide = useRef({ x: 0, v: 0 });
  const thumbDown = (e: React.PointerEvent) => {
    if (s.phase !== 'arrived') return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    slide.current = { x: e.clientX, v: s.slider };
    s.grab = true;
  };
  const thumbMove = (e: React.PointerEvent) => {
    if (!s.grab || !k) return;
    s.slider = clamp(slide.current.v + (e.clientX - slide.current.x) / k / (TRACK - 64));
    render();
  };
  const thumbUp = () => {
    if (!s.grab) return;
    s.grab = false;
    if (s.slider > 0.8) Object.assign(s, { slider: 1, phase: 'done', t: 0 });
    else Object.assign(s, { slider: 0, t: 0 });
    render();
  };

  return (
    <Stage bg={NAVY} scale={scale} stageRef={stageRef}>
      {/* chain view */}
      <div className="absolute rounded-[28px] bg-white p-7" style={{ left: 60, top: 96, width: 316, boxShadow: '0 30px 60px -30px rgba(0,0,0,0.5)' }}>
        <div className="text-[22px] font-semibold tracking-[-0.01em] text-[#0B1024]">Today’s route</div>
        <div className="mb-5 mt-1 text-[16px] text-[#6B7090]">
          Stop {s.c + 1} of {STOPS.length}
        </div>
        {STOPS.map((x, i) => {
          const done = i < s.c || (i === s.c && s.phase === 'done');
          const cur = i === s.c && s.phase !== 'done';
          /* the link into the current stop fills as the van drives */
          const fill = i < s.c - 1 ? 1 : i === s.c - 1 ? q : 0;
          return (
            <div key={x.name} className="relative flex items-start gap-4" style={{ height: i === STOPS.length - 1 ? 40 : 64 }}>
              {i < STOPS.length - 1 && (
                <div className="absolute left-[11px] top-[28px] w-[3px] overflow-hidden rounded bg-[#E3E6F2]" style={{ height: 36 }}>
                  <div className="w-full rounded" style={{ height: `${fill * 100}%`, background: i < s.c - 1 ? GREEN : NAVY }} />
                </div>
              )}
              <span
                className="relative z-[1] mt-[2px] grid h-6 w-6 shrink-0 place-items-center rounded-full"
                style={{
                  background: done ? GREEN : cur ? NAVY : '#fff',
                  boxShadow: done || cur ? 'none' : 'inset 0 0 0 2px #CBD0E4',
                }}
              >
                {done && <Check size={14} color="#fff" strokeWidth={3} />}
                {cur && <span className="h-2 w-2 rounded-full bg-white" />}
                {cur && <span className="absolute inset-[-6px] animate-ping rounded-full" style={{ background: 'rgba(27,42,140,0.25)', animationDuration: '1.8s' }} />}
              </span>
              <div className="min-w-0">
                <div className="truncate text-[17px] font-medium" style={{ color: i > s.c ? '#6B7090' : '#0B1024' }}>
                  {x.name}
                </div>
                <div className="text-[14px] text-[#8A8FA8]">
                  {cur ? (here ? `Arrived · ${x.time}` : `${mins} min away`) : done ? `Dropped off · ${x.time}` : x.time}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ETA widget */}
      <div className="absolute rounded-[28px] bg-white p-7" style={{ left: 836, top: 150, width: 300, boxShadow: '0 30px 60px -30px rgba(0,0,0,0.5)' }}>
        {s.phase === 'drive' ? (
          <>
            <div className="text-[16px] text-[#6B7090]">Arriving in</div>
            <div className="mt-1 text-[56px] font-semibold leading-none tracking-[-0.03em] text-[#0B1024] tabular-nums">
              {mins} <span className="text-[26px] font-medium text-[#6B7090]">min</span>
            </div>
            <div className="mt-3 text-[16px] text-[#6B7090] tabular-nums">{km} km left · {stop.time}</div>
          </>
        ) : s.phase === 'done' ? (
          <>
            <img src={C + 'check.webp'} alt="" className="h-14 w-14" draggable={false} />
            <div className="mt-3 text-[30px] font-semibold tracking-[-0.02em] text-[#0B1024]">Dropped off</div>
            <div className="mt-1 text-[16px] text-[#6B7090]">{next ? `Next: ${next.name}` : 'Route done'}</div>
          </>
        ) : (
          <>
            <div className="text-[16px] text-[#6B7090]">Geofence</div>
            <div className="mt-1 text-[40px] font-semibold leading-tight tracking-[-0.02em]" style={{ color: GREEN }}>
              Arrived
            </div>
            <div className="mt-2 text-[16px] text-[#6B7090]">Inside the store zone · {stop.time}</div>
          </>
        )}
        <div className="mt-6 h-[6px] overflow-hidden rounded-full bg-[#E3E6F2]">
          <div className="h-full rounded-full" style={{ width: `${(s.phase === 'drive' ? q : 1) * 100}%`, background: s.phase === 'drive' ? NAVY : GREEN }} />
        </div>
      </div>

      <PhoneShell>
        {/* map, draggable */}
        <div
          className="absolute inset-0"
          style={{ touchAction: 'pan-y', cursor: s.phase === 'drive' ? (s.scrub ? 'grabbing' : 'grab') : 'default' }}
          onPointerDown={mapDown}
          onPointerMove={mapMove}
          onPointerUp={mapUp}
          onPointerCancel={mapUp}
          onClick={(e) => e.stopPropagation()}
        >
          <img src={C + 'map.webp'} alt="" draggable={false} className="pointer-events-none absolute left-0 w-[440px] select-none" style={{ top: 90 }} />
          <svg className="pointer-events-none absolute inset-0" width={440} height={956} viewBox="0 0 440 956">
            {/* geofence */}
            <circle cx={STORE.x} cy={STORE.y} r={52} fill="rgba(27,42,140,0.1)" stroke="rgba(27,42,140,0.35)" strokeWidth={1.5} strokeDasharray="4 5" />
            {here && (
              <motion.circle
                cx={STORE.x}
                cy={STORE.y}
                fill="none"
                stroke={GREEN}
                strokeWidth={3}
                initial={{ r: 20, opacity: 0.9 }}
                animate={{ r: 70, opacity: 0 }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
              />
            )}
            {/* travelled and remaining route */}
            <path d={ROUTE} fill="none" stroke="rgba(27,42,140,0.25)" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            <path ref={path} d={ROUTE} fill="none" stroke="#fff" strokeWidth={0} />
            {len > 0 && (
              <>
                <path d={ROUTE} fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`0 ${q * len} ${len}`} />
                <path d={ROUTE} fill="none" stroke={NAVY} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`0 ${q * len} ${len}`} />
              </>
            )}
            <circle cx={288} cy={674} r={7} fill="#fff" stroke={NAVY} strokeWidth={3} />
          </svg>
          {/* store */}
          <div className="pointer-events-none absolute grid h-[58px] w-[58px] place-items-center rounded-full bg-white" style={{ left: STORE.x - 29, top: STORE.y - 80, boxShadow: '0 8px 18px rgba(11,16,36,0.25)' }}>
            <img src={C + 'store.webp'} alt="" className="h-[42px] w-[42px]" draggable={false} />
            <span className="absolute -bottom-[7px] left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 bg-white" />
          </div>
          {/* van */}
          <div className="pointer-events-none absolute" style={{ left: van.x - 31, top: van.y - 46 }}>
            <span className="absolute left-1/2 top-[44px] h-[10px] w-[46px] -translate-x-1/2 rounded-[50%] bg-black/20 blur-[2px]" />
            <img
              src={C + 'van.webp'}
              alt=""
              draggable={false}
              className="relative h-auto w-[62px]"
              style={{ transform: `scaleX(${van.flip ? -1 : 1})`, transition: 'transform 0.25s' }}
            />
          </div>
        </div>

        {/* status bar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[40px] items-center justify-between bg-white px-8 text-[15px] font-semibold text-[#0B1024]">
          <span>{stop.time}</span>
          <span className="flex gap-1">
            <span className="h-[10px] w-[18px] rounded-[3px] border-2 border-[#0B1024]" />
          </span>
        </div>

        {/* order header */}
        <div className="pointer-events-none absolute left-4 right-4 top-[52px] rounded-[22px] bg-white px-5 pt-4" style={{ boxShadow: '0 10px 24px -8px rgba(11,16,36,0.25)' }}>
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#F1F2F7]">
              <ChevronLeft size={18} color="#0B1024" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] text-[#6B7090]">Stop {s.c + 1} · Go to customer</div>
              <div className="truncate text-[19px] font-semibold tracking-[-0.01em] text-[#0B1024]">{stop.name}</div>
            </div>
          </div>
          <div className="mt-3 flex gap-6 text-[15px]">
            {['Delivery', 'Cart', 'Payment'].map((t, i) => (
              <span key={t} className="pb-3" style={{ color: i === 0 ? NAVY : '#8A8FA8', fontWeight: i === 0 ? 600 : 400, borderBottom: i === 0 ? `3px solid ${NAVY}` : '3px solid transparent' }}>
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* bottom sheet */}
        <div className="absolute inset-x-0 bottom-0 h-[236px] rounded-t-[28px] bg-white px-6 pt-3" style={{ boxShadow: '0 -10px 30px -10px rgba(11,16,36,0.25)' }}>
          <div className="mx-auto mb-4 h-[5px] w-10 rounded-full bg-[#DADCE6]" />
          <AnimatePresence mode="wait" initial={false}>
            {s.phase === 'drive' && (
              <motion.div key="drive" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-[14px] text-[#6B7090]">On the way</div>
                    <div className="text-[32px] font-semibold tracking-[-0.02em] text-[#0B1024] tabular-nums">
                      {mins} min <span className="text-[20px] font-normal text-[#6B7090]">· {km} km</span>
                    </div>
                  </div>
                  <div className="pb-1.5 text-[14px] text-[#6B7090]">Arrive {stop.time}</div>
                </div>
                <div className="relative mt-5 h-2 rounded-full bg-[#E3E6F2]">
                  <div className="h-full rounded-full" style={{ width: `${q * 100}%`, background: NAVY }} />
                  <img src={C + 'van.webp'} alt="" draggable={false} className="absolute top-1/2 w-[38px] -translate-y-[62%]" style={{ left: `calc(${q * 100}% - 19px)`, transform: 'scaleX(-1)' }} />
                </div>
                <div className="mt-6 flex gap-3">
                  <span className="grid h-[50px] flex-1 place-items-center rounded-full bg-[#F1F2F7] text-[15px] font-medium text-[#0B1024]">Call store</span>
                  <span className="grid h-[50px] flex-1 place-items-center rounded-full text-[15px] font-medium text-[#D9483B]" style={{ boxShadow: 'inset 0 0 0 1.5px #F0C4BF' }}>
                    Running late
                  </span>
                </div>
              </motion.div>
            )}
            {(s.phase === 'arrived' || s.phase === 'sliding') && (
              <motion.div key="arrived" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                <div className="text-[28px] font-semibold tracking-[-0.02em] text-[#0B1024]">You’ve arrived</div>
                <div className="mt-1 text-[15px] text-[#6B7090]">
                  {stop.time} · {stop.name}
                </div>
                <div className="relative mt-6 h-[64px] overflow-hidden rounded-full" style={{ width: TRACK + 32, background: NAVY }}>
                  <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: 64 + s.slider * (TRACK + 32 - 64), background: '#2B3FA8' }} />
                  <span className="absolute inset-0 grid place-items-center ps-10 text-[16px] font-medium text-white" style={{ opacity: 1 - s.slider * 1.4 }}>
                    Slide to start drop off
                  </span>
                  <span
                    onPointerDown={thumbDown}
                    onPointerMove={thumbMove}
                    onPointerUp={thumbUp}
                    onPointerCancel={thumbUp}
                    onClick={(e) => e.stopPropagation()}
                    className="absolute top-1 grid h-14 w-14 place-items-center rounded-full"
                    style={{ left: 4 + s.slider * (TRACK + 32 - 64), background: YELLOW, touchAction: 'none', cursor: s.grab ? 'grabbing' : 'grab' }}
                  >
                    <ArrowRight size={24} color={NAVY} strokeWidth={2.5} />
                  </span>
                </div>
              </motion.div>
            )}
            {s.phase === 'done' && (
              <motion.div key="done" className="flex items-center gap-4 pt-3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                <motion.img src={C + 'check.webp'} alt="" draggable={false} className="h-16 w-16" initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 16 }} />
                <div>
                  <div className="text-[26px] font-semibold tracking-[-0.02em] text-[#0B1024]">Drop off started</div>
                  <div className="mt-1 text-[15px] text-[#6B7090]">{next ? `Next: ${next.name} · ${next.time}` : 'Last stop today'}</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </PhoneShell>

      <Hint dark>Drag the map, then slide to drop off</Hint>
    </Stage>
  );
}

/* ═════════════ fresh: live basket ═════════════ */

const FG = '#1E5B3C';
const FG2 = '#0F7D53';
const SALE = '#E0483E';
const GOAL = 15;
const FEE = 2.99;

type Product = { id: string; name: string; price: number; was?: number; img: string; note: string };
const PRODUCTS: Product[] = [
  { id: 'coffee', name: 'Flat white', price: 3.2, img: F + 'p-coffee', note: 'Oat milk' },
  { id: 'pizza', name: 'Margherita slice', price: 4.5, was: 5.2, img: F + 'p-pizza', note: 'Wood fired' },
  { id: 'salad', name: 'Garden bowl', price: 5.8, img: F + 'p-salad', note: 'Chef’s pick' },
  { id: 'pasta', name: 'Pomodoro pasta', price: 6.4, img: F + 'p-pasta', note: 'Serves 1' },
];
/* where each + button sits on the phone screen */
const CELL = PRODUCTS.map((_, i) => {
  const x = 16 + (i % 2) * 212;
  const y = 316 + Math.floor(i / 2) * 270;
  return { x, y, bx: x + 196 - 32, by: y + 150 - 32 };
});
const PILL = { x: 220, y: 902 };
/* the demo: who gets tapped and when */
const TAPS = [
  { at: 1.3, id: 0 },
  { at: 2.7, id: 1 },
  { at: 4.1, id: 2 },
  { at: 5.5, id: 0 },
];
const LOOP = 10.5;

const money = (v: number) => `$${v.toFixed(2)}`;

export function LiveBasket({ playing, still }: LiveProps) {
  const [stageRef, scale] = useStageScale();
  const [qty, setQty] = useState<number[]>(still ? [1, 1, 1, 0] : [0, 0, 0, 0]);
  const [flies, setFlies] = useState<{ key: number; i: number }[]>([]);
  const [tap, setTap] = useState(-1);
  const [finger, setFinger] = useState<number | null>(null);
  const clock = useRef({ t: 0, done: 0, auto: !still });
  const fly = useRef(0);

  const add = (i: number, d: number) => {
    setQty((q) => q.map((v, j) => (j === i ? Math.max(0, v + d) : v)));
    if (d > 0) setFlies((f) => [...f, { key: ++fly.current, i }]);
  };

  useFrames(playing, (dt) => {
    const c = clock.current;
    if (!c.auto) return;
    c.t += dt;
    const nx = TAPS[c.done];
    setFinger(nx && c.t > nx.at - 0.7 ? nx.id : c.t < TAPS[TAPS.length - 1].at + 0.8 && c.done > 0 ? TAPS[c.done - 1].id : null);
    if (nx && c.t >= nx.at) {
      c.done += 1;
      add(nx.id, 1);
      setTap(nx.id);
      window.setTimeout(() => setTap(-1), 170);
    }
    if (c.t > LOOP) {
      c.t = 0;
      c.done = 0;
      setQty([0, 0, 0, 0]);
      setFinger(null);
    }
  });

  const user = (i: number, d: number) => (e: React.MouseEvent) => {
    e.stopPropagation();
    clock.current.auto = false;
    setFinger(null);
    add(i, d);
  };

  const total = qty.reduce((a, v, i) => a + v * PRODUCTS[i].price, 0);
  const count = qty.reduce((a, v) => a + v, 0);
  const left = Math.max(0, GOAL - total);
  const unlocked = total >= GOAL;
  const ring = 2 * Math.PI * 54;

  return (
    <Stage bg="#EFE9DC" scale={scale} stageRef={stageRef}>
      {/* basket widget */}
      <div className="absolute rounded-[28px] bg-white p-7" style={{ left: 60, top: 110, width: 316, boxShadow: '0 30px 60px -34px rgba(30,40,20,0.35)' }}>
        <div className="flex items-baseline justify-between">
          <div className="text-[22px] font-semibold tracking-[-0.01em] text-[#121614]">Your basket</div>
          <div className="text-[16px] text-[#6F746F] tabular-nums">{count} items</div>
        </div>
        <div className="mt-5 flex min-h-[248px] flex-col gap-3">
          <AnimatePresence initial={false}>
            {count === 0 && (
              <motion.div key="empty" className="py-10 text-center text-[16px] text-[#9AA09A]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                Nothing here yet
              </motion.div>
            )}
            {PRODUCTS.map((p, i) =>
              qty[i] > 0 ? (
                <motion.div
                  key={p.id}
                  layout
                  className="flex items-center gap-3 rounded-[16px] bg-[#F6F3EC] p-2.5 pe-4"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.35 }}
                >
                  <img src={p.img + '.webp'} alt="" draggable={false} className="h-11 w-11 object-contain" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[16px] font-medium text-[#121614]">{p.name}</div>
                    <div className="text-[14px] text-[#6F746F] tabular-nums">× {qty[i]}</div>
                  </div>
                  <div className="text-[16px] font-medium text-[#121614] tabular-nums">{money(p.price * qty[i])}</div>
                </motion.div>
              ) : null,
            )}
          </AnimatePresence>
        </div>
        <div className="mt-4 flex items-baseline justify-between border-t border-[#EEEAE0] pt-4">
          <span className="text-[16px] text-[#6F746F]">Subtotal</span>
          <span className="text-[22px] font-semibold text-[#121614] tabular-nums">{money(total)}</span>
        </div>
      </div>

      {/* delivery goal widget */}
      <div className="absolute rounded-[28px] p-7" style={{ left: 836, top: 170, width: 300, background: unlocked ? FG : '#fff', transition: 'background 0.5s', boxShadow: '0 30px 60px -34px rgba(30,40,20,0.35)' }}>
        <div className="flex items-center gap-5">
          <svg width={124} height={124} viewBox="0 0 124 124" className="shrink-0 -rotate-90">
            <circle cx={62} cy={62} r={54} fill="none" stroke={unlocked ? 'rgba(255,255,255,0.18)' : '#EEF2EE'} strokeWidth={11} />
            <circle
              cx={62}
              cy={62}
              r={54}
              fill="none"
              stroke={unlocked ? '#fff' : FG2}
              strokeWidth={11}
              strokeLinecap="round"
              strokeDasharray={ring}
              strokeDashoffset={ring * (1 - Math.min(1, total / GOAL))}
              style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(.22,1,.36,1)' }}
            />
          </svg>
          <div>
            <div className="text-[15px]" style={{ color: unlocked ? 'rgba(255,255,255,0.7)' : '#6F746F' }}>
              Delivery fee
            </div>
            <div className="text-[34px] font-semibold leading-tight tracking-[-0.02em]" style={{ color: unlocked ? '#fff' : '#121614' }}>
              {unlocked ? 'Free' : money(FEE)}
            </div>
            {unlocked && <div className="text-[15px] text-white/60 line-through tabular-nums">{money(FEE)}</div>}
          </div>
        </div>
        <div className="mt-5 text-[17px] leading-snug" style={{ color: unlocked ? '#fff' : '#3B403B' }}>
          {unlocked ? 'Free delivery unlocked' : total === 0 ? `Free delivery over ${money(GOAL)}` : `${money(left)} more for free delivery`}
        </div>
      </div>

      <PhoneShell>
        <div className="absolute inset-0 bg-[#FBFAF6]">
          {/* status + header */}
          <div className="flex h-[44px] items-center justify-between px-8 text-[15px] font-semibold text-[#121614]">
            <span>9:41</span>
            <span className="h-[10px] w-[18px] rounded-[3px] border-2 border-[#121614]" />
          </div>
          <div className="flex items-center gap-3 px-4 pt-2">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.08)]">
              <ChevronLeft size={18} />
            </span>
          </div>
          <div className="flex items-center gap-3.5 px-5 pt-4">
            <span className="grid h-[54px] w-[54px] place-items-center rounded-full" style={{ background: FG2 }}>
              <Leaf size={26} color="#fff" fill="#fff" strokeWidth={1.5} />
            </span>
            <div>
              <div className="text-[23px] font-semibold tracking-[-0.02em] text-[#121614]">fresh Market</div>
              <div className="flex items-center gap-1.5 text-[14px] text-[#6F746F]">
                12 min · Mercer St · <Star size={13} fill="#F2B33D" color="#F2B33D" /> 4.9
              </div>
            </div>
          </div>
          {/* aisles */}
          <div className="mt-5 flex gap-2 px-5 text-[14px]">
            {['Ready to eat', 'Bakery', 'Drinks', 'Fruit'].map((t, i) => (
              <span key={t} className="whitespace-nowrap rounded-full px-4 py-2" style={{ background: i === 0 ? FG : '#fff', color: i === 0 ? '#fff' : '#3B403B', boxShadow: i === 0 ? 'none' : 'inset 0 0 0 1px #E8E4DA' }}>
                {t}
              </span>
            ))}
          </div>
          {/* goal bar */}
          <div className="mx-4 mt-4 rounded-[16px] px-4 py-3" style={{ background: unlocked ? FG : '#E6F0E9', transition: 'background 0.5s' }}>
            <div className="flex items-center justify-between text-[14px] font-medium" style={{ color: unlocked ? '#fff' : FG }}>
              <span>{unlocked ? 'Free delivery unlocked' : total === 0 ? `Free delivery over ${money(GOAL)}` : `Add ${money(left)} for free delivery`}</span>
              {unlocked && <Check size={16} strokeWidth={3} />}
            </div>
            <div className="mt-2 h-[6px] overflow-hidden rounded-full" style={{ background: unlocked ? 'rgba(255,255,255,0.25)' : '#fff' }}>
              <div className="h-full rounded-full" style={{ width: `${Math.min(1, total / GOAL) * 100}%`, background: unlocked ? '#fff' : FG2, transition: 'width 0.6s cubic-bezier(.22,1,.36,1)' }} />
            </div>
          </div>

          {/* products */}
          {PRODUCTS.map((p, i) => {
            const c = CELL[i];
            return (
              <div key={p.id} className="absolute w-[196px]" style={{ left: c.x, top: c.y }}>
                <div className="relative grid h-[150px] place-items-center rounded-[20px] bg-[#F1ECE1]">
                  <img src={p.img + '.webp'} alt="" draggable={false} className="h-[118px] w-[160px] object-contain" />
                  {p.was && <span className="absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[12px] font-semibold text-white" style={{ background: SALE }}>Deal</span>}
                </div>
                <div className="absolute flex items-center rounded-full bg-white" style={{ right: 10, top: 150 - 52, height: 42, boxShadow: '0 4px 12px rgba(0,0,0,0.14)' }}>
                  {qty[i] > 0 && (
                    <>
                      <button type="button" aria-label={`Remove ${p.name}`} onClick={user(i, -1)} className="grid h-[42px] w-[38px] place-items-center text-[#121614]">
                        <Minus size={16} strokeWidth={2.5} />
                      </button>
                      <motion.span key={qty[i]} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-5 text-center text-[15px] font-semibold tabular-nums">
                        {qty[i]}
                      </motion.span>
                    </>
                  )}
                  <motion.button
                    type="button"
                    aria-label={`Add ${p.name}`}
                    onClick={user(i, 1)}
                    className="grid h-[42px] w-[42px] place-items-center rounded-full text-white"
                    style={{ background: FG2 }}
                    whileTap={{ scale: 0.85 }}
                    animate={{ scale: tap === i ? 0.82 : 1 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Plus size={20} strokeWidth={2.75} />
                  </motion.button>
                </div>
                <div className="mt-2.5 px-1">
                  <div className="truncate text-[16px] font-medium text-[#121614]">{p.name}</div>
                  <div className="text-[13px] text-[#8A8F8A]">{p.note}</div>
                  <div className="mt-1 flex items-baseline gap-2 text-[16px] font-semibold tabular-nums" style={{ color: p.was ? SALE : '#121614' }}>
                    {money(p.price)}
                    {p.was && <span className="text-[13px] font-normal text-[#9AA09A] line-through">{money(p.was)}</span>}
                  </div>
                </div>
              </div>
            );
          })}

          {/* items flying into the basket */}
          {flies.map((f) => {
            const c = CELL[f.i];
            return (
              <motion.img
                key={f.key}
                src={PRODUCTS[f.i].img + '.webp'}
                alt=""
                draggable={false}
                className="pointer-events-none absolute z-[5] h-[70px] w-[70px] object-contain"
                initial={{ left: c.x + 63, top: c.y + 40, scale: 1, opacity: 1 }}
                animate={{ left: PILL.x - 35, top: PILL.y - 35, scale: 0.35, opacity: 0.4 }}
                transition={{ duration: 0.6, ease: [0.5, 0, 0.75, 0] }}
                onAnimationComplete={() => setFlies((all) => all.filter((x) => x.key !== f.key))}
              />
            );
          })}

          {/* demo finger */}
          <AnimatePresence>
            {finger !== null && (
              <motion.span
                key="finger"
                className="pointer-events-none absolute z-[6] h-[46px] w-[46px] rounded-full"
                style={{ background: 'rgba(18,22,20,0.28)', boxShadow: '0 0 0 3px rgba(255,255,255,0.9)' }}
                initial={{ opacity: 0, left: CELL[finger].bx + 8, top: CELL[finger].by + 40 }}
                animate={{ opacity: 1, left: CELL[finger].bx - 6, top: CELL[finger].by + 6 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
          </AnimatePresence>

          {/* basket pill */}
          <motion.div
            className="absolute left-4 right-4 flex h-[62px] items-center gap-3 rounded-full px-3 text-white"
            style={{ top: PILL.y - 31, background: FG }}
            initial={false}
            animate={{ y: count > 0 ? 0 : 110 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.span key={count} initial={{ scale: 1.35 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }} className="grid h-[40px] min-w-[40px] place-items-center rounded-full bg-white/15 text-[16px] font-semibold tabular-nums">
              {count}
            </motion.span>
            <span className="flex-1 text-[17px] font-medium">View basket</span>
            <span className="pe-3 text-[17px] font-semibold tabular-nums">{money(total)}</span>
          </motion.div>
        </div>
      </PhoneShell>

      <Hint>Tap + or − to try it</Hint>
    </Stage>
  );
}
