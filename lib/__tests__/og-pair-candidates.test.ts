import { describe, expect, it } from 'vitest';
import { pairCoverCandidates } from '@/app/og';

describe('pairCoverCandidates', () => {
  it('tries the site’s own image route, L then M, before Open Library directly', () => {
    expect(pairCoverCandidates('ol:191075', 'https://example.test')).toEqual([
      'https://example.test/img/L/ol-191075',
      'https://example.test/img/M/ol-191075',
      'https://covers.openlibrary.org/b/id/191075-M.jpg',
    ]);
  });
});

describe('pairCoverCandidates on Vercel (2.18u)', () => {
  it('asks the optimizer’s copy first, the address the pages show the cover under', () => {
    const before = process.env.NEXT_PUBLIC_COVER_CDN;
    process.env.NEXT_PUBLIC_COVER_CDN = 'on';
    try {
      expect(pairCoverCandidates('ol:191075', 'https://example.test')[0]).toBe(
        'https://example.test/_next/image?url=https%3A%2F%2Fbuyitscovers.com%2Fimg%2FM%2Fol-191075&w=384&q=75',
      );
    } finally {
      if (before === undefined) delete process.env.NEXT_PUBLIC_COVER_CDN; else process.env.NEXT_PUBLIC_COVER_CDN = before;
    }
  });
});
