/**
 * The data routes answer a self-named headless browser 404 and ask nobody
 * (ROADMAP 2.18f, 2026-12-12: `Lightpanda/1.0` passed the same-origin gate
 * and spent the Google day on 7 December).
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as works } from '@/app/api/works/[id]/route';
import { GET as isbn } from '@/app/api/isbn/[isbn]/route';

const headers = { 'user-agent': 'Lightpanda/1.0', 'sec-fetch-site': 'same-origin' };

afterEach(() => vi.unstubAllGlobals());

describe('headless browsers on the data routes', () => {
  it('get 404 from /api/works, uncached, without a single outgoing request', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const res = await works(new NextRequest('http://localhost/api/works/OL1168007W', { headers }), { params: Promise.resolve({ id: 'OL1168007W' }) });
    expect(res.status).toBe(404);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('get 404 from /api/isbn, uncached, without a single outgoing request', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const res = await isbn(new NextRequest('http://localhost/api/isbn/9780141036144', { headers }), { params: Promise.resolve({ isbn: '9780141036144' }) });
    expect(res.status).toBe(404);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
