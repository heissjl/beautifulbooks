/**
 * Bring covers to a similar brightness (Julian, 2026-12-05, at the Virago Modern Classics pin: „baue den mechanismus
 * als schalter hier und als tool für andere stellen in der website falls benötigt"). Pure: from a picture's mean
 * luminance (0–255) it gives the factor to multiply its brightness by, so that a set of covers sits nearer one level.
 * The pull is partial and bounded — a dark painting stays darker than a pale one, nothing is washed out — because the
 * picture is still a reproduction of a real cover. Used by the pin pictures behind `?even=1` (`app/pin.tsx`); any
 * other picture route can call it the same way (sharp's `stats()` for the mean, `modulate({ brightness })` to apply).
 */

/** The level covers are pulled towards: a middle grey a little above half. */
export const EVEN_TARGET = 128;
/** How far towards the target: 0 leaves the picture alone, 1 would force every cover onto the target. */
export const EVEN_STRENGTH = 0.6;
/** Never darker than this nor brighter than that, so no cover is crushed or bleached. */
export const EVEN_MIN = 0.8;
export const EVEN_MAX = 1.45;

export function evenLightFactor(mean: number, target: number = EVEN_TARGET, strength: number = EVEN_STRENGTH): number {
  if (!Number.isFinite(mean) || mean <= 1) return 1;
  const full = target / mean;
  const factor = 1 + (full - 1) * strength;
  return Math.min(EVEN_MAX, Math.max(EVEN_MIN, factor));
}

/** The mean luminance of an image's channel means (Rec. 601 weights), for `evenLightFactor`. */
export function meanLuminance(channels: ReadonlyArray<{ mean: number }>): number {
  if (channels.length >= 3) return 0.299 * channels[0].mean + 0.587 * channels[1].mean + 0.114 * channels[2].mean;
  return channels[0]?.mean ?? 0;
}
