/** What the inline shim lets through to Vercel Web Analytics (ROADMAP 2.18t). */
import { describe, expect, it } from 'vitest';
import { ANALYTICS_SHIM } from '../insights/vercelshim';

type Event = { type: string; url: string };
function beforeSend(url: string): Event | null {
  const win: { va?: unknown; vaq?: ArrayLike<unknown>[] } = {};
  new Function('window', ANALYTICS_SHIM)(new Proxy(win, { get: (t, k) => (k === 'va' ? t.va : Reflect.get(t, k)) }));
  const queued = win.vaq?.[0];
  expect(queued?.[0]).toBe('beforeSend');
  return (queued![1] as (e: Event) => Event | null)({ type: 'pageview', url });
}
const at = (path: string) => `https://buyitscovers.com${path}`;

describe('the analytics shim', () => {
  it('drops the pages only Julian opens', () => {
    for (const path of ['/admin/insights', '/admin/insights?range=7', '/curate', '/curate/sf-masterworks']) expect(beforeSend(at(path)), path).toBeNull();
  });

  it('lets every reader’s page through as it is', () => {
    for (const path of ['/', '/collections', '/book/OL1168083W?cover=ol-1', '/curated', '/collections/admin']) expect(beforeSend(at(path))?.url, path).toBe(at(path));
  });

  it('redacts the search words', () => {
    expect(beforeSend(at('/?q=my+own+name&lang=de'))?.url).toBe(at('/?q=redacted&lang=de'));
  });
});
