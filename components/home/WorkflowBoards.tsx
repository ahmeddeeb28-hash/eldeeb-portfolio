import { motion } from 'motion/react';
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { BrandMark, type Brand } from '../BrandMarks';

/* ── The five workflow boards ────────────────────────
   Each step is a picture of what happens, in four moments: the strip at the
   bottom names the moment and one line says what it shows. One made-up
   transfer screen goes through all five, and the section says it is an
   example. Everything sits at fixed points on a 580 by 350 stage (330 by 250
   on a phone), so the lines can join the parts they talk about. What is still to come shows
   faintly, so the whole path reads from the start. */

const INK = '#151412';
const GREEN = '#1F9D63';
const GREEN_TEXT = '#1A6B45';
const FLAG = '#B93E0A';
const SOFT = '#F7F6F2';
const EASE = [0.22, 1, 0.36, 1] as const;
const MOVE = { duration: 0.55, ease: EASE };
const edge = 'inset 0 0 0 1px rgba(0,0,0,0.1)';

type SceneProps = { at: number; s: boolean };
type Board = { label: string; skill?: string; tools: Brand[]; steps: [string, string][]; Scene: (p: SceneProps) => ReactNode };

/* something at a fixed place that comes in when its moment is reached */
function At({ x, y, w, h, on = true, dim = 0, from = 10, style, className = '', children }: { x: number; y: number; w?: number; h?: number; on?: boolean; dim?: number; from?: number; style?: CSSProperties; className?: string; children?: ReactNode }) {
  return (
    <motion.div initial={false} animate={{ opacity: on ? 1 : dim, y: on ? 0 : from }} transition={MOVE} className={`absolute ${className}`} style={{ left: x, top: y, width: w, height: h, ...style }}>
      {children}
    </motion.div>
  );
}

/* a line that draws itself from one part to another */
function Line({ d, on, c = INK, dash, arrow }: { d: string; on: boolean; c?: string; dash?: boolean; arrow?: [number, number] }) {
  return (
    <g>
      {dash ? (
        <motion.path d={d} fill="none" stroke={c} strokeWidth={1.5} strokeDasharray="4 4" initial={false} animate={{ opacity: on ? 0.45 : 0 }} transition={MOVE} />
      ) : (
        <motion.path d={d} fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ pathLength: { duration: 0.7, ease: EASE }, opacity: { duration: 0.15 } }} />
      )}
      {arrow && <motion.path d={`M${arrow[0] - 6} ${arrow[1] - 5}l6 5-6 5`} fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: 0.3, delay: on ? 0.4 : 0 }} />}
    </g>
  );
}
const Lines = ({ s, children }: { s: boolean; children: ReactNode }) => (
  <svg className="pointer-events-none absolute inset-0 overflow-visible" width={s ? 330 : 580} height={s ? 250 : 350}>
    {children}
  </svg>
);

function Badge({ ok, size = 20 }: { ok: boolean; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full text-white" style={{ width: size, height: size, background: ok ? GREEN : FLAG }}>
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d={ok ? 'M1.5 5.5L4 8l4.5-6' : 'M2 2l6 6M8 2L2 8'} />
      </svg>
    </span>
  );
}
const Me = ({ size = 28 }: { size?: number }) => (
  <span className="grid shrink-0 place-items-center rounded-full font-bold text-white" style={{ width: size, height: size, background: INK, fontSize: size * 0.42 }}>
    A
  </span>
);
const Person = ({ size = 28 }: { size?: number }) => (
  <span className="grid shrink-0 place-items-end justify-center overflow-hidden rounded-full bg-[#DAD6CC]" style={{ width: size, height: size }}>
    <svg width={size} height={size} viewBox="0 0 28 28" fill="#6B675F">
      <circle cx="14" cy="11" r="4.5" />
      <path d="M5 28c0-6 4-9.5 9-9.5s9 3.5 9 9.500z" />
    </svg>
  </span>
);

/* the example screen, 150 by 236, with every part at a known height so it can
   be pointed at: 1,000 SAR, minus 15 SAR, at a rate of 13 */
type ScreenProps = { x: number; y: number; k: number; on?: boolean; dim?: number; fee?: boolean; button?: string; second?: 'loud' | 'quiet'; off?: boolean; ring?: string; children?: ReactNode };
function Screen({ x, y, k, on = true, dim = 0, fee = true, button = 'Send 1,000 SAR', second, off = false, ring, children }: ScreenProps) {
  const row = (top: number, a: string, b: string) => (
    <span className="absolute inset-x-[8px] flex justify-between text-[10px] leading-none" style={{ top }}>
      <span className="text-black/65">{a}</span>
      <span className="font-semibold">{b}</span>
    </span>
  );
  return (
    <At x={x} y={y} w={150 * k} h={236 * k} on={on} dim={dim}>
      <div className="absolute left-0 top-0 h-[236px] w-[150px] origin-top-left rounded-[18px]" style={{ transform: `scale(${k})`, background: SOFT, boxShadow: ring ? `0 0 0 2px ${ring}` : '0 0 0 1px rgba(0,0,0,0.12), 0 14px 24px -16px rgba(0,0,0,0.35)' }}>
        <span className="absolute left-[12px] top-[13px] text-[11.5px] font-semibold leading-none">Review transfer</span>
        <span className="absolute left-[12px] top-[36px] text-[10px] leading-none text-black/65">They receive</span>
        <span className="absolute left-[12px] top-[49px] text-[20px] font-semibold leading-none tracking-[-0.03em]">12,805 EGP</span>
        <motion.span initial={false} animate={{ height: fee ? 72 : 50, borderRadius: off ? 0 : 12 }} transition={MOVE} className="absolute left-[10px] top-[80px] w-[130px] bg-white" style={{ boxShadow: edge }}>
          {row(11, 'You send', '1,000 SAR')}
          {row(30, 'Rate', '13')}
          <motion.span initial={false} animate={{ opacity: fee ? 1 : 0 }} transition={{ duration: 0.4, delay: fee ? 0.2 : 0 }} className="absolute inset-x-[3px] top-[45px] block h-[22px] rounded-[7px]" style={{ background: 'rgba(31,157,99,0.15)', color: GREEN_TEXT }}>
            <span className="absolute inset-x-[5px] top-[6px] flex justify-between text-[10px] font-semibold leading-none">
              <span>Fee</span>
              <span>15 SAR</span>
            </span>
          </motion.span>
        </motion.span>
        {second && (
          <motion.span initial={false} animate={{ background: second === 'loud' ? '#6D4AE8' : 'rgba(0,0,0,0)', color: second === 'loud' ? '#FFFFFF' : INK }} transition={MOVE} className="absolute left-[10px] top-[160px] grid h-[28px] w-[130px] place-items-center rounded-[10px] text-[10.5px] font-semibold">
            Schedule
          </motion.span>
        )}
        <motion.span initial={false} animate={{ background: off ? '#6D4AE8' : INK }} transition={MOVE} className="absolute left-[10px] top-[194px] grid h-[31px] w-[130px] place-items-center rounded-[11px] text-[11px] font-semibold text-white">
          {button}
        </motion.span>
        {children}
      </div>
    </At>
  );
}

function Tap({ x, y }: { x: number; y: number }) {
  return (
    <span className="absolute" style={{ left: x, top: y }}>
      <motion.span className="absolute -left-3 -top-3 h-7 w-7 rounded-full border-2" style={{ borderColor: GREEN }} animate={{ scale: [0.4, 1.3], opacity: [0.9, 0] }} transition={{ duration: 1.3, repeat: 2, ease: 'easeOut' }} />
      <svg width="20" height="22" viewBox="0 0 20 22" className="absolute left-0 top-0">
        <path d="M2 2l15 8-6.5 1.500L8 18z" fill="#fff" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/* 1 · a sketch, the same screen in Figma, then the same screen working */
function DesignScene({ at, s }: SceneProps) {
  const k = s ? 0.62 : 1;
  const X = s ? [4, 118, 232] : [14, 215, 416];
  const y = s ? 34 : 42;
  const mid = y + 118 * k;
  const head = (i: number, mark: ReactNode, t: string) => (
    <At key={t} x={X[i]} y={s ? 2 : 4} on={at >= i} dim={0.25} className={`flex items-center gap-1.5 whitespace-nowrap font-semibold ${s ? 'text-[11.5px]' : 'text-[13.5px]'}`}>
      {mark}
      {t}
    </At>
  );
  const m = s ? 18 : 24;
  const chip = (x: number, ok: boolean, t: string) => (
    <At x={x} y={s ? 200 : 299} on={at >= 3} className={`flex items-center gap-2 whitespace-nowrap rounded-full font-semibold ${s ? 'py-1.5 pe-3 ps-1.5 text-[12px]' : 'py-2 pe-4 ps-2 text-[14px]'}`} style={{ background: SOFT, boxShadow: edge }}>
      <Badge ok={ok} size={s ? 20 : 24} />
      <span className={ok ? '' : 'text-black/60 line-through'}>{t}</span>
    </At>
  );
  return (
    <>
      {head(0, <svg width={m} height={m} viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round"><path d="M4 20l1-5L16 4l4 4L9 19z" /></svg>, 'Sketch')}
      {head(1, <BrandMark tool="Figma" size={m} />, 'Figma')}
      {head(2, <BrandMark tool="Claude Code" size={m} />, 'Prototype')}
      <At x={X[0]} y={y} w={150 * k} h={236 * k}>
        {/* drawn by hand, on purpose */}
        <svg viewBox="0 0 150 236" width={150 * k} height={236 * k} fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 3C50 1 98 4 136 2c9 0 12 5 12 13 1 66-1 138 0 205 0 9-4 13-12 13-40 1-82-1-121 1-9 0-13-4-13-13C3 152 0 84 2 17 2 8 6 3 14 3z" fill="#FFFDF6" />
          <path d="M14 20c16-2 32 1 50-1M14 42c10 1 20-1 31 0" opacity=".55" />
          <path d="M14 62c6-9 9-8 9 1s6 4 9-3 7-4 8 3 9 2 12-5 8 0 11 5 12-1 18-4" strokeWidth="2.6" />
          <path d="M12 84c42-2 84 1 126-1 2 22-1 46 1 68-42 2-85-1-127 1-1-22 1-46 0-68z" />
          <path d="M21 100c12-1 20 1 31 0M106 99c8 1 14 0 22 1M21 118c9 1 15-1 24 0M112 118c6-1 10 1 16 0" opacity=".55" />
          <path d="M21 137c8-1 13 1 19 0M100 133c4-5 9-5 9 0s-6 5-6 9M103 147v.500" stroke={FLAG} strokeWidth="2.4" />
          <path d="M13 196c42-3 84 0 125-1 2 9 0 20 1 29-42 2-84 0-126 1-2-9 1-20 0-29zM50 211c16-2 34 1 52-1" />
        </svg>
      </At>
      <Screen x={X[1]} y={y} k={k} on={at >= 1} dim={0.16} fee={false} ring="#2563EB">
        {[[-4, -4], [146, -4], [-4, 232], [146, 232]].map(([l, t]) => (
          <span key={`${l}${t}`} className="absolute h-2 w-2 bg-white" style={{ left: l, top: t, boxShadow: 'inset 0 0 0 1.5px #2563EB' }} />
        ))}
      </Screen>
      <Screen x={X[2]} y={y} k={k} on={at >= 2} dim={0.16} fee={at >= 3} ring={INK}>
        {at === 2 && (
          <>
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, delay: 0.9 }} className="absolute left-[10px] top-[194px] grid h-[31px] w-[130px] place-items-center rounded-[11px] text-[11px] font-semibold text-white" style={{ background: GREEN_TEXT }}>
              Sent
            </motion.span>
            <Tap x={100} y={210} />
          </>
        )}
      </Screen>
      <Lines s={s}>
        {[0, 1].map((i) => {
          const a = X[i] + 150 * k + (s ? 5 : 11);
          const b = X[i + 1] - (s ? 5 : 11);
          return <Line key={i} on={at >= i + 1} d={`M${a} ${mid}H${b}`} arrow={[b, mid]} />;
        })}
      </Lines>
      {chip(s ? 4 : 196, true, 'Show the fee')}
      {chip(s ? 148 : 366, false, s ? 'Gradient header' : 'Add a gradient header')}
    </>
  );
}

/* 2 · each rule is tied to the part of the screen that breaks it */
function SystemScene({ at, s }: SceneProps) {
  const k = s ? 1 : 1.36;
  const sx = s ? 176 : 356;
  const sy = s ? 6 : 12;
  const rx = s ? 2 : 14;
  const rw = s ? 138 : 244;
  const ry = s ? [52, 114, 176] : [84, 166, 248];
  const rh = s ? 54 : 70;
  const part = [104, 174, 209]; // where each rule lands on the screen
  const R: [ReactNode, string, string][] = [
    [<svg key="a" width="26" height="26" viewBox="0 0 26 26" fill="none" stroke={INK} strokeWidth="2.5"><path d="M3 24V13A10 10 0 0 1 13 3h11" /></svg>, 'Round corners', '12'],
    [<span key="b" className="grid w-[26px] gap-1"><span className="h-[11px] rounded-[4px]" style={{ background: INK }} /><span className="h-[11px] rounded-[4px]" style={{ boxShadow: `inset 0 0 0 1.5px ${INK}` }} /></span>, 'One main button', 'per screen'],
    [<span key="c" className="block h-[26px] w-[26px] rounded-full" style={{ background: INK }} />, 'Button colour', 'ink'],
  ];
  const fixed = at >= 3;
  return (
    <>
      <div className="absolute rounded-[18px]" style={{ left: rx - (s ? 2 : 12), top: s ? 4 : 12, width: rw + (s ? 4 : 24), height: s ? 240 : 322, background: SOFT, boxShadow: edge }} />
      <div className={`absolute flex items-center gap-2 font-semibold ${s ? 'text-[12px]' : 'text-[15px]'}`} style={{ left: rx + (s ? 8 : 4), top: s ? 18 : 34 }}>
        <BrandMark tool="Claude" size={s ? 22 : 30} />
        My rules
      </div>
      {R.map(([pic, t, v], i) => (
        <At key={t} x={rx + (s ? 4 : 0)} y={ry[i]} w={rw - (s ? 8 : 0)} h={rh} className={`flex items-center rounded-[12px] bg-white ${s ? 'gap-2 px-2' : 'gap-3.5 px-4'}`} style={{ boxShadow: at >= 2 ? `inset 0 0 0 2px ${fixed ? GREEN : FLAG}` : edge, transition: 'box-shadow .4s' }}>
          <span className={s ? 'scale-[0.8]' : ''}>{pic}</span>
          <span className={`min-w-0 font-semibold leading-tight ${s ? 'text-[11.5px]' : 'text-[14.5px]'}`}>
            {t}
            <span className={`block font-normal text-black/65 ${s ? 'text-[11px]' : 'text-[13px]'}`}>{v}</span>
          </span>
        </At>
      ))}
      <Screen x={sx} y={sy} k={k} on={at >= 1} dim={0.3} off={!fixed} second={fixed ? 'quiet' : 'loud'}>
        {at === 1 && <motion.span className="absolute inset-x-0 h-10 border-b-2" style={{ borderColor: GREEN, background: 'linear-gradient(transparent, rgba(31,157,99,0.22))' }} initial={{ top: -30 }} animate={{ top: [-30, 190, -30] }} transition={{ duration: 2.2, ease: 'easeInOut' }} />}
        {[[76, fixed ? 80 : 80], [157, 34], [191, 37]].map(([t, h], i) => (
          <motion.span key={i} initial={false} animate={{ opacity: at === 2 ? 1 : 0 }} transition={{ duration: 0.3, delay: at === 2 ? i * 0.25 : 0 }} className="absolute inset-x-[5px] rounded-[10px]" style={{ top: t, height: h, boxShadow: `inset 0 0 0 2px ${FLAG}` }} />
        ))}
      </Screen>
      <Lines s={s}>
        {ry.map((y, i) => {
          const a = [rx + rw - (s ? 4 : 0), y + rh / 2];
          const b = [sx - 1 + (s ? 4 : 6), sy + part[i] * k];
          const c = (a[0] + b[0]) / 2;
          return <Line key={i} on={at >= 2} c={fixed ? GREEN : FLAG} d={`M${a[0]} ${a[1]}C${c} ${a[1]} ${c} ${b[1]} ${b[0]} ${b[1]}`} />;
        })}
      </Lines>
      {ry.map((y, i) => (
        <motion.span key={y} initial={false} animate={{ opacity: at >= 2 ? 1 : 0, scale: at >= 2 ? 1 : 0.5 }} transition={MOVE} className="absolute" style={{ left: rx + rw - (s ? 16 : 12), top: y - (s ? 6 : 8) }}>
          <Badge ok={fixed} size={s ? 18 : 24} />
        </motion.span>
      ))}
    </>
  );
}

/* 3 · the sources go in, every comment points at its spot, one is left to discuss */
function ReviewScene({ at, s }: SceneProps) {
  const k = s ? 0.86 : 1.22;
  const sx = s ? 2 : 12;
  const sy = s ? 22 : 30;
  const cx = s ? 158 : 268;
  const cw = s ? 170 : 300;
  const ch = s ? 62 : 82;
  const cy = s ? [4, 74, 144] : [14, 108, 202];
  const C: [Brand, string, string, number][] = [
    ['Confluence', 'Requirement', s ? 'Show the fee' : 'Show the fee before they confirm', 138],
    ['Figma', 'Guideline', s ? 'Say what it does' : 'Say what the button does', 209],
    ['Claude', 'Suggestion', s ? 'Add arrival time' : 'Show when the money arrives', 58],
  ];
  // top to bottom in the same order as the screen, so the lines never cross
  const order = [2, 0, 1];
  const fixed = at >= 2;
  const src: [Brand, string][] = [['Jira', 'The task'], ['Confluence', 'The spec'], ['Figma', 'The system']];
  return (
    <>
      <Screen x={sx} y={sy} k={k} fee={fixed} button={fixed ? 'Send 1,000 SAR' : 'Proceed'}>
        {C.map(([, , , y], i) => {
          const gone = i < 2 && fixed;
          return (
            <motion.span key={y} initial={false} animate={{ opacity: at >= 1 && !gone ? 1 : 0, scale: at >= 1 && !gone ? 1 : 0.4 }} transition={{ duration: 0.35, ease: EASE, delay: at === 1 ? i * 0.25 : 0 }} className="absolute right-[-9px] h-[18px] w-[18px] rounded-full border-[3px] border-white" style={{ top: y - 9, background: FLAG, boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }} />
          );
        })}
      </Screen>
      {/* what the Skill reads first */}
      {src.map(([b, t], i) => (
        <At key={t} x={cx} y={cy[i] + (s ? 6 : 8)} w={s ? 104 : 172} h={s ? 48 : 64} on={at === 0} from={-8} className={`flex items-center rounded-[14px] font-semibold ${s ? 'gap-2 px-2 text-[11.5px]' : 'gap-3 px-4 text-[15px]'}`} style={{ background: SOFT, boxShadow: edge }}>
          <BrandMark tool={b} size={s ? 24 : 34} />
          {t}
        </At>
      ))}
      <At x={s ? 286 : 506} y={s ? 76 : 116} on={at === 0}>
        <span className="block rounded-full shadow-[0_0_0_1px_rgba(0,0,0,0.12),0_12px_24px_-10px_rgba(0,0,0,0.4)]">
          <BrandMark tool="Claude" size={s ? 42 : 64} />
        </span>
      </At>
      <Lines s={s}>
        {cy.map((y, i) => {
          const a = [cx + (s ? 104 : 172), y + (s ? 30 : 40)];
          const b = s ? [285, 97] : [504, 148];
          const c = (a[0] + b[0]) / 2;
          return <Line key={`s${i}`} on={at === 0} c={GREEN} d={`M${a[0]} ${a[1]}C${c} ${a[1]} ${c} ${b[1]} ${b[0]} ${b[1]}`} />;
        })}
        {order.map((n, i) => {
          const a = [sx + 150 * k + 9, sy + C[n][3] * k];
          const b = [cx, cy[i] + ch / 2];
          const c = (a[0] + b[0]) / 2;
          return <Line key={`c${n}`} on={at >= 1 && !(fixed && n < 2)} c={FLAG} d={`M${a[0]} ${a[1]}C${c} ${a[1]} ${c} ${b[1]} ${b[0]} ${b[1]}`} />;
        })}
      </Lines>
      {order.map((n, i) => {
        const [b, tag, t] = C[n];
        const done = fixed && n < 2;
        return (
          <At key={tag} x={cx} y={cy[i]} w={cw} h={ch} on={at >= 1 && !(at === 3 && n < 2)} dim={at === 3 && n < 2 ? 0.7 : 0} from={at === 3 ? 0 : 10} className={`flex items-center rounded-[14px] bg-white ${s ? 'gap-2 px-2.5' : 'gap-3.5 px-4'}`} style={{ boxShadow: at === 3 && n === 2 ? `inset 0 0 0 2px ${INK}` : edge }}>
            <BrandMark tool={b} size={s ? 24 : 34} />
            <span className="min-w-0 flex-1 leading-tight">
              <span className={`block text-black/65 ${s ? 'text-[11px]' : 'text-[13px]'}`}>{tag}</span>
              <span className={`block font-semibold ${s ? 'text-[12px]' : 'text-[15px]'}`}>{t}</span>
            </span>
            <motion.span initial={false} animate={{ scale: done ? 1 : 0, opacity: done ? 1 : 0 }} transition={MOVE} className={n === 2 ? 'hidden' : ''}>
              <Badge ok size={s ? 18 : 24} />
            </motion.span>
          </At>
        );
      })}
      <At x={cx} y={s ? 214 : 300} w={cw} on={at === 3} className={`flex items-center gap-2.5 font-semibold ${s ? 'text-[12px]' : 'text-[14.5px]'}`}>
        <span className="flex -space-x-1.5">
          <Person size={s ? 24 : 34} />
          <Me size={s ? 24 : 34} />
          <Person size={s ? 24 : 34} />
        </span>
        We discuss one
      </At>
    </>
  );
}

/* 4 · one screen splits into what each team opens, once I have read it */
function HandoffScene({ at, s }: SceneProps) {
  const k = s ? 0.58 : 0.98;
  const sx = s ? 0 : 10;
  const sy = s ? 54 : 58;
  const gx = s ? 118 : 216;
  const gy = s ? 122 : 174;
  const g = s ? 17 : 25;
  const dx = s ? 158 : 292;
  const dw = s ? 170 : 276;
  const dh = s ? 76 : 106;
  const dy = s ? [2, 86, 170] : [6, 122, 238];
  const sent = at >= 3;
  const bar = (w: string, o = 0.14) => <span className="block h-[5px] rounded-full" style={{ width: w, background: `rgba(0,0,0,${o})` }} />;
  const tick = (t: string) => (
    <span key={t} className={`flex items-center gap-1.5 leading-none ${s ? 'text-[10.5px]' : 'text-[12.5px]'}`}>
      <span className="grid h-[11px] w-[11px] place-items-center rounded-[3px] text-white" style={{ background: '#0052CC' }}>
        <svg width="7" height="7" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M1.5 5.500L4 8l4.5-6" /></svg>
      </span>
      {t}
    </span>
  );
  const T: [Brand, string, ReactNode][] = [
    ['Jira', 'Engineering', <span key="j" className="grid gap-[6px]">{['States', 'Rules', 'Questions'].map(tick)}</span>],
    [
      'Confluence',
      'Product',
      <span key="c" className={`grid leading-tight ${s ? 'gap-1 text-[10.5px]' : 'gap-1.5 text-[12.5px]'}`}>
        <span className="font-semibold">Why we need it</span>
        {bar('92%')}
        <span className="font-semibold">How we measure it</span>
        {bar('70%')}
      </span>,
    ],
    [
      'Figma',
      'Art and motion',
      <span key="f" className={`flex items-end ${s ? 'gap-1' : 'gap-2'}`}>
        {[0, 1, 2].map((i) => (
          <span key={i} className="grid gap-1">
            <span className="block rounded-[2px] bg-[#FFE08A]" style={{ width: s ? 20 : 30, height: s ? 9 : 13 }} />
            <span className="flex flex-col justify-between rounded-[4px] bg-[#F7F6F2] p-[3px]" style={{ width: s ? 20 : 30, height: s ? 32 : 46, boxShadow: edge }}>
              <span className="h-[3px] w-2/3 rounded bg-black/25" />
              <span className="rounded-[2px]" style={{ height: s ? 5 : 8, background: i === 2 ? GREEN : INK }} />
            </span>
          </span>
        ))}
      </span>,
    ],
  ];
  return (
    <>
      <Screen x={sx} y={sy} k={k} />
      <Lines s={s}>
        <Line on={at >= 1} dash d={`M${sx + 150 * k + 4} ${gy}H${gx - g}`} />
        <Line on={sent} c={GREEN} d={`M${sx + 150 * k + 4} ${gy}H${gx - g}`} />
        {dy.map((y) => {
          const b = y + dh / 2;
          const c = (gx + g + dx) / 2;
          const d = `M${gx + g} ${gy}C${c} ${gy} ${c} ${b} ${dx - 3} ${b}`;
          return (
            <g key={y}>
              <Line on={at >= 1} dash d={d} />
              <Line on={sent} c={GREEN} d={d} />
            </g>
          );
        })}
      </Lines>
      {/* nothing passes until I have read it */}
      <At x={gx - g} y={gy - g} on={at >= 1} className="rounded-full" style={{ boxShadow: `0 0 0 4px #fff, 0 0 0 ${at === 2 ? 8 : 5}px ${sent ? GREEN : at === 2 ? '#F2BE6E' : 'rgba(0,0,0,0.15)'}`, transition: 'box-shadow .4s' }}>
        <Me size={g * 2} />
      </At>
      <At x={gx - 50} y={gy + g + (s ? 9 : 14)} w={100} on={at >= 2} className={`text-center font-semibold leading-tight ${s ? 'text-[11px]' : 'text-[13.5px]'}`}>
        I read it
      </At>
      {T.map(([b, team, body], i) => (
        <At key={team} x={dx} y={dy[i]} w={dw} h={dh} on={at >= 1} dim={0.2} className={`grid items-center rounded-[14px] bg-white ${s ? 'grid-cols-[62px_minmax(0,1fr)] gap-2 px-2.5' : 'grid-cols-[104px_minmax(0,1fr)] gap-3 px-4'}`} style={{ boxShadow: sent ? `inset 0 0 0 2px ${GREEN}` : edge, transition: 'box-shadow .4s' }}>
          <span>
            <BrandMark tool={b} size={s ? 22 : 32} />
            <span className={`mt-1.5 block font-semibold leading-tight ${s ? 'text-[11px]' : 'text-[14px]'}`}>{team}</span>
          </span>
          {body}
        </At>
      ))}
    </>
  );
}

/* 5 · a rough note becomes a page that shows the change, then says why */
function InsightScene({ at, s }: SceneProps) {
  const px = s ? 122 : 222;
  const pw = s ? 206 : 348;
  const half = (pw - (s ? 30 : 52)) / 2;
  const crop = (after: boolean) => {
    const r = (a: string, b: string) => (
      <span className="flex justify-between">
        <span className="text-black/65">{a}</span>
        <span className="font-semibold">{b}</span>
      </span>
    );
    return (
      <span className="block" style={{ width: half }}>
        <span className={`mb-1.5 flex items-center gap-1.5 font-semibold ${s ? 'text-[11px]' : 'text-[13px]'}`}>
          <Badge ok={after} size={s ? 14 : 18} />
          {after ? 'After' : 'Before'}
        </span>
        <span className={`grid content-start rounded-[10px] bg-white ${s ? 'h-[84px] gap-1.5 p-2 text-[10px] leading-none' : 'h-[118px] gap-2 p-3 text-[12px] leading-none'}`} style={{ boxShadow: edge }}>
          {r('Send', '1,000')}
          {r('Rate', '13')}
          {after ? (
            <span className="-mx-1 flex justify-between rounded px-1 py-[3px] font-semibold" style={{ background: 'rgba(31,157,99,0.15)', color: GREEN_TEXT }}>
              <span>Fee</span>
              <span>15</span>
            </span>
          ) : (
            <span className="-mx-1 rounded border border-dashed px-1 py-[2px] text-center font-semibold" style={{ borderColor: FLAG, color: FLAG }}>
              ?
            </span>
          )}
          <span className="border-t border-black/10 pt-[6px]">{r('Get', '12,805')}</span>
        </span>
      </span>
    );
  };
  const say = (y: number, a: string, b: string, on: boolean) => (
    <At x={px + (s ? 12 : 20)} y={y} w={pw - (s ? 24 : 40)} on={on} className={`leading-tight ${s ? 'text-[11.5px]' : 'text-[14px]'}`}>
      <span className="block text-black/65">{a}</span>
      <span className="block font-semibold">{b}</span>
    </At>
  );
  return (
    <>
      <At x={s ? 2 : 12} y={s ? 30 : 46} w={s ? 92 : 156} h={s ? 104 : 168}>
        <div className={`h-full w-full -rotate-3 bg-[#FFE08A] shadow-[0_14px_22px_-14px_rgba(0,0,0,0.45)] ${s ? 'p-2.5 text-[13px] leading-[1.35]' : 'p-4 text-[20px] leading-[1.4]'}`} style={{ fontFamily: '"Bradley Hand", "Segoe Print", "Comic Sans MS", cursive' }}>
          fee hidden!
          <br />
          ppl confused
          <br />
          → show it
        </div>
      </At>
      <Lines s={s}>
        <Line on={at >= 1} d={s ? 'M97 84H117' : 'M176 130H214'} arrow={s ? [117, 84] : [214, 130]} />
      </Lines>
      <At x={px} y={s ? 2 : 8} w={pw} h={s ? 246 : 334} on={at >= 1} dim={0.2} className="rounded-[16px]" style={{ background: SOFT, boxShadow: at >= 3 ? `inset 0 0 0 2px ${GREEN}` : edge, transition: 'box-shadow .4s' }}>
        <span className={`absolute flex items-center gap-2 font-semibold ${s ? 'left-3 top-2.5 text-[12px]' : 'left-5 top-4 text-[16px]'}`}>
          <BrandMark tool="Confluence" size={s ? 20 : 28} />
          This week in design
        </span>
        <span className={`absolute flex ${s ? 'left-3 top-[40px] gap-[6px]' : 'left-5 top-[60px] gap-3'}`}>
          {crop(false)}
          {crop(true)}
        </span>
      </At>
      {say(s ? 158 : 222, 'Why', 'The total looked wrong', at >= 2)}
      {say(s ? 200 : 278, 'We’ll measure', 'Finished transfers', at >= 2)}
      <At x={s ? 2 : 12} y={s ? 172 : 250} w={s ? 112 : 190} on={at >= 3} className={`font-semibold leading-tight ${s ? 'text-[11.5px]' : 'text-[14.5px]'}`}>
        <span className="mb-2 flex -space-x-1.5">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="rounded-full shadow-[0_0_0_2px_#fff]">
              <Person size={s ? 24 : 36} />
            </span>
          ))}
        </span>
        Every team sees the same page
      </At>
    </>
  );
}

const BOARDS: Board[] = [
  {
    label: 'From sketch to prototype',
    skill: 'deeb-tweaks',
    tools: ['Figma', 'Claude Code'],
    steps: [
      ['Idea', 'I start with a rough idea.'],
      ['Design', 'I design it in Figma.'],
      ['Prototype', 'Claude Code makes it work, so people can tap it.'],
      ['Tweaks', 'My Skill suggests changes. I accept or reject them.'],
    ],
    Scene: DesignScene,
  },
  {
    label: 'Rules against the screen',
    skill: 'SKILL.md',
    tools: ['Figma', 'Claude'],
    steps: [
      ['Rules', 'I write the rules into one Skill.'],
      ['Scan', 'Claude checks the screen against them.'],
      ['Flag', 'It points at each part that breaks a rule.'],
      ['Fix', 'I approve the fixes, and the screen matches.'],
    ],
    Scene: SystemScene,
  },
  {
    label: 'The review before the review',
    skill: 'better-design-reviews',
    tools: ['Jira', 'Confluence', 'Figma'],
    steps: [
      ['Read', 'My Skill reads the task, the spec and the system.'],
      ['Comment', 'Every comment shows its spot and its source.'],
      ['Fix', 'The clear ones are fixed before we meet.'],
      ['Meet', 'The meeting is for the one real choice left.'],
    ],
    Scene: ReviewScene,
  },
  {
    label: 'One screen, three teams',
    tools: ['Jira', 'Confluence', 'Figma'],
    steps: [
      ['Design', 'It starts with one approved screen.'],
      ['Draft', 'Claude writes it up for each team, in their tool.'],
      ['Check', 'Everything waits until I read it.'],
      ['Send', 'Then each team gets its own version.'],
    ],
    Scene: HandoffScene,
  },
  {
    label: 'From a note to a page',
    skill: 'weekly-design-tracker',
    tools: ['Claude', 'Confluence'],
    steps: [
      ['Note', 'I write a rough note, the way I’d say it.'],
      ['Show', 'Claude turns it into a before and after.'],
      ['Explain', 'It adds the reason and what we’ll measure.'],
      ['Share', 'I approve it, and everyone reads the same page.'],
    ],
    Scene: InsightScene,
  },
];
export const MOMENTS = 4;

/* drawn at its own width, then scaled to fill the room it has */
export function WorkflowBoard({ i, at, small }: { i: number; at: number; small: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  const w = small ? 354 : 628;
  useLayoutEffect(() => {
    const b = box.current;
    const c = inner.current;
    if (!b || !c) return;
    const fit = () => setK(Math.min(1.35, b.clientWidth / w, b.clientHeight / Math.max(1, c.offsetHeight)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(b);
    ro.observe(c);
    return () => ro.disconnect();
  }, [w]);
  const b = BOARDS[i];
  return (
    <div ref={box} dir="ltr" className="absolute inset-0" aria-hidden>
      <div ref={inner} className="absolute left-1/2 top-1/2 overflow-hidden rounded-[22px] bg-white shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)]" style={{ width: w, color: INK, transform: `translate(-50%, -50%) scale(${k})` }}>
        {!small && (
          <div className="flex h-[54px] items-center justify-between border-b border-black/[0.08] px-6 text-[14px]">
            <span className="flex items-center gap-2 font-semibold">
              <span className="h-2 w-2 rounded-full" style={{ background: GREEN }} />
              {b.label}
            </span>
            <span className="flex items-center gap-2.5">
              {b.skill && <span className="font-mono text-[12.5px] text-black/65">{b.skill}</span>}
              <span className="flex -space-x-1.5">
                {b.tools.map((t) => (
                  <BrandMark key={t} tool={t} size={26} ring="#fff" />
                ))}
              </span>
            </span>
          </div>
        )}
        <div className={`relative mx-auto ${small ? 'my-3 h-[250px] w-[330px]' : 'my-5 h-[350px] w-[580px]'}`}>
          <b.Scene at={at} s={small} />
        </div>
        <div className={`border-t border-black/[0.08] ${small ? 'px-3 pb-3 pt-2.5' : 'px-6 pb-5 pt-4'}`}>
          <motion.span key={at} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }} className={`block font-semibold leading-tight ${small ? 'min-h-[32px] text-[13.5px]' : 'text-[17px]'}`}>
            {b.steps[at][1]}
          </motion.span>
          <span className={`grid grid-cols-4 ${small ? 'mt-1.5 gap-1.5 text-[11.5px]' : 'mt-3.5 gap-2.5 text-[13px]'}`}>
            {b.steps.map(([t], n) => (
              <span key={t} className={n === at ? 'font-semibold' : 'text-black/65'} style={n === at ? { color: GREEN_TEXT } : undefined}>
                <span className="mb-1.5 block h-[3px] rounded-full transition-colors duration-300" style={{ background: n < at ? INK : n === at ? GREEN : 'rgba(0,0,0,0.12)' }} />
                {t}
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
