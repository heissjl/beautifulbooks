/**
 * From a point, not a crop: does the search around a point find the exact
 * cover as well as the hand crop did, and does it keep rejecting the books
 * the site has only in other editions? (ROADMAP 5.11a)
 *
 *   npx tsx lab/shelf/exact/points.ts [folder]
 *
 * Step 1 places every hand crop in the photo once (a full search, cached in
 * `<folder>/placed.json`): that is the true box. Step 2 puts a point near the
 * box's centre, off by up to a quarter of the cover each way as a model's
 * point may be, and lets `searchAround` find cover and rectangle.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { decode, type RgbaImage } from '../../../lib/imagehash';
import { FINE, integral, placeIn, refine, searchAround, sigOf } from './locate';
import { TRUTH, TWINS } from './truth';

const folder = process.argv[2] ?? 'docs/antwortzettel/2026-11-18';
const photoFile = process.argv[3] ?? 'gordie.jpg';
const load = (p: string): RgbaImage | null => (existsSync(p) ? decode(new Uint8Array(readFileSync(p))) : null);

/** Box-average down to `maxH` rows: the search needs layout, not detail. */
function shrinkTo(img: RgbaImage, maxH: number): RgbaImage {
  const f = img.height / maxH;
  if (f <= 1) return img;
  const width = Math.round(img.width / f), height = maxH;
  const rgba = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const x0 = Math.floor(x * f), x1 = Math.floor((x + 1) * f), y0 = Math.floor(y * f), y1 = Math.floor((y + 1) * f);
    let r = 0, g = 0, b = 0, n = 0;
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { const i = (yy * img.width + xx) * 4; r += img.rgba[i]; g += img.rgba[i + 1]; b += img.rgba[i + 2]; n++; }
    const o = (y * width + x) * 4; rgba[o] = r / n; rgba[o + 1] = g / n; rgba[o + 2] = b / n; rgba[o + 3] = 255;
  }
  return { width, height, rgba };
}

const photo = shrinkTo(load(join(folder, photoFile))!, 640);
const t = integral(photo);
const cands: Record<string, string[]> = JSON.parse(readFileSync(join(folder, 'cands.json'), 'utf8'));

const placedFile = join(folder, 'placed.json');
const placed: Record<string, { box: [number, number, number, number]; score: number }> = existsSync(placedFile) ? JSON.parse(readFileSync(placedFile, 'utf8')) : {};
for (const book of Object.keys(cands)) {
  if (placed[book]) continue;
  const crop = load(join(folder, 'crops', `${book}.jpg`));
  if (!crop) continue;
  const t0 = Date.now();
  placed[book] = placeIn(t, sigOf(crop), crop.width / crop.height);
  console.log(`placed ${book} in ${Date.now() - t0} ms: ${placed[book].box.map(v => v.toFixed(3)).join(' ')} (${placed[book].score.toFixed(3)})`);
  writeFileSync(placedFile, JSON.stringify(placed, null, 1));
}

const sigCache = new Map<string, ReturnType<typeof sigOf>>();
const fineSigs = new Map<string, ReturnType<typeof sigOf>>();
const sigFor = (id: string) => {
  if (!sigCache.has(id)) {
    const img = load(join(folder, 'cands', `${id}.jpg`));
    if (img) { sigCache.set(id, sigOf(img)); fineSigs.set(id, sigOf(img, FINE[0], FINE[1])); }
  }
  return sigCache.get(id);
};
const second = !process.argv.includes('--one-look');

const OFFSETS: Array<[number, number]> = [[0, 0], [0.25, 0], [-0.25, 0.2], [0.15, -0.25], [-0.2, -0.2]];
const hitOf = (book: string, id: string) => id === TRUTH[book] || (TWINS[book] ?? []).includes(id);

let ms = 0, tries = 0;
const pos: number[] = [], neg: number[] = [];
let top1 = 0, nPos = 0;
const misses: string[] = [];
for (const [book, ids] of Object.entries(cands)) {
  const p = placed[book];
  if (!p) continue;
  const pool = ids.map(id => ({ id, sig: sigFor(id)! })).filter(c => c.sig);
  for (const [ox, oy] of OFFSETS) {
    const point: [number, number] = [p.box[0] + p.box[2] * (0.5 + ox), p.box[1] + p.box[3] * (0.5 + oy)];
    const t0 = Date.now();
    const coarse = searchAround(t, point, pool);
    const found = second ? refine(t, coarse, fineSigs) : coarse;
    ms += Date.now() - t0; tries++;
    const best = found[0] as (typeof found)[number] & { fine?: number };
    if (!best) continue;
    const score = second ? best.fine ?? best.score : best.score;
    if (TRUTH[book]) {
      nPos++;
      if (hitOf(book, best.id)) { top1++; pos.push(score); } else misses.push(`${book} @${ox},${oy}: ${best.id} ${score.toFixed(3)}`);
    } else neg.push(score);
  }
}
const negMin = Math.min(...neg);
console.log(`\nphoto ${photo.width}×${photo.height}, ${tries} searches, ${(ms / tries).toFixed(0)} ms each`);
console.log(`exact found first: ${top1}/${nPos}; of these below every negative: ${pos.filter(s => s < negMin).length} (closest negative ${negMin.toFixed(3)})`);
console.log(`pos ${pos.map(s => s.toFixed(3)).sort().join(' ')}`);
console.log(`neg ${neg.map(s => s.toFixed(3)).sort().join(' ')}`);
for (const m of misses) console.log(`  miss ${m}`);
