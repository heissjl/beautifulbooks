import { describe, expect, it } from 'vitest';
import { coverFragment, coverFromHash, coverHref } from '../coverlink';

describe('coverHref (6.107 Teil B)', () => {
  it('puts the cover in the fragment, never the query', () => {
    const href = coverHref('OL45883W', 'ol:12345');
    expect(href).toBe('/book/OL45883W#cover=ol%3A12345');
    expect(href).not.toContain('?cover=');
  });

  it('keeps a query before the fragment', () => {
    expect(coverHref('OL1W', 'ol:1', new URLSearchParams({ q: 'dune' }))).toBe('/book/OL1W?q=dune#cover=ol%3A1');
    expect(coverHref('OL1W', 'ol:1', '?q=dune')).toBe('/book/OL1W?q=dune#cover=ol%3A1');
    expect(coverHref('OL1W', 'ol:1', '')).toBe('/book/OL1W#cover=ol%3A1');
  });
});

describe('coverFromHash', () => {
  it('reads back what coverHref and coverFragment wrote', () => {
    for (const id of ['ol:12345', 'isbn:9780451524935', 'g:abc def']) {
      expect(coverFromHash(coverFragment(id))).toBe(id);
      expect(coverFromHash(new URL(coverHref('OL1W', id), 'https://example.org').hash)).toBe(id);
    }
  });

  it('ignores every other fragment', () => {
    expect(coverFromHash('')).toBeNull();
    expect(coverFromHash(null)).toBeNull();
    expect(coverFromHash('#mine')).toBeNull();
    expect(coverFromHash('#cover=')).toBeNull();
    expect(coverFromHash('#cover=%E0%A4%A')).toBeNull();
  });
});

/** Links that leave the site (pins, with `?via=`): a shared address, not one the site links internally. */
const ALLOWED = new Set(['lib/pins.ts']);

describe('no internal link carries ?cover= (6.107 Teil B)', () => {
  it('builds no `?cover=` address in components/, app/ or lib/ — use coverHref', async () => {
    const { readdirSync, readFileSync, statSync } = await import('node:fs');
    const { join } = await import('node:path');
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) { if (name !== '__tests__') walk(path); continue; }
        if (!/\.tsx?$/.test(name) || ALLOWED.has(path.replaceAll('\\', '/'))) continue;
        // Code, not comments: a template, a concatenation or an href that writes the parameter.
        if (/[?&]cover=\$\{|[?&]cover=[`'"]\s*\+|href=\{?[`'"]\?cover=|URLSearchParams\(\{[^}]*\bcover\b/.test(readFileSync(path, 'utf8'))) offenders.push(path);
      }
    };
    walk('components');
    walk('app');
    walk('lib');
    expect(offenders).toEqual([]);
  });
});
