import { PhoneListBoard, PhonesBoard, ListBoard, type Tone } from '../_shared/Boards';
import type { CompareItem } from '../_shared/ScrollStory';
import { FreshPhone, FreshScreen, LoopingPhone, type PhoneState } from './FreshPhone';

/* ── fresh process boards, and the before and after ──
   The process follows the Figma page: the storyboard (K1 to K7), one
   clock, the rules, the orders that don't go to plan, and what each
   screen is measured by. The "before" screens draw the pattern the
   Problem chapter describes, on the same phone canvas. */

const TONE: Tone = { bg: '#F6F6F3', ink: '#0F1F17', sub: '#5B6B62', line: '#E1E5DF', on: '#157A4A', onInk: '#fff' };
const RED = '#CE2C31';

export const StoryboardBoard = () => (
  <PhonesBoard
    tone={TONE}
    phones={[
      { node: (w) => <FreshPhone state="placing" width={w} progress={0.45} />, cap: 'K1 · Placing' },
      { node: (w) => <FreshPhone state="sent" width={w} />, cap: 'K5 · Sent' },
      { node: (w) => <FreshPhone state="placed" width={w} />, cap: 'K7 · Placed' },
    ]}
  />
);

export const ClockBoard = ({ beats }: { beats: { at: string; t: string; d: string }[] }) => (
  <PhoneListBoard
    tone={TONE}
    ms={1300}
    numbered={false}
    phone={(w, on) => <LoopingPhone width={w} only="placing" playing={on} />}
    items={beats.map((b) => ({ t: b.t, tag: b.at }))}
  />
);

export const RulesBoard = ({ rules }: { rules: { t: string; d: string }[] }) => <ListBoard tone={TONE} items={rules} />;

export const EdgeBoard = () => (
  <PhonesBoard
    tone={TONE}
    phones={[
      { node: (w) => <FreshPhone state="cancelled" width={w} />, cap: 'Cancelled in time' },
      { node: (w) => <FreshPhone state="scheduled" width={w} />, cap: 'Ordered for later' },
      { node: (w) => <FreshPhone state="late" width={w} />, cap: 'Running late' },
    ]}
  />
);

export const MeasureBoard = ({ kpis }: { kpis: { k: string; dir: string; d: string }[] }) => (
  <ListBoard tone={TONE} numbered={false} items={kpis.map((x) => ({ t: x.k, tag: x.dir === 'down' ? '↓ down' : '↑ up' }))} />
);

/* the earlier pattern, on the app's 440 x 956 canvas */
type Before = 'spinner' | 'mistake' | 'cancel' | 'silent';
function BeforeScreen({ kind, w }: { kind: Before; w: number }) {
  const s = w / 440;
  return (
    <div className="absolute left-0 top-0 origin-top-left" style={{ width: 440, height: 956, transform: `scale(${s})`, background: '#F6F6F3', color: TONE.ink, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div className="flex h-full flex-col items-center justify-center px-10 text-center">
        {kind !== 'cancel' && <span className="mb-9 block h-[76px] w-[76px] rounded-full border-[7px]" style={{ borderColor: '#DCE5DF', borderTopColor: '#1F9D63' }} />}
        <p className="text-[32px] font-semibold leading-tight tracking-[-0.02em]">{kind === 'spinner' || kind === 'mistake' ? 'Placing your order' : kind === 'cancel' ? 'Need to change something?' : 'Order received'}</p>
        <p className="mt-3 text-[20px]" style={{ color: TONE.sub }}>
          {kind === 'spinner' || kind === 'mistake' ? 'Please wait' : kind === 'cancel' ? 'Your whole order will be cancelled.' : 'No update yet'}
        </p>
        {kind === 'mistake' && (
          <span className="mt-9 grid w-full gap-3 text-left">
            {[
              ['Delivering to', 'Home · Al Olaya, Building 12'],
              ['Items', 'Chicken shawarma, fries, water'],
            ].map(([k, v], i) => (
              <span key={k} className="rounded-[18px] border-2 bg-white px-5 py-4" style={{ borderColor: i ? TONE.line : RED }}>
                <span className="block text-[17px]" style={{ color: TONE.sub }}>
                  {k}
                </span>
                <span className="block text-[21px] font-semibold leading-snug">{v}</span>
              </span>
            ))}
          </span>
        )}
        {kind === 'cancel' && (
          <span className="mt-9 grid h-[64px] w-full place-items-center rounded-[18px] text-[20px] font-semibold text-white" style={{ background: RED }}>
            Cancel order
          </span>
        )}
      </div>
    </div>
  );
}

const BEFORE_ALT: Record<Before, string> = {
  spinner: 'A spinner after Pay, with nothing to tap',
  mistake: 'The old address, spotted while the order is placing',
  cancel: 'Cancel order as the only option',
  silent: 'Order received, with no update yet',
};

/* the same screen in a phone, for the Why chapter */
export function BeforePhone({ kind, width = 210 }: { kind: Before; width?: number }) {
  return (
    <div role="img" aria-label={BEFORE_ALT[kind]} className="relative overflow-hidden" style={{ width, height: (width * 956) / 440, borderRadius: width * 0.132, boxShadow: '0 0 0 5px #070908, 0 0 0 6px #333a36' }}>
      <BeforeScreen kind={kind} w={width} />
    </div>
  );
}

const before = (kind: Before) => (w: number) => <BeforeScreen kind={kind} w={w} />;
const after = (state: PhoneState, progress?: number) => (w: number) => (
  <div className="absolute left-0 top-0 origin-top-left" style={{ width: 440, height: 956, transform: `scale(${w / 440})` }}>
    <FreshScreen state={state} progress={progress} />
  </div>
);

export const PAIRS: CompareItem[] = [
  {
    n: '01',
    title: 'Give people something to do while they watch.',
    saw: 'A spinner, and nothing to tap until it finished.',
    chose: 'A five-second ring around the address, with Edit next to the address and the items.',
    kept: 'People are already watching the screen after Pay. Now that attention has something to do.',
    before: before('spinner'),
    after: after('placing', 0.45),
    beforeCap: 'Before: a spinner after Pay.',
    afterCap: 'After: the five-second ring with Edit on the address and the items.',
  },
  {
    n: '02',
    title: 'Let people edit before they cancel.',
    saw: 'Cancel was the only way out, so a small fix cost the whole order.',
    chose: 'Editing pauses the clock and keeps the same order and payment.',
    kept: 'A wrong address is the most expensive mistake. This catches it before the kitchen starts.',
    before: before('cancel'),
    after: after('edit-address'),
    beforeCap: 'Before: cancelling the whole order was the only option.',
    afterCap: 'After: saved places open over the paused order.',
  },
  {
    n: '03',
    title: 'Tell people it’s late before they ask.',
    saw: 'No next step on the screen, so people asked support where their food was.',
    chose: 'The app says how late, why, and adds a credit to their wallet.',
    kept: 'Telling people early keeps their trust.',
    before: before('silent'),
    after: after('late'),
    beforeCap: 'Before: no update after the order.',
    afterCap: 'After: how late the order is, why, and a credit.',
  },
];
