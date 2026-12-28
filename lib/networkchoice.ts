/**
 * The question before a shop link that runs through Awin (ROADMAP 4.14;
 * Julian, 2026-12-28: „Beim Klick fragen“). Pure.
 *
 * Awin's terms ask the publisher for the reader's consent before its cookie
 * (GDPR annex 2.2), and its click link counts a missing `cons` as consent
 * given (docs/recht-shop-modus.md §2.1). So a link is built with `cons=0`
 * (`viaAwin` in lib/buylinks.ts), `/go/` never forwards to Awin without an
 * answer, and only an answer given here turns it into `cons=1`. A reader who
 * declines goes straight to the shop and never reaches Awin.
 *
 * The answer holds for one click and is stored nowhere.
 */
export const CHOICE_PARAM = 'network';
export type NetworkChoice = 'yes' | 'no';

const AWIN = 'https://www.awin1.com/cread.php';

export function throughNetwork(url: string): boolean {
  return url.startsWith(`${AWIN}?`);
}

/** The address an answer leads to: Awin with the consent named, or the shop itself. */
export function urlForChoice(url: string, choice: NetworkChoice): string {
  if (!throughNetwork(url)) return url;
  const target = new URL(url);
  if (choice === 'no') return target.searchParams.get('ued')!;
  target.searchParams.set('cons', '1');
  return target.toString();
}

/**
 * The answer a request to `/go/` carries. A "yes" counts only when it comes
 * from a page of this site: a link elsewhere must not consent for the reader.
 * A browser that sends no `Sec-Fetch-Site` is believed, or it would be asked
 * for ever.
 */
export function choiceOf(params: URLSearchParams, fetchSite: string | null): NetworkChoice | undefined {
  const raw = params.get(CHOICE_PARAM);
  if (raw === 'no') return 'no';
  if (raw === 'yes' && (!fetchSite || fetchSite === 'same-origin')) return 'yes';
  return undefined;
}

/** The page that asks, for a click on `path` (a `/go/…` path with its query). */
export function askHref(path: string): string {
  return `/leave?${new URLSearchParams({ to: path })}`;
}

/** The click behind the question, or undefined unless it is one of our own `/go/` paths. */
export function clickPath(raw: unknown): URL | undefined {
  if (typeof raw !== 'string' || !raw.startsWith('/go/')) return undefined;
  const base = 'https://site.invalid';
  try {
    const url = new URL(raw, base);
    return url.origin === base && url.pathname.startsWith('/go/') ? url : undefined;
  } catch {
    return undefined;
  }
}

export function choiceHref(click: URL, choice: NetworkChoice): string {
  const params = new URLSearchParams(click.search);
  params.set(CHOICE_PARAM, choice);
  return `${click.pathname}?${params}`;
}

/** The Awin shop a `/go/` path names, by retailer id: `waterstones`, `waterstones-title`, `local/…?id=genialokal`. */
export function shopIdOf(click: URL): string | undefined {
  const provider = click.pathname.split('/')[2];
  return provider === 'local' ? click.searchParams.get('id') ?? undefined : provider?.replace(/-(title|search)$/, '');
}
