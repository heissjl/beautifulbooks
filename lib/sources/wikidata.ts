/**
 * Wikidata as the second source for a work's first-publication year
 * (ROADMAP 6.16, Weg B; SPEC E24). Server only.
 *
 * One question per work: which Wikidata items carry this Open Library work
 * id (P648), and what are their publication dates (P577)? The answer is
 * only ever used to **confirm** Open Library's year — the page says "First
 * published in …" where the two agree and keeps quoting Open Library
 * everywhere else (`lib/firstyears.ts`, `withSecondSourceYear`). Wikidata on
 * its own is no better: in the October check it was wrong or disputed for 3
 * of 22 differences (Ender's Game dated by the novella, Murakami and Capote a
 * year off).
 *
 * Asked on a book page's page 0 only, beside Open Library's editions page,
 * never from a search, a mosaic, a sibling's or a later page. A day of the
 * data cache per work makes the first visitor of the day pay for it, at most
 * `WIKIDATA_TIMEOUT_MS`.
 *
 * A failure is never a finding (N12): `silent` keeps the page where it was,
 * quoting Open Library, and is not to be read as "Wikidata has no year".
 */
import { fetchJson, isTimeout } from './http';
import { debug } from '../debug';

const ENDPOINT = 'https://query.wikidata.org/sparql';

/**
 * Short on purpose: the editions page this runs beside takes 1–3 s cold, and
 * a year is not worth making a book page wait longer than that. Past it the
 * page quotes Open Library, as it did before.
 */
export const WIKIDATA_TIMEOUT_MS = 2500;

/** A day, like the work record it is compared with (OL_REVALIDATE.work). */
export const WIKIDATA_REVALIDATE_S = 86_400;

export type WikidataYear =
  /** Every item with this work id agrees on the earliest year. */
  | { kind: 'year'; year: number; items: string[] }
  /** Asked and answered: no item, no date, or items that disagree. */
  | { kind: 'none' }
  /** Not answered: timeout, network, an error status. Says nothing about the book. */
  | { kind: 'silent' };

interface SparqlBinding {
  item?: { value: string };
  date?: { value: string };
}

export interface SparqlResponse {
  results?: { bindings?: SparqlBinding[] };
}

const WORK_ID = /^OL\d+W$/;

/** The SPARQL text for one work; the id is checked first, so nothing else reaches the query. */
export function firstYearQuery(workId: string): string {
  if (!WORK_ID.test(workId)) throw new Error(`not an Open Library work id: ${workId}`);
  return `SELECT ?item ?date WHERE { ?item wdt:P648 "${workId}" . OPTIONAL { ?item wdt:P577 ?date } }`;
}

/** The year of an xsd:dateTime as Wikidata writes it (`1925-04-10T00:00:00Z`, `-0400-01-01T00:00:00Z`). */
function yearOf(value: string): number | undefined {
  const m = /^(-?)(\d{1,4})-/.exec(value);
  if (!m) return undefined;
  const y = Number(m[2]);
  return m[1] === '-' ? -y : y;
}

/**
 * Pure: the answer read as one year or none. Each item counts with its
 * earliest date; two items that name different years are not resolved here —
 * which one is the novel and which the novella is a reader's question, so the
 * answer is `none` and the page keeps the quote.
 */
export function parseFirstYear(body: SparqlResponse): WikidataYear {
  const earliest = new Map<string, number | undefined>();
  for (const b of body.results?.bindings ?? []) {
    const item = b.item?.value?.split('/').pop();
    if (!item) continue;
    const year = b.date?.value ? yearOf(b.date.value) : undefined;
    const known = earliest.get(item);
    if (!earliest.has(item) || (year !== undefined && (known === undefined || year < known))) earliest.set(item, year);
  }
  const years = new Set([...earliest.values()].filter((y): y is number => y !== undefined));
  if (years.size !== 1) return { kind: 'none' };
  return { kind: 'year', year: [...years][0], items: [...earliest.keys()].sort() };
}

export async function getWikidataFirstYear(workId: string): Promise<WikidataYear> {
  if (!WORK_ID.test(workId)) return { kind: 'none' };
  const url = `${ENDPOINT}?format=json&query=${encodeURIComponent(firstYearQuery(workId))}`;
  try {
    const body = await fetchJson<SparqlResponse>(url, { timeoutMs: WIKIDATA_TIMEOUT_MS, revalidate: WIKIDATA_REVALIDATE_S });
    return parseFirstYear(body);
  } catch (err) {
    debug('wikidata', `first year ${workId} ${isTimeout(err) ? 'timed out' : 'failed'}: ${(err as Error).message}`);
    return { kind: 'silent' };
  }
}
