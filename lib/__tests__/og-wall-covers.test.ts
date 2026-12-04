import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadCoverSets, pairCoverCandidates } from '@/app/og';

// ROADMAP 2.18u: a wall card tries each cover's addresses in order and
// fills a hole with the next cover, instead of asking Open Library once.
const image = () => new Response('x'.repeat(2048), { headers: { 'content-type': 'image/jpeg' } });

describe('loadCoverSets', () => {
  afterEach(() => vi.restoreAllMocks());

  it('asks the site’s image route first and Open Library only when it fails', async () => {
    const fetched = vi.spyOn(globalThis, 'fetch').mockImplementation(async input => {
      const url = String(input);
      return url.includes('/img/') && url.includes('ol-2') ? new Response('', { status: 404 }) : image();
    });
    const sets = [pairCoverCandidates('ol:1', 'https://example.test'), pairCoverCandidates('ol:2', 'https://example.test')];
    const out = await loadCoverSets(sets, 2);
    expect(out).toHaveLength(2);
    const urls = fetched.mock.calls.map(c => String(c[0]));
    expect(urls).toContain('https://example.test/img/L/ol-1');
    expect(urls).not.toContain('https://example.test/img/M/ol-1');
    expect(urls).toContain('https://covers.openlibrary.org/b/id/2-M.jpg');
  });

  it('a cover that fails everywhere gives its place to the next one', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async input =>
      String(input).includes('ol-1') || String(input).includes('/1-M') ? new Response('', { status: 500 }) : image());
    const sets = ['ol:1', 'ol:2', 'ol:3'].map(id => pairCoverCandidates(id, 'https://example.test'));
    expect(await loadCoverSets(sets, 2)).toHaveLength(2);
  });
});
