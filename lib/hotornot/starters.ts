/**
 * The game's starter set (ROADMAP 6.82a; Julian, 2026-12-04: „mach B").
 *
 * Measured in production on 2026-12-04: the page arrives in 135 ms, but the
 * first pair's covers took 2.1 and 3.0 s. A cover that no edge holds yet goes
 * optimizer → `/img` → archive.org and costs 1.2 to 3 s; a warm one 0.17 s.
 * With 5,018 covers in the pool and a random first pair, the first pair was
 * almost always cold.
 *
 * So the pairs that come with the page are drawn from a small set whose
 * pictures are files of the site (`public/versus-start/`, written by
 * `scripts/build-versus-starters.ts`): served by the CDN with the deployment,
 * never fetched from archive.org at a reader's first click. Every pair after
 * them comes from the whole pool, as before, and loads while the first ones
 * are judged.
 *
 * Pure: the choice is here and tested; the script fetches and writes.
 */
import { rng } from '../loading';
import type { CoverMeasure } from './quality';

export interface StarterCover {
  id: string;
  /** Served path, `/versus-start/<segment>.webp`. */
  src: string;
  width: number;
  height: number;
  bytes: number;
}

export interface StartersFile {
  /** The pool the set was drawn from; a set for another pool is not used. */
  pool: string;
  builtAt: string;
  covers: StarterCover[];
}

/**
 * Stricter than the pool's own rules (`fitsGame`), because these are the
 * first two covers a new reader sees: a full L image, sharp, not mostly
 * paper, an ordinary book shape.
 */
export const STARTER_RULES = { minHeight: 480, maxBlur: 0.33, maxWhite: 0.6, aspect: [0.6, 0.76] } as const;

/**
 * Covers left out of the set by looking (the contact sheet of 2026-12-04), with
 * the reason. Read by `pickStarters` for the next build and by `starterSources`
 * at run time, so a cover comes out without fetching the set again.
 */
export const STARTER_EXCLUDED: Readonly<Record<string, string>> = {
  'ol:11366820': "Childhood's End as an MP3-CD audiobook: the site is about printed books (E21), and this is a first impression.",
};

export function goodStarter(m: CoverMeasure | undefined): boolean {
  if (!m || m.blur === undefined) return false;
  const aspect = m.width / m.height;
  return (
    m.height >= STARTER_RULES.minHeight &&
    m.blur <= STARTER_RULES.maxBlur &&
    m.white <= STARTER_RULES.maxWhite &&
    aspect >= STARTER_RULES.aspect[0] &&
    aspect <= STARTER_RULES.aspect[1]
  );
}

/**
 * `count` Open Library covers, at most one per book, in a seeded order: the
 * same pool and seed give the same set, so a rebuild changes nothing it does
 * not have to. Covers the site serves itself (`image`) are left out — they
 * are files already.
 */
export function pickStarters(
  covers: readonly { id: string; workId: string; image?: string }[],
  measures: Readonly<Record<string, CoverMeasure>>,
  { count, seed, allowed = () => true }: { count: number; seed: number; allowed?: (id: string) => boolean },
): string[] {
  const candidates = covers.filter(c => !c.image && c.id.startsWith('ol:') && !(c.id in STARTER_EXCLUDED) && allowed(c.id) && goodStarter(measures[c.id]));
  const random = rng(seed);
  const order = candidates.map(c => ({ c, key: random() })).sort((a, b) => a.key - b.key).map(x => x.c);
  const books = new Set<string>();
  const out: string[] = [];
  for (const c of order) {
    if (out.length >= count) break;
    if (books.has(c.workId)) continue;
    books.add(c.workId);
    out.push(c.id);
  }
  return out;
}

/** Id → served path, for the set built for `pool`; empty for a set built for another pool. */
export function starterSources(file: StartersFile | null, pool: string): Map<string, string> {
  if (!file || file.pool !== pool) return new Map();
  return new Map(file.covers.filter(c => !(c.id in STARTER_EXCLUDED)).map(c => [c.id, c.src]));
}
