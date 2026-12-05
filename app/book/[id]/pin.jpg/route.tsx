import { NextRequest, NextResponse } from 'next/server';
import { measure } from '@/app/api/measure';
import { rateLimited } from '@/app/api/rate';
import { pinPicture } from '@/app/pin';
import { indexSignatures } from '@/lib/coverindex';
import { parsePinFirst, parsePinWithout } from '@/lib/pins';
import { authorLine, coverImages } from '@/lib/seo';
import { getWorkPage, isWorkId } from '@/lib/work';
import { foldDuplicateCovers } from '@/lib/works';

/**
 * GET /book/<id>/pin.jpg — the Pinterest pin of a work (ROADMAP 5.5a): title,
 * author and nine of its covers, 1000 × 1500.
 *
 * Page 0 of the work, the way the link card takes it: **never Google Books**
 * (`googleBooks: false`; CLAUDE.md names the two places Google is called,
 * and a picture is not one), no sibling search, no description. The covers
 * are folded from the built index (free, on disk, as the decade page does)
 * so that nine tiles show nine jackets, and `coverImages` keeps one per
 * printing. Up to eighteen candidates for nine tiles.
 *
 * A static segment, so it wins over `cover/` and `decades/`; the extension
 * keeps the language proxy away. Open to crawlers in robots.txt (`PIN_IMAGES`).
 *
 * `?without=ol:1,ol:2` leaves those covers out (the keys the picture names in
 * `X-Pin-Tiles`), and the next candidates take their places — how a cover
 * Julian strikes in the Cockpit is swapped (2026-12-03). `?first=` puts the
 * covers named first, in that order.
 */
export const maxDuration = 30;

/** Catalogue pages read past the first when it holds too few covers. */
const EXTRA_PAGES = 2;

const NOT_FOUND = { status: 404, headers: { 'Cache-Control': 'no-store' } };

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const limited = rateLimited(request, 'pin');
  if (limited) return limited;
  measure('og', request);
  const { id } = await params;
  if (!isWorkId(id)) return NextResponse.json({ error: 'No such book' }, NOT_FOUND);

  let page;
  try {
    page = await getWorkPage(id, { offset: 0, googleBooks: false, siblings: false, workDescription: 'never' });
  } catch {
    // A failure is never a finding (N12): the catalogue did not answer, so there is no picture now — and nothing to cache.
    return NextResponse.json({ error: 'The catalogue did not answer' }, { status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '60' } });
  }
  if (!page) return NextResponse.json({ error: 'No such book' }, NOT_FOUND);

  const without = parsePinWithout(request.nextUrl.searchParams.get('without'));
  const wanted = 18 + without.size;
  // A work whose first catalogue page holds few covers (Metamorphosis: 3, Jane Eyre: 5 on 2026-12-03) left holes in its
  // pin; up to two more pages are read for candidates, never Google. A later page that fails keeps what came.
  let covers = page.covers;
  let editions = page.editions;
  let next = page.page.nextOffset;
  for (let more = 0; more < EXTRA_PAGES && next !== undefined && covers.length < wanted; more++) {
    const later = await getWorkPage(id, { offset: next, googleBooks: false, siblings: false, workDescription: 'never' }).catch(() => null);
    if (!later) break;
    covers = [...covers, ...later.covers];
    editions = [...editions, ...later.editions];
    next = later.page.nextOffset;
  }
  const folded = foldDuplicateCovers(covers, indexSignatures(covers.map(c => c.id)), editions);
  const urls = coverImages(folded, wanted, editions);
  return pinPicture({ title: page.work.title, line: authorLine(page.work.authors), covers: urls.map(url => ({ url })), seed: page.work.id, distinctArtwork: true, without, first: parsePinFirst(request.nextUrl.searchParams.get('first')), evenLight: request.nextUrl.searchParams.get('even') === '1' });
}
