import { describe, expect, it } from 'vitest';
import type { CoverMeasure } from '../hotornot/quality';
import { goodStarter, pickStarters, starterSources } from '../hotornot/starters';

const good: CoverMeasure = { width: 330, height: 500, white: 0.1, yellow: 0, blur: 0.2 };

describe('the starter set (6.82a)', () => {
  it('takes only full, sharp, book-shaped covers with a blur measure', () => {
    expect(goodStarter(good)).toBe(true);
    expect(goodStarter(undefined)).toBe(false);
    expect(goodStarter({ ...good, blur: undefined })).toBe(false);
    expect(goodStarter({ ...good, height: 460, width: 300 })).toBe(false);
    expect(goodStarter({ ...good, blur: 0.4 })).toBe(false);
    expect(goodStarter({ ...good, white: 0.7 })).toBe(false);
    expect(goodStarter({ ...good, width: 500 })).toBe(false);
  });

  it('draws one cover per book, Open Library only, the same set for the same seed', () => {
    const covers = [
      ...Array.from({ length: 30 }, (_, i) => ({ id: `ol:${i + 1}`, workId: `OL${Math.floor(i / 3)}W` })),
      { id: 'local:x/1', workId: 'OLxW', image: '/collection-covers/x.jpg' },
    ];
    const measures = Object.fromEntries([...covers.map(c => [c.id, good])]);
    const set = pickStarters(covers, measures, { count: 100, seed: 3 });
    expect(set).toHaveLength(10);
    expect(new Set(set.map(id => covers.find(c => c.id === id)?.workId)).size).toBe(10);
    expect(set).not.toContain('local:x/1');
    expect(pickStarters(covers, measures, { count: 100, seed: 3 })).toEqual(set);
    expect(pickStarters(covers, measures, { count: 4, seed: 3 })).toEqual(set.slice(0, 4));
    expect(pickStarters(covers, measures, { count: 100, seed: 3, allowed: id => id !== set[0] })).not.toContain(set[0]);
  });

  it('is ignored when it was built for another pool', () => {
    const file = { pool: 'a', builtAt: '2026-12-04', covers: [{ id: 'ol:1', src: '/versus-start/ol-1.webp', width: 1, height: 1, bytes: 1 }] };
    expect(starterSources(file, 'a').get('ol:1')).toBe('/versus-start/ol-1.webp');
    expect(starterSources(file, 'b').size).toBe(0);
    expect(starterSources(null, 'a').size).toBe(0);
  });

  it('leaves out a cover excluded by looking, at build and at run time', () => {
    const covers = [{ id: 'ol:11366820', workId: 'OL1W' }, { id: 'ol:2', workId: 'OL2W' }];
    expect(pickStarters(covers, { 'ol:11366820': good, 'ol:2': good }, { count: 5, seed: 1 })).toEqual(['ol:2']);
    const file = { pool: 'a', builtAt: '', covers: covers.map(c => ({ id: c.id, src: `/versus-start/${c.id}.webp`, width: 1, height: 1, bytes: 1 })) };
    expect([...starterSources(file, 'a').keys()]).toEqual(['ol:2']);
  });
});
