/**
 * No reader reaches Awin without an answer (ROADMAP 4.14).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { buyLinksFor, networkShopLabel } from '../buylinks';
import { choiceHref, choiceOf, clickPath, shopIdOf, throughNetwork, urlForChoice } from '../networkchoice';
import { GET } from '@/app/go/[provider]/[isbn]/route';

const ISBN = '9780141036144';
const SITE = 'https://buyitscovers.com';

async function go(path: string, headers: Record<string, string> = {}) {
  const [, , provider, isbn] = new URL(path, SITE).pathname.split('/');
  const res = await GET(new NextRequest(new URL(path, SITE), { headers }), { params: Promise.resolve({ provider, isbn }) });
  return new URL(res.headers.get('location')!);
}

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_SITE_MODE', 'shop');
  vi.stubEnv('AFFILIATE_WATERSTONES_ID_UK', '3114726');
  vi.stubEnv('AFFILIATE_GENIALOKAL_ID_DE', '3114726');
  vi.stubEnv('AFFILIATE_BOOKSHOP_ID_US', '129426');
});
afterEach(() => vi.unstubAllEnvs());

const AWIN_CLICKS = [
  `/go/waterstones/${ISBN}?market=uk`,
  `/go/genialokal/${ISBN}?market=de`,
  '/go/waterstones-title/title?t=Emma&a=Jane+Austen&market=uk',
  '/go/genialokal-search/title?t=Emma&a=Jane+Austen&market=de',
  `/go/local/${ISBN}?c=de&id=genialokal&t=Emma&market=de`,
];

describe('/go/ to a shop behind Awin', () => {
  it.each(AWIN_CLICKS)('asks first, then does what was answered: %s', async (path) => {
    const ask = await go(path);
    expect(ask.origin + ask.pathname).toBe(`${SITE}/leave`);
    const click = clickPath(ask.searchParams.get('to'))!;
    expect(networkShopLabel(shopIdOf(click))).toBeTruthy();

    const yes = await go(choiceHref(click, 'yes'), { 'sec-fetch-site': 'same-origin' });
    expect(yes.host).toBe('www.awin1.com');
    expect(yes.searchParams.getAll('cons')).toEqual(['1']);

    const no = await go(choiceHref(click, 'no'), { 'sec-fetch-site': 'same-origin' });
    expect(no.host).toMatch(/^www\.(waterstones\.com|genialokal\.de)$/);
    expect(no.toString()).toBe(new URL(yes.searchParams.get('ued')!).toString());
  });

  it('does not take a yes from another site', async () => {
    const to = await go(`${AWIN_CLICKS[0]}&network=yes`, { 'sec-fetch-site': 'cross-site' });
    expect(to.pathname).toBe('/leave');
  });

  it('asks nothing for a shop without a network', async () => {
    expect((await go(`/go/bookshop/${ISBN}?market=us`)).host).toBe('bookshop.org');
  });
});

describe('the pure half', () => {
  it('builds every Awin link without consent', () => {
    const url = buyLinksFor({ isbn13: ISBN }, 'uk').find(l => l.provider === 'waterstones')!.url;
    expect(throughNetwork(url)).toBe(true);
    expect(new URL(url).searchParams.get('cons')).toBe('0');
  });

  it('leaves any other address alone', () => {
    expect(urlForChoice('https://bookshop.org/a/1/2', 'yes')).toBe('https://bookshop.org/a/1/2');
  });

  it('reads an answer, and believes a browser that names no origin', () => {
    expect(choiceOf(new URLSearchParams(''), 'same-origin')).toBeUndefined();
    expect(choiceOf(new URLSearchParams('network=maybe'), 'same-origin')).toBeUndefined();
    expect(choiceOf(new URLSearchParams('network=yes'), null)).toBe('yes');
    expect(choiceOf(new URLSearchParams('network=yes'), 'none')).toBeUndefined();
  });

  it.each(['https://evil.example/go/x', '//evil.example/go/x', '/go/../admin', 'javascript:alert(1)', '/book/OL1W', undefined])('refuses %s as a click', (raw) => {
    expect(clickPath(raw)).toBeUndefined();
  });

  it('knows no shop outside the table', () => {
    expect(networkShopLabel('constructor')).toBeUndefined();
    expect(networkShopLabel('amazon')).toBeUndefined();
  });
});
