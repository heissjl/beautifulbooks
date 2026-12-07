import SiteCard from '@/app/opengraph-image';
import { asJpeg, coverWallCard, pairCoverCandidates } from '@/app/og';
import { isWallId, tileCoverId, visibleTiles } from '@/lib/walls/model';
import { wallStoreFromEnv } from '@/lib/walls/store';
import { wallsEnabled } from '@/lib/walls/switch';
import { measure } from '@/app/api/measure';

/**
 * The card of a reader's shared collection (ROADMAP 6.61, 5.13a; Julian
 * 2026-09-29: „für geteilte User-Collections soll auch eine Vorschaukarte
 * kommen").
 *
 * The same wall as a collection of ours (`coverWallCard`): the reader's
 * covers in their order, their title, and the name they chose to show, if
 * any — nothing the page itself does not show, and never anything about the
 * owner beyond that name (E22). A collection Julian or reports took down,
 * an empty one, a switched-off feature or a silent store gets the site card.
 *
 * Built on request and kept five minutes (2.18u, 2026-12-04; an hour
 * before): a reader's collection changes while it is being made, and a link
 * is often pasted into a post right after the last cover went in — X fetches
 * the card then and keeps its copy for days, so a card drawn a minute too
 * early, or with a cover that did not arrive, must not be held for long. The
 * covers come from the edge-held `/img/` route, so drawing it again is cheap.
 */
export const revalidate = 300;
export const alt = 'A collection of covers';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/jpeg';

/** A reader's title as the card can hold it: two lines at most. */
function cardTitle(title: string): string {
  const t = title.trim();
  return t.length > 70 ? `${t.slice(0, 69).trimEnd()}…` : t;
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  measure('og');
  const { id } = await params;
  const store = wallsEnabled() && isWallId(id) ? wallStoreFromEnv() : null;
  const wall = store ? await store.get(id).catch(() => null) : null;
  const tiles = wall ? visibleTiles(wall.tiles) : [];
  if (!wall || wall.hiddenBy || tiles.length === 0) return asJpeg(await SiteCard());

  // Through the site's image route first, which is warm for covers the reader has just chosen (2.18u).
  const coverSets = tiles.map(t => pairCoverCandidates(tileCoverId(t)));
  const count = `${tiles.length} ${tiles.length === 1 ? 'cover' : 'covers'}`;
  const card = await coverWallCard({
    coverSets,
    title: cardTitle(wall.title),
    facts: wall.by ? `${count}, collected by ${wall.by}` : count,
  });
  // No cover arrived: the site card, not a black box with a title (2.18v).
  return card ?? asJpeg(await SiteCard());
}
