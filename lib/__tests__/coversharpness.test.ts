import { describe, expect, it } from 'vitest';
import { isSoft, laplacianVariance, sharpFirst, sharpnessRatio, SOFT_RATIO } from '../coversharpness';

const W = 20;
const H = 30;
/** A checkerboard of 1-pixel squares: all detail sits at full scale. */
const fine = Array.from({ length: W * H }, (_, i) => ((i % W) + Math.floor(i / W)) % 2 ? 255 : 0);
/** Its half-scale raster: the squares average out to grey. */
const fineHalf = Array.from({ length: (W / 2) * (H / 2) }, () => 128);
/** A smooth ramp: little detail at either scale. */
const ramp = (w: number, h: number) => Array.from({ length: w * h }, (_, i) => Math.floor(((i % w) / w) * 255));

describe('soft scans (2026-12-04)', () => {
  it('measures no detail in a flat raster', () => {
    expect(laplacianVariance(new Array(W * H).fill(90), W, H)).toBe(0);
  });
  it('does not call a raster with detail only at full scale soft, nor one with no detail at half scale', () => {
    expect(sharpnessRatio(fine, fineHalf, W, H)).toBe(Infinity);
    expect(isSoft(sharpnessRatio(fine, fineHalf, W, H))).toBe(false);
  });
  it('calls a raster soft when half scale holds far more detail than full scale', () => {
    const coarse = Array.from({ length: (W / 2) * (H / 2) }, (_, i) => ((i % (W / 2)) + Math.floor(i / (W / 2))) % 2 ? 255 : 0);
    const r = sharpnessRatio(ramp(W, H), coarse, W, H);
    expect(r).toBeLessThan(SOFT_RATIO);
    expect(isSoft(r)).toBe(true);
  });
  it('puts sharp candidates first and keeps soft ones as a fallback, in order', () => {
    expect(sharpFirst(['a', 'B', 'c', 'D'], s => s === s.toUpperCase())).toEqual(['a', 'c', 'B', 'D']);
  });
});
