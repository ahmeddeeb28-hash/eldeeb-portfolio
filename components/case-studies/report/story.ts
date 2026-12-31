import type { Chapter } from '../_shared/types';

/* ── The usability report, told as one walk ──────────
   Thirteen moments in one unbroken scroll. Every line answers the one
   before it. Counts are from the Q4 2022 report; the dots round them to
   people out of 100 and the text under each gives the exact figure. */
export type Moment = { ch: 'problem' | 'why' | 'process' | 'solution' | 'why-this'; big?: string; t: string; d: string };

export const MOMENTS: Moment[] = [
  { ch: 'problem', big: '100', t: 'shoppers open the catalogue.', d: 'The real number was 34,860, in Q4 2022. I drew them as 100, so each dot is about 350 people.' },
  { ch: 'problem', big: '63', t: 'use a section slider.', d: '21,999 people. The new sliders were working.' },
  { ch: 'problem', big: '23', t: 'get to a banner.', d: '8,122 people. More than three in four never do.' },
  { ch: 'problem', big: '10', t: 'reach Discover.', d: '3,357 people, 9.63%. So what did these ten find there?' },
  { ch: 'why', t: 'I followed the ten.', d: 'They tapped the top of the page, the categories and the tab bar. Few went further than that.' },
  { ch: 'why', t: 'Then I opened the catalogue next to it.', d: 'The same categories, in both places. Discover offered nothing the catalogue didn’t.' },
  { ch: 'process', t: 'Was it only Discover?', d: 'I went back through the quarters. Fewer shoppers were opening banners too. Q2 had Ramadan and Eid campaigns, Q4 had none.' },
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

export const QUARTERS = [
  { q: 'Q2', v: '16.7%', n: 17 },
  { q: 'Q3', v: '15.5%', n: 16 },
  { q: 'Q4', v: '13.8%', n: 14 },
];

/* chapter → its moments, in order */
export const PARTS = (chapters: Chapter[]) =>
  chapters
    .map((c) => ({ id: c.id, label: c.label, from: MOMENTS.findIndex((m) => m.ch === c.id), n: MOMENTS.filter((m) => m.ch === c.id).length }))
    .filter((p) => p.n > 0);
