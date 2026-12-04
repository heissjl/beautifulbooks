/** What the sitemap offers (ROADMAP 6.107, lib/sitemapplan.ts). */
import { describe, expect, it } from 'vitest';
import { DECADE_MIN_COVERS, decadePagesToOffer, lastGrown, MAX_SITEMAP_IMAGES, sitemapImage, sitemapImages } from '../sitemapplan';

describe('lastGrown', () => {
  it('is the newest added date, never today', () => {
    expect(lastGrown(['2026-09-26', undefined, '2026-10-02T10:00:00Z', '2026-09-30'])).toBe('2026-10-02');
    expect(lastGrown([undefined, 'not a date'])).toBeUndefined();
  });
});

describe('decadePagesToOffer', () => {
  it('offers a decade page only for a work in a published collection with enough covers', () => {
    const pages = [
      { id: 'OL1W', coverCount: DECADE_MIN_COVERS },
      { id: 'OL2W', coverCount: DECADE_MIN_COVERS - 1 },
      { id: 'OL3W', coverCount: 300 },
    ];
    expect(decadePagesToOffer(pages, new Set(['OL1W', 'OL2W'])).map(p => p.id)).toEqual(['OL1W']);
  });
});

describe('sitemapImage (6.107 Teil C)', () => {
  const SITE = 'https://example.org';
  it('serves catalogue covers through the site, collection files from the site', () => {
    expect(sitemapImage(SITE, { coverId: 'ol:123' })).toBe('https://example.org/img/M/ol-123');
    expect(sitemapImage(SITE, { image: '/collection-covers/x/no-04.jpg' })).toBe('https://example.org/collection-covers/x/no-04.jpg');
  });
  it('never points at another host or an id the route cannot serve', () => {
    expect(sitemapImage(SITE, { image: 'https://covers.openlibrary.org/b/id/1-M.jpg' })).toBeNull();
    expect(sitemapImage(SITE, { coverId: 'isbn:9780451524935' })).toBeNull();
    expect(sitemapImage(SITE, {})).toBeNull();
  });
  it('drops duplicates and stops at the limit Google reads', () => {
    expect(sitemapImages(SITE, [{ coverId: 'ol:1' }, { coverId: 'ol:1' }, { coverId: 'ol:2' }])).toHaveLength(2);
    const many = Array.from({ length: MAX_SITEMAP_IMAGES + 5 }, (_, i) => ({ coverId: `ol:${i + 1}` }));
    expect(sitemapImages(SITE, many)).toHaveLength(MAX_SITEMAP_IMAGES);
  });
});
