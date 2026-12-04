/**
 * The address an internal link uses to open a work's wall with one cover
 * selected (ROADMAP 6.107 Teil B, plan § 6.2).
 *
 * **The cover travels in the fragment, not the query.** Every tile on a decade
 * page, a collection and a reader's wall used to link `/book/<id>?cover=…`;
 * Google treated each as its own address, fetched it and only then followed
 * the canonical — 2,114 variants by 2026-11-22, crawl time the collections
 * never got. A fragment is not part of the address a crawler fetches, so
 * `/book/<id>#cover=…` is the canonical page itself.
 *
 * Inside the page the query stays the source of truth (SPEC F2.6): the book
 * page reads the fragment once and replaces it with `?cover=`
 * (`components/useCoverFromHash.ts`, used by `components/BookDetail.tsx`), so what a reader copies
 * from the address bar, and every `?cover=` link already shared, works as
 * before. Pure; client-safe.
 */

const PREFIX = '#cover=';

/** `/book/<workId>#cover=<coverId>`, keeping any query (`q`, …) before the fragment. */
export function coverHref(workId: string, coverId: string, query?: URLSearchParams | string): string {
  const qs = query ? (typeof query === 'string' ? query : query.toString()).replace(/^\?/, '') : '';
  return `/book/${workId}${qs ? `?${qs}` : ''}${coverFragment(coverId)}`;
}

/** `#cover=<coverId>`, for a link that stays on the page it is on. */
export function coverFragment(coverId: string): string {
  return `${PREFIX}${encodeURIComponent(coverId)}`;
}

/** The cover a fragment names, or null — `window.location.hash` goes in as it is. */
export function coverFromHash(hash: string | null | undefined): string | null {
  if (!hash || !hash.startsWith(PREFIX)) return null;
  const raw = hash.slice(PREFIX.length);
  if (!raw) return null;
  try {
    const id = decodeURIComponent(raw);
    return id.trim() ? id : null;
  } catch {
    return null;
  }
}
