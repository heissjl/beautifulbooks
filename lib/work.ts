/**
 * Detail-page orchestration (SPEC §3 F2, E8, §9.3 step 11). Server-side only.
 *
 * Open Library serves a work's editions 100 records at a time, newest record
 * first, and only a quarter of them carry a cover. Loading one page therefore
 * shows the most recently catalogued printings and nothing else: for The
 * Great Gatsby that was 43 of 379 covers. So the unit here is *one page*;
 * the client keeps asking for the next one and merges them (lib/pages.ts).
 *
 * Page 0 additionally carries the work itself and the Google Books
 * candidates for its title; later pages are Open Library only, so the Google
 * quota does not grow with the number of pages. What a shop currently shows
 * for a given ISBN is asked separately, when a cover is selected (lib/isbn.ts,
 * SPEC §9.3 step 13a).
 */
import { workDescriptionPolicy, type WorkDescriptionPolicy } from './blurb';
import { withCheckedYear, withSecondSourceYear } from './firstyears';
import { getWikidataFirstYear, type WikidataYear } from './sources/wikidata';
import type { Cover, Edition, LanguageGroup, Work } from './model';
import type { ImageSignature } from './imagesig';
import type { PageInfo } from './pages';
import { hashCovers } from './coverhash';
import { searchEditionCandidatesChecked } from './sources/googlebooks';
import { indexSignatures } from './coverindex';
import { OL_EDITIONS_PAGE, getEditionsPage, getWork, searchSiblingWorks, getWorkDescription } from './sources/openlibrary';
import { parseEditions } from './sources/openlibrary-parse';
import {
  assembleEditions, candidatesToSourceEditions, foldDuplicateCovers, groupCoversByLanguage,
  siblingsOf, withoutTranslators, type SiblingWork,
} from './works';

/** Never scan more edition records than this; beyond it works are anthologies and bibles. */
export const MAX_EDITIONS_SCANNED = 1500;

/** Time budget for hashing one page's covers. */
export const DEFAULT_HASH_DEADLINE_MS = 4000;

export interface WorkDetail {
  work: Work;
  editions: Edition[];
  covers: Cover[];
  groups: LanguageGroup[];
  /**
   * False when a page did not answer, twice, and the walk stopped with what
   * had arrived (ROADMAP 6.43). A caller that caches must not keep such a
   * result as the book: Brave New World's decade page stood in production
   * for a day with 41 of 130 records.
   */
  complete: boolean;
}

/** One page of a work's editions and their covers. */
export interface WorkPage {
  /** Always loaded: parsing editions needs the work's author names (F3.1). */
  work: Work;
  editions: Edition[];
  covers: Cover[];
  /** Perceptual signature per cover id, when `signatures` was requested. */
  signatures?: Record<string, ImageSignature>;
  page: PageInfo;
  /**
   * Page 0 only: the other Open Library records of the same book, whose
   * editions the wall loads after this work's own (ROADMAP 6.13). Absent
   * when not asked or when the search did not answer; empty when it answered
   * and there are none.
   */
  siblings?: SiblingWork[];
  /**
   * Page 0 was built without Google's answer although it was asked (quota,
   * an error, the broken field search of 1.13): the route caches it a minute,
   * not a day (ROADMAP 2.18e). Absent when Google answered or was not asked.
   */
  googleSilent?: true;
}

export interface WorkPageOptions {
  /**
   * Look for other records of the same book on page 0. Default true. Off for
   * a mosaic, for a sibling's own pages (a sibling's siblings are the lead
   * and each other) and for the whole-work path, which counts years.
   */
  siblings?: boolean;
  /** Record offset, a multiple of 100. Default 0. */
  offset?: number;
  /** Hash this page's covers so the client can fold duplicates. */
  signatures?: boolean;
  hashDeadlineMs?: number;
  /**
   * Ask Google Books for this title on page 0. Default true.
   *
   * Off for a search card's mosaic: a result page of twenty cards would cost
   * twenty Google requests, and measured on five works Google contributed
   * nothing the mosaic needs — Open Library alone filled all four tiles every
   * time (2026-09-07, SPEC §8.7). The quota is the binding constraint before
   * launch, so a caller that does not need the retail image does not spend it.
   */
  googleBooks?: boolean;
  /**
   * Ask Open Library for the work's own description on page 0 (ROADMAP 6.46).
   * Default from BLURB_SOURCE: `fallback` asks only when no edition on the
   * page has a blurb — Google failed, is out of quota, or had none — so the
   * extra request is spent only where it buys a text; `always` prefers the
   * work's text (the switch away from Google); `never` leaves it out.
   */
  workDescription?: WorkDescriptionPolicy;
  /**
   * Ask Wikidata on page 0 whether it names Open Library's first-publication
   * year (ROADMAP 6.16 Weg B, SPEC E24). Default false: only a book page's own
   * page 0 asks — never a search, a mosaic, a sibling, a script or an image
   * route. Beside the editions page, so it adds no wait unless Wikidata is
   * slower than Open Library, and never more than `WIKIDATA_TIMEOUT_MS`.
   */
  firstYearCheck?: boolean;
}

export interface WorkDetailOptions {
  /** Language to list first (the search filter the user came from). */
  preferredLanguage?: string;
  /** Fold covers with the same image (perceptual hash). Default true. */
  dedupeCovers?: boolean;
  /** Time budget for hashing cover images, per page. */
  hashDeadlineMs?: number;
  /** Stop after this many edition records. Default MAX_EDITIONS_SCANNED. */
  maxEntries?: number;
  /**
   * Ask Google Books on page 0. Default true, as for a single page — but a
   * caller that only counts years has no use for it and must say so, or it
   * spends a request per cold render (E10, ROADMAP 5.4a).
   */
  googleBooks?: boolean;
}

const WORK_ID = /^OL\d+W$/;

export function isWorkId(id: string | undefined): id is string {
  return !!id && WORK_ID.test(id);
}

/** Offset of the page after this one, or undefined when nothing follows. */
function nextOffsetFor(offset: number, entries: number, total: number, cap: number): number | undefined {
  const next = offset + OL_EDITIONS_PAGE;
  if (entries < OL_EDITIONS_PAGE) return undefined;
  if (next >= total || next >= cap) return undefined;
  return next;
}

/**
 * One page of editions with their covers.
 *
 * Returns null for unknown or malformed ids. Throws when Open Library is
 * unreachable so the caller can tell "not found" from "temporarily
 * unavailable".
 */
export async function getWorkPage(workId: string, options: WorkPageOptions = {}): Promise<WorkPage | null> {
  if (!isWorkId(workId)) return null;
  const offset = Math.max(0, Math.floor(options.offset ?? 0));
  const fetched = await getWork(workId);
  if (!fetched) return null;
  // A checked first-publication year beats the catalogue's (ROADMAP 6.16 Schritt 2).
  const work = withCheckedYear(fetched);

  // Past the scan cap the answer is an empty page that says where it is,
  // not the last page under the cap wearing the wrong offset (ROADMAP 1.7).
  // One record is fetched so the source's total can still be reported.
  if (offset >= MAX_EDITIONS_SCANNED) {
    const probe = await getEditionsPage(workId, offset, 1);
    return { work, editions: [], covers: [], page: { offset, limit: OL_EDITIONS_PAGE, total: probe.size } };
  }

  const first = offset === 0;
  // Google Books runs on page 0 only, and only when the caller wants it: its
  // quota must not grow with the page count nor with the size of a result list.
  const askGoogle = first && (options.googleBooks ?? true);
  // Other records of the same book, beside the editions page so they add no
  // wait (ROADMAP 6.13). A failure means no siblings, never a failed page.
  const askSiblings = first && (options.siblings ?? true);
  // The work's own description: eagerly beside the editions page when the
  // switch says so, otherwise only after the page shows no edition has one.
  const descriptionPolicy = first ? (options.workDescription ?? workDescriptionPolicy()) : 'never';
  // A year from the checked file needs no second opinion, and no year has nothing to confirm.
  const askWikidata = first && !!options.firstYearCheck && work.firstPublishYearSource !== 'checked' && work.firstPublishYear !== undefined;
  const [page, gb, siblings, eagerDescription, secondYear] = await Promise.all([
    getEditionsPage(workId, offset, OL_EDITIONS_PAGE),
    askGoogle ? searchEditionCandidatesChecked(work.title, work.authors[0]) : Promise.resolve({ candidates: [], silent: false }),
    askSiblings
      ? searchSiblingWorks(work).then(cs => siblingsOf(work, cs), () => undefined)
      : Promise.resolve(undefined),
    descriptionPolicy === 'always' ? getWorkDescription(workId) : Promise.resolve(undefined),
    askWikidata ? getWikidataFirstYear(workId) : Promise.resolve<WikidataYear>({ kind: 'none' }),
  ]);
  const olEditions = parseEditions(page.entries, work);
  const cleanWork = withSecondSourceYear(first ? withoutTranslators(work, olEditions) : work, secondYear);

  const { editions, covers } = assembleEditions([
    ...olEditions,
    ...candidatesToSourceEditions(work, gb.candidates),
  ]);

  /*
    The fallback costs one Open Library request, and only when it buys a
    text: measured 2026-09-13, 132 of 134 published works carry one, so a
    page 0 without a Google blurb almost always gets a blurb this way. It
    runs after the page, not beside it, because "no edition has one" is only
    known then; a day's cache means the wait is paid once per work.
  */
  const haveBlurb = editions.some(e => !!e.description);
  const description = eagerDescription
    ?? (descriptionPolicy === 'fallback' && !haveBlurb ? await getWorkDescription(workId) : undefined);
  const describedWork = description
    ? { ...cleanWork, description: description.text, descriptionSource: description.source }
    : cleanWork;

  const result: WorkPage = {
    work: describedWork,
    editions,
    covers,
    page: {
      offset,
      limit: OL_EDITIONS_PAGE,
      total: page.size,
      nextOffset: nextOffsetFor(offset, page.entries.length, page.size, MAX_EDITIONS_SCANNED),
    },
  };
  if (siblings) result.siblings = siblings;
  if (askGoogle && gb.silent) result.googleSilent = true;

  if (options.signatures) {
    /*
      The built index first, and it is free: no image is fetched and nothing
      is decoded, because these signatures were computed before the deploy
      (E18). Only what the index does not know is hashed here.

      Measured 2026-09-09 on *Fahrenheit 451*, cold: hashing alone returned
      signatures for 63-79 % of a page's covers inside the 4 s budget, and a
      cover without a signature **cannot fold** — which is why the wall showed
      three copies of the same jacket on a first visit and folded them on the
      second. For a curated work the index closes that gap outright.
    */
    const known = indexSignatures(covers.map(c => c.id));
    const missing = covers.filter(c => !known.has(c.id));
    const hashed = missing.length > 0
      ? await hashCovers(missing, { deadlineMs: options.hashDeadlineMs ?? DEFAULT_HASH_DEADLINE_MS })
      : new Map();
    result.signatures = Object.fromEntries([...known, ...hashed]);
  }
  return result;
}

/**
 * The whole work: every page up to the cap, folded and grouped. Used by the
 * tests and available for a server render; the detail page loads pages
 * itself so it can show the first covers within a second (SPEC §9.3).
 */
/** A later page is worth a second attempt before the walk gives up. */
const PAGE_RETRY_DELAY_MS = 2_000;

/**
 * One retry for a later edition page, the server-side twin of the retry in
 * `useWorkPages` (ROADMAP 1.10).
 *
 * Measured in production 2026-09-09: *Brave New World* rendered its decade
 * page from **41 edition records instead of 130**, because the walk gave up
 * on the first page that did not answer — and `revalidate = 86400` then froze
 * that third of a book for a day. Open Library answers a slow editions
 * request past the 12 s timeout often enough from Frankfurt that one attempt
 * is not a measurement of anything.
 */
async function fetchPageWithRetry(
  workId: string,
  offset: number,
  options: WorkDetailOptions,
): Promise<WorkPage | null> {
  const ask = () => getWorkPage(workId, {
    offset, hashDeadlineMs: options.hashDeadlineMs, googleBooks: false,
  });
  try {
    return await ask();
  } catch {
    await new Promise(r => setTimeout(r, PAGE_RETRY_DELAY_MS));
    return ask();
  }
}

export async function getWorkDetail(workId: string, options: WorkDetailOptions = {}): Promise<WorkDetail | null> {
  const cap = options.maxEntries ?? MAX_EDITIONS_SCANNED;
  // One record only: the decade pages were built and thresholded on it, and
  // loading siblings here would move their counts (ROADMAP 6.13, 5.4a).
  const first = await getWorkPage(workId, {
    offset: 0, hashDeadlineMs: options.hashDeadlineMs, googleBooks: options.googleBooks, siblings: false,
  });
  if (!first) return null;

  const pages: WorkPage[] = [first];
  let complete = true;
  let next = first.page.nextOffset;
  while (next !== undefined && next < cap) {
    /*
      A later page that fails ends the walk with what has arrived, instead of
      throwing the whole work away. Measured 2026-09-09: the decade page
      answered 404 in production for a work whose wall renders fine, because
      one page in the middle timed out — the same lesson as the retry in 1.10,
      one level up.
    */
    let page: WorkPage | null;
    try {
      page = await fetchPageWithRetry(workId, next, options);
    } catch {
      complete = false;
      break;
    }
    if (!page) break;
    pages.push(page);
    next = page.page.nextOffset;
  }

  const editionsById = new Map<string, Edition>();
  const coversById = new Map<string, Cover>();
  for (const page of pages) {
    for (const edition of page.editions) if (!editionsById.has(edition.id)) editionsById.set(edition.id, edition);
    for (const cover of page.covers) {
      const existing = coversById.get(cover.id);
      if (!existing) coversById.set(cover.id, { ...cover, editionIds: [...cover.editionIds] });
      else for (const id of cover.editionIds) if (!existing.editionIds.includes(id)) existing.editionIds.push(id);
    }
  }
  const editions = Array.from(editionsById.values());
  const assembled = Array.from(coversById.values());

  // Same design, several scans: fold by perceptual hash within a time budget.
  const covers = options.dedupeCovers === false
    ? assembled
    : foldDuplicateCovers(assembled, await hashCovers(assembled, { deadlineMs: options.hashDeadlineMs }), editions);

  const groups = groupCoversByLanguage(covers, editions, options.preferredLanguage);
  return { work: first.work, editions, covers, groups, complete };
}
