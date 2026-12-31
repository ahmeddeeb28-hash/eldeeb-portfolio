import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { useContext, useEffect, useRef, useState } from 'react';
import { CaseScrollRoot } from '../_shared/CaseShell';
import { PIN_TOP, useMedia } from '../_shared/ScrollStory';
import type { Chapter } from '../_shared/types';
import { BrandScreen, DiscoverScreen, HeatPhone, OfferScreen, PH, PW } from './ReportScreens';
import { BAND_SPOT, BannerSheet, FunnelSheet } from './ReportCharts';
import { BANNERS, FINDINGS, FUNNEL, HEATMAPS, MOMENTS, PARTS, plain } from './story';

/* ── The film ────────────────────────────────────────
   One stage for the whole report: its funnel, heatmaps and banner chart,
   the app as it was, and the designs that answered it, all in English. A light moves with the words, on the text and
   on the part of the chart or screen being talked about.

   Everything is a plain function of `t`, the moment the scroll is at, so
   it plays backwards the same way. Reduced motion and very short screens
   get the same pictures standing still, one under another. */

const N = MOMENTS.length;
const MOVE = 0.34; // the share of each moment spent getting there; the rest it holds
const VH = 105; // scroll per moment
const LEAD = 0.4; // the picture runs a little ahead of the chapter, so a jump from the bar lands on it settled
const TAIL = 0.35;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => {
  const c = clamp(v);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const lerp = (a: number, b: number, f: number) => a + (b - a) * f;

const CHAP = 44; // the chapter's name sits above the words on a phone
const HEAT_W = PW / PH; // a heatmap phone's width, for a height of 1

type P = { x: number; w: number; o: number }; // centre x, width, opacity
type Geo = { W: number; H: number; small: boolean; r: { x: number; y: number; w: number; h: number }; one: number; two: number; three: number };

function measure(W: number, H: number, s: number): Geo {
  const small = !window.matchMedia('(min-width: 1024px)').matches;
  // stacked: the words with a big number need more room above the picture
  const top = (s < 4 ? 206 : 152) + CHAP;
  const r = small ? { x: 0, y: top, w: W, h: H - top } : { x: W * 0.4, y: 0, w: W * 0.6, h: H };
  const fit = (h: number) => (h * PW) / (PH + 24);
  return {
    W,
    H,
    small,
    r,
    one: Math.min(fit(r.h - 8), r.w * 0.86),
    two: Math.min(fit(r.h - 44), (r.w - (small ? 26 : 56)) / 2),
    three: Math.min(fit(r.h - (small ? 176 : 130)), (r.w - (small ? 32 : 96)) / 3),
  };
}

/* a single picture sits close to the words; two or three use the full width */
const nearX = (g: Geo) => g.r.x + g.r.w * (g.small ? 0.5 : 0.4);

const pairOff = (g: Geo) => g.two / 2 + (g.small ? 9 : 24);

/* the three phones at each moment */
function phonesAt(g: Geo, s: number): [P, P, P] {
  const mid = g.r.x + g.r.w / 2;
  const near = nearX(g);
  const off = (o = 0): P => ({ x: near, w: g.one * 0.92, o });
  const on: P = { x: near, w: g.one, o: 1 };
  if (s === 5 || s === 6) {
    const d = pairOff(g);
    return [{ x: mid - d, w: g.two, o: 1 }, off(), { x: mid + d, w: g.two, o: s === 6 ? 1 : 0 }];
  }
  if (s === 8) return [off(), on, off()];
  if (s === 9 || s === 13) {
    const d = g.three + (g.small ? 12 : 32);
    return [{ x: mid - d, w: g.three, o: 1 }, { x: mid, w: g.three, o: 1 }, { x: mid + d, w: g.three, o: 1 }];
  }
  if (s === 10) return [on, off(), off()];
  if (s === 11) return [off(), on, off()];
  if (s === 12) return [off(), off(), on];
  return [off(), off(), off()];
}
const mode = (s: number) => (s === 9 || s === 13 ? 1 : 0); // three across: sit higher, notes below

function phoneBox(g: Geo, p: P, m: number) {
  const h = (p.w * PH) / PW;
  const top = lerp(g.r.y + (g.r.h - h) / 2, g.r.y + (g.small ? 8 : Math.max(8, (g.r.h - h - 112) / 2)), m);
  return { left: p.x - p.w / 2, top, k: p.w / PW, h };
}

/* the report's four heatmaps: side by side first, then Discover steps up beside its screen */
type H = { x: number; y: number; h: number; o: number };
function heatAt(g: Geo, s: number, i: number): H {
  if (i === 1 && s >= 5) return { x: g.r.x + g.r.w / 2 + pairOff(g), y: g.r.y + g.r.h / 2, h: g.two / HEAT_W, o: s === 5 ? 1 : 0 };
  const o = s === 4 ? 1 : 0;
  if (g.small) {
    const row = (g.r.h - 44) / 2;
    const h = Math.min(row - 30, g.r.w * 0.92);
    const w = h * HEAT_W;
    return { x: g.r.x + g.r.w / 2 + (i % 2 ? 1 : -1) * (w / 2 + 14), y: g.r.y + row * Math.floor(i / 2) + h / 2, h, o };
  }
  const gap = 22;
  const h = Math.min(g.r.h - 130, (g.r.w - gap * 3) / 4 / HEAT_W);
  const w = h * HEAT_W;
  return { x: g.r.x + g.r.w / 2 + (i - 1.5) * (w + gap), y: g.r.y + g.r.h / 2 - 34, h, o };
}

/* the white sheets the funnel and the columns are drawn on */
function sheetBox(g: Geo, i: number) {
  const h = g.small ? Math.min(g.r.h - 12, i ? 430 : 350) : Math.min(g.r.h * 0.84, Math.max(i ? 430 : 360, g.r.w * (i ? 0.62 : 0.56)));
  return { x: g.r.x, y: g.r.y + (g.small ? 4 : (g.r.h - h) / 2), w: g.r.w, h };
}

function paint(root: HTMLElement, t: number) {
  const W = root.clientWidth;
  const H = root.clientHeight;
  if (!W || !H) return;
  const s = Math.min(N - 1, Math.floor(t));
  const prev = Math.max(0, s - 1);
  const f = s === 0 ? 1 : ease((t - s) / MOVE);
  const g = measure(W, H, s);
  const g0 = measure(W, H, prev);

  // phones. One that is leaving or arriving stays in its own place, so two never cross
  const A = phonesAt(g0, prev);
  const B = phonesAt(g, s);
  const boxes = B.map((b, i) => {
    const a = A[i];
    const from = phoneBox(g0, a.o || !b.o ? a : { ...b, w: b.w * 0.94 }, mode(a.o || !b.o ? prev : s));
    const to = phoneBox(g, b.o || !a.o ? b : { ...a, w: a.w * 0.94 }, mode(b.o || !a.o ? s : prev));
    // swapping in the same spot, the new screen fades in over the old one, with no dark gap
    const swap = s === 11 || s === 12;
    const o = a.o === b.o ? b.o : b.o ? (s === 5 ? clamp(f * 2.5 - 1.5) : clamp(f * 1.8 - (swap ? 0 : 0.4))) : 1 - clamp(swap ? f * 2.6 - 1.6 : f * 1.8);
    return { left: lerp(from.left, to.left, f), top: lerp(from.top, to.top, f), k: lerp(from.k, to.k, f), h: lerp(from.h, to.h, f), w: lerp(from.k, to.k, f) * PW, o };
  });
  const phones = root.querySelectorAll<HTMLElement>('[data-phone]');
  phones.forEach((el, i) => {
    const b = boxes[i];
    el.style.visibility = b.o < 0.01 ? 'hidden' : 'visible';
    el.style.opacity = String(b.o);
    el.style.transform = `translate(${b.left}px, ${b.top}px) scale(${b.k})`;
  });
  // what each phone shows, and where the light sits on it. Swaps happen while a phone is away or moving
  const vars: [number, string, number][] = [
    [0, '--fix', seg(t, 10.06, 10.26)],
    [0, '--y', seg(t, 10.36, 10.74)],
    [0, '--spot-a', seg(t, 6.3, 6.5) * (1 - seg(t, 10, 10.12))],
    [0, '--spot-b', seg(t, 10.72, 10.86)],
    [1, '--fix', seg(t, 10.5, 10.6)],
    [1, '--ok', seg(t, 11.58, 11.66)],
    [1, '--spot-a', seg(t, 8.36, 8.54)],
    [1, '--spot-b', seg(t, 11.36, 11.52)],
    [2, '--filter', seg(t, 7.5, 7.6)],
    [2, '--fix', seg(t, 10.5, 10.6)],
    [2, '--spot-a', seg(t, 6.3, 6.5)],
    [2, '--spot-c', seg(t, 9.36, 9.54)],
    [2, '--spot-b', seg(t, 12.36, 12.54)],
  ];
  vars.forEach(([i, k, v]) => phones[i].style.setProperty(k, v.toFixed(4)));

  // the chapter's name: it arrives lit, then settles to white
  root.querySelectorAll<HTMLElement>('[data-chap]').forEach((el, i, all) => {
    const from = Number(el.dataset.from);
    const o = (i === 0 ? 1 : seg(t, from + 0.04, from + 0.22)) * (i === all.length - 1 ? 1 : 1 - seg(t, Number(el.dataset.to) - 0.06, Number(el.dataset.to) + 0.03));
    el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    el.style.opacity = String(o);
    el.style.transform = `translateY(${(1 - o) * (t < from + 0.5 ? 18 : -18)}px)`;
    el.style.setProperty('--lit', `${Math.round((1 - seg(t, from + 0.5, from + 0.9)) * 100)}%`);
  });

  // words
  root.querySelectorAll<HTMLElement>('[data-words]').forEach((el, i) => {
    const o = (i === 0 ? 1 : seg(t, i + 0.1, i + 0.26)) * (i === N - 1 ? 1 : 1 - seg(t, i + 0.93, i + 1.04));
    el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    el.style.opacity = String(o);
    el.style.transform = `translateY(${(1 - o) * (t < i + 0.5 ? 22 : -22)}px)`;
    el.style.setProperty('--lit', `${Math.round(seg(t, i + 0.28, i + 0.5) * 100)}%`);
  });

  // labels that belong to the picture
  const show = (sel: string, o: number, place: (el: HTMLElement, i: number) => void) =>
    root.querySelectorAll<HTMLElement>(sel).forEach((el, i) => {
      el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      el.style.opacity = String(o);
      place(el, i);
    });
  const hold = (a: number, b: number) => seg(t, a + 0.24, a + 0.4) * (1 - seg(t, b, b + 0.12));
  show('[data-pair]', hold(6, 7), (el, i) => {
    const b = boxes[i ? 2 : 0];
    el.style.transform = `translate(${b.left}px, ${b.top + b.h + 14}px)`;
    el.style.width = `${b.w}px`;
  });
  root.querySelectorAll<HTMLElement>('[data-sheet]').forEach((el, i) => {
    const o = i ? seg(t, 7.06, 7.26) * (1 - seg(t, 7.99, 8.12)) : 1 - seg(t, 3.99, 4.12);
    const b = sheetBox(g, i);
    el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    el.style.opacity = String(o);
    if (o < 0.01) return;
    el.style.width = `${b.w}px`;
    el.style.height = `${b.h}px`;
    el.style.transform = `translate(${b.x}px, ${b.y + (1 - o) * (i && t < 7.5 ? 30 : -20)}px)`;
    if (i) {
      el.style.setProperty('--col', String(seg(t, 7.2, 7.5)));
      return;
    }
    const [y0, h0] = BAND_SPOT[Math.min(3, prev)];
    const [y1, h1] = BAND_SPOT[Math.min(3, s)];
    el.style.setProperty('--spot', String(seg(t, 0.42, 0.6)));
    el.style.setProperty('--spot-y', `${lerp(y0, y1, f)}%`);
    el.style.setProperty('--spot-h', `${lerp(h0, h1, f)}%`);
  });
  root.querySelectorAll<HTMLElement>('[data-heat]').forEach((el, i) => {
    const a = heatAt(g0, prev, i);
    const b = heatAt(g, s, i);
    const o = a.o === b.o ? b.o : b.o ? clamp(f * 1.6 - 0.3 - i * 0.1) : 1 - clamp(f * 2);
    el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    el.style.opacity = String(o);
    if (o < 0.01) return;
    const h = lerp(a.h, b.h, f);
    el.style.height = `${h}px`;
    el.style.width = `${h * HEAT_W}px`;
    el.style.setProperty('--k', String(h / PH));
    el.style.transform = `translate(${lerp(a.x, b.x, f) - (h * HEAT_W) / 2}px, ${lerp(a.y, b.y, f) - h / 2 + (a.o === b.o ? 0 : (1 - o) * 24)}px)`;
  });
  const maps = hold(4, 5);
  show('[data-heat-name]', maps, (el, i) => {
    const b = heatAt(g, 4, i);
    el.style.width = `${b.h * HEAT_W + 20}px`;
    el.style.transform = `translate(${b.x - (b.h * HEAT_W) / 2 - 10}px, ${b.y + b.h / 2 + (g.small ? 5 : 12)}px)`;
  });
  const last = heatAt(g, 4, 3);
  show('[data-legend]', maps, (el) => {
    const w = Math.min(g.r.w, 420);
    el.style.width = `${w}px`;
    el.style.transform = `translate(${g.r.x + (g.r.w - w) / 2}px, ${last.y + last.h / 2 + (g.small ? 32 : 54)}px)`;
  });
  show('[data-side]', hold(5, 6), (el, i) => {
    const b = boxes[0];
    const w = b.w + (g.small ? 8 : 20);
    el.style.width = `${w}px`;
    el.style.transform = `translate(${g.r.x + g.r.w / 2 + (i ? 1 : -1) * pairOff(g) - w / 2}px, ${b.top + b.h + 14}px)`;
  });
  const notes = Math.max(hold(9, 10), hold(13, 99));
  show('[data-note]', notes, (el, i) => {
    const b = boxes[i];
    if (g.small) {
      el.style.width = `${g.r.w}px`;
      el.style.transform = `translate(0px, ${b.top + b.h + 18 + i * 50}px)`;
    } else {
      el.style.width = `${b.w + 24}px`;
      el.style.transform = `translate(${b.left - 12}px, ${b.top + b.h + 22}px)`;
    }
  });
  root.style.setProperty('--fixed', String(seg(t, 13.3, 13.5)));
}

type Part = ReturnType<typeof PARTS>[number];

/* the phrase the light lands on */
const lit = { color: 'color-mix(in srgb, #F2BE6E var(--lit, 0%), white)', textShadow: '0 0 42px color-mix(in srgb, rgba(242,190,110,.6) var(--lit, 0%), transparent)' };
const Lit = ({ t }: { t: string }) => (
  <>
    {t.split('*').map((x, i) => (i % 2 ? <span key={i} style={lit}>{x}</span> : x))}
  </>
);

function Stage({ get, bind, parts }: { get: () => number; bind?: (redraw: () => void) => void; parts: Part[] }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = root.current;
    if (!r) return;
    const draw = () => paint(r, get());
    bind?.(draw);
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(r);
    return () => ro.disconnect();
  }, [get, bind]);
  return (
    <div ref={root} aria-hidden className="relative h-full w-full">
      {parts.map((p) => (
        <div key={p.id} data-chap data-from={p.from} data-to={p.from + p.n} className="absolute inset-x-0 top-0 flex items-baseline gap-4" style={{ visibility: 'hidden' }}>
          <span className="text-[32px] font-semibold leading-none tracking-[-0.04em] lg:text-[clamp(40px,7svh,68px)]" style={lit}>{p.label}</span>
          <span className="hidden text-[17px] text-white/60 sm:block">{p.beat}</span>
        </div>
      ))}
      {MOMENTS.map((x) => (
        <div key={x.t} data-words className="absolute inset-x-0 top-[44px] flex h-[196px] flex-col justify-start lg:bottom-0 lg:right-auto lg:top-[calc(clamp(40px,7svh,68px)+12px)] lg:h-auto lg:w-[36%] lg:justify-center" style={{ visibility: 'hidden' }}>
          {x.big && <span className="block text-[72px] font-semibold leading-[0.85] tracking-[-0.05em] tabular-nums lg:text-[clamp(88px,9.4vw,140px)]" style={lit}>{x.big}</span>}
          <span className={`block text-balance font-semibold leading-[1.04] tracking-[-0.035em] text-white ${x.big ? 'mt-2 text-[26px] lg:mt-5 lg:text-[40px]' : 'text-[30px] sm:text-[38px] lg:text-[clamp(38px,4vw,58px)]'}`}><Lit t={x.t} /></span>
          <span className="mt-3 block max-w-[40ch] text-pretty text-[15px] sm:max-w-[60ch] sm:text-[17px] lg:max-w-[40ch] leading-snug text-white/70 lg:mt-6 lg:text-[19px] lg:leading-relaxed">{x.d}</span>
        </div>
      ))}
      {[DiscoverScreen, OfferScreen, BrandScreen].map((Screen, i) => (
        <div key={i} data-phone className="absolute left-0 top-0 origin-top-left" style={{ width: PW, height: PH, visibility: 'hidden' }}>
          <Screen />
        </div>
      ))}
      {['Discover', 'Catalogue'].map((l) => (
        <span key={l} data-pair className="absolute left-0 top-0 text-center text-[15px] font-semibold text-white" style={{ visibility: 'hidden' }}>
          {l}
        </span>
      ))}
      <FunnelSheet />
      <BannerSheet />
      {HEATMAPS.map((x) => (
        <div key={x.k} data-heat className="absolute left-0 top-0" style={{ visibility: 'hidden' }}>
          <HeatPhone k={x.id} />
        </div>
      ))}
      {HEATMAPS.map((x) => (
        <span key={x.k} data-heat-name className="absolute left-0 top-0 text-center text-[13px] font-semibold text-white lg:text-[16px]" style={{ visibility: 'hidden' }}>
          {x.k}
        </span>
      ))}
      <span data-legend className="absolute left-0 top-0 flex items-center gap-3 text-[13px] text-white/75 lg:text-[15px]" style={{ visibility: 'hidden' }}>
        Fewer taps
        <i className="h-2 flex-1 rounded-full" style={{ background: 'linear-gradient(90deg, #03318C, #00E676, #F33A06)' }} />
        More taps
      </span>
      {['The screen', 'The heatmap'].map((l) => (
        <span key={l} data-side className="absolute left-0 top-0 text-center text-[14px] font-semibold text-white lg:text-[15px]" style={{ visibility: 'hidden' }}>
          {l}
        </span>
      ))}
      {FINDINGS.map((x, i) => (
        <span key={x.saw} data-note className="absolute left-0 top-0 grid grid-cols-[22px_minmax(0,1fr)] gap-x-2 text-[15px] leading-snug lg:block lg:text-center lg:text-[17px]" style={{ visibility: 'hidden' }}>
          <span className="font-semibold tabular-nums text-[#F2BE6E] lg:hidden">{i + 1}</span>
          <span>
            <span className="block font-semibold text-white" style={{ opacity: 'calc(1 - var(--fixed, 0) * 0.35)' }}>
              {x.saw}
            </span>
            <span className="block font-semibold text-[#F2BE6E] lg:mt-1.5" style={{ opacity: 'var(--fixed, 0)' }}>
              {x.fix}
            </span>
          </span>
        </span>
      ))}
    </div>
  );
}

/* what a screen reader gets: the same story as plain text */
const Read = ({ from, n, label }: { from: number; n: number; label: string }) => (
  <div className="sr-only">
    <h2>{label}</h2>
    {MOMENTS.slice(from, from + n).map((m) => (
      <div key={m.t}>
        <h3>{plain([m.big, m.t].filter(Boolean).join(' '))}</h3>
        <p>{m.d}</p>
        {m.chart === 'funnel' && <p>{FUNNEL.map((x) => `${x.k}: ${x.v}${x.lost ? `, ${x.lost}` : ''}`).join('. ')}.</p>}
        {m.chart === 'heat' && <p>{HEATMAPS.map((x) => `${x.k}: ${x.d}`).join(' ')}</p>}
        {m.chart === 'banners' && <p>{BANNERS.map((x) => `${x.q}: ${x.v}% opened a banner, ${x.n}`).join('. ')}.</p>}
        {m.ch === 'why-this' && (
          <ul>
            {FINDINGS.map((f) => (
              <li key={f.saw}>
                {f.saw}: {f.fix}
              </li>
            ))}
          </ul>
        )}
      </div>
    ))}
  </div>
);

/* the box is a little wider than the film, so the glow around the words can fade out before it is clipped */
const wide = '[--film-w:calc(100vw-48px)] [--film-p:20px] md:[--film-w:min(1320px,calc(100vw-128px))] md:[--film-p:48px]';
const wideStyle = { width: 'calc(var(--film-w) + 2 * var(--film-p))', paddingInline: 'var(--film-p)', marginLeft: 'calc(50% - var(--film-w) / 2 - var(--film-p))' };

export function ReportFilm({ chapters }: { chapters: Chapter[] }) {
  const reduce = useReducedMotion();
  const short = useMedia('(max-height: 560px)');
  const parts = PARTS(chapters);
  if (reduce || short)
    return (
      <div className={`${wide} [overflow-x:clip]`} style={wideStyle}>
        {parts.map((p) => (
          <section key={p.id} id={p.id} className="scroll-mt-24">
            <Read {...p} />
            {Array.from({ length: p.n }, (_, i) => (
              <div key={i} className="mb-24 h-[700px]">
                <Still at={p.from + i + 0.9} parts={parts} />
              </div>
            ))}
          </section>
        ))}
      </div>
    );
  return <Scrubbed parts={parts} />;
}

function Still({ at, parts }: { at: number; parts: Part[] }) {
  const [get] = useState(() => () => at);
  return <Stage get={get} parts={parts} />;
}

function Scrubbed({ parts }: { parts: Part[] }) {
  const root = useContext(CaseScrollRoot);
  const wrap = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: wrap, container: root ?? undefined, offset: [`start ${PIN_TOP}px`, 'end end'] });
  const redraw = useRef<() => void>(() => {});
  const [get] = useState(() => () => Math.min(N - 0.001, clamp(scrollYProgress.get()) * (N - TAIL) + LEAD));
  const [bind] = useState(() => (fn: () => void) => void (redraw.current = fn));
  useMotionValueEvent(scrollYProgress, 'change', () => redraw.current());
  const stageH = `(100svh - ${PIN_TOP + 20}px)`;
  return (
    <div ref={wrap} className={`relative ${wide} [overflow-x:clip]`} style={wideStyle}>
      {/* a layer as tall as the film: the stage lets go exactly where the film ends. A negative
          margin here would let it run on over the next chapter */}
      <div className="pointer-events-none absolute inset-x-[var(--film-p)] inset-y-0">
        <div className="sticky z-10" style={{ top: PIN_TOP, height: `calc${stageH}` }}>
          <Stage get={get} bind={bind} parts={parts} />
        </div>
      </div>
      {/* the chapters are lengths of the same scroll, so the bar on top still finds them */}
      {parts.map((p, i) => (
        <section key={p.id} id={p.id} style={{ height: i === parts.length - 1 ? `calc(${(p.n - TAIL) * VH + 100}svh - ${PIN_TOP}px)` : `${p.n * VH}svh` }}>
          <Read {...p} />
        </section>
      ))}
    </div>
  );
}
