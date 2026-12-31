import { AnimatePresence, motion } from 'motion/react';
import { useReducer, useRef } from 'react';
import { Check, Minus, Plus, X, Zap } from 'lucide-react';
import { FreshScreen, type PhoneState } from '../case-studies/fresh/FreshPhone';
import { along, clamp, ease, Finger, LiveProps, SH, SW, Stage, useFocus, useFrames, useScrub } from './LiveKit';

/* ── fresh: live basket ───────────────────────────────
   Starts inside the Grocery home, on its fresh picks. It adds tomatoes,
   an avocado, milk and a baguette, and every add flies into the basket
   bar while the free delivery goal fills. Open the basket, change
   amounts, place the order, and the case study's order placed screens
   play out. Switching between Homes is the Home shot's job, not this one. Every step can be done by hand: the tabs, the + buttons,
   the steppers, the basket and the order button all work. */

const F = '/images/case-studies/hooks/fresh/';
const K = SW / 640; // home screens are 640 wide
const FG = '#1E5B3C';
const DARK = '#123D2B';
const INK = '#121614';
const MUTED = '#6F746F';
const GOAL = 6;
const FEE = 1.49;

type Home = 'food' | 'grocery' | 'dine';
const HOMES: Record<Home, { src: string; h: number }> = {
  food: { src: F + 'hm-food.webp', h: 6466 },
  grocery: { src: F + 'hm-grocery.webp', h: 5241 },
  dine: { src: F + 'hm-dine.webp', h: 3610 },
};
const TABS: { id: Home; x0: number; x1: number }[] = [
  { id: 'food', x0: 26, x1: 213 },
  { id: 'grocery', x0: 227, x1: 414 },
  { id: 'dine', x0: 427, x1: 614 },
];
const TAB_Y = [184, 357];

type Item = { id: string; home: Home; x: number; y: number; name: string; sub: string; store: string; price: number; img: string; light?: boolean };
const ITEMS: Item[] = [
  { id: 'pasta', home: 'food', x: 478, y: 2448, name: 'Spaghetti pomodoro', sub: 'Vapiano', store: 'Vapiano', price: 11.5, img: F + 'it-pasta.webp', light: true },
  { id: 'tomato', home: 'grocery', x: 250, y: 4187, name: 'Vine tomatoes', sub: '6 pack', store: 'Tesco · Mercer St', price: 1.6, img: F + 'it-tomato.webp' },
  { id: 'avocado', home: 'grocery', x: 554, y: 4187, name: 'Avocado', sub: 'Ripe · each', store: 'Tesco · Mercer St', price: 0.95, img: F + 'it-avocado.webp' },
  { id: 'milk', home: 'grocery', x: 250, y: 4538, name: 'Whole milk', sub: '1 L', store: 'Tesco · Mercer St', price: 1.45, img: F + 'it-milk.webp' },
  { id: 'baguette', home: 'grocery', x: 554, y: 4538, name: 'Sourdough baguette', sub: 'Baked today', store: 'Tesco · Mercer St', price: 1.1, img: F + 'it-baguette.webp' },
];
const BAR = { x: 44, y: SH - 78 };
const START = 4187 * K - 538; // opens on the Grocery home's fresh picks
const money = (v: number) => `$${v.toFixed(2)}`;

type Sheet = 'closed' | 'open' | 'placing' | 'placed';
type Ev = { at: number; run: () => void };

/* after Place order: the case study's sequence, timed as in FreshPhone */
const PLACED_FOR = 11.6;
function placedState(t: number): { state: PhoneState; progress: number } {
  if (t < 5) return { state: 'placing', progress: t / 5 };
  if (t < 5.9) return { state: 'sent', progress: 1 };
  if (t < 7) return { state: 'burst', progress: 1 };
  return { state: 'placed', progress: 1 };
}

export function LiveBasket({ playing, still, full, onFocus, scrub }: LiveProps & { full?: boolean }) {
  const [, render] = useReducer((x: number) => x + 1, 0);
  const s = useRef({
    home: 'grocery' as Home,
    dir: 1,
    scroll: still ? 2359 : START,
    tween: null as null | { from: number; to: number; t0: number; dur: number },
    qty: (still ? { pasta: 1, tomato: 1, avocado: 1 } : {}) as Record<string, number>,
    flies: [] as { key: number; id: string; x: number; y: number }[],
    flyKey: 0,
    sheet: 'closed' as Sheet,
    sheetT: 0,
    t: 0,
    ev: 0,
    auto: !still,
    idle: 0,
    finger: null as { x: number; y: number } | null,
    press: false,
    flash: '' as string,
    bump: 0,
  }).current;

  const maxScroll = (h: Home) => HOMES[h].h * K - SH;
  const scrollTo = (to: number, dur: number) => (s.tween = { from: s.scroll, to: clamp(to, 0, maxScroll(s.home)), t0: s.t, dur });
  const screenOf = (it: Item) => ({ x: it.x * K, y: it.y * K - s.scroll });
  const setHome = (h: Home) => {
    if (h === s.home) return;
    s.dir = TABS.findIndex((t) => t.id === h) > TABS.findIndex((t) => t.id === s.home) ? 1 : -1;
    s.home = h;
    s.scroll = 0;
    s.tween = null;
  };
  const add = (it: Item, d: number, fly = true) => {
    s.qty[it.id] = Math.max(0, (s.qty[it.id] ?? 0) + d);
    if (d > 0) {
      s.bump += 1;
      if (fly && s.sheet === 'closed') {
        const p = screenOf(it);
        s.flies.push({ key: ++s.flyKey, id: it.id, x: p.x, y: p.y });
      }
    }
  };
  const reset = () => {
    Object.assign(s, { home: 'grocery', dir: -1, scroll: START, tween: null, qty: {}, flies: [], sheet: 'closed', t: 0, ev: 0, finger: null, auto: true, idle: 0 });
  };
  const user = () => {
    s.auto = false;
    s.idle = 0;
    s.finger = null;
    s.tween = null;
  };

  const item = (id: string) => ITEMS.find((i) => i.id === id)!;
  const tap = (x: number, y: number) => (s.finger = { x, y });
  const tom = item('tomato');
  const avo = item('avocado');
  const bag = item('baguette');
  const milk = item('milk');
  const row = (it: Item) => it.y * K - START;
  const SCRIPT: Ev[] = [
    { at: 0.9, run: () => tap(tom.x * K, row(tom)) },
    { at: 1.4, run: () => ((s.press = true), add(tom, 1)) },
    { at: 2.0, run: () => tap(avo.x * K, row(avo)) },
    { at: 2.5, run: () => ((s.press = true), add(avo, 1)) },
    { at: 3.1, run: () => tap(milk.x * K, row(milk)) },
    { at: 3.6, run: () => ((s.press = true), add(milk, 1)) },
    { at: 4.2, run: () => tap(bag.x * K, row(bag)) },
    { at: 4.7, run: () => ((s.press = true), add(bag, 1)) },
    { at: 5.6, run: () => tap(220, BAR.y) },
    { at: 6.1, run: () => ((s.press = true), (s.sheet = 'open'), (s.sheetT = 0)) },
    { at: 7.2, run: () => tap(392, 447) },
    { at: 7.6, run: () => ((s.press = true), add(tom, 1, false)) },
    { at: 8.6, run: () => tap(220, SH - 66) },
    { at: 9.1, run: () => ((s.press = true), (s.sheet = 'placing'), (s.sheetT = 0)) },
    { at: 9.4, run: () => (s.finger = null) },
    { at: 21.6, run: reset },
  ];

  const tick = (dt: number) => {
    s.t += dt;
    s.idle += dt;
    s.sheetT += dt;
    s.press = false;
    if (!s.auto && s.idle > 9 && s.sheet === 'closed') reset();
    if (s.auto) {
      while (s.ev < SCRIPT.length && s.t >= SCRIPT[s.ev].at) {
        const e = SCRIPT[s.ev++];
        e.run();
        if (e.run === reset) break;
      }
    }
    if (s.tween) {
      const p = clamp((s.t - s.tween.t0) / s.tween.dur);
      s.scroll = s.tween.from + (s.tween.to - s.tween.from) * ease(p);
      if (p >= 1) s.tween = null;
    }
    if (s.sheet === 'placing' && s.sheetT > 0.35) Object.assign(s, { sheet: 'placed', sheetT: 0 });
    if (s.sheet === 'placed' && s.sheetT > PLACED_FOR) Object.assign(s, { sheet: 'closed', sheetT: 0 });
  };
  useFrames(playing && !scrub, (dt) => {
    tick(dt);
    render();
  });
  /* on the scroll the five second undo window passes quicker than the taps */
  useScrub(scrub, {
    reset: () => (reset(), Object.assign(s, { sheetT: 0, bump: 0, dir: 1, press: false })),
    step: tick,
    render,
    rewound: () => (s.flies = []),
    seconds: (p) => along([[0, 0.6], [0.62, 9.2], [0.66, 9.6], [0.8, 14.5], [0.88, 16.6], [1, 18.6]], p),
  });

  /* pointer scrolling */
  const k = useRef(1);
  const dr = useRef({ y: 0, sc: 0, on: false, moved: false });
  const down = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' && !full) return;
    dr.current = { y: e.clientY, sc: s.scroll, on: true, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    if (!dr.current.on) return;
    const dy = (e.clientY - dr.current.y) / k.current;
    if (Math.abs(dy) > 4) {
      if (!dr.current.moved) user();
      dr.current.moved = true;
    }
    if (dr.current.moved) {
      s.scroll = clamp(dr.current.sc - dy, 0, maxScroll(s.home));
      render();
    }
  };
  const up = () => (dr.current.on = false);
  const wheel = (e: React.WheelEvent) => {
    if (!full || s.sheet !== 'closed') return;
    user();
    s.scroll = clamp(s.scroll + e.deltaY, 0, maxScroll(s.home));
    render();
  };
  const act = (fn: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation();
    if (dr.current.moved) return;
    user();
    fn();
    render();
  };

  const lines = ITEMS.filter((i) => (s.qty[i.id] ?? 0) > 0);
  const count = lines.reduce((a, i) => a + s.qty[i.id], 0);
  const total = lines.reduce((a, i) => a + s.qty[i.id] * i.price, 0);
  const unlocked = total >= GOAL;
  useFocus(s.sheet === 'placed' ? 'placed' : s.sheet !== 'closed' ? 'basket' : 'bar', onFocus);
  const stores = Array.from(new Set(lines.map((i) => i.store)));

  return (
    <Stage bg="#E3EEE6">
      {(scale) => {
        k.current = scale;
        return (
          <div className="absolute inset-0 select-none overflow-hidden bg-white" onClick={(e) => e.stopPropagation()} onWheel={wheel}>
            {/* the home, scrolling */}
            <div
              className="absolute inset-0"
              style={{ touchAction: full ? 'none' : 'pan-y', cursor: 'grab' }}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
            >
              <AnimatePresence initial={false} custom={s.dir}>
                <motion.div
                  key={s.home}
                  className="absolute inset-x-0 top-0"
                  custom={s.dir}
                  variants={{ in: (d: number) => ({ x: d * 70, opacity: 0 }), on: { x: 0, opacity: 1 }, out: (d: number) => ({ x: -d * 70, opacity: 0 }) }}
                  initial="in"
                  animate="on"
                  exit="out"
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div style={{ transform: `translateY(${-s.scroll}px)` }} className="relative">
                    <img src={HOMES[s.home].src} alt="" draggable={false} className="block w-[440px] select-none" />
                    {/* tabs */}
                    {TABS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        aria-label={t.id}
                        onClick={act(() => setHome(t.id))}
                        className="absolute rounded-[18px] transition-colors active:bg-black/10"
                        style={{ left: t.x0 * K, top: TAB_Y[0] * K, width: (t.x1 - t.x0) * K, height: (TAB_Y[1] - TAB_Y[0]) * K }}
                      />
                    ))}
                    {/* + and steppers */}
                    {ITEMS.filter((i) => i.home === s.home).map((it) => {
                      const n = s.qty[it.id] ?? 0;
                      const bg = it.light ? '#fff' : DARK;
                      const fg = it.light ? INK : '#fff';
                      return (
                        <motion.div
                          key={it.id}
                          className="absolute flex items-center justify-end overflow-hidden rounded-[13px] shadow-[0_4px_12px_rgba(0,0,0,0.12)]"
                          style={{ right: 440 - it.x * K - 18, top: it.y * K - 18, height: 36, background: bg, color: fg }}
                          initial={false}
                          animate={{ width: n > 0 ? 112 : 36 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        >
                          {n > 0 && (
                            <>
                              <button type="button" aria-label={`Remove ${it.name}`} onClick={act(() => add(it, -1))} className="grid h-9 w-9 shrink-0 place-items-center">
                                <Minus size={16} strokeWidth={2.6} />
                              </button>
                              <motion.span key={n} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-10 shrink-0 text-center text-[16px] font-semibold tabular-nums">
                                {n}
                              </motion.span>
                            </>
                          )}
                          <button type="button" aria-label={`Add ${it.name}`} onClick={act(() => add(it, 1))} className="grid h-9 w-9 shrink-0 place-items-center">
                            <Plus size={18} strokeWidth={2.8} />
                          </button>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* the phone's status bar stays put while the page runs under it */}
            {scrub && (
              <div className="pointer-events-none absolute inset-x-0 top-0 z-[12] flex h-[54px] items-center justify-between bg-white px-[44px] pt-[4px] text-[16px] font-semibold text-[#121614]">
                <span>13:13</span>
                <svg width="52" height="13" viewBox="0 0 52 13" fill={INK} aria-hidden>
                  {[0, 1, 2, 3].map((n) => (
                    <rect key={n} x={n * 5} y={9 - n * 3} width="3.4" height={3 + n * 3} rx="1" />
                  ))}
                  <rect x="26.5" y="0.5" width="22" height="12" rx="3.5" fill="none" stroke={INK} opacity="0.4" />
                  <rect x="28.5" y="2.5" width="18" height="8" rx="2" />
                  <rect x="50" y="4.5" width="1.6" height="4" rx="0.8" opacity="0.4" />
                </svg>
              </div>
            )}

            {/* items flying into the basket */}
            {s.flies.map((f) => (
              <motion.img
                key={f.key}
                src={item(f.id).img}
                alt=""
                draggable={false}
                className="pointer-events-none absolute z-[20] h-[84px] w-[84px] rounded-full object-cover shadow-[0_10px_24px_rgba(0,0,0,0.25)]"
                initial={{ left: f.x - 42, top: f.y - 42, scale: 0.6, opacity: 1 }}
                animate={{ left: [f.x - 42, (f.x + BAR.x) / 2 - 42, BAR.x - 42], top: [f.y - 42, Math.min(f.y, BAR.y) - 160, BAR.y - 42], scale: [0.6, 1, 0.42], opacity: [1, 1, 0.6] }}
                transition={{ duration: 0.75, ease: 'easeInOut' }}
                onAnimationComplete={() => {
                  s.flies = s.flies.filter((x) => x.key !== f.key);
                }}
              />
            ))}

            {/* basket bar */}
            <motion.button
              type="button"
              onClick={act(() => ((s.sheet = 'open'), (s.sheetT = 0)))}
              className="absolute left-3 right-3 z-[15] overflow-hidden rounded-[24px] text-start text-white shadow-[0_16px_30px_-10px_rgba(18,61,43,0.6)]"
              style={{ top: BAR.y - 38, height: 76, background: FG }}
              initial={false}
              animate={{ y: count > 0 && s.sheet === 'closed' ? 0 : 140 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              <motion.div key={s.bump} className="flex h-full items-center gap-3 px-3" initial={{ scale: 1.05 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 20 }}>
                <div className="flex -space-x-3">
                  {lines.slice(-3).map((i) => (
                    <motion.img key={i.id} src={i.img} alt="" draggable={false} layout layoutDependency={lines.length} className="h-11 w-11 rounded-full border-2 bg-[#F4F1EA] object-cover" style={{ borderColor: FG }} initial={{ scale: 0 }} animate={{ scale: 1 }} />
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[17px] font-semibold">View basket · {count}</div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[13px] font-medium text-[#9BE3B5]">
                    <Zap size={13} fill="currentColor" strokeWidth={0} />
                    {unlocked ? 'Free delivery unlocked' : `${money(GOAL - total)} to free delivery`}
                  </div>
                </div>
                <div className="pe-2 text-[18px] font-semibold tabular-nums">{money(total)}</div>
              </motion.div>
            </motion.button>

            {/* basket sheet */}
            <AnimatePresence>
              {s.sheet !== 'closed' && (
                <motion.div key="dim" className="absolute inset-0 z-[30] bg-black/35" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={act(() => s.sheet !== 'placing' && (s.sheet = 'closed'))} />
              )}
              {s.sheet !== 'closed' && (
                <motion.div
                  key="sheet"
                  className="absolute inset-x-0 bottom-0 z-[31] overflow-hidden rounded-t-[30px] bg-white"
                  style={{ height: SH - 120 }}
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', stiffness: 240, damping: 30 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {s.sheet === 'placed' ? null : (
                    <div className="flex h-full flex-col px-5 pt-3">
                      <div className="mx-auto mb-3 h-[5px] w-11 rounded-full bg-[#DCDDD8]" />
                      <div className="flex items-center justify-between">
                        <span className="text-[26px] font-semibold tracking-[-0.02em] text-[#121614]">Your basket</span>
                        <button type="button" aria-label="Close basket" onClick={act(() => (s.sheet = 'closed'))} className="grid h-10 w-10 place-items-center rounded-full bg-[#F2F1EC]">
                          <X size={18} />
                        </button>
                      </div>
                      <div className="mt-3 flex h-[48px] items-center gap-2 rounded-[16px] bg-[#EAF5EE] px-4 text-[14.5px] font-medium text-[#0F7D53]">
                        <Zap size={16} fill="currentColor" strokeWidth={0} />
                        <span className="flex-1">{unlocked ? 'Free delivery unlocked' : `Add ${money(GOAL - total)} for free delivery`}</span>
                        <span className="text-[13.5px] font-normal text-[#6F746F]">Free over {money(GOAL).replace('.00', '')}</span>
                      </div>
                      <div className="mt-2 flex-1 overflow-hidden">
                        {stores.map((st) => (
                          <div key={st} className="mt-3">
                            <div className="mb-1 text-[14px] font-semibold text-[#6F746F]">{st}</div>
                            <AnimatePresence initial={false}>
                              {lines
                                .filter((i) => i.store === st)
                                .map((i) => (
                                  <motion.div key={i.id} layout layoutDependency={lines.length} className="flex items-center gap-3 py-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}>
                                    <img src={i.img} alt="" draggable={false} className="h-[54px] w-[54px] rounded-[14px] bg-[#F4F1EA] object-cover" />
                                    <div className="min-w-0 flex-1">
                                      <div className="truncate text-[16px] font-medium text-[#121614]">{i.name}</div>
                                      <div className="text-[14px] text-[#6F746F] tabular-nums">{money(i.price * s.qty[i.id])}</div>
                                    </div>
                                    <div className="flex h-10 items-center rounded-full bg-[#F2F1EC]">
                                      <button type="button" aria-label={`Remove ${i.name}`} onClick={act(() => add(i, -1, false))} className="grid h-10 w-10 place-items-center">
                                        <Minus size={15} strokeWidth={2.6} />
                                      </button>
                                      <motion.span key={s.qty[i.id]} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-5 text-center text-[15px] font-semibold tabular-nums">
                                        {s.qty[i.id]}
                                      </motion.span>
                                      <button type="button" aria-label={`Add ${i.name}`} onClick={act(() => add(i, 1, false))} className="grid h-10 w-10 place-items-center">
                                        <Plus size={15} strokeWidth={2.6} />
                                      </button>
                                    </div>
                                  </motion.div>
                                ))}
                            </AnimatePresence>
                          </div>
                        ))}
                      </div>
                      <div className="border-t border-[#EEECE6] pb-5 pt-3 text-[15px]">
                        <div className="mb-1.5 flex justify-between text-[#6F746F]">
                          <span>Subtotal · {count} items</span>
                          <span className="tabular-nums">{money(total)}</span>
                        </div>
                        <div className="flex justify-between text-[#6F746F]">
                          <span>Delivery</span>
                          <span className="tabular-nums">
                            {unlocked ? (
                              <>
                                <span className="me-2 line-through">{money(FEE)}</span>
                                <span className="font-semibold" style={{ color: FG }}>
                                  Free
                                </span>
                              </>
                            ) : (
                              money(FEE)
                            )}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={act(() => count > 0 && s.sheet === 'open' && ((s.sheet = 'placing'), (s.sheetT = 0)))}
                          className="mt-3 flex h-[58px] w-full items-center justify-center gap-3 rounded-full text-[17px] font-semibold text-white"
                          style={{ background: FG }}
                        >
                          {s.sheet === 'placing' ? (
                            <motion.span className="h-6 w-6 rounded-full border-[3px] border-white/30 border-t-white" animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }} />
                          ) : (
                            <>Place order · {money(total + (unlocked ? 0 : FEE))}</>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* order placed: the same screens as the case study */}
            <AnimatePresence>
              {s.sheet === 'placed' && (
                <motion.div key="placed" className="absolute inset-0 z-[40]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={(e) => e.stopPropagation()}>
                  <AnimatePresence initial={false}>
                    {(() => {
                      const p = placedState(s.sheetT);
                      const key = p.state === 'sent' ? 'placing' : p.state;
                      return (
                        <motion.div key={key} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                          <FreshScreen state={p.state} progress={p.progress} />
                        </motion.div>
                      );
                    })()}
                  </AnimatePresence>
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

