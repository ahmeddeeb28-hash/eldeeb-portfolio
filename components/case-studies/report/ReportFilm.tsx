import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { useContext, useEffect, useRef, useState } from 'react';
import { CaseScrollRoot } from '../_shared/CaseShell';
import { PIN_TOP, useMedia } from '../_shared/ScrollStory';
import type { Chapter } from '../_shared/types';
import { BannerScreen, CatalogueScreen, DiscoverScreen, PH, PW } from './ReportScreens';
import { BannerSheet, FunnelSheet } from './ReportCharts';
import { BANNERS, FINDINGS, FUNNEL, HEATMAPS, MOMENTS, PARTS } from './story';

/* ── The film ────────────────────────────────────────
   One stage for the whole report. A hundred dots stand for the shoppers
   and never leave: they thin out, ten of them land on Discover, one of
   them follows a banner, three of them mark the findings. The same three
   phones carry the problem, the finding and the fix. The funnel, the
   heatmaps and the banner columns are the report's own.

   Everything is a plain function of `t`, the moment the scroll is at, so
   it plays backwards the same way. Reduced motion and very short screens
   get the same pictures standing still, one under another. */

const N = MOMENTS.length;
const GOLD = [242, 190, 110];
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

/* the order the dots go quiet in: fixed, so 63, 23 and 10 are always the same people */
const ORDER = (() => {
  const a = Array.from({ length: 100 }, (_, i) => i);
  let s = 11;
  for (let i = 99; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  const rank: number[] = [];
  a.forEach((cell, r) => (rank[cell] = r));
  return rank;
})();

/* where the ten landed, read off the report's Discover heatmap */
const TAPS: [number, number][] = [[322, 78], [286, 132], [346, 134], [362, 222], [238, 222], [238, 408], [142, 508], [238, 594], [84, 776], [354, 776]];
const CODE: [number, number] = [156, 324];
const DISCOUNT: [number, number] = [214, 468];
const APPLIED: [number, number] = [214, 468];

const HEAT_W = 0.495; // a heatmap picture's width, for a height of 1

type P = { x: number; w: number; o: number }; // centre x, width, opacity
type Geo = { W: number; H: number; small: boolean; r: { x: number; y: number; w: number; h: number }; one: number; two: number; three: number };

function measure(W: number, H: number, s: number): Geo {
  const small = !window.matchMedia('(min-width: 1024px)').matches;
  // stacked: the words with a big number need more room above the picture
  const top = s < 4 ? 206 : 152;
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
  if (s === 6 || s === 7) {
    const d = pairOff(g);
    return [{ x: mid - d, w: g.two, o: 1 }, off(), { x: mid + d, w: g.two, o: s === 7 ? 1 : 0 }];
  }
  if (s === 9) return [off(), on, off()];
  if (s === 10 || s === 14) {
    const d = g.three + (g.small ? 12 : 32);
    return [{ x: mid - d, w: g.three, o: 1 }, { x: mid, w: g.three, o: 1 }, { x: mid + d, w: g.three, o: 1 }];
  }
  if (s === 11) return [on, off(), off()];
  if (s === 12) return [off(), on, off()];
  if (s === 13) return [off(), off(), on];
  return [off(), off(), off()];
}
const mode = (s: number) => (s === 10 || s === 14 ? 1 : 0); // three across: sit higher, notes below

function phoneBox(g: Geo, p: P, m: number) {
  const h = (p.w * PH) / PW;
  const top = lerp(g.r.y + (g.r.h - h) / 2, g.r.y + (g.small ? 8 : Math.max(8, (g.r.h - h - 112) / 2)), m);
  return { left: p.x - p.w / 2, top, k: p.w / PW, h };
}

type Dot = { x: number; y: number; r: number; a: number; gold: number; ring: number };

/* the report's four heatmaps: side by side first, then Discover steps up beside its screen */
type H = { x: number; y: number; h: number; o: number };
function heatAt(g: Geo, s: number, i: number): H {
  if (i === 1 && s >= 6) return { x: g.r.x + g.r.w / 2 + pairOff(g), y: g.r.y + g.r.h / 2, h: g.two / HEAT_W, o: s === 6 ? 1 : 0 };
  const o = s === 5 ? 1 : 0;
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

/* one dot at one moment. A hundred of them, one per shopper in a hundred */
function dotAt(i: number, s: number, t: number, g: Geo, box: (k: 0 | 1 | 2, x: number, y: number) => [number, number, number]): Dot {
  const cell = i % 100;
  const rank = ORDER[cell];
  const first = i < 100;
  const side = Math.min(g.r.w, g.r.h) * (g.small ? 0.94 : 0.86);
  const gap = side / 10;
  const base = (): Dot => ({
    x: (g.small ? g.r.x + g.r.w / 2 : g.r.x + Math.max(side / 2, g.r.w * 0.44)) - side / 2 + gap * ((cell % 10) + 0.5),
    y: g.r.y + g.r.h / 2 - side / 2 + gap * (Math.floor(cell / 10) + 0.5),
    r: gap * 0.2,
    a: first ? 1 : 0,
    gold: 0,
    ring: 0,
  });
  const onPhone = (k: 0 | 1 | 2, at: [number, number], a = 1): Dot => {
    const [x, y, z] = box(k, at[0], at[1]);
    return { x, y, r: Math.max(5, 15 * z), a, gold: 1, ring: 1 };
  };
  if (s <= 3) {
    const lit = rank < [100, 63, 23, 10][s];
    const d = base();
    return { ...d, a: first ? (lit ? 1 : 0.13) : 0, r: lit ? d.r * (s === 3 ? 1.35 : 1) : d.r * 0.8, gold: s === 3 && lit ? 1 : 0 };
  }
  if (s === 4) {
    // everyone pours into the funnel, each to the step they got to
    const b = sheetBox(g, 0);
    const pad = g.small ? 20 : 40;
    const band = first ? (rank < 10 ? 3 : rank < 23 ? 2 : rank < 63 ? 1 : 0) : 0;
    const spread = [0.3, 0.2, 0.08, 0.06][band];
    const w = (b.w - pad * 2) * (g.small ? 0.36 : 0.42);
    return { x: b.x + pad + w * (0.5 + (((cell * 37) % 100) / 50 - 1) * spread), y: b.y + pad + (b.h - pad * 2) * ([0.13, 0.4, 0.66, 0.86][band] + (((cell * 61) % 100) / 100 - 0.5) * 0.08), r: 3, a: 0, gold: 0, ring: 0 };
  }
  if (s === 5 || s === 6 || s === 7) {
    if (first && rank < 10) return onPhone(0, TAPS[rank], s === 6 ? 1 : 0);
    const d = base();
    return { ...d, a: 0, y: d.y + 40 };
  }
  const lead = first && rank === 0;
  const others = (): Dot => ({ ...onPhone(1, CODE, 0), r: 2 });
  if (s === 8) return others();
  if (s === 9) {
    if (!lead) return others();
    const f = seg(t, 9.56, 9.74);
    return onPhone(1, [lerp(CODE[0], DISCOUNT[0], f), lerp(CODE[1], DISCOUNT[1], f)]);
  }
  if (s === 10 || s === 14) {
    if (!first || rank > 2) return others();
    const spots: [number, number][] = s === 10 ? [[238, 408], CODE, [150, 238]] : [[132, 298], APPLIED, [132, 366]];
    return onPhone(rank as 0 | 1 | 2, spots[rank]);
  }
  if (s === 11) return lead ? onPhone(0, [132, 298]) : others();
  if (s === 12) {
    if (!lead) return others();
    const f = seg(t, 12.6, 12.78);
    return onPhone(1, [lerp(CODE[0], APPLIED[0], f), lerp(CODE[1], APPLIED[1], f)]);
  }
  return lead ? onPhone(2, [132, 366]) : others();
}

/* a ring that opens where a shopper taps */
const TAP_AT = [9.42, 12.38];

function paint(root: HTMLElement, cv: HTMLCanvasElement, t: number) {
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
    const swap = s === 12 || s === 13;
    const o = a.o === b.o ? b.o : b.o ? (s === 6 ? clamp(f * 2.5 - 1.5) : clamp(f * 1.8 - (swap ? 0 : 0.4))) : 1 - clamp(swap ? f * 2.6 - 1.6 : f * 1.8);
    return { left: lerp(from.left, to.left, f), top: lerp(from.top, to.top, f), k: lerp(from.k, to.k, f), h: lerp(from.h, to.h, f), w: lerp(from.k, to.k, f) * PW, o };
  });
  const phones = root.querySelectorAll<HTMLElement>('[data-phone]');
  phones.forEach((el, i) => {
    const b = boxes[i];
    el.style.visibility = b.o < 0.01 ? 'hidden' : 'visible';
    el.style.opacity = String(b.o);
    el.style.transform = `translate(${b.left}px, ${b.top}px) scale(${b.k})`;
  });
  const vars: [number, string, number][] = [
    [0, '--new', seg(t, 11.36, 11.62)],
    [0, '--match', seg(t, 7.36, 7.56)],
    [2, '--match', seg(t, 7.36, 7.56) * (1 - seg(t, 8, 8.3))],
    [1, '--bask', seg(t, 9.54, 9.72) * (1 - seg(t, 10, 10.24)) + seg(t, 12.58, 12.76)],
    [1, '--ok', seg(t, 12.42, 12.54)],
    [2, '--gone', seg(t, 13.38, 13.64)],
  ];
  vars[1][2] *= 1 - seg(t, 8, 8.3);
  vars.forEach(([i, k, v]) => phones[i].style.setProperty(k, v.toFixed(4)));

  // words
  root.querySelectorAll<HTMLElement>('[data-words]').forEach((el, i) => {
    const o = (i === 0 ? 1 : seg(t, i + 0.1, i + 0.26)) * (i === N - 1 ? 1 : 1 - seg(t, i + 0.93, i + 1.04));
    el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    el.style.opacity = String(o);
    el.style.transform = `translateY(${(1 - o) * (t < i + 0.5 ? 22 : -22)}px)`;
  });

  // labels that belong to the picture
  const show = (sel: string, o: number, place: (el: HTMLElement, i: number) => void) =>
    root.querySelectorAll<HTMLElement>(sel).forEach((el, i) => {
      el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      el.style.opacity = String(o);
      place(el, i);
    });
  const hold = (a: number, b: number) => seg(t, a + 0.24, a + 0.4) * (1 - seg(t, b, b + 0.12));
  show('[data-pair]', hold(7, 8), (el, i) => {
    const b = boxes[i ? 2 : 0];
    el.style.transform = `translate(${b.left}px, ${b.top + b.h + 14}px)`;
    el.style.width = `${b.w}px`;
  });
  root.querySelectorAll<HTMLElement>('[data-sheet]').forEach((el, i) => {
    const at = i ? 8 : 4;
    const o = seg(t, at + (i ? 0.06 : 0.17), at + (i ? 0.26 : 0.32)) * (1 - seg(t, at + 0.99, at + 1.12));
    const b = sheetBox(g, i);
    el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    el.style.opacity = String(o);
    if (o < 0.01) return;
    el.style.width = `${b.w}px`;
    el.style.height = `${b.h}px`;
    el.style.transform = `translate(${b.x}px, ${b.y + (1 - o) * (t < at + 0.5 ? 30 : -20)}px)`;
    el.style.setProperty('--fill', String(clamp((t - 4.24) / 0.4)));
    el.style.setProperty('--col', String(seg(t, 8.2, 8.5)));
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
    el.style.transform = `translate(${lerp(a.x, b.x, f) - (h * HEAT_W) / 2}px, ${lerp(a.y, b.y, f) - h / 2 + (a.o === b.o ? 0 : (1 - o) * 24)}px)`;
  });
  const maps = hold(5, 6);
  show('[data-heat-name]', maps, (el, i) => {
    const b = heatAt(g, 5, i);
    el.style.width = `${b.h * HEAT_W + 20}px`;
    el.style.transform = `translate(${b.x - (b.h * HEAT_W) / 2 - 10}px, ${b.y + b.h / 2 + (g.small ? 5 : 12)}px)`;
  });
  const last = heatAt(g, 5, 3);
  show('[data-legend]', maps, (el) => {
    const w = Math.min(g.r.w, 420);
    el.style.width = `${w}px`;
    el.style.transform = `translate(${g.r.x + (g.r.w - w) / 2}px, ${last.y + last.h / 2 + (g.small ? 32 : 54)}px)`;
  });
  show('[data-side]', hold(6, 7), (el, i) => {
    const b = boxes[0];
    const w = b.w + (g.small ? 8 : 20);
    el.style.width = `${w}px`;
    el.style.transform = `translate(${g.r.x + g.r.w / 2 + (i ? 1 : -1) * pairOff(g) - w / 2}px, ${b.top + b.h + 14}px)`;
  });
  const notes = Math.max(hold(10, 11), hold(14, 99));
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
  root.style.setProperty('--fixed', String(seg(t, 14.3, 14.5)));

  // dots
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
  }
  const c = cv.getContext('2d');
  if (!c) return;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, W, H);
  // a point on a phone, wherever the phone is right now
  const at = (k: 0 | 1 | 2, x: number, y: number): [number, number, number] => [boxes[k].left + x * boxes[k].k, boxes[k].top + y * boxes[k].k, boxes[k].k];
  for (let i = 99; i >= 0; i--) {
    const u = s === 0 ? 1 : ease(clamp(((t - s) / MOVE) * 1.3 - (ORDER[i % 100] / 100) * 0.3));
    const p = dotAt(i, prev, Math.min(t, prev + 0.999), g0, at);
    const q = dotAt(i, s, t, g, at);
    const a = lerp(p.a, q.a, u);
    if (a < 0.01) continue;
    const x = lerp(p.x, q.x, u);
    const y = lerp(p.y, q.y, u);
    const r = lerp(p.r, q.r, u);
    const w = lerp(p.gold, q.gold, u);
    const ring = lerp(p.ring, q.ring, u);
    if (ring > 0.01) {
      c.beginPath();
      c.arc(x, y, r * 1.9, 0, 7);
      c.fillStyle = `rgba(242,190,110,${0.38 * ring * a})`;
      c.fill();
    }
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fillStyle = `rgba(${GOLD.map((v) => Math.round(lerp(255, v, w))).join(',')},${a})`;
    c.fill();
    if (ring > 0.01) {
      c.lineWidth = Math.max(1.5, r * 0.2);
      c.strokeStyle = `rgba(16,33,46,${ring * a})`;
      c.stroke();
    }
  }
  TAP_AT.forEach((z) => {
    const e = (t - z) / 0.12;
    if (e <= 0 || e >= 1) return;
    const [x, y, k] = at(1, CODE[0], CODE[1]);
    c.beginPath();
    c.arc(x, y, (20 + e * 60) * k, 0, 7);
    c.lineWidth = 3;
    c.strokeStyle = `rgba(242,190,110,${1 - e})`;
    c.stroke();
  });
}

function Stage({ get, bind }: { get: () => number; bind?: (redraw: () => void) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const r = root.current;
    const c = cv.current;
    if (!r || !c) return;
    const draw = () => paint(r, c, get());
    bind?.(draw);
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(r);
    return () => ro.disconnect();
  }, [get, bind]);
  return (
    <div ref={root} aria-hidden className="relative h-full w-full">
      {MOMENTS.map((x) => (
        <div key={x.t} data-words className="absolute inset-x-0 top-0 flex h-[196px] flex-col justify-start lg:inset-y-0 lg:right-auto lg:h-auto lg:w-[36%] lg:justify-center" style={{ visibility: 'hidden' }}>
          {x.big && <span className="block text-[72px] font-semibold leading-[0.85] tracking-[-0.05em] tabular-nums text-white lg:text-[clamp(120px,14vw,210px)]">{x.big}</span>}
          <span className={`block text-balance font-semibold leading-[1.04] tracking-[-0.035em] text-white ${x.big ? 'mt-2 text-[26px] lg:mt-5 lg:text-[40px]' : 'text-[30px] sm:text-[38px] lg:text-[clamp(38px,4vw,58px)]'}`}>{x.t}</span>
          <span className="mt-3 block max-w-[40ch] text-pretty text-[15px] sm:max-w-[60ch] sm:text-[17px] lg:max-w-[40ch] leading-snug text-white/70 lg:mt-6 lg:text-[19px] lg:leading-relaxed">{x.d}</span>
        </div>
      ))}
      {[DiscoverScreen, BannerScreen, CatalogueScreen].map((Screen, i) => (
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
        <img key={x.k} data-heat src={x.img} alt="" width={314} height={634} decoding="async" className="absolute left-0 top-0 max-w-none" style={{ visibility: 'hidden' }} />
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
      {['The ten taps', 'The heatmap'].map((l) => (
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
      <canvas ref={cv} className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  );
}

/* what a screen reader gets: the same story as plain text */
const Read = ({ from, n, label }: { from: number; n: number; label: string }) => (
  <div className="sr-only">
    <h2>{label}</h2>
    {MOMENTS.slice(from, from + n).map((m) => (
      <div key={m.t}>
        <h3>{[m.big, m.t].filter(Boolean).join(' ')}</h3>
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

const wide = '[--film-w:calc(100vw-48px)] md:[--film-w:min(1320px,calc(100vw-128px))]';
const wideStyle = { width: 'var(--film-w)', marginLeft: 'calc(50% - var(--film-w) / 2)' };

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
                <Still at={p.from + i + 0.9} />
              </div>
            ))}
          </section>
        ))}
      </div>
    );
  return <Scrubbed parts={parts} />;
}

function Still({ at }: { at: number }) {
  const [get] = useState(() => () => at);
  return <Stage get={get} />;
}

function Scrubbed({ parts }: { parts: ReturnType<typeof PARTS> }) {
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
      <div className="pointer-events-none absolute inset-0">
        <div className="sticky z-10" style={{ top: PIN_TOP, height: `calc${stageH}` }}>
          <Stage get={get} bind={bind} />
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
