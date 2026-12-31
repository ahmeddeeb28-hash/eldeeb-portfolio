import type { Chapter } from '../_shared/types';

/* ── The usability report, told as one walk ──────────
   Fifteen moments in one unbroken scroll. Every line answers the one
   before it. Counts are from the Q4 2022 report; the dots round them to
   people out of 100 and the text under each gives the exact figure. */
export type Moment = { ch: 'problem' | 'why' | 'process' | 'solution' | 'why-this'; big?: string; t: string; d: string; chart?: 'steps' | 'trend' | 'measures' };

export const MOMENTS: Moment[] = [
  { ch: 'problem', big: '100', t: 'shoppers open the catalogue.', d: 'The real number was 34,860, in Q4 2022. I drew them as 100, so each dot is about 350 people.' },
  { ch: 'problem', big: '63', t: 'use a section slider.', d: '21,999 people. The new sliders were working.' },
  { ch: 'problem', big: '23', t: 'get to a banner.', d: '8,122 people. More than three in four never do.' },
  { ch: 'problem', big: '10', t: 'reach Discover.', d: '3,357 people. Discover was new, and nine in ten never saw it.' },
  { ch: 'problem', chart: 'steps', t: 'Side by side, the gap is clear.', d: 'Each step is measured against everyone who opened the catalogue. So what did the last ten find in Discover?' },
  { ch: 'why', t: 'I followed the ten.', d: 'They tapped the top of the page, the categories and the tab bar. Few went further than that.' },
  { ch: 'why', t: 'Then I opened the catalogue next to it.', d: 'The same categories, in both places. Discover offered nothing the catalogue didn’t.' },
  { ch: 'process', chart: 'trend', t: 'Was it only Discover?', d: 'I went back through the quarters. Banners fell twice, and the pop-up slipped too. Q2 had Ramadan and Eid campaigns, Q4 had none.' },
  { ch: 'process', t: 'So I followed one shopper from a banner.', d: 'They copy the code. No message appears, and nothing changes in the basket.' },
  { ch: 'process', t: 'I pinned each finding to its screen.', d: 'The numbers show where people stop. The screens show why. Together they became a list of fixes.' },
  { ch: 'solution', t: 'Give Discover something of its own.', d: 'New sections, built from what shoppers search for and the ads they open.' },
  { ch: 'solution', t: 'Apply the code for them.', d: 'It goes straight to the basket, with a clear message that it worked.' },
  { ch: 'solution', t: 'Hide brands with nothing to buy.', d: 'Or move them to the end of the filter, so the first brands people see have products.' },
  { ch: 'why-this', t: 'Every fix starts with something I saw.', d: 'Each one points back to a tap, a code or an empty brand. That’s why these three.' },
  { ch: 'why-this', chart: 'measures', t: 'And each one can be measured.', d: 'These are the Q4 starting points, so the next report can show if a fix worked. Empty brands still need a count.' },
];

export const FINDINGS: { saw: string; fix: string }[] = [
  { saw: 'Few taps beyond the categories', fix: 'Sections from what they search for' },
  { saw: 'Code copied, nothing happens', fix: 'Code applied, with a message' },
  { saw: 'Brands with nothing to buy', fix: 'Brands with products come first' },
];

/* every step, out of the 34,860 who opened the catalogue */
export const STEPS = [
  { k: 'Catalogue', v: '100%', n: '34,860' },
  { k: 'Sliders', v: '63.1%', n: '21,999' },
  { k: 'Banners', v: '23.3%', n: '8,122' },
  { k: 'Discover', v: '9.63%', n: '3,357' },
];

/* quarter by quarter, out of that quarter's shoppers (q: 0 is Q2) */
export const TREND = {
  banner: [{ q: 0, v: 16.7 }, { q: 1, v: 15.5 }, { q: 2, v: 13.8 }],
  popup: [{ q: 1, v: 40.8 }, { q: 2, v: 39.2 }],
};
export const LINES = ['Opened a campaign banner', 'Acted on the pop-up'];
export const POINTS = [
  { t: LINES[0], q: 0, v: 16.7, n: '7,157 of 42,773', gold: true },
  { t: LINES[0], q: 1, v: 15.5, n: '5,772 of 37,180', gold: true },
  { t: LINES[0], q: 2, v: 13.8, n: '4,789 of 34,630', gold: true },
  { t: LINES[1], q: 1, v: 40.8, n: '15,169 of 37,180', gold: false },
  { t: LINES[1], q: 2, v: 39.2, n: '13,565 of 34,630', gold: false },
];

/* what each fix would be judged by, with its Q4 starting point */
export const MEASURES: { k: string; d: string; v?: string; n: number }[] = [
  { k: 'Reach Discover', d: 'For the new sections', v: '9.63%', n: 10 },
  { k: 'Open a campaign banner', d: 'For the code that applies itself', v: '13.8%', n: 14 },
  { k: 'Taps on empty brands', d: 'For the brand filter', n: 0 },
];

/* chapter → its moments, in order */
export const PARTS = (chapters: Chapter[]) =>
  chapters
    .map((c) => ({ id: c.id, label: c.label, from: MOMENTS.findIndex((m) => m.ch === c.id), n: MOMENTS.filter((m) => m.ch === c.id).length }))
    .filter((p) => p.n > 0);
