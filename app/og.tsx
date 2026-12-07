import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { SITE_NAME, SITE_URL } from '@/lib/seo';
import { coverCdnOn, coverUrlFor, optimizedCoverSrc } from '@/lib/coverurl';
import { isHiddenCoverUrl } from '@/lib/hiddencovers';
import { SIDE_TEXT_GAP, WALL_BOX, WALL_GAP, WALL_MAX, wallLayout, type Tile } from '@/lib/ogwall';

/**
 * What the shared-link cards have in common (ROADMAP 6.61): the site's two
 * faces and its colours. `next/og` reads neither WOFF2 nor variable fonts, so
 * it takes the WOFF twins of the page's Xanh from `assets/fonts/` and static
 * WOFF copies of Jost from `assets/og/` (OFL, licences beside them). Latin
 * and Latin Extended only: a title in another script falls back to the
 * generator's default face, as every title did before.
 */

export const OG_SIZE = { width: 1200, height: 630 };

export const OG = {
  bg: '#131110',
  ink: '#f4f0e8',
  ink2: '#a8a09a',
  paper: '#f4f0e8',
  paperInk: '#1f1b18',
  paperInk2: '#746c62',
  accent: '#945138',
  accentDark: '#dbac94',
} as const;

type OgFont = { name: string; data: Buffer; weight: 400; style: 'normal' | 'italic' };

let fonts: Promise<OgFont[]> | null = null;

export function ogFonts(): Promise<OgFont[]> {
  fonts ??= Promise.all(
    ([
      ['Xanh', 'fonts/xanh-proportional-regular.woff', 'normal'],
      ['Xanh', 'fonts/xanh-proportional-italic.woff', 'italic'],
      ['Jost', 'og/jost-latin-400-normal.woff', 'normal'],
      ['Jost', 'og/jost-latin-ext-400-normal.woff', 'normal'],
    ] as const).map(async ([name, file, style]) => ({
      name,
      data: await readFile(join(process.cwd(), 'assets', file)),
      weight: 400 as const,
      style,
    })),
  );
  return fonts;
}

export const DISPLAY = { fontFamily: 'Xanh' } as const;
export const TEXT = { fontFamily: 'Jost' } as const;

/** Text in Xanh, as the page sets headings (SPEC §5). */
export function Display({ children, size, color, italic = false, lineHeight = 1.1 }: {
  children: string;
  size: number;
  color: string;
  italic?: boolean;
  lineHeight?: number;
}) {
  return (
    <div style={{ ...DISPLAY, display: 'flex', fontSize: size, color, lineHeight, fontStyle: italic ? 'italic' : 'normal' }}>
      {children}
    </div>
  );
}

/** The name as the header sets it: Xanh, italic, 0.01em of tracking (in px, which the generator is sure to read). */
export function Wordmark({ size, color }: { size: number; color: string }) {
  return (
    <div style={{ ...DISPLAY, display: 'flex', fontSize: size, color, lineHeight: 1.1, fontStyle: 'italic', letterSpacing: size * 0.01 }}>
      {SITE_NAME}
    </div>
  );
}

/**
 * Covers for a card, fetched here rather than by the generator: Open Library
 * answers an image through a redirect to archive.org, 0.5–1.7 s each
 * (measured 2026-09-29), and the generator left a tile empty when one was
 * slow — eleven of fourteen on the edition suhrkamp card. Each address gets
 * `timeoutMs`; a failure, a non-image or a placeholder under 1 KB is
 * skipped and the next candidate takes its place, so the card has no holes.
 * Returns data URLs, at most `want`, in the order of `urls`.
 */
export async function loadCovers(urls: string[], want: number, timeoutMs = 5000): Promise<string[]> {
  const one = async (url: string): Promise<string | null> => {
    try {
      // The optimizer keeps one copy per format, and browsers asked it for WebP: a request
      // without that Accept header misses the cached copy and goes to Open Library (2.18u).
      const optimizer = url.includes('/_next/image?');
      const res = await fetch(url, {
        signal: AbortSignal.timeout(timeoutMs),
        redirect: 'follow',
        ...(optimizer ? { headers: { accept: 'image/webp,image/*;q=0.8' } } : {}),
      });
      let type = res.headers.get('content-type') ?? '';
      if (!res.ok || !type.startsWith('image/')) return null;
      let bytes: Buffer = Buffer.from(await res.arrayBuffer());
      if (bytes.length < 1024) return null;
      // The card generator draws JPEG and PNG; anything else is turned into JPEG here.
      if (type !== 'image/jpeg' && type !== 'image/png') {
        bytes = await sharp(bytes).jpeg({ quality: 90 }).toBuffer();
        type = 'image/jpeg';
      }
      return `data:${type};base64,${bytes.toString('base64')}`;
    } catch {
      return null;
    }
  };
  // A cover taken off the site (2.18k) is not drawn into a card either.
  urls = urls.filter(url => !isHiddenCoverUrl(url));
  const out: string[] = [];
  // In batches of `want`: the first batch is usually enough, and the next
  // only asks for as many as are still missing.
  for (let i = 0; i < urls.length && out.length < want; ) {
    const batch = urls.slice(i, i + (want - out.length));
    i += batch.length;
    for (const img of await Promise.all(batch.map(one))) if (img) out.push(img);
  }
  return out.slice(0, want);
}

/** Quality of a card with covers as JPEG (ROADMAP 6.61, Julian 2026-09-29: „ja, mach jpg"). */
export const CARD_JPEG_QUALITY = 82;

/**
 * A card with covers, as JPEG. `next/og` writes PNG only, and a wall of
 * fourteen photographed covers came to 927 KB as PNG (Feminist Press,
 * measured in production 2026-09-29); the same picture is 122 KB at quality
 * 82. The site card stays PNG: it is flat colour and type, which PNG keeps
 * small and JPEG would smear.
 */
export async function asJpeg(card: Response, fine = false): Promise<Response> {
  const png = Buffer.from(await card.arrayBuffer());
  // `fine` is for a picture that is posted and compressed once more by the app that takes it: full colour
  // resolution, so that small type keeps its edges (at 4:2:0 coloured letters fray), and less loss.
  const jpeg = await sharp(png).jpeg(fine ? { quality: 92, chromaSubsampling: '4:4:4', mozjpeg: true } : { quality: CARD_JPEG_QUALITY, mozjpeg: true }).toBuffer();
  const headers = new Headers(card.headers);
  headers.set('content-type', 'image/jpeg');
  headers.delete('content-length');
  return new Response(new Uint8Array(jpeg), { status: card.status, headers });
}

const PAIR_TILE = { width: 320, height: 480 };

/**
 * Where a pairing card looks for one cover, in order: the site's own image
 * route, L then M, and Open Library's M directly. `/img/` is held 30 days at
 * Vercel's edge and falls back from L to M itself; the game's covers are
 * looked at all day, so they are usually there when archive.org is not —
 * which on 2026-10-06 it often was not, and WhatsApp showed no card at all
 * for a named pairing (Julian: „da wird gar keine karte geladen").
 */
export function pairCoverCandidates(coverId: string, origin = SITE_URL): string[] {
  const segment = coverId.replace(':', '-');
  // First the optimizer's copy of `/img/M`, the very address every page shows the cover
  // under (`optimizedCoverSrc`): Vercel's image cache keeps it across deploys, while a
  // deploy empties the edge cache of `/img` (2.18k). Measured 2026-12-04 (2.18u): with Open
  // Library down, a reader's collection showed all ten covers on its page and one on its card.
  const optimized = coverCdnOn() ? [`${origin}${optimizedCoverSrc(`/img/M/${segment}`, 'M')}`] : [];
  return [...optimized, `${origin}/img/L/${segment}`, `${origin}/img/M/${segment}`, coverUrlFor(coverId, 'M')].filter((u): u is string => !!u);
}

/** Per try, short: an app that reads a card gives up after a few seconds, and the card is drawn once a month after that. */
const PAIR_COVER_MS = [4000, 3000, 3000, 3000];

/**
 * The card of a pairing (ROADMAP 6.97, 6.98): two covers side by side and one
 * line under them — the game's own picture, which is why both the game and a
 * named pairing share it. A reader decides from the two pictures whether to
 * open the link, so the card has to be the covers themselves.
 *
 * `sides` holds, per cover, the addresses to try in order
 * (`pairCoverCandidates`). A cover that does not arrive leaves its place
 * empty rather than the card, because a posted link gets no second chance.
 *
 * **Held at the edge when both came** (2026-10-06): before, the card was
 * drawn anew on every request (`max-age=0`, a MISS each time), fetching two
 * large scans from archive.org while WhatsApp waited — and it does not wait
 * long. A card with a hole is held five minutes, so it is drawn again soon.
 */
export async function pairCard({ sides, line }: { sides: string[][]; line: string }): Promise<Response> {
  const covers = sides.length === 2 ? (await Promise.all(sides.map(firstCover))).filter((c): c is string => !!c) : [];
  const card = await pairCardImage(covers, line);
  card.headers.set('Cache-Control', covers.length === 2 ? 'public, max-age=3600, s-maxage=2592000' : 'public, max-age=0, s-maxage=300');
  return card;
}

async function firstCover(urls: string[]): Promise<string | null> {
  for (let i = 0; i < urls.length; i++) {
    const [got] = await loadCovers([urls[i]], 1, PAIR_COVER_MS[i] ?? 3000);
    if (got) return got;
  }
  return null;
}

async function pairCardImage(covers: string[], line: string): Promise<Response> {
  return asJpeg(new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
          background: OG.bg, padding: '40px 56px', justifyContent: 'space-between', alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', gap: 40, height: PAIR_TILE.height, alignItems: 'center' }}>
          {covers.map((url, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- next/og draws plain <img>
            <img key={i} src={url} alt="" width={PAIR_TILE.width} height={PAIR_TILE.height} style={{ objectFit: 'contain', borderRadius: 6 }} />
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <Display size={line.length > 44 ? 40 : 52} color={OG.ink}>{line}</Display>
          <div style={{ ...TEXT, fontSize: 26, color: OG.ink2 }}>·</div>
          <Wordmark size={26} color={OG.ink2} />
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await ogFonts() },
  ));
}

/**
 * Covers for a wall card, one per entry of `sets`: each set is the addresses
 * of one cover in the order to try them (`pairCoverCandidates`, or a single
 * address), each try with its own short budget. Sets are worked in batches of
 * as many as are still missing, in the wall's order, so a cover that fails
 * everywhere hands its place to the next set. At most `want`, as data URLs.
 *
 * Why (ROADMAP 2.18u, 2026-12-04): a reader's collection of ten was posted
 * on X and its card showed one cover. The wall fetched every cover straight
 * from Open Library and Google, and Open Library answers through archive.org,
 * which is often slow — the same fault that left the pairing card empty in
 * WhatsApp on 2026-10-06 (6.97). The site's own `/img/` route is held at the
 * edge and is warm for covers a reader has just chosen.
 */
export async function loadCoverSets(sets: string[][], want: number): Promise<string[]> {
  const out: string[] = [];
  for (let i = 0; i < sets.length && out.length < want; ) {
    const batch = sets.slice(i, i + (want - out.length));
    i += batch.length;
    // A single address keeps the 5 s that `loadCovers` gives it; a list gets the pairing budgets.
    const one = (set: string[]) => (set.length === 1 ? loadCovers(set, 1).then(([img]) => img ?? null) : firstCover(set));
    for (const img of await Promise.all(batch.map(one))) if (img) out.push(img);
  }
  return out.slice(0, want);
}

/**
 * The card of a wall of covers — a collection of ours (`/collections/<slug>`)
 * or a reader's (`/c/<id>`): up to fourteen covers that load, laid out by
 * `wallLayout` (`lib/ogwall.ts`) so that they fill the box above the title
 * whatever their number — fourteen as two rows of seven, fewer in columns of
 * one tall or two stacked covers, one or two beside the title (2.18v) — and
 * one line of facts. JPEG, like every card with covers. `coverSets` holds,
 * per cover in the wall's order, the addresses to try (see `loadCoverSets`);
 * up to twice the wall is enough to fill the holes. `null` when no cover
 * arrived: the route then shows the site card rather than a black box.
 */
export async function coverWallCard({ coverSets, title, facts }: { coverSets: string[][]; title: string; facts: string }): Promise<Response | null> {
  const covers = await loadCoverSets(coverSets.slice(0, WALL_MAX * 2), WALL_MAX);
  const layout = wallLayout(covers.length);
  if (!layout) return null;
  const tile = (url: string, t: Tile, key: number) => (
    // eslint-disable-next-line @next/next/no-img-element -- next/og draws plain <img>
    <img key={key} src={url} alt="" width={t.width} height={t.height} style={{ objectFit: 'cover', borderRadius: 5, background: '#26221f' }} />
  );
  const words = (titleSize: number, stacked = false) => (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <Display size={titleSize} color={OG.ink}>{title}</Display>
      {stacked ? (
        // Beside the covers the column is narrow: facts and name on lines of their own.
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 10 }}>
          <div style={{ ...TEXT, fontSize: 26, color: OG.ink2 }}>{facts}</div>
          <Wordmark size={26} color={OG.ink2} />
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 8 }}>
          <div style={{ ...TEXT, fontSize: 26, color: OG.ink2 }}>{`${facts} ·`}</div>
          <Wordmark size={26} color={OG.ink2} />
        </div>
      )}
    </div>
  );
  // One or two covers stand tall, the title beside them.
  if (layout.kind === 'side') {
    return asJpeg(new ImageResponse(
      (
        <div style={{ width: '100%', height: '100%', display: 'flex', background: OG.bg, padding: '40px 56px', gap: SIDE_TEXT_GAP, alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', gap: WALL_GAP, flexShrink: 0 }}>
            {covers.slice(0, layout.count).map((url, i) => tile(url, layout.tile, i))}
          </div>
          <div style={{ display: 'flex', flex: 1, paddingBottom: 6 }}>{words(layout.count === 1 ? 56 : 44, true)}</div>
        </div>
      ),
      { ...OG_SIZE, fonts: await ogFonts() },
    ));
  }
  return asJpeg(new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
          background: OG.bg, padding: '40px 56px', justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', width: WALL_BOX.width, height: WALL_BOX.height, justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: WALL_GAP }}>
            {layout.columns.map((col, c) => (
              <div key={c} style={{ display: 'flex', flexDirection: 'column', gap: WALL_GAP }}>
                {col.covers.map(i => tile(covers[i], col.kind === 'big' ? layout.big : layout.small, i))}
              </div>
            ))}
          </div>
        </div>
        {words(48)}
      </div>
    ),
    { ...OG_SIZE, fonts: await ogFonts() },
  ));
}
