import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { ListBoard, PhonesBoard, QuoteBoard, type Item, type Tone } from '../_shared/Boards';
import { Board, useLive, useTick } from '../_shared/Live';

/* ── Vault Split: why, and how ───────────────────────
   Why the number changes (what shoppers wrote, then the chain behind
   it) and how the answer was worked out (four shoppers, four rules, the
   failures, and what to test). Copy is the case study's own. */

const TONE: Tone = { bg: '#F2F0EA', ink: '#151412', sub: '#6B6A63', line: '#E0DDD3', on: '#2F6B1A', onInk: '#fff' };
const IMG = '/images/case-studies/vault';

export const ReviewBoard = ({ quotes, logos }: { quotes: string[]; logos: ReactNode }) => (
  <QuoteBoard
    tone={TONE}
    quotes={quotes}
    head={
      <>
        <span className="mr-1">Reviews of</span>
        {logos}
      </>
    }
  />
);

export const ChainBoard = ({ chain }: { chain: [string, string][] }) => (
  <ListBoard tone={TONE} ms={1300} items={chain.map(([t, d], i): Item => ({ t, d, bad: i === chain.length - 1 }))} />
);

export const RulesBoard = ({ rules }: { rules: [string, string][] }) => <ListBoard tone={TONE} items={rules.map(([t, d]) => ({ t, d }))} />;

export const TestBoard = ({ rows }: { rows: [string, string][] }) => <ListBoard tone={TONE} numbered={false} items={rows.map(([t, tag]) => ({ t, tag }))} />;

const screen = (src: string) => (w: number) => <img src={`${IMG}/${src}.webp`} alt="" width={w} className="block h-auto w-full rounded-[16px] bg-white shadow-[0_18px_36px_-20px_rgba(21,20,18,0.5)]" />;
export const FailBoard = () => (
  <PhonesBoard
    tone={TONE}
    phones={[
      { node: screen('declined'), cap: 'Declined in Nafath' },
      { node: screen('expired'), cap: 'Request expired' },
      { node: screen('not-available'), cap: 'Split not available' },
    ]}
  />
);

export type Person = { n: string; who: string; problem: string; fix: string; tint: string };

/* four shoppers: what goes wrong for each today, then what the plan does */
export function PeopleBoard({ people }: { people: Person[] }) {
  const { stacked } = useLive();
  const k = useTick(people.length, 1900, -1);
  return (
    <Board style={{ background: TONE.bg, color: TONE.ink }}>
      <ol className={stacked ? 'grid w-full gap-3' : 'grid w-full max-w-[720px] grid-cols-2 gap-3'}>
        {people.map((p, i) => (
          <li key={p.n} className="rounded-[18px] border bg-white p-4 transition-[border-color,box-shadow] duration-300" style={{ borderColor: i === k ? TONE.on : TONE.line, boxShadow: i === k ? `0 0 0 1px ${TONE.on}` : 'none' }}>
            <div className="mb-3 flex items-center gap-3">
              <img src={`${IMG}/people/${p.n.toLowerCase()}.svg`} alt={`Illustration of ${p.n}`} className="h-12 w-12 rounded-full" style={{ background: TONE.bg, boxShadow: `0 0 0 2px ${p.tint}` }} loading="lazy" />
              <span>
                <span className="block text-[16px] font-semibold leading-tight">{p.n}</span>
                <span className="block text-[13px]" style={{ color: TONE.sub }}>
                  {p.who}
                </span>
              </span>
            </div>
            <p className="text-[14px] leading-snug">{p.problem}</p>
            <p className="mt-2 flex gap-2 text-[14px] font-semibold leading-snug" style={{ color: TONE.on }}>
              <Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={3} aria-hidden />
              {p.fix}
            </p>
          </li>
        ))}
      </ol>
    </Board>
  );
}
