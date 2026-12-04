/**
 * Wikidata as the second source for the first-publication year (ROADMAP 6.16
 * Weg B, SPEC E24): read the SPARQL answer as one year or none, state a year
 * only where it agrees with Open Library, and never read silence as "no year".
 *
 * The answers below are written in the shape `query.wikidata.org` returns
 * (`application/sparql-results+json`), not recorded: the endpoint was not
 * reachable from the session that wrote them (docs/umgang.md §16).
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { firstYearQuery, getWikidataFirstYear, parseFirstYear, type SparqlResponse } from '../sources/wikidata';
import { withSecondSourceYear } from '../firstyears';
import type { Work } from '../model';

const row = (item: string, date?: string) => ({
  item: { value: `http://www.wikidata.org/entity/${item}` },
  ...(date ? { date: { value: date } } : {}),
});
const answer = (...bindings: ReturnType<typeof row>[]): SparqlResponse => ({ results: { bindings } });

const work = (id: string, year?: number): Work => ({
  id, title: id, authors: ['A'],
  ...(year !== undefined ? { firstPublishYear: year, firstPublishYearSource: 'openlibrary' as const } : {}),
});

describe('parseFirstYear', () => {
  it('takes the earliest date of an item', () => {
    expect(parseFirstYear(answer(row('Q1', '1975-10-17T00:00:00Z'), row('Q1', '1976-01-01T00:00:00Z'))))
      .toEqual({ kind: 'year', year: 1975, items: ['Q1'] });
  });

  it('reads a year before the common era', () => {
    expect(parseFirstYear(answer(row('Q2', '-0400-01-01T00:00:00Z')))).toEqual({ kind: 'year', year: -400, items: ['Q2'] });
  });

  it('answers none for no item, an item without a date, or items that disagree', () => {
    expect(parseFirstYear(answer())).toEqual({ kind: 'none' });
    expect(parseFirstYear({})).toEqual({ kind: 'none' });
    expect(parseFirstYear(answer(row('Q3')))).toEqual({ kind: 'none' });
    // The novella and the novel under one work id (Ender's Game, 2026-10-19): not this function's call.
    expect(parseFirstYear(answer(row('Q4', '1977-08-01T00:00:00Z'), row('Q5', '1985-01-15T00:00:00Z')))).toEqual({ kind: 'none' });
  });

  it('keeps a year when two items agree and one has no date', () => {
    expect(parseFirstYear(answer(row('Q6', '1963-01-14T00:00:00Z'), row('Q7'), row('Q8', '1963-06-01T00:00:00Z'))))
      .toEqual({ kind: 'year', year: 1963, items: ['Q6', 'Q7', 'Q8'] });
  });
});

describe('firstYearQuery', () => {
  it('asks by Open Library work id and refuses anything else', () => {
    expect(firstYearQuery('OL81632W')).toContain('wdt:P648 "OL81632W"');
    expect(() => firstYearQuery('OL1W" } DROP')).toThrow();
  });
});

describe('withSecondSourceYear', () => {
  it('states the year where Wikidata names the same one', () => {
    const agreed = withSecondSourceYear(work('OL1865528W', 1963), { kind: 'year', year: 1963, items: ['Q1'] });
    expect(agreed.firstPublishYear).toBe(1963);
    expect(agreed.firstPublishYearSource).toBe('checked');
  });

  it('keeps both years on a different year, quoted, neither stated (Julian: „Beide nennen“)', () => {
    const bellJar = work('OL1865528W', 1948); // Open Library's stray 1948 (2026-11-03)
    expect(withSecondSourceYear(bellJar, { kind: 'year', year: 1963, items: ['Q1'] }))
      .toEqual({ ...bellJar, wikidataFirstYear: 1963 });
  });

  it('keeps quoting Open Library alone on none or silence', () => {
    const bellJar = work('OL1865528W', 1948);
    expect(withSecondSourceYear(bellJar, { kind: 'none' })).toEqual(bellJar);
    expect(withSecondSourceYear(bellJar, { kind: 'silent' })).toEqual(bellJar);
  });

  it('never adds a year the catalogue did not have', () => {
    expect(withSecondSourceYear(work('OL0W'), { kind: 'year', year: 1900, items: ['Q1'] })).toEqual(work('OL0W'));
  });

  it('leaves a row of the checked file alone', () => {
    const gatsby: Work = { ...work('OL468431W'), firstPublishYear: 1925, firstPublishYearSource: 'checked' };
    expect(withSecondSourceYear(gatsby, { kind: 'year', year: 1920, items: ['Q1'] })).toEqual(gatsby);
  });
});

describe('getWikidataFirstYear', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('asks the query service once and reads the answer', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(answer(row('Q7', '1975-10-17T00:00:00Z'))), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    expect(await getWikidataFirstYear('OL81632W')).toEqual({ kind: 'year', year: 1975, items: ['Q7'] });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = String((fetchMock.mock.calls[0] as unknown[])[0]);
    expect(new URL(url).hostname).toBe('query.wikidata.org');
  });

  it('reports silence, not absence, on an error status or a network failure', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('busy', { status: 503 })));
    expect(await getWikidataFirstYear('OL81632W')).toEqual({ kind: 'silent' });
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('fetch failed'); }));
    expect(await getWikidataFirstYear('OL81632W')).toEqual({ kind: 'silent' });
  });

  it('does not ask for a malformed id', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect(await getWikidataFirstYear('t:x::a:y')).toEqual({ kind: 'none' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
