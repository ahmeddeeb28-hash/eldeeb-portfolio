import { useEffect, useRef } from 'react';

/* ── The first screen's sky ──────────────────────────
   A quiet field of stars behind the words. They sit at different depths, so
   they slide a little against each other as the pointer moves and as the
   page scrolls. Stars near the pointer brighten and join into a faint
   constellation that follows it. Nothing here asks to be looked at. With
   less motion asked for it is drawn once and holds still. */

type Star = { x: number; y: number; z: number; r: number; a: number; p: number; warm: boolean };

function field(n: number): Star[] {
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: n }, () => {
    const z = 0.25 + rnd() * 0.75;
    return { x: rnd(), y: rnd(), z, r: 0.5 + z * z * 1.1, a: 0.25 + rnd() * 0.55, p: rnd() * 6.28, warm: rnd() < 0.22 };
  });
}

export function HeroSpace({ still }: { still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    const g = el?.getContext('2d');
    if (!el || !g) return;
    let W = 0, H = 0, raf = 0, seen = true, stars: Star[] = [];
    const ptr = { x: 0, y: 0, on: false };
    const ease = { x: 0, y: 0, k: 0 };
    const size = () => {
      const d = Math.min(2, devicePixelRatio || 1);
      W = el.clientWidth;
      H = el.clientHeight;
      el.width = Math.round(W * d);
      el.height = Math.round(H * d);
      g.setTransform(d, 0, 0, d, 0, 0);
      stars = field(Math.round(Math.min(190, (W * H) / 9000)));
    };
    const draw = (t: number) => {
      raf = 0;
      const box = el.getBoundingClientRect();
      const px = ptr.x - box.left, py = ptr.y - box.top;
      ease.x += ((ptr.on ? px - W / 2 : 0) - ease.x) * 0.06;
      ease.y += ((ptr.on ? py - H / 2 : 0) - ease.y) * 0.06;
      ease.k += ((ptr.on ? 1 : 0) - ease.k) * 0.08;
      const drift = still ? 0 : window.scrollY;
      g.clearRect(0, 0, W, H);
      const near: { x: number; y: number; w: number }[] = [];
      for (const s of stars) {
        const x = s.x * W - ease.x * 0.035 * s.z;
        const y = (((s.y * H - ease.y * 0.035 * s.z - drift * 0.12 * s.z) % H) + H) % H;
        const tw = still ? 1 : 0.78 + 0.22 * Math.sin(t / 1400 + s.p);
        let lift = 0;
        if (ptr.on && !still) {
          const d = Math.hypot(x - px, y - py);
          if (d < 170) {
            lift = (1 - d / 170) * ease.k;
            near.push({ x, y, w: lift });
          }
        }
        g.globalAlpha = Math.min(1, s.a * tw + lift * 0.6);
        g.fillStyle = s.warm ? '#F4D9AE' : '#E6ECFA';
        g.beginPath();
        g.arc(x, y, s.r * (1 + lift * 0.7), 0, 6.283);
        g.fill();
      }
      /* the constellation by the pointer */
      g.lineWidth = 0.7;
      g.strokeStyle = '#F2BE6E';
      for (let i = 0; i < near.length; i++)
        for (let j = i + 1; j < near.length; j++) {
          const a = near[i], b = near[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > 120) continue;
          g.globalAlpha = (1 - d / 120) * Math.min(a.w, b.w) * 0.55;
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.stroke();
        }
      g.globalAlpha = 1;
      if (seen && !still) raf = requestAnimationFrame(draw);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.on = true;
    };
    const out = () => (ptr.on = false);
    size();
    kick();
    const ro = new ResizeObserver(() => {
      size();
      kick();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) kick();
    });
    io.observe(el);
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', out);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', out);
    };
  }, [still]);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
