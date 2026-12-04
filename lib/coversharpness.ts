/**
 * Is a cover scan soft? (Julian, 2026-12-04, in the Cockpit: „cover 7 ist sehr unscharf … allgemein checken wie das
 * verhindert werden kann".) A blurred scan has little detail at full scale compared with half scale: the variance of
 * the Laplacian at 200 × 300 divided by the same at 100 × 150. Measured that day on Open Library's L images: the six
 * Penguin black-band scans Julian called blurry gave 0.22–0.27, sharp scans 0.57–1.04, and flat designs that are not
 * blurred (a plain green Penguin, an empty yellow cover) 1.28 and 5.0 — so a flat cover is not taken for a soft one,
 * which a plain Laplacian threshold would do. Pure; the picture code hands in the two greyscale rasters.
 *
 * Not `lib/sharpness.ts`: that one judges a reader's shelf photo tile by tile (5.11a, 2026-10-04) and was calibrated
 * on photos; this one judges a catalogue scan as a whole and was calibrated on cover scans.
 */

/** Below this ratio a scan counts as soft: midway between the blurry (≤ 0.27) and the sharp (≥ 0.57) scans measured. */
export const SOFT_RATIO = 0.4;

/** Variance of the 4-neighbour Laplacian over a greyscale raster, the border left out. */
export function laplacianVariance(grey: ArrayLike<number>, width: number, height: number): number {
  let sum = 0;
  let sum2 = 0;
  let n = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const l = 4 * grey[i] - grey[i - 1] - grey[i + 1] - grey[i - width] - grey[i + width];
      sum += l;
      sum2 += l * l;
      n++;
    }
  }
  return n === 0 ? 0 : sum2 / n - (sum / n) ** 2;
}

/** Detail at full scale over detail at half scale; a scan without any detail at half scale is not called soft. */
export function sharpnessRatio(full: ArrayLike<number>, half: ArrayLike<number>, width: number, height: number): number {
  const a = laplacianVariance(full, width, height);
  const b = laplacianVariance(half, Math.floor(width / 2), Math.floor(height / 2));
  return b <= 0 ? Infinity : a / b;
}

export function isSoft(ratio: number): boolean {
  return ratio < SOFT_RATIO;
}

/** Sharp candidates first, soft ones after them, each group in its own order: a soft scan is drawn only when too few sharp ones came. */
export function sharpFirst<T>(items: readonly T[], soft: (t: T) => boolean): T[] {
  return [...items.filter(t => !soft(t)), ...items.filter(t => soft(t))];
}
