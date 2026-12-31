import type { ReactNode } from 'react';

/* ── Report screens ──────────────────────────────────
   Nothing here is redrawn. "real-*" are screenshots of the live app from
   the two reports; "design-*" are Ahmad's own designs, exported from the
   Main Catalogue Hub file. Each phone holds the screen with the problem
   and the design that answers it; the film moves between them with CSS
   variables, and a lit frame spots the part the words are about. */

const IMG = '/images/case-studies/sary-report/';

export const PW = 414;
export const PH = 896;

const Shot = ({ n, h = PH }: { n: string; h?: number }) => <img src={`${IMG}${n}.webp`} alt="" width={PW} height={h} decoding="async" style={{ display: 'block', width: PW, height: h, maxWidth: 'none' }} />;

/* everything but this rectangle goes dark */
const Spot = ({ at: [x, y, w, h], on }: { at: [number, number, number, number]; on: string }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 20, border: '4px solid #F2BE6E', boxShadow: '0 0 0 1400px rgba(6,10,16,.48), 0 0 34px 4px rgba(242,190,110,.55)', opacity: `var(${on}, 0)` }} />
);

const Layer = ({ show, children }: { show?: string; children: ReactNode }) => (
  <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#fff', opacity: show ? `var(${show}, 0)` : 1 }}>{children}</div>
);

const Frame = ({ children }: { children: ReactNode }) => (
  <div style={{ position: 'relative', width: PW, height: PH, borderRadius: 54, overflow: 'hidden', background: '#fff', boxShadow: '0 0 0 10px #0B0F14, 0 0 0 12px #3A4048' }}>{children}</div>
);

/* the app's 2022 captures sit under a notch */
const Notch = () => <div style={{ position: 'absolute', top: 0, left: 97, width: 220, height: 32, borderRadius: '0 0 22px 22px', background: '#0B0F14' }} />;

export const DiscoverScreen = () => (
  <Frame>
    <Shot n="real-discover" />
    <Spot at={[6, 172, 402, 548]} on="--spot-a" />
    <Notch />
    <Layer show="--fix">
      <div style={{ position: 'absolute', top: 160, transform: 'translateY(calc(var(--y, 0) * -900px))' }}>
        <Shot n="design-discover-body" h={1650} />
      </div>
      <div style={{ position: 'absolute', top: 0 }}>
        <Shot n="design-discover-head" h={160} />
      </div>
      <div style={{ position: 'absolute', bottom: 0 }}>
        <Shot n="design-discover-tabs" h={96} />
      </div>
      <Spot at={[6, 314, 402, 324]} on="--spot-b" />
    </Layer>
  </Frame>
);

export const OfferScreen = () => (
  <Frame>
    <Shot n="real-home" />
    <Spot at={[6, 150, 402, 180]} on="--spot-a" />
    <Notch />
    <Layer show="--fix">
      <Shot n="design-offers" />
      <img src={`${IMG}design-offer-on.webp`} alt="" width={150} height={220} style={{ position: 'absolute', left: 248, top: 646, width: 150, height: 220, maxWidth: 'none', opacity: 'var(--ok, 0)' }} />
      <Spot at={[238, 634, 170, 244]} on="--spot-b" />
    </Layer>
  </Frame>
);

export const BrandScreen = () => (
  <Frame>
    <Shot n="design-catalogue" />
    <Spot at={[6, 452, 402, 342]} on="--spot-a" />
    <Layer show="--filter">
      <Shot n="real-brands" />
      <Spot at={[6, 240, 402, 112]} on="--spot-c" />
    </Layer>
    <Layer show="--fix">
      <Shot n="design-brands" />
      <Spot at={[6, 362, 402, 166]} on="--spot-b" />
    </Layer>
  </Frame>
);
