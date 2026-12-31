import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { FUNNEL, FUNNEL_GUIDE, HEAT, NAVY, SKY, STATUS, TEAL, TILES, VIOLET, type Quarter } from './ReportData';

/* ── Report UI ───────────────────────────────────────
   The usability report rebuilt as live pieces: a funnel that
   pours from 34,860 shoppers down to Discover, conversion tiles
   with a quarter switch, and a heatmap reel that pushes the camera
   into each screen's hot spot. */

const IMG = '/images/case-studies/sary-report';
const fmt = (n: number) => n.toLocaleString('en-US');

/* A real funnel: each step is a band as wide as its share (on a
   square-root scale, so Discover's 9.6% stays readable), and dots
   pour in at the top. At every step some drift out through the side,
   in the same proportions as the shoppers who left there; about one
   in ten reaches Discover. Hover or tap a step for its drop-off. */
const ROW = 76;
const GAP = 6;
const wOf = (pct: number) => 46 + 54 * Math.sqrt(pct / 100); // % of width

function useDrops(count: number) {
  // where each dot leaves: 0..n-1 is the step it drops out after, n means it reached the end
  return useState(() => {
    const out: number[] = [];
    for (let d = 0; d < count; d++) {
      const share = (d + 0.5) / count; // spread evenly through 0..1
      // passes step k+1 while its share is inside the shoppers who reached it
      let k = 0;
      while (k < FUNNEL.length - 1 && share >= 1 - FUNNEL[k + 1].pct / 100) k++;
      out.push(k === FUNNEL.length - 1 ? FUNNEL.length : k);
    }
    // the order they fall in should look random, but stay the same every render
    return out.map((v, i) => ({ v, r: ((i * 7919) % 97) / 97 - 0.5, delay: ((i * 37) % count) * 0.22 }));
  })[0];
}

/* `stage` lights one step from the scroll; pointing at a step still works */
export function Funnel({ stage }: { stage?: number } = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: '-15% 0px' });
  const reduced = useReducedMotion();
  // the step under the pointer, and where the tooltip sits (px in the funnel box)
  const [tip, setTip] = useState<{ i: number; x: number; y: number } | null>(null);
  const drops = useDrops(28);
  const n = FUNNEL.length;
  const H = n * ROW + (n - 1) * GAP;
  const widths = FUNNEL.map((f) => wOf(f.pct));
  const wAt = (i: number) => (i < n ? widths[i] : widths[n - 1] * 0.86);
  const yTop = (i: number) => i * (ROW + GAP);

  const place = (i: number, e?: { clientX: number; clientY: number }) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    // follow the mouse; on a tap, pin beside the band's right edge
    const x = e ? e.clientX - box.left : box.width * (0.5 + wAt(i) / 200);
    const y = e ? e.clientY - box.top : yTop(i) + ROW / 2;
    setTip({ i, x, y });
  };

  const t = tip && {
    f: FUNNEL[tip.i],
    g: FUNNEL_GUIDE[tip.i],
    st: STATUS[FUNNEL_GUIDE[tip.i].status],
    prev: tip.i > 0 ? FUNNEL[tip.i - 1] : null,
  };
  const flip = tip && ref.current ? tip.x > ref.current.offsetWidth - 250 : false;

  return (
    <div className="mx-auto max-w-[760px]">
      <div ref={ref} className="relative" style={{ height: H + 40 }} onPointerLeave={(e) => e.pointerType === 'mouse' && setTip(null)}>
        {FUNNEL.map((x, i) => {
          const tw = wAt(i);
          const btm = wAt(i + 1);
          const L1 = (100 - tw) / 2;
          const L2 = (100 - btm) / 2;
          const lit = tip?.i ?? stage;
          const on = lit === i;
          const s2 = STATUS[FUNNEL_GUIDE[i].status];
          return (
            <motion.button
              key={x.k}
              type="button"
              onPointerMove={(e) => e.pointerType === 'mouse' && place(i, e)}
              onFocus={() => place(i)}
              onClick={() => tip?.i !== i && place(i)}
              aria-label={`${x.k}: ${fmt(x.n)}, ${s2.label}`}
              className="absolute left-0 right-0 grid place-items-center text-center cursor-pointer"
              style={{
                top: yTop(i),
                height: ROW,
                clipPath: `polygon(${L1}% 0, ${100 - L1}% 0, ${100 - L2}% 100%, ${L2}% 100%)`,
                background: `linear-gradient(180deg, ${s2.color}, ${s2.deep})`,
                // steps the scroll isn't on turn grey, not pale, so their numbers stay readable
                filter: !tip && stage !== undefined && !on ? 'saturate(0.35) brightness(0.85)' : 'none',
                transition: 'filter 0.35s',
              }}
              initial={{ opacity: 0, y: -14 }}
              animate={seen ? { opacity: !tip || on ? 1 : 0.55, y: 0 } : { opacity: 0, y: -14 }}
              transition={{ duration: 0.4, delay: seen && !tip && !stage ? i * 0.12 : 0, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="leading-tight px-2">
                <span className="block text-[11px] sm:text-xs font-semibold text-white/85">{x.k}</span>
                <span className="block text-base sm:text-xl font-bold text-white tabular-nums">
                  {fmt(x.n)} <span className="text-white/75 text-xs sm:text-sm font-semibold">· <Rate v={x.pct} run={seen} delay={i * 180} /></span>
                </span>
              </span>
            </motion.button>
          );
        })}

        {/* the dots: pour in, filter out at the sides, a few reach the end */}
        {seen && !reduced && (
          <div aria-hidden className="absolute inset-0 pointer-events-none">
            {drops.map((d, i) => {
              const side = d.r < 0 ? -1 : 1;
              const stops: { x: number; y: number }[] = [];
              const last = Math.min(d.v, n - 1);
              for (let k = 0; k <= last + 1; k++) stops.push({ x: 50 + d.r * wAt(k) * 0.8, y: k <= n - 1 ? yTop(k) : H });
              const end =
                d.v >= n
                  ? { x: 50 + d.r * 10, y: H + 34 } // through the bottom
                  : { x: 50 + side * (wAt(d.v + 1) / 2 + 9), y: yTop(d.v) + ROW * 0.9 }; // out through the side
              const pts = [...stops.slice(0, d.v >= n ? stops.length : last + 1), end];
              return (
                <motion.span
                  key={i}
                  className="absolute w-2 h-2 -ml-1 -mt-1 rounded-full"
                  style={{ background: '#fff', border: `1.5px solid ${NAVY}`, boxShadow: d.v >= n ? `0 0 10px ${TEAL}` : 'none' }}
                  initial={{ left: `${pts[0].x}%`, top: -18, opacity: 0 }}
                  animate={{
                    left: [`${pts[0].x}%`, ...pts.map((p) => `${p.x}%`)],
                    top: [-18, ...pts.map((p) => p.y)],
                    opacity: [0, ...pts.map((_, k) => (k === pts.length - 1 ? 0 : 1))],
                  }}
                  transition={{ duration: 1.1 + pts.length * 0.55, delay: 0.8 + d.delay, repeat: Infinity, repeatDelay: 1.2, ease: 'easeIn' }}
                />
              );
            })}
          </div>
        )}

        {/* the tooltip: status, drop-off, one line from the report */}
        <AnimatePresence>
          {t && tip && (
            <motion.div
              key="tip"
              role="status"
              className="absolute z-10 w-[230px] rounded-2xl bg-white p-3.5 pointer-events-none"
              style={{ boxShadow: '0 14px 34px -12px rgba(15,30,70,0.35)', border: '1px solid #E3ECF5' }}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1, left: flip ? tip.x - 246 : tip.x + 16, top: Math.max(0, tip.y - 40) }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ opacity: { duration: 0.15 }, scale: { duration: 0.15 }, default: { type: 'spring', stiffness: 520, damping: 40 } }}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[13px] font-bold" style={{ color: NAVY }}>
                  {t.f.k}
                </span>
                <span className="text-[10px] font-semibold rounded-full px-2 py-0.5 whitespace-nowrap" style={{ background: `${t.st.color}22`, color: t.st.deep }}>
                  {t.st.label}
                </span>
              </div>
              {t.prev && (
                <p className="text-[11px] mb-1.5" style={{ color: '#5B6478' }}>
                  <b style={{ color: NAVY }}>{((t.f.n / t.prev.n) * 100).toFixed(1)}%</b> kept going ·{' '}
                  <b style={{ color: '#C2410C' }}>{fmt(t.prev.n - t.f.n)}</b> left
                </p>
              )}
              <p className="text-[11px] leading-snug" style={{ color: '#3D4659' }}>
                {t.g.note}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* what the colors mean */}
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 mt-1">
        {Object.values(STATUS).map((x) => (
          <li key={x.label} className="flex items-center gap-1.5 text-[11px] font-medium" style={{ color: '#5B6478' }}>
            <span className="w-2.5 h-2.5 rounded-[3px]" style={{ background: x.color }} />
            {x.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* CountUp works in whole numbers, so rates are counted in hundredths */
export function Rate({ v, run, delay = 0 }: { v: number; run: boolean; delay?: number }) {
  const [n, setN] = useState(v * 100);
  useEffect(() => {
    if (!run) return setN(v * 100);
    let raf = 0;
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 900));
      setN(v * 100 * (1 - Math.pow(1 - t, 3)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [v, run, delay]);
  const val = n / 100;
  return <>{val >= 10 ? val.toFixed(1) : val.toFixed(2)}%</>;
}

/* the story above the tiles follows the quarter switch */
export function ConversionTiles({ story }: { story?: Record<Quarter, { h: string; d: string }> }) {
  const [q, setQ] = useState<Quarter>('Q4');
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: '-15% 0px' });
  return (
    <div ref={ref}>
      <div className="inline-flex rounded-full p-1 mb-6 bg-white/5 border border-white/10" role="tablist" aria-label="Quarter">
        {(['Q3', 'Q4'] as Quarter[]).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={q === k}
            onClick={() => setQ(k)}
            className={`px-5 py-1.5 rounded-full text-xs font-bold transition-colors ${q === k ? 'bg-white text-black' : 'text-white/55 hover:text-white'}`}
          >
            {k} {k === 'Q3' ? 'Jul to Sep' : 'Oct to Dec'}
          </button>
        ))}
      </div>
      {story && (
        <div className="min-h-[200px] md:min-h-[190px] mb-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={q}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <h2 className="text-white text-3xl md:text-5xl font-semibold tracking-[-0.03em] mb-4 max-w-4xl">{story[q].h}</h2>
              <p className="text-white/55 text-base md:text-lg leading-relaxed max-w-3xl">{story[q].d}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {TILES.map((t, i) => {
          const cur = t.q[q];
          const other = t.q[q === 'Q4' ? 'Q3' : 'Q4'];
          const delta = cur && other ? cur[0] - other[0] : null;
          return (
            <div key={t.k} className="rounded-[22px] bg-white p-6 text-[#0F1B3D] relative overflow-hidden">
              <p className="text-xs font-bold" style={{ color: NAVY }}>
                {t.k}
              </p>
              <p className="text-[13px] text-[#5B6478] mt-1 mb-5">{t.line}</p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={q} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                  {cur ? (
                    <>
                      <div className="flex items-baseline gap-3">
                        <b className="text-5xl font-semibold tracking-[-0.03em] tabular-nums">
                          <Rate v={cur[0]} run={seen} delay={i * 150} />
                        </b>
                        {delta !== null && q === 'Q4' && (
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${delta < 0 ? 'bg-[#FDECEE] text-[#D92D3A]' : 'bg-[#E6F6EE] text-[#0E7A4E]'}`}>
                            {delta > 0 ? '+' : ''}
                            {delta.toFixed(1)} pts vs Q3
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-[#5B6478] mt-1">{cur[1]} shoppers</p>
                    </>
                  ) : (
                    <>
                      <b className="text-5xl font-semibold tracking-[-0.03em] text-[#C5CDDA]">n/a</b>
                      <p className="text-[13px] text-[#5B6478] mt-1">Sliders launched in Q4.</p>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
              <Compare t={t} q={q} seen={seen} i={i} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Q3 against Q4 on one scale: the chosen quarter in colour, the other
   muted, what Q4 lost since Q3 marked in pale red, and the all-time
   best as a dashed line where the report has one. */
const QCOL: Record<Quarter, string> = { Q3: VIOLET, Q4: SKY };
function Compare({ t, q, seen, i }: { t: (typeof TILES)[number]; q: Quarter; seen: boolean; i: number }) {
  const v3 = t.q.Q3?.[0] ?? null;
  const v4 = t.q.Q4?.[0] ?? null;
  const top = Math.max(v3 ?? 0, v4 ?? 0, t.best?.[1] ?? 0);
  const scale = Math.ceil((top * 1.25) / 10) * 10; // a round end for the axis
  const pct = (v: number) => `${(v / scale) * 100}%`;
  const lost = v3 !== null && v4 !== null && v4 < v3 ? v3 - v4 : 0;
  const rows: [Quarter, number | null][] = [
    ['Q3', v3],
    ['Q4', v4],
  ];
  return (
    <div className="mt-9">
      <div className="relative grid gap-2.5">
        {t.best && (
          <motion.div
            className="absolute -top-5 bottom-0 z-10 flex flex-col items-center pointer-events-none"
            style={{ left: pct(t.best[1]) }}
            initial={{ opacity: 0 }}
            animate={{ opacity: seen ? 1 : 0 }}
            transition={{ delay: 1 + i * 0.12 }}
          >
            <span className="-translate-x-1/2 text-[10px] font-bold text-[#D92D3A] whitespace-nowrap absolute -top-0.5 left-0">
              {t.best[0].split(' ·')[0]} best {t.best[1]}%
            </span>
            <span className="-translate-x-1/2 absolute left-0 top-4 bottom-0 border-l border-dashed border-[#D92D3A]" />
          </motion.div>
        )}
        {rows.map(([k, v], r) => {
          const on = k === q;
          return (
            <div key={k} className="grid grid-cols-[22px_minmax(0,1fr)_44px] items-center gap-2.5">
              <span className="text-[11px] font-bold transition-colors" style={{ color: on ? QCOL[k] : '#A3ADBD' }}>
                {k}
              </span>
              <div className="relative h-6 rounded-md bg-[#EEF2F7] overflow-hidden">
                {v === null ? (
                  <span className="absolute inset-0 grid place-items-center text-[10px] text-[#8A94A6] border border-dashed border-[#C5CDDA] rounded-md">
                    Not live yet
                  </span>
                ) : (
                  <>
                    {/* what Q4 gave up since Q3 */}
                    {k === 'Q4' && lost > 0 && (
                      <motion.span
                        className="absolute inset-y-0 rounded-r-md"
                        style={{
                          left: pct(v),
                          background: 'repeating-linear-gradient(135deg, #FBD5D9 0 4px, #FDECEE 4px 8px)',
                        }}
                        initial={{ width: 0 }}
                        animate={{ width: seen ? pct(lost) : 0 }}
                        transition={{ duration: 0.5, delay: 0.9 + i * 0.12 }}
                      />
                    )}
                    <motion.span
                      className="absolute inset-y-0 left-0 rounded-md transition-[background-color,opacity] duration-300"
                      style={{ background: QCOL[k], opacity: on ? 1 : 0.3 }}
                      initial={{ width: 0 }}
                      animate={{ width: seen ? pct(v) : 0 }}
                      transition={{ duration: 0.8, delay: 0.1 + i * 0.12 + r * 0.15, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </>
                )}
              </div>
              <span className="text-right text-[12px] font-semibold tabular-nums transition-colors" style={{ color: on ? '#0F1B3D' : '#A3ADBD' }}>
                {v === null ? '–' : `${v}%`}
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-[10px] text-[#A3ADBD] mt-2 pl-8">Scale 0 to {scale}%</p>
    </div>
  );
}

/* the heatmaps as a reel: the camera pushes into each hot spot */
export function HeatReel({ accent = TEAL, ms = 3200, stage }: { accent?: string; ms?: number; stage?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-15% 0px' });
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const run = inView && !reduced;
  useEffect(() => {
    if (stage !== undefined) setI(stage);
  }, [stage]);
  useEffect(() => {
    if (!run || stage !== undefined) return;
    const t = setTimeout(() => setI((n) => (n + 1) % HEAT.length), ms);
    return () => clearTimeout(t);
  }, [i, run, ms, stage]);
  const h = HEAT[i];
  return (
    <div ref={ref} className="grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] gap-8 md:gap-12 items-center">
      <div className="relative mx-auto w-full max-w-[300px] aspect-[318/636] rounded-[36px] overflow-hidden bg-black">
        {HEAT.map((x, n) => (
          <motion.img
            key={x.img}
            src={`${IMG}/${x.img}.webp`}
            alt={`${x.t} heatmap`}
            loading="lazy"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover"
            style={{ transformOrigin: `${x.fx}% ${x.fy}%` }}
            initial={false}
            animate={{ opacity: n === i ? 1 : 0, scale: n === i && run ? 1.35 : 1 }}
            transition={{ opacity: { duration: 0.5 }, scale: n === i && run ? { duration: ms / 1000 - 0.4, delay: 0.4, ease: [0.45, 0, 0.2, 1] } : { duration: 0.5 } }}
          />
        ))}
      </div>
      <div>
        <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="Screens">
          {HEAT.map((x, n) => (
            <button
              key={x.img}
              type="button"
              role="tab"
              aria-selected={n === i}
              onClick={() => setI(n)}
              className={`rounded-full px-4 py-2 text-xs font-bold border transition-colors ${n === i ? 'bg-white text-black border-white' : 'border-white/15 text-white/60 hover:text-white'}`}
            >
              {x.t}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={h.t}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
            className="text-white text-xl md:text-2xl font-semibold leading-snug tracking-tight"
          >
            {h.d}
          </motion.p>
        </AnimatePresence>
        <div className="flex items-center gap-4 mt-8 text-xs text-white/50">
          <span className="h-2 w-28 rounded-full" style={{ background: 'linear-gradient(90deg, #1E3A8A, #22C55E, #EF4444)' }} />
          Fewer clicks → more clicks
        </div>
        <div className="flex gap-1.5 mt-6">
          {HEAT.map((x, n) => (
            <span key={x.img} className="relative flex-1 h-[3px] rounded-full bg-white/10 overflow-hidden">
              {n < i && <span className="absolute inset-0" style={{ background: accent }} />}
              {n === i && run && (
                <motion.span
                  key={`${i}`}
                  className="absolute inset-0 origin-left"
                  style={{ background: accent }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: ms / 1000, ease: 'linear' }}
                />
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
