/**
 * Which way of comparing a photographed cover with a work's cover scans finds
 * the exact edition — quickly, offline, without a model? (ROADMAP 5.11a,
 * "Foto → exakte Ausgaben", Julian 2026-11-22.)
 *
 * Truth: the four-star collage of 2026-11-18 (docs/antwortzettel/2026-11-18/,
 * git-ignored): 23 crops cut by hand, every work's Open Library covers as the
 * small `-S` images (729), and the 11 exact covers found by eye. The other
 * books exist on the site only in other editions — a method must reject them.
 *
 *   npx tsx lab/shelf/exact/measure.ts [folder] [--jitter]
 *
 * `--jitter` cuts each crop again, shifted and scaled, as a crop from a
 * model's rough point would be, and keeps the best of the variants.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { decode, type RgbaImage } from '../../../lib/imagehash';
import { cropFraction, methods, type Method } from './compare';

const folder = process.argv.slice(2).find(a => !a.startsWith('--')) ?? 'docs/antwortzettel/2026-11-18';
const jitter = process.argv.includes('--jitter');

import { TRUTH, TWINS } from './truth';

const cands: Record<string, string[]> = JSON.parse(readFileSync(join(folder, 'cands.json'), 'utf8'));
const load = (p: string): RgbaImage | null => (existsSync(p) ? decode(new Uint8Array(readFileSync(p))) : null);

const images = new Map<string, RgbaImage>();
for (const ids of Object.values(cands)) for (const id of ids) {
  if (images.has(id)) continue;
  const img = load(join(folder, 'cands', `${id}.jpg`));
  if (img) images.set(id, img);
}

/** Crops a method sees for one book: the hand crop, or nine variants of it. */
function variants(img: RgbaImage): RgbaImage[] {
  if (!jitter) return [img];
  const out: RgbaImage[] = [];
  for (const s of [0.88, 1, 1.12]) for (const d of [-0.06, 0, 0.06]) {
    // Scale about the centre and shift along the diagonal; >1 pads with the photo's own edge pixels.
    const c = cropFraction(img, 0.5 + d - s / 2, 0.5 + d - s / 2, s, s);
    if (c) out.push(c);
  }
  return out;
}

interface Row { book: string; truth?: string; rank?: number; best: number; bestId?: string; twin?: number; truthScore?: number; n: number }

const started = Date.now();
const report: Record<string, Row[]> = {};
for (const m of methods) report[m.name] = [];

for (const [book, ids] of Object.entries(cands)) {
  const crop = load(join(folder, 'crops', `${book}.jpg`));
  if (!crop) continue;
  const pool = ids.filter(id => images.has(id)).map(id => ({ id, img: images.get(id)! }));
  const crops = variants(crop);
  for (const m of methods) {
    const sigs = crops.map(c => m.sign(c));
    const scored = pool.map(p => {
      const s = m.sign(p.img);
      return { id: p.id, score: Math.min(...sigs.map(q => m.distance(q, s))) };
    }).sort((a, b) => a.score - b.score);
    const t = TRUTH[book];
    // A twin scan of the same design counts as the right cover.
    const ti = t ? scored.findIndex(s => s.id === t || (TWINS[book] ?? []).includes(s.id)) : -1;
    // How far the winner's scan is from the truth's scan: near 0 means the catalogue holds the same picture twice.
    const twin = t && scored[0] && scored[0].id !== t && images.get(t) ? m.distance(m.sign(images.get(scored[0].id)!), m.sign(images.get(t)!)) : undefined;
    report[m.name].push({ book, ...(t ? { truth: t, rank: ti + 1, truthScore: scored[ti]?.score } : {}), best: scored[0]?.score ?? NaN, bestId: scored[0]?.id, ...(twin !== undefined ? { twin } : {}), n: pool.length });
  }
}

const fmt = (x: number) => (Number.isFinite(x) ? x.toFixed(3) : '—');
console.log(`folder ${folder}, ${images.size} candidate images, jitter ${jitter}, ${Date.now() - started} ms\n`);
for (const m of methods as Method[]) {
  const rows = report[m.name];
  const pos = rows.filter(r => r.truth);
  const neg = rows.filter(r => !r.truth && r.n > 0);
  const top1 = pos.filter(r => r.rank === 1).length;
  const top3 = pos.filter(r => (r.rank ?? 99) <= 3).length;
  // The threshold that accepts the most true firsts while accepting no negative.
  const negMin = Math.min(...neg.map(r => r.best));
  const accepted = pos.filter(r => r.rank === 1 && (r.truthScore ?? Infinity) < negMin).length;
  console.log(`${m.name.padEnd(14)} top1 ${top1}/${pos.length}  top3 ${top3}/${pos.length}  exact below every negative ${accepted}/${pos.length}  (closest negative ${fmt(negMin)})`);
  for (const r of pos.filter(r => r.rank !== 1)) console.log(`    miss ${r.book}: rank ${r.rank} of ${r.n}, truth ${fmt(r.truthScore ?? NaN)} vs best ${fmt(r.best)} (${r.bestId}; scan to scan ${fmt(r.twin ?? NaN)})`);
}
console.log('\npositives (truth score) and negatives (best score), per method:');
for (const m of methods) {
  const rows = report[m.name];
  console.log(`${m.name}: pos ${rows.filter(r => r.truth).map(r => fmt(r.truthScore ?? NaN)).sort().join(' ')} | neg ${rows.filter(r => !r.truth && r.n > 0).map(r => fmt(r.best)).sort().join(' ')}`);
}
