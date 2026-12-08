import { AnimatePresence, motion } from 'motion/react';
import { useReducer, useRef } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { clamp, ease, Finger, LiveProps, SH, SW, Stage, useFrames } from './LiveKit';

/* ── fresh: live basket ───────────────────────────────
   Starts on the real Food home. It scrolls to what's on fire, adds the
   pasta, hops to the Grocery home, picks tomatoes, an avocado and a
   baguette, and every add flies into the basket bar while the free
   delivery goal fills. Open the basket, change amounts, place the
   order. Every step can be done by hand: the tabs, the + buttons,
   the steppers, the basket and the order button all work. */

const F = '/images/case-studies/hooks/fresh/';
const K = SW / 640; // home screens are 640 wide
const FG = '#1E5B3C';
const DARK = '#123D2B';
const INK = '#121614';
const MUTED = '#6F746F';
const GOAL = 15;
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
const money = (v: number) => `$${v.toFixed(2)}`;

type Sheet = 'closed' | 'open' | 'placing' | 'placed';
type Ev = { at: number; run: () => void };

export function LiveBasket({ playing, still, full }: LiveProps & { full?: boolean }) {
  const [, render] = useReducer((x: number) => x + 1, 0);
  const s = useRef({
    home: (still ? 'grocery' : 'food') as Home,
    dir: 1,
    scroll: still ? 2359 : 0,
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
    Object.assign(s, { home: 'food', dir: -1, scroll: 0, tween: null, qty: {}, flies: [], sheet: 'closed', t: 0, ev: 0, finger: null, auto: true, idle: 0 });
  };
  const user = () => {
    s.auto = false;
    s.idle = 0;
    s.finger = null;
    s.tween = null;
  };

  const item = (id: string) => ITEMS.find((i) => i.id === id)!;
  const tap = (x: number, y: number) => (s.finger = { x, y });
  const pasta = item('pasta');
  const tom = item('tomato');
  const avo = item('avocado');
  const bag = item('baguette');
  const SCRIPT: Ev[] = [
    { at: 0.6, run: () => scrollTo(pasta.y * K - 560, 1.8) },
    { at: 2.6, run: () => tap(pasta.x * K, 560) },
    { at: 3.2, run: () => ((s.press = true), add(pasta, 1)) },
    { at: 3.8, run: () => ((s.finger = null), scrollTo(0, 1.1)) },
    { at: 5.1, run: () => tap(320 * K, 270 * K) },
    { at: 5.7, run: () => ((s.press = true), setHome('grocery')) },
    { at: 6.2, run: () => ((s.finger = null), scrollTo(tom.y * K - 520, 2.0)) },
    { at: 8.5, run: () => tap(tom.x * K, 520) },
    { at: 9.0, run: () => ((s.press = true), add(tom, 1)) },
    { at: 9.5, run: () => tap(avo.x * K, 520) },
    { at: 10.0, run: () => ((s.press = true), add(avo, 1)) },
    { at: 10.5, run: () => tap(bag.x * K, bag.y * K - (tom.y * K - 520)) },
    { at: 11.0, run: () => ((s.press = true), add(bag, 1)) },
    { at: 11.8, run: () => tap(220, BAR.y) },
    { at: 12.3, run: () => ((s.press = true), (s.sheet = 'open'), (s.sheetT = 0)) },
    { at: 13.4, run: () => tap(392, 447) },
    { at: 13.8, run: () => ((s.press = true), add(tom, 1, false)) },
    { at: 14.6, run: () => tap(220, SH - 66) },
    { at: 15.1, run: () => ((s.press = true), (s.sheet = 'placing'), (s.sheetT = 0)) },
    { at: 15.4, run: () => (s.finger = null) },
    { at: 20.2, run: () => (s.sheet = 'closed') },
    { at: 20.9, run: reset },
  ];

  useFrames(playing, (dt) => {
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
    if (s.sheet === 'placing' && s.sheetT > 0.9) Object.assign(s, { sheet: 'placed', sheetT: 0 });
    render();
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
                    <motion.img key={i.id} src={i.img} alt="" draggable={false} layout className="h-11 w-11 rounded-full border-2 bg-[#F4F1EA] object-cover" style={{ borderColor: FG }} initial={{ scale: 0 }} animate={{ scale: 1 }} />
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[17px] font-semibold">View basket · {count}</div>
                  <div className="flex items-center gap-1 text-[13px] text-white/75">
                    {unlocked ? (
                      <>
                        <Check size={13} strokeWidth={3} /> Free delivery unlocked
                      </>
                    ) : (
                      `${money(GOAL - total)} to free delivery`
                    )}
                  </div>
                </div>
                <div className="pe-2 text-[18px] font-semibold tabular-nums">{money(total)}</div>
              </motion.div>
              <div className="absolute inset-x-0 bottom-0 h-[4px] bg-white/15">
                <div className="h-full bg-[#9BE3B5]" style={{ width: `${Math.min(1, total / GOAL) * 100}%`, transition: 'width 0.6s cubic-bezier(.22,1,.36,1)' }} />
              </div>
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
                  {s.sheet === 'placed' ? (
                    <Placed t={s.sheetT} total={total} />
                  ) : (
                    <div className="flex h-full flex-col px-5 pt-3">
                      <div className="mx-auto mb-3 h-[5px] w-11 rounded-full bg-[#DCDDD8]" />
                      <div className="flex items-center justify-between">
                        <span className="text-[26px] font-semibold tracking-[-0.02em] text-[#121614]">Your basket</span>
                        <button type="button" aria-label="Close basket" onClick={act(() => (s.sheet = 'closed'))} className="grid h-10 w-10 place-items-center rounded-full bg-[#F2F1EC]">
                          <X size={18} />
                        </button>
                      </div>
                      <div className="mt-3 rounded-[16px] px-4 py-3" style={{ background: unlocked ? '#E3F3E8' : '#F4F1EA' }}>
                        <div className="flex items-center justify-between text-[14px] font-medium" style={{ color: unlocked ? FG : INK }}>
                          <span>{unlocked ? 'Free delivery with fresh+' : `Add ${money(GOAL - total)} for free delivery`}</span>
                          {unlocked && <Check size={16} strokeWidth={3} />}
                        </div>
                        <div className="mt-2 h-[6px] overflow-hidden rounded-full bg-white">
                          <div className="h-full rounded-full" style={{ width: `${Math.min(1, total / GOAL) * 100}%`, background: FG, transition: 'width 0.5s' }} />
                        </div>
                      </div>
                      <div className="mt-2 flex-1 overflow-hidden">
                        {stores.map((st) => (
                          <div key={st} className="mt-3">
                            <div className="mb-1 text-[14px] font-semibold text-[#6F746F]">{st}</div>
                            <AnimatePresence initial={false}>
                              {lines
                                .filter((i) => i.store === st)
                                .map((i) => (
                                  <motion.div key={i.id} layout className="flex items-center gap-3 py-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}>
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

            <Finger at={s.finger} press={s.press} />
          </div>
        );
      }}
    </Stage>
  );
}

function Placed({ t, total }: { t: number; total: number }) {
  const steps = ['Order placed', 'Preparing', 'On the way'];
  const live = t > 1.6 ? 1 : 0;
  return (
    <div className="flex h-full flex-col items-center px-6 pt-16 text-center">
      <svg width={112} height={112} viewBox="0 0 112 112">
        <motion.circle cx={56} cy={56} r={52} fill={FG} initial={{ scale: 0.3 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 14 }} style={{ transformOrigin: '56px 56px' }} />
        <motion.path d="M34 58 L49 73 L79 41" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.25 }} />
      </svg>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        <div className="mt-6 text-[30px] font-semibold tracking-[-0.02em] text-[#121614]">Order placed</div>
        <div className="mt-2 text-[16px] text-[#6F746F]">
          {money(total)} · arriving in 25 min
          <br />
          Home · 24 Mercer St
        </div>
      </motion.div>
      <div className="mt-10 w-full rounded-[22px] bg-[#F4F1EA] p-5 text-start">
        {steps.map((st, i) => {
          const done = i <= live;
          const cur = i === live + 1;
          return (
            <div key={st} className="flex items-center gap-3 py-2">
              <span className="relative grid h-7 w-7 place-items-center rounded-full" style={{ background: done ? FG : '#fff', boxShadow: done ? 'none' : 'inset 0 0 0 2px #D5D2C8' }}>
                {done && <Check size={15} color="#fff" strokeWidth={3} />}
                {cur && <span className="absolute inset-[-5px] animate-ping rounded-full bg-[#1E5B3C]/25" />}
              </span>
              <span className="text-[16px]" style={{ color: done ? INK : MUTED, fontWeight: done ? 600 : 400 }}>
                {st}
              </span>
              {i === 1 && live > 0 && <span className="ms-auto text-[14px] text-[#6F746F]">Vapiano and Tesco</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
