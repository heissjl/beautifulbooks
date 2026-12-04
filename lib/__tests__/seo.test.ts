/** Wording and structured data for a work page (SPEC §10 D10, lib/seo.ts). */
import { describe, expect, it } from 'vitest';
import { authorLine, bookJsonLd, coverImages, workDescription, workPageTitle } from '../seo';
import type { Cover, Work } from '../model';

const ORWELL: Work = {
  id: 'OL1168083W',
  title: 'Nineteen Eighty-Four',
  authors: ['George Orwell'],
  firstPublishYear: 1949,
  editionCount: 1180,
};

const cover = (id: string): Cover => ({ id, url: `https://covers/${id}.jpg`, source: 'openlibrary', editionIds: [] });

describe('authorLine', () => {
  it('names one or two authors, and counts the rest', () => {
    expect(authorLine(['George Orwell'])).toBe('George Orwell');
    expect(authorLine(['Ann Leckie', 'Adrian Tchaikovsky'])).toBe('Ann Leckie and Adrian Tchaikovsky');
    // Open Library lists translators among the authors (SPEC §2.1), so long
    // lists are summarised rather than printed into a title tag.
    expect(authorLine(['George Orwell', 'A Translator', 'Another', 'A Third'])).toBe('George Orwell and 3 others');
    expect(authorLine([])).toBe('');
  });
});

describe('workPageTitle', () => {
  it('carries title and author, and claims nothing about completeness', () => {
    expect(workPageTitle(ORWELL)).toBe('Nineteen Eighty-Four by George Orwell — book covers by language and year');
    expect(workPageTitle({ title: 'Beowulf', authors: [] })).toBe('Beowulf — book covers by language and year');
    expect(workPageTitle(ORWELL)).not.toMatch(/\ball\b|\bevery\b|complete/i);
  });
});

describe('workDescription', () => {
  it('quotes the source count and says not every record has an image', () => {
    const text = workDescription(ORWELL);
    expect(text).toContain('Open Library lists 1,180 edition records');
    expect(text).toContain('the ones that carry a cover');
    expect(text).not.toMatch(/\ball\b|\bevery\b|complete/i);
  });

  it('copes with a record that has no edition count', () => {
    const text = workDescription({ title: 'Beowulf', authors: [], editionCount: undefined });
    expect(text.startsWith('Beowulf. ')).toBe(true);
  });
});

describe('coverImages', () => {
  it('takes distinct urls up to the limit', () => {
    const covers = [cover('a'), cover('b'), cover('a'), cover('c'), cover('d'), cover('e')];
    expect(coverImages(covers)).toEqual([
      'https://covers/a.jpg', 'https://covers/b.jpg', 'https://covers/c.jpg', 'https://covers/d.jpg',
    ]);
  });
});

describe('bookJsonLd', () => {
  it('describes the book and points back at the source', () => {
    const json = bookJsonLd(ORWELL, [cover('a')]);
    expect(json).toMatchObject({
      '@type': 'Book',
      name: 'Nineteen Eighty-Four',
      datePublished: '1949',
      sameAs: 'https://openlibrary.org/works/OL1168083W',
      author: [{ '@type': 'Person', name: 'George Orwell' }],
      image: ['https://covers/a.jpg'],
    });
  });

  it('leaves the date out where Open Library and Wikidata disagree (6.16, E24)', () => {
    expect(bookJsonLd({ ...ORWELL, wikidataFirstYear: 1950 }, []).datePublished).toBeUndefined();
  });

  it('never invents ratings or offers', () => {
    const json = bookJsonLd(ORWELL, []);
    expect(json.aggregateRating).toBeUndefined();
    expect(json.offers).toBeUndefined();
    expect(json.image).toBeUndefined();
  });
});

describe('cover images for a shared link (SPEC §3 F2.13)', () => {
  const cover = (id: string, editionIds: string[]) => ({
    id, url: `https://covers/${id}.jpg`, source: 'openlibrary' as const, editionIds,
  });
  const edition = (id: string, publisher?: string, year?: number) => ({ id, publisher, year });

  it('drops a second scan of the same printing and fills the slot from further down', () => {
    // The Wolf Hall case: the same Spanish edition sat in the catalogue twice
    // and took two of the four tiles in the shared image (2026-09-07).
    const covers = [cover('a', ['e1']), cover('b', ['e2']), cover('c', ['e3']), cover('d', ['e4']), cover('e', ['e5'])];
    const editions = [
      edition('e1', 'Destino', 2011),
      edition('e2', 'Destino', 2011),
      edition('e3', 'Fourth Estate', 2009),
      edition('e4', 'Picador', 2020),
      edition('e5', 'Henry Holt', 2009),
    ];
    expect(coverImages(covers, 4, editions)).toEqual([
      'https://covers/a.jpg', 'https://covers/c.jpg', 'https://covers/d.jpg', 'https://covers/e.jpg',
    ]);
  });

  it('shows a repeat rather than leaving a slot empty', () => {
    const covers = [cover('a', ['e1']), cover('b', ['e2'])];
    const editions = [edition('e1', 'Destino', 2011), edition('e2', 'Destino', 2011)];
    expect(coverImages(covers, 4, editions)).toEqual(['https://covers/a.jpg', 'https://covers/b.jpg']);
  });

  it('keeps covers whose editions are unknown or unpublished-looking', () => {
    const covers = [cover('a', ['e1']), cover('b', ['missing'])];
    expect(coverImages(covers, 4, [edition('e1')])).toEqual(['https://covers/a.jpg', 'https://covers/b.jpg']);
  });

  it('treats the same publisher in different years as different printings', () => {
    const covers = [cover('a', ['e1']), cover('b', ['e2'])];
    const editions = [edition('e1', 'Penguin', 1990), edition('e2', 'Penguin', 2005)];
    expect(coverImages(covers, 4, editions)).toHaveLength(2);
  });
});

describe('one cover per printing, for cards and shared links alike', () => {
  const cover = (id: string, editionIds: string[]) => ({
    id, url: `https://covers/${id}.jpg`, source: 'openlibrary' as const, editionIds,
  });

  it('falls back to the edition record when the publisher is unknown', () => {
    // Four scans of one edition would otherwise fill all four slots.
    const covers = [cover('a', ['e1']), cover('b', ['e1']), cover('c', ['e2']), cover('d', ['e3'])];
    const editions = [{ id: 'e1' }, { id: 'e2' }, { id: 'e3' }];
    expect(coverImages(covers, 4, editions)).toEqual([
      'https://covers/a.jpg', 'https://covers/c.jpg', 'https://covers/d.jpg', 'https://covers/b.jpg',
    ]);
  });

  it('without editions it only removes identical URLs, as before', () => {
    const covers = [cover('a', ['e1']), cover('b', ['e2'])];
    expect(coverImages(covers, 4)).toEqual(['https://covers/a.jpg', 'https://covers/b.jpg']);
  });
});

describe('SITE_CARD', () => {
  it('points at the site card and claims nothing about completeness', async () => {
    const { SITE_CARD } = await import('../seo');
    expect(SITE_CARD.url.endsWith('/opengraph-image')).toBe(true);
    expect([SITE_CARD.width, SITE_CARD.height]).toEqual([1200, 630]);
    expect(SITE_CARD.alt).not.toMatch(/\b(all|every|complete)\b/i);
  });

  it('carries the name of the site, whatever that is', async () => {
    const { SITE_CARD, SITE_NAME } = await import('../seo');
    expect(SITE_CARD.alt.startsWith(`${SITE_NAME}: `)).toBe(true);
  });
});

describe('jsonLdHtml', () => {
  it('lets no value close the script element or open a tag', async () => {
    const { jsonLdHtml } = await import('../seo');
    const hostile = { name: 'Frankenstein</script><script>alert(1)</script>', note: 'a & b <!-- c', sep: 'x\u2028y\u2029z' };
    const html = jsonLdHtml(hostile);
    expect(html).not.toMatch(/[<>&\u2028\u2029]/);
    expect(JSON.parse(html)).toEqual(hostile);
  });
});

describe('userAgent', () => {
  it('names the site without a space and gives the deployed address and the mailbox', async () => {
    const { SITE_CONTACT, SITE_NAME, userAgent } = await import('../seo');
    const agent = userAgent('https://example.org');
    expect(agent).toBe(`${SITE_NAME.replace(/\s+/g, '')}/0.1 (https://example.org; ${SITE_CONTACT})`);
    // Open Library's condition for the higher limit: an application name and a contact e-mail.
    expect(SITE_CONTACT).toMatch(/^[^@\s]+@buyitscovers\.com$/);
    expect(agent.split('/')[0]).not.toMatch(/\s/);
  });

  it('gives the repository instead of a localhost address', async () => {
    const { SITE_REPOSITORY, userAgent } = await import('../seo');
    for (const local of ['http://localhost:3000', 'http://127.0.0.1:3411', 'http://localhost']) {
      expect(userAgent(local)).toContain(`(${SITE_REPOSITORY};`);
    }
  });
});
