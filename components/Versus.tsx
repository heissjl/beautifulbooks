'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import AddToWall from '@/components/AddToWall';
import Link from '@/components/Link';
import ShareMenu from '@/components/ShareMenu';
import { useT } from '@/components/i18n';
import type { Translate } from '@/lib/i18n/translate';

/**
 * The cover game's playing field (ROADMAP 5.8a): two covers, one click.
 *
 * Title and author stand under each cover since 2026-09-11 (Julian: "wir
 * müssen noch titel und autor anzeigen"); the line under the heading asks to
 * judge the cover anyway. The image is fitted, never cropped, because a crop
 * changes the verdict. Which cover lands on which side is the server's coin
 * toss (`nextPair`). After a pick, a link leads to the book page with that
 * cover selected: someone who finds it beautiful enough may want to buy it.
 * Under each cover, beside its share button, a second link opens the book's
 * whole wall — the game shows one edition, the wall shows what else exists.
 * Both open a new tab, so a game in progress survives the detour.
 *
 * Loading follows the rule of this codebase: the state belongs to a request
 * number, and "loading" is simply the latest answer not being for the latest
 * request. A vote, a skip or a retry bumps the number.
 *
 * **Between two pairs, the stamp** (variant A, chosen by Julian 2026-09-11).
 * The chosen cover lifts with a ring and the other fades; then the pair slides
 * out and the next slides in. **The next two pairs are asked for while this one
 * is looked at** (`AHEAD`), images included, so the stamp lasts its `STAMP_MS` and not the
 * time archive.org takes: on a phone the first version froze for 1.9 s after
 * every tap while it only then fetched the next pair. `prefers-reduced-motion`
 * keeps the order and drops the movement.
 *
 * **What this player saw lately goes with every request** (`seen`, the last
 * `RECENT` covers), so no cover comes back within a few pairs. The list lives
 * here, in the browser; the server keeps nothing about the player (N11).
 */
interface Side {
  id: string;
  workId: string;
  src: string;
  title: string;
  author: string;
  href: string;
}

export interface Pair {
  pool: string;
  store: 'memory' | 'upstash' | 'redis';
  /** Null on the pairs that come with the page, before the store was asked. */
  votes: number | null;
  covers: number;
  a: Side;
  b: Side;
  token: string;
}

interface Chosen {
  id: string;
  workId: string;
  title: string;
  author: string;
  href: string;
}

type Answer = { pair: Pair } | { done: true } | { failure: string };
type Loaded = Answer & { request: number };

/** The pair on its way out: which cover was chosen (none for a skip), and whether it is sliding yet. */
interface Leaving {
  pair: Pair;
  winner: string | null;
  out: boolean;
}

const STAMP_MS = 260;
const OUT_MS = 200;
const PRELOAD_CAP_MS = 2500;
/** Covers kept out of the next pair: the last 50 pairs. */
const RECENT = 100;


async function failureText(res: Response, t: Translate): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string };
    if (body.error) return t(body.error);
  } catch {
    // no JSON body: the status says what it can
  }
  return res.status === 429 ? t('Too many clicks at once. Give it a few seconds.') : t('The game did not answer ({status}).', { status: String(res.status) });
}

function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const pause = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

/** Resolves when the image is in the cache, failed, or took too long; the tile handles the rest. */
function preload(src: string): Promise<void> {
  return new Promise(resolve => {
    const img = new window.Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
    setTimeout(resolve, PRELOAD_CAP_MS);
  });
}

/** One pair, its two images already on their way into the cache. Never rejects. */
async function fetchPair(seen: readonly string[], t: Translate): Promise<Answer> {
  const params = new URLSearchParams();
  if (seen.length >= 2) params.set('last', seen.slice(-2).join(','));
  if (seen.length > 0) params.set('seen', seen.join(','));
  const query = params.toString();
  try {
    const res = await fetch(`/api/versus/pair${query ? `?${query}` : ''}`, { cache: 'no-store' });
    if (!res.ok) return { failure: await failureText(res, t) };
    const body = (await res.json()) as Pair | { done: true };
    if ('done' in body) return { done: true };
    await Promise.all([preload(body.a.src), preload(body.b.src)]);
    return { pair: body };
  } catch {
    return { failure: t('The game could not reach the site. Check the connection and try again.') };
  }
}

const withSeen = (seen: readonly string[], pair: Pair) => [...seen, pair.a.id, pair.b.id].slice(-RECENT);

/** Pairs kept ready behind the one on screen (Julian, 2026-09-11: "die nächsten 2 paare sollen auch immer schon vorgeladen werden"). */
const AHEAD = 2;

/**
 * Makes sure the pair for `seen` is on its way, and after it the ones behind it, each asked for
 * with the covers of the one before counted as seen — so they are asked for one after another,
 * never at once. Every pair is still asked for exactly once; only earlier.
 */
function askAhead(cache: Map<string, Promise<Answer>>, seen: readonly string[], depth: number, t: Translate) {
  const key = seen.join(',');
  let answer = cache.get(key);
  if (!answer) {
    answer = fetchPair(seen, t);
    cache.set(key, answer);
  }
  if (depth > 1) {
    void answer.then(result => {
      if ('pair' in result) askAhead(cache, withSeen(seen, result.pair), depth - 1, t);
    });
  }
}

/**
 * The pairs that came with the page (Julian, 2026-09-25: „have a set of preloaded pairs ready"),
 * put into the cache under the `seen` lists the game will ask with — so the first ones show at
 * once and the server is asked only from the pair after them.
 *
 * They carry no images: `askAhead` finds them here and never calls `fetchPair`, which is what
 * fetches the two pictures. That is `usePreloadSeeded`'s job (ROADMAP 6.82).
 */
function seeded(pairs: readonly Pair[]): Map<string, Promise<Answer>> {
  const cache = new Map<string, Promise<Answer>>();
  let seen: readonly string[] = [];
  for (const pair of pairs) {
    cache.set(seen.join(','), Promise.resolve({ pair }));
    seen = withSeen(seen, pair);
  }
  return cache;
}

/**
 * The images of the pairs that came with the page (ROADMAP 6.82).
 *
 * Only the first pair's two covers are in the page's `preload` hints, and the seeded pairs skip
 * `fetchPair`, so pairs two and three used to start loading their pictures at the moment they
 * appeared: measured on 2026-10-01, a cover that no edge holds yet takes 1.2 to 2.3 s, against
 * 0.37 s once it is cached. That was a second of emptiness after each of the first two clicks.
 *
 * One pair after another, both of its covers at once: the browser has the first pair's images
 * from the page's own hints, so the chain spends its bandwidth on what comes next, in the order
 * it will be needed. In an effect, because `preload` needs a browser, and once, because a second
 * run would build Images for pictures already on their way.
 */
function usePreloadSeeded(pairs: readonly Pair[]) {
  const started = useRef(false);
  useEffect(() => {
    if (started.current || pairs.length === 0) return;
    started.current = true;
    void pairs.reduce(
      (before, pair) => before.then(() => Promise.all([preload(pair.a.src), preload(pair.b.src)]).then(() => undefined)),
      Promise.resolve(),
    );
  }, [pairs]);
}

export default function Versus({ initialPairs = [], walls = false }: { initialPairs?: Pair[]; walls?: boolean }) {
  const t = useT();
  const [request, setRequest] = useState(0);
  /*
    The pair the reader just judged, kept until the next vote (ROADMAP 6.72 (3),
    Julian 2026-10-18: a strip "last pair" rather than a button on the pair
    sliding out). "Add to collection" sits here and nowhere near the two cards
    on screen: a way to keep a cover must not weigh on the choice between them.
  */
  const [lastPair, setLastPair] = useState<Pair | null>(null);
  const [seen, setSeen] = useState<readonly string[]>([]);
  /*
    The first pair that came with the page is on screen from the first render (6.82a), so the
    server's HTML carries its two pictures and the browser asks for them while it reads the page.
    It used to wait for the effect below, after hydration: measured 2026-12-04, the covers were
    first asked for at 1.0 s on a page that had arrived in 0.14 s. The effect then finds the same
    pair in the seeded cache and sets it again, which changes nothing on screen.
  */
  const [loaded, setLoaded] = useState<Loaded | null>(() => (initialPairs[0] ? { pair: initialPairs[0], request: 0 } : null));
  const [sending, setSending] = useState(false);
  const [leaving, setLeaving] = useState<Leaving | null>(null);
  const [lastPick, setLastPick] = useState<(Chosen & { src: string }) | null>(null);
  /** When the stamp may end; 0 when no pair is leaving. Read only in callbacks. */
  const holdUntil = useRef(0);
  /** The pairs behind the one on screen, asked for early. Keyed by the `seen` list each was asked with. */
  const ahead = useRef(seeded(initialPairs));
  usePreloadSeeded(initialPairs);

  useEffect(() => {
    let cancelled = false;
    const key = seen.join(',');
    const cache = ahead.current;
    const answer = cache.get(key) ?? fetchPair(seen, t);
    const hold = holdUntil.current;
    answer.then(async result => {
      await pause(Math.max(0, hold - Date.now()));
      if (cancelled) return;
      if ('pair' in result && hold > 0 && !reducedMotion()) {
        setLeaving(l => (l ? { ...l, out: true } : l));
        await pause(OUT_MS);
        if (cancelled) return;
      }
      holdUntil.current = 0;
      cache.delete(key);
      setLeaving(null);
      setLoaded({ ...result, request });
      if ('pair' in result) askAhead(cache, withSeen(seen, result.pair), AHEAD, t);
    });
    return () => {
      cancelled = true;
    };
  }, [request, seen, t]);

  const current = loaded?.request === request ? loaded : null;
  const pair = current && 'pair' in current ? current.pair : null;

  const next = useCallback((shown: Pair | null) => {
    if (shown) setSeen(s => withSeen(s, shown));
    else ahead.current.clear(); // a retry asks afresh
    setRequest(r => r + 1);
  }, []);

  /** Starts the stamp on the pair on screen; `winner` null is a skip, which only slides. */
  const leave = useCallback((shown: Pair, winner: string | null) => {
    holdUntil.current = Date.now() + (winner && !reducedMotion() ? STAMP_MS : 0);
    setLeaving({ pair: shown, winner, out: false });
  }, []);

  const skip = useCallback((shown: Pair) => {
    leave(shown, null);
    next(shown);
  }, [leave, next]);

  const send = useCallback(async (path: string, body: Record<string, string>, winner: Side | null) => {
    if (!pair || sending || leaving) return;
    leave(pair, winner?.id ?? null);
    setSending(true);
    try {
      const res = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ a: pair.a.id, b: pair.b.id, token: pair.token, ...body }),
      });
      // 409 is a pair already used — a double click. The next pair is the right answer to it.
      if (!res.ok && res.status !== 409) {
        const failure = await failureText(res, t);
        holdUntil.current = 0;
        setLeaving(null);
        setLoaded({ request, failure });
        return;
      }
      if (res.ok && winner) {
        const { chosen } = (await res.json()) as { chosen?: Chosen | null };
        if (chosen) setLastPick({ ...chosen, src: winner.src });
        setLastPair(pair);
      }
      next(pair);
    } catch {
      holdUntil.current = 0;
      setLeaving(null);
      setLoaded({ request, failure: t('The game could not reach the site. Check the connection and try again.') });
    } finally {
      setSending(false);
    }
  }, [pair, sending, leaving, request, leave, next, t]);

  const vote = useCallback((winner: Side) => send('/api/versus/vote', { winner: winner.id }, winner), [send]);
  const report = useCallback((side: Side) => send('/api/versus/flag', { id: side.id, reason: 'reported' }, null), [send]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea')) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowDown') return;
      // The arrows are the game's keys, never a scroll — also while a pair is leaving (Julian, 2026-09-26).
      e.preventDefault();
      if (!pair || leaving) return;
      if (e.key === 'ArrowLeft') vote(pair.a);
      else if (e.key === 'ArrowRight') vote(pair.b);
      else if (e.key === 'ArrowDown') skip(pair);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pair, leaving, vote, skip]);

  // The leaving pair stays on screen, stamped, until the next one is ready.
  const shown = pair ?? leaving?.pair ?? null;
  const stamp = leaving && leaving.pair === shown ? leaving : null;
  const busy = sending || leaving !== null;

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h1 className="text-3xl leading-tight text-ink [text-wrap:balance] sm:text-4xl">{t('Which cover would you rather look at?')}</h1>
        {/* `hit` (6.92): measured 2026-10-18 the link was 20 px tall and a tap 2 px beside it pressed nothing (ROADMAP 6.63 a). */}
        <Link href="/versus/board" className="hit text-sm text-accent underline underline-offset-4">{t('Standings')}</Link>
      </div>
      <p className="mt-2 text-[15px] text-ink-2">{t('Judge the cover, not the book!')}</p>
      <p className="mt-1 text-sm tabular-nums text-ink-3" aria-live="polite">
        {shown
          ? shown.votes === null
            ? t('{n} covers', { n: shown.covers })
            : shown.votes === 1 ? t('{covers} covers, 1 vote so far.', { covers: shown.covers }) : t('{covers} covers, {votes} votes so far.', { votes: shown.votes, covers: shown.covers })
          : ' '}
        {/* Sentences, not a chain of dots (6.110d). */}
        {shown?.store === 'memory' ? ` ${t('Development: votes live in memory.')}` : ''}
      </p>

      {current && 'failure' in current ? (
        <div className="mt-10 max-w-prose">
          <p className="text-[15px] leading-relaxed text-ink-2">{current.failure}</p>
          <button type="button" onClick={() => next(null)} className="btn btn-accent mt-5">{t('Try again')}</button>
        </div>
      ) : current && 'done' in current ? (
        <p className="mt-10 text-[15px] text-ink-2">{t('Too few covers are left to make a pair.')}</p>
      ) : (
        <>
          {/*
            Clipped sideways: a pair sliding in from the right must not widen the page. On a phone the
            first version grew it from 375 to 395 px for every new pair, and the page shook. The padding
            leaves room for the ring of the chosen cover; overflow-y stays visible for its lift.
          */}
          <div className="-mx-3 mt-3 overflow-x-clip px-3 pt-3">
            <div className="grid grid-cols-2 gap-3 sm:gap-6">
              {(shown ? [shown.a, shown.b] : [null, null]).map((side, i) => {
                const won = stamp?.winner === side?.id;
                const lost = Boolean(stamp?.winner) && !won;
                return (
                  <div
                    key={side?.id ?? `waiting-${i}`}
                    className={`versus-in flex min-w-0 flex-col items-center gap-2 transition-all duration-200 ease-in ${stamp?.out ? '-translate-x-9 opacity-0' : ''}`}
                  >
                    <button
                      type="button"
                      disabled={!side || busy}
                      onClick={() => side && vote(side)}
                      aria-label={i === 0 ? t('Choose the left cover') : t('Choose the right cover')}
                      className={`group relative block aspect-[2/3] w-full overflow-hidden rounded-card bg-surface shadow-sm transition-all duration-[260ms] ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:cursor-default [@media(hover:hover)]:enabled:hover:-translate-y-0.5 motion-reduce:enabled:hover:translate-y-0 ${
                        won ? '-translate-y-2 scale-[1.04] ring-4 ring-accent ring-offset-4 ring-offset-bg motion-reduce:translate-y-0 motion-reduce:scale-100' : ''
                      } ${lost ? 'scale-95 opacity-25 motion-reduce:scale-100' : ''}`}
                    >
                      {side ? (
                        /*
                          A plain img, not next/image (6.82a): with `unoptimized`, next/image appends
                          `dpl=<deployment>` to every local address, so the browser's preload (which asks
                          for `src` as it is) and the tile fetched each cover twice. (Vercel's image cache
                          ignores `dpl`, measured 2026-12-04; the browser's cache does not.)
                        */
                        // eslint-disable-next-line @next/next/no-img-element -- see above: the address must stay the one preloaded
                        <img
                          src={side.src}
                          alt=""
                          fetchPriority="high"
                          decoding="async"
                          className="absolute inset-0 h-full w-full object-contain"
                          // An image that will not load cannot be judged. It is skipped for this player only:
                          // archive.org stalls now and then, and a stall must not take a cover out for everyone.
                          onError={() => shown && !leaving && skip(shown)}
                          // The first pair is in the server's HTML: a picture that failed before hydration
                          // fired its error before React listened. A callback ref sees it once mounted.
                          ref={el => {
                            if (el?.complete && el.naturalWidth === 0 && el.getAttribute('src') && shown && !leaving) skip(shown);
                          }}
                        />
                      ) : (
                        <span className="absolute inset-0 animate-pulse bg-surface-2" aria-hidden="true" />
                      )}
                    </button>
                    {/*
                      The author sits right under the title (Julian, 2026-09-25: „bring the author name closer to the
                      title and then instead have the gap above the buttons"). The block, not the title, keeps room
                      for a two-line title, so both columns stay level and a short title leaves its space below.
                    */}
                    <div className="min-h-[3.6rem] w-full min-w-0 text-center">
                      <p className="line-clamp-2 text-[13px] leading-snug text-ink">{side?.title ?? ' '}</p>
                      <p className="truncate text-xs leading-snug text-ink-3">{side?.author || ' '}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {/*
            One share button under each cover, for the one that is funny-ugly (Julian, 2026-09-11). Outside the
            clipped area above, or the panel would be cut off; the left one opens to the right so it stays on a
            phone screen. It passes on the book page with this cover selected, whose preview is the cover itself.

            Beside it, the way to the whole wall (Julian, 2026-09-23: „ich will einen direkten link zur cover wall
            eines buches, dessen ausgabe angezeigt wird"). Here rather than on the title, because a link under the
            cover must be found without hovering — a phone has no hover — and because this row is already the row
            of things that lead away from the game. A new tab, so a game in progress is never lost.
          */}
          {shown && (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-6">
              {[shown.a, shown.b].map((side, i) =>
                side.workId ? (
                  // Stacked on a phone: "Share this cover" beside "Find all covers" took three lines in German in a 173 px half (2026-10-06).
                  <div key={side.id} className="flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-3">
                    <ShareMenu
                      workId={side.workId}
                      coverId={side.id}
                      title={side.title}
                      author={side.author}
                      compact
                      align={i === 0 ? 'left' : 'right'}
                      // Julian, 2026-10-06: „ändere die linktitel von "Share" auf "Share this cover" und von "all covers" auf "Find all covers"".
                      label={t('Share this cover')}
                      text={t('Beautiful or ugly? {book}', { book: side.author ? t('{title} by {author}', { title: side.title, author: side.author }) : side.title })}
                    />
                    <Link
                      href={`/book/${side.workId}`}
                      target="_blank"
                      rel="noopener"
                      aria-label={t('All covers of {title}', { title: side.title })}
                      className="whitespace-nowrap text-xs text-ink-3 underline underline-offset-2 hover:text-accent"
                    >
                      {t('Find all covers')}
                    </Link>
                  </div>
                ) : (
                  <div key={side.id} />
                ),
              )}
            </div>
          )}
          {/* Directly under the pair (ROADMAP 6.66): the keys belong to what is being looked at. */}
          <p className="mt-3 hidden text-center text-xs text-ink-3 [@media(hover:hover)]:block">{t('← and → choose, ↓ skips.')}</p>
          <div className="mt-6 flex flex-col items-center gap-3">
            <button type="button" disabled={!pair || busy} onClick={() => pair && skip(pair)} className="btn">
              {t('Can’t decide')}
            </button>
            <p className="text-xs text-ink-3">
              {t('Not a cover?')}{' '}
              <button type="button" disabled={!pair || busy} onClick={() => pair && report(pair.a)} className="underline underline-offset-2 hover:text-ink-2 disabled:opacity-50">
                {t('Report the left one')}
              </button>
              {` ${t('or')} `}
              <button type="button" disabled={!pair || busy} onClick={() => pair && report(pair.b)} className="underline underline-offset-2 hover:text-ink-2 disabled:opacity-50">
                {t('the right one')}
              </button>
              .
            </p>
            {lastPick && (
              <div className="flex max-w-md items-center gap-3 rounded-card border border-line px-3 py-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- the address the tile above already loaded (6.82a) */}
                <img src={lastPick.src} alt="" width={28} height={42} className="h-[42px] w-[28px] shrink-0 object-contain" />
                <p className="min-w-0 text-[13px] leading-snug text-ink-2" aria-live="polite">
                  {/* What the vote did, in words that are true for every vote: no figure for this pair, which has hardly ever been played (ROADMAP 6.66). */}
                  <span className="block text-ink">{t('Counted: one vote for this cover in the standings.')}</span>
                  {t('Your last pick:')} <span className="text-ink">{lastPick.title}</span>
                  {lastPick.author ? ` ${t('by {author}', { author: lastPick.author })}` : ''}.{' '}
                  <Link href={lastPick.href} target="_blank" rel="noopener" className="whitespace-nowrap text-accent underline underline-offset-2">
                    {t('See this edition')}
                  </Link>
                  {lastPick.workId ? (
                    <>
                      {` ${t('or')} `}
                      <Link href={`/book/${lastPick.workId}`} target="_blank" rel="noopener" className="whitespace-nowrap text-accent underline underline-offset-2">
                        {t('all its covers')}
                      </Link>
                    </>
                  ) : null}
                  .
                </p>
              </div>
            )}
            {/* Only with collections on (WALLS), and only once a vote has been counted: the covers on screen stay free of it. */}
            {walls && lastPair && (
              <div className="w-full max-w-md rounded-card border border-line px-3 py-2">
                <p className="text-xs text-ink-3">{t('Your last pair — keep one in a collection:')}</p>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  {[lastPair.a, lastPair.b].map(side => (
                    <div key={side.id} className="flex min-w-0 items-center gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element -- the address the tile above already loaded (6.82a) */}
                      <img src={side.src} alt="" width={28} height={42} className="h-[42px] w-[28px] shrink-0 object-contain" />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] leading-snug text-ink" title={side.title}>{side.title}</p>
                        {side.workId && (
                          // A pool cover is an Open Library scan; one with a picture of its own has no stored id and AddToWall renders nothing.
                          <AddToWall
                            workId={side.workId}
                            title={side.title}
                            author={side.author || undefined}
                            cover={{ id: side.id, url: side.src, source: 'openlibrary', editionIds: [] }}
                            editions={[]}
                            compact
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
