import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseZettel, pictureResolver, readZettel, zettelFile } from '../zettel';

const LIST = `# Antwortzettel, Sonntag 2026-11-08 — X allein

**Befund:** Penguin trägt.

---

## X (Bild und Unterschrift, Link als zweite Antwort, \`?via=x\`)

### X1 · @reader — „Book haul“
- https://x.com/reader/status/1 · 6.11. · **87 Aufrufe**
- **Fakten:** auf dem Foto *Perfume*.
- **Bild (getauscht):** \`row.png\`, die erste Reihe. ~~\`card.png\`~~ zeigte Portugiesisch.
- **Unterschrift:** \`A Clash of Kings, English editions since 1998.\` ~~\`A Clash of Kings in Portuguese.\`~~
- **Zweite Antwort:** \`buyitscovers.com/book/OL257939W?via=x\`

### ~~X2 · @gone — „weg“~~
- https://x.com/gone/status/2
- **Unterschrift:** \`Something.\`

## Bluesky

### B1 · @someone.bsky.social — „Masterworks“
- https://bsky.app/profile/someone.bsky.social/post/3abc · **12 Likes**
- **Gepostet** 8.11. 19:00 UTC.

## Gelernt
- Eins.
`;

describe('parseZettel', () => {
  const pics = (code: string) => (code === 'row.png' ? '2026-11-08/row.png' : null);
  const z = parseZettel('2026-11-08.md', LIST, pics);
  const entries = z.sections.filter(s => s.entry).map(s => s.entry!);

  it('reads title, date and the intro', () => {
    expect(z.title).toContain('Antwortzettel, Sonntag 2026-11-08');
    expect(z.date).toBe('2026-11-08');
    expect(z.intro).toContain('<strong>Befund:</strong>');
    expect(z.intro).not.toContain('---');
  });
  it('finds the entries of both platforms, not the group headings', () => {
    expect(entries.map(e => `${e.platform}:${e.label}`)).toEqual(['x:X1', 'x:X2', 'bsky:B1']);
    expect(z.sections.find(s => s.title.startsWith('Gelernt'))!.entry).toBeNull();
  });
  it('takes the caption, the link and the picture that are not struck', () => {
    const [x1] = entries;
    expect(x1.caption).toBe('A Clash of Kings, English editions since 1998.');
    expect(x1.second).toBe('buyitscovers.com/book/OL257939W?via=x');
    expect(x1.pictures).toEqual(['2026-11-08/row.png']);
    expect(x1.url).toBe('https://x.com/reader/status/1');
    expect(x1.handle).toBe('@reader');
  });
  it('marks a struck and a posted entry', () => {
    expect(entries[1].struck).toBe(true);
    expect(entries[0].posted).toBe(false);
    expect(entries[2].posted).toBe(true);
    expect(entries[2].url).toBe('https://bsky.app/profile/someone.bsky.social/post/3abc');
  });
  it('links bare addresses and keeps struck text struck', () => {
    const x1 = z.sections.find(s => s.entry?.label === 'X1')!;
    expect(x1.html).toContain('<a href="https://x.com/reader/status/1"');
    expect(x1.html).toContain('<del>');
  });
});

describe('pictures', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'zettel-'));
  mkdirSync(path.join(dir, 'docs', 'antwortzettel', '2026-12-04'), { recursive: true });
  writeFileSync(path.join(dir, 'docs', 'antwortzettel', '2026-12-04', 'card.png'), 'x');
  writeFileSync(path.join(dir, 'docs', 'antwortzettel', '2026-12-04-extra.md'), '# Z\n\n## X1 · @a\n- **Bild:** `card.png`\n');
  writeFileSync(path.join(dir, 'secret.png'), 'x');

  it('finds a picture in the list’s date folder and refuses to leave the folder', () => {
    const r = pictureResolver(path.join(dir, 'docs', 'antwortzettel'), '2026-12-04-extra.md');
    expect(r('card.png')).toBe('2026-12-04/card.png');
    expect(r('2026-12-04/card.png')).toBe('2026-12-04/card.png');
    expect(r('../../secret.png')).toBeNull();
    expect(readZettel(dir).lists[0].sections[0].entry!.pictures).toEqual(['2026-12-04/card.png']);
  });
  it('serves only pictures inside docs/antwortzettel', () => {
    expect(zettelFile(dir, '2026-12-04/card.png')).toBe(path.join(dir, 'docs', 'antwortzettel', '2026-12-04', 'card.png'));
    expect(zettelFile(dir, '..%2F..%2Fsecret.png')).toBeNull();
    expect(zettelFile(dir, '../../secret.png')).toBeNull();
    expect(zettelFile(dir, '2026-12-04-extra.md')).toBeNull();
  });
  it('says so when the folder is missing', () => {
    expect(readZettel(mkdtempSync(path.join(tmpdir(), 'none-'))).error).toContain('fehlt');
  });
});
