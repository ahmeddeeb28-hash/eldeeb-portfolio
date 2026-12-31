import type { CSSProperties, ReactNode } from 'react';
import { Bezel } from '../../IPhone';
import { SARY_LOGO_PATH } from '../sary/saryLogoPath';

/* ── Report screens ──────────────────────────────────
   Every screen is drawn here, in English, at 414 × 896. The 2022 screens
   are redrawn from the report's screenshots, which were small and soft,
   and each carries a note on what was wrong with it. The three fixes are
   Ahmad's Sary designs from the Main Catalogue Hub file, set in English;
   product pictures and logos are cut from those files. The heatmaps are
   redrawn after the report's own, tap for tap. The film moves between old
   and new with CSS variables, and a lit frame spots the part the words
   are about. */

const EN = '/images/case-studies/sary-report/en/';
const SARY = '/images/case-studies/sary/';

export const PW = 414;
export const PH = 896;

const C = { navy: '#1D368D', ink: '#10212E', sub: '#58646D', faint: '#9AA1A8', surf: '#F6F6F6', line: '#E8EAED', green: '#2FD08B', red: '#E5484D', gold: '#F2BE6E' };
const font = 'Poppins, Inter, system-ui, sans-serif';

type Box = [number, number, number, number];
const abs = ([x, y, w, h]: Box): CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, height: h });

const Img = ({ src, at, fit = 'contain', r = 0 }: { src: string; at: Box; fit?: 'contain' | 'cover'; r?: number }) => (
  <img src={src} alt="" decoding="async" draggable={false} style={{ ...abs(at), maxWidth: 'none', objectFit: fit, borderRadius: r }} />
);
const T = ({ at, s = 14, w = 400, c = C.ink, a = 'left', lh = 1.25, children }: { at: [number, number, number?]; s?: number; w?: number; c?: string; a?: 'left' | 'center' | 'right'; lh?: number; children: ReactNode }) => (
  <span style={{ position: 'absolute', left: at[0], top: at[1], width: at[2], fontSize: s, fontWeight: w, color: c, textAlign: a, lineHeight: lh, whiteSpace: at[2] ? 'normal' : 'nowrap' }}>{children}</span>
);
const Block = ({ at, bg = C.surf, r = 12, style, children }: { at: Box; bg?: string; r?: number; style?: CSSProperties; children?: ReactNode }) => (
  <div style={{ ...abs(at), background: bg, borderRadius: r, overflow: 'hidden', ...style }}>{children}</div>
);

/* line icons, 24 × 24 */
const ICON: Record<string, string> = {
  cart: 'M3 4h2.5l2.2 10.5h10l1.8-7.5H7M9.5 19.2a.8.8 0 1 0 0 .1M17 19.2a.8.8 0 1 0 0 .1',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16.2 16.2 20 20',
  home: 'M4 10.5 12 4l8 6.5V20h-5.5v-5h-5v5H4Z',
  box: 'M4 8l8-4 8 4v8l-8 4-8-4ZM4 8l8 4 8-4M12 12v8',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 20c.8-3.4 3.6-5 7-5s6.200 1.600 7 5',
  back: 'M19 12H5M11 6l-6 6 6 6',
  next: 'M5 12h14M13 6l6 6-6 6',
  clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 8v4.500l3 1.800',
  percent: 'M7 17 17 7M8 9.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3ZM16 17.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3Z',
  flame: 'M12 3c1 3 4 4.500 4 9a4 4 0 0 1-8 0c0-1.500.5-2.500 1.500-3.500C10 10 12 8 12 3Z',
  heart: 'M12 19s-7-4.300-7-9.300A3.700 3.700 0 0 1 12 7.500a3.700 3.700 0 0 1 7 2.200c0 5-7 9.300-7 9.300Z',
  copy: 'M9 9h10v10H9ZM5 15V5h10',
  truck: 'M3 7h11v9H3ZM14 10h4l3 3v3h-7M7.500 18.500a1.500 1.500 0 1 0 0-.1M17.500 18.500a1.500 1.500 0 1 0 0-.1',
  check: 'M5 12.500 10 17l9-10',
  plus: 'M12 5v14M5 12h14',
  grid: 'M5 5h5v5H5ZM14 5h5v5h-5ZM5 14h5v5H5ZM14 14h5v5h-5Z',
  down: 'M7 10l5 5 5-5',
};
const Ico = ({ n, at, s = 24, c = C.ink, sw = 1.7 }: { n: string; at: [number, number]; s?: number; c?: string; sw?: number }) => (
  <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ position: 'absolute', left: at[0], top: at[1] }}>
    <path d={ICON[n]} />
  </svg>
);

const Status = ({ c = C.ink }: { c?: string }) => (
  <>
    <T at={[34, 19]} s={16} w={600} c={c}>9:41</T>
    <svg width={64} height={14} viewBox="0 0 64 14" style={{ position: 'absolute', right: 30, top: 22 }} fill={c}>
      <rect x="0" y="8" width="3" height="5" rx="1" />
      <rect x="5" y="6" width="3" height="7" rx="1" />
      <rect x="10" y="3" width="3" height="10" rx="1" />
      <rect x="15" y="0" width="3" height="13" rx="1" />
      <path d="M23 5a9 9 0 0 1 12 0l-1.500 1.600a6.800 6.800 0 0 0-9 0ZM26 8a5 5 0 0 1 6 0l-3 3.200Z" />
      <rect x="41" y="1" width="20" height="11.500" rx="3.500" fill="none" stroke={c} strokeOpacity=".4" />
      <rect x="42.800" y="2.800" width="16.400" height="7.900" rx="2" />
    </svg>
  </>
);

const Logo = ({ at, h = 30 }: { at: [number, number]; h?: number }) => (
  <svg viewBox="0 0 64 32" height={h} style={{ position: 'absolute', left: at[0], top: at[1] }} fill={C.green}>
    <path d={SARY_LOGO_PATH} />
  </svg>
);

const Search = ({ y, label }: { y: number; label: string }) => (
  <Block at={[16, y, 382, 48]} r={10}>
    <Ico n="search" at={[14, 13]} s={22} c={C.sub} />
    <T at={[46, 14]} s={14.500} c={C.faint}>{label}</T>
  </Block>
);

const Tabs = ({ on, items = ['Home', 'Discover', 'Orders', 'Account'] }: { on: string; items?: string[] }) => (
  <div style={{ ...abs([0, 812, PW, 84]), background: '#fff', borderTop: `1px solid ${C.line}` }}>
    {items.map((k, i) => {
      const x = (PW / items.length) * (i + 0.5);
      const c = k === on ? C.navy : C.faint;
      return (
        <span key={k}>
          <Ico n={{ Home: 'home', Discover: 'search', Orders: 'box', Account: 'user' }[k] ?? 'user'} at={[x - 12, 12]} c={c} sw={k === on ? 2.100 : 1.700} />
          <T at={[x - 45, 40, 90]} s={12} w={k === on ? 600 : 400} c={c} a="center">{k}</T>
        </span>
      );
    })}
    <i style={{ ...abs([140, 70, 134, 5]), background: C.ink, borderRadius: 3 }} />
  </div>
);

const Head = ({ place }: { place: string }) => (
  <>
    <Status />
    <Logo at={[18, 60]} />
    <T at={[100, 56, 220]} s={12} c={C.faint} a="center">Deliver to</T>
    <T at={[100, 73, 220]} s={14.500} w={500} a="center">{place}</T>
    <Ico n="down" at={[312, 72]} s={18} />
    <Ico n="cart" at={[368, 62]} s={28} />
  </>
);

/* a section heading with an optional line under it and a link on the right */
const Title = ({ y, t, sub, more }: { y: number; t: string; sub?: string; more?: string }) => (
  <>
    <T at={[16, y]} s={19} w={600}>{t}</T>
    {sub && <T at={[16, y + 28]} s={13} c={C.sub}>{sub}</T>}
    {more && <T at={[0, y + 5, 398]} s={13} c={C.sub} a="right">{more} ›</T>}
  </>
);

/* a category tile: a name over a picture */
const Tile = ({ at, t, src, pad = 0 }: { at: Box; t: string; src: string; pad?: number }) => (
  <Block at={at}>
    <T at={[0, 9, at[2]]} s={12.500} w={500} a="center">{t}</T>
    <Img src={src} at={[pad, 32 + pad, at[2] - pad * 2, at[3] - 32 - pad]} fit={pad ? 'contain' : 'cover'} />
  </Block>
);

/* a brand in a ring */
const Brand = ({ x, y, src, t, sub, on, dim, s = 70 }: { x: number; y: number; src?: string; t: string; sub?: string; on?: boolean; dim?: boolean; s?: number }) => (
  <span style={{ ...abs([x, y, s, s + 46]), opacity: dim ? 0.45 : 1 }}>
    <span style={{ ...abs([0, 0, s, s]), borderRadius: '50%', overflow: 'hidden', background: '#fff', boxShadow: `inset 0 0 0 ${on ? 2 : 1}px ${on ? C.navy : C.line}` }}>
      {src ? <Img src={src} at={[2, 2, s - 4, s - 4]} r={s} /> : <Ico n="grid" at={[s / 2 - 13, s / 2 - 13]} s={26} c={C.navy} />}
    </span>
    <T at={[-12, s + 6, s + 24]} s={12.500} w={on ? 600 : 400} c={on ? C.navy : C.ink} a="center">{t}</T>
    {sub && <T at={[-12, s + 25, s + 24]} s={11} c={on ? C.navy : C.faint} a="center">{sub}</T>}
  </span>
);

/* a product in a row of cards */
const Card = ({ x, y, src, t, pack, price, unit, tag, w = 150 }: { x: number; y: number; src: string; t: string; pack: string; price: string; unit?: string; tag?: string; w?: number }) => (
  <span style={{ ...abs([x, y, w, 210]), borderRight: `1px solid ${C.line}` }}>
    <Img src={src} at={[20, 6, w - 52, 104]} />
    {tag && <span style={{ ...abs([8, 2, 46, 22]), background: '#FDECEC', color: C.red, fontSize: 12, fontWeight: 600, borderRadius: 6, textAlign: 'center', lineHeight: '22px' }}>{tag}</span>}
    <span style={{ ...abs([w - 46, 78, 32, 32]), borderRadius: 9, background: '#fff', boxShadow: '0 2px 8px rgba(16,33,46,.14)' }}>
      <Ico n="plus" at={[7, 7]} s={18} c={C.navy} sw={2.200} />
    </span>
    <span style={{ position: 'absolute', left: 10, top: 122, width: w - 20, fontSize: 13.5, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t}</span>
    <T at={[10, 142, w - 20]} s={11.500} c={C.faint}>{pack}</T>
    <T at={[10, 166, w - 20]} s={14} w={600}>{price}</T>
    {unit && <T at={[10, 187, w - 20]} s={11} c={C.sub}>{unit}</T>}
  </span>
);

/* the lit frame: everything outside it goes dark. With a note, it also says what is wrong */
const Spot = ({ at: [x, y, w, h], on, note }: { at: Box; on: string; note?: string }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 20, border: `4px solid ${C.gold}`, boxShadow: '0 0 0 1400px rgba(6,10,16,.5), 0 0 34px 4px rgba(242,190,110,.55)', opacity: `var(${on}, 0)` }}>
    {note && (
      <span style={{ position: 'absolute', left: 12, bottom: '100%', marginBottom: 8, maxWidth: w - 24, padding: '7px 12px', borderRadius: 10, background: C.gold, color: '#1B1405', fontSize: 15, fontWeight: 600, lineHeight: 1.25 }}>{note}</span>
    )}
  </div>
);

const Layer = ({ show, children }: { show?: string; children: ReactNode }) => (
  <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#fff', opacity: show ? `var(${show}, 0)` : 1 }}>{children}</div>
);

export const Screen = ({ children }: { children: ReactNode }) => <div style={{ position: 'absolute', left: 0, top: 0, width: PW, height: PH, overflow: 'hidden', background: '#fff', fontFamily: font, color: C.ink }}>{children}</div>;

/* the phone: Apple's own bezel over the screen */
const Frame = ({ children }: { children: ReactNode }) => (
  <div style={{ position: 'relative', width: PW, height: PH }}>
    <div style={{ position: 'absolute', inset: 0, borderRadius: 62, overflow: 'hidden', background: '#fff', isolation: 'isolate' }}>
      <Screen>{children}</Screen>
    </div>
    <Bezel finish="deep-blue" />
  </div>
);

/* ── the app in 2022 ── */

const SHORTCUTS: [string, string][] = [['clock', 'Reorder items'], ['percent', 'Offers'], ['flame', 'Best sellers'], ['heart', 'Favorites']];

/* the home page, and the catalogue page that shared its layout */
export const OldHome = ({ page = 'home' }: { page?: 'home' | 'catalogue' }) => (
  <>
    <Head place="Riyadh, Irqah" />
    <Search y={112} label="Looking for something?" />
    {page === 'home' ? (
      <Block at={[16, 176, 382, 160]} bg="#E9505A" r={14}>
        <T at={[22, 26]} s={34} w={700} c="#FFD84A" lh={1}>2% off</T>
        <T at={[22, 68]} s={14} c="#fff">on all food supplies</T>
        <span style={{ ...abs([22, 104, 150, 34]), background: '#FFD84A', borderRadius: 17 }}>
          <T at={[14, 8]} s={13} w={600} c="#5B3B00">Code: HALA2</T>
          <Ico n="copy" at={[120, 8]} s={18} c="#5B3B00" />
        </span>
        <Img src={`${SARY}bag.webp`} at={[236, 14, 130, 150]} />
      </Block>
    ) : (
      <Block at={[16, 176, 382, 160]} bg="#D9DCEB" r={14}>
        <T at={[22, 24]} s={34} w={700} c={C.navy} lh={1}>10%</T>
        <T at={[22, 62, 170]} s={14} w={500} c={C.navy}>discount on the pastries</T>
        <span style={{ ...abs([22, 112, 104, 30]), background: C.navy, borderRadius: 15 }}>
          <T at={[0, 7, 104]} s={12} w={500} c="#fff" a="center">Shop now</T>
        </span>
        <Img src={`${EN}t-baking.webp`} at={[220, 30, 150, 106]} r={10} fit="cover" />
      </Block>
    )}
    {SHORTCUTS.map(([n, t], i) => (
      <span key={t}>
        <Ico n={n} at={[16 + i * 97.500 + 30, 362]} s={34} sw={1.400} />
        <T at={[16 + i * 97.500, 406, 94]} s={11.500} w={500} a="center">{t}</T>
      </span>
    ))}
    {page === 'home' ? (
      <>
        <T at={[16, 446]} s={15} w={600}>Your previous carts</T>
        <Block at={[16, 476, 250, 100]} bg="#fff" style={{ boxShadow: `inset 0 0 0 1px ${C.line}` }}>
          <T at={[14, 14]} s={12} c={C.sub}>12 items</T>
          <T at={[0, 14, 236]} s={12} w={600} a="right">733.9 SAR</T>
          <span style={{ ...abs([14, 52, 222, 34]), background: '#EEF1FA', borderRadius: 8 }}>
            <T at={[0, 9, 222]} s={12} w={500} c={C.navy} a="center">Add items to cart</T>
          </span>
        </Block>
        <Block at={[276, 476, 250, 100]} bg="#fff" style={{ boxShadow: `inset 0 0 0 1px ${C.line}` }}>
          <T at={[14, 14]} s={12} c={C.sub}>9 items</T>
        </Block>
        <T at={[16, 598]} s={15} w={600}>Your favorite items</T>
        <T at={[16, 622]} s={12} c={C.sub}>Favorite your items to save them</T>
        <T at={[16, 664]} s={15} w={600}>Shop by brand</T>
        {['l-freshly', 'l-almarai', 'l-nescafe', 'l-illy', 'l-lavazza'].map((k, i) => (
          <Img key={k} src={`${EN}${k}.webp`} at={[14 + i * 82, 700, 68, 68]} r={34} />
        ))}
      </>
    ) : (
      <>
        <T at={[16, 446]} s={15} w={600}>Your favorite items</T>
        <T at={[16, 470]} s={12} c={C.sub}>Favorite your items to save them</T>
        <Card x={8} y={500} src={`${EN}t-rice.webp`} t="Sunwhite white rice" pack="Calrose 10 × 2 kg" price="160.58 SAR" unit="16.05 SAR per unit" />
        <Card x={158} y={500} src={`${SARY}tea.webp`} t="Al Kbous tea" pack="Carton · 10 packs" price="45.34 SAR" unit="4.54 SAR per unit" />
        <Card x={308} y={500} src={`${SARY}milk.webp`} t="Low fat milk" pack="Carton · 6 × 1 L" price="28.9 SAR" unit="4.82 SAR per unit" />
      </>
    )}
    <Tabs on="Home" />
  </>
);

const OLD_TILES: [string, [string, string][]][] = [
  ['Home care', [['Plastics & packaging', `${SARY}cat/packaging.webp`], ['Detergents', `${EN}t-clean.webp`], ['Dishwashing', `${SARY}fairy.webp`]]],
  ['Food cupboard', [['Rice & pasta', `${EN}t-rice.webp`], ['Grains', `${EN}t-grains.webp`], ['Baking', `${EN}t-baking.webp`], ['Dairy', `${EN}t-dairy.webp`], ['Snacks', `${EN}t-snacks.webp`], ['Soft drinks', `${SARY}cat/pepsi.webp`]]],
];

/* Discover as it shipped: a second list of categories */
export const OldDiscover = () => (
  <>
    <Status />
    <T at={[18, 62]} s={26} w={600}>Discover</T>
    <Ico n="cart" at={[368, 66]} s={28} />
    <i style={{ ...abs([384, 58, 18, 18]), borderRadius: 9, background: C.navy, color: '#fff', fontSize: 11, fontStyle: 'normal', fontWeight: 600, textAlign: 'center', lineHeight: '18px' }}>1</i>
    <Search y={112} label="Looking for something?" />
    {OLD_TILES.map(([name, tiles], s) => (
      <span key={name}>
        <T at={[18, s ? 356 : 184]} s={17} w={600}>{name}</T>
        {tiles.map(([t, src], i) => {
          const y = (s ? 392 : 220) + Math.floor(i / 3) * 142;
          const x = 16 + (i % 3) * 130;
          return (
            <span key={t}>
              <Block at={[x, y, 122, 92]} r={10}>
                <Img src={src} at={[12, 8, 98, 78]} />
              </Block>
              <T at={[x - 3, y + 100, 128]} s={12} c={C.sub} a="center">{t}</T>
            </span>
          );
        })}
      </span>
    ))}
    <Tabs on="Discover" />
  </>
);

/* the catalogue's own tiles, for the comparison */
export const CatalogueTiles = () => (
  <>
    <Head place="Al Amana Grocery, Riyadh" />
    <Search y={112} label="Search for what you're missing" />
    <CafeBanner y={176} />
    <Title y={366} t="Grocery essentials" sub="Add your key products faster" more="More" />
    {([
      ['Soft drinks', `${SARY}cat/pepsi.webp`], ['Flavours', `${SARY}cat/monin-caramel.webp`], ['Sauces', `${SARY}cat/tabasco.webp`],
      ['Grains', `${SARY}cat/pulses.webp`], ['Rice & pasta', `${SARY}cat/rice.webp`], ['Canned', `${SARY}cat/napoletana.webp`],
    ] as [string, string][]).map(([t, src], i) => {
      const x = 16 + (i % 3) * 130;
      const y = 432 + Math.floor(i / 3) * 172;
      return (
        <span key={t}>
          <Block at={[x, y, 122, 118]} r={10}>
            <Img src={src} at={[14, 10, 94, 98]} />
          </Block>
          <T at={[x, y + 126, 122]} s={13} a="center">{t}</T>
        </span>
      );
    })}
    <Tabs on="Home" items={['Home', 'Orders', 'Account']} />
  </>
);

/* a product list in 2022 */
export const OldProducts = () => (
  <>
    <Block at={[0, 0, PW, 112]} bg="#3E9F6E" r={0}>
      <Status c="#fff" />
      <Ico n="back" at={[18, 66]} c="#fff" />
      <T at={[54, 66]} s={17} w={600} c="#fff">Drinks</T>
      <Ico n="cart" at={[368, 62]} s={28} c="#fff" />
    </Block>
    {['Juices', 'Water', 'Soft drinks'].map((t, i) => (
      <span key={t} style={{ ...abs([16 + i * 112, 126, 104, 34]), borderRadius: 17, background: i === 2 ? '#EEF1FA' : C.surf }}>
        <T at={[0, 8, 104]} s={12.500} w={i === 2 ? 600 : 400} c={i === 2 ? C.navy : C.sub} a="center">{t}</T>
      </span>
    ))}
    <Title y={180} t="Selected drinks" more="More" />
    <Card x={8} y={224} src={`${SARY}cat/pepsi.webp`} t="Pepsi soft drink" pack="320 ml × 24" price="52.39 SAR" unit="2.31 SAR per unit" />
    <Card x={158} y={224} src={`${SARY}coke.webp`} t="Coca-Cola" pack="320 ml × 24" price="52.39 SAR" unit="2.31 SAR per unit" />
    <Card x={308} y={224} src={`${SARY}sun.webp`} t="Sun Top orange" pack="125 ml × 24" price="24 SAR" />
    <Card x={8} y={520} src={`${SARY}water.webp`} t="Pure Life water" pack="330 ml × 35" price="113.86 SAR" unit="4.99 SAR per unit" tag="5%" />
    <Card x={158} y={520} src={`${EN}b-mirinda.webp`} t="Mirinda orange" pack="250 ml × 30" price="125.83 SAR" unit="4.28 SAR per unit" />
    <Card x={308} y={520} src={`${EN}b-coke.webp`} t="Coca-Cola light" pack="185 ml × 30" price="85 SAR" unit="2.83 SAR per unit" />
    <Tabs on="Home" />
  </>
);

/* the brand filter in 2023 */
const OldBrands = () => (
  <>
    <Status />
    <Ico n="back" at={[16, 64]} s={26} />
    <T at={[0, 64, PW]} s={17} w={600} a="center">Soft Drinks</T>
    <Ico n="search" at={[322, 64]} s={26} />
    <Ico n="cart" at={[368, 62]} s={28} />
    <span style={{ ...abs([16, 112, 46, 34]), background: C.navy, borderRadius: 6 }}>
      <T at={[0, 8, 46]} s={13} w={600} c="#fff" a="center">All</T>
    </span>
    <span style={{ ...abs([72, 112, 116, 34]), borderRadius: 6, boxShadow: `inset 0 0 0 1px ${C.line}` }}>
      <T at={[0, 8, 116]} s={13} a="center">Soft Drinks</T>
    </span>
    <T at={[16, 172]} s={13}>
      we found “33” as a result of <span style={{ color: C.navy }}>“Soft Drinks”</span>
    </T>
    <Brand x={22} y={224} t="All" on s={60} />
    <Brand x={104} y={224} t="Fanta" src="" s={60} dim />
    <Brand x={186} y={224} t="Mirinda" src={`${EN}l-mirinda.webp`} s={60} />
    <Brand x={268} y={224} t="Rita" src={`${EN}l-rita.webp`} s={60} />
    <Brand x={350} y={224} t="7UP" src="" s={60} dim />
    <i style={{ ...abs([10, 322, 84, 2]), background: C.navy }} />
    {([
      ['Pepsi Soft Drink 250 ML', '24 × 250 ML', '47.84', '50.14', `${EN}b-pepsi.webp`],
      ['Coca Cola Soft Drink - Light', '24 × 250 ML', '50', '52.5', `${EN}b-coke.webp`],
      ['Mirinda Soft Drink - Orange', '24 × 250 ML', '47.84', '50.14', `${EN}b-mirinda.webp`],
    ] as string[][]).map(([t, pack, price, was, src], i) => {
      const y = 340 + i * 158;
      return (
        <span key={t} style={{ ...abs([0, y, PW, 158]), borderBottom: `1px solid ${C.line}` }}>
          <span style={{ ...abs([16, 18, 92, 100]), overflow: 'hidden' }}>
            <Img src={src} at={[0, 0, 92, 112]} />
          </span>
          <T at={[124, 20, 240]} s={14.500} w={500} c={C.sub}>{t}</T>
          <T at={[124, 48]} s={12.500} c={C.sub}>{pack}</T>
          <T at={[124, 74]} s={12} c={C.faint}><s>{was} SAR</s></T>
          <T at={[124, 104]} s={16} w={600}>{price} <span style={{ fontSize: 11, fontWeight: 400 }}>SAR</span></T>
          <span style={{ ...abs([296, 92, 102, 40]), borderRadius: 8, boxShadow: `inset 0 0 0 1px ${C.line}` }}>
            <T at={[0, 11, 102]} s={13} w={600} a="center">+ Add</T>
          </span>
        </span>
      );
    })}
  </>
);

/* Sary's home before Buy Again: every order started from the categories */
const BUSINESS: [string, string][] = [
  ['Offers', 'banners/flash.webp'], ['Restaurants', 'cat/fried-chicken.webp'], ['Cafés', 'cat/coffee.webp'], ['Offices', 'cat/packaging.webp'],
  ['School supplies', 'sun.webp'], ['Cafeterias', 'cat/shawarma.webp'], ['Local kitchens', 'cat/rice.webp'], ['Lounges', 'cat/grills.webp'],
  ['Hotels', 'cat/coffee-beans.webp'], ['Bulk packs', 'water.webp'], ['Supermarkets', 'bag.webp'], ['Groceries', 'cat/pulses.webp'],
];
export const OldSaryHome = () => (
  <>
    <Head place="Al Amana Grocery, Riyadh" />
    <Search y={112} label="Search for what you're missing" />
    <Img src={`${SARY}banners/veg.webp`} at={[16, 176, 382, 181]} fit="cover" r={14} />
    <Dots x={185} y={370} />
    <Title y={396} t="Shop by category" sub="Top sections for your business" more="View all" />
    {BUSINESS.map(([t, src], i) => {
      const x = 16 + (i % 4) * 97.5;
      const y = 462 + Math.floor(i / 4) * 114;
      return (
        <span key={t}>
          <span style={{ ...abs([x + 12, y, 70, 70]), borderRadius: 35, background: C.surf, overflow: 'hidden' }}>
            <Img src={`${SARY}${src}`} at={[9, 9, 52, 52]} fit={src.startsWith('banners') ? 'cover' : 'contain'} r={src.startsWith('banners') ? 26 : 0} />
          </span>
          <T at={[x, y + 76, 94]} s={12} a="center">{t}</T>
        </span>
      );
    })}
    <Tabs on="Home" />
  </>
);

/* ── the report's heatmaps, redrawn on the clean screens ──
   x, y and size in % of the screen's width and height; heat from 0 to 1 */
type Blob = [number, number, number, number];
const HEAT: Record<string, Blob[]> = {
  home: [[40, 8, 46, 1], [92, 8, 30, 1], [28, 30, 26, 0.55], [70, 30, 22, 0.4], [67, 64, 34, 0.95], [66, 73, 26, 0.7], [20, 68, 22, 0.35], [55, 93, 30, 1]],
  discover: [[15, 12, 34, 1], [12, 31, 18, 0.35], [38, 58, 30, 0.6], [26, 74, 22, 0.5], [62, 94, 36, 1], [12, 94, 32, 1], [88, 93, 18, 0.35]],
  catalogue: [[8, 5, 26, 1], [90, 5, 30, 1], [25, 18, 22, 0.35], [85, 30, 38, 1], [75, 46, 46, 1], [62, 62, 50, 1], [50, 78, 38, 0.9], [18, 42, 30, 0.7], [15, 68, 22, 0.35]],
  products: [[22, 7, 46, 1], [70, 17, 26, 0.35], [45, 20, 22, 0.35], [62, 68, 20, 0.5], [60, 93, 18, 0.35], [28, 92, 16, 0.35]],
};
const blob = ([x, y, s, v]: Blob) => {
  const stops = v > 0.8 ? 'rgba(240,58,30,.92) 0 34%, rgba(250,190,40,.85) 50%, rgba(60,220,120,.7) 66%, rgba(110,130,255,.32) 84%, rgba(110,130,255,0) 100%' : v > 0.45 ? 'rgba(250,200,50,.85) 0 22%, rgba(60,220,120,.7) 52%, rgba(110,130,255,.32) 80%, rgba(110,130,255,0) 100%' : 'rgba(60,220,120,.62) 0 26%, rgba(110,130,255,.3) 70%, rgba(110,130,255,0) 100%';
  return `radial-gradient(${s * 2.7}px ${s * 2.7}px at ${x}% ${y}%, ${stops})`;
};
export const Heat = ({ k, style }: { k: string; style?: CSSProperties }) => (
  <div style={{ position: 'absolute', inset: 0, background: [...HEAT[k]].sort((a, b) => b[3] - a[3]).map(blob).join(', ') + ', rgba(150,165,255,.2)', filter: 'blur(5px)', ...style }} />
);

const HEAT_SCREENS: Record<string, ReactNode> = { home: <OldHome />, discover: <OldDiscover />, catalogue: <OldHome page="catalogue" />, products: <OldProducts /> };

/* one of the four heatmaps as a phone; the film sets --k to size it */
export const HeatPhone = ({ k }: { k: string }) => (
  <div style={{ width: PW, height: PH, transformOrigin: '0 0', transform: 'scale(var(--k, 1))' }}>
    <Frame>
      {HEAT_SCREENS[k]}
      <Heat k={k} />
    </Frame>
  </div>
);

/* ── the fixes ── */

function CafeBanner({ y }: { y: number }) {
  return (
    <Block at={[16, y, 382, 170]} bg="#F2EDE5" r={14}>
      <Img src={`${EN}cafe.webp`} at={[178, 6, 204, 164]} fit="cover" />
      <T at={[20, 30]} s={13} c={C.sub}>Deals on supplies for</T>
      <T at={[20, 50]} s={27} w={600} lh={1.1}>Coffee shops</T>
      <span style={{ ...abs([20, 104, 100, 36]), background: '#8A7765', borderRadius: 8 }}>
        <T at={[0, 9, 100]} s={13} w={500} c="#fff" a="center">Shop now</T>
      </span>
    </Block>
  );
}

const BOUGHT: [string, string, string][] = [
  ['Pringles Barbecue', 'Carton · 6 pcs', `${EN}pringles.webp`],
  ['Italian penne pasta', 'Carton · 24 × 330 g', `${EN}pasta.webp`],
  ['Pringles Original', 'Carton · 6 pcs', `${EN}pringles.webp`],
];
const Dots = ({ x, y }: { x: number; y: number }) => (
  <>
    <i style={{ ...abs([x, y, 20, 6]), borderRadius: 3, background: C.navy }} />
    <i style={{ ...abs([x + 26, y, 6, 6]), borderRadius: 3, background: C.line }} />
    <i style={{ ...abs([x + 38, y, 6, 6]), borderRadius: 3, background: C.line }} />
  </>
);

/* how far the new Discover scrolls to bring "Because you bought it before" into the light */
const DISCOVER_RUN = 770;

export const NewDiscover = () => (
  <>
    <div style={{ position: 'absolute', left: 0, top: 160, width: PW, height: 1500, transform: `translateY(calc(var(--y, 0) * -${DISCOVER_RUN}px))` }}>
      <CafeBanner y={8} />
      <Dots x={185} y={190} />
      <Title y={214} t="Sections for you" more="View more" />
      <Block at={[16, 254, 186, 96]}>
        <Ico n="clock" at={[14, 14]} s={20} c={C.navy} />
        <T at={[14, 42, 80]} s={13.500} w={500}>You order these often</T>
        <Img src={`${EN}bag.webp`} at={[84, 6, 104, 90]} fit="cover" />
      </Block>
      <Tile at={[210, 254, 90, 96]} t="Rice & pasta" src={`${EN}t-rice.webp`} />
      <Tile at={[308, 254, 90, 96]} t="Dairy" src={`${EN}t-dairy.webp`} />
      <Tile at={[16, 358, 90, 96]} t="Baking" src={`${EN}t-baking.webp`} />
      <Tile at={[114, 358, 90, 96]} t="Cleaning" src={`${EN}t-clean.webp`} />
      <Tile at={[212, 358, 90, 96]} t="Grains" src={`${EN}t-grains.webp`} />
      <Tile at={[310, 358, 90, 96]} t="Snacks" src={`${EN}t-snacks.webp`} />
      <T at={[16, 486]} s={19} w={600}>Our partners <span style={{ fontSize: 13, fontWeight: 400, color: C.sub }}>(29 brands)</span></T>
      {([['Nescafé', 'l-nescafe'], ['illy', 'l-illy'], ['Lavazza', 'l-lavazza'], ['Almarai', 'l-almarai'], ['Freshly', 'l-freshly']] as string[][]).map(([t, k], i) => (
        <Brand key={k} x={16 + i * 80} y={528} s={62} t={t} src={`${EN}${k}.webp`} />
      ))}
      <Title y={650} t="Best sellers" sub="Add your key products faster" />
      <Card x={8} y={712} src={`${SARY}nes.webp`} t="Nescafé Gold" pack="Carton · 6 × 200 g" price="56.34 SAR" unit="7.5 SAR per piece" tag="20%" />
      <Card x={158} y={712} src={`${SARY}oil.webp`} t="Afia corn oil" pack="Carton · 6 × 1.5 L" price="56.34 SAR" unit="7.5 SAR per piece" />
      <Card x={308} y={712} src={`${SARY}tea.webp`} t="Al Kbous tea" pack="Carton · 10 packs" price="56.34 SAR" />
      {/* the section the report asked for */}
      <Title y={938} t="Because you bought it before" sub="Add your key products faster" />
      <Dots x={348} y={950} />
      {BOUGHT.map(([t, pack, src], i) => (
        <Card key={t} x={8 + i * 150} y={1000} src={src} t={t} pack={pack} price="56.34 SAR" unit="7.5 SAR per piece" tag={i === 2 ? '20%' : undefined} />
      ))}
      <Block at={[16, 1240, 382, 150]} bg="#FFEBEB" r={14}>
        <Img src={`${EN}nescafe-jars.webp`} at={[172, 10, 216, 140]} fit="cover" />
        <T at={[20, 34]} s={14} c={C.sub}>Sections from</T>
        <Img src={`${EN}nescafe-word.webp`} at={[18, 58, 136, 48]} />
        <Ico n="next" at={[20, 108]} s={22} />
      </Block>
      {['Gold range', 'Premium range', 'Frozen range'].map((t, i) => (
        <Block key={t} at={[16 + i * 130, 1402, 122, 90]} bg="#FFEBEB" r={10}>
          <T at={[12, 12, 90]} s={13} w={500}>{t}</T>
        </Block>
      ))}
    </div>
    <div style={{ ...abs([0, 0, PW, 162]), background: '#fff' }}>
      <Status />
      <T at={[18, 62]} s={26} w={600}>Discover</T>
      <Ico n="cart" at={[368, 66]} s={28} />
      <Search y={106} label="Search for a product, brand or category" />
    </div>
    <Tabs on="Discover" />
  </>
);

const Coupon = ({ x, tone, edge, children }: { x: number; tone: string; edge: string; children: ReactNode }) => (
  <div style={{ ...abs([x, 648, 166, 224]), background: tone, borderRadius: 12, boxShadow: `inset 0 0 0 1.5px ${edge}` }}>
    <i style={{ ...abs([10, 166, 146, 0]), borderTop: `1.5px dashed ${edge}`, opacity: 0.5 }} />
    {[-9, 157].map((l) => (
      <i key={l} style={{ ...abs([l, 157, 18, 18]), borderRadius: 9, background: '#fff', boxShadow: `inset 0 0 0 1.5px ${edge}` }} />
    ))}
    {[-10, 166].map((l) => (
      <i key={l} style={{ ...abs([l, 155, 10, 22]), background: '#fff' }} />
    ))}
    {children}
  </div>
);
const Activate = () => (
  <>
    <Ico n="plus" at={[42, 187]} s={18} c={C.navy} sw={2.200} />
    <T at={[64, 186]} s={14} w={600} c={C.navy}>Activate</T>
  </>
);

/* offers: one tap, and the coupon says it is on */
export const NewOffers = () => (
  <>
    <Head place="Al Amana Grocery, Riyadh" />
    <Search y={112} label="Search for what you're missing" />
    <Block at={[16, 176, 382, 190]} bg="#E9F8FC" r={14}>
      <Img src={`${EN}almarai-art.webp`} at={[196, 24, 184, 166]} fit="cover" />
      <span style={{ ...abs([0, 16, 58, 30]), background: C.red, borderRadius: '0 6px 6px 0' }}>
        <T at={[0, 5, 54]} s={15} w={600} c="#fff" a="center">2%</T>
      </span>
      <T at={[20, 62]} s={22} w={600} lh={1.15}>2% off</T>
      <T at={[20, 90]} s={22} w={600} c={C.navy} lh={1.15}>Almarai products</T>
      <span style={{ ...abs([20, 134, 136, 36]), background: C.navy, borderRadius: 6 }}>
        <T at={[0, 9, 136]} s={13} w={500} c="#fff" a="center">Explore the range</T>
      </span>
    </Block>
    <Dots x={185} y={378} />
    <Title y={406} t="Shop by brand" />
    {([['Almarai', `${EN}l-almarai.webp`], ['Al Taie', `${SARY}cat/brand-altaie.webp`], ['Freshly', `${EN}l-freshly.webp`], ['Aljawad', `${SARY}cat/brand-aljawad.webp`], ['Nescafé', `${EN}l-nescafe.webp`]] as string[][]).map(([t, src], i) => (
      <Brand key={t} x={16 + i * 80} y={448} s={62} t={t} src={src} />
    ))}
    <Title y={596} t="Offers from our partners" more="View all" />
    <Coupon x={16} tone="#E2F5F4" edge="#35BDB2">
      <span style={{ ...abs([55, 20, 56, 56]), borderRadius: 28, background: '#35BDB2' }}>
        <Ico n="truck" at={[14, 14]} s={28} c="#fff" />
      </span>
      <T at={[0, 88, 166]} s={17} w={600} c="#1E9C92" a="center">Free delivery</T>
      <T at={[16, 114, 134]} s={12} c={C.sub} a="center">on everything in this order</T>
      <span style={{ opacity: 'calc(1 - var(--ok, 0))' }}>
        <Activate />
      </span>
      <span style={{ opacity: 'var(--ok, 0)' }}>
        <span style={{ ...abs([28, 178, 110, 34]), borderRadius: 17, background: '#1E9C92' }}>
          <Ico n="check" at={[10, 8]} s={18} c="#fff" sw={2.400} />
          <T at={[32, 8]} s={13.500} w={600} c="#fff">It’s on</T>
        </span>
      </span>
    </Coupon>
    <Coupon x={194} tone="#E9F4EC" edge="#3FA66B">
      <Img src={`${EN}l-tang.webp`} at={[55, 20, 56, 56]} r={28} />
      <T at={[0, 88, 166]} s={17} w={600} c="#2E8B57" a="center">20% off</T>
      <T at={[16, 114, 134]} s={12} c={C.sub} a="center">on Tang products</T>
      <Activate />
    </Coupon>
    <Coupon x={372} tone="#FDEDEC" edge="#E5746C">
      <T at={[14, 88]} s={17} w={600} c="#D2453C">20%</T>
    </Coupon>
  </>
);

const FLAVOURS: [string, string, boolean][] = [['Original', `${EN}pringles.webp`, true], ['Cheese', `${EN}p3.webp`, false], ['Paprika', `${EN}p5.webp`, true], ['Salt & vinegar', `${EN}p4.webp`, false]];

/* a category: every brand says how many products it has */
export const NewBrands = () => (
  <>
    <Status />
    <Ico n="back" at={[16, 64]} s={26} />
    <T at={[0, 64, PW]} s={17} w={600} a="center">Snacks</T>
    <Ico n="search" at={[322, 64]} s={26} />
    <Ico n="cart" at={[368, 62]} s={28} />
    <i style={{ ...abs([0, 106, PW, 1]), background: C.line }} />
    <T at={[16, 124]} s={17} w={600}>Categories</T>
    {([['Drinks', 'c-drinks'], ['Nuts', 'c-nuts'], ['Cheese', 'c-cheese']] as string[][]).map(([t, k], i) => (
      <span key={t} style={{ ...abs([16 + i * 130, 160, 122, 46]), borderRadius: 8, boxShadow: `inset 0 0 0 ${i ? 1 : 2}px ${i ? C.line : C.navy}` }}>
        <Img src={`${EN}${k}.webp`} at={[8, 6, 40, 34]} />
        <T at={[56, 13]} s={13} w={i ? 400 : 600} c={i ? C.ink : C.navy}>{t}</T>
      </span>
    ))}
    <Block at={[16, 226, 382, 104]} bg="#EFF6E6" r={12}>
      <Img src={`${EN}gum.webp`} at={[278, 0, 104, 104]} fit="cover" />
      <span style={{ ...abs([18, 26, 52, 52]), borderRadius: 26, background: '#CFE5B4' }}>
        <Ico n="percent" at={[12, 12]} s={28} c="#3F6B12" sw={2} />
      </span>
      <T at={[84, 30]} s={18} w={600} c="#3F6B12">3% off</T>
      <T at={[84, 56]} s={12.500} c={C.sub}>on gum and mints</T>
    </Block>
    <T at={[16, 356]} s={19} w={600}>Our partners <span style={{ fontSize: 13, fontWeight: 400, color: C.sub }}>(29 products)</span></T>
    <Brand x={22} y={396} t="All" sub="29 products" s={60} />
    <Brand x={104} y={396} t="McVitie’s" sub="8 products" src={`${EN}l-mcvities.webp`} s={60} />
    <Brand x={186} y={396} t="Pringles" sub="8 products" src={`${EN}l-pringles.webp`} s={60} on />
    <Brand x={268} y={396} t="Lay’s" sub="8 products" src={`${EN}l-lays.webp`} s={60} />
    <Brand x={350} y={396} t="Tang" sub="5 products" src={`${EN}l-tang.webp`} s={60} />
    <i style={{ ...abs([174, 512, 84, 2]), background: C.navy }} />
    {FLAVOURS.map(([t, src, off], i) => {
      const y = 532 + i * 92;
      return (
        <span key={t} style={{ ...abs([0, y, PW, 92]) }}>
          <Block at={[16, 8, 64, 72]} bg="#fff" r={8} style={{ boxShadow: `inset 0 0 0 1px ${C.line}` }}>
            <Img src={src} at={[8, 6, 48, 60]} />
          </Block>
          <T at={[94, 14]} s={14.500} w={500}>Pringles 130 g · {t}</T>
          <T at={[94, 38]} s={12.500} c={C.sub}>Carton · 6 pcs</T>
          {off && <span style={{ ...abs([94, 60, 40, 20]), background: '#FDECEC', color: C.red, fontSize: 11.500, fontWeight: 600, borderRadius: 5, textAlign: 'center', lineHeight: '20px' }}>20%</span>}
          <T at={[0, 14, 398]} s={15} w={600} a="right">90.20 SAR</T>
          <T at={[0, 38, 398]} s={12} c={C.sub} a="right">4.20 SAR per piece</T>
        </span>
      );
    })}
  </>
);

/* ── the three phones of the film ── */

export const DiscoverScreen = () => (
  <Frame>
    <OldDiscover />
    <Spot at={[8, 172, 398, 632]} on="--spot-a" note="Only category tiles, like the catalogue" />
    <Layer show="--fix">
      <NewDiscover />
      <Spot at={[6, 316, 402, 306]} on="--spot-b" />
    </Layer>
  </Frame>
);

export const OfferScreen = () => (
  <Frame>
    <OldHome />
    <Spot at={[8, 168, 398, 176]} on="--spot-a" note="Code copied. No message, no change." />
    <Layer show="--fix">
      <NewOffers />
      <Spot at={[8, 638, 182, 244]} on="--spot-b" />
    </Layer>
  </Frame>
);

export const BrandScreen = () => (
  <Frame>
    <CatalogueTiles />
    <Spot at={[8, 422, 398, 384]} on="--spot-a" note="The same tiles again" />
    <Layer show="--filter">
      <OldBrands />
      <Spot at={[8, 214, 398, 116]} on="--spot-c" note="Some of these brands have nothing to buy" />
    </Layer>
    <Layer show="--fix">
      <NewBrands />
      <Spot at={[6, 386, 402, 134]} on="--spot-b" />
    </Layer>
  </Frame>
);
