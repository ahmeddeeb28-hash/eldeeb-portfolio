import { useLang } from '../../lib/i18n';

/* ── The workflow at a glance ────────────────────────
   One small picture stands for each step. The same picture sits on this
   board, on the step's own card and in the strip under the cards, so it is
   clear which belongs to which. The board lines the five up by the same
   four questions. */

type T2 = [string, string];
const GREEN = '#1F9D63';
const FLAG = '#B93E0A';
const NOTE = '#FFD772';

/** Step i as a picture with no words, 120 by 80. `light` is for black. */
export function StepMark({ i, className = '', light = false }: { i: number; className?: string; light?: boolean }) {
  const ink = light ? '#FFFFFF' : '#151412';
  const paper = light ? '#000000' : '#FFFFFF';
  const frame = (x: number, y: number, w: number, h: number) => <rect x={x} y={y} width={w} height={h} rx={6} fill={paper} stroke={ink} strokeWidth={3} />;
  const tick = (x: number, y: number) => (
    <g key={`${x}${y}`}>
      <circle cx={x} cy={y} r={7} fill={GREEN} />
      <path d={`M${x - 3} ${y}l2.2 2.400L${x + 3.2} ${y - 2.6}`} stroke="#fff" strokeWidth={2} />
    </g>
  );
  const art = [
    /* a sketch becomes a screen */
    <g key="0">
      <path d="M10 11c10-2 20 1 31-1 2 20-1 40 1 59-11 2-21-1-31 1-2-20 1-40-1-59z" strokeDasharray="5 5" />
      <path d="M17 24c6-2 12 1 18-1M17 36c5-6 7 5 11-1s5 3 8 0" />
      <path d="M50 40h15M60 34l6 6-6 6" />
      {frame(77, 9, 33, 62)}
      <path d="M84 22h12M84 31h19" />
      <rect x={83} y={54} width={21} height={9} rx={3} fill={GREEN} stroke="none" />
    </g>,
    /* each rule is tied to its part of the screen */
    <g key="1">
      {[17, 40, 63].map((y) => (
        <g key={y}>
          <path d={`M26 ${y}H74`} stroke={GREEN} />
          <rect x={6} y={y - 8} width={28} height={16} rx={4} fill={paper} />
        </g>
      ))}
      {frame(74, 7, 38, 66)}
      <path d="M82 17h16M82 40h22" />
      <rect x={81} y={57} width={24} height={9} rx={3} fill={ink} stroke="none" />
      {[17, 40, 63].map((y) => tick(53, y))}
    </g>,
    /* comments pinned to their spots, one still open */
    <g key="2">
      {frame(12, 7, 42, 66)}
      <path d="M20 19h14M20 29h20" />
      <rect x={19} y={56} width={28} height={10} rx={3} fill={ink} stroke="none" />
      {[17, 40, 63].map((y, n) => (
        <g key={y}>
          <path d={`M54 ${y}H72`} stroke={n === 0 ? FLAG : GREEN} />
          <path d={`M78 ${y - 8}h28a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H78a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4z`} fill={n === 0 ? FLAG : paper} stroke={n === 0 ? FLAG : ink} />
          <circle cx={54} cy={y} r={5} fill={n === 0 ? FLAG : GREEN} stroke="none" />
        </g>
      ))}
    </g>,
    /* one screen, through me, out to three teams */
    <g key="3">
      {frame(6, 16, 28, 48)}
      <rect x={12} y={49} width={16} height={8} rx={2.5} fill={ink} stroke="none" />
      <path d="M34 40H84M60 40C74 40 70 14 86 14M60 40c14 0 10 26 26 26" stroke={GREEN} />
      <circle cx={56} cy={40} r={10} fill={ink} stroke="none" />
      {[14, 40, 66].map((y) => (
        <rect key={y} x={86} y={y - 9} width={28} height={18} rx={4} fill={paper} />
      ))}
    </g>,
    /* a rough note becomes a page */
    <g key="4">
      <path d="M7 24l32-3 3 32-32 3z" fill={NOTE} stroke="none" />
      <path d="M14 33c5-3 7 3 12-1s5 1 8 0M15 43c5-3 7 2 12-1" stroke="#151412" strokeWidth={2.5} />
      <path d="M49 40h13M57 34l6 6-6 6" />
      {frame(72, 7, 42, 66)}
      <path d="M80 18h20M80 56h26M80 64h16" />
      <rect x={80} y={27} width={12} height={19} rx={2.5} fill={paper} stroke={FLAG} />
      <rect x={95} y={27} width={12} height={19} rx={2.5} fill={GREEN} stroke={GREEN} />
    </g>,
  ];
  return (
    <svg viewBox="0 0 120 80" className={`block shrink-0 ${className}`} fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {art[i]}
    </svg>
  );
}

const ASKS: T2[] = [
  ['Goes in', 'المُدخل'],
  ['Claude does', 'ما يفعله Claude'],
  ['I decide', 'ما أقرره'],
  ['Comes out', 'الناتج'],
];
const ANSWERS: T2[][] = [
  [['A rough sketch', 'رسم سريع'], ['Builds it, then lists tweaks', 'يبنيه ثم يقترح تحسينات'], ['Which tweaks stay', 'أي التحسينات تبقى'], ['A prototype people can tap', 'نموذج يمكن لمسه']],
  [['My rules and a screen', 'قواعدي وشاشة'], ['Finds what breaks a rule', 'يجد ما يخالف القواعد'], ['When a rule changes', 'متى تتغير القاعدة'], ['A screen that matches', 'شاشة مطابقة']],
  [['The task, spec and system', 'المهمة والمواصفات والنظام'], ['Comments, with the source', 'يعلّق مع ذكر المصدر'], ['The choice still open', 'القرار الذي بقي مفتوحًا'], ['A meeting about real choices', 'اجتماع للقرارات الحقيقية']],
  [['One approved screen', 'شاشة واحدة معتمدة'], ['Writes it up for each team', 'يكتبها لكل فريق'], ['When it is sent', 'متى تُرسل'], ['A task, a spec and a board', 'مهمة ومواصفات ولوحة']],
  [['A rough note', 'ملاحظة سريعة'], ['Shapes it into a page', 'يحوّلها إلى صفحة'], ['What is worth telling', 'ما يستحق أن يُقال'], ['One page everyone can read', 'صفحة يقرؤها الجميع']],
];

export function WorkflowGlance({ names, onPick }: { names: T2[]; onPick?: (i: number) => void }) {
  const { tr } = useLang();
  return (
    <div className="grid gap-x-6 lg:grid-cols-[88px_repeat(5,minmax(0,1fr))] lg:grid-rows-[repeat(6,auto)] xl:gap-x-8">
      <div aria-hidden className="hidden lg:row-span-6 lg:grid lg:grid-rows-subgrid">
        <span className="row-span-2" />
        {ASKS.map((a, k) => (
          <span key={a[0]} className={`border-t border-black/15 py-3.5 text-[14px] leading-snug ${k === 2 ? 'font-semibold' : 'text-black/65'}`}>
            {tr(...a)}
          </span>
        ))}
      </div>
      <ul className="grid lg:col-span-5 lg:row-span-6 lg:grid-cols-subgrid lg:grid-rows-subgrid">
        {names.map((n, i) => (
          <li key={n[0]} className="grid grid-cols-[104px_minmax(0,1fr)] gap-x-4 border-t border-black/15 py-5 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-x-7 lg:row-span-6 lg:grid-cols-1 lg:grid-rows-subgrid lg:border-t-0 lg:py-0">
            <div className="self-start rounded-[16px] bg-white p-3 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] sm:max-lg:row-span-2 lg:p-5">
              <StepMark i={i} className="h-auto w-full" />
            </div>
            <h4 className="self-center text-[22px] sm:self-start font-semibold leading-tight tracking-[-0.02em] sm:text-[20px] lg:pb-4 lg:pt-4">
              {onPick ? (
                <button type="button" onClick={() => onPick(i)} className="min-h-11 text-start underline decoration-black/25 decoration-2 underline-offset-[5px] transition-colors hover:decoration-black focus:outline-none focus-visible:ring-2 focus-visible:ring-black lg:min-h-6">
                  {tr(...n)}
                </button>
              ) : (
                tr(...n)
              )}
            </h4>
            <dl className="mt-4 grid max-sm:col-span-2 sm:mt-1 content-start gap-1.5 lg:row-span-4 lg:mt-0 lg:grid-rows-subgrid lg:gap-0">
              {ASKS.map((a, k) => (
                <div key={a[0]} className={`grid grid-cols-[104px_minmax(0,1fr)] gap-x-4 text-[16px] leading-snug sm:grid-cols-[110px_minmax(0,1fr)] lg:block lg:border-t lg:border-black/15 lg:py-3.5 lg:text-[15px] xl:text-[16px] ${k === 2 ? 'font-semibold' : ''}`}>
                  <dt className={`lg:sr-only ${k === 2 ? '' : 'text-black/65'}`}>{tr(...a)}</dt>
                  <dd>{tr(...ANSWERS[i][k])}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
