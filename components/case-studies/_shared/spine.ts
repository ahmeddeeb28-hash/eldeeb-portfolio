import type { Chapter } from './types';

/* ── The five steps ──────────────────────────────────
   Every case study tells its story in the same order: Problem, Why,
   Process, Solution, Why this. The overview comes before them and the
   proof after. Numbers follow from the order of the list. */
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

export const spine = (rows: [id: string, label: string, beat: string][]): Chapter[] =>
  rows.map(([id, label, beat], i) => ({ id, label, beat, num: String(i + 1).padStart(2, '0'), roman: ROMAN[i] }));

export const chapterOf = (chapters: Chapter[], id: string) => chapters.find((c) => c.id === id) as Chapter;
