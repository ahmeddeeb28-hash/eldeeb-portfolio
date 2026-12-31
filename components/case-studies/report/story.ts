import type { Chapter } from '../_shared/types';

/* ── The usability report, told as one walk ──────────
   Fifteen moments in one unbroken scroll. Every line answers the one
   before it. Counts are from the Q4 2022 report; the dots round them to
   people out of 100 and the text under each gives the exact figure. */
export type Moment = { ch: 'problem' | 'why' | 'process' | 'solution' | 'why-this'; big?: string; t: string; d: string; chart?: 'funnel' | 'heat' | 'banners' };

export const MOMENTS: Moment[] = [
  { ch: 'problem', big: '100', t: 'shoppers open the catalogue.', d: 'The real number was 34,860, in Q4 2022. I drew them as 100, so each dot is about 350 people.' },
  { ch: 'problem', big: '63', t: 'use a section slider.', d: '21,999 people. The new sliders were working.' },
  { ch: 'problem', big: '23', t: 'get to a banner.', d: '8,122 people. More than three in four never do.' },
  { ch: 'problem', big: '10', t: 'reach Discover.', d: '3,357 people. Discover was new, and nine in ten never saw it.' },
  { ch: 'problem', chart: 'funnel', t: 'Nine in ten drop off before Discover.', d: 'This is the funnel from my report. Each step is measured against everyone who opened the catalogue.' },
  { ch: 'why', chart: 'heat', t: 'Then I looked at where they tap.', d: 'These are the heatmaps from the same report. The catalogue is busy from top to bottom. Discover isn’t.' },
  { ch: 'why', t: 'I followed the ten.', d: 'In Discover, they tapped the top of the page, the categories and the tab bar. Few went further than that.' },
  { ch: 'why', t: 'Then I opened the catalogue next to it.', d: 'The same categories, in both places. Discover offered nothing the catalogue didn’t.' },
  { ch: 'process', chart: 'banners', t: 'Was it only Discover?', d: 'I went back through the quarters. Fewer shoppers were opening banners too. Q2 had Ramadan and Eid campaigns, Q4 had none.' },
  { ch: 'process', t: 'So I followed one shopper from a banner.', d: 'They copy the code. No message appears, and nothing changes in the basket.' },
  { ch: 'process', t: 'I pinned each finding to its screen.', d: 'The numbers show where people stop. The screens show why. Together they became a list of fixes.' },
  { ch: 'solution', t: 'Give Discover something of its own.', d: 'New sections, built from what shoppers search for and the ads they open.' },
  { ch: 'solution', t: 'Apply the code for them.', d: 'It goes straight to the basket, with a clear message that it worked.' },
  { ch: 'solution', t: 'Hide brands with nothing to buy.', d: 'Or move them to the end of the filter, so the first brands people see have products.' },
  { ch: 'why-this', t: 'Every fix starts with something I saw.', d: 'Each one points back to a tap, a code or an empty brand. That’s why these three.' },
];

export const FINDINGS: { saw: string; fix: string }[] = [
  { saw: 'Few taps beyond the categories', fix: 'Sections from what they search for' },
  { saw: 'Code copied, nothing happens', fix: 'Code applied, with a message' },
  { saw: 'Brands with nothing to buy', fix: 'Brands with products come first' },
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
