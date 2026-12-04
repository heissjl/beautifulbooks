/**
 * End-to-end through the data layer with a mocked fetch that serves the
 * recorded fixtures by URL (Open Library and Google Books). Covers SPEC §3
 * F1/F2, §4 N2 (two calls per search), F3.3 (a failing source does not fail
 * the request) and E4/E5 (Google covers attach to Open Library works only).
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetGoogleQuota } from '../googlequota';
import { search } from '../search';
import { MAX_EDITIONS_SCANNED, getWorkDetail, getWorkPage } from '../work';
import { authorMatchKey, normalizeTitle } from '../normalize';

const FIXTURES = path.join(__dirname, '..', '__fixtures__');
const fixture = (slug: string, file: string) => JSON.parse(readFileSync(path.join(FIXTURES, slug, file), 'utf8'));
/** Later edition pages exist for Gatsby only; missing pages mean "no more entries". */
function tryFixture(slug: string, file: string): { entries: unknown[] } | undefined {
  try {
    return fixture(slug, file);
  } catch {
    return undefined;
  }
}

const SLUG_BY_QUERY: Record<string, string> = {
  'mumbo jumbo': 'mumbo-jumbo',
  '1984': '1984',
  "gravity's rainbow": 'gravitys-rainbow',
  'the great gatsby': 'the-great-gatsby',
  'pride and prejudice': 'pride-and-prejudice',
};

type Route = (url: URL) => { status?: number; body?: unknown } | undefined;

/** Default: serve the recorded Google search fixture for a known query, else 429. */
const googleFixture: Route = url => {
  const q = (url.searchParams.get('q') ?? '').replace(/^intitle:/, '');
  const slug = SLUG_BY_QUERY[q];
  return slug ? { body: fixture(slug, 'googlebooks-search.json') } : { status: 429 };
};
let googleBooks: Route = googleFixture;
/** Wikidata's answer in the shape of the query service; by default it names no item (6.16 Weg B). */
const noItem = () => ({ body: { results: { bindings: [] } } });
let wikidata: (url: URL) => { status?: number; body?: unknown } = noItem;
const calls: string[] = [];

/** Serves Open Library fixtures; Google Books behaviour is pluggable per test. */
function route(url: URL): { status?: number; body?: unknown } {
  const q = url.searchParams.get('q') ?? '';
  if (url.hostname === 'www.googleapis.com') return googleBooks(url) ?? { status: 429 };
  if (url.hostname === 'query.wikidata.org') return wikidata(url);
  if (url.pathname === '/search.json' && q.startsWith('key:/works/')) {
    const id = q.replace('key:/works/', '');
    for (const slug of Object.values(SLUG_BY_QUERY)) {
      const doc = fixture(slug, 'openlibrary-search.json').docs.find((d: { key: string }) => d.key === `/works/${id}`);
      if (doc) return { body: { docs: [doc] } };
    }
    return { body: { docs: [] } };
  }
  if (url.pathname === '/search.json') {
    const slug = SLUG_BY_QUERY[q];
    return slug ? { body: fixture(slug, 'openlibrary-search.json') } : { body: { docs: [] } };
  }
  const w = url.pathname.match(/^\/works\/(OL\d+W)\.json$/);
  if (w) {
    for (const slug of Object.values(SLUG_BY_QUERY)) {
      if (fixture(slug, 'openlibrary-editions.json').workId !== w[1]) continue;
      return { body: fixture(slug, 'openlibrary-work.json') };
    }
    return { status: 404 };
  }
  const m = url.pathname.match(/^\/works\/(OL\d+W)\/editions\.json$/);
  if (m) {
    for (const slug of Object.values(SLUG_BY_QUERY)) {
      const f = fixture(slug, 'openlibrary-editions.json');
      if (f.workId !== m[1]) continue;
      const offset = Number(url.searchParams.get('offset') ?? 0);
      // Only Gatsby has later pages recorded; everything else ends after page 0.
      const page = offset === 0 ? f : tryFixture(slug, `openlibrary-editions-${offset}.json`);
      return { body: { size: f.size, entries: page?.entries ?? [] } };
    }
    return { status: 404 };
  }
  return { status: 404 };
}

beforeEach(() => {
  // The Google breaker is module state: one test that provokes a 429 would
  // otherwise silence Google for every test after it (lib/googlequota.ts).
  resetGoogleQuota();
  calls.length = 0;
  googleBooks = googleFixture;
  wikidata = noItem;
  vi.stubGlobal('fetch', vi.fn(async (input: string | URL) => {
    const url = new URL(String(input));
    calls.push(url.toString());
    const { status = 200, body = {} } = route(url);
    return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  }));
});
afterEach(() => vi.unstubAllGlobals());

describe('search', () => {
  it('makes exactly one external call and spends no Google quota (N2, §8.7)', async () => {
    const r = await search('mumbo jumbo');
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain('openlibrary.org/search.json');
    // Google used to run alongside this call to hang extra covers on the
    // cards. Since step 14 each card fetches its own mosaic from Open
    // Library, and measured over five searches that made the Google covers
    // redundant every time — so a search now costs nothing of the 1,000 a day.
    expect(calls.some(u => u.includes('googleapis.com'))).toBe(false);
    expect(r.works[0].id).toBe('OL30751W');
    expect(r.works[0].authors[0]).toBe('Ishmael Reed');
    expect(r.language).toBe('all');
  });

  it('returns nothing for an empty query without calling anyone', async () => {
    const r = await search('   ');
    expect(r.works).toEqual([]);
    expect(calls).toHaveLength(0);
  });

  it('builds the mosaic from Open Library alone, and only Open Library makes works', async () => {
    const r = await search('mumbo jumbo');
    expect(r.works[0].id).toBe('OL30751W');
    expect(r.works[0].coverUrls[0]).toContain('covers.openlibrary.org');
    expect(r.works[0].coverUrls.every(u => u.includes('covers.openlibrary.org'))).toBe(true);
    expect(r.works.every(w => /^OL\d+W$/.test(w.id))).toBe(true);
  });

  it('meets the acceptance criteria for the five queries', async () => {
    const gatsby = await search('the great gatsby');
    const fitz = gatsby.works.filter(w => authorMatchKey(w.authors[0]) === 'f fitzgerald' && normalizeTitle(w.title) === 'great gatsby');
    expect(fitz).toHaveLength(1);
    expect(gatsby.works[0].id).toBe('OL468431W');

    const orwell = await search('1984');
    expect(orwell.works[0].authors[0]).toBe('George Orwell');

    const pynchon = await search("gravity's rainbow");
    expect(pynchon.works[0].id).toBe('OL2636675W');

    const austen = await search('pride and prejudice');
    expect(austen.works[0].id).toBe('OL66554W');
    expect(austen.works.some(w => /zombies/i.test(w.title))).toBe(true);
  });

  it('ignores Google volumes offered during a search, however tempting (E4)', async () => {
    // The recording still holds volumes for this query; nothing must reach
    // the result. E5 (Google never creates works) is exercised on the detail
    // page, which is the only place Google still runs.
    googleBooks = () => ({
      body: {
        items: [
          { id: 'g1', volumeInfo: { title: 'Mumbo Jumbo', authors: ['Ishmael Reed'], imageLinks: { thumbnail: 'http://books.google.com/g1?zoom=1' }, language: 'de' } },
          { id: 'g3', volumeInfo: { title: 'Mumbo Jumbo', authors: ['Nobody Known'], imageLinks: { thumbnail: 'http://books.google.com/g3?zoom=1' } } },
        ],
      },
    });
    const r = await search('mumbo jumbo');
    expect(calls.some(u => u.includes('googleapis.com'))).toBe(false);
    expect(r.works[0].coverUrls.some(u => u.includes('books.google.com'))).toBe(false);
    expect(r.works.some(w => w.authors[0] === 'Nobody Known')).toBe(false);
  });

  it('filters works by language while keeping works without language data (F1.2)', async () => {
    const all = await search('1984');
    const de = await search('1984', { language: 'de' });
    expect(de.works.length).toBeLessThan(all.works.length);
    expect(de.works[0].authors[0]).toBe('George Orwell');
    expect(de.works.every(w => w.languages.length === 0 || w.languages.includes('de'))).toBe(true);
    expect(de.language).toBe('de');
    expect((await search('1984', { language: 'nonsense' })).language).toBe('all');
  });
});

describe('getWorkPage', () => {
  const GATSBY = 'OL468431W';

  it('returns the first page with the work, the source total and the next offset', async () => {
    const p = await getWorkPage(GATSBY);
    expect(p!.work.title).toBe('The Great Gatsby');
    expect(p!.page).toMatchObject({ offset: 0, limit: 100, total: 1180, nextOffset: 100 });
    expect(p!.editions.length).toBeGreaterThan(0);
    expect(p!.signatures).toBeUndefined();
  });

  it('asks Google Books once on the first page and never for ISBNs (SPEC 13a)', async () => {
    await getWorkPage(GATSBY, { offset: 0 });
    const google = calls.filter(u => u.includes('googleapis'));
    // One title search. The ten ISBN lookups that used to run here now happen
    // when a cover is selected (lib/isbn.ts), which is the whole point of 13a.
    expect(google).toHaveLength(1);
    expect(decodeURIComponent(google[0])).toContain('intitle:');
    expect(google.some(u => u.includes('isbn:'))).toBe(false);

    calls.length = 0;
    const p = await getWorkPage(GATSBY, { offset: 100 });
    expect(calls.some(u => u.includes('googleapis'))).toBe(false);
    expect(p!.editions.every(e => e.source === 'openlibrary')).toBe(true);
  });

  describe('the first-publication year against Wikidata (6.16 Weg B, E24)', () => {
    const NINETEEN = 'OL1168083W'; // Open Library: 1949; not in data/first-years.json
    const says = (year: string) => () => ({
      body: { results: { bindings: [{ item: { value: 'http://www.wikidata.org/entity/Q208460' }, date: { value: `${year}-06-08T00:00:00Z` } }] } },
    });
    const wikidataCalls = () => calls.filter(u => u.includes('query.wikidata.org'));

    it('states the year where Wikidata names the same one, with one request on page 0', async () => {
      wikidata = says('1949');
      const p = await getWorkPage(NINETEEN, { offset: 0, googleBooks: false, firstYearCheck: true });
      expect(p!.work.firstPublishYear).toBe(1949);
      expect(p!.work.firstPublishYearSource).toBe('checked');
      expect(wikidataCalls()).toHaveLength(1);
    });

    it('quotes both where Wikidata names another year, and Open Library alone where it fails', async () => {
      wikidata = says('1950');
      expect((await getWorkPage(NINETEEN, { offset: 0, googleBooks: false, firstYearCheck: true }))!.work)
        .toMatchObject({ firstPublishYear: 1949, firstPublishYearSource: 'openlibrary', wikidataFirstYear: 1950 });
      wikidata = () => ({ status: 503 });
      const silent = await getWorkPage(NINETEEN, { offset: 0, googleBooks: false, firstYearCheck: true });
      expect(silent!.work).toMatchObject({ firstPublishYear: 1949, firstPublishYearSource: 'openlibrary' });
      expect(silent!.work.wikidataFirstYear).toBeUndefined();
    });

    it('asks nobody unless the caller wants it, on a later page, or for a year the file already holds', async () => {
      wikidata = says('1949');
      await getWorkPage(NINETEEN, { offset: 0, googleBooks: false });
      await getWorkPage(NINETEEN, { offset: 100, googleBooks: false, firstYearCheck: true });
      await getWorkPage(GATSBY, { offset: 0, googleBooks: false, firstYearCheck: true });
      expect(wikidataCalls()).toHaveLength(0);
    });
  });

  it('marks page 0 as built without Google when Google failed, so the route caches it a minute (2.18e)', async () => {
    googleBooks = () => ({ status: 503 });
    const silent = await getWorkPage(GATSBY, { offset: 0 });
    expect(silent!.googleSilent).toBe(true);
    expect(silent!.editions.length).toBeGreaterThan(0);

    // The default fixture router answers 429 for "intitle:… inauthor:…"; this one answers the title search.
    resetGoogleQuota();
    googleBooks = url => (url.searchParams.get('q')?.startsWith('intitle:') ? { body: fixture('the-great-gatsby', 'googlebooks-search.json') } : { status: 429 });
    const full = await getWorkPage(GATSBY, { offset: 0 });
    expect(full!.googleSilent).toBeUndefined();
    // A later page never asks Google and is never marked.
    expect((await getWorkPage(GATSBY, { offset: 100 }))!.googleSilent).toBeUndefined();
  });

  it('spends no Google request when the caller does not want one (mosaics)', async () => {
    // A result list of twenty cards would otherwise cost twenty title
    // searches, twenty times the figure §8.7 plans the quota against.
    const p = await getWorkPage(GATSBY, { offset: 0, googleBooks: false });
    expect(calls.some(u => u.includes('googleapis'))).toBe(false);
    expect(p!.covers.length).toBeGreaterThan(3);
    expect(p!.editions.every(e => e.source === 'openlibrary')).toBe(true);
  });

  it('serves different editions per page, which is the point of paging (SPEC §9.1 A)', async () => {
    const [first, second] = await Promise.all([getWorkPage(GATSBY, { offset: 0 }), getWorkPage(GATSBY, { offset: 100 })]);
    const ids = new Set(first!.editions.map(e => e.id));
    expect(second!.editions.some(e => !ids.has(e.id))).toBe(true);
    // The newest records carry few covers; later pages are where the covers are.
    expect(second!.covers.length).toBeGreaterThan(first!.covers.filter(c => c.source === 'openlibrary').length);
  });

  it('stops offering pages at the end of the work and at the scan cap', async () => {
    // A short page means the work has no more records.
    const short = await getWorkPage(GATSBY, { offset: 300 });
    expect(short!.page.nextOffset).toBeUndefined();

    // A full page near the cap must not offer another one either.
    const fullPage = fixture('the-great-gatsby', 'openlibrary-editions-200.json');
    vi.stubGlobal('fetch', vi.fn(async (input: string | URL) => {
      const url = new URL(String(input));
      if (url.pathname.includes('/editions.json')) {
        return new Response(JSON.stringify({ size: 5000, entries: fullPage.entries }), { headers: { 'content-type': 'application/json' } });
      }
      const { status = 200, body = {} } = route(url);
      return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
    }));
    const atCap = await getWorkPage(GATSBY, { offset: MAX_EDITIONS_SCANNED - 100 });
    expect(atCap!.page.nextOffset).toBeUndefined();
    const below = await getWorkPage(GATSBY, { offset: MAX_EDITIONS_SCANNED - 200 });
    expect(below!.page.nextOffset).toBe(MAX_EDITIONS_SCANNED - 100);
  });

  it('answers an offset past the scan cap with an empty page at that offset (ROADMAP 1.7)', async () => {
    const beyond = await getWorkPage(GATSBY, { offset: MAX_EDITIONS_SCANNED });
    expect(beyond!.editions).toEqual([]);
    expect(beyond!.covers).toEqual([]);
    expect(beyond!.page).toEqual({ offset: MAX_EDITIONS_SCANNED, limit: 100, total: 1180 });
    expect(beyond!.work.id).toBe(GATSBY);
  });

  it('rejects malformed ids and unknown works', async () => {
    await expect(getWorkPage('../etc/passwd')).resolves.toBeNull();
    await expect(getWorkPage('OL999999999W')).resolves.toBeNull();
  });

  it('takes signatures from the built index before hashing anything (ROADMAP 5.4a)', async () => {
    /*
      The mocked fetch serves JSON, not images, so nothing here can be hashed
      — and the page still comes back with signatures, because Gatsby is a
      curated work and its signatures were computed before the deploy.

      This is what makes the wall fold on a first visit. Measured on
      *Fahrenheit 451* 2026-09-09: hashing alone reached 63-79 % of a page's
      covers inside the budget, the index reaches all of them, and the wall
      fell from 178 tiles to 140.
    */
    const p = await getWorkPage(GATSBY, { offset: 100, signatures: true, hashDeadlineMs: 200 });
    expect(p!.covers.length).toBeGreaterThan(0);
    const withSignature = p!.covers.filter(c => p!.signatures?.[c.id]).length;
    expect(withSignature).toBeGreaterThan(0);
    // No image left the process: every signature came off the disk.
    expect(calls.some(u => u.includes('covers.openlibrary.org'))).toBe(false);
  });

  it('still answers when a cover is in no index and cannot be hashed', async () => {
    // A cover the index does not know simply has no signature and does not
    // fold; it must never fail the page (SPEC §2.3).
    const p = await getWorkPage('OL30751W', { offset: 0, signatures: true, hashDeadlineMs: 200 });
    expect(p!.covers.length).toBeGreaterThan(0);
    expect(p!.signatures).toBeDefined();
  });
});

describe('getWorkDetail', () => {
  it('removes translators from the author line using edition data (Reed, not Pellisa Díaz)', async () => {
    const d = await getWorkDetail('OL30751W', { dedupeCovers: false });
    expect(d!.work.authors).toEqual(['Ishmael Reed']);
    expect(d!.editions.every(e => !('authorKeys' in e))).toBe(true);
  });

  it('rejects malformed ids and returns null for unknown works', async () => {
    await expect(getWorkDetail('../etc/passwd')).resolves.toBeNull();
    await expect(getWorkDetail('OL999999999W')).resolves.toBeNull();
  });

  it('walks every page of a work, not just the newest records (SPEC §9.3 step 11)', async () => {
    const first = await getWorkPage('OL468431W', { offset: 0 });
    const whole = await getWorkDetail('OL468431W', { dedupeCovers: false });
    expect(whole!.editions.length).toBeGreaterThan(first!.editions.length);
    expect(whole!.covers.length).toBeGreaterThan(first!.covers.length * 3);
    expect(calls.filter(u => u.includes('/editions.json')).length).toBeGreaterThanOrEqual(4);
  });

  it('keeps the pages that arrived when a later one fails (ROADMAP 5.4a)', async () => {
    // Measured 2026-09-09: the decade page answered 404 in production for a
    // work whose wall renders fine, because one page in the middle did not
    // answer and the whole walk threw. A page that fails ends the walk.
    const ok = await getWorkDetail('OL468431W', { dedupeCovers: false });
    const good = vi.mocked(fetch);
    vi.stubGlobal('fetch', vi.fn(async (input: string | URL, init?: RequestInit) => {
      const url = new URL(String(input));
      if (url.pathname.includes('/editions.json') && url.searchParams.get('offset') === '100') {
        throw new Error('connection reset');
      }
      return good(input, init);
    }));
    const partial = await getWorkDetail('OL468431W', { dedupeCovers: false });
    expect(partial).not.toBeNull();
    expect(partial!.editions.length).toBeGreaterThan(0);
    expect(partial!.editions.length).toBeLessThan(ok!.editions.length);
    // …and says so, so the decade page does not cache it as the book (6.43).
    expect(ok!.complete).toBe(true);
    expect(partial!.complete).toBe(false);
  });

  it('gives a failing later page a second attempt before ending the walk', async () => {
    // Production, 2026-09-09: Brave New World's decade page came out of 41
    // edition records instead of 130 because one page did not answer and the
    // walk stopped there — then ISR froze that third of a book for a day.
    const ok = await getWorkDetail('OL468431W', { dedupeCovers: false });
    const good = vi.mocked(fetch);
    let failures = 0;
    vi.stubGlobal('fetch', vi.fn(async (input: string | URL, init?: RequestInit) => {
      const url = new URL(String(input));
      const isPage100 = url.pathname.includes('/editions.json') && url.searchParams.get('offset') === '100';
      if (isPage100 && failures === 0) {
        failures += 1;
        throw new Error('connection reset');
      }
      return good(input, init);
    }));
    const retried = await getWorkDetail('OL468431W', { dedupeCovers: false });
    expect(failures).toBe(1);
    // The second attempt succeeded, so the walk is whole again.
    expect(retried!.editions.length).toBe(ok!.editions.length);
  });

  it('does not ask Google when the caller says not to (E10)', async () => {
    // The decade page counts years; a Google request per cold render would
    // spend the daily thousand on data it never reads.
    await getWorkDetail('OL1168083W', { dedupeCovers: false, googleBooks: false });
    expect(calls.some(u => u.includes('googleapis.com'))).toBe(false);
  });


  it('loads work, editions and language groups', async () => {
    const d = await getWorkDetail('OL1168083W', { dedupeCovers: false });
    expect(d).not.toBeNull();
    expect(d!.work.title).toBe('Nineteen Eighty-Four');
    expect(d!.work.authors[0]).toBe('George Orwell');
    expect(d!.work.editionCount).toBe(537);
    expect(d!.editions.length).toBeGreaterThan(20);
    expect(d!.editions.every(e => e.workId === 'OL1168083W')).toBe(true);
    expect(d!.covers.length).toBeGreaterThanOrEqual(d!.editions.length);
    expect(d!.covers.every(c => c.editionIds.length >= 1)).toBe(true);
    expect(d!.groups.map(g => g.language)).toContain('es');
    expect(d!.groups.at(-1)!.language).toBeUndefined();
    expect(d!.groups.flatMap(g => g.coverIds).sort()).toEqual(d!.covers.map(c => c.id).sort());
  });

  it('puts the preferred language first, merges Google Books editions by ISBN and keeps both covers (E8)', async () => {
    const without = await getWorkDetail('OL1168083W', { dedupeCovers: false });
    // The first call hit the mock's "nothing recorded" 429, which the quota
    // breaker rightly reads as a rate limit. Here it stands for a missing
    // fixture, not for a busy Google, so the pause is cleared.
    resetGoogleQuota();
    googleBooks = () => ({
      body: {
        items: [
          // Same ISBN as an Open Library edition in the fixture -> deduped, richer one wins.
          { id: 'g-dup', volumeInfo: { title: 'Nineteen Eighty-Four', authors: ['George Orwell'], description: '<p>Big Brother</p>', industryIdentifiers: [{ type: 'ISBN_13', identifier: '9788804719137' }], imageLinks: { thumbnail: 'http://books.google.com/dup?zoom=1' }, language: 'en' } },
          { id: 'g-new', volumeInfo: { title: 'Nineteen Eighty-Four', authors: ['George Orwell'], industryIdentifiers: [{ type: 'ISBN_13', identifier: '9780000000000' }], imageLinks: { thumbnail: 'http://books.google.com/new?zoom=1' }, language: 'de' } },
          { id: 'g-other', volumeInfo: { title: 'Animal Farm', authors: ['George Orwell'], imageLinks: { thumbnail: 'http://books.google.com/af?zoom=1' } } },
          // Alternate title of the same work: not attached under identity rule 2 (known limitation, SPEC §8.5).
          { id: 'g-alt', volumeInfo: { title: '1984', authors: ['George Orwell'], imageLinks: { thumbnail: 'http://books.google.com/alt?zoom=1' } } },
        ],
      },
    });
    const d = await getWorkDetail('OL1168083W', { preferredLanguage: 'de', dedupeCovers: false });
    expect(d!.groups[0].language).toBe('de');
    expect(d!.editions.some(e => e.id === 'gb:g-new')).toBe(true);
    expect(d!.editions.some(e => e.id === 'gb:g-other')).toBe(false);
    expect(d!.editions.some(e => e.id === 'gb:g-alt')).toBe(false);
    const dup = d!.editions.find(e => e.isbn13 === '9788804719137');
    expect(dup?.description).toBe('Big Brother');
    // one new edition, one merged into an existing one ...
    expect(d!.editions.length).toBe(without!.editions.length + 1);
    // ... but both Google covers survive: the merged ISBN now carries two covers
    expect(d!.covers.length).toBe(without!.covers.length + 2);
    expect(d!.covers.filter(c => c.editionIds.includes(dup!.id)).map(c => c.source).sort()).toEqual(['googlebooks', 'openlibrary']);
    expect(decodeURIComponent(calls.find(u => u.includes('googleapis'))!)).toContain('inauthor:George Orwell');
  });
});

describe('the work description as a blurb (ROADMAP 6.46)', () => {
  const workCalls = () => calls.filter(u => /\/works\/OL\d+W\.json/.test(u));

  it('falls back to the work record when no edition has a blurb', async () => {
    // Google off, so no edition carries a description: the one extra
    // request buys the text (Gatsby's record has 1,207 characters of it).
    const page = await getWorkPage('OL468431W', { googleBooks: false, siblings: false, workDescription: 'fallback' });
    expect(page?.work.description).toMatch(/Jay Gatsby/);
    expect(page?.work.descriptionSource).toBe('openlibrary');
    expect(workCalls()).toHaveLength(1);
  });

  it('does not ask for the work record while Google supplies blurbs', async () => {
    // The recorded Gatsby volumes are mostly books *about* Gatsby and match
    // no edition of the work, so that fixture yields no Google blurb at all
    // (found while writing this test). A volume that does match, with a
    // description, is what production sees for most works — mocked here.
    resetGoogleQuota();
    googleBooks = () => ({
      body: {
        items: [{
          id: 'g-blurb',
          volumeInfo: {
            title: 'Nineteen Eighty-Four', authors: ['George Orwell'],
            description: '<p>Winston Smith rewrites the past.</p>',
            // An ISBN no Open Library record carries: merging a Google volume
            // into an existing edition keeps the catalogue's fields, not the
            // blurb, so a shared ISBN would drop the very text this test needs.
            industryIdentifiers: [{ type: 'ISBN_13', identifier: '9781234567897' }],
            // A volume without an image is no edition here: the parser keeps
            // only what has a cover, which is what the wall is for.
            imageLinks: { thumbnail: 'http://books.google.com/books/content?id=g-blurb&printsec=frontcover&img=1&zoom=1' },
          },
        }],
      },
    });
    const page = await getWorkPage('OL1168083W', { siblings: false, workDescription: 'fallback' });
    expect(page?.editions.some(e => e.description)).toBe(true);
    expect(page?.work.description).toBeUndefined();
    expect(workCalls()).toHaveLength(0);
  });

  it('prefers the work record under the switch, beside the editions page', async () => {
    const page = await getWorkPage('OL468431W', { siblings: false, workDescription: 'always' });
    expect(page?.work.description).toMatch(/Jay Gatsby/);
    expect(workCalls()).toHaveLength(1);
  });

  it('is no blurb, not an error, when the record has none or does not answer', async () => {
    // Gravity's Rainbow: the record exists and carries no description.
    const bare = await getWorkPage('OL2636675W', { googleBooks: false, siblings: false, workDescription: 'fallback' });
    expect(bare).not.toBeNull();
    expect(bare?.work.description).toBeUndefined();

    // A silent record: the page still comes back, without a text.
    const good = vi.mocked(fetch);
    vi.stubGlobal('fetch', vi.fn(async (input: string | URL, init?: RequestInit) => {
      if (/\/works\/OL\d+W\.json/.test(String(input))) return new Response('', { status: 503 });
      return good(input, init);
    }));
    const silent = await getWorkPage('OL468431W', { googleBooks: false, siblings: false, workDescription: 'fallback' });
    expect(silent).not.toBeNull();
    expect(silent?.work.description).toBeUndefined();
  });

  it('never asks on a later page', async () => {
    await getWorkPage('OL468431W', { offset: 100, siblings: false, workDescription: 'always' });
    expect(workCalls()).toHaveLength(0);
  });
});
