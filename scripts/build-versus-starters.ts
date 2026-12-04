/**
 * Writes the cover game's starter set (ROADMAP 6.82a): `public/versus-start/`
 * and `data/versus-starters.json`.
 *
 *   npx tsx scripts/build-versus-starters.ts [--count=120] [--seed=20261204] [--images=<scratch dir>]
 *
 * The pairs that come with `/versus` are drawn from this set, so the first
 * covers a reader sees are files of the deployment, not a cold trip through
 * the image optimizer to archive.org (1.2–3 s measured on 2026-12-04). Which
 * covers: `pickStarters` in lib/hotornot/starters.ts, from the frozen pool and
 * its measures, no request needed. Then each L image is fetched from Open
 * Library once, one after another with a pause, and written as WebP at its
 * own size (an L image is at most 500 px high; the game shows it in a box up
 * to 360 × 540 CSS px).
 *
 * Fetched rather than taken from the measuring run's scratch folder when that
 * is not given: `--images` reads `<dir>/ol_<n>.jpg` first, as
 * build-versus-pool.ts writes them. A cover that does not answer is left out
 * and the next candidate takes its place — a silent archive.org is never a
 * missing cover. Rebuild after the pool changes: a set for another pool is
 * ignored by the site (`starterSources`).
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { coverPathSegment, coverUrlFor } from '../lib/coverurl';
import { isHiddenCover } from '../lib/hiddencovers';
import type { CoverMeasure } from '../lib/hotornot/quality';
import { pickStarters, type StarterCover, type StartersFile } from '../lib/hotornot/starters';

const arg = (name: string) => process.argv.find(a => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const COUNT = Number(arg('count') ?? 120);
const SEED = Number(arg('seed') ?? 20261204);
const IMAGES = arg('images');
const OUT_DIR = join('public', 'versus-start');
const OUT_FILE = join('data', 'versus-starters.json');
const TIMEOUT_MS = 30_000;
const PAUSE_MS = 400;
const QUALITY = 80;

const pool = JSON.parse(readFileSync(join('data', 'versus-pool.json'), 'utf8')) as {
  name: string;
  covers: { id: string; workId: string; image?: string }[];
};
const measures = (JSON.parse(readFileSync(join('data', 'cover-measures.json'), 'utf8')) as { measures: Record<string, CoverMeasure> }).measures;

const pause = (ms: number) => new Promise(r => setTimeout(r, ms));

async function bytesOf(id: string): Promise<Buffer | null> {
  const cached = IMAGES ? join(IMAGES, `${id.replace(':', '_')}.jpg`) : null;
  if (cached && existsSync(cached)) return readFileSync(cached);
  const url = coverUrlFor(id, 'L');
  if (!url) return null;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await pause(5000 * attempt * attempt);
    try {
      const res = await fetch(url, {
        headers: { Accept: 'image/*', 'User-Agent': 'beautifulbooks/versus-starters (one image per cover, once)' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (res.status === 404) return null;
      if (!res.ok) continue;
      return Buffer.from(await res.arrayBuffer());
    } catch {
      // Try again.
    }
  }
  return null;
}

async function main() {
  // Every candidate in order, so a silent cover is replaced by the next one.
  const order = pickStarters(pool.covers, measures, { count: Number.MAX_SAFE_INTEGER, seed: SEED, allowed: id => !isHiddenCover(id) });
  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });
  const covers: StarterCover[] = [];
  let silent = 0;
  for (const id of order) {
    if (covers.length >= COUNT) break;
    const bytes = await bytesOf(id);
    if (!bytes) {
      silent++;
      continue;
    }
    const { data, info } = await sharp(bytes).rotate().webp({ quality: QUALITY }).toBuffer({ resolveWithObject: true });
    const name = `${coverPathSegment(id)}.webp`;
    writeFileSync(join(OUT_DIR, name), data);
    covers.push({ id, src: `/versus-start/${name}`, width: info.width, height: info.height, bytes: data.length });
    process.stdout.write(`\r${covers.length}/${COUNT}  silent ${silent}`);
    if (!IMAGES) await pause(PAUSE_MS);
  }
  const file: StartersFile = { pool: pool.name, builtAt: new Date().toISOString().slice(0, 10), covers };
  writeFileSync(OUT_FILE, `${JSON.stringify(file, null, 1)}\n`);
  const total = covers.reduce((s, c) => s + c.bytes, 0);
  console.log(`\n${covers.length} covers, ${(total / 1024 / 1024).toFixed(1)} MB, median ${Math.round(covers.map(c => c.bytes).sort((a, b) => a - b)[covers.length >> 1] / 1024)} KB; ${silent} did not answer`);
  if (covers.length < COUNT) process.exitCode = 1;
}

void main();
