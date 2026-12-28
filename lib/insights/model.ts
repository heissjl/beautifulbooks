/**
 * The analytics' pure half (ROADMAP 3.1a, docs/plans/PLAN-3.1-analyse.md):
 * which keys hold what, which fields are allowed, and how daily totals add up
 * to the numbers the view shows. No Redis, no `next`; tested on its own.
 *
 * What is stored is a **sum per day**, never an event: a click becomes +1 on
 * the field `provider|market|kind` of that day's hash. No ISBN, no time of
 * day, nothing about the reader (E14, N11) — there is no list of clicks that
 * could be joined to anything.
 *
 * Only `/go/` is counted on the server, because it is the only route the CDN
 * never answers by itself (`no-store`); the search, work and ISBN routes are
 * cached for a day, and a counter there would see cache misses, not readers
 * (plan §2).
 */
import type { Market } from '../market';
import { REJECTIONS, type GuardRoute, type Rejection } from './human';

export const INSIGHTS_PREFIX = 'ins';

/** A daily hash lives this long, then Redis drops it (plan §5). */
export const RETENTION_DAYS = 400;
export const RETENTION_SECONDS = RETENTION_DAYS * 24 * 60 * 60;

/** The longest range the view asks for; more would read hundreds of hashes per page view. */
export const MAX_RANGE_DAYS = 90;

export type InsightsHash = 'clicks' | 'ops' | 'book' | 'works' | 'search' | 'empty' | 'photos' | 'cpu' | 'landing' | 'guard';

/** Searches that found nothing are kept as words, so for a shorter time (Julian, 2026-10-04). */
export const EMPTY_RETENTION_SECONDS = 90 * 24 * 60 * 60;

/**
 * Events of the operation that the code can actually see (K11). Not the
 * Google request count: the Next data cache hides which calls left the
 * machine (CLAUDE.md), so that number lives in the Cloud console only.
 *
 * `portrait-made` / `portrait-mine` (K17, ROADMAP 5.18b, Julian 2026-10-10: „ja, bau beides"): a Shelf-Portrait
 * that got a new short link — by a reader, or by Julian (his admin cookie). Counted when the link is first written,
 * so the same board shared twice is one; nothing about the maker, only which of the two it was.
 */
export const OPS = ['google-stop', 'ol-failed', 'portrait-made', 'portrait-mine'] as const;
export type Op = (typeof OPS)[number];

export type ClickKind = 'product' | 'search';

export interface ClickCount {
  provider: string;
  market: Market;
  kind: ClickKind;
}

const MARKETS: ReadonlySet<string> = new Set(['us', 'uk', 'de']);
const KINDS: ReadonlySet<string> = new Set(['product', 'search']);
const PROVIDER = /^[a-z0-9][a-z0-9-]{0,39}$/;

/** UTC day of a moment, `YYYY-MM-DD`; days change at UTC midnight, which the view says. */
export function dayOf(at: Date): string {
  return at.toISOString().slice(0, 10);
}

export function insightsKey(day: string, hash: InsightsHash): string {
  return `${INSIGHTS_PREFIX}:${day}:${hash}`;
}

/**
 * The field a click adds to, or null for anything that is not a known shape.
 * The provider comes from the retailer table already (the route looks it up
 * before counting); checking it again keeps a stray value out of the store.
 */
export function clickField(click: ClickCount): string | null {
  if (!PROVIDER.test(click.provider) || !MARKETS.has(click.market) || !KINDS.has(click.kind)) return null;
  return `${click.provider}|${click.market}|${click.kind}`;
}

export function parseClickField(field: string): ClickCount | null {
  const [provider, market, kind, ...rest] = field.split('|');
  if (rest.length > 0 || provider === undefined || market === undefined || kind === undefined) return null;
  const click = { provider, market: market as Market, kind: kind as ClickKind };
  return clickField(click) === field ? click : null;
}

/** The `days` UTC days ending with `end`'s day, oldest first. */
export function lastDays(end: Date, days: number): string[] {
  const n = Math.max(1, Math.min(MAX_RANGE_DAYS, Math.floor(days)));
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(dayOf(new Date(end.getTime() - i * 86_400_000)));
  return out;
}

/** One day as Redis gave it back: field → count, values possibly strings. */
export type DayHash = Record<string, unknown>;

function count(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

export interface ProviderRow {
  provider: string;
  market: Market;
  clicks: number;
  /** Of these, how many opened one book's page rather than a list of results. */
  product: number;
}

export interface ClickSummary {
  total: number;
  /** Per day, in the order of the days asked for; a missing day is 0, not absent. */
  perDay: Array<{ day: string; clicks: number }>;
  byMarket: Record<Market, number>;
  /** Largest first; ties by provider name, so the table does not reshuffle. */
  rows: ProviderRow[];
}

/**
 * Adds up the click hashes of the given days. `market` narrows everything to
 * one market; unknown fields are skipped, not guessed.
 */
export function summarizeClicks(days: string[], hashes: ReadonlyArray<DayHash | null>, market?: Market): ClickSummary {
  const byMarket: Record<Market, number> = { us: 0, uk: 0, de: 0 };
  const rows = new Map<string, ProviderRow>();
  const perDay = days.map((day, i) => {
    let dayTotal = 0;
    for (const [field, value] of Object.entries(hashes[i] ?? {})) {
      const click = parseClickField(field);
      const n = count(value);
      if (!click || n === 0 || (market && click.market !== market)) continue;
      dayTotal += n;
      byMarket[click.market] += n;
      const key = `${click.provider}|${click.market}`;
      const row = rows.get(key) ?? { provider: click.provider, market: click.market, clicks: 0, product: 0 };
      row.clicks += n;
      if (click.kind === 'product') row.product += n;
      rows.set(key, row);
    }
    return { day, clicks: dayTotal };
  });
  return {
    total: perDay.reduce((sum, d) => sum + d.clicks, 0),
    perDay,
    byMarket,
    rows: [...rows.values()].sort((a, b) => b.clicks - a.clicks || a.provider.localeCompare(b.provider) || a.market.localeCompare(b.market)),
  };
}

export interface OpsSummary {
  /** Days on which the event happened at least once, per event. */
  daysWith: Record<Op, string[]>;
  totals: Record<Op, number>;
}

export function summarizeOps(days: string[], hashes: ReadonlyArray<DayHash | null>): OpsSummary {
  const daysWith = Object.fromEntries(OPS.map(op => [op, []])) as unknown as Record<Op, string[]>;
  const totals = Object.fromEntries(OPS.map(op => [op, 0])) as Record<Op, number>;
  days.forEach((day, i) => {
    for (const op of OPS) {
      const n = count((hashes[i] ?? {})[op]);
      if (n === 0) continue;
      totals[op] += n;
      daysWith[op].push(day);
    }
  });
  return { daysWith, totals };
}

/**
 * Change against the period before, or null when there is nothing to compare
 * with — a rise from zero is not "+∞ %", it is "new".
 */
export function change(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return (current - previous) / previous;
}

/** Below this many clicks in a range, shares are noise and the view greys them (plan §7). */
export const FEW_CLICKS = 30;

/**
 * What the guard turned away (ROADMAP 3.1i): per day, per route, per reason —
 * `go|old-browser`, `seen|not-own-page`. A class and a count, nothing else.
 * Days on which clearly more was turned away than counted are "bot days";
 * their numbers stay in the store, and the report leaves them out of what it
 * shows (ROADMAP 2.18t).
 */
export function guardField(route: GuardRoute, reason: Rejection): string {
  return `${route}|${reason}`;
}

const GUARD_ROUTES: ReadonlySet<string> = new Set(['go', 'seen']);
const REJECTION_SET: ReadonlySet<string> = new Set(REJECTIONS);

export function parseGuardField(field: string): { route: GuardRoute; reason: Rejection } | null {
  const [route, reason, ...rest] = field.split('|');
  if (rest.length > 0 || !GUARD_ROUTES.has(route ?? '') || !REJECTION_SET.has(reason ?? '')) return null;
  return { route: route as GuardRoute, reason: reason as Rejection };
}

/**
 * December 2026, read with `vercel.request.count` on the 28th (history
 * 2026-12-28), before the guard knew a forged referrer and the signals waited
 * for a gesture. Clicks: on the 3rd and 4th 62 requests, almost all from versions
 * eight to ten behind the readers'; from the 17th every day 19 to 1,386
 * requests with a `Referer` our links never send, against at most 11 without.
 * Signals: ShapBot on the 5th and 7th (65 of 94, 173 of 201), one Linux
 * Chrome 152 from the 25th (22 of 38, 206 of 260, 113 of 211, 38 of 43). The
 * day totals cannot be taken apart, so the readers of those days go too.
 */
const DECEMBER_BOT_DAYS: Readonly<Record<string, ReadonlyArray<GuardRoute>>> = {
  '2026-12-03': ['go'],
  '2026-12-04': ['go'],
  '2026-12-05': ['seen'],
  '2026-12-07': ['seen'],
  ...Object.fromEntries(['17', '18', '19', '20', '21', '22', '23', '24'].map(d => [`2026-12-${d}`, ['go'] as const])),
  ...Object.fromEntries(['25', '26', '27', '28'].map(d => [`2026-12-${d}`, ['go', 'seen'] as const])),
};

/**
 * Days a scraper is known to have filled, and which of the two counts it
 * filled, measured per route with `vercel metrics` (history 2026-10-17,
 * 2026-10-18 and 2026-11-08). The first three came before the guard existed.
 * The later ones are listed because a real browser clicking real links can
 * pass the guard: 39,000 and 93,000 `/go/` requests on days with a handful of
 * readers, while `/api/seen` stayed normal, so only the clicks are left out;
 * 30 November the same, more than 40,000 with a forged referrer.
 * The list can go when the days have left the 400-day retention.
 */
export const KNOWN_BOT_DAYS: Readonly<Record<string, ReadonlyArray<GuardRoute>>> = {
  '2026-10-16': ['go', 'seen'],
  '2026-10-17': ['go', 'seen'],
  '2026-10-18': ['go', 'seen'],
  '2026-10-19': ['go'],
  '2026-10-20': ['go'],
  '2026-11-04': ['go'],
  '2026-11-30': ['go'],
  ...DECEMBER_BOT_DAYS,
};

/**
 * Fewer rejections than this never make a bot day, because a bot day's numbers
 * leave the view: on a site with a few readers, two stray scripts against one
 * real click must not erase the click. The smallest scraper day measured had
 * 406 requests on one route.
 */
export const BOT_DAY_MIN_REJECTED = 50;

/**
 * Rejections that do not cast doubt on what was counted beside them (2.18t,
 * 2026-12-28). A forged referrer or a crawler's own name is caught request by
 * request; were they to make a bot day, a day with 60 forged clicks would
 * also lose its three real ones.
 */
const CERTAIN: ReadonlySet<Rejection> = new Set<Rejection>(['self-named', 'not-our-link']);

/**
 * A scraper that passes the guard (a real browser clicking real links, 19/20
 * Oct and 4 Nov: 38,000 to 93,000 `/go/` requests) still leaves one trace: it
 * clicks shop links without opening book pages, and only a book page carries
 * them. A day's clicks are left out when there are at least
 * BOT_DAY_MIN_CLICKS of them and more than CLICKS_PER_VISIT_BOT for every
 * book page visit the browser signal counted. Measured before (2026-11-08):
 * every other day since 21 Oct had at most 19 clicks; the floor keeps a reader
 * whose blocker stops the signal from erasing their own clicks, the ratio
 * keeps a real rush of readers (a Reddit post) in the count.
 */
export const BOT_DAY_MIN_CLICKS = 100;
export const CLICKS_PER_VISIT_BOT = 10;

/**
 * A scraper whose browser runs the page's script would also pass the guard on
 * `/api/seen` (its beacon is same-origin) and fill the visits, searches and
 * channels. Its trace there is the size of the day: the one measured (16–18
 * Oct, before the guard) sent 974 to 1,800 signals a day against 2 to 52 on
 * readers' days. A day's signals are left out when there are at least
 * SIGNAL_SPIKE_MIN of them and more than SIGNAL_SPIKE_FACTOR times the median
 * day of the range. The day stays named under the tiles, so a real rush that
 * trips this is seen, not lost.
 */
export const SIGNAL_SPIKE_MIN = 300;
export const SIGNAL_SPIKE_FACTOR = 15;

/** The median of the counts, 0 for none. */
export function median(values: ReadonlyArray<number>): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? (sorted[mid] ?? 0) : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;
}

/** One day as the baseline for `signalsSpike` sees it. */
export interface SignalDay {
  day: string;
  /** Signals counted that day. */
  seen: number;
  /** Signals the guard turned away that day. */
  rejected: number;
}

/**
 * The usual day the signal spikes are held against: the median of the days
 * that hold signals and are not bot days already (turned away more than
 * counted, or in KNOWN_BOT_DAYS). Empty days are left out, so a range from
 * before the counting began does not make every busy day a spike; known bot
 * days are left out, so a scraper that ran for days does not raise the bar it
 * is measured against. The report passes the range and the range before it
 * together, so a scraper needs more than half of both to hide.
 */
export function usualSignalDay(days: ReadonlyArray<SignalDay>): number {
  return median(days.filter(d => d.seen > 0 && !seenFlooded(d.rejected, d.seen) && !KNOWN_BOT_DAYS[d.day]?.includes('seen')).map(d => d.seen));
}

function seenFlooded(rejected: number, counted: number): boolean {
  return rejected >= BOT_DAY_MIN_REJECTED && rejected > counted;
}

/** The signals the guard turned away on a day, from its guard hash, without the CERTAIN ones. */
export function seenRejected(hash: DayHash | null | undefined): number {
  let total = 0;
  for (const [field, value] of Object.entries(hash ?? {})) {
    const f = parseGuardField(field);
    if (f?.route === 'seen' && !CERTAIN.has(f.reason)) total += count(value);
  }
  return total;
}

/** Whether a day's signals stand too far above the range's usual day to be readers'. */
export function signalsSpike(signals: number, usual: number): boolean {
  return signals >= SIGNAL_SPIKE_MIN && signals > SIGNAL_SPIKE_FACTOR * usual;
}

/** Whether a day's clicks outrun its book page visits too far to be readers'. */
export function clicksOutrunVisits(clicks: number, visits: number): boolean {
  return clicks >= BOT_DAY_MIN_CLICKS && clicks > CLICKS_PER_VISIT_BOT * visits;
}

export interface GuardDay {
  day: string;
  /** Requests the guard turned away, per route. */
  rejected: Record<GuardRoute, number>;
  /** What was counted that day: clicks through `/go/`, signals through `/api/seen`. */
  counted: Record<GuardRoute, number>;
  /** Book page visits the browser signal counted: the measure the clicks are held against. */
  visits: number;
  /**
   * At least BOT_DAY_MIN_REJECTED turned away and more than counted on either
   * route (the CERTAIN reasons aside), clicks that outrun the book page visits (`clicksOutrunVisits`),
   * signals far above the range's median day (`signalsSpike`), or a day in
   * KNOWN_BOT_DAYS.
   */
  bot: boolean;
}

export interface GuardSummary {
  perDay: GuardDay[];
  rejected: Record<GuardRoute, number>;
  byReason: Record<Rejection, number>;
  /** The bot days of the range, in order. */
  botDays: string[];
  /** The same days per count: a scraper can fill the clicks and leave the signals alone. */
  botDaysOn: Record<GuardRoute, string[]>;
}

/**
 * Adds up the guard hashes of the given days against what was counted on
 * them. `counted` is per day, in the order of `days` — the clicks' and the
 * signals' totals the report has already summed — and `visits`, the book
 * page visits among those signals, in the same order. `usual` is the
 * baseline for the signal spikes (`usualSignalDay`); left out, it comes from
 * these days alone.
 */
export function summarizeGuard(
  days: string[],
  hashes: ReadonlyArray<DayHash | null>,
  counted: ReadonlyArray<Record<GuardRoute, number>>,
  visits: ReadonlyArray<number> = [],
  usual?: number,
): GuardSummary {
  const rejected: Record<GuardRoute, number> = { go: 0, seen: 0 };
  const byReason = Object.fromEntries(REJECTIONS.map(r => [r, 0])) as Record<Rejection, number>;
  const botDaysOn: Record<GuardRoute, string[]> = { go: [], seen: [] };
  const usualSignals = usual ?? usualSignalDay(days.map((day, i) => ({ day, seen: counted[i]?.seen ?? 0, rejected: seenRejected(hashes[i]) })));
  const perDay = days.map((day, i) => {
    const dayRejected: Record<GuardRoute, number> = { go: 0, seen: 0 };
    const doubtful: Record<GuardRoute, number> = { go: 0, seen: 0 };
    for (const [field, value] of Object.entries(hashes[i] ?? {})) {
      const f = parseGuardField(field);
      const k = count(value);
      if (!f || k === 0) continue;
      dayRejected[f.route] += k;
      if (!CERTAIN.has(f.reason)) doubtful[f.route] += k;
      rejected[f.route] += k;
      byReason[f.reason] += k;
    }
    const dayCounted = counted[i] ?? { go: 0, seen: 0 };
    const dayVisits = visits[i] ?? 0;
    // Signals first: when they are a bot's, its book visits cannot vouch for the clicks.
    for (const route of ['seen', 'go'] as const) {
      const flooded = doubtful[route] >= BOT_DAY_MIN_REJECTED && doubtful[route] > dayCounted[route];
      const outrun = route === 'go'
        ? clicksOutrunVisits(dayCounted.go, botDaysOn.seen.includes(day) ? 0 : dayVisits)
        : signalsSpike(dayCounted.seen, usualSignals);
      if (flooded || outrun || KNOWN_BOT_DAYS[day]?.includes(route)) botDaysOn[route].push(day);
    }
    const bot = botDaysOn.go.includes(day) || botDaysOn.seen.includes(day);
    return { day, rejected: dayRejected, counted: dayCounted, visits: dayVisits, bot };
  });
  return { perDay, rejected, byReason, botDays: perDay.filter(d => d.bot).map(d => d.day), botDaysOn };
}

/** The hashes of `days` with those of `leftOut` emptied, for the sums the view shows; the store is not touched. */
export function withoutDays(days: string[], hashes: ReadonlyArray<DayHash | null>, leftOut: ReadonlyArray<string>): Array<DayHash | null> {
  return days.map((day, i) => (leftOut.includes(day) ? null : (hashes[i] ?? null)));
}
