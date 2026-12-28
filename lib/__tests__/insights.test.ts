/** The analytics' server counters and report (ROADMAP 3.1a, docs/plans/PLAN-3.1-analyse.md). */
import { describe, expect, it } from 'vitest';
import type { RedisCommands } from '../hotornot/store';
import { BOT_DAY_MIN_CLICKS, BOT_DAY_MIN_REJECTED, change, clicksOutrunVisits, CLICKS_PER_VISIT_BOT, median, SIGNAL_SPIKE_FACTOR, SIGNAL_SPIKE_MIN, signalsSpike, usualSignalDay, KNOWN_BOT_DAYS, clickField, dayOf, guardField, insightsKey, lastDays, parseClickField, parseGuardField, RETENTION_SECONDS, summarizeClicks, summarizeGuard, summarizeOps } from '../insights/model';
import { buildReport, parseMarket, parseRange } from '../insights/report';
import { countClick, countOp, countRejected, countSignal, readDays } from '../insights/store';
import { adminSessionToken, adminSessionValid, adminTokenValid } from '../suggest/auth';
import { noteGoogleFailure, resetGoogleQuota, takeDailyStops } from '../googlequota';
import { HttpError } from '../sources/http';

/** A Redis of hashes, with the calls it received. */
function fakeRedis(options: { fail?: boolean } = {}) {
  const hashes = new Map<string, Map<string, number>>();
  const expires = new Map<string, number>();
  const commands = {
    async hIncrBy(key: string, field: string, by: number) {
      if (options.fail) throw new Error('down');
      const h = hashes.get(key) ?? new Map<string, number>();
      h.set(field, (h.get(field) ?? 0) + by);
      hashes.set(key, h);
      return h.get(field);
    },
    async expire(key: string, seconds: number) {
      expires.set(key, seconds);
      return 1;
    },
    // RESP3 delivers hashes as a Map; the reader must cope.
    async hGetAll(key: string) {
      if (options.fail) throw new Error('down');
      return new Map([...(hashes.get(key) ?? new Map()).entries()].map(([k, v]) => [k, String(v)]));
    },
  } as unknown as RedisCommands;
  return { commands, hashes, expires };
}

const PROD = { VERCEL_ENV: 'production' };
const NOW = new Date('2026-10-04T12:00:00Z');

describe('keys and fields', () => {
  it('names a day by its UTC date', () => {
    expect(dayOf(new Date('2026-10-04T23:59:59Z'))).toBe('2026-10-04');
    expect(dayOf(new Date('2026-10-05T00:00:00Z'))).toBe('2026-10-05');
    expect(insightsKey('2026-10-04', 'clicks')).toBe('ins:2026-10-04:clicks');
  });

  it('keeps nothing but shop, market and kind — no ISBN, nothing else', () => {
    expect(clickField({ provider: 'bookshop', market: 'us', kind: 'product' })).toBe('bookshop|us|product');
    expect(clickField({ provider: 'abebooks-de-search', market: 'de', kind: 'search' })).toBe('abebooks-de-search|de|search');
    expect(clickField({ provider: 'Book|shop', market: 'us', kind: 'product' })).toBeNull();
    expect(clickField({ provider: 'bookshop', market: 'fr' as 'us', kind: 'product' })).toBeNull();
    expect(clickField({ provider: 'bookshop', market: 'us', kind: 'title' as 'product' })).toBeNull();
    expect(parseClickField('bookshop|us|product')).toEqual({ provider: 'bookshop', market: 'us', kind: 'product' });
    expect(parseClickField('bookshop|us|product|9780141036144')).toBeNull();
    expect(parseClickField('garbage')).toBeNull();
  });

  it('lists the days of a range, oldest first, capped at 90', () => {
    expect(lastDays(NOW, 3)).toEqual(['2026-10-02', '2026-10-03', '2026-10-04']);
    expect(lastDays(NOW, 500)).toHaveLength(90);
  });
});

describe('counting', () => {
  it('adds one per click to the day of the click and lets the day expire', async () => {
    const redis = fakeRedis();
    const click = { provider: 'amazon', market: 'de' as const, kind: 'product' as const };
    expect(await countClick(click, { env: PROD, commands: redis.commands, now: NOW })).toBe('counted');
    expect(await countClick(click, { env: PROD, commands: redis.commands, now: NOW })).toBe('counted');
    expect(redis.hashes.get('ins:2026-10-04:clicks')?.get('amazon|de|product')).toBe(2);
    expect(redis.expires.get('ins:2026-10-04:clicks')).toBe(RETENTION_SECONDS);
  });

  it('counts only in production — a preview shares the store and is not a reader', async () => {
    const redis = fakeRedis();
    const click = { provider: 'amazon', market: 'de' as const, kind: 'product' as const };
    expect(await countClick(click, { env: { VERCEL_ENV: 'preview' }, commands: redis.commands, now: NOW })).toBe('off');
    expect(await countClick(click, { env: {}, commands: redis.commands, now: NOW })).toBe('off');
    expect(redis.hashes.size).toBe(0);
  });

  it('never throws: a silent store costs a number, not a redirect', async () => {
    const down = fakeRedis({ fail: true });
    expect(await countClick({ provider: 'amazon', market: 'us', kind: 'search' }, { env: PROD, commands: down.commands, now: NOW })).toBe('failed');
    expect(await countOp('ol-failed', { env: PROD, commands: null, now: NOW })).toBe('no-store');
    expect(await countClick({ provider: '../x', market: 'us', kind: 'search' }, { env: PROD, commands: down.commands })).toBe('invalid');
  });

  it('reports a silent store as failed, never as a range without clicks', async () => {
    expect(await readDays(['2026-10-04'], 'clicks', fakeRedis({ fail: true }).commands)).toEqual({ ok: false, reason: 'failed' });
    expect(await readDays(['2026-10-04'], 'clicks', null)).toEqual({ ok: false, reason: 'no-store' });
    expect((await buildReport(7, undefined, null, NOW)).ok).toBe(false);
  });
});

describe('summing up', () => {
  const days = ['2026-10-03', '2026-10-04'];
  const hashes = [
    { 'bookshop|us|product': '3', 'amazon|de|search': '1', 'stray-field': '9' },
    { 'bookshop|us|product': 2, 'amazon|de|product': '4', 'thalia|de|product': 'x' },
  ];

  it('adds per shop and market, largest first, and keeps empty days as zero', () => {
    const s = summarizeClicks([...days, '2026-10-05'], [...hashes, null]);
    expect(s.total).toBe(10);
    expect(s.perDay).toEqual([
      { day: '2026-10-03', clicks: 4 },
      { day: '2026-10-04', clicks: 6 },
      { day: '2026-10-05', clicks: 0 },
    ]);
    expect(s.byMarket).toEqual({ us: 5, uk: 0, de: 5 });
    expect(s.rows).toEqual([
      { provider: 'amazon', market: 'de', clicks: 5, product: 4 },
      { provider: 'bookshop', market: 'us', clicks: 5, product: 5 },
    ]);
  });

  it('narrows to one market', () => {
    expect(summarizeClicks(days, hashes, 'us').total).toBe(5);
  });

  it('names the days the operation stumbled', () => {
    const ops = summarizeOps(days, [{ 'ol-failed': '2' }, { 'google-stop': 1 }]);
    expect(ops.totals).toEqual({ 'google-stop': 1, 'ol-failed': 2, 'portrait-made': 0, 'portrait-mine': 0 });
    expect(ops.daysWith).toEqual({ 'google-stop': ['2026-10-04'], 'ol-failed': ['2026-10-03'], 'portrait-made': [], 'portrait-mine': [] });
  });

  it('calls a rise from nothing new, not infinite', () => {
    expect(change(10, 0)).toBeNull();
    expect(change(15, 10)).toBeCloseTo(0.5);
  });

  it('builds the report from the store, with the range before for comparison', async () => {
    const redis = fakeRedis();
    const opts = { env: PROD, commands: redis.commands };
    await countClick({ provider: 'bookshop', market: 'us', kind: 'product' }, { ...opts, now: NOW });
    await countClick({ provider: 'bookshop', market: 'us', kind: 'product' }, { ...opts, now: NOW });
    await countClick({ provider: 'bookshop', market: 'us', kind: 'product' }, { ...opts, now: new Date('2026-09-30T08:00:00Z') });
    const report = await buildReport(7, undefined, redis.commands, NOW);
    if (!report.ok) throw new Error('expected a report');
    expect(report.clicks.total).toBe(3);
    expect(report.previousTotal).toBe(0);
    expect(report.change).toBeNull();
    expect(report.few).toBe(true);
    expect(report.labels.bookshop).toBe('Bookshop.org');
    const lastDay = await buildReport(7, undefined, redis.commands, new Date('2026-10-11T12:00:00Z'));
    if (!lastDay.ok) throw new Error('expected a report');
    expect(lastDay.clicks.total).toBe(0);
    expect(lastDay.previousTotal).toBe(3);
  });

  it('reads only the ranges and markets it offers', () => {
    expect(parseRange('90')).toBe(90);
    expect(parseRange('365')).toBe(30);
    expect(parseRange(null)).toBe(30);
    expect(parseMarket('de')).toBe('de');
    expect(parseMarket('fr')).toBeUndefined();
  });
});

describe('who may read', () => {
  const env = { SUGGEST_ADMIN_PASSWORD: 'julian-only' };
  const now = 1_700_000_000_000;

  it('accepts Julian’s admin cookie without the friends’ tools switched on', () => {
    const token = adminSessionToken(now, env);
    expect(adminTokenValid(token, now + 1000, env)).toBe(true);
    // /curate and the moderation keep their own condition.
    expect(adminSessionValid(token, now + 1000, env)).toBe(false);
    expect(adminSessionValid(token, now + 1000, { ...env, SUGGEST_PASSWORD: 'x' })).toBe(true);
  });

  it('accepts nothing without an admin password, an expired cookie or a forged one', () => {
    const token = adminSessionToken(now, env);
    expect(adminTokenValid(token, now, {})).toBe(false);
    expect(adminTokenValid(token, now + 8 * 24 * 3600 * 1000, env)).toBe(false);
    expect(adminTokenValid(`${now + 1e9}.forged`, now, env)).toBe(false);
    expect(adminTokenValid(undefined, now, env)).toBe(false);
  });
});

describe('Google daily stops', () => {
  it('are handed to the analytics once, and only the daily kind', () => {
    resetGoogleQuota();
    const body = JSON.stringify({ error: { code: 403, errors: [{ reason: 'dailyLimitExceeded' }] } });
    noteGoogleFailure(new HttpError(429, 'https://www.googleapis.com/books', 'rateLimitExceeded'), 0);
    expect(takeDailyStops()).toBe(0);
    noteGoogleFailure(new HttpError(403, 'https://www.googleapis.com/books', body), 1);
    // The breaker is already open: a second refusal the same day is not a second stop.
    noteGoogleFailure(new HttpError(403, 'https://www.googleapis.com/books', body), 2);
    expect(takeDailyStops()).toBe(1);
    expect(takeDailyStops()).toBe(0);
    resetGoogleQuota();
  });
});

describe('the guard (ROADMAP 3.1i)', () => {
  it('keeps route and reason of a turned-away request, a class, and nothing else', () => {
    expect(guardField('go', 'old-browser')).toBe('go|old-browser');
    expect(parseGuardField('seen|not-own-page')).toEqual({ route: 'seen', reason: 'not-own-page' });
    expect(parseGuardField('go|curl/8.4.0')).toBeNull();
    expect(parseGuardField('works|old-browser')).toBeNull();
    expect(parseGuardField('go|old-browser|x')).toBeNull();
  });

  it('adds one per rejected request to the day, in production only', async () => {
    const redis = fakeRedis();
    expect(await countRejected('go', 'old-browser', { env: PROD, commands: redis.commands, now: NOW })).toBe('counted');
    expect(await countRejected('seen', 'headless', { env: PROD, commands: redis.commands, now: NOW })).toBe('counted');
    expect(await countRejected('seen', 'headless', { env: { VERCEL_ENV: 'preview' }, commands: redis.commands, now: NOW })).toBe('off');
    expect(redis.hashes.get('ins:2026-10-04:guard')).toEqual(new Map([['go|old-browser', 1], ['seen|headless', 1]]));
    expect(redis.expires.get('ins:2026-10-04:guard')).toBe(RETENTION_SECONDS);
  });

  it('marks a day as a bot day when more was turned away than counted, on either route', () => {
    const days = ['2026-10-20', '2026-10-21', '2026-10-22', '2026-10-23'];
    const s = summarizeGuard(
      days,
      [{ 'go|old-browser': '300', 'seen|old-browser': 900, 'seen|headless': 20 }, { 'go|not-a-click': 2 }, {}, { 'seen|not-own-page': '5', junk: 9 }],
      [{ go: 4, seen: 30 }, { go: 10, seen: 40 }, { go: 0, seen: 0 }, { go: 0, seen: 5 }],
    );
    expect(s.perDay.map(d => d.bot)).toEqual([true, false, false, false]);
    expect(s.botDays).toEqual(['2026-10-20']);
    expect(s.rejected).toEqual({ go: 302, seen: 925 });
    expect(s.byReason).toEqual({ headless: 20, 'old-browser': 1200, 'not-a-click': 2, 'not-own-page': 5, 'self-named': 0, 'not-our-link': 0 });
    // A day with nothing counted and nothing rejected is not a bot day; equal numbers are not either.
    expect(s.perDay[2]).toEqual({ day: '2026-10-22', rejected: { go: 0, seen: 0 }, counted: { go: 0, seen: 0 }, visits: 0, bot: false });
    expect(s.perDay[3]?.bot).toBe(false);
  });

  it('marks the clicks of a day as a bot day when they outrun the book page visits (3.1i)', () => {
    expect(clicksOutrunVisits(BOT_DAY_MIN_CLICKS, 0)).toBe(true);
    // Below the floor a reader whose blocker stops the signal keeps their clicks.
    expect(clicksOutrunVisits(BOT_DAY_MIN_CLICKS - 1, 0)).toBe(false);
    // A rush of real readers: many clicks, but not CLICKS_PER_VISIT_BOT for every visit.
    expect(clicksOutrunVisits(CLICKS_PER_VISIT_BOT * 40, 40)).toBe(false);
    expect(clicksOutrunVisits(CLICKS_PER_VISIT_BOT * 40 + 1, 40)).toBe(true);
    // 4 Nov as measured: 93,363 clicks, 20 signals.
    const days = ['2026-11-26', '2026-11-27', '2026-11-28'];
    const s = summarizeGuard(days, [{}, {}, {}], [{ go: 19, seen: 30 }, { go: 93_363, seen: 20 }, { go: 120, seen: 80 }], [12, 20, 60]);
    expect(s.botDaysOn).toEqual({ go: ['2026-11-27'], seen: [] });
    expect(s.perDay[1]).toEqual({ day: '2026-11-27', rejected: { go: 0, seen: 0 }, counted: { go: 93_363, seen: 20 }, visits: 20, bot: true });
  });

  it('marks the signals of a day as a bot day when they stand far above the range’s median day', () => {
    expect(median([])).toBe(0);
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(signalsSpike(SIGNAL_SPIKE_MIN, 0)).toBe(true);
    // Below the floor a quiet range keeps a good day.
    expect(signalsSpike(SIGNAL_SPIKE_MIN - 1, 0)).toBe(false);
    expect(signalsSpike(SIGNAL_SPIKE_FACTOR * 40, 40)).toBe(false);
    expect(signalsSpike(SIGNAL_SPIKE_FACTOR * 40 + 1, 40)).toBe(true);
    // 16–18 Oct as measured, against readers' days of 2 to 52 signals; nothing turned away.
    const days = ['2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28'];
    const s = summarizeGuard(days, days.map(() => ({})), [{ go: 1, seen: 12 }, { go: 0, seen: 1_800 }, { go: 2, seen: 52 }, { go: 0, seen: 2 }, { go: 1, seen: 30 }], [5, 900, 20, 1, 10]);
    expect(s.botDaysOn).toEqual({ go: [], seen: ['2026-11-25'] });
  });

  it('keeps a busy range whole when no day stands far above its median', () => {
    const days = ['2026-11-24', '2026-11-25', '2026-11-26'];
    const s = summarizeGuard(days, days.map(() => ({})), [{ go: 30, seen: 300 }, { go: 60, seen: 900 }, { go: 20, seen: 250 }], [100, 300, 90]);
    expect(s.botDays).toEqual([]);
  });

  it('takes the usual day from days with signals that are not bot days already', () => {
    expect(usualSignalDay([
      { day: '2026-11-01', seen: 0, rejected: 0 },
      { day: '2026-11-02', seen: 0, rejected: 0 },
      { day: '2026-11-03', seen: 20, rejected: 0 },
      { day: '2026-11-04', seen: 30, rejected: 0 },
      { day: '2026-11-05', seen: 40, rejected: 900 },
      { day: '2026-10-17', seen: 974, rejected: 0 },
    ])).toBe(25);
  });

  it('does not let a bot’s book visits vouch for its clicks', () => {
    const days = ['2026-11-24', '2026-11-25'];
    // 900 book visits among 1,800 signals: 5,000 clicks are fewer than ten per visit, but the visits are the bot's.
    const s = summarizeGuard(days, [{}, {}], [{ go: 3, seen: 20 }, { go: 5_000, seen: 1_800 }], [10, 900], 20);
    expect(s.botDaysOn).toEqual({ go: ['2026-11-25'], seen: ['2026-11-25'] });
  });

  it('marks the scraper days from before the guard from the record, since the store cannot say', () => {
    expect(Object.keys(KNOWN_BOT_DAYS).filter(d => d < '2026-12')).toEqual(['2026-10-16', '2026-10-17', '2026-10-18', '2026-10-19', '2026-10-20', '2026-11-04', '2026-11-30']);
    const s = summarizeGuard(['2026-10-15', '2026-10-17'], [{}, {}], [{ go: 3, seen: 40 }, { go: 406, seen: 974 }]);
    expect(s.botDays).toEqual(['2026-10-17']);
  });

  it('keeps a day’s real clicks beside any number of forged ones, which are caught one by one (2.18t)', () => {
    const s = summarizeGuard(['2026-11-25'], [{ 'go|not-our-link': 1_386, 'seen|self-named': 173 }], [{ go: 3, seen: 28 }], [20], 30);
    expect(s.botDays).toEqual([]);
    expect(s.rejected).toEqual({ go: 1_386, seen: 173 });
  });

  it('leaves out the December waves, each from the count it filled, and keeps the days between (2.18t)', () => {
    const days = ['2026-12-04', '2026-12-07', '2026-12-10', '2026-12-20', '2026-12-26'];
    const s = summarizeGuard(days, days.map(() => ({})), days.map(() => ({ go: 25, seen: 40 })), days.map(() => 10), 40);
    expect(s.botDaysOn).toEqual({ go: ['2026-12-04', '2026-12-20', '2026-12-26'], seen: ['2026-12-07', '2026-12-26'] });
  });

  it('puts the guard into the report, against every market’s clicks', async () => {
    const redis = fakeRedis();
    const opts = { env: PROD, commands: redis.commands, now: NOW };
    await countClick({ provider: 'bookshop', market: 'us', kind: 'product' }, opts);
    await countSignal({ t: 'landing', page: 'home', entry: 'reddit', first: true, opened: false }, opts);
    for (let i = 0; i < BOT_DAY_MIN_REJECTED; i++) await countRejected('go', 'old-browser', opts);
    await countRejected('seen', 'not-own-page', opts);
    const report = await buildReport(7, 'de', redis.commands, NOW);
    if (!report.ok) throw new Error('expected a report');
    expect(report.clicks.total).toBe(0);
    expect(report.guard.botDays).toEqual(['2026-10-04']);
    expect(report.guard.perDay[6]).toEqual({ day: '2026-10-04', rejected: { go: BOT_DAY_MIN_REJECTED, seen: 1 }, counted: { go: 1, seen: 1 }, visits: 0, bot: true });
    expect(report.guard.rejected).toEqual({ go: BOT_DAY_MIN_REJECTED, seen: 1 });
  });

  it('leaves a bot day out of the count it filled and keeps the other (2.18t)', async () => {
    const redis = fakeRedis();
    const opts = { env: PROD, commands: redis.commands, now: NOW };
    await countClick({ provider: 'bookshop', market: 'us', kind: 'product' }, opts);
    await countSignal({ t: 'landing', page: 'home', entry: 'reddit', first: true, opened: false }, opts);
    for (let i = 0; i < BOT_DAY_MIN_REJECTED; i++) await countRejected('go', 'old-browser', opts);
    const report = await buildReport(7, undefined, redis.commands, NOW);
    if (!report.ok) throw new Error('expected a report');
    expect(report.guard.botDaysOn).toEqual({ go: ['2026-10-04'], seen: [] });
    expect(report.clicks.total).toBe(0);
    expect(report.clicks.rows).toEqual([]);
    expect(report.channels.perDay[6]?.clicks).toBe(1);
    // The store is not touched: the click is still there.
    expect(redis.hashes.get('ins:2026-10-04:clicks')?.size).toBe(1);
  });

  it('leaves a signals bot day out of visits and channels, and keeps its clicks (2.18t)', async () => {
    const redis = fakeRedis();
    const opts = { env: PROD, commands: redis.commands, now: NOW };
    await countClick({ provider: 'bookshop', market: 'us', kind: 'product' }, opts);
    await countSignal({ t: 'landing', page: 'home', entry: 'reddit', first: true, opened: false }, opts);
    for (let i = 0; i < BOT_DAY_MIN_REJECTED; i++) await countRejected('seen', 'not-own-page', opts);
    const report = await buildReport(7, undefined, redis.commands, NOW);
    if (!report.ok) throw new Error('expected a report');
    expect(report.guard.botDaysOn).toEqual({ go: [], seen: ['2026-10-04'] });
    expect(report.channels.perDay[6]?.clicks).toBe(0);
    expect(report.channels.rows).toEqual([]);
    expect(report.clicks.total).toBe(1);
  });

  it('leaves out clicks that passed the guard but outran the book page visits (3.1i)', async () => {
    const redis = fakeRedis();
    const opts = { env: PROD, commands: redis.commands, now: NOW };
    const visit = { t: 'book', work: 'OL1168083W', from: 'search', market: 'de', pages: '2', seen: '13-40', picked: true, verdict: 'differs', bought: true, found: false, entry: 'engine' } as const;
    await countSignal(visit, opts);
    for (let i = 0; i < BOT_DAY_MIN_CLICKS; i++) await countClick({ provider: 'bookshop', market: 'us', kind: 'product' }, opts);
    const report = await buildReport(7, undefined, redis.commands, NOW);
    if (!report.ok) throw new Error('expected a report');
    expect(report.guard.botDaysOn).toEqual({ go: ['2026-10-04'], seen: [] });
    expect(report.guard.perDay[6]?.visits).toBe(1);
    expect(report.clicks.total).toBe(0);
    // The visit stays: only the count the scraper filled is left out.
    expect(report.books.visits).toBe(1);

    // With enough book page visits behind them the same clicks count.
    for (let i = 0; i < BOT_DAY_MIN_CLICKS / CLICKS_PER_VISIT_BOT; i++) await countSignal(visit, opts);
    const busy = await buildReport(7, undefined, redis.commands, NOW);
    if (!busy.ok) throw new Error('expected a report');
    expect(busy.guard.botDays).toEqual([]);
    expect(busy.clicks.total).toBe(BOT_DAY_MIN_CLICKS);
  });

  it('catches a scraper that ran most of the week against the week before (3.1i)', async () => {
    const redis = fakeRedis();
    const visit = { t: 'landing', page: 'home', entry: 'reddit', first: true, opened: false } as const;
    const put = async (day: string, n: number) => {
      for (let i = 0; i < n; i++) await countSignal(visit, { env: PROD, commands: redis.commands, now: new Date(`${day}T08:00:00Z`) });
    };
    // The week before: readers' days. This week: four days at 400 signals, three quiet.
    for (const day of ['2026-09-21', '2026-09-22', '2026-09-23', '2026-09-24', '2026-09-25', '2026-09-26', '2026-09-27']) await put(day, 20);
    for (const day of ['2026-09-28', '2026-09-29', '2026-09-30', '2026-10-01']) await put(day, 400);
    for (const day of ['2026-10-02', '2026-10-03', '2026-10-04']) await put(day, 20);
    const report = await buildReport(7, undefined, redis.commands, NOW);
    if (!report.ok) throw new Error('expected a report');
    expect(report.guard.botDaysOn.seen).toEqual(['2026-09-28', '2026-09-29', '2026-09-30', '2026-10-01']);
  });

  it('does not let a few stray rejections erase a real click (2.18t)', async () => {
    const redis = fakeRedis();
    const opts = { env: PROD, commands: redis.commands, now: NOW };
    await countClick({ provider: 'bookshop', market: 'us', kind: 'product' }, opts);
    for (let i = 0; i < 3; i++) await countRejected('go', 'old-browser', opts);
    const report = await buildReport(7, undefined, redis.commands, NOW);
    if (!report.ok) throw new Error('expected a report');
    expect(report.guard.botDays).toEqual([]);
    expect(report.clicks.total).toBe(1);
  });

  it('leaves a known scraper day out of the range before, too (2.18t)', async () => {
    const redis = fakeRedis();
    const at = new Date('2026-11-05T12:00:00Z');
    await countClick({ provider: 'bookshop', market: 'us', kind: 'product' }, { env: PROD, commands: redis.commands, now: new Date('2026-11-04T08:00:00Z') });
    const report = await buildReport(7, undefined, redis.commands, at);
    if (!report.ok) throw new Error('expected a report');
    expect(report.guard.botDaysOn.go).toEqual(['2026-11-04']);
    expect(report.clicks.total).toBe(0);
    const week = await buildReport(7, undefined, redis.commands, new Date('2026-11-09T12:00:00Z'));
    if (!week.ok) throw new Error('expected a report');
    expect(week.previousTotal).toBe(0);
  });
});
