/**
 * Stops asking Google Books once Google says the day is spent
 * (SPEC §8.7 point 5). Server-side only.
 *
 * Read from the Cloud console on 2026-09-07: **1,000 queries per day**, of
 * which a day of development had already used 298. A search costs one and a
 * cold detail page two, so the ceiling is around 500 cold detail pages a day.
 * Running into that ceiling unchecked means every further request answers
 * with an error, for the rest of the day, on every page view.
 *
 * The plan called for a daily counter. A counter cannot be honest here: the
 * Next data cache serves the title search for an hour and the ISBN lookup for
 * a day, and nothing tells this code which of its calls actually left the
 * machine. Counting them all would throttle the site long before the real
 * limit — an expensive mistake in the wrong direction.
 *
 * So the trigger is Google's own answer. It is exact, it costs nothing, and
 * it distinguishes the day being over from a momentary rate limit. What it
 * must never do is mistake a misconfigured key for an exhausted quota: a 403
 * without a quota reason leaves the breaker shut, so a wrong key fails loudly
 * per request instead of silently disabling Google for a day.
 *
 * The breaker is the last line, not a warning: by the time it opens the day is
 * already spent. It therefore writes one ungated `bb.google` line per opening,
 * so that the Vercel log shows *that* it happened; the alarm that comes **in
 * time** counts on Google's side and belongs in Cloud Monitoring (ROADMAP 0.13).
 */
import { HttpError } from './sources/http';

export type QuotaVerdict =
  /** The day's quota is gone; do not ask again until it resets. */
  | 'daily'
  /** Too many requests just now; a short pause is enough. */
  | 'rate'
  /** Not a quota problem at all. */
  | 'other';

/** Pause after a per-minute limit, well over the one-minute window. */
export const RATE_PAUSE_MS = 90_000;

/**
 * What kind of refusal is this? Google reports both an exhausted daily quota
 * and a bad API key as 403; only the body tells them apart.
 */
export function classifyQuotaError(error: unknown): QuotaVerdict {
  if (!(error instanceof HttpError)) return 'other';
  if (error.status !== 403 && error.status !== 429) return 'other';
  const body = error.body.toLowerCase();
  if (body.includes('dailylimitexceeded') || body.includes('quotaexceeded')) return 'daily';
  // Google's newer form for the same thing: 429 RESOURCE_EXHAUSTED with reason
  // `rateLimitExceeded`, told from a per-minute limit only by the limit it names
  // (`quota_limit: defaultPerDayPerProject`, "Queries per day"). Read as a rate
  // limit it would only pause 90 s per instance while the day is gone (2.18f, 2026-12-12).
  if (body.includes('perday') || body.includes('per day')) return 'daily';
  if (body.includes('ratelimitexceeded')) return 'rate';
  // A 429 with no reason we recognise is still too many requests, but it is
  // not evidence that the day is over.
  return error.status === 429 ? 'rate' : 'other';
}

/**
 * Milliseconds until Google's daily quota resets, which happens at midnight
 * Pacific time whatever the server's own clock says.
 *
 * A day on which Pacific time changes offset is 23 or 25 hours long, so this
 * can be an hour out twice a year. An hour of caution once every six months
 * is not worth a date library.
 */
export function pacificMsUntilReset(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(now);
  const value = (type: string) => Number(parts.find(p => p.type === type)?.value ?? 0);
  // Intl renders midnight as hour 24 in some runtimes.
  const hour = value('hour') % 24;
  const elapsed = ((hour * 60 + value('minute')) * 60 + value('second')) * 1000;
  return 24 * 60 * 60 * 1000 - elapsed;
}

/**
 * One structured line when the breaker opens, written **without** a DEBUG
 * guard. That is the same deliberate exception as `lib/clicks.ts`, for the
 * same reason: this is the operation's telemetry, not debugging. In
 * production DEBUG is unset, so a `debug()` line would be invisible and the
 * day Google shut the door would leave no trace anywhere but the Cloud
 * console.
 *
 * It is **not** a warning before the limit. Nothing on this machine can count
 * the requests that actually left it (see the header), so the early alarm has
 * to come from Google's own side — the quota alert in Cloud Monitoring
 * (ROADMAP 0.13). This line says, in the Vercel log, that it has happened and
 * when the pause lifts.
 */
function logQuotaEvent(verdict: 'daily' | 'rate', pauseMs: number, now: number): void {
  try {
    console.warn(`bb.google ${JSON.stringify({
      event: verdict === 'daily' ? 'daily-limit' : 'rate-limit',
      pausedForS: Math.round(pauseMs / 1000),
      until: new Date(now + pauseMs).toISOString(),
      at: new Date(now).toISOString(),
    })}`);
  } catch {
    // A log line is not worth breaking a page over.
  }
  // A mail to Julian when the day's quota is gone (lib/alerts.ts), once a Pacific day. Loaded only now:
  // the alert knows the store, and this module is imported where the store must not follow.
  if (verdict === 'daily') {
    const until = new Date(now + pauseMs);
    void import('./alerts')
      .then(({ sendAlert, googleQuotaMail }) => sendAlert(`google-quota:${until.toISOString().slice(0, 10)}`, googleQuotaMail(until)))
      .catch(() => {});
  }
}

/** When the breaker opens, in ms since the epoch; 0 while it is shut. */
let closedUntil = 0;

/** May we spend a Google request right now? */
export function googleAvailable(now = Date.now()): boolean {
  return now >= closedUntil;
}

/** How long the current pause still lasts, in seconds. 0 when open for business. */
export function googlePausedFor(now = Date.now()): number {
  return Math.max(0, Math.ceil((closedUntil - now) / 1000));
}

/**
 * Records a failed Google request. Returns what it made of it, so callers can
 * log or test it.
 */
export function noteGoogleFailure(error: unknown, now = Date.now()): QuotaVerdict {
  const verdict = classifyQuotaError(error);
  if (verdict === 'other') return verdict;
  const pause = verdict === 'daily' ? pacificMsUntilReset(new Date(now)) : RATE_PAUSE_MS;
  const until = now + pause;
  if (until > closedUntil) {
    // A request already in flight when the day ran out fails a moment later
    // and pushes the pause by milliseconds; that is the same stop, not a new one.
    if (verdict === 'daily' && now >= dailyUntil) dailyStops += 1;
    if (verdict === 'daily') dailyUntil = until;
    closedUntil = until;
    logQuotaEvent(verdict, pause, now);
  }
  return verdict;
}

/**
 * Daily stops noted since the last call, for the analytics (ROADMAP 3.1a,
 * K11). Kept here and handed out rather than written from this module,
 * because counting needs the request's `after()`, which a library cannot
 * reach; the routes that can spend a Google request take them after
 * answering. Per instance, like the breaker itself.
 */
let dailyStops = 0;
/** Until when the current daily stop lasts, so a late refusal is not counted twice. */
let dailyUntil = 0;

export function takeDailyStops(): number {
  const n = dailyStops;
  dailyStops = 0;
  return n;
}

/** For tests. */
export function resetGoogleQuota(): void {
  closedUntil = 0;
  dailyStops = 0;
  dailyUntil = 0;
}
