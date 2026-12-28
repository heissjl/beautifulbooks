/**
 * The guard counts a click through `/go/` only without a `Referer` (ROADMAP
 * 2.18t, `lib/insights/human.ts`), because every shop link carries
 * `noreferrer`. A link that lost it would silently stop being counted.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const DIRS = ['components', 'app'];
const files = DIRS.flatMap(dir => readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter(f => f.endsWith('.tsx')).map(f => path.join(dir, f)));
const withShopLinks = files.filter(f => /tracked(?:Buy|Search|Local)Href\(|choiceHref\(|href=.\/go\//.test(readFileSync(f, 'utf8')));

describe('shop links', () => {
  it('stand where this test looks', () => {
    expect(withShopLinks.sort()).toEqual(['app/leave/page.tsx', 'components/BookDetail.tsx', 'components/LocalShops.tsx']);
  });

  it('all carry noreferrer', () => {
    for (const file of withShopLinks) {
      const rels = readFileSync(file, 'utf8').match(/(['"])noopener[^'"]*\1/g) ?? [];
      expect(rels.length, file).toBeGreaterThan(0);
      for (const rel of rels) expect(rel, file).toContain('noreferrer');
    }
  });
});
