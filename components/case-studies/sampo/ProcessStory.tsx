import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLive, useStill } from '../_shared/Live';
import { C } from './SampoUI';

/* ── Process boards ─────────────────────────────────
   One board per process step, each showing the thinking behind the
   step rather than describing it: where the teams' views met, how
   success was measured along the merchant's path, how the prototype
   was built with Claude, what testing changed, and how the rules
   were specified. Each plays through on its own; paused or with
   reduced motion it holds still. On phones the parts of a board stack
   instead of sitting side by side. */

const ui = 'Inter, system-ui, -apple-system, sans-serif';
const ease = [0.22, 1, 0.36, 1] as const;

function useCycle(n: number, ms: number) {
  const still = useStill();
  const { on } = useLive();
  const [i, setI] = useState(0);
  const hold = useRef(0);
  useEffect(() => {
    if (still || !on) return;
    const t = window.setInterval(() => {
      if (Date.now() < hold.current) return;
      setI((x) => (x + 1) % n);
    }, ms);
    return () => window.clearInterval(t);
  }, [n, ms, still, on]);
  const pick = (x: number) => {
    hold.current = Date.now() + 7000;
    setI(x);
  };
  return [i, pick] as const;
}

function Board({ children }: { children: ReactNode }) {
  return (
    <div className="grid h-full w-full place-items-center p-5 md:p-8" style={{ background: C.surf, fontFamily: ui, color: C.ink }}>
      <div className="grid w-full place-items-center lg:[zoom:1.2]">{children}</div>
    </div>
  );
}

/* 01 · each team was right about its part; together they pointed at one gap */
export function TeamsBoard() {
  const teams = [
    ['Product', 'Few merchants turn it on'],
    ['Data', 'The forecasts are accurate'],
    ['Engineering', 'The pricing logic works'],
  ];
  const ys = [17, 50, 83];
  const { stacked } = useLive();
  const gap = (
    <>
      <p className="mb-1 text-[11px] text-white/75">What nobody owned</p>
      <p className="text-[16px] font-semibold leading-snug">Merchants can’t see how it decides.</p>
    </>
  );
  if (stacked) {
    return (
      <Board>
        <div className="grid w-full max-w-[360px]">
          <div className="grid gap-2">
            {teams.map(([t, saw]) => (
              <div key={t} className="rounded-xl bg-white px-3.5 py-2.5" style={{ border: `1px solid ${C.line}` }}>
                <p className="text-[14px] font-semibold">{t}</p>
                <p className="text-[12.5px]" style={{ color: C.sub }}>
                  {saw}
                </p>
              </div>
            ))}
          </div>
          <span className="mx-auto h-6 w-[2px]" style={{ background: C.indigo }} aria-hidden />
          <div className="rounded-2xl px-4 py-3.5 text-center text-white" style={{ background: C.indigo }}>
            {gap}
          </div>
        </div>
      </Board>
    );
  }
  return (
    <Board>
      <div className="grid h-[230px] w-full max-w-[600px] grid-cols-[auto_minmax(48px,1fr)_minmax(0,1.1fr)]">
        <div className="flex flex-col justify-between">
          {teams.map(([t, saw], i) => (
            <motion.div
              key={t}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + i * 0.12, ease }}
              className="rounded-xl bg-white px-3.5 py-2"
              style={{ border: `1px solid ${C.line}` }}
            >
              <p className="text-[13px] font-semibold">{t}</p>
              <p className="text-[11px]" style={{ color: C.sub }}>
                {saw}
              </p>
            </motion.div>
          ))}
        </div>
        <motion.div
          className="h-full w-full"
          initial={{ clipPath: 'inset(0% 100% 0% 0%)' }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          transition={{ duration: 0.8, delay: 0.6, ease }}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
            {ys.map((y) => (
              <path key={y} d={`M0 ${y} C 55 ${y}, 45 50, 100 50`} fill="none" stroke={C.indigo} strokeWidth={2} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
        </motion.div>
        <div className="flex items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 1.3, ease }}
            className="rounded-2xl px-4 py-3.5 text-white"
            style={{ background: C.indigo }}
          >
            {gap}
          </motion.div>
        </div>
      </div>
    </Board>
  );
}

/* 02 · the merchant's path, and the number that tells us each step works */
const PATH: [string, string, string][] = [
  ['Starts a strategy', 'Activation rate', 'Do merchants try it?'],
  ['Gets there fast', 'Time to first strategy', 'Is setup clear?'],
  ['Keeps it on', '7-day disable rate', 'Do they trust it?'],
  ['Earns more', 'Revenue and profit lift', 'Is it worth it?'],
];
export function SuccessBoard() {
  const [k, pick] = useCycle(PATH.length, 2200);
  return (
    <Board>
      <div className="w-full max-w-[600px]">
        <div className="relative mb-6 grid grid-cols-4">
          <span className="absolute left-[12.5%] right-[12.5%] top-[9px] h-[2px]" style={{ background: C.line }} aria-hidden />
          <motion.span
            className="absolute left-[12.5%] top-[9px] h-[2px] origin-left"
            style={{ background: C.indigo, width: '75%' }}
            animate={{ scaleX: k / (PATH.length - 1) }}
            transition={{ duration: 0.6, ease }}
            aria-hidden
          />
          {PATH.map(([step], i) => (
            <button key={step} type="button" onClick={() => pick(i)} className="relative flex flex-col items-center gap-2 px-1">
              <span
                className="h-5 w-5 rounded-full border-2 transition-colors duration-300"
                style={{ background: i <= k ? C.indigo : '#fff', borderColor: i <= k ? C.indigo : C.line }}
              />
              <span className="text-center text-[12px] font-semibold transition-colors duration-300" style={{ color: i === k ? C.ink : C.sub }}>
                {step}
              </span>
            </button>
          ))}
        </div>
        <div className="mx-auto h-[96px] max-w-[360px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={k}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="rounded-2xl bg-white px-5 py-4 text-center"
              style={{ border: `1px solid ${C.line}` }}
            >
              <p className="text-[11px]" style={{ color: C.sub }}>
                We measure
              </p>
              <p className="text-[19px] font-bold" style={{ color: C.indigo }}>
                {PATH[k][1]}
              </p>
              <p className="text-[12px]" style={{ color: C.sub }}>
                {PATH[k][2]}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Board>
  );
}

/* 03 · a prompt, the screen it produced, then one round of changes */
const PROMPTS = [
  'Three modes side by side. Preview units, revenue and profit against today’s prices.',
  'Make the risk of each mode obvious, and recommend Balanced.',
];
const MINI = [
  { k: 'Careful', off: '10%', risk: 'Low risk', c: C.careful, text: '#0F7A4E', bars: [34, 28, 28] },
  { k: 'Balanced', off: '15%', risk: 'Medium risk', c: C.balanced, text: '#8A5A00', bars: [55, 46, 40] },
  { k: 'High Impact', off: '20%', risk: 'High risk', c: C.high, text: C.high, bars: [80, 62, 16] },
];
function useTyped(text: string, run: boolean, speed = 22) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    setN(0);
    const t = window.setInterval(() => setN((x) => (x >= text.length ? x : x + 1)), speed);
    return () => window.clearInterval(t);
  }, [text, run, speed]);
  return text.slice(0, n);
}
export function PromptBoard() {
  const still = useStill();
  const { on, stacked } = useLive();
  // 0 typing first prompt, 1 screen builds, 2 typing second prompt, 3 screen updates
  const [step, setPhase] = useState(0);
  const phase = still ? 3 : step;
  useEffect(() => {
    if (still || !on) return;
    const ms = [2600, 1800, 2000, 3200][phase];
    const t = window.setTimeout(() => setPhase((p) => (p + 1) % 4), ms);
    return () => window.clearTimeout(t);
  }, [phase, still, on]);
  const p1 = useTyped(PROMPTS[0], phase === 0);
  const p2 = useTyped(PROMPTS[1], phase === 2);
  const built = phase >= 1;
  const refined = phase === 3;
  return (
    <Board>
      <div className={`grid w-full items-center gap-5 ${stacked ? 'max-w-[400px]' : 'max-w-[640px] grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]'}`}>
        <div className="grid gap-2.5">
          <p className="text-[11px] font-semibold" style={{ color: C.sub }}>
            My prompt to Claude
          </p>
          <div className="min-h-[64px] rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-[12px] leading-snug" style={{ border: `1px solid ${C.line}` }}>
            {phase === 0 ? p1 : PROMPTS[0]}
          </div>
          <div
            className="min-h-[48px] rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-[12px] leading-snug transition-opacity duration-300"
            style={{ border: `1px solid ${C.line}`, opacity: phase >= 2 ? 1 : 0 }}
          >
            {phase === 2 ? p2 : PROMPTS[1]}
          </div>
        </div>
        <div className="rounded-2xl bg-white p-3" style={{ border: `1px solid ${C.line}` }}>
          <div className="mb-2.5 flex gap-1" aria-hidden>
            {['#F87171', '#FBBF24', '#34D399'].map((c) => (
              <span key={c} className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {MINI.map((m, i) => (
              <motion.div
                key={m.k}
                animate={{ opacity: built ? 1 : 0, y: built ? 0 : 8 }}
                transition={{ duration: 0.35, delay: built ? i * 0.12 : 0, ease }}
                className="relative rounded-lg p-2"
                style={{ border: `1.5px solid ${refined && i === 1 ? C.balanced : C.line}`, background: refined && i === 1 ? C.balancedBg : '#fff' }}
              >
                {refined && i === 1 && (
                  <motion.span
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute -top-2 right-1.5 rounded-full px-1.5 text-[8px] font-bold"
                    style={{ background: C.balanced, color: C.ink }}
                  >
                    Recommended
                  </motion.span>
                )}
                <p className="text-[10px] font-bold">{m.k}</p>
                <p className="text-[10px] font-semibold" style={{ color: m.text }}>
                  {m.off} off
                </p>
                <motion.p animate={{ opacity: refined ? 1 : 0, height: refined || stacked ? 'auto' : 0 }} className="overflow-hidden text-[9px]" style={{ color: C.sub }}>
                  {m.risk}
                </motion.p>
                <div className="mt-1.5 grid gap-1">
                  {m.bars.map((b, j) => (
                    <span key={j} className="h-1 overflow-hidden rounded-full" style={{ background: C.line }}>
                      <motion.span
                        className="block h-full rounded-full"
                        style={{ background: m.c }}
                        animate={{ width: built ? `${b}%` : '0%' }}
                        transition={{ duration: 0.6, delay: built ? 0.3 + i * 0.12 + j * 0.05 : 0, ease }}
                      />
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </Board>
  );
}

/* 04 · what testing found, shown in the interface itself, then the fix */
type Finding = { flow: string; found: string; before: ReactNode; after: ReactNode };
const btn = (t: string, kind: 'ghost' | 'red' | 'line') => (
  <span
    className="whitespace-nowrap rounded-lg px-3 py-1.5 text-[12px] font-semibold"
    style={
      kind === 'red'
        ? { background: C.red, color: '#fff' }
        : kind === 'line'
          ? { border: `1px solid ${C.line}`, color: C.ink, background: '#fff' }
          : { color: C.sub }
    }
  >
    {t}
  </span>
);
const FINDINGS: Finding[] = [
  {
    flow: 'Disable flow',
    found: 'Two buttons both said “Yes”.',
    before: (
      <div className="flex justify-end gap-2">
        {btn('Yes, Cancel', 'line')}
        {btn('Yes, Disable', 'red')}
      </div>
    ),
    after: (
      <div className="flex justify-end gap-2">
        {btn('Keep strategy', 'line')}
        {btn('Disable strategy', 'red')}
      </div>
    ),
  },
  {
    flow: 'Strategy details',
    found: 'One strategy showed two discounts.',
    before: (
      <div className="flex items-center gap-2 text-[12px] font-semibold">
        <span className="rounded-md px-2 py-1" style={{ background: C.indigoBg, color: C.indigo }}>15% off</span>
        <span style={{ color: C.faint }}>and</span>
        <span className="rounded-md px-2 py-1" style={{ background: C.indigoBg, color: C.indigo }}>20% off</span>
      </div>
    ),
    after: (
      <div className="flex items-center gap-2 text-[12px] font-semibold">
        <span className="rounded-md px-2 py-1" style={{ background: C.surf }}>2 views</span>
        <span style={{ color: C.faint }}>→</span>
        <span className="rounded-md px-2 py-1" style={{ background: C.indigoBg, color: C.indigo }}>15% off</span>
      </div>
    ),
  },
  {
    flow: 'Mode picker',
    found: '“Balanced” meant different things on two screens.',
    before: (
      <div className="flex flex-wrap justify-center gap-2 text-[11px]">
        <span className="rounded-md bg-white px-2 py-1" style={{ border: `1px solid ${C.line}` }}>Balanced · high discounts</span>
        <span className="rounded-md bg-white px-2 py-1" style={{ border: `1px solid ${C.line}` }}>Balanced · 15% off</span>
      </div>
    ),
    after: (
      <div className="flex gap-2 text-[11px]">
        <span className="rounded-md px-2 py-1 font-semibold" style={{ background: C.balancedBg, color: '#8A5A00' }}>Balanced · 15% off · Medium risk</span>
      </div>
    ),
  },
];
export function TestingBoard() {
  const still = useStill();
  const { on, stacked } = useLive();
  const [k, pick] = useCycle(FINDINGS.length, 4200);
  const [done, setFixed] = useState(false);
  const fixed = still || done;
  useEffect(() => {
    if (still || !on) return;
    setFixed(false);
    const t = window.setTimeout(() => setFixed(true), 1900);
    return () => window.clearTimeout(t);
  }, [k, still, on]);
  const f = FINDINGS[k];
  return (
    <Board>
      <div className="w-full max-w-[460px]">
        <div className={`mb-3 flex gap-1.5 ${stacked ? 'flex-wrap' : ''}`}>
          {FINDINGS.map((x, i) => (
            <button
              key={x.flow}
              type="button"
              onClick={() => pick(i)}
              className="rounded-full px-3 py-1 text-[11px] font-semibold transition-colors duration-300"
              style={{ background: i === k ? C.ink : '#fff', color: i === k ? '#fff' : C.sub, border: `1px solid ${i === k ? C.ink : C.line}` }}
            >
              {x.flow}
            </button>
          ))}
        </div>
        <div className="rounded-2xl bg-white p-4" style={{ border: `1px solid ${C.line}` }}>
          <div className={`mb-4 ${stacked ? 'h-[38px]' : 'h-[18px]'}`}>
            <AnimatePresence mode="wait">
              <motion.p
                key={`${k}-${fixed}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="text-[12px] font-semibold"
                style={{ color: fixed ? '#0F7A4E' : C.red }}
              >
                {fixed ? '✓ Fixed' : `Found in testing: ${f.found}`}
              </motion.p>
            </AnimatePresence>
          </div>
          <div className={`grid place-items-center ${stacked ? 'h-[64px]' : 'h-[44px]'}`}>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${k}-${fixed}`}
                initial={{ opacity: 0, filter: 'blur(4px)' }}
                animate={{ opacity: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, filter: 'blur(4px)' }}
                transition={{ duration: 0.25 }}
              >
                {fixed ? f.after : f.before}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Board>
  );
}

/* 05 · the handover: a pop-up redlined with the four placement rules */
const SPEC = ['Primary action on the right', 'One primary per view', 'Destructive is named and red', 'Tertiary goes far left'];
export function SpecBoard() {
  const [k, pick] = useCycle(SPEC.length, 2000);
  const { stacked } = useLive();
  const mark = (i: number) => (
    <span
      className="absolute grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold transition-all duration-300"
      style={{ background: i === k ? C.red : '#fff', color: i === k ? '#fff' : C.red, border: `1.5px solid ${C.red}`, transform: i === k ? 'scale(1.15)' : 'scale(1)' }}
    >
      {i + 1}
    </span>
  );
  const ring = (i: number) => ({ outline: i === k ? `2px dashed ${C.red}` : '2px dashed transparent', outlineOffset: 3, transition: 'outline-color .3s' });
  return (
    <Board>
      {/* side by side when there's room for the button row, else stacked */}
      <div className={`flex w-full flex-wrap items-center gap-x-6 gap-y-4 ${stacked ? 'max-w-[400px]' : 'max-w-[640px]'}`}>
        <div className="relative min-w-0 flex-[6_1_min(100%,340px)] rounded-2xl bg-white p-4 shadow-[0_18px_40px_-24px_rgba(20,18,43,0.4)]" style={{ border: `1px solid ${C.line}` }}>
          <p className="text-[14px] font-bold">Disable this strategy?</p>
          <p className="mb-5 mt-1 text-[11px]" style={{ color: C.sub }}>
            Prices go back to normal. Your results are kept.
          </p>
          {/* the real button row, drawn smaller on phones so the order holds */}
          <div className={`relative flex items-center ${stacked ? 'gap-1.5 [&_.rounded-lg]:px-1.5 [&_.rounded-lg]:text-[10px]' : 'gap-2'}`}>
            <span className="relative" style={ring(3)}>
              {btn('Learn more', 'ghost')}
              <span className="absolute -left-2 -top-5">{mark(3)}</span>
            </span>
            <span className="flex-1" />
            {btn('Keep strategy', 'line')}
            <span className="relative" style={ring(k === 1 ? 1 : k === 2 ? 2 : 0)}>
              {btn('Disable strategy', 'red')}
              <span className="absolute -right-2 -top-5 flex gap-0.5">
                <span className="relative h-5 w-5">{mark(0)}</span>
                <span className="relative h-5 w-5">{mark(1)}</span>
                <span className="relative h-5 w-5">{mark(2)}</span>
              </span>
            </span>
          </div>
        </div>
        <ol className="grid flex-[4_1_200px] gap-1.5">
          {SPEC.map((r, i) => (
            <li key={r}>
              <button
                type="button"
                onClick={() => pick(i)}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12px] transition-colors duration-300"
                style={{ background: i === k ? '#fff' : 'transparent', color: i === k ? C.ink : C.sub, fontWeight: i === k ? 600 : 500 }}
              >
                <span className="tabular-nums" style={{ color: C.red }}>
                  {i + 1}
                </span>
                {r}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </Board>
  );
}
