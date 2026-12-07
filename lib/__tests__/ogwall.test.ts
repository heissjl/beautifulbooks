import { describe, expect, it } from 'vitest';
import { SIDE_TEXT_GAP, SIDE_TEXT_MIN, WALL_BOX, WALL_GAP, WALL_MAX, wallLayout } from '../ogwall';

// ROADMAP 2.18v: a wall card shows every cover that arrived (up to fourteen) and
// fills the box above the title, whatever the count — no strip of seven over black.
describe('wallLayout', () => {
  it('has nothing to lay out without covers', () => {
    expect(wallLayout(0)).toBeNull();
  });

  for (let n = 1; n <= 20; n++) {
    it(`draws each of ${Math.min(n, WALL_MAX)} covers once, inside the box (${n} loaded)`, () => {
      const l = wallLayout(n)!;
      const want = Math.min(n, WALL_MAX);
      if (l.kind === 'side') {
        expect(l.count).toBe(want);
        // The title and the facts line need room beside the covers.
        expect(WALL_BOX.width - l.width - SIDE_TEXT_GAP).toBeGreaterThanOrEqual(SIDE_TEXT_MIN);
        return;
      }
      const drawn = l.columns.flatMap(c => c.covers).sort((a, b) => a - b);
      expect(drawn).toEqual(Array.from({ length: want }, (_, i) => i));
      expect(l.width).toBeLessThanOrEqual(WALL_BOX.width);
      expect(l.height).toBeLessThanOrEqual(WALL_BOX.height);
      // A big tile is exactly two small ones and a gap: the columns end on one line.
      expect(l.big.height).toBe(2 * l.small.height + WALL_GAP);
      for (const c of l.columns) expect(c.covers).toHaveLength(c.kind === 'big' ? 1 : 2);
    });
  }

  it('keeps two rows of seven for fourteen covers, the first seven on top', () => {
    const l = wallLayout(14)!;
    expect(l.kind === 'columns' && l.columns.map(c => c.kind)).toEqual(Array(7).fill('small'));
    expect(l.kind === 'columns' && l.columns.map(c => c.covers[0])).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('numbers covers as they are read: the top row with the tall ones, then the bottom row', () => {
    const l = wallLayout(10)!;
    if (l.kind !== 'columns') throw new Error('columns expected');
    const top = l.columns.map(c => c.covers[0]);
    const bottom = l.columns.filter(c => c.kind === 'small').map(c => c.covers[1]);
    expect(top).toEqual(top.map((_, i) => i));
    expect(bottom).toEqual(bottom.map((_, i) => top.length + i));
  });

  it('fills the width for a reader’s ten (seven in a strip before)', () => {
    const l = wallLayout(10)!;
    expect(l.width).toBeGreaterThanOrEqual(WALL_BOX.width - 12);
  });

  it('fills at least 95 % of the width from four covers up', () => {
    for (let n = 4; n <= WALL_MAX; n++) expect(wallLayout(n)!.width, `${n} covers`).toBeGreaterThanOrEqual(0.95 * WALL_BOX.width);
  });
});
