/** Thematic collections (ROADMAP 5.10, SPEC F8, lib/collections.ts). */
import { describe, expect, it } from 'vitest';
import collectionsFile from '@/data/collections.json';
import { applyContent, applyOrder, applyOverrides, authorsShown, collectionsHolding, coverLine, groupCollections, HUB_GROUPS, hubGroupOf, isCollectionGroup, isCollectionSlug, nextOverrides, parseCollections, type CollectionRecord } from '../collections';

const record = (over: Partial<CollectionRecord> = {}): CollectionRecord => ({
  slug: 'women-writers',
  title: 'Women writers',
  kind: 'authors',
  intro: 'Intro.',
  published: true,
  authors: [{ name: 'Mary Shelley', keys: ['OL25342A'] }, { name: 'Ingeborg Bachmann', keys: ['OL27744A'] }],
  works: [
    { id: 'OL472971W', title: 'Malina', author: 'Ingeborg Bachmann', coverId: 'ol:12273691' },
    { id: 'OL450063W', title: 'Frankenstein', author: 'Mary Shelley', coverId: 'ol:13498737' },
  ],
  ...over,
});

describe('parseCollections', () => {
  it('keeps the file order and turns cover ids into numbers', () => {
    const [c] = parseCollections([record()], { includeDrafts: false });
    expect(c.works.map(w => w.id)).toEqual(['OL472971W', 'OL450063W']);
    expect(c.works[0].coverId).toBe(12273691);
    expect(c.scope).toEqual(['Mary Shelley', 'Ingeborg Bachmann']);
  });

  it('shows a site-served image only from public/collection-covers, and never selects it on a book wall', () => {
    const works = [
      { id: 'OL1099513W', title: 'Reise zum Mittelpunkt der Erde', author: 'Jules Verne', coverId: 'local:vol-01', image: '/collection-covers/jules-verne/vol-01.jpg' },
      { id: 'OL1W', title: 'Elsewhere', author: 'X', coverId: 'local:x', image: 'https://example.com/x.jpg' },
      { id: 'OL2W', title: 'Climbing out', author: 'X', coverId: 'local:y', image: '/collection-covers/../secret.jpg' },
    ];
    const [c] = parseCollections([record({ works })], { includeDrafts: false });
    expect(c.works).toEqual([{ id: 'OL1099513W', title: 'Reise zum Mittelpunkt der Erde', author: 'Jules Verne', coverId: 0, image: '/collection-covers/jules-verne/vol-01.jpg' }]);
  });

  it('carries a set size of 3 or 7 and nothing else, and keeps it under a /curate draft\'s content', () => {
    expect(parseCollections([record({ setSize: 7 })], { includeDrafts: false })[0].setSize).toBe(7);
    expect(parseCollections([record({ setSize: 5 as 7 })], { includeDrafts: false })[0].setSize).toBeUndefined();
    const [merged] = applyContent([record({ setSize: 3 })], { 'women-writers': record({ title: 'Edited' }) });
    expect(merged).toMatchObject({ title: 'Edited', setSize: 3 });
  });

  it('shows a cover designer on a wall that credits designers, and not elsewhere (2026-12-05)', () => {
    const works = [{ id: 'OL1W', title: 'Rebecca', author: 'Daphne du Maurier', coverId: 'ol:5', coverArtists: ['Neisha Crosland'], coverArtSource: 'https://beautifulbooks.info/virago-designer-collection/' }];
    expect(parseCollections([record({ works, coverCredits: 'designer' })], { includeDrafts: false })[0].works[0].coverArtists).toEqual(['Neisha Crosland']);
    expect(parseCollections([record({ works })], { includeDrafts: false })[0].works[0].coverArtists).toBeUndefined();
  });

  it('shows a credited artwork only on a wall that credits artworks', () => {
    const works = [{ id: 'OL1W', title: 'Family History', author: 'V. Sackville-West', coverId: 'ol:5', coverArt: 'The Opera Cloak by William Strang' }];
    expect(parseCollections([record({ works, coverCredits: 'artwork' })], { includeDrafts: false })[0].works[0].coverArt).toBe('The Opera Cloak by William Strang');
    expect(parseCollections([record({ works })], { includeDrafts: false })[0].works[0].coverArt).toBeUndefined();
  });

  it('hides drafts unless asked for them', () => {
    const draft = record({ published: false });
    expect(parseCollections([draft], { includeDrafts: false })).toEqual([]);
    expect(parseCollections([draft], { includeDrafts: true })).toHaveLength(1);
  });

  it('leaves out a pick without a usable cover rather than showing a blank tile', () => {
    const [c] = parseCollections(
      [record({ works: [
        { id: 'OL1W', title: 'A', author: 'Mary Shelley', coverId: '' },
        { id: 'OL2W', title: 'B', author: 'Mary Shelley', coverId: 'ol:0' },
        { id: 'OL3W', title: 'C', author: 'Mary Shelley', coverId: 'gb:abc' },
        { id: 'OL4W', title: 'D', author: 'Mary Shelley', coverId: 'ol:42' },
      ] })],
      { includeDrafts: false },
    );
    expect(c.works.map(w => w.id)).toEqual(['OL4W']);
  });

  it('shows a cover listed twice once, in its first place, but the same work with another cover again', () => {
    const w = record().works;
    const [c] = parseCollections([record({ works: [w[0], w[1], { ...w[0] }, { ...w[0], coverId: 'ol:1' }] })], { includeDrafts: false });
    expect(c.works.map(x => x.coverId)).toEqual([12273691, 13498737, 1]);
  });

  it('skips a bad or repeated slug', () => {
    const out = parseCollections(
      [record({ slug: 'Women Writers' }), record(), record({ title: 'again' })],
      { includeDrafts: false },
    );
    expect(out.map(c => c.title)).toEqual(['Women writers']);
  });

  it('takes a series scope from its publishers', () => {
    const [c] = parseCollections(
      [record({ slug: 'penguin-classics', kind: 'series', authors: undefined, publishers: ['Penguin Classics'], works: [] })],
      { includeDrafts: false },
    );
    expect(c.scope).toEqual(['Penguin Classics']);
  });
});

describe('authorsShown', () => {
  it('names only authors with a work on the wall, in wall order', () => {
    const [c] = parseCollections([record()], { includeDrafts: false });
    expect(authorsShown(c)).toEqual(['Ingeborg Bachmann', 'Mary Shelley']);
  });
});

describe('isCollectionSlug', () => {
  it('accepts lowercase words joined by hyphens only', () => {
    expect(isCollectionSlug('women-writers')).toBe(true);
    expect(isCollectionSlug('penguin-classics-1946')).toBe(true);
    expect(isCollectionSlug('Women')).toBe(false);
    expect(isCollectionSlug('-x')).toBe(false);
    expect(isCollectionSlug('a--b')).toBe(false);
    expect(isCollectionSlug('')).toBe(false);
  });
});

/*
  The boundary Julian set on 2026-09-24: „füge keine weiteren dazu ohne mein
  ok". An author collection lists its authors, and every work on its wall must
  be by one of them — so a work cannot slip in by someone who was never
  agreed, whether through the tool or a hand edit of the file.
*/
describe('data/collections.json', () => {
  const records = (collectionsFile as { collections: CollectionRecord[] }).collections;

  it('names a hub group on every record (6.107 Teil A): the group is data, set with lab/collections/set-group.ts', () => {
    const without = records.filter(r => !isCollectionGroup(r.group)).map(r => r.slug);
    expect(without).toEqual([]);
  });

  it('parses every record, drafts included', () => {
    expect(parseCollections(records, { includeDrafts: true })).toHaveLength(records.length);
  });

  // A note to Julian in a draft's intro (2026-09-25) must never go live with it.
  it('publishes no intro that still carries a note to Julian', () => {
    for (const r of records.filter(x => x.published)) expect(r.intro, r.slug).not.toMatch(/NOTE FOR JULIAN/);
  });

  it('has only works by the listed authors in an author collection', () => {
    for (const r of records.filter(x => x.kind === 'authors')) {
      const names = (r.authors ?? []).map(a => a.name);
      for (const w of r.works) expect(names, `${r.slug}: ${w.title}`).toContain(w.author.normalize('NFC'));
    }
  });

  // ISFDB sends lost letters as U+FFFD; read as ISO-8859-1 they became „Jï¿½rgen" on the wall (2026-09-26).
  it('shows no cover artist with a destroyed letter', () => {
    for (const r of records) {
      for (const w of r.works) {
        for (const a of w.coverArtists ?? []) expect(a, `${r.slug}: ${w.title}`).not.toMatch(/\uFFFD|ï¿½|Ã./);
      }
    }
  });
});

describe('the hub groups (6.107 Teil A)', () => {
  it('carries a known group through parsing and drops anything else', () => {
    expect(parseCollections([record({ group: 'publishers' })], { includeDrafts: false })[0].group).toBe('publishers');
    expect(parseCollections([record({ group: 'shelves' as 'series' })], { includeDrafts: false })[0].group).toBeUndefined();
  });

  it('keeps the file\'s group under a /curate draft that has none', () => {
    const [merged] = applyContent([record({ group: 'publishers' })], { 'women-writers': record({ title: 'Edited' }) });
    expect(merged).toMatchObject({ title: 'Edited', group: 'publishers' });
    const [own] = applyContent([record({ group: 'publishers' })], { 'women-writers': record({ group: 'lists' }) });
    expect(own.group).toBe('lists');
  });

  it('falls back by kind only where the field is missing: a series is a series, a list of authors a list', () => {
    expect(hubGroupOf({ kind: 'series' })).toBe('series');
    expect(hubGroupOf({ kind: 'authors' })).toBe('lists');
    expect(hubGroupOf({ kind: 'authors', group: 'publishers' })).toBe('publishers');
  });

  it('orders the groups as the hub does and leaves an empty group out', () => {
    const groups = groupCollections([
      { kind: 'authors' as const, group: 'publishers' as const, slug: 'p' },
      { kind: 'series' as const, slug: 's1' },
      { kind: 'series' as const, group: 'designers' as const, slug: 'd' },
      { kind: 'series' as const, group: 'series' as const, slug: 's2' },
    ]);
    expect(groups.map(g => g.group)).toEqual(['designers', 'series', 'publishers']);
    expect(groups[1].collections.map(c => c.slug)).toEqual(['s1', 's2']);
    expect(HUB_GROUPS).toEqual(['designers', 'series', 'lists', 'publishers']);
    expect(isCollectionGroup('lists')).toBe(true);
    expect(isCollectionGroup('')).toBe(false);
  });
});

describe('collectionsHolding (6.107 Teil A)', () => {
  it('names the published collections a work stands in, by its own id or by the wall its cover opens, in site order', () => {
    const a = record({ slug: 'a', title: 'A' });
    const b = record({ slug: 'b', title: 'B', works: [{ id: 'OL9W', title: 'Übersetzung', author: 'Mary Shelley', coverId: 'ol:7', coverWork: 'OL450063W' }] });
    const draft = record({ slug: 'd', title: 'D', published: false });
    const none = record({ slug: 'n', title: 'N', works: [{ id: 'OL1W', title: 'X', author: 'Mary Shelley', coverId: 'ol:8' }] });
    const collections = parseCollections([none, b, draft, a], { includeDrafts: true });
    expect(collectionsHolding(collections, 'OL450063W')).toEqual([
      { slug: 'b', title: 'B', count: 1 },
      { slug: 'a', title: 'A', count: 2 },
    ]);
    expect(collectionsHolding(collections, 'OL404W')).toEqual([]);
  });
});

describe('coverLine', () => {
  it('claims a choice by hand only where one was made', () => {
    expect(coverLine('authors')).toContain('chosen by hand');
    expect(coverLine('series')).not.toContain('hand');
    expect(coverLine('authors', 'catalogue')).toContain('not all of them chosen by hand');
    expect(coverLine('series', undefined, 19)).toContain('19 of them photographed');
    expect(coverLine('series', undefined, 19)).not.toContain('Open Library holds');
    // A series without publisher names is a prize wall across publishers, not a printing in a series.
    expect(coverLine('series', undefined, 0, [])).toBe('one cover each, chosen by hand');
    expect(coverLine('series', undefined, 0, ['Penguin'])).toContain('printing in the series');
  });
});

describe('publishing from /curate (5.10g)', () => {
  const draft = record({ slug: 'edition-suhrkamp', published: false });
  const live = record({ slug: 'sf-masterworks', published: true });

  it('lets a switch win over the file', () => {
    const [a, b] = applyOverrides([draft, live], { 'edition-suhrkamp': true, 'sf-masterworks': false });
    expect(a.published).toBe(true);
    expect(b.published).toBe(false);
    expect(applyOverrides([draft], {})[0].published).toBe(false);
  });

  it('keeps only differences from the file, so file and site cannot drift apart unnoticed', () => {
    const on = nextOverrides({}, draft, true);
    expect(on).toEqual({ 'edition-suhrkamp': true });
    expect(nextOverrides(on, draft, false)).toEqual({});
    expect(nextOverrides({}, live, true)).toEqual({});
  });
});

describe('publishing a draft from /curate (5.10g)', () => {
  it('replaces the collection at that address, or adds a new one', () => {
    const file = [record({ slug: 'tiptree-award', published: false }), record({ slug: 'sf-masterworks' })];
    const draft = record({ slug: 'tiptree-award', published: true, title: 'The Otherwise Award' });
    const fresh = record({ slug: 'penguin-modern', published: true, title: 'Penguin Modern' });
    const out = applyContent(file, { 'tiptree-award': draft, 'penguin-modern': fresh });
    expect(out.map(r => [r.slug, r.title, r.published])).toEqual([
      ['tiptree-award', 'The Otherwise Award', true],
      ['sf-masterworks', 'Women writers', true],
      ['penguin-modern', 'Penguin Modern', true],
    ]);
  });
});

describe('printing facts behind a published draft (5.6b, 2026-10-08)', () => {
  const pick = (id: string, coverId: string, extra = {}) => ({ id, title: id, author: 'A', coverId, ...extra });
  it('fills credits the draft lacks from the file, for the same work and cover only', () => {
    const file = [record({ slug: 'sf-masterworks', coverCredits: 'isfdb', works: [
      pick('OL1W', 'ol:1', { coverArtists: ['Fred Gambino'], isfdbRecord: '111081', coverIsbn: '1857988523' }),
      pick('OL2W', 'ol:2', { coverArtists: ['Chris Moore'] }),
    ] })];
    // A cover added online arrives bare; another work got a different cover online.
    const draft = record({ slug: 'sf-masterworks', works: [pick('OL1W', 'ol:1'), pick('OL2W', 'ol:9')] });
    const [out] = applyContent(file, { 'sf-masterworks': draft });
    expect(out.coverCredits).toBe('isfdb');
    expect(out.works[0]).toMatchObject({ coverArtists: ['Fred Gambino'], isfdbRecord: '111081', coverIsbn: '1857988523' });
    expect(out.works[1].coverArtists).toBeUndefined();
  });

  it('never overwrites a credit the draft already carries', () => {
    const file = [record({ slug: 's', works: [pick('OL1W', 'ol:1', { coverArtists: ['Old'] })] })];
    const draft = record({ slug: 's', works: [pick('OL1W', 'ol:1', { coverArtists: ['New'] })] });
    expect(applyContent(file, { s: draft })[0].works[0].coverArtists).toEqual(['New']);
  });
});

describe('taller tiles (5.10r, 2026-10-09)', () => {
  it('keeps the file\'s tile shape under a published draft', () => {
    const [out] = applyContent([record({ slug: 's', tileShape: 'tall' })], { s: record({ slug: 's', title: 'Edited' }) });
    expect(out.tileShape).toBe('tall');
  });
});

describe('arranging the collections (5.10h)', () => {
  it('puts the named slugs first, in that order, and keeps the rest after them in file order', () => {
    const recs = ['a', 'b', 'c', 'd'].map(slug => record({ slug }));
    expect(applyOrder(recs, ['c', 'a']).map(r => r.slug)).toEqual(['c', 'a', 'b', 'd']);
    expect(applyOrder(recs, []).map(r => r.slug)).toEqual(['a', 'b', 'c', 'd']);
    expect(applyOrder(recs, ['x', 'd']).map(r => r.slug)).toEqual(['d', 'a', 'b', 'c']);
  });
});

