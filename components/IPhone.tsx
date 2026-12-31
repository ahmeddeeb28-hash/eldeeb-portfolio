import type { ReactNode } from 'react';

/* ── a real iPhone ───────────────────────────────────
   Apple's own iPhone 17 Pro product bezel (Apple Design Resources),
   laid over the screen. The bezel art is 1350 × 2760; the screen
   opening sits at (72, 69) and is 1206 × 2622 with about a 187px
   corner. The Dynamic Island is part of the bezel, so screens placed
   inside should not draw their own. */

const ART_W = 1350;
const ART_H = 2760;
const SCREEN = { x: 72, y: 69, w: 1206, h: 2622, r: 187 };

export type IPhoneFinish = 'silver' | 'deep-blue';
const SRC: Record<IPhoneFinish, string> = {
  silver: '/images/devices/iphone-17-pro-silver.webp',
  'deep-blue': '/images/devices/iphone-17-pro-deep-blue.webp',
};

/** only the bezel, laid over a parent that is the screen itself */
export function Bezel({ finish = 'silver', className = '' }: { finish?: IPhoneFinish; className?: string }) {
  const at = (v: number, of: number) => `${(v / of) * 100}%`;
  return (
    <img
      src={SRC[finish]}
      alt=""
      aria-hidden
      draggable={false}
      className={`pointer-events-none absolute max-w-none select-none ${className}`}
      style={{ left: at(-SCREEN.x, SCREEN.w), top: at(-SCREEN.y, SCREEN.h), width: at(ART_W, SCREEN.w), height: at(ART_H, SCREEN.h) }}
    />
  );
}

/** the screen's width for a given phone width */
export const iphoneScreenW = (width: number) => (width * SCREEN.w) / ART_W;
/** phone width for a given height */
export const iphoneW = (height: number) => (height * ART_W) / ART_H;

export function IPhone({
  width,
  finish = 'silver',
  shadow = true,
  screenBg = '#fff',
  children,
}: {
  width: number;
  finish?: IPhoneFinish;
  shadow?: boolean;
  screenBg?: string;
  /* the screen, given its width in px */
  children: (screenW: number) => ReactNode;
}) {
  const s = width / ART_W;
  return (
    <div className="relative flex-none" style={{ width, height: ART_H * s }}>
      {shadow && (
        <span
          aria-hidden
          className="absolute"
          style={{ left: '8%', right: '8%', top: '6%', bottom: '2%', borderRadius: '18%', boxShadow: '0 50px 90px -30px rgba(0,0,0,0.6)' }}
        />
      )}
      <div
        className="absolute overflow-hidden"
        style={{ left: SCREEN.x * s, top: SCREEN.y * s, width: SCREEN.w * s, height: SCREEN.h * s, borderRadius: SCREEN.r * s, background: screenBg, isolation: 'isolate' }}
      >
        {children(SCREEN.w * s)}
      </div>
      <img src={SRC[finish]} alt="" aria-hidden draggable={false} className="pointer-events-none absolute inset-0 h-full w-full select-none" />
    </div>
  );
}
