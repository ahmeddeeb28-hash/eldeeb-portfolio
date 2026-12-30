/* ── Pixel dissolve ──────────────────────────────────
   One grid of blocks, each with a fixed random threshold. As a dissolve
   runs from 0 to 1, a block switches from the old view to the new one when
   the progress passes its threshold. Rows share part of the value, so it
   breaks up in short horizontal runs, like a signal dropping out. The hero
   text, the portrait and the page change all use it. */

export function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

export function threshold(c: number, r: number) {
  return 0.02 + 0.96 * (0.72 * hash(c, r) + 0.28 * hash(Math.floor(c / 5), r * 3.7));
}

/** A clip-path for a w × h box: the blocks still to go, or those already in. */
export function pixelClip(w: number, h: number, k: number, incoming: boolean, cw = 22, ch = 13): string {
  if (incoming ? k >= 1 : k <= 0) return 'none';
  if (incoming ? k <= 0 : k >= 1) return 'inset(50%)';
  const cols = Math.ceil(w / cw);
  const rows = Math.ceil(h / ch);
  let d = '';
  for (let r = 0; r < rows; r++) {
    let run = -1;
    for (let c = 0; c <= cols; c++) {
      const on = c < cols && threshold(c, r) <= k === incoming;
      if (on && run < 0) run = c;
      if (!on && run >= 0) {
        // overlap by half a pixel so neighbouring rows leave no hairline
        d += `M${run * cw} ${r * ch}h${(c - run) * cw}v${ch + 0.5}h${-(c - run) * cw}z`;
        run = -1;
      }
    }
  }
  return d ? `path("${d}")` : 'inset(50%)';
}

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** Progress of v through the range a → b, held between 0 and 1. */
export const span = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
