/** Google only for the site's own pages (ROADMAP 2.18f, lib/ownpage.ts). */
import { describe, expect, it } from 'vitest';
import { askedFromOwnPage, selfNamedHeadless } from '../ownpage';

const bag = (h: Record<string, string>) => ({ get: (n: string) => h[n.toLowerCase()] ?? null });

describe('askedFromOwnPage', () => {
  it('is true only for a same-origin fetch', () => {
    expect(askedFromOwnPage(bag({ 'sec-fetch-site': 'same-origin' }))).toBe(true);
    expect(askedFromOwnPage(bag({ 'sec-fetch-site': 'Same-Origin' }))).toBe(true);
  });
  it('is false for a script, a direct visit or another site', () => {
    expect(askedFromOwnPage(bag({}))).toBe(false);
    expect(askedFromOwnPage(bag({ 'sec-fetch-site': 'none' }))).toBe(false);
    expect(askedFromOwnPage(bag({ 'sec-fetch-site': 'cross-site' }))).toBe(false);
    expect(askedFromOwnPage(bag({ 'sec-fetch-site': 'same-site' }))).toBe(false);
  });
});

describe('selfNamedHeadless', () => {
  it('knows the headless browsers that name themselves (2.18f, 2026-12-12)', () => {
    expect(selfNamedHeadless(bag({ 'user-agent': 'Lightpanda/1.0' }))).toBe(true);
    expect(selfNamedHeadless(bag({ 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/150.0.0.0 Safari/537.36' }))).toBe(true);
  });
  it('lets every ordinary browser and a missing header through', () => {
    expect(selfNamedHeadless(bag({ 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36' }))).toBe(false);
    expect(selfNamedHeadless(bag({ 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1' }))).toBe(false);
    expect(selfNamedHeadless(bag({}))).toBe(false);
  });
});
