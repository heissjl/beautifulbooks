/**
 * Freezes the cover game's pool into data/versus-pool.json (ROADMAP 5.8a).
 *
 *   npx tsx scripts/build-versus-pool.ts [--images=<scratch dir>]
 *
 * Frozen rather than built per request: the votes in the store name covers,
 * and a pool that shifted with the next build of the index would orphan them.
 * Built data in the repository, read-only at run time — allowed by E18.
 *
 * **Two thousand covers from 499 books** since 2026-09-26 (Julian: "add
 * another 1000 covers, make sure they have good standard like proper scan
 * quality"): up to `PER_BOOK` distinct designs of each book, every book its
 * first before any its second. It grew from the 1000-cover pool of
 * 2026-09-11, which grew from the 200-book pool: the 1000 covers come first,
 * and the votes of both count on its board (`inherits` names each pool, since
 * a pool reads only the logs it names). The thousand it added come from the
 * books the index grew by; every one was looked at on a contact sheet, and
 * what was not a cover went into `EXCLUDED`.
 *
 * **It measures.** A mix takes only covers that fit the game (`fitsGame` in
 * lib/hotornot/pool.ts: sharp enough, not mostly white, not a classic Reclam;
 * and `crispEnough` for a cover the pool adds),
 * and the index holds none of that. So this script fetches Open Library's L
 * image of each cover in exactly the order `mixCandidates` tries them, until
 * the book has `PER_BOOK` that fit, and keeps every measure in
 * data/cover-measures.json: a second run fetches only what is new. A cover that
 * did not answer is not written down — a silent archive.org is not a small
 * image — and is tried again on the next run.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { coverUrlFor } from '../lib/coverurl';
import { decode } from '../lib/imagehash';
import {
  MAX_ASPECT, MAX_BLUR, MAX_WHITE, MIN_ASPECT, MIN_HEIGHT, RECLAM_CONTRAST, RECLAM_YELLOW, buildPool, crispEnough, fitsGame,
  mixCandidates, poolName,
  type MixOptions, type PoolCover, type RawIndex,
} from '../lib/hotornot/pool';
import { measureCover, type CoverMeasure } from '../lib/hotornot/quality';
import { EXCLUDED } from './versus-excluded';

const ROOT = join(import.meta.dirname, '..');
const MEASURES_FILE = join(ROOT, 'data', 'cover-measures.json');
const POOL_FILE = join(ROOT, 'data', 'versus-pool.json');
/** Images fetched at once. archive.org is slow, not fast; a few at a time is polite. */
const CONCURRENCY = 6;
const TIMEOUT_MS = 40_000;
const PER_BOOK = 5;
/** Pools this one grew from, oldest first; their votes and reports count on its board. */
const INHERITS = ['mix-200-paperwhite', 'mix-1000-paperwhite'];
/**
 * `--images=<dir>`: keep every L image fetched there, and read it from there
 * next time. For the contact sheets every new cover is looked at on — never a
 * folder in the repository.
 */
const IMAGES = process.argv.find(a => a.startsWith('--images='))?.slice('--images='.length);
if (IMAGES) mkdirSync(IMAGES, { recursive: true });


const base: MixOptions = { mode: 'mix', size: 2000, seed: 'paperwhite', perBook: PER_BOOK, exclude: EXCLUDED.map(e => e.id) };
const name = poolName(base);
const index = JSON.parse(readFileSync(join(ROOT, 'data', 'cover-index.json'), 'utf8')) as RawIndex;
const contrastOf = new Map(index.covers.map(row => [row[1], row[3]]));

/** A pool grows from itself or from the pool it inherits: its covers are taken first. */
const earlier = existsSync(POOL_FILE) ? (JSON.parse(readFileSync(POOL_FILE, 'utf8')) as { name: string; covers: PoolCover[] }) : null;
// A pool extended by scripts/add-collection-covers-to-pool.ts (`<name>-collections`) keeps its index covers here;
// run that script again afterwards, or the collection covers are gone from the pool.
const keep = earlier && (earlier.name === name || earlier.name === `${name}-collections` || INHERITS.includes(earlier.name))
  ? earlier.covers.filter(c => !((earlier as { collections?: { ids: string[] } }).collections?.ids ?? []).includes(c.id)).map(c => c.id)
  : [];
const kept = new Set(keep);
const options: MixOptions = { ...base, keep };

interface MeasuresFile {
  measuredAt: string;
  measures: Record<string, CoverMeasure>;
}
const measures: Record<string, CoverMeasure> = existsSync(MEASURES_FILE)
  ? (JSON.parse(readFileSync(MEASURES_FILE, 'utf8')) as MeasuresFile).measures
  : {};
const silent = new Set<string>();
let fetched = 0;

function save() {
  const sorted = Object.fromEntries(Object.entries(measures).sort(([a], [b]) => a.localeCompare(b)));
  const file: MeasuresFile = { measuredAt: new Date().toISOString().slice(0, 10), measures: sorted };
  writeFileSync(MEASURES_FILE, `${JSON.stringify(file)}\n`);
}

/**
 * A cover the pool may add is measured again if its measure has no `blur`
 * yet (taken before 2026-09-26); a kept cover never is.
 */
const measured = (id: string) => id in measures && (kept.has(id) || measures[id].blur !== undefined);

async function bytesOf(id: string, url: string): Promise<Uint8Array | null> {
  const file = IMAGES ? join(IMAGES, `${id.replace(':', '_')}.jpg`) : null;
  if (file && existsSync(file)) return new Uint8Array(readFileSync(file));
  // archive.org answers 503 when asked too fast (2026-09-26: 3024 of 4956 in
  // one run). Back off and ask again rather than leave the cover unmeasured.
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise(r => setTimeout(r, 5000 * attempt * attempt));
    fetched++;
    try {
      const res = await fetch(url, {
        headers: { Accept: 'image/*', 'User-Agent': 'beautifulbooks/versus-pool (measuring covers)' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (res.status === 404) return null;
      if (!res.ok) continue;
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (file) writeFileSync(file, bytes);
      return bytes;
    } catch {
      // Try again.
    }
  }
  return null;
}

async function measure(id: string): Promise<void> {
  if (measured(id)) return;
  const url = coverUrlFor(id, 'L');
  if (!url) return;
  try {
    const bytes = await bytesOf(id, url);
    const image = bytes ? decode(bytes) : null;
    if (image) measures[id] = measureCover(image);
    else silent.add(id);
  } catch {
    silent.add(id);
  }
}

/** What `buildPool` asks of a cover: a kept one must fit, an added one must also be crisp. */
const fits = (cover: PoolCover) => fitsGame(measures[cover.id], contrastOf.get(cover.id) ?? 0)
  && (kept.has(cover.id) || crispEnough(measures[cover.id]));

/** Walks one book's covers in the pool's order until `PER_BOOK` fit. */
async function settle(covers: readonly PoolCover[]) {
  let fitting = 0;
  for (const cover of covers) {
    await measure(cover.id);
    if (fits(cover) && ++fitting >= PER_BOOK) return;
  }
}

async function inParallel<T>(items: readonly T[], work: (item: T) => Promise<void>, label: string) {
  let next = 0;
  let done = 0;
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (next < items.length) {
      await work(items[next++]);
      if (++done % 25 === 0) {
        save();
        console.log(`${label}: ${done}/${items.length}, ${fetched} images fetched, ${silent.size} silent`);
      }
    }
  }));
  save();
}

async function main() {
  await inParallel(keep, measure, 'kept covers');
  const books = mixCandidates(index, options);
  await inParallel(books, settle, 'books');

  const covers = buildPool(index, { ...options, measures });
  const out = {
    name,
    builtAt: new Date().toISOString().slice(0, 10),
    indexBuiltAt: index.builtAt,
    inherits: INHERITS,
    perBook: PER_BOOK,
    quality: {
      minHeight: MIN_HEIGHT,
      aspect: [MIN_ASPECT, MAX_ASPECT],
      maxWhite: MAX_WHITE,
      maxBlurOfAdded: MAX_BLUR,
      reclam: { yellow: RECLAM_YELLOW, contrast: RECLAM_CONTRAST },
      plain: 'looksPlain in lib/hotornot/pool.ts',
    },
    excluded: EXCLUDED,
    covers,
  };
  writeFileSync(POOL_FILE, `${JSON.stringify(out, null, 1)}\n`);

  const perWork = new Map<string, number>();
  for (const c of covers) perWork.set(c.workId, (perWork.get(c.workId) ?? 0) + 1);
  const spread = [1, 2, 3, 4, 5].map(k => `${k}: ${[...perWork.values()].filter(n => n === k).length}`).join(', ');
  const stayed = keep.filter(id => covers.some(c => c.id === id)).length;
  const tried = books.flat().filter(c => c.id in measures);
  console.log(`${name}: ${covers.length} covers from ${perWork.size} books (books by covers brought — ${spread})`);
  console.log(`${stayed} of ${keep.length} covers of the earlier pool kept; ${tried.filter(fits).length} of ${tried.length} measured candidates fit; `
    + `${silent.size} did not answer; ${EXCLUDED.length} excluded by hand`);
  if (covers.length < options.size) console.log(`Only ${covers.length} of ${options.size}: too few covers fit.`);
}

main();
