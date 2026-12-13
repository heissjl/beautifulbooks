/**
 * Which curated works get a ring on the home page, and which seven covers
 * (ROADMAP 1.9; Julian 2026-09-11: „es sollte wechseln zwischen werken aus
 * der kuratierten liste, die mehr als 7 cover über der entsprechenden
 * schwelle haben").
 *
 * **Build time and tests only.** It reads signatures from the cover index,
 * and `lib/coverindex.ts` pulls the whole index in with it. The browser gets
 * `data/hero-rings.json`, written by `scripts/build-hero-rings.ts`, and never
 * imports this module.
 *
 * Every pair on a ring must pass all three rules:
 * - **structure:** more bits apart than the loosest hash threshold the site
 *   uses anywhere (Julian, 2026-09-11), today 20, two covers sharing an ISBN;
 * - **colour:** more than four times the "looks like this" gate apart, and
 *   known — a cover without colour data cannot show that it differs;
 * - **not blank:** no cover that looks like a scanned page.
 *
 * Before picking, the work's lowest quarter in saturation and in contrast
 * drops out, so a ring is not seven grey scans that merely differ. Then
 * greedy farthest-point from the most colourful cover, the way the fan's four
 * were chosen on 2026-09-10. A work the greedy walk cannot fill gets no ring.
 */
import { colourDistance, hamming, HASH_BITS, looksLikeScannedPage, type ImageSignature } from './imagesig';
import { COLOUR_MAX, SAME_DESIGN_BITS, STRUCTURE_MAX } from './coverindex';
import { SAME_COVER_MAX_DISTANCE, SAME_ISBN_MAX_DISTANCE, SAME_PRINTING_MAX_DISTANCE } from './works';
import type { Collection } from './collections';
import type { CoverRow } from './coverindexrow';

export const RING_SIZE = 7;

/** The loosest hash threshold on the site: the folding tiers and the similarity gate. */
export const RING_MIN_BITS = Math.max(
  SAME_DESIGN_BITS,
  SAME_COVER_MAX_DISTANCE,
  SAME_PRINTING_MAX_DISTANCE,
  SAME_ISBN_MAX_DISTANCE,
  Math.ceil(STRUCTURE_MAX * HASH_BITS),
);

export const RING_MIN_COLOUR = COLOUR_MAX * 4;

/**
 * Covers looked at by hand that must not stand on a ring, with the reason.
 * The measures cannot see these: an audiobook box with an orange frame round
 * the paperback's design is 25 bits and a colour world away from it (Julian,
 * 2026-09-25: „hier sind dubletten", on *One Flew Over the Cuckoo's Nest*),
 * and the site is about printed books only (E21).
 */
export const RING_EXCLUDED: ReadonlyMap<string, string> = new Map([
  ['ol:297599', "One Flew Over the Cuckoo's Nest: audio cassette box, the paperback's design in an orange frame"],
  ['ol:8310631', "One Flew Over the Cuckoo's Nest: Viking Critical Library in navy, the same template as the blue one beside it"],
  // A seller's generated placeholder, title in a box on dark blue, "COVER COMING SOON" (Julian,
  // 2026-12-12: „hier ist noch ein falsches cover dabei", on Lord of the Flies). Found by dHash
  // distance to that template: these four are 0–14 bits from it, every other ring cover 19 or more;
  // each was looked at. The cover game excludes the same template by id (scripts/versus-excluded.ts);
  // of these four only ol:13204626 is on its list, the other three are not in its pool.
  ['ol:13288359', 'Lord of the Flies: generated placeholder "Wladca Much", COVER COMING SOON'],
  ['ol:13204626', 'Invisible Man: generated placeholder, COVER COMING SOON'],
  ['ol:10696520', 'The Secret History: generated placeholder, COVER COMING SOON'],
  ['ol:13837922', 'The Canterbury Tales: generated placeholder, COVER COMING SOON'],
  // What took the placeholder's place on Lord of the Flies: a photo of a bare orange board.
  ['ol:13230084', 'Lord of the Flies: a bare orange board photographed on white, no title'],
]);

export interface RingCandidate {
  id: string;
  sig: ImageSignature;
}

export interface HeroRing {
  workId: string;
  title: string;
  author: string;
  /** Seven cover ids in the index's `ol:<id>` form, in order round the ring. */
  coverIds: string[];
}

/** May these two covers stand on the same ring? */
export function ringPairOk(a: ImageSignature, b: ImageSignature): boolean {
  const colour = colourDistance(a, b);
  return hamming(a.hash, b.hash) > RING_MIN_BITS && colour !== null && colour > RING_MIN_COLOUR;
}

/** How far apart two covers look, for the greedy walk: the nearer of the two measures wins. */
function spread(a: ImageSignature, b: ImageSignature): number {
  return Math.min((colourDistance(a, b) ?? 0) / 0.5, hamming(a.hash, b.hash) / 32);
}

function lowerQuarter(values: readonly number[]): number {
  const sorted = [...values].sort((x, y) => x - y);
  return sorted[Math.floor(sorted.length / 4)] ?? 0;
}

/** Seven cover ids for one work's covers, or null if the rules leave fewer. */
export function pickRing(covers: readonly RingCandidate[]): string[] | null {
  const saturationFloor = lowerQuarter(covers.map(c => c.sig.saturation ?? 0));
  const contrastFloor = lowerQuarter(covers.map(c => c.sig.contrast));
  const pool = covers.filter(
    c => !looksLikeScannedPage(c.sig) && (c.sig.saturation ?? 0) >= saturationFloor && c.sig.contrast >= contrastFloor,
  );
  if (pool.length < RING_SIZE) return null;

  const vivid = (c: RingCandidate) => (c.sig.saturation ?? 0) * c.sig.contrast;
  const ring: RingCandidate[] = [pool.reduce((best, c) => (vivid(c) > vivid(best) ? c : best))];
  while (ring.length < RING_SIZE) {
    let next: RingCandidate | undefined;
    let nextSpread = -1;
    for (const c of pool) {
      if (ring.includes(c) || !ring.every(r => ringPairOk(c.sig, r.sig))) continue;
      const d = Math.min(...ring.map(r => spread(c.sig, r.sig)));
      if (d > nextSpread) {
        nextSpread = d;
        next = c;
      }
    }
    if (!next) return null;
    ring.push(next);
  }
  return ring.map(c => c.id);
}

/** The cover index as committed: rows, not objects (see scripts/build-cover-index.ts). */
export interface CoverIndexFile {
  works: [id: string, title: string, author: string][];
  covers: CoverRow[];
}

/** A ring for every listed work the index can fill, in the order of the list. */
export function ringsFor(
  index: CoverIndexFile,
  works: readonly { id: string; title: string; author: string }[],
): HeroRing[] {
  const byWork = new Map<number, RingCandidate[]>();
  for (const [work, id, hash, contrast, mean, saturation, hues] of index.covers) {
    if (RING_EXCLUDED.has(id)) continue;
    const list = byWork.get(work) ?? [];
    list.push({ id, sig: { hash, contrast, mean, saturation, hues } });
    byWork.set(work, list);
  }
  const position = new Map(index.works.map(([id], i) => [id, i]));
  const rings: HeroRing[] = [];
  for (const w of works) {
    const at = position.get(w.id);
    if (at === undefined) continue;
    const coverIds = pickRing(byWork.get(at) ?? []);
    if (coverIds) rings.push({ workId: w.id, title: w.title, author: w.author, coverIds });
  }
  return rings;
}

/**
 * Every signature the build knows, by cover id: the cover index first, then
 * the file the build script measured collection covers into.
 */
export function signatureMap(index: CoverIndexFile, file: SignatureFile): Map<string, ImageSignature> {
  const out = new Map<string, ImageSignature>();
  for (const [id, [hash, contrast, mean, saturation, hues]] of Object.entries(file.covers)) {
    out.set(id, { hash, contrast, mean, saturation, hues });
  }
  for (const [, id, hash, contrast, mean, saturation, hues] of index.covers) out.set(id, { hash, contrast, mean, saturation, hues });
  return out;
}

/** data/hero-ring-signatures.json: collection covers the cover index does not hold, as the build measured them. */
export interface SignatureFile {
  covers: Record<string, [hash: string, contrast: number, mean: number, saturation: number, hues: string]>;
}

/*
 * ---- Collection rings (ROADMAP 6.59) ----
 *
 * Julian, 2026-09-26: „add hero rings derived from the collections". A work
 * ring says "one book, many faces"; a collection ring says "one theme, many
 * books" — seven covers of seven different books of one published
 * collection, in the same spirit: colourful, unlike each other, no blank
 * scans.
 *
 * The rules differ from a work ring's where the question differs:
 * - **structure:** only "not the same image" (more than the same-cover fold,
 *   8 bits). Two books of a series share a template on purpose — the design
 *   is what the collection is about — and cannot be duplicates of each other,
 *   so the work ring's 20 bits would throw out exactly the covers that show
 *   the series.
 * - **colour:** known, and more than COLLECTION_RING_MIN_COLOUR apart.
 * - **authors:** seven different ones, so a ring is not three Philip K. Dicks.
 * - **not blank**, and the lowest quarter in saturation and contrast drops
 *   out first, as for a work.
 * A collection qualifies with at least COLLECTION_RING_MIN_COVERS covers that
 * have a signature: at fewer, a ring of seven is half the wall and no longer
 * a choice.
 */
export const COLLECTION_RING_MIN_COVERS = 14;
export const COLLECTION_RING_MIN_COLOUR = RING_MIN_COLOUR;

export interface CollectionRingCover {
  /** `ol:<id>`. */
  coverId: string;
  /** The work whose wall holds this cover (the pick's `coverWork` if it has one), for `coverHref` (`/book/<workId>#cover=`). */
  workId: string;
  title: string;
  author: string;
}

export interface CollectionRing {
  slug: string;
  title: string;
  covers: CollectionRingCover[];
}

interface CollectionCandidate extends RingCandidate {
  cover: CollectionRingCover;
}

/** May these two books stand on the same collection ring? */
export function collectionPairOk(a: CollectionCandidate, b: CollectionCandidate): boolean {
  const colour = colourDistance(a.sig, b.sig);
  return (
    a.cover.author !== b.cover.author &&
    hamming(a.sig.hash, b.sig.hash) > SAME_COVER_MAX_DISTANCE &&
    colour !== null &&
    colour > COLLECTION_RING_MIN_COLOUR
  );
}

/** Seven covers of one collection, or null if the rules leave fewer. */
export function pickCollectionRing(candidates: readonly CollectionCandidate[]): CollectionRingCover[] | null {
  const signed = candidates.filter(c => c.sig.hues && c.sig.saturation !== undefined && !RING_EXCLUDED.has(c.id));
  if (signed.length < COLLECTION_RING_MIN_COVERS) return null;
  const saturationFloor = lowerQuarter(signed.map(c => c.sig.saturation ?? 0));
  const contrastFloor = lowerQuarter(signed.map(c => c.sig.contrast));
  const pool = signed.filter(
    c => !looksLikeScannedPage(c.sig) && (c.sig.saturation ?? 0) >= saturationFloor && c.sig.contrast >= contrastFloor,
  );
  if (pool.length < RING_SIZE) return null;

  const vivid = (c: RingCandidate) => (c.sig.saturation ?? 0) * c.sig.contrast;
  const ring: CollectionCandidate[] = [pool.reduce((best, c) => (vivid(c) > vivid(best) ? c : best))];
  while (ring.length < RING_SIZE) {
    let next: CollectionCandidate | undefined;
    let nextSpread = -1;
    for (const c of pool) {
      if (ring.includes(c) || !ring.every(r => collectionPairOk(c, r))) continue;
      const d = Math.min(...ring.map(r => spread(c.sig, r.sig)));
      if (d > nextSpread) {
        nextSpread = d;
        next = c;
      }
    }
    if (!next) return null;
    ring.push(next);
  }
  return ring.map(c => c.cover);
}

/** The collections a ring is built for: published in the file, and with enough picks to choose from. */
export function ringCollections<C extends Pick<Collection, 'published' | 'works'>>(collections: readonly C[]): C[] {
  return collections.filter(c => c.published && c.works.length >= COLLECTION_RING_MIN_COVERS);
}

/**
 * A ring for every collection given that the rules can fill, in the given
 * order. Pass `ringCollections(...)`; the build script does.
 */
export function collectionRingsFor(
  collections: readonly Pick<Collection, 'slug' | 'title' | 'works'>[],
  signatures: ReadonlyMap<string, ImageSignature>,
): CollectionRing[] {
  const out: CollectionRing[] = [];
  for (const c of collections) {
    const candidates: CollectionCandidate[] = [];
    for (const w of c.works) {
      const id = `ol:${w.coverId}`;
      const sig = signatures.get(id);
      if (!sig) continue;
      candidates.push({ id, sig, cover: { coverId: id, workId: w.coverWork ?? w.id, title: w.title, author: w.author } });
    }
    const covers = pickCollectionRing(candidates);
    if (covers) out.push({ slug: c.slug, title: c.title, covers });
  }
  return out;
}
