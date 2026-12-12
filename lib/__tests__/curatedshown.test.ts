import { describe, expect, it } from 'vitest';
import curatedFile from '@/data/curated.json';
import { CURATED_LIST, SHOWN_NAMES, WALL_POOL, shownNames } from '../curated';
import { isLatinScript } from '../titleshown';

// ROADMAP 6.118: the home wall and the rondell show no title or author in another script.
describe('shown names of the curated works', () => {
  it('leaves nothing in another script on the home wall and the rondell', () => {
    const foreign = WALL_POOL.filter(w => !isLatinScript(w.title) || !isLatinScript(w.author));
    expect(foreign.map(w => `${w.id} ${w.title} / ${w.author}`)).toEqual([]);
  });

  it('writes the English edition title for a title in another script', () => {
    const byId = new Map(CURATED_LIST.map(w => [w.id, w]));
    expect(byId.get('OL61982W')).toMatchObject({ title: 'The Odyssey', author: 'Homer' });
    expect(byId.get('OL267096W')).toMatchObject({ title: 'Anna Karenina', author: 'Leo Tolstoy' });
    expect(byId.get('OL2625457W')).toMatchObject({ title: 'Norwegian Wood', author: 'Haruki Murakami' });
  });

  it('never replaces a Latin original title or name', () => {
    expect(shownNames('OL498463W', 'Der Proceß', 'Franz Kafka')).toEqual({ title: 'Der Proceß', author: 'Franz Kafka' });
    expect(shownNames('OL10432709W', 'Братья Карамазовы', 'Fiódor Dostoievski').author).toBe('Fiódor Dostoievski');
  });

  it('transliterates a Cyrillic author without a line of its own', () => {
    expect(shownNames('OL0W', 'Some Title', 'Лев Толстой').author).toBe('Lev Tolstoy');
  });

  it('keeps no line for a work that is not picked', () => {
    const picked = new Set((curatedFile as { works: { id: string }[] }).works.map(w => w.id));
    expect(Object.keys(SHOWN_NAMES).filter(id => !picked.has(id))).toEqual([]);
  });
});
