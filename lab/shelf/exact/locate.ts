/**
 * Finding a cover in a photo from one point, without a box (ROADMAP 5.11a).
 *
 * The site's reader puts a point on every book (`PhotoRead.at`), never a box
 * a crop could trust (boxes measured wrong in y and height, 2026-09-30). So
 * instead of cutting one crop, every rectangle of cover shape around the point
 * is tried, at several sizes, against every candidate scan, and the pair that
 * fits best wins. An integral image makes each try cost the same 54 cells
 * whatever its size: a few thousand rectangles against thirty scans take
 * milliseconds.
 */
import type { RgbaImage } from '../../../lib/imagehash';
import { toLab } from './compare';

export const GW = 6, GH = 9;

/** Summed-area tables of R, G, B: any rectangle's mean colour in four lookups. */
export interface Integral { width: number; height: number; r: Float64Array; g: Float64Array; b: Float64Array }

export function integral(img: RgbaImage): Integral {
  const w = img.width + 1, h = img.height + 1;
  const r = new Float64Array(w * h), g = new Float64Array(w * h), b = new Float64Array(w * h);
  for (let y = 1; y < h; y++) {
    let sr = 0, sg = 0, sb = 0;
    for (let x = 1; x < w; x++) {
      const i = ((y - 1) * img.width + (x - 1)) * 4;
      sr += img.rgba[i]; sg += img.rgba[i + 1]; sb += img.rgba[i + 2];
      const o = y * w + x;
      r[o] = r[o - w] + sr; g[o] = g[o - w] + sg; b[o] = b[o - w] + sb;
    }
  }
  return { width: img.width, height: img.height, r, g, b };
}

function rectMean(t: Integral, x0: number, y0: number, x1: number, y1: number): [number, number, number] {
  const w = t.width + 1;
  const n = Math.max(1, (x1 - x0) * (y1 - y0));
  const at = (a: Float64Array) => (a[y1 * w + x1] - a[y0 * w + x1] - a[y1 * w + x0] + a[y0 * w + x0]) / n;
  return [at(t.r), at(t.g), at(t.b)];
}

/** What a rectangle looks like: the grid in Lab with its mean taken out, the mean, and the grey grid z-normalised. */
export interface Sig { lab: Float32Array; mean: [number, number, number]; z: Float32Array }

export function sigOfRect(t: Integral, x: number, y: number, w: number, h: number, GW = 6, GH = 9): Sig {
  const lab = new Float32Array(GW * GH * 3);
  const grey = new Float32Array(GW * GH);
  for (let cy = 0; cy < GH; cy++) for (let cx = 0; cx < GW; cx++) {
    const x0 = Math.round(x + (cx * w) / GW), x1 = Math.max(x0 + 1, Math.round(x + ((cx + 1) * w) / GW));
    const y0 = Math.round(y + (cy * h) / GH), y1 = Math.max(y0 + 1, Math.round(y + ((cy + 1) * h) / GH));
    const [r, g, b] = rectMean(t, x0, y0, x1, y1);
    lab.set(toLab(r, g, b), (cy * GW + cx) * 3);
    grey[cy * GW + cx] = 0.299 * r + 0.587 * g + 0.114 * b;
  }
  const mean: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < lab.length; i += 3) { mean[0] += lab[i]; mean[1] += lab[i + 1]; mean[2] += lab[i + 2]; }
  const n = GW * GH; mean[0] /= n; mean[1] /= n; mean[2] /= n;
  for (let i = 0; i < lab.length; i += 3) { lab[i] -= mean[0]; lab[i + 1] -= mean[1]; lab[i + 2] -= mean[2]; }
  let m = 0; for (const v of grey) m += v; m /= n;
  let sd = 0; for (const v of grey) sd += (v - m) ** 2; sd = Math.sqrt(sd / n) || 1;
  for (let i = 0; i < n; i++) grey[i] = (grey[i] - m) / sd;
  return { lab, mean, z: grey };
}

export function sigOf(img: RgbaImage, gw = GW, gh = GH): Sig {
  return sigOfRect(integral(img), 0, 0, img.width, img.height, gw, gh);
}

/** The measured winner of lab/shelf/exact/measure.ts ("combo"): colour layout without the cast, plus light layout without exposure. */
export function distance(a: Sig, b: Sig): number {
  let de = 0;
  for (let i = 0; i < a.lab.length; i += 3) de += Math.hypot(a.lab[i] - b.lab[i], a.lab[i + 1] - b.lab[i + 1], a.lab[i + 2] - b.lab[i + 2]);
  de = de / (a.lab.length / 3) / 100;
  const cast = Math.hypot(a.mean[0] - b.mean[0], a.mean[1] - b.mean[1], a.mean[2] - b.mean[2]) / 100;
  let c = 0; for (let i = 0; i < a.z.length; i++) c += a.z[i] * b.z[i];
  return de + 0.25 * cast + (1 - c / a.z.length) / 2;
}

/** Cover heights from a tenth of the photo to all of it, 10 % apart. */
export const HEIGHTS = Array.from({ length: 25 }, (_, i) => 0.1 * 1.1 ** i).filter(h => h <= 1);

export interface Found { id: string; score: number; box: [number, number, number, number] }

export interface SearchOptions {
  /** Cover heights tried, as fractions of the photo's height. */
  heights?: number[];
  /** How far the cover's centre may lie from the point, as a fraction of the cover's own size. */
  reach?: number;
  /** Step between tries, as a fraction of the cover's size. */
  step?: number;
  /** Width over height of the covers tried. */
  aspects?: number[];
}

/**
 * The candidate and rectangle that fit best around a point. `point` and the
 * returned box are fractions of the photo. Every candidate is scored at its
 * own best rectangle; the list comes back sorted, best first.
 */
export function searchAround(
  t: Integral,
  point: [number, number],
  candidates: ReadonlyArray<{ id: string; sig: Sig }>,
  { heights = HEIGHTS, reach = 0.35, step = 0.08, aspects = [0.62, 0.68] }: SearchOptions = {},
): Found[] {
  const best = new Map<string, Found>();
  const px = point[0] * t.width, py = point[1] * t.height;
  for (const fh of heights) for (const aspect of aspects) {
    const h = fh * t.height, w = h * aspect;
    if (w > t.width || h > t.height || w < 12) continue;
    const dx = step * w, dy = step * h;
    for (let oy = -reach * h; oy <= reach * h + 1e-9; oy += dy) for (let ox = -reach * w; ox <= reach * w + 1e-9; ox += dx) {
      const x = px + ox - w / 2, y = py + oy - h / 2;
      if (x < 0 || y < 0 || x + w > t.width || y + h > t.height) continue;
      const s = sigOfRect(t, x, y, w, h);
      for (const c of candidates) {
        const score = distance(s, c.sig);
        const prev = best.get(c.id);
        if (!prev || score < prev.score) best.set(c.id, { id: c.id, score, box: [x / t.width, y / t.height, w / t.width, h / t.height] });
      }
    }
  }
  return [...best.values()].sort((a, b) => a.score - b.score);
}

/**
 * Where a known picture sits in a photo (to place the hand crops of a truth
 * set): coarse over the whole photo, then fine around the best few.
 */
export function placeIn(t: Integral, target: Sig, aspect: number): { box: [number, number, number, number]; score: number } {
  type Box = { x: number; y: number; h: number; score: number };
  const tryAt = (x: number, y: number, h: number): Box => {
    const w = h * aspect;
    if (x < 0 || y < 0 || x + w > t.width || y + h > t.height || w < 8) return { x, y, h, score: Infinity };
    return { x, y, h, score: distance(sigOfRect(t, x, y, w, h), target) };
  };
  const coarse: Box[] = [];
  for (let fh = 0.1; fh <= 0.6; fh *= 1.12) {
    const h = fh * t.height, w = h * aspect, s = w / 6;
    for (let y = 0; y + h <= t.height; y += s) for (let x = 0; x + w <= t.width; x += s) coarse.push(tryAt(x, y, h));
  }
  coarse.sort((a, b) => a.score - b.score);
  let best = coarse[0];
  for (const seed of coarse.slice(0, 8)) {
    let cur = seed;
    for (const frac of [0.08, 0.04, 0.02, 0.01]) {
      let moved = true;
      while (moved) {
        moved = false;
        const d = frac * cur.h;
        for (const [dx, dy, dh] of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d], [0, 0, -d], [-d / 2, -d / 2, d], [d / 2, d / 2, -d]]) {
          const next = tryAt(cur.x + dx, cur.y + dy, cur.h + dh);
          if (next.score < cur.score) { cur = next; moved = true; }
        }
      }
    }
    if (cur.score < best.score) best = cur;
  }
  const w = best.h * aspect;
  return { box: [best.x / t.width, best.y / t.height, w / t.width, best.h / t.height], score: best.score };
}

/** The finer grid of the second look: 12 × 18 cells, about what a 35 × 55 pixel scan still holds. */
export const FINE: [number, number] = [12, 18];

/**
 * The second look (ROADMAP 5.11a): the coarse grid cannot read a title, so
 * the same picture in another language ties with the right one. Among the
 * candidates within `margin` of the best, each is compared again on a fine
 * grid at its own best rectangle, and the order is redrawn by that.
 */
export function refine(
  t: Integral,
  found: Found[],
  fine: ReadonlyMap<string, Sig>,
  margin = 0.08,
): Array<Found & { fine?: number }> {
  if (!found.length) return found;
  const near = found.filter(f => f.score <= found[0].score + margin && fine.has(f.id));
  const rescored = near.map(f => {
    // A fine grid punishes a rectangle that is a few pixels off, so each candidate first settles its own.
    const target = fine.get(f.id)!;
    let [x, y, w, h] = [f.box[0] * t.width, f.box[1] * t.height, f.box[2] * t.width, f.box[3] * t.height];
    const score = (x: number, y: number, w: number, h: number) =>
      x < 0 || y < 0 || x + w > t.width || y + h > t.height ? Infinity : distance(sigOfRect(t, x, y, w, h, FINE[0], FINE[1]), target);
    let cur = score(x, y, w, h);
    for (const frac of [0.04, 0.02, 0.01]) {
      let moved = true;
      while (moved) {
        moved = false;
        const dx = frac * w, dy = frac * h;
        for (const [ax, ay, aw, ah] of [[dx, 0, 0, 0], [-dx, 0, 0, 0], [0, dy, 0, 0], [0, -dy, 0, 0], [0, 0, dx, 0], [0, 0, -dx, 0], [0, 0, 0, dy], [0, 0, 0, -dy]]) {
          const next = score(x + ax, y + ay, w + aw, h + ah);
          if (next < cur) { cur = next; x += ax; y += ay; w += aw; h += ah; moved = true; }
        }
      }
    }
    return { ...f, box: [x / t.width, y / t.height, w / t.width, h / t.height] as [number, number, number, number], fine: cur };
  }).sort((a, b) => a.fine - b.fine);
  const rest = found.filter(f => !near.includes(f));
  return [...rescored, ...rest];
}
