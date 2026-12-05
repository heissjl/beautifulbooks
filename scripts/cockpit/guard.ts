/**
 * The local server's checks, pure so they are tested (ROADMAP 6.54).
 */
import { randomBytes, timingSafeEqual } from 'node:crypto';

export function makeToken(): string {
  return randomBytes(24).toString('base64url');
}

export function tokenMatches(given: string | null | undefined, token: string): boolean {
  if (!given) return false;
  const a = Buffer.from(given), b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * The one tailnet name the Cockpit answers to besides 127.0.0.1, when it is set at start (`COCKPIT_TAILNET_HOST`):
 * `tailscale serve` hands the Mac's port to the devices of Julian's own tailnet as https://<name> (Julian, 2026-12-05:
 * „Ja, Cockpit über tailscale"). A bare host name only, nothing else is taken.
 */
export function tailnetHost(value: string | undefined): string | undefined {
  const v = (value ?? '').trim().toLowerCase();
  return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.ts\.net$/.test(v) ? v : undefined;
}

/** Only 127.0.0.1 or localhost on our port, or the one tailnet name: a page that rebinds its own name to 127.0.0.1 is refused. */
export function hostAllowed(host: string | undefined, port: number, tailnet?: string): boolean {
  return host === `127.0.0.1:${port}` || host === `localhost:${port}` || (!!tailnet && host === tailnet);
}

/** A POST may come from our own page or from no page at all (curl), never from another origin. */
export function originAllowed(origin: string | undefined, port: number, tailnet?: string): boolean {
  return origin === undefined || origin === `http://127.0.0.1:${port}` || origin === `http://localhost:${port}` || (!!tailnet && origin === `https://${tailnet}`);
}

export function shotFileName(route: string, width: number): string {
  const slug = route.replace(/^\/+|\/+$/g, '').replace(/[^\w]+/g, '-') || 'start';
  return `${slug}-${width}.png`;
}
