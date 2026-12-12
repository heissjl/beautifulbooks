import { NextRequest, NextResponse } from 'next/server';
import { CACHE_FULL, CACHE_NONE, worksCacheControl } from '@/lib/cachepolicy';
import { askedFromOwnPage, selfNamedHeadless } from '@/lib/ownpage';
import { buyLinksFor, earningNow, titleSearchLinksFor, type Earning } from '@/lib/buylinks';
import { coverImages } from '@/lib/seo';
import { cookieValue, detectMarket, MARKET_KEY, type Market } from '@/lib/market';
import type { BuyLink, Cover, EditionView, Work } from '@/lib/model';
import type { ImageSignature } from '@/lib/imagesig';
import type { PageInfo } from '@/lib/pages';
import { OL_EDITIONS_PAGE } from '@/lib/sources/openlibrary';
import { catalogueBusyFor, isCatalogueBusy } from '@/lib/sources/olgate';
import { displayTitle } from '@/lib/normalize';
import { getWorkPage, isWorkId } from '@/lib/work';
import { MOSAIC_CANDIDATES, type SiblingWork } from '@/lib/works';
import { rateLimited } from '@/app/api/rate';
import { countGoogleStopsAfter } from '@/app/api/count';
import { measure } from '@/app/api/measure';

/**
 * Response of GET /api/works/[id] (SPEC §2.3: covers are the unit).
 *
 * One page of a work's editions. `work` and `market` come with every page so
 * a reload of a later page is self-contained; covers are *not* folded here,
 * because folding is only correct once the client has all the pages it is
 * going to get (SPEC §9.3 step 11). The signatures needed for that folding
 * ride along when `signatures=1` was asked for.
 */
export interface WorkPageResponse {
  work: Work;
  editions: EditionView[];
  covers: Cover[];
  signatures?: Record<string, ImageSignature>;
  page: PageInfo;
  /** Market the buy links were generated for (E9). */
  market: Market;
  /**
   * The market's own shops searched by the *work's* title — the row that
   * answers "I just want to read this book" when the printing on screen has
   * a foreign ISBN or none (ROADMAP 1.11, `lib/linkplan.ts`).
   *
   * Built here rather than in the browser for one reason: an affiliate tag
   * lives in a server-only variable, and a link that could earn must be able
   * to (Phase 4). A market switch rebuilds it in the browser from `earning`.
   */
  anyEditionLinks: BuyLink[];
  /**
   * Which shops earn in each market right now — names, never tags. With it the
   * browser rebuilds every shop link when the reader switches the market,
   * instead of loading the wall again (2026-10-06, `buyLinksIn`).
   */
  earning: Earning;
  /** Page 0: other records of the same book, to be walked with `?sibling=1` (ROADMAP 6.13). */
  siblings?: SiblingWork[];
}

/**
 * A search card's mosaic: a few covers of different editions (SPEC §9.3
 * step 14). Shares the cached page 0 with the detail page, so asking for it
 * also warms the page the reader is about to open.
 */
export interface WorkSummaryResponse {
  id: string;
  coverUrls: string[];
}

/** E9: explicit `?market=` or cookie, else the request's country, else Accept-Language. */
export function marketFromRequest(request: NextRequest): Market {
  return detectMarket({
    explicit: request.nextUrl.searchParams.get(MARKET_KEY) ?? cookieValue(request.headers.get('cookie'), MARKET_KEY),
    country: request.headers.get('x-vercel-ip-country'),
    acceptLanguage: request.headers.get('accept-language'),
  });
}

/**
 * Offsets are page-aligned; anything unusable is page 0. An offset past the
 * scan cap is *not* pulled back to the last page: `getWorkPage` answers it
 * with an empty page at that offset, so the reply reports what was asked
 * for rather than a page the caller already has (ROADMAP 1.7).
 */
export function offsetFromRequest(raw: string | null): number {
  const n = Number(raw ?? 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.floor(n / OL_EDITIONS_PAGE) * OL_EDITIONS_PAGE;
}

/**
 * GET /api/works/<OL work id>?offset=<0|100|…>&signatures=<0|1>&market=<us|uk|de>
 *
 * Open Library returns a work's editions 100 records at a time, newest record
 * first, so one page is never the whole story: the client keeps asking for
 * `page.nextOffset` until it is gone. `signatures=1` hashes this page's
 * covers so the client can fold duplicates across pages; without it the
 * response comes back as fast as Open Library answers, which is what the
 * loading scene needs.
 *
 * 400 malformed id, 404 unknown work, 503 Open Library unreachable.
 */
// An editions page has a 12 s cap and the hashing another 4 s (ROADMAP 2.1).
export const maxDuration = 30;

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  measure(request.nextUrl.searchParams.get('summary') === '1' ? 'works-summary' : 'works', request);
  // A self-named headless browser gets nothing, from nobody (2.18f, lib/ownpage.ts); never cached, the URL is a reader's too.
  if (selfNamedHeadless(request.headers)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404, headers: { 'Cache-Control': CACHE_NONE } });
  }
  countGoogleStopsAfter();
  const { id } = await context.params;
  if (!isWorkId(id)) {
    return NextResponse.json({ error: 'Malformed work id' }, { status: 400 });
  }
  const market = marketFromRequest(request);
  const offset = offsetFromRequest(request.nextUrl.searchParams.get('offset'));
  const signatures = request.nextUrl.searchParams.get('signatures') === '1';
  const summary = request.nextUrl.searchParams.get('summary') === '1';
  // Also what Julian's local Calibre app asks with (lab/calibre/catalogue.ts,
  // ROADMAP 5.16a): it wants the covers and nothing Google adds, so keep this
  // mode free of Google and of the `google` bucket.
  // A sibling's pages, walked for another work's wall (ROADMAP 6.13): Open
  // Library only. Its title may differ in form from the lead's, so a Google
  // search for it would be a second request that the cache cannot absorb.
  const sibling = request.nextUrl.searchParams.get('sibling') === '1';

  // Only a full page 0 asks Google; a mosaic, a sibling and every later page
  // do not, so they must not be charged against the shared quota bucket.
  // And only for a request from one of the site's own pages (2.18f, lib/ownpage.ts): a script calling the
  // API directly gets page 0 from Open Library alone, cached a minute, and spends no Google request.
  const ownPage = askedFromOwnPage(request.headers);
  const wouldAskGoogle = !summary && !sibling && offset === 0;
  const spendsGoogle = wouldAskGoogle && ownPage;
  const googleWithheld = wouldAskGoogle && !ownPage;
  const limited = spendsGoogle ? rateLimited(request, 'works', 'google') : rateLimited(request, 'works');
  if (limited) return limited;

  try {
    const page = await getWorkPage(id, {
      offset: summary ? 0 : offset,
      signatures: summary ? false : signatures,
      // A mosaic never spends a Google request (SPEC §8.7, measured 2026-09-07).
      googleBooks: !summary && !sibling && ownPage,
      siblings: !summary && !sibling,
    });
    if (!page) {
      return NextResponse.json({ error: 'Work not found' }, { status: 404 });
    }

    if (summary) {
      /*
        One cover per printing, so a mosaic shows four books rather than four
        scans of one. The images are not compared — hashing a whole result
        page of cards would cost more than the mosaic is worth — so the test
        is the metadata: publisher and year, falling back to the edition
        record. Deduplicating by edition alone was not enough: two records of
        the same Spanish printing put the same picture on a card twice
        (2026-09-07). The same rule picks the covers for a shared link.
      */
      // Eight, not four: the card drops repeats by image and fills from the
      // rest (ROADMAP 6.34).
      const coverUrls = coverImages(page.covers, MOSAIC_CANDIDATES, page.editions);
      const body: WorkSummaryResponse = { id, coverUrls };
      return NextResponse.json(body, {
        headers: { 'Cache-Control': CACHE_FULL },
      });
    }
    const body: WorkPageResponse = {
      work: page.work,
      editions: page.editions.map(e => ({ ...e, buyLinks: buyLinksFor(e, market) })),
      covers: page.covers,
      signatures: page.signatures,
      page: page.page,
      market,
      anyEditionLinks: titleSearchLinksFor({ title: displayTitle(page.work.title), author: page.work.authors[0] }, market),
      earning: earningNow(),
      siblings: page.siblings,
    };
    return NextResponse.json(body, {
      // Varies by market, so shared caches must key on the cookie and country too.
      headers: {
        // A minute when Google was silent on page 0, a day otherwise (ROADMAP 2.18e, lib/cachepolicy.ts).
        'Cache-Control': worksCacheControl(googleWithheld ? { googleSilent: true } : page),
        Vary: 'Cookie, X-Vercel-IP-Country, Accept-Language',
      },
    });
  } catch (err) {
    // While the catalogue gate waits out a refusal, say how long (ROADMAP 2.18e); the page's wording stays the same.
    const busy = isCatalogueBusy(err) ? { 'Retry-After': String(Math.ceil(catalogueBusyFor() / 1000) || 1) } : undefined;
    return NextResponse.json({ error: 'Book data source unavailable, try again shortly' }, { status: 503, headers: busy });
  }
}
