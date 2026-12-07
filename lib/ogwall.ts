/**
 * How a wall card lays out the covers that arrived (ROADMAP 2.18v; Julian,
 * 2026-12-07: „überarbeite nochmal die vorschaukarten für user collections.
 * da ist noch viel schwarz auf der karte").
 *
 * Before, a wall was two rows of seven when fourteen covers loaded and one
 * row of seven otherwise: a reader's collection of ten showed seven covers
 * in a strip across the top third of the card and black below them. Most
 * readers' collections hold fewer than fourteen.
 *
 * Now the covers fill the same box (1088 × 432 above the title) in columns:
 * a small column holds two covers stacked, a big column one cover twice as
 * tall. Every way of splitting `n` covers into big and small columns is
 * scaled to fit the box; of those that cover within 5 % of the most, the
 * widest wins. No
 * cover is cropped, repeated or left out; no row is half full. Fourteen
 * covers still make two rows of seven. One or two covers stand at the full
 * height of the card with the title beside them (`side`).
 *
 * Pure, so a test can check every count without drawing.
 */

export const WALL_BOX = { width: 1088, height: 432 } as const;
export const WALL_GAP = 12;
/** The most covers a wall card draws. */
export const WALL_MAX = 14;
/** A small tile at full scale: two stacked plus the gap make the box's height. */
const SMALL = { width: 140, height: 210 } as const;
/** The side layout: covers as tall as the card's inner height (630 − 2 × 40). */
const SIDE_HEIGHT = 550;

export type Tile = { width: number; height: number };
export type WallColumn = { kind: 'big' | 'small'; covers: number[] };
export type WallLayout =
  | { kind: 'columns'; columns: WallColumn[]; small: Tile; big: Tile; width: number; height: number }
  | { kind: 'side'; tile: Tile; count: number; width: number; height: number };

/** Tile sizes for scale `s`, whole pixels, a big tile exactly two small ones and a gap tall. */
function tilesAt(s: number): { small: Tile; big: Tile } {
  const sw = Math.floor(SMALL.width * s);
  const sh = Math.round(sw * 1.5);
  const bh = 2 * sh + WALL_GAP;
  return { small: { width: sw, height: sh }, big: { width: Math.round(bh / 1.5), height: bh } };
}

/** Where the `k` big columns stand among `k + m`: spread out, ends first; one big column in the middle. */
function bigPositions(k: number, total: number): Set<number> {
  if (k === 0) return new Set();
  if (k === 1) return new Set([Math.floor((total - 1) / 2)]);
  return new Set(Array.from({ length: k }, (_, i) => Math.round((i * (total - 1)) / (k - 1))));
}

function columnsLayout(k: number, m: number): WallLayout & { kind: 'columns' } {
  const cols = k + m;
  const gaps = WALL_GAP * (cols - 1);
  // A big tile is (2 · 210s + 12) / 1.5 = 280s + 8 wide, a small one 140s.
  let s = Math.min(1, (WALL_BOX.width - gaps - k * (WALL_GAP / 1.5)) / (k * 2 * SMALL.width + m * SMALL.width));
  let t = tilesAt(s);
  const widthOf = (x: { small: Tile; big: Tile }) => k * x.big.width + m * x.small.width + gaps;
  // Rounding can overshoot the box by a pixel or two.
  while (widthOf(t) > WALL_BOX.width) t = tilesAt((s -= 0.002));
  const big = bigPositions(k, cols);
  const columns: WallColumn[] = [];
  let next = 0;
  for (let c = 0; c < cols; c++) {
    if (big.has(c)) columns.push({ kind: 'big', covers: [next++] });
    else columns.push({ kind: 'small', covers: [next++, next++] });
  }
  return { kind: 'columns', columns, ...t, width: widthOf(t), height: k > 0 ? t.big.height : 2 * t.small.height + WALL_GAP };
}

function area(l: WallLayout): number {
  if (l.kind === 'side') return l.count * l.tile.width * l.tile.height;
  return l.columns.reduce((a, c) => a + (c.kind === 'big' ? l.big.width * l.big.height : 2 * l.small.width * l.small.height), 0);
}

/** The layout for `n` covers (at most `WALL_MAX` are drawn). */
export function wallLayout(n: number): WallLayout | null {
  n = Math.min(n, WALL_MAX);
  if (n <= 0) return null;
  if (n <= 2) {
    const tile = { width: Math.round(SIDE_HEIGHT / 1.5), height: SIDE_HEIGHT };
    return { kind: 'side', tile, count: n, width: n * tile.width + (n - 1) * WALL_GAP, height: SIDE_HEIGHT };
  }
  const options: (WallLayout & { kind: 'columns' })[] = [];
  for (let k = n % 2; k <= n; k += 2) options.push(columnsLayout(k, (n - k) / 2));
  // The most cover on the card; among those within 5 % of it, the widest, because
  // black at the sides reads as a gap where black above the title does not.
  const most = Math.max(...options.map(area));
  return options.filter(l => area(l) >= 0.95 * most).sort((a, b) => b.width - a.width || area(b) - area(a))[0];
}
