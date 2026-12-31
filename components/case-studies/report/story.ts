import type { Chapter } from '../_shared/types';

/* ── The usability report, told as one walk ──────────
   Fourteen moments in one unbroken scroll. Every line answers the one
   before it. Counts are from the Q4 2022 report. A phrase between
   asterisks is the one the light lands on. */
export type Moment = { ch: 'problem' | 'why' | 'process' | 'solution' | 'why-this'; big?: string; t: string; d: string; chart?: 'funnel' | 'heat' | 'banners' };

export const MOMENTS: Moment[] = [
  { ch: 'problem', big: '34,860', t: 'shoppers opened the catalogue.', d: 'That was Q4 2022. This is the funnel from my report, and it starts with them.', chart: 'funnel' },
  { ch: 'problem', big: '21,999', t: 'used a section slider.', d: '63.1% of them. The new sliders were working.' },
  { ch: 'problem', big: '8,122', t: 'got to a banner.', d: '23.3%. More than three in four never did.' },
  { ch: 'problem', big: '3,357', t: 'reached Discover.', d: '9.63%. Discover was new, and nine in ten never saw it.' },
  { ch: 'why', chart: 'heat', t: 'Then I looked at *where they tap.*', d: 'These are the heatmaps from the same report. The catalogue is busy from top to bottom. Discover isn’t.' },
  { ch: 'why', t: 'Most of Discover *stayed quiet.*', d: 'They tapped the top of the page, some of the categories and the tab bar. Few went further than that.' },
  { ch: 'why', t: 'Then I opened *the catalogue next to it.*', d: 'Category tiles here, category tiles there. Discover offered nothing the catalogue didn’t.' },
  { ch: 'process', chart: 'banners', t: 'Was it *only Discover?*', d: 'I went back through the quarters. Fewer shoppers were opening banners too. Q2 had Ramadan and Eid campaigns, Q4 had none.' },
  { ch: 'process', t: 'So I followed one shopper *from a banner.*', d: 'It gives them a code. They copy it. No message appears, and nothing changes in the basket.' },
  { ch: 'process', t: 'I put each finding *on its screen.*', d: 'The numbers show where people stop. The screens show why. Together they became a list of fixes.' },
  { ch: 'solution', t: 'Give Discover *something of its own.*', d: 'Sections built around each shopper: what they order often, and “because you bought it before”.' },
  { ch: 'solution', t: 'Apply the code *for them.*', d: 'One tap on the offer and it says it’s on. Nothing to copy, nothing to guess.' },
  { ch: 'solution', t: 'Hide brands *with nothing to buy.*', d: 'Each brand in the filter shows how many products it has, so nobody lands on an empty one.' },
  { ch: 'why-this', t: 'Every fix starts with *something I saw.*', d: 'Each one points back to a quiet page, a code or an empty brand. That’s why these three.' },
];

export const plain = (t: string) => t.replace(/\*/g, '');

export const FINDINGS: { saw: string; fix: string }[] = [
  { saw: 'Few taps beyond the categories', fix: 'Sections for each shopper' },
  { saw: 'Code copied, nothing happens', fix: 'One tap, and it says it’s on' },
  { saw: 'Brands with nothing to buy', fix: 'Product counts on every brand' },
];

/* the report's funnel, out of the 34,860 who opened the catalogue */
export const FUNNEL: { k: string; v: string; short: string; lost?: string }[] = [
  { k: 'Catalogue viewed', v: '100%', short: '34.8K' },
  { k: 'Section sliders', v: '63.1%', short: '22K', lost: '36.9% dropped (12,861)' },
  { k: 'Banners', v: '23.3%', short: '8K', lost: '76.7% dropped (26,725)' },
  { k: 'Discover page', v: '9.63%', short: '3.3K', lost: '90.4% dropped (31,503)' },
];

/* shoppers who opened a campaign banner, out of that quarter's shoppers */
export const BANNERS: { q: string; v: number; n: string; tag?: string }[] = [
  { q: 'Q2', v: 16.7, n: '7,157 of 42,773', tag: 'Best quarter' },
  { q: 'Q3', v: 15.5, n: '5,772 of 37,180' },
  { q: 'Q4', v: 13.8, n: '4,789 of 34,630', tag: '−1.7 points' },
];

const IMG = '/images/case-studies/sary-report/heatmap-';
export const HEATMAPS = [
  { k: 'Home', img: `${IMG}home.webp`, d: 'taps gather on the search bar, the basket and the tab bar.' },
  { k: 'Discover', img: `${IMG}discover.webp`, d: 'taps gather at the top and on the tab bar, with few in between.' },
  { k: 'Catalogue', img: `${IMG}catalogue.webp`, d: 'taps run down most of the page.' },
  { k: 'Product list', img: `${IMG}products.webp`, d: 'most taps are at the top, with lighter touches on the products.' },
];

/* chapter → its moments, in order */
export const PARTS = (chapters: Chapter[]) =>
  chapters
    .map((c) => ({ id: c.id, label: c.label, from: MOMENTS.findIndex((m) => m.ch === c.id), n: MOMENTS.filter((m) => m.ch === c.id).length }))
    .filter((p) => p.n > 0);
