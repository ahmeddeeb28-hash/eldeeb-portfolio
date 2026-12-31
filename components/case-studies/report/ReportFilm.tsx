import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { useContext, useEffect, useRef, useState } from 'react';
import { CaseScrollRoot } from '../_shared/CaseShell';
import { PIN_TOP, useMedia } from '../_shared/ScrollStory';
import type { Chapter } from '../_shared/types';
import { BannerScreen, CatalogueScreen, DiscoverScreen, PH, PW } from './ReportScreens';
import { FINDINGS, LINES, MEASURES, MOMENTS, PARTS, POINTS, STEPS, TREND } from './story';

/* ── The film ────────────────────────────────────────
   One stage for the whole report. A hundred dots stand for the shoppers
   and never leave: they thin out, ten of them land on Discover, one of
   them follows a banner, three of them mark the findings. The same three
   phones carry the problem, the finding and the fix.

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

/* the three phones at each moment */
function phonesAt(g: Geo, s: number): [P, P, P] {
  const mid = g.r.x + g.r.w / 2;
  const near = nearX(g);
  const off = (o = 0): P => ({ x: near, w: g.one * 0.92, o });
  const on: P = { x: near, w: g.one, o: 1 };
  if (s === 5) return [on, off(), { x: mid + g.two, w: g.two, o: 0 }];
  if (s === 6) {
    const d = g.two / 2 + (g.small ? 9 : 24);
    return [{ x: mid - d, w: g.two, o: 1 }, off(), { x: mid + d, w: g.two, o: 1 }];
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

type Dot = { x: number; y: number; r: number; a: number; gold: number; ring: number };

/* where the three charts sit */
function barsBox(g: Geo) {
  const left = g.small ? 42 : 48;
  const w = g.r.w - left;
  const h0 = g.r.h - (g.small ? 116 : 150);
  const cell = Math.min(h0 / 20, (w / 4) * 0.17);
  const h = cell * 20;
  return { x: g.r.x + left, y: g.r.y + (g.small ? 26 : 36) + (h0 - h) / 2, w, h, cell, room: w / 4 };
}
const TOP = 50; // the lines are read against 0 to 50%
function trendBox(g: Geo) {
  const left = g.small ? 42 : 48;
  const h = Math.min(g.r.h - (g.small ? 70 : 110), g.small ? 380 : 560);
  return { x: g.r.x + left, y: g.r.y + (g.r.h - h) / 2 - 10, w: g.r.w - left, h };
}
function trendAt(g: Geo, q: number, v: number): [number, number] {
  const b = trendBox(g);
  return [b.x + (b.w / 3) * (q + 0.5), b.y + b.h * (1 - v / TOP)];
}
function measuresBox(g: Geo) {
  const cell = g.r.w / 50;
  const label = g.small ? 60 : 64;
  const room = Math.min(g.r.h / 3, label + cell * 2 + (g.small ? (g.r.h > 400 ? 48 : 16) : 76));
  return { x: g.r.x, y: g.r.y + (g.r.h - room * 3) / 2 + (g.small ? 0 : 20), cell, label, room };
}

/* a quiet scale behind a chart */
function scale(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, max: number, step: number, a: number) {
  if (a < 0.01) return;
  c.font = '500 12px Inter, system-ui, sans-serif';
  c.textBaseline = 'middle';
  c.textAlign = 'right';
  for (let v = 0; v <= max; v += step) {
    const ly = Math.round(y + h * (1 - v / max)) + 0.5;
    c.fillStyle = `rgba(255,255,255,${(v ? 0.1 : 0.32) * a})`;
    c.fillRect(x, ly - 0.5, w, 1);
    c.fillStyle = `rgba(255,255,255,${0.6 * a})`;
    c.fillText(`${v}%`, x - 8, ly);
  }
}

/* one dot at one moment. 300 dots exist; the last 200 hide behind the first
   hundred until the three quarters need them */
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
    // four columns of dots, one dot for each shopper in a hundred
    let col = -1;
    let slot = 0;
    if (first) [col, slot] = rank < 10 ? [3, rank] : [0, rank];
    else if (i < 110) [col, slot] = [0, i - 100];
    else if (i < 173) [col, slot] = [1, i - 110];
    else if (i < 196) [col, slot] = [2, i - 173];
    if (col < 0) return { ...base(), a: 0 };
    const b = barsBox(g);
    return { x: b.x + b.room * (col + 0.5) + (slot % 5 - 2) * b.cell, y: b.y + b.h - (Math.floor(slot / 5) + 0.5) * b.cell, r: b.cell * 0.36, a: 1, gold: col === 3 ? 1 : 0, ring: 0 };
  }
  if (s === 5 || s === 6) {
    if (first && rank < 10) return onPhone(0, TAPS[rank], s === 5 ? 1 : 0);
    const d = base();
    return { ...d, a: 0, y: d.y + 40 };
  }
  if (s === 7) {
    // 200 dots draw the banner line, 100 the pop-up line
    const banner = i < 200;
    const line = banner ? TREND.banner : TREND.popup;
    const steps = line.length - 1;
    const u = banner ? (Math.min(i, 198) / 198) * steps : ((i - 200) / 99) * steps;
    const k = Math.min(steps - 1, Math.floor(u));
    const [x, y] = trendAt(g, line[k].q + (u - k) * (line[k + 1].q - line[k].q), lerp(line[k].v, line[k + 1].v, u - k));
    const point = Math.abs(u - Math.round(u)) < 0.003;
    return { x, y, r: point ? (g.small ? 6 : 8) : g.small ? 1.3 : 1.9, a: 1, gold: banner ? 1 : 0, ring: 0 };
  }
  if (s === 14) {
    // three starting points, a hundred dots each
    const m = Math.floor(i / 100);
    const b = measuresBox(g);
    const lit = cell < MEASURES[m].n;
    return { x: b.x + ((cell % 50) + 0.5) * b.cell, y: b.y + b.room * m + b.label + (Math.floor(cell / 50) + 0.5) * b.cell, r: b.cell * (lit ? 0.38 : 0.26), a: lit ? 1 : 0.24, gold: lit ? 1 : 0, ring: 0 };
  }
  const lead = first && rank === 0;
  const others = (): Dot => ({ ...onPhone(1, CODE, 0), r: 2 });
  if (s === 8) {
    if (!lead) return others();
    const f = seg(t, 8.56, 8.74);
    return onPhone(1, [lerp(CODE[0], DISCOUNT[0], f), lerp(CODE[1], DISCOUNT[1], f)]);
  }
  if (s === 9 || s === 13) {
    if (!first || rank > 2) return others();
    const spots: [number, number][] = s === 9 ? [[238, 408], CODE, [150, 238]] : [[132, 298], APPLIED, [132, 366]];
    return onPhone(rank as 0 | 1 | 2, spots[rank]);
  }
  if (s === 10) return lead ? onPhone(0, [132, 298]) : others();
  if (s === 11) {
    if (!lead) return others();
    const f = seg(t, 11.6, 11.78);
    return onPhone(1, [lerp(CODE[0], APPLIED[0], f), lerp(CODE[1], APPLIED[1], f)]);
  }
  return lead ? onPhone(2, [132, 366]) : others();
}

/* a ring that opens where a shopper taps */
const TAP_AT = [8.42, 11.38];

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
    const swap = s === 11 || s === 12;
    const o = a.o === b.o ? b.o : b.o ? clamp(f * 1.8 - (swap ? 0 : 0.4)) : 1 - clamp(swap ? f * 2.6 - 1.6 : f * 1.8);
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
    [0, '--new', seg(t, 10.36, 10.62)],
    [0, '--match', seg(t, 6.36, 6.56)],
    [2, '--match', seg(t, 6.36, 6.56) * (1 - seg(t, 7, 7.3))],
    [1, '--bask', seg(t, 8.54, 8.72) * (1 - seg(t, 9, 9.24)) + seg(t, 11.58, 11.76)],
    [1, '--ok', seg(t, 11.42, 11.54)],
    [2, '--gone', seg(t, 12.38, 12.64)],
  ];
  vars[1][2] *= 1 - seg(t, 7, 7.3);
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
  show('[data-pair]', hold(6, 7), (el, i) => {
    const b = boxes[i ? 2 : 0];
    el.style.transform = `translate(${b.left}px, ${b.top + b.h + 14}px)`;
    el.style.width = `${b.w}px`;
  });
  const bars = hold(4, 5);
  const bb = barsBox(g);
  show('[data-bar]', bars, (el, i) => {
    el.style.width = `${bb.room}px`;
    el.style.transform = `translate(${bb.x + bb.room * i}px, ${bb.y + bb.h + 12}px)`;
  });
  show('[data-rate]', bars, (el, i) => {
    el.style.width = `${bb.room}px`;
    el.style.transform = `translate(${bb.x + bb.room * i}px, ${bb.y + bb.h - Math.ceil([100, 63, 23, 10][i] / 5) * bb.cell - (g.small ? 26 : 38)}px)`;
  });
  const lines = hold(7, 8);
  show('[data-point]', lines, (el, i) => {
    const pt = POINTS[i];
    const [x, y] = trendAt(g, pt.q, pt.v);
    el.style.width = `${trendBox(g).w / 3}px`;
    el.style.transform = `translate(${x - trendBox(g).w / 6}px, ${y + (g.small ? 12 : 16)}px)`;
  });
  show('[data-axis]', lines, (el, i) => {
    const t0 = trendBox(g);
    el.style.width = `${t0.w / 3}px`;
    el.style.transform = `translate(${t0.x + (t0.w / 3) * i}px, ${t0.y + t0.h + 10}px)`;
  });
  show('[data-line]', lines, (el, i) => {
    const [x, y] = i ? trendAt(g, 1, 40.8) : trendAt(g, 0, 16.7);
    el.style.transform = `translate(${x - (i ? (g.small ? 28 : 0) : trendBox(g).w / 6 - 6)}px, ${y - (g.small ? 34 : 46)}px)`;
  });
  const mb = measuresBox(g);
  show('[data-measure]', hold(14, 99), (el, i) => {
    el.style.width = `${g.r.w}px`;
    el.style.height = `${mb.label - 12}px`;
    el.style.transform = `translate(${mb.x}px, ${mb.y + mb.room * i}px)`;
  });
  const notes = Math.max(hold(9, 10), hold(13, 14));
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
  scale(c, bb.x, bb.y, bb.w, bb.h, 100, 25, bars);
  scale(c, trendBox(g).x, trendBox(g).y, trendBox(g).w, trendBox(g).h, TOP, 10, lines);
  // a point on a phone, wherever the phone is right now
  const at = (k: 0 | 1 | 2, x: number, y: number): [number, number, number] => [boxes[k].left + x * boxes[k].k, boxes[k].top + y * boxes[k].k, boxes[k].k];
  for (let i = 299; i >= 0; i--) {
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
      {STEPS.map((x) => (
        <span key={x.k} data-bar className="absolute left-0 top-0 px-1 text-center text-[13px] leading-snug lg:text-[16px]" style={{ visibility: 'hidden' }}>
          <span className="block font-semibold text-white">{x.k}</span>
          <span className="block tabular-nums text-white/70">{x.n}</span>
        </span>
      ))}
      {STEPS.map((x, i) => (
        <span key={x.k} data-rate className={`absolute left-0 top-0 text-center text-[17px] font-semibold leading-none tracking-[-0.03em] tabular-nums lg:text-[28px] ${i === 3 ? 'text-[#F2BE6E]' : 'text-white'}`} style={{ visibility: 'hidden' }}>
          {x.v}
        </span>
      ))}
      {POINTS.map((x) => (
        <span key={x.t + x.q} data-point className="absolute left-0 top-0 text-center" style={{ visibility: 'hidden' }}>
          <span className={`block text-[19px] font-semibold leading-tight tracking-[-0.03em] tabular-nums lg:text-[28px] ${x.gold ? 'text-[#F2BE6E]' : 'text-white'}`}>{x.v}%</span>
          <span className="mt-0.5 inline-block bg-[#0A0A0A] px-1 text-[12px] leading-snug tabular-nums text-white/70 lg:text-[14px]">{x.n}</span>
        </span>
      ))}
      {['Q2', 'Q3', 'Q4'].map((q) => (
        <span key={q} data-axis className="absolute left-0 top-0 text-center text-[13px] font-semibold text-white/80 lg:text-[15px]" style={{ visibility: 'hidden' }}>
          {q} 2022
        </span>
      ))}
      {LINES.map((x, i) => (
        <span key={x} data-line className={`absolute left-0 top-0 bg-[#0A0A0A] pr-1.5 whitespace-nowrap text-[14px] font-semibold lg:text-[17px] ${i ? 'text-white' : 'text-[#F2BE6E]'}`} style={{ visibility: 'hidden' }}>
          {x}
        </span>
      ))}
      {MEASURES.map((x) => (
        <span key={x.k} data-measure className="absolute left-0 top-0 flex items-end justify-between gap-4" style={{ visibility: 'hidden' }}>
          <span>
            <span className="block text-[15px] font-semibold leading-tight text-white lg:text-[22px]">{x.k}</span>
            <span className="block text-[13px] leading-snug text-white/70 lg:text-[15px]">{x.d}</span>
          </span>
          <span className={`shrink-0 font-semibold leading-none tracking-[-0.03em] tabular-nums ${x.v ? 'text-[24px] text-[#F2BE6E] lg:text-[36px]' : 'text-[14px] text-white/70 lg:text-[17px]'}`}>{x.v ?? 'No number yet'}</span>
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
        {m.chart === 'steps' && <p>{STEPS.map((x) => `${x.k}: ${x.v}, ${x.n} shoppers`).join('. ')}.</p>}
        {m.chart === 'trend' && <p>{POINTS.map((x) => `${x.t}, Q${x.q + 2}: ${x.v}%, ${x.n}`).join('. ')}.</p>}
        {m.chart === 'measures' && <p>{MEASURES.map((x) => `${x.k}: ${x.v ?? 'no number yet'}. ${x.d}`).join('. ')}.</p>}
        {m.ch === 'why-this' && !m.chart && (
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
    <div ref={wrap} className={`${wide} [overflow-x:clip]`} style={wideStyle}>
      <div className="sticky z-10" style={{ top: PIN_TOP, height: `calc${stageH}`, marginBottom: `calc(-1 * ${stageH})` }}>
        <Stage get={get} bind={bind} />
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
