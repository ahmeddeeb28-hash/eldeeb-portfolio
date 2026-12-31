import type { ReactNode } from 'react';
import { BANNERS, FUNNEL } from './story';

/* ── The report's own charts ─────────────────────────
   Drawn after the Q4 2022 board in Figma: same shapes, same colours,
   on the same white sheet. The film moves them; the columns grow with a
   CSS variable (--col), and the funnel's spotlight sits where
   --spot-y and --spot-h put it. */

const NAVY = '#1F3A8F';

const Sheet = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div data-sheet className={`absolute left-0 top-0 overflow-hidden rounded-[20px] bg-white text-[#0B1F2E] lg:rounded-[28px] ${className}`} style={{ visibility: 'hidden' }}>
    {children}
  </div>
);

/* the four bands of the funnel, top to bottom, in the board's coordinates */
const BANDS = [
  { d: 'M62 52H353V84L346 88H341L315 122H102L75 88L62 84Z', fill: '#9BCFF1', mid: 87 },
  { d: 'M102 122H315L242 220H174Z', fill: '#C5E3F8', mid: 171 },
  { d: 'M174 220H242V280H174Z', fill: '#D9EDF9', mid: 250 },
  { d: 'M174 280H242V311L183 349L174 346Z', fill: '#ECF6FD', mid: 312 },
];
const OUT = 'M68 52H349Q353 52 353 57V80Q353 86 347 86H342L242 220V306Q242 311 238 314L186 347Q175 353 175 341V220L74 86H69Q62 86 62 80V57Q62 52 68 52Z';
const y = (v: number) => `${((v - 46) / 310) * 100}%`;

export const FunnelSheet = () => (
  <Sheet className="p-5 lg:p-10">
    <div className="relative h-full">
      <div className="absolute inset-y-0 left-0 w-[36%] lg:w-[42%]">
        <svg viewBox="56 46 303 310" preserveAspectRatio="none" className="h-full w-full">
          {BANDS.map((b) => (
            <path key={b.mid} d={b.d} fill={b.fill} />
          ))}
          <path d={OUT} fill="none" stroke="#E6E7E9" strokeWidth={5} vectorEffect="non-scaling-stroke" />
        </svg>
        {BANDS.map((b, i) => (
          <span key={b.mid} className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 text-[13px] font-semibold tabular-nums text-[#3B34B8] lg:text-[17px]" style={{ top: y(b.mid) }}>
            {FUNNEL[i].short}
          </span>
        ))}
      </div>
      {FUNNEL.map((f, i) => (
        <div key={f.k} className="absolute left-[41%] -right-2 -translate-y-1/2 lg:left-[47%] xl:left-[52%]" style={{ top: y(BANDS[i].mid)}}>
          <span className="block text-[14px] leading-tight sm:text-[17px] xl:text-[22px]">
            {f.k} <b className="font-semibold tabular-nums">({f.v})</b>
          </span>
          {f.lost && <span className="mt-0.5 block whitespace-nowrap text-[12px] font-medium leading-snug tabular-nums text-[#C8341B] sm:text-[14px] xl:text-[15px]">{f.lost}</span>}
        </div>
      ))}
      {/* the light on the step being told; the rest of the sheet goes dark */}
      <div className="absolute -inset-x-3 rounded-[14px] border-[3px] border-[#F2BE6E] lg:-inset-x-6 lg:rounded-[18px]" style={{ top: 'var(--spot-y, 0%)', height: 'var(--spot-h, 22%)', opacity: 'var(--spot, 0)', boxShadow: '0 0 0 2000px rgba(6,10,16,.58), 0 0 40px 6px rgba(242,190,110,.55)' }} />
    </div>
  </Sheet>
);

/* top and height of each band, in % of the chart */
export const BAND_SPOT: [number, number][] = [
  [1, 23.5],
  [25.5, 30],
  [56.5, 18.5],
  [76, 23],
];

const Tile = ({ q, v, n, on, tag }: { q: string; v: string; n: string; on?: boolean; tag?: ReactNode }) => (
  <div className="min-w-0">
    <span className={`block truncate text-[12px] font-medium lg:text-[15px] ${on ? 'text-[#1F3A8F]' : ''}`}>{q}</span>
    <div className={`relative mt-1.5 rounded-[10px] px-2.5 py-2 lg:mt-2 lg:rounded-[14px] lg:px-4 lg:py-2 2xl:py-3.5 ${on ? 'bg-[#F7F8FB] ring-2 ring-[#1F3A8F]' : 'ring-1 ring-[#E3E5E8]'}`}>
      <span className="flex flex-wrap items-center gap-x-2.5">
        <b className="text-[19px] font-semibold tracking-[-0.02em] tabular-nums lg:text-[28px]" style={{ color: on ? NAVY : undefined }}>
          {v}
        </b>
        {tag}
      </span>
      <span className="block text-[11px] leading-snug tabular-nums text-[#5F6770] lg:text-[14px]">{n}</span>
    </div>
  </div>
);

export const BannerSheet = () => (
  <Sheet className="flex flex-col gap-4 p-4 lg:grid lg:grid-cols-[1fr_1.1fr] lg:gap-7 lg:p-7 2xl:gap-9 2xl:p-9">
    <div className="grid grid-cols-3 gap-2 lg:grid-cols-1 lg:content-center lg:gap-3 2xl:gap-5">
      {BANNERS.map((b) => (
        <Tile
          key={b.q}
          q={b.q}
          v={`${b.v}%`}
          n={b.n}
          on={b.q === 'Q4'}
          tag={
            b.tag && (
              <span className={`hidden rounded-full px-2.5 py-0.5 text-[12px] font-semibold lg:inline ${b.q === 'Q2' ? 'bg-[#C62F2F] text-white' : 'bg-[#FDEBE8] text-[#C8341B]'}`}>{b.tag}</span>
            )
          }
        />
      ))}
    </div>
    <div className="grid min-h-0 flex-1 grid-cols-2 gap-6 2xl:gap-9">
      {[
        { b: BANNERS[2], c: '#53ACE6', bg: '#EDF5FD', m: 'Oct to Dec' },
        { b: BANNERS[1], c: '#4A14A9', bg: '#F8F5FF', m: 'Jul to Sep' },
      ].map(({ b, c, bg, m }) => (
        <div key={b.q} className="flex min-h-0 flex-col">
          <span className="flex items-center justify-center gap-2 rounded-[8px] bg-[#F8F8F8] py-1.5 text-[12px] font-medium lg:py-2.5 lg:text-[14px]">
            <i className="h-2 w-5 shrink-0 rounded-[2px] lg:w-7" style={{ background: c }} />
            <span>
              {b.q} <span className="max-2xl:hidden">({m})</span>
            </span>
          </span>
          <span className="relative mt-3 block min-h-0 flex-1" style={{ background: bg }}>
            <span className="absolute inset-x-0 bottom-0 origin-bottom" style={{ background: c, height: `${b.v}%`, transform: 'scaleY(var(--col, 1))' }} />
          </span>
          <b className="mt-2 text-center text-[15px] font-semibold tabular-nums lg:mt-3 lg:text-[19px]">{b.v}%</b>
        </div>
      ))}
    </div>
  </Sheet>
);
