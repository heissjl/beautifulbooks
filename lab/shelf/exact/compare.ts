/**
 * Ways to compare a photographed cover with a cover scan, all without a model
 * and without the network. Pure; measured by `measure.ts`.
 *
 * A cover scan from Open Library's `-S` size is about 35 × 55 pixels, so no
 * method can see more than a coarse layout and its colours — which is also
 * what survives a phone photo (glare, blur, perspective, JPEG).
 */
import { dhash, toGray, type RgbaImage } from '../../../lib/imagehash';
import { hamming } from '../../../lib/imagesig';

/** Area-averaged RGB thumbnail, `w × h` cells, as floats 0..255. */
export function thumb(img: RgbaImage, w: number, h: number): Float32Array {
  const out = new Float32Array(w * h * 3);
  for (let cy = 0; cy < h; cy++) {
    const y0 = Math.floor((cy * img.height) / h);
    const y1 = Math.max(y0 + 1, Math.floor(((cy + 1) * img.height) / h));
    for (let cx = 0; cx < w; cx++) {
      const x0 = Math.floor((cx * img.width) / w);
      const x1 = Math.max(x0 + 1, Math.floor(((cx + 1) * img.width) / w));
      let r = 0, g = 0, b = 0, n = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const i = (y * img.width + x) * 4;
        r += img.rgba[i]; g += img.rgba[i + 1]; b += img.rgba[i + 2]; n++;
      }
      const o = (cy * w + cx) * 3;
      out[o] = r / n; out[o + 1] = g / n; out[o + 2] = b / n;
    }
  }
  return out;
}

/** sRGB 0..255 to CIELAB (D65). */
export function toLab(r: number, g: number, b: number): [number, number, number] {
  const lin = (c: number) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const R = lin(r), G = lin(g), B = lin(b);
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const x = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047);
  const y = f(0.2126 * R + 0.7152 * G + 0.0722 * B);
  const z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

/** A part of an image by fractions of its size; parts outside the image repeat its edge. */
export function cropFraction(img: RgbaImage, fx: number, fy: number, fw: number, fh: number): RgbaImage | null {
  const width = Math.round(fw * img.width);
  const height = Math.round(fh * img.height);
  if (width < 4 || height < 4) return null;
  const x0 = Math.round(fx * img.width);
  const y0 = Math.round(fy * img.height);
  const rgba = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const sy = Math.min(img.height - 1, Math.max(0, y0 + y));
    for (let x = 0; x < width; x++) {
      const sx = Math.min(img.width - 1, Math.max(0, x0 + x));
      rgba.set(img.rgba.subarray((sy * img.width + sx) * 4, (sy * img.width + sx) * 4 + 4), (y * width + x) * 4);
    }
  }
  return { width, height, rgba };
}

export interface Method<S = unknown> {
  name: string;
  sign: (img: RgbaImage) => S;
  /** 0 = the same picture; larger = less alike. */
  distance: (a: S, b: S) => number;
}

const W = 6, H = 9;

/** The site's fold hash: 64-bit dHash on grey, as a fraction of 64 bits. */
const dhashMethod: Method<string> = {
  name: 'dhash',
  sign: img => dhash(toGray(img)),
  distance: (a, b) => hamming(a, b) / 64,
};

/** Layout in colour: a 6 × 9 grid in Lab, mean ΔE per cell over 100. */
function labGrid(img: RgbaImage): Float32Array {
  const t = thumb(img, W, H);
  const out = new Float32Array(t.length);
  for (let i = 0; i < t.length; i += 3) out.set(toLab(t[i], t[i + 1], t[i + 2]), i);
  return out;
}
function deltaE(a: Float32Array, b: Float32Array): number {
  let s = 0;
  for (let i = 0; i < a.length; i += 3) s += Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1], a[i + 2] - b[i + 2]);
  return s / (a.length / 3) / 100;
}
const labMethod: Method<Float32Array> = { name: 'lab-grid', sign: labGrid, distance: deltaE };

/**
 * Layout in light, blind to exposure: the grey 6 × 9 grid, z-normalised,
 * so a photo that is darker or flatter than the scan still correlates.
 */
function zGrid(img: RgbaImage): Float32Array {
  const t = thumb(img, W, H);
  const g = new Float32Array(W * H);
  for (let i = 0; i < g.length; i++) g[i] = 0.299 * t[i * 3] + 0.587 * t[i * 3 + 1] + 0.114 * t[i * 3 + 2];
  let mean = 0; for (const v of g) mean += v; mean /= g.length;
  let sd = 0; for (const v of g) sd += (v - mean) ** 2; sd = Math.sqrt(sd / g.length) || 1;
  for (let i = 0; i < g.length; i++) g[i] = (g[i] - mean) / sd;
  return g;
}
const corr = (a: Float32Array, b: Float32Array) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s / a.length; };
const nccMethod: Method<Float32Array> = { name: 'ncc-grid', sign: zGrid, distance: (a, b) => (1 - corr(a, b)) / 2 };

/**
 * Colour with the photo's cast taken out: each Lab channel of the grid has its
 * mean removed before comparing, so a warm photo of a cool cover still fits;
 * the means are compared too, at a quarter weight.
 */
function centred(img: RgbaImage): { d: Float32Array; m: [number, number, number] } {
  const g = labGrid(img);
  const m: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < g.length; i += 3) { m[0] += g[i]; m[1] += g[i + 1]; m[2] += g[i + 2]; }
  const n = g.length / 3; m[0] /= n; m[1] /= n; m[2] /= n;
  const d = new Float32Array(g.length);
  for (let i = 0; i < g.length; i += 3) { d[i] = g[i] - m[0]; d[i + 1] = g[i + 1] - m[1]; d[i + 2] = g[i + 2] - m[2]; }
  return { d, m };
}
const centredMethod: Method<ReturnType<typeof centred>> = {
  name: 'lab-centred',
  sign: centred,
  distance: (a, b) => deltaE(a.d, b.d) + 0.25 * Math.hypot(a.m[0] - b.m[0], a.m[1] - b.m[1], a.m[2] - b.m[2]) / 100,
};

/** Both views: colour layout plus exposure-blind light layout. */
const comboMethod: Method<{ c: ReturnType<typeof centred>; z: Float32Array }> = {
  name: 'combo',
  sign: img => ({ c: centred(img), z: zGrid(img) }),
  distance: (a, b) => centredMethod.distance(a.c, b.c) + nccMethod.distance(a.z, b.z),
};

export const methods: Method[] = [dhashMethod, labMethod, nccMethod, centredMethod, comboMethod] as Method[];

/** The candidate nearest to a crop, with its distance, by one method. */
export function nearest<S>(m: Method<S>, crop: RgbaImage, pool: ReadonlyArray<{ id: string; img: RgbaImage }>): { id: string; score: number } | null {
  const q = m.sign(crop);
  let best: { id: string; score: number } | null = null;
  for (const p of pool) {
    const score = m.distance(q, m.sign(p.img));
    if (!best || score < best.score) best = { id: p.id, score };
  }
  return best;
}
