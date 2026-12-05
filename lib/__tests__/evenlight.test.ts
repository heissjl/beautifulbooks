import { describe, expect, it } from 'vitest';
import { EVEN_MAX, EVEN_MIN, EVEN_TARGET, evenLightFactor, meanLuminance } from '../evenlight';

describe('even light (2026-12-05)', () => {
  it('leaves a cover at the target alone and pulls others part of the way', () => {
    expect(evenLightFactor(EVEN_TARGET)).toBe(1);
    expect(evenLightFactor(100)).toBeGreaterThan(1);
    expect(evenLightFactor(100)).toBeLessThan(EVEN_TARGET / 100);
    expect(evenLightFactor(160)).toBeLessThan(1);
  });
  it('is bounded both ways and safe on nonsense', () => {
    expect(evenLightFactor(10)).toBe(EVEN_MAX);
    expect(evenLightFactor(255)).toBeGreaterThanOrEqual(EVEN_MIN);
    expect(evenLightFactor(0)).toBe(1);
    expect(evenLightFactor(Number.NaN)).toBe(1);
  });
  it('weighs the channels as luminance', () => {
    expect(meanLuminance([{ mean: 100 }, { mean: 100 }, { mean: 100 }])).toBeCloseTo(100);
    expect(meanLuminance([{ mean: 255 }, { mean: 0 }, { mean: 0 }])).toBeCloseTo(76.245);
    expect(meanLuminance([{ mean: 50 }])).toBe(50);
  });
});
