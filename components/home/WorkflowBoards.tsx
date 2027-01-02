import { motion } from 'motion/react';
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { BrandMark, type Brand } from '../BrandMarks';

/* ── The five workflow boards ────────────────────────
   One made-up transfer screen goes through every step: drafted, checked
   against the system, reviewed, handed over and reported. The steps, labels
   and Skill names are the ones Ahmad uses; the screen is an example and the
   panel says so. Each board plays through and holds; `still` shows the end. */

const GOLD = '#F2BE6E';
const EASE = [0.22, 1, 0.36, 1] as const;
const line = 'rgba(255,255,255,0.14)';

const Play = createContext({ still: false, small: false });
const useSmall = () => useContext(Play).small;

/* counts 0..n, holds on n, then plays again */
function useBeat(n: number, ms = 950, hold = 5) {
  const { still } = useContext(Play);
  const [k, setK] = useState(0);
  useEffect(() => {
    if (still) return;
    setK(0);
    const t = setInterval(() => setK((x) => (x >= n + hold ? 0 : x + 1)), ms);
    return () => clearInterval(t);
  }, [n, ms, hold, still]);
  return still ? n : Math.min(k, n);
}

/* draws a board at its own width, then scales it to fill the panel */
export function WorkflowBoard({ i, still, small }: { i: number; still: boolean; small: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(1);
  const w = small ? 340 : 600;
  useLayoutEffect(() => {
    const b = box.current;
    const c = inner.current;
    if (!b || !c) return;
    const fit = () => setS(Math.min(small ? 1.1 : 1.3, (b.clientWidth - (small ? 20 : 56)) / w, (b.clientHeight - (small ? 20 : 56)) / Math.max(1, c.offsetHeight)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(b);
    ro.observe(c);
    return () => ro.disconnect();
  }, [w, small]);
  const B = [DesignBoard, SystemBoard, ReviewBoard, HandoffBoard, InsightBoard][i];
  return (
    <Play.Provider value={{ still, small }}>
      <div ref={box} className="absolute inset-0 overflow-hidden" aria-hidden>
        <div ref={inner} className="absolute left-1/2 top-1/2 text-white" style={{ width: w, transform: `translate(-50%, -50%) scale(${s})` }}>
          <B />
        </div>
      </div>
    </Play.Provider>
  );
}

/* tools in, the Skill, and what comes out */
function Pipe({ from, skill, out }: { from: Brand[]; skill: string; out: string }) {
  const small = useSmall();
  return (
    <div className={`flex items-center ${small ? 'mb-3 gap-2 text-[11.5px]' : 'mb-6 gap-3 text-[13px]'}`}>
      <span className="flex -space-x-1.5">
        {from.map((t) => (
          <BrandMark key={t} tool={t} size={small ? 22 : 28} ring="#12100E" />
        ))}
      </span>
      <Flow />
      <span className={`whitespace-nowrap rounded-full font-mono ${small ? 'px-2.5 py-1' : 'px-3 py-1.5'}`} style={{ color: GOLD, boxShadow: `inset 0 0 0 1px ${GOLD}66`, background: 'rgba(242,190,110,0.08)' }}>
        {skill}
      </span>
      <Flow />
      <span className="whitespace-nowrap font-medium text-white/85">{out}</span>
    </div>
  );
}
function Flow() {
  const { still } = useContext(Play);
  return (
    <span className="relative h-px min-w-3 flex-1 overflow-hidden" style={{ background: 'rgba(255,255,255,0.22)' }}>
      {!still && <motion.span className="absolute inset-y-0 w-1/2" style={{ background: `linear-gradient(90deg, transparent, ${GOLD})` }} animate={{ x: ['-100%', '220%'] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }} />}
    </span>
  );
}

function Show({ on, children, className = '', dim = 0 }: { on: boolean; children: ReactNode; className?: string; dim?: number }) {
  return (
    <motion.div initial={false} animate={{ opacity: on ? 1 : dim, y: on ? 0 : 8 }} transition={{ duration: 0.45, ease: EASE }} className={className}>
      {children}
    </motion.div>
  );
}
const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-[14px] bg-white/[0.06] ${className}`} style={{ boxShadow: `inset 0 0 0 1px ${line}` }}>
    {children}
  </div>
);

type Kind = 'solid' | 'gold' | 'plain';
function Tag({ kind, children }: { kind: Kind; children: ReactNode }) {
  const st = { solid: { background: GOLD, color: '#1B1206' }, gold: { color: GOLD, boxShadow: `inset 0 0 0 1px ${GOLD}` }, plain: { color: 'rgba(255,255,255,0.85)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.4)' } }[kind];
  return (
    <span className="inline-block whitespace-nowrap rounded-full px-2.5 py-[3px] text-[11.5px] font-semibold" style={st}>
      {children}
    </span>
  );
}

/* the example screen: 1,000 SAR, minus 15 SAR, at a rate of 13 */
function Transfer({ fee, button }: { fee: boolean; button: string }) {
  const row = (a: string, b: string) => (
    <div className="flex justify-between text-[11.5px]">
      <span className="text-black/60">{a}</span>
      <span className="font-semibold">{b}</span>
    </div>
  );
  return (
    <div className="rounded-[24px] bg-[#F7F5F1] p-4 text-[#171512]">
      <p className="text-[14px] font-semibold">Review transfer</p>
      <p className="mt-4 text-[11.5px] text-black/60">They receive</p>
      <p className="text-[25px] font-semibold leading-tight tracking-[-0.03em]">12,805 EGP</p>
      <div className="mt-4 grid gap-2.5 border-t border-black/10 pt-3">
        {row('You send', '1,000 SAR')}
        {row('Rate', '13')}
        <motion.div initial={false} animate={{ height: fee ? 24 : 0, opacity: fee ? 1 : 0 }} transition={{ duration: 0.45, ease: EASE }} className="-mx-2 -my-1 overflow-hidden rounded-md px-2 pt-[3px]" style={{ background: 'rgba(242,190,110,0.4)' }}>
          {row('Fee', '15 SAR')}
        </motion.div>
      </div>
      <p className="mt-6 rounded-[12px] bg-[#171512] py-3 text-center text-[13px] font-semibold text-white">{button}</p>
    </div>
  );
}

/* 01 · Claude lists the changes, I answer each one, the screen follows */
function DesignBoard() {
  const small = useSmall();
  const k = useBeat(6);
  const F: [string, string, string, Kind][] = [
    ['The fee isn’t shown', 'The total looks wrong without it.', 'Accepted', 'solid'],
    ['“Proceed” is unclear', 'Say what happens after the tap.', 'My version', 'gold'],
    ['Add a gradient header', 'It would look richer.', 'Rejected', 'plain'],
  ];
  return (
    <>
      <Pipe from={['Figma', 'Claude Code']} skill="deeb-tweaks" out="Prototype" />
      <div className={`grid items-center ${small ? 'grid-cols-1' : 'grid-cols-[210px_minmax(0,1fr)] gap-7'}`}>
        {!small && <Transfer fee={k >= 2} button={k >= 4 ? 'Send 1,000 SAR' : 'Proceed'} />}
        <div className={`grid ${small ? 'gap-2' : 'gap-3'}`}>
          {F.map(([t, d, a, kind], i) => (
            <Show key={t} on={k >= i * 2 + 1} dim={0.25}>
              <Card className={small ? 'px-3 py-2' : 'p-4'}>
                <div className="flex items-start justify-between gap-3">
                  <p className={`font-semibold leading-snug ${small ? 'text-[13.5px]' : 'text-[15px]'}`}>{t}</p>
                  <motion.span initial={false} animate={{ opacity: k >= i * 2 + 2 ? 1 : 0, scale: k >= i * 2 + 2 ? 1 : 0.8 }} transition={{ duration: 0.3, ease: EASE }}>
                    <Tag kind={kind}>{a}</Tag>
                  </motion.span>
                </div>
                <p className={`text-white/70 ${small ? 'text-[12.5px]' : 'mt-1 text-[13.5px]'}`}>{d}</p>
              </Card>
            </Show>
          ))}
        </div>
      </div>
    </>
  );
}

/* 02 · the system as a file Claude reads first, and what it catches */
function SystemBoard() {
  const small = useSmall();
  const k = useBeat(6);
  const RULES: [string, string][] = [
    ['radius.card', '14'],
    ['color.action', 'ink.900'],
    ['names', 'Screen · State'],
  ];
  const FIX: [string, string, string][] = [
    ['Card corner', '16', '14'],
    ['Button colour', '#171513', 'ink.900'],
    ['Layer name', 'Frame 214', 'Transfer · Review'],
  ];
  return (
    <>
      <Pipe from={['Figma', 'Claude']} skill="SKILL.md" out="Clean file" />
      <div className={`grid ${small ? 'gap-2' : 'grid-cols-[minmax(0,4fr)_minmax(0,5fr)] gap-5'}`}>
        <Card className={`font-mono ${small ? 'hidden' : 'p-5 text-[13px] leading-[2.1]'}`}>
          <p className="text-white/60">SKILL.md</p>
          <p className="font-semibold" style={{ color: GOLD }}># Design system</p>
          {RULES.map(([a, b], i) => {
            const on = k === i * 2 + 1 || k === i * 2 + 2;
            return (
              <p key={a} className="-mx-2 flex justify-between gap-3 whitespace-nowrap rounded-md px-2 transition-colors duration-300" style={{ background: on ? 'rgba(242,190,110,0.16)' : 'transparent' }}>
                <span className="text-white/75">{a}</span>
                <span>{b}</span>
              </p>
            );
          })}
          <p className="mt-3 border-t pt-3 font-sans text-[13px] leading-snug text-white/70" style={{ borderColor: line }}>
            One primary button per screen. Read this before changing anything.
          </p>
        </Card>
        <div className={`grid content-between ${small ? 'gap-2' : 'gap-3'}`}>
          {FIX.map(([t, a, b], i) => {
            const fixed = k >= i * 2 + 2;
            return (
              <Show key={t} on={k >= i * 2 + 1} dim={0.25}>
                <Card className={small ? 'px-3 py-2' : 'p-4'}>
                  <div className="flex items-center justify-between">
                    <p className={`text-white/70 ${small ? 'text-[12.5px]' : 'text-[13.5px]'}`}>{t}</p>
                    <Tag kind={fixed ? 'solid' : 'plain'}>{fixed ? 'Matches' : 'Off system'}</Tag>
                  </div>
                  <p className={`flex items-center gap-2 font-mono ${small ? 'text-[13px]' : 'mt-1.5 text-[14.5px]'}`}>
                    <span className={fixed ? 'text-white/60 line-through' : ''}>{a}</span>
                    <motion.span initial={false} animate={{ opacity: fixed ? 1 : 0, x: fixed ? 0 : -6 }} transition={{ duration: 0.3, ease: EASE }} style={{ color: GOLD }}>
                      → {b}
                    </motion.span>
                  </p>
                </Card>
              </Show>
            );
          })}
        </div>
      </div>
    </>
  );
}

/* 03 · every comment arrives with its source and its reason */
function ReviewBoard() {
  const small = useSmall();
  const k = useBeat(4, 1200);
  const C: [Kind, string, string, string, string][] = [
    ['solid', 'Requirement', 'from the Jira task', 'Show the 15 SAR fee before they confirm.', 'People expect 13,000 and can’t tell where the rest went.'],
    ['gold', 'Guideline', 'from our writing style', 'Name the action on the button.', '“Proceed” doesn’t say what happens next.'],
    ['plain', 'Suggestion', 'open to challenge', 'Show when the money arrives.', 'It’s the next thing people ask.'],
  ];
  return (
    <>
      <Pipe from={['Jira', 'Confluence', 'Figma']} skill="better-design-reviews" out="First pass" />
      <div className={`grid ${small ? 'gap-2' : 'gap-3'}`}>
        {C.map(([kind, label, src, t, why], i) => (
          <Show key={label} on={k >= i + 1} dim={0.2}>
            <Card className={small ? 'px-3 py-2' : 'px-5 py-4'}>
              <div className="flex items-center gap-2.5">
                <Tag kind={kind}>{label}</Tag>
                <span className="text-[12px] text-white/65">{src}</span>
              </div>
              <p className={`font-semibold leading-snug ${small ? 'mt-1 text-[13.5px]' : 'mt-2 text-[16px]'}`}>{t}</p>
              {!small && <p className="mt-0.5 text-[13.5px] text-white/70">{why}</p>}
            </Card>
          </Show>
        ))}
        {!small && (
          <Show on={k >= 4}>
            <p className="pt-1 text-[14px] font-medium" style={{ color: GOLD }}>
              Left for the meeting: one real choice, not thirty comments.
            </p>
          </Show>
        )}
      </div>
    </>
  );
}

/* 04 · one approved screen, written up for each team in its own tool */
function HandoffBoard() {
  const small = useSmall();
  const k = useBeat(5, 1050);
  const T: [Brand, string, string, string[]][] = [
    ['Jira', 'Engineering', 'A task ready to build', ['States and rules', 'Acceptance criteria', 'Open questions']],
    ['Confluence', 'Product', 'A short spec', ['Why it exists', 'Who sees it', 'How it’s measured']],
    ['Figma', 'Art and motion', 'An organised board', ['Named screens', 'A note on each one', 'Linked prototype']],
  ];
  return (
    <>
      <Pipe from={['Figma', 'Claude']} skill="feature-writeups" out={small ? '3 teams' : 'Three teams'} />
      <div className={`grid ${small ? 'gap-2' : 'grid-cols-3 gap-3'}`}>
        {T.map(([b, team, what, items], i) => (
          <Show key={team} on={k >= i + 1} dim={0.2}>
            <Card className={small ? 'flex items-center gap-3 px-3 py-2' : 'p-4'}>
              <BrandMark tool={b} size={small ? 26 : 32} />
              <div className={small ? 'min-w-0' : 'mt-3'}>
                <p className={`font-semibold leading-snug ${small ? 'text-[13.5px]' : 'text-[16px]'}`}>{team}</p>
                <p className={`text-white/70 ${small ? 'text-[12.5px]' : 'text-[13px]'}`}>{what}</p>
              </div>
              {!small && (
                <ul className="mt-4 grid gap-2 border-t pt-3 text-[13px]" style={{ borderColor: line }}>
                  {items.map((x) => (
                    <li key={x} className="flex gap-2 leading-snug">
                      <span style={{ color: GOLD }}>✓</span>
                      {x}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </Show>
        ))}
      </div>
      <Show on={k >= 4} className={small ? 'mt-2' : 'mt-3'}>
        <Card className={`flex items-center justify-between ${small ? 'px-3 py-2 text-[12.5px]' : 'px-4 py-3 text-[14px]'}`}>
          <span className="text-white/80">{k >= 5 ? 'I read it, then it goes out' : 'Drafted, nothing sent yet'}</span>
          <Tag kind={k >= 5 ? 'solid' : 'plain'}>{k >= 5 ? 'Approved' : 'Waiting for me'}</Tag>
        </Card>
      </Show>
    </>
  );
}

/* 05 · rough notes in, a page anyone can read out */
function InsightBoard() {
  const small = useSmall();
  const k = useBeat(5, 1050);
  const R: [string, string][] = [
    ['What changed', 'The fee now shows before people confirm.'],
    ['Why', 'People couldn’t tell where the money went.'],
    ['Measured by', 'Transfers finished after the review step.'],
  ];
  return (
    <>
      <Pipe from={['Claude', 'Confluence']} skill="weekly-design-tracker" out={small ? 'Update' : 'Weekly update'} />
      <div className={`grid ${small ? 'gap-2' : 'grid-cols-[minmax(0,3fr)_minmax(0,5fr)] items-center gap-5'}`}>
        {!small && (
          <Show on={k >= 1} dim={0.2}>
            <p className="mb-2 text-[13px] text-white/65">My rough note</p>
            <p className="rounded-[16px] rounded-bl-[4px] bg-white/[0.1] p-4 text-[14.5px] leading-relaxed">fee was hidden, ppl confused by the total. now shown before confirm. watch if they finish</p>
          </Show>
        )}
        <div className={`rounded-[16px] bg-[#F7F5F1] text-[#171512] ${small ? 'p-3.5' : 'p-5'}`}>
          <div className="flex items-center justify-between gap-2">
            <p className={`font-semibold tracking-[-0.02em] ${small ? 'text-[15px]' : 'text-[18px]'}`}>Weekly design update</p>
            <span className="rounded-full bg-[#171512] px-2.5 py-[3px] text-[11.5px] font-semibold text-white">Approved</span>
          </div>
          <dl className={`grid ${small ? 'mt-2 gap-1.5' : 'mt-4 gap-3.5'}`}>
            {R.map(([a, b], i) => (
              <Show key={a} on={k >= i + 2}>
                <dt className={`text-black/60 ${small ? 'text-[11.5px]' : 'text-[12.5px]'}`}>{a}</dt>
                <dd className={`font-medium leading-snug ${small ? 'text-[13px]' : 'text-[15px]'}`}>{b}</dd>
              </Show>
            ))}
          </dl>
        </div>
      </div>
    </>
  );
}
