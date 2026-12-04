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

describe('loadCovers and the optimizer (2.18u)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('asks the optimizer for WebP, the copy browsers left in its cache, and hands the card a JPEG', async () => {
    const sharp = (await import('sharp')).default;
    // Noise, so the file is over the 1 KB a placeholder is told apart by.
    let seed = 1;
    const raw = Buffer.alloc(60 * 90 * 3, 0).map(() => (seed = (seed * 1103515245 + 12345) % 2147483648) % 256);
    const padded = await sharp(raw, { raw: { width: 60, height: 90, channels: 3 } }).webp({ lossless: true }).toBuffer();
    expect(padded.length).toBeGreaterThan(1024);
    const fetched = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(new Uint8Array(padded), { headers: { 'content-type': 'image/webp' } }));
    const { loadCovers } = await import('@/app/og');
    const [img] = await loadCovers(['https://example.test/_next/image?url=x&w=384&q=75'], 1);
    expect(img?.startsWith('data:image/jpeg;base64,')).toBe(true);
    const init = fetched.mock.calls[0][1] as RequestInit;
    expect((init.headers as Record<string, string>).accept).toContain('image/webp');
  });
});
