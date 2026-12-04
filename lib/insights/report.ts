/**
 * What `/admin/insights` and `/api/insights` show (ROADMAP 3.1a, K3 and K11):
 * the click totals of a range, the range before it for comparison, and the
 * days on which the operation stumbled. Server only.
 */
import { buyLinksFor, isWordsProvider, searchLinksFor, titleSearchLinksFor } from '../buylinks';
import type { RedisCommands } from '../redis';
import { LOCAL_COUNTRIES, localShopLinks } from '../localshops';
import type { Market } from '../market';
import { change, FEW_CLICKS, lastDays, MAX_RANGE_DAYS, seenRejected, summarizeClicks, summarizeGuard, summarizeOps, usualSignalDay, withoutDays, type ClickSummary, type DayHash, type GuardSummary, type OpsSummary } from './model';
import { readDays } from './store';
import { emptySearches, summarizeChannels, summarizePhotos, summarizeBooks, summarizeSearches, topWorks, type BookSummary, type ChannelSummary, type PhotoSummary, type SearchSummary, type WorkRow } from './visits';
import { costUsd } from './prices';
import { summarizeCpu, type CpuSummary } from './cpu';
import { summarizeCosts, type CostSummary } from './costs';
import { PUBLISHED_WORKS } from '../published';

export const RANGES = [7, 30, 90] as const;
export type RangeDays = (typeof RANGES)[number];

export function parseRange(raw: string | null | undefined): RangeDays {
  const n = Number(raw);
  return (RANGES as readonly number[]).includes(n) ? (n as RangeDays) : 30;
}

export function parseMarket(raw: string | null | undefined): Market | undefined {
  return raw === 'us' || raw === 'uk' || raw === 'de' ? raw : undefined;
}

export type InsightsReport =
  | {
      ok: true;
      days: RangeDays;
      market?: Market;
      from: string;
      to: string;
      clicks: ClickSummary;
      previousTotal: number;
      /** Relative change against the range before; null when that range had none. */
      change: number | null;
      /** Fewer clicks than this make shares noise (plan §7). */
      few: boolean;
      ops: OpsSummary;
      labels: Record<string, string>;
      /** From the browser's signals (3.1b). */
      books: BookSummary;
      previousBooks: BookSummary;
      searches: SearchSummary;
      works: Array<WorkRow & { title?: string }>;
      empty: Array<{ q: string; n: number }>;
      /** K13: shelf photos read by the image model, and what they cost. */
      photos: PhotoSummary;
      /** K14: CPU time of the functions per route and caller (ROADMAP 2.18l). */
      cpu: CpuSummary;
      /** K15: fixed costs and the measured costs of use (ROADMAP 2.18m). */
      costs: CostSummary;
      /** K16 (5.6a): channels, their entries and what their readers did. */
      channels: ChannelSummary;
      /** 3.1i: what the guard turned away per day, and which days are bot days — left out of every reader number above (2.18t). */
      guard: GuardSummary;
    }
  | { ok: false; reason: 'no-store' | 'failed' };

/** A shop's name as the reader sees it; the id when the table no longer knows it. */
function labelsFor(): Record<string, string> {
  const labels: Record<string, string> = {};
  for (const market of ['us', 'uk', 'de'] as const) {
    // Any valid ISBN-13: the labels do not depend on it.
    for (const link of buyLinksFor({ isbn13: '9780141036144' }, market)) labels[link.provider] ??= link.label;
    // Shops searched by words (ROADMAP 3.1): which question was put to them.
    for (const link of searchLinksFor({ title: 'x' }, market)) {
      if (isWordsProvider(link.provider)) labels[link.provider] ??= `${link.label} · diese Ausgabe nach Titel`;
    }
    for (const link of titleSearchLinksFor({ title: 'x' }, market, {})) labels[link.provider] ??= `${link.label} · andere Ausgabe`;
  }
  // "Buy from a local bookshop" (5.12), counted as `local-<service>` since 3.1.
  for (const { id } of LOCAL_COUNTRIES) {
    for (const link of localShopLinks(id, {})) labels[`local-${link.id.replace(/-finder$/, '')}`] ??= `${link.label} · lokale Buchhandlung`;
  }
  return labels;
}

export async function buildReport(
  days: RangeDays,
  market: Market | undefined,
  commands: RedisCommands | null | undefined,
  now: Date = new Date(),
): Promise<InsightsReport> {
  const span = Math.min(days, MAX_RANGE_DAYS);
  const current = lastDays(now, span);
  const previous = lastDays(new Date(now.getTime() - span * 86_400_000), span);
  // `undefined` lets `readDays` take this deployment's store; `null` means none.
  const reads = await Promise.all([
    readDays(current, 'clicks', commands),
    readDays(previous, 'clicks', commands),
    readDays(current, 'ops', commands),
    readDays(current, 'book', commands),
    readDays(previous, 'book', commands),
    readDays(current, 'search', commands),
    readDays(current, 'works', commands),
    readDays(current, 'empty', commands),
    readDays(current, 'photos', commands),
    readDays(current, 'cpu', commands),
    readDays(current, 'landing', commands),
    readDays(current, 'guard', commands),
    readDays(previous, 'guard', commands),
    readDays(previous, 'search', commands),
    readDays(previous, 'landing', commands),
  ]);
  const failed = reads.find(r => !r.ok);
  if (failed && !failed.ok) return { ok: false, reason: failed.reason };
  const [clickRead, previousRead, opsRead, bookRead, previousBookRead, searchRead, worksRead, emptyRead, photoRead, cpuRead, landingRead, guardRead, previousGuardRead, previousSearchRead, previousLandingRead] = reads.map(r => (r.ok ? r.hashes : []));
  // What was counted decides which days are bot days, so the guard reads the raw days, every market's clicks:
  // a bot day is one whatever the view is narrowed to.
  // The book page visits are held against the clicks, since only a book page carries shop links.
  const countsOf = (days: string[], clickDays: DayHash[], bookDays: DayHash[], ...otherSignalDays: DayHash[][]) => {
    const perDay = summarizeClicks(days, clickDays).perDay;
    const visits = days.map((_, i) => signalsOn(bookDays[i]));
    const counted = days.map((_, i) => ({
      go: perDay[i]?.clicks ?? 0,
      seen: otherSignalDays.reduce((sum, hashes) => sum + signalsOn(hashes[i]), visits[i] ?? 0),
    }));
    return { visits, counted };
  };
  const current_ = countsOf(current, clickRead, bookRead, searchRead, landingRead);
  const then = countsOf(previous, previousRead, previousBookRead, previousSearchRead, previousLandingRead);
  // One baseline for both ranges, so the change figures compare like with like.
  const usual = usualSignalDay([
    ...previous.map((day, i) => ({ day, seen: then.counted[i]?.seen ?? 0, rejected: seenRejected(previousGuardRead[i]) })),
    ...current.map((day, i) => ({ day, seen: current_.counted[i]?.seen ?? 0, rejected: seenRejected(guardRead[i]) })),
  ]);
  const guard = summarizeGuard(current, guardRead, current_.counted, current_.visits, usual);
  const before = summarizeGuard(previous, previousGuardRead, then.counted, then.visits, usual);
  const signals = (hashes: DayHash[]) => withoutDays(current, hashes, guard.botDaysOn.seen);
  const clicks = summarizeClicks(current, withoutDays(current, clickRead, guard.botDaysOn.go), market);
  const previousTotal = summarizeClicks(previous, withoutDays(previous, previousRead, before.botDaysOn.go), market).total;
  const books = signals(bookRead);
  const photos = summarizePhotos(current, photoRead, costUsd);
  const cpu = summarizeCpu(current, cpuRead);
  const titles = new Map(PUBLISHED_WORKS.map(w => [w.id, w.title]));
  return {
    ok: true,
    days,
    ...(market ? { market } : {}),
    from: current[0] ?? '',
    to: current[current.length - 1] ?? '',
    clicks,
    previousTotal,
    change: change(clicks.total, previousTotal),
    few: clicks.total < FEW_CLICKS,
    ops: summarizeOps(current, opsRead),
    labels: labelsFor(),
    books: summarizeBooks(books, market),
    previousBooks: summarizeBooks(withoutDays(previous, previousBookRead, before.botDaysOn.seen), market),
    searches: summarizeSearches(signals(searchRead)),
    works: topWorks(signals(worksRead)).map(w => ({ ...w, title: titles.get(w.work) })),
    empty: emptySearches(signals(emptyRead)),
    photos,
    cpu,
    costs: summarizeCosts(current, cpu, photos.costUsd),
    channels: summarizeChannels(current, books, signals(landingRead)),
    guard,
  };
}

/** How many signals a day's hash holds: every field is one class of visit, every value its count. */
function signalsOn(hash: DayHash | undefined): number {
  let total = 0;
  for (const value of Object.values(hash ?? {})) {
    const n = typeof value === 'number' ? value : Number(value);
    if (Number.isFinite(n) && n > 0) total += Math.floor(n);
  }
  return total;
}
