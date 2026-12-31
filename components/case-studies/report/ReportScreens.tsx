import type { CSSProperties, ReactNode } from 'react';
import { ArrowLeft, Check, ChevronDown, Home, Package, Search, ShoppingCart, User } from 'lucide-react';
import { S } from '../sary/SaryPhone';

/* ── Report screens ──────────────────────────────────
   Discover, home and basket, and the catalogue, drawn at 390 × 844 in
   the Sary app's own style. Each one holds its before and after, and
   moves between them on a CSS variable the story sets:
   --new (Discover's sections), --bask (home to basket), --ok (the code
   is applied), --gone (empty brands leave), --match (same categories).
   Products, prices and codes are samples. */

const ui = 'Manrope, Inter, system-ui, sans-serif';
const display = '"Bricolage Grotesque", Inter, system-ui, sans-serif';
const CAT = '/images/case-studies/sary/cat';
const BAN = '/images/case-studies/sary/banners';
const LINE = '0 0 0 1px #E5E8EC';
const GOLD = '#F2BE6E';
const row: CSSProperties = { display: 'flex', alignItems: 'center' };

export const PW = 390;
export const PH = 844;

function Frame({ tab, children }: { tab: string; children: ReactNode }) {
  const tabs: [string, ReactNode][] = [
    ['Home', <Home key="h" size={24} strokeWidth={1.6} />],
    ['Discover', <Search key="d" size={24} strokeWidth={1.6} />],
    ['Orders', <Package key="o" size={24} strokeWidth={1.6} />],
    ['Account', <User key="a" size={24} strokeWidth={1.6} />],
  ];
  return (
    <div style={{ position: 'relative', width: PW, height: PH, borderRadius: 54, overflow: 'hidden', background: '#fff', color: S.ink, font: `500 14px/20px ${ui}`, boxShadow: '0 0 0 10px #0B0F14, 0 0 0 12px #3A4048' }}>
      <div style={{ position: 'absolute', top: 11, left: 135, width: 120, height: 34, borderRadius: 20, background: '#0B0F14', zIndex: 9 }} />
      <div style={{ ...row, position: 'absolute', inset: '0 0 auto', height: 50, justifyContent: 'space-between', padding: '6px 32px 0 36px', font: `800 15px ${ui}`, zIndex: 8 }}>
        <span>9:41</span>
        <span style={{ width: 24, height: 12, borderRadius: 3, border: '1.5px solid #10212E', padding: 1.5 }}>
          <span style={{ display: 'block', width: 14, height: '100%', borderRadius: 1, background: '#10212E' }} />
        </span>
      </div>
      {children}
      <div style={{ position: 'absolute', inset: 'auto 0 0', height: 96, background: '#fff', boxShadow: '0 -1px 0 #E5E8EC', display: 'flex', justifyContent: 'space-around', padding: '0 8px', zIndex: 5 }}>
        {tabs.map(([l, icon]) => (
          <span key={l} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, width: 84, color: l === tab ? S.navy : S.sub, font: `${l === tab ? 700 : 500} 13px/18px ${ui}` }}>
            <span style={{ width: 32, height: 3, borderRadius: 2, marginBottom: 8, background: l === tab ? S.navy : 'transparent' }} />
            {icon}
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

const Title = ({ children, back }: { children: ReactNode; back?: boolean }) => (
  <div style={{ ...row, height: 40, gap: 10, padding: '0 20px' }}>
    {back && <ArrowLeft size={22} strokeWidth={1.8} />}
    <span style={{ font: `800 26px/1 ${display}`, letterSpacing: '-0.02em', flex: 1 }}>{children}</span>
    <ShoppingCart size={24} strokeWidth={1.6} />
  </div>
);
const SearchBar = () => (
  <div style={{ ...row, height: 48, margin: '10px 20px 0', borderRadius: 14, background: S.surf, padding: '0 14px', gap: 10, color: S.meta }}>
    <Search size={20} strokeWidth={1.6} /> Search 4,000+ products
  </div>
);
const Head = ({ children }: { children: ReactNode }) => <p style={{ margin: 0, padding: '18px 20px 10px', font: `700 18px/22px ${display}` }}>{children}</p>;

const SECTIONS: [string, [string, string][]][] = [
  ['Supermarket', [['Soft drinks', 'pepsi'], ['Sauces', 'tabasco'], ['Canned', 'tomato-paste']]],
  ['Cafés', [['Coffee', 'coffee-beans'], ['Syrups', 'monin-caramel'], ['Packaging', 'packaging']]],
  ['Restaurants', [['Chicken', 'fried-chicken'], ['Grills', 'grills'], ['Shawarma', 'shawarma']]],
];
function Categories({ n }: { n: number }) {
  return (
    <>
      {SECTIONS.slice(0, n).map(([h, tiles], s) => (
        <div key={h}>
          <Head>{h}</Head>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, padding: '0 20px' }}>
            {tiles.map(([l, img]) => (
              <span key={l} style={{ position: 'relative', height: 122, borderRadius: 16, background: S.surf, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: 8, paddingBottom: 10, font: `600 13px/16px ${ui}`, color: S.txt }}>
                <img src={`${CAT}/${img}.webp`} alt="" style={{ height: 70, maxWidth: 86, objectFit: 'contain' }} />
                {l}
                {/* the same tile on both screens */}
                {s < 2 && <span style={{ position: 'absolute', inset: 0, borderRadius: 16, boxShadow: `inset 0 0 0 4px ${GOLD}`, opacity: 'var(--match, 0)' }} />}
              </span>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

function Product({ img, n, p, w = 122 }: { img: string; n: string; p: string; w?: number }) {
  return (
    <span style={{ flex: 'none', width: w }}>
      <span style={{ display: 'grid', placeItems: 'center', height: 108, borderRadius: 16, background: S.surf }}>
        <img src={`${CAT}/${img}.webp`} alt="" style={{ height: 80, maxWidth: 88, objectFit: 'contain' }} />
      </span>
      <span style={{ display: 'block', marginTop: 8, font: `600 13px/16px ${ui}`, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n}</span>
      <b style={{ font: `800 13px/18px ${ui}` }}>{p}</b>
    </span>
  );
}

const NEW_H = 414;
export function DiscoverScreen() {
  return (
    <Frame tab="Discover">
      <div style={{ paddingTop: 58 }}>
        <Title>Discover</Title>
        <SearchBar />
        <div style={{ height: `calc(var(--new, 0) * ${NEW_H}px)`, overflow: 'hidden', opacity: 'var(--new, 0)' }}>
          <Head>Because you searched “coffee”</Head>
          <div style={{ display: 'flex', gap: 10, paddingLeft: 20 }}>
            <Product img="coffee-beans" n="Coffee beans 1 kg" p="SAR 48.00" />
            <Product img="monin-caramel" n="Caramel syrup" p="SAR 41.40" />
            <Product img="monin-mint" n="Mojito mint syrup" p="SAR 41.40" />
          </div>
          <Head>From the ads you opened</Head>
          <img src={`${BAN}/coke.webp`} alt="" style={{ display: 'block', width: 350, height: 166, margin: '0 20px', borderRadius: 16 }} />
        </div>
        <Categories n={3} />
      </div>
    </Frame>
  );
}

const Line = ({ k, children, bold }: { k: ReactNode; children: ReactNode; bold?: boolean }) => (
  <div style={{ ...row, justifyContent: 'space-between', height: 36, font: `${bold ? 800 : 500} ${bold ? 18 : 15}px ${ui}` }}>
    <span style={{ color: bold ? S.ink : S.sub }}>{k}</span>
    {children}
  </div>
);
/* one value before the code is applied, another after */
const Swap = ({ a, b, tone }: { a: string; b: string; tone?: string }) => (
  <span style={{ display: 'grid', fontVariantNumeric: 'tabular-nums' }}>
    <span style={{ gridArea: '1/1', opacity: 'calc(1 - var(--ok, 0))' }}>{a}</span>
    <span style={{ gridArea: '1/1', opacity: 'var(--ok, 0)', color: tone }}>{b}</span>
  </span>
);

export function BannerScreen() {
  const slide = (from: number): CSSProperties => ({ position: 'absolute', inset: 0, background: '#fff', transform: `translateX(calc((${from} - var(--bask, 0)) * 100%))` });
  return (
    <Frame tab="Home">
      <div style={{ ...slide(0), paddingTop: 58 }}>
        <div style={{ ...row, height: 40, padding: '0 20px' }}>
          <span style={{ flex: 1, lineHeight: '18px' }}>
            <span style={{ display: 'block', fontSize: 12, color: S.meta }}>Deliver to</span>
            <b style={{ ...row, gap: 4, font: `700 15px/20px ${ui}` }}>
              Al Amana Grocery <ChevronDown size={15} />
            </b>
          </span>
          <ShoppingCart size={24} strokeWidth={1.6} />
        </div>
        <SearchBar />
        <img src={`${BAN}/pulses.webp`} alt="" style={{ display: 'block', width: 350, height: 166, margin: '18px 20px 0', borderRadius: 16 }} />
        <Head>Shop by business</Head>
        <div style={{ display: 'flex', gap: 14, paddingLeft: 20 }}>
          {[['Cafés', 'coffee'], ['Restaurants', 'fried-chicken'], ['Grills', 'grills'], ['Shawarma', 'shawarma'], ['Packaging', 'packaging']].map(([l, img]) => (
            <span key={l} style={{ flex: 'none', width: 68, textAlign: 'center', font: `600 12px/16px ${ui}` }}>
              <span style={{ display: 'grid', placeItems: 'center', height: 68, borderRadius: 34, background: S.surf, marginBottom: 6 }}>
                <img src={`${CAT}/${img}.webp`} alt="" style={{ width: 48, height: 48, objectFit: 'contain' }} />
              </span>
              {l}
            </span>
          ))}
        </div>
        <Head>Pulses and rice</Head>
        <div style={{ display: 'flex', gap: 10, paddingLeft: 20 }}>
          <Product img="pulses" n="Mixed pulses 5 kg" p="SAR 80.00" />
          <Product img="rice" n="Rice 10 kg" p="SAR 64.00" />
          <Product img="tomato-paste" n="Tomato paste" p="SAR 36.00" />
        </div>
      </div>
      <div style={{ ...slide(1), paddingTop: 58 }}>
        <Title back>Basket</Title>
        <div style={{ padding: '8px 20px 0' }}>
          {[['pulses', 'Mixed pulses 5 kg', '80.00'], ['rice', 'Rice 10 kg', '64.00'], ['coffee-beans', 'Coffee beans 2 kg', '96.00']].map(([img, n, p]) => (
            <div key={n} style={{ ...row, gap: 14, height: 96, borderBottom: '1px solid #EEF0F2' }}>
              <span style={{ display: 'grid', placeItems: 'center', width: 70, height: 70, borderRadius: 14, background: S.surf }}>
                <img src={`${CAT}/${img}.webp`} alt="" style={{ width: 50, height: 50, objectFit: 'contain' }} />
              </span>
              <span style={{ flex: 1, font: `600 15px/20px ${ui}` }}>{n}</span>
              <b style={{ font: `700 15px ${ui}` }}>SAR {p}</b>
            </div>
          ))}
          <div style={{ marginTop: 20 }}>
            <Line k="Subtotal">SAR 240.00</Line>
            <Line k={<Swap a="Discount" b="HALA1 applied" tone={S.ok} />}>
              <Swap a="SAR 0.00" b="− SAR 16.00" tone={S.ok} />
            </Line>
            <Line k="Total" bold>
              <Swap a="SAR 240.00" b="SAR 224.00" />
            </Line>
          </div>
        </div>
        <span style={{ position: 'absolute', left: 20, right: 20, bottom: 116, height: 54, borderRadius: 16, background: S.navy, color: '#fff', display: 'grid', placeItems: 'center', font: `700 16px ${ui}` }}>Checkout</span>
      </div>
      {/* the message that was missing */}
      <div style={{ ...row, position: 'absolute', left: 16, right: 16, top: 52, height: 62, borderRadius: 18, background: S.ok, color: '#fff', gap: 12, padding: '0 16px', font: `700 15px/19px ${ui}`, zIndex: 7, opacity: 'calc(var(--ok, 0) - var(--bask, 0))', transform: 'translateY(calc((var(--ok, 0) - 1) * 60px))' }}>
        <span style={{ display: 'grid', placeItems: 'center', width: 30, height: 30, borderRadius: 15, background: '#fff', color: S.ok }}>
          <Check size={18} strokeWidth={3} />
        </span>
        HALA1 is on. You save SAR 16.00
      </div>
    </Frame>
  );
}

/* eight brands, four with nothing to sell. The rest close up into one row */
const BRANDS: ([string, string] | null)[] = [['Al Alali', 'brand-alalali'], null, ['Aljawad', 'brand-aljawad'], null, null, ['Al Taie', 'brand-altaie'], null, ['Binzagr', 'brand-binzagr']];
const COL = 89;
const ROWH = 100;
export function CatalogueScreen() {
  let slot = 0;
  return (
    <Frame tab="Home">
      <div style={{ paddingTop: 58 }}>
        <Title back>Catalogue</Title>
        <SearchBar />
        <Head>Shop by brand</Head>
        <div style={{ position: 'relative', height: `calc(${ROWH * 2}px - var(--gone, 0) * ${ROWH}px)`, overflow: 'hidden' }}>
          {BRANDS.map((b, i) => {
            const x = 20 + (i % 4) * COL;
            const y = Math.floor(i / 4) * ROWH;
            const to = b ? slot++ : i;
            const dx = b ? 20 + to * COL - x : 0;
            const dy = b ? -y : 0;
            return (
              <span
                key={i}
                style={{ position: 'absolute', left: x, top: y, width: 83, textAlign: 'center', font: `600 12px/16px ${ui}`, color: b ? S.txt : S.meta, opacity: b ? 1 : 'calc(1 - var(--gone, 0) * 1.6)', transform: `translate(calc(var(--gone, 0) * ${dx}px), calc(var(--gone, 0) * ${dy}px))` }}
              >
                <span style={{ display: 'grid', placeItems: 'center', width: 68, height: 68, margin: '1px auto 5px', borderRadius: 34, background: b ? '#fff' : '#F1F2F4', boxShadow: b ? LINE : 'none', overflow: 'hidden' }}>
                  {b && <img src={`${CAT}/${b[1]}.webp`} alt="" style={{ width: 52, height: 52, objectFit: 'contain' }} />}
                </span>
                {b ? b[0] : '0 products'}
              </span>
            );
          })}
        </div>
        <Categories n={3} />
      </div>
    </Frame>
  );
}
