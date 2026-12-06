/**
 * Which pages the sitemap offers, and with which date (ROADMAP 6.107 step 1;
 * Julian, 2026-10-10: „dann die sammlungen und einige der jahrzehnte seiten,
 * und erstmal keine buchseiten“). Pure.
 *
 * The research of 2026-10-10 (docs/seo-recherche-2026-10-10.md): Google rates
 * a young site as a whole, and many pages that mostly rearrange catalogue data
 * can weigh on it. Until then the sitemap pushed 500 book pages and 322 decade
 * pages beside ~60 collections, all with `lastmod` = now — which Google ignores
 * unless it is "consistently and verifiably" right, and Bing reads as wrong.
 *
 * Now: the collections (the site's own work), and the decade pages of works
 * that stand in a published collection **and** have at least DECADE_MIN_COVERS
 * covers — where a decade page has something to say. No book pages: they stay
 * reachable and linked, and a crawler finds them through the collections; the
 * sitemap just no longer pushes them. `lastmod` is the newest `addedAt` of a
 * collection's picks — the day it last grew — never the build's clock.
 */
import { coverPathSegment } from './coverurl';
export const DECADE_MIN_COVERS = 60;

/** Google reads at most this many images per address in a sitemap. */
export const MAX_SITEMAP_IMAGES = 1000;

/**
 * The address of a cover as the site serves it, for the image sitemap
 * (ROADMAP 6.107 Teil C): the collection's own file where it has one, else our
 * image route for the catalogue's cover (`/img/M/<id>`, what the tiles show),
 * never Open Library's host. Null for an id the route cannot serve.
 */
export function sitemapImage(siteUrl: string, cover: { coverId?: string; image?: string }): string | null {
  if (cover.image) return cover.image.startsWith('/') ? `${siteUrl}${cover.image}` : null;
  if (!cover.coverId || !/^(ol|gb):./.test(cover.coverId)) return null;
  return `${siteUrl}/img/M/${coverPathSegment(cover.coverId)}`;
}

/** Unique, servable, at most MAX_SITEMAP_IMAGES. */
export function sitemapImages(siteUrl: string, covers: ReadonlyArray<{ coverId?: string; image?: string }>): string[] {
  const out = new Set<string>();
  for (const c of covers) {
    if (out.size >= MAX_SITEMAP_IMAGES) break;
    const url = sitemapImage(siteUrl, c);
    if (url) out.add(url);
  }
  return [...out];
}

export interface PickDates { slug: string; addedAt: Array<string | undefined> }
export interface DecadePage { id: string; coverCount: number }

/** The day a collection last grew, `YYYY-MM-DD`, or undefined when no pick carries a date. */
export function lastGrown(addedAt: ReadonlyArray<string | undefined>): string | undefined {
  const days = addedAt.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}/.test(d)).map(d => d.slice(0, 10));
  return days.length ? days.sort().at(-1) : undefined;
}

/** Decade pages worth offering: their work is in a published collection and has enough covers. */
export function decadePagesToOffer(pages: readonly DecadePage[], worksInCollections: ReadonlySet<string>): DecadePage[] {
  return pages.filter(p => worksInCollections.has(p.id) && p.coverCount >= DECADE_MIN_COVERS);
}
