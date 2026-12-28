import { describe, expect, it } from 'vitest';
import { AMAZON_ASSOCIATE_NOTE, buyLinksFor, COMMISSION_NOTE, commissionNote, retailersFor, searchLinksFor, titleSearchLinksFor, titleSearchLinksIn, affiliateShops, affiliateNetworks, wordsLinkFor, localServiceEarns } from '../buylinks';
import { localLinkFor } from '../localshops';
import { cookieValue, detectMarket, normalizeMarket } from '../market';
import { isbn13to10 } from '../normalize';

describe('isbn13to10', () => {
  it('converts 978 ISBNs, including an X check digit', () => {
    expect(isbn13to10('9780684824772')).toBe('0684824779');
    expect(isbn13to10('9780141187761')).toBe('014118776X');
    expect(isbn13to10('9780804429573')).toBe('080442957X');
    expect(isbn13to10('0684824779')).toBe('0684824779');
  });
  it('has no ISBN-10 for 979 ISBNs or garbage', () => {
    expect(isbn13to10('9798472370790')).toBeUndefined();
    expect(isbn13to10('nope')).toBeUndefined();
  });
});

describe('detectMarket (E9)', () => {
  it('prefers the explicit choice, then country, then language, then US', () => {
    expect(detectMarket({ explicit: 'de', country: 'US', acceptLanguage: 'en-US' })).toBe('de');
    expect(detectMarket({ explicit: 'gb' })).toBe('uk');
    expect(detectMarket({ explicit: 'xx', country: 'AT' })).toBe('de');
    expect(detectMarket({ country: 'IE' })).toBe('uk');
    expect(detectMarket({ country: 'FR', acceptLanguage: 'de-DE,de;q=0.9' })).toBe('de');
    expect(detectMarket({ country: 'FR', acceptLanguage: 'en-GB,en;q=0.8' })).toBe('uk');
    expect(detectMarket({ country: 'FR', acceptLanguage: 'fr-FR' })).toBe('us');
    expect(detectMarket({})).toBe('us');
  });
  it('parses cookies and normalizes values', () => {
    expect(cookieValue('a=1; market=uk; b=2', 'market')).toBe('uk');
    expect(cookieValue(undefined, 'market')).toBeUndefined();
    expect(normalizeMarket(' UK ')).toBe('uk');
    expect(normalizeMarket('fr')).toBeUndefined();
  });
});

describe('buyLinksFor per market', () => {
  const isbn = { isbn13: '9780684824772' };
  const amazon = (market: 'us' | 'uk' | 'de', env: Record<string, string | undefined> = {}) =>
    buyLinksFor(isbn, market, env).find(l => l.provider === 'amazon')!.url;

  const shop = { NEXT_PUBLIC_SITE_MODE: 'shop' };

  it('links straight to the Amazon product page on the market domain, with the market tag in shop mode', () => {
    expect(amazon('us')).toBe('https://www.amazon.com/dp/0684824779');
    expect(amazon('uk')).toBe('https://www.amazon.co.uk/dp/0684824779');
    expect(amazon('de', { ...shop, AFFILIATE_AMAZON_TAG_DE: 'bb-21', AFFILIATE_AMAZON_TAG_US: 'wrong' })).toBe('https://www.amazon.de/dp/0684824779?tag=bb-21');
  });
  it('ignores affiliate variables in hobby mode, set or not (E20)', () => {
    const env = { AFFILIATE_AMAZON_TAG_DE: 'bb-21', AFFILIATE_BOOKSHOP_ID_US: 'shop1', AFFILIATE_BOOKSHOP_ID_UK: 'shop1' };
    for (const mode of [undefined, '', 'hobby']) {
      for (const market of ['us', 'uk', 'de'] as const) {
        for (const link of buyLinksFor(isbn, market, { ...env, NEXT_PUBLIC_SITE_MODE: mode })) {
          expect(link.url, `${market} ${link.provider}`).not.toMatch(/[?&]tag=|\/a\//);
        }
      }
    }
    expect(buyLinksFor(isbn, 'us', { ...env, NEXT_PUBLIC_SITE_MODE: 'shop' })[0].url).toContain('/a/shop1/');
  });
  it('falls back to a books-only search for 979 ISBNs', () => {
    expect(buyLinksFor({ isbn13: '9798472370790' }, 'us', {}).find(l => l.provider === 'amazon')!.url)
      .toBe('https://www.amazon.com/s?k=9798472370790&i=stripbooks');
  });
  it('orders retailers per market as specified', () => {
    expect(retailersFor('us').map(r => r.id)).toEqual(['bookshop', 'amazon', 'abebooks', 'thriftbooks', 'ebay']);
    expect(retailersFor('uk').map(r => r.id)).toEqual(['bookshop', 'amazon', 'blackwells', 'waterstones', 'abebooks', 'ebay']);
    expect(retailersFor('de').map(r => r.id)).toEqual(['thalia', 'genialokal', 'amazon', 'hugendubel', 'abebooks', 'booklooker', 'abebooks-de']);
    expect(buyLinksFor(isbn, 'de', {}).map(l => l.provider)).toEqual(retailersFor('de').map(r => r.id));
  });
  it('uses the Bookshop affiliate storefront only when configured', () => {
    expect(buyLinksFor(isbn, 'uk', {})[0].url).toBe('https://uk.bookshop.org/search?keywords=9780684824772');
    expect(buyLinksFor(isbn, 'uk', { ...shop, AFFILIATE_BOOKSHOP_ID_UK: 'shop1' })[0].url).toBe('https://uk.bookshop.org/a/shop1/9780684824772');
  });
  it('returns no buy links without an ISBN', () => {
    expect(buyLinksFor({ isbn13: undefined })).toEqual([]);
  });
});

describe('searchLinksFor (no ISBN needed)', () => {
  it('asks every shop with a search form about this printing, not only the marketplaces', () => {
    /*
      Julian, 2026-09-10. Until then only AbeBooks, eBay and WorldCat were
      asked about the printing; the shops' own search forms were used for the
      *work* alone, in the "another edition" row. A foreign printing therefore
      left the market's own shops with nothing to answer — their ISBN link is
      withdrawn there, and nothing took its place.
    */
    const links = searchLinksFor({ title: 'Mumbo Jumbo', author: 'Ishmael Reed', publisher: 'Doubleday', year: 1972, coverUrl: 'https://covers.openlibrary.org/b/id/1-L.jpg', editionId: 'ol:OL5468355M' }, 'us');
    expect(links.map(l => l.provider)).toEqual([
      'abebooks-search', 'ebay-search',
      'bookshop-search', 'amazon-search', 'thriftbooks-search',
      'google-lens', 'tineye', 'worldcat', 'goodreads', 'openlibrary',
    ]);
    const url = (provider: string) => links.find(l => l.provider === provider)!.url;

    // AbeBooks alone is asked field by field; the rest get the word chain.
    const abe = new URL(url('abebooks-search'));
    expect(abe.searchParams.get('tn')).toBe('Mumbo Jumbo');
    expect(abe.searchParams.get('pn')).toBe('Doubleday');
    expect(abe.searchParams.get('yrl')).toBe('1972');
    expect(url('bookshop-search')).toContain('Mumbo%20Jumbo%20Ishmael%20Reed%20Doubleday%201972');

    expect(url('google-lens')).toContain('lens.google.com/uploadbyurl?url=https%3A%2F%2Fcovers');
    expect(url('openlibrary')).toBe('https://openlibrary.org/books/OL5468355M');
  });

  it('uses market domains and skips what it cannot build', () => {
    const links = searchLinksFor({ title: 'Stolz und Vorurteil' }, 'de');
    // Blackwell's and Booklooker have no confirmed search form, so they are
    // absent rather than guessed at (ROADMAP 1.8).
    expect(links.map(l => l.provider)).toEqual([
      'abebooks-search', 'ebay-search', 'abebooks-de-search',
      'thalia-search', 'genialokal-search', 'amazon-search', 'hugendubel-search',
      'worldcat', 'goodreads',
    ]);
    const url = (provider: string) => links.find(l => l.provider === provider)!.url;
    expect(url('abebooks-search')).toContain('zvab.com');
    expect(url('ebay-search')).toContain('ebay.de');
    expect(url('amazon-search')).toContain('amazon.de');
  });

  it('asks WorldCat for the ISBN when the printing has one, and for the words when not (6.83)', () => {
    const worldcat = (isbn13?: string) =>
      searchLinksFor({ title: 'The Iliad', author: 'Homer', publisher: 'Penguin Classics', year: 1998, isbn13 }, 'us').find(l => l.provider === 'worldcat')!.url;
    expect(worldcat('9780140275360')).toBe('https://search.worldcat.org/search?q=bn:9780140275360');
    expect(worldcat()).toBe('https://search.worldcat.org/search?q=The%20Iliad%20Homer%20Penguin%20Classics%201998');
  });

  it('asks Goodreads for the ISBN when there is one, title and author when not (6.11)', () => {
    const goodreads = (isbn13?: string) =>
      searchLinksFor({ title: 'The Iliad', author: 'Homer', publisher: 'Penguin Classics', year: 1998, isbn13 }, 'us').find(l => l.provider === 'goodreads')!;
    expect(goodreads('9780140275360').url).toBe('https://www.goodreads.com/search?q=9780140275360');
    // Publisher and year stay out: Goodreads' search field does not understand them.
    expect(goodreads().url).toBe('https://www.goodreads.com/search?q=The%20Iliad%20Homer');
    expect(goodreads().label).toBe('Reviews at Goodreads');
    expect(goodreads().kind).toBeUndefined();
  });
});

describe('commissionNote (4.11, prepared for shop mode)', () => {
  const isbn = { isbn13: '9780684824772' };
  const shop = { NEXT_PUBLIC_SITE_MODE: 'shop' };

  it('says nothing in hobby mode, even with every variable set (E20)', () => {
    const env = { AFFILIATE_AMAZON_TAG_US: 'bb-20', AFFILIATE_BOOKSHOP_ID_US: 'shop1' };
    for (const mode of [undefined, 'hobby']) {
      const links = [...buyLinksFor(isbn, 'us', { ...env, NEXT_PUBLIC_SITE_MODE: mode }), ...titleSearchLinksFor({ title: 'Gatsby' }, 'us', { ...env, NEXT_PUBLIC_SITE_MODE: mode })];
      expect(links.some(l => l.affiliate)).toBe(false);
      expect(commissionNote(links)).toBeUndefined();
    }
  });
  it('says nothing in shop mode when no shop shown carries an id', () => {
    expect(commissionNote(buyLinksFor(isbn, 'de', { ...shop, AFFILIATE_AMAZON_TAG_US: 'bb-20' }))).toBeUndefined();
  });
  it('states the commission, and adds Amazon\'s own sentence verbatim only for a tagged Amazon link', () => {
    const bookshopOnly = buyLinksFor(isbn, 'us', { ...shop, AFFILIATE_BOOKSHOP_ID_US: 'shop1' });
    expect(commissionNote(bookshopOnly)).toBe(COMMISSION_NOTE);
    const withAmazon = buyLinksFor(isbn, 'us', { ...shop, AFFILIATE_AMAZON_TAG_US: 'bb-20' });
    expect(withAmazon.find(l => l.provider === 'amazon')!.affiliate).toBe(true);
    expect(commissionNote(withAmazon)).toBe(`${COMMISSION_NOTE} ${AMAZON_ASSOCIATE_NOTE}`);
    expect(AMAZON_ASSOCIATE_NOTE).toBe('As an Amazon Associate I earn from qualifying purchases.');
    // A tagged title search counts as well: it is the "another edition" row.
    expect(commissionNote(titleSearchLinksFor({ title: 'Gatsby' }, 'us', { ...shop, AFFILIATE_AMAZON_TAG_US: 'bb-20' }))).toContain('Amazon Associate');
  });
});

describe('link kind (SPEC §9.3 step 16)', () => {
  it('marks the Amazon product page as a product and the 979 fallback as a search', () => {
    const [amazonUs] = buyLinksFor({ isbn13: '9780307388629' }, 'us', {}).filter(l => l.provider === 'amazon');
    expect(amazonUs).toMatchObject({ kind: 'product' });
    expect(amazonUs.url).toContain('/dp/030738862X');

    const [amazon979] = buyLinksFor({ isbn13: '9791234567896' }, 'us', {}).filter(l => l.provider === 'amazon');
    expect(amazon979).toMatchObject({ kind: 'search' });
  });

  it('marks Bookshop as a product only once an affiliate id makes it one', () => {
    const without = buyLinksFor({ isbn13: '9780307388629' }, 'us', {}).find(l => l.provider === 'bookshop');
    expect(without).toMatchObject({ kind: 'search' });
    const with_ = buyLinksFor({ isbn13: '9780307388629' }, 'us', { NEXT_PUBLIC_SITE_MODE: 'shop', AFFILIATE_BOOKSHOP_ID_US: '12345' }).find(l => l.provider === 'bookshop');
    expect(with_).toMatchObject({ kind: 'product' });
  });

  it('marks every ISBN search as a search', () => {
    const de = buyLinksFor({ isbn13: '9783499130656' }, 'de', {});
    const searches = de.filter(l => l.kind === 'search').map(l => l.provider);
    expect(searches).toEqual(['thalia', 'genialokal', 'hugendubel', 'abebooks', 'booklooker', 'abebooks-de']);
  });
});

describe('affiliateShops (what the privacy notice names, ROADMAP 4.13)', () => {
  it('names nothing in hobby mode, even with ids set', () => {
    expect(affiliateShops({ AFFILIATE_BOOKSHOP_ID_US: '129426' }, false)).toEqual([]);
  });
  it('names only programmes whose id is set, once across markets', () => {
    expect(affiliateShops({}, true)).toEqual([]);
    expect(affiliateShops({ AFFILIATE_BOOKSHOP_ID_US: '129426', AFFILIATE_BOOKSHOP_ID_UK: '18376' }, true)).toEqual(['Bookshop.org']);
    const both = affiliateShops({ AFFILIATE_BOOKSHOP_ID_US: '129426', AFFILIATE_AMAZON_TAG_DE: 'x-21' }, true);
    expect(both).toContain('Bookshop.org');
    expect(both.length).toBe(2);
  });
});


describe('genialokal through Awin (ROADMAP 4.3, accepted 2026-10-07)', () => {
  const isbn = { isbn13: '9783499130656' };
  const genialokal = (env: Record<string, string>) => buyLinksFor(isbn, 'de', env).find(l => l.provider === 'genialokal')!;
  const shop = { NEXT_PUBLIC_SITE_MODE: 'shop' };

  it('is the plain search without the variable, and in hobby mode with it', () => {
    expect(genialokal({ ...shop }).url).toBe('https://www.genialokal.de/Suche/?q=9783499130656');
    expect(genialokal({ AFFILIATE_GENIALOKAL_ID_DE: '3114726' }).url).toBe('https://www.genialokal.de/Suche/?q=9783499130656');
    expect(genialokal({ AFFILIATE_GENIALOKAL_ID_DE: '3114726' }).affiliate).toBeUndefined();
  });

  it('wraps the same search in an Awin click link in shop mode', () => {
    const link = genialokal({ ...shop, AFFILIATE_GENIALOKAL_ID_DE: '3114726' });
    const url = new URL(link.url);
    expect(url.origin + url.pathname).toBe('https://www.awin1.com/cread.php');
    expect(url.searchParams.get('awinmid')).toBe('17358');
    expect(url.searchParams.get('awinaffid')).toBe('3114726');
    expect(url.searchParams.get('ued')).toBe('https://www.genialokal.de/Suche/?q=9783499130656');
    expect(link).toMatchObject({ kind: 'search', affiliate: true });
    expect(commissionNote([link])).toBe(COMMISSION_NOTE);
  });

  it('wraps the search by words too, with the words intact', () => {
    const link = titleSearchLinksFor({ title: 'Der Steppenwolf', author: 'Hermann Hesse' }, 'de', { ...shop, AFFILIATE_GENIALOKAL_ID_DE: '3114726' })
      .find(l => l.provider === 'genialokal-title')!;
    expect(new URL(link.url).searchParams.get('ued')).toBe('https://www.genialokal.de/Suche/?q=Der%20Steppenwolf%20Hermann%20Hesse');
  });

  it('leaves every other German shop as it was', () => {
    const tagged = buyLinksFor(isbn, 'de', { ...shop, AFFILIATE_GENIALOKAL_ID_DE: '3114726' }).filter(l => l.provider !== 'genialokal');
    expect(tagged).toEqual(buyLinksFor(isbn, 'de', {}).filter(l => l.provider !== 'genialokal'));
  });

  it('names Awin for the privacy notice only when a link goes through it', () => {
    expect(affiliateNetworks({ AFFILIATE_GENIALOKAL_ID_DE: '3114726' }, false)).toEqual([]);
    expect(affiliateNetworks({ AFFILIATE_BOOKSHOP_ID_US: '129426' }, true)).toEqual([]);
    expect(affiliateNetworks({ AFFILIATE_GENIALOKAL_ID_DE: '3114726' }, true)).toEqual([{ network: 'Awin', shops: ['genialokal'] }]);
    expect(affiliateShops({ AFFILIATE_GENIALOKAL_ID_DE: '3114726' }, true)).toEqual(['genialokal']);
  });
});

describe('Waterstones through Awin (ROADMAP 4.3)', () => {
  const isbn = { isbn13: '9780141036144' };
  const shop = { NEXT_PUBLIC_SITE_MODE: 'shop' };
  const waterstones = (env: Record<string, string>) => buyLinksFor(isbn, 'uk', env).find(l => l.provider === 'waterstones')!;

  it('stays the plain search without the variable or outside shop mode', () => {
    expect(waterstones({ ...shop }).url).toBe('https://www.waterstones.com/books/search/term/9780141036144');
    expect(waterstones({ AFFILIATE_WATERSTONES_ID_UK: '3114726' }).url).toBe('https://www.waterstones.com/books/search/term/9780141036144');
  });

  it('wraps the search in Awin\'s click link with merchant 3787', () => {
    const url = new URL(waterstones({ ...shop, AFFILIATE_WATERSTONES_ID_UK: '3114726' }).url);
    expect(url.host).toBe('www.awin1.com');
    expect(url.searchParams.get('awinmid')).toBe('3787');
    expect(url.searchParams.get('awinaffid')).toBe('3114726');
    expect(url.searchParams.get('ued')).toBe('https://www.waterstones.com/books/search/term/9780141036144');
  });

  it('joins the Awin sentence of the privacy notice beside genialokal', () => {
    expect(affiliateNetworks({ AFFILIATE_GENIALOKAL_ID_DE: '3114726', AFFILIATE_WATERSTONES_ID_UK: '3114726' }, true))
      .toEqual([{ network: 'Awin', shops: ['Waterstones', 'genialokal'] }]);
  });
});

describe('the links /go/ rebuilds on the server earn too (ROADMAP 4.3)', () => {
  const shop = { NEXT_PUBLIC_SITE_MODE: 'shop', AFFILIATE_GENIALOKAL_ID_DE: '3114726', AFFILIATE_WATERSTONES_ID_UK: '3114726', AFFILIATE_BOOKSHOP_ID_US: '129426' };
  const words = { title: 'Nineteen Eighty-Four', author: 'George Orwell', publisher: 'Penguin', year: 1989 };

  it('wraps the field search of an Awin shop, and of no other', () => {
    const w = wordsLinkFor('waterstones-search', words, 'uk', shop)!;
    expect(new URL(w.url).searchParams.get('awinmid')).toBe('3787');
    expect(w.affiliate).toBe(true);
    const g = wordsLinkFor('genialokal-search', words, 'de', shop)!;
    expect(new URL(g.url).searchParams.get('awinmid')).toBe('17358');
    expect(wordsLinkFor('ebay-search', words, 'uk', shop)!.url).toMatch(/^https:\/\/www\.ebay\.co\.uk\//);
  });

  it('leaves the field search alone in hobby mode', () => {
    const hobby = { ...shop, NEXT_PUBLIC_SITE_MODE: 'hobby' };
    expect(wordsLinkFor('waterstones-search', words, 'uk', hobby)!.url).toMatch(/^https:\/\/www\.waterstones\.com\//);
  });

  it('tags the local-shop book links of genialokal and Bookshop.org', () => {
    const de = localLinkFor('9783499130656', new URLSearchParams({ c: 'de', id: 'genialokal' }), shop)!;
    expect(new URL(de.url).searchParams.get('ued')).toBe('https://www.genialokal.de/Suche/?q=9783499130656');
    const us = localLinkFor('9780141036144', new URLSearchParams({ c: 'us', id: 'bookshop' }), shop)!;
    expect(us.url).toBe('https://bookshop.org/a/129426/9780141036144');
    const plain = localLinkFor('9780141036144', new URLSearchParams({ c: 'us', id: 'bookshop' }), {})!;
    expect(plain.url).toBe('https://bookshop.org/search?keywords=9780141036144');
  });
});

describe('the page marks what /go/ tags (ROADMAP 4.13)', () => {
  const words = { title: 'Nineteen Eighty-Four', author: 'George Orwell', publisher: 'Penguin', year: 1989 };

  it('flags an Awin shop\'s field search only when it earns', () => {
    const flagged = searchLinksFor(words, 'uk', ['waterstones', 'bookshop']).filter(l => l.affiliate).map(l => l.provider);
    expect(flagged).toEqual(['waterstones-search']);
    expect(searchLinksFor(words, 'uk').some(l => l.affiliate)).toBe(false);
    expect(commissionNote(searchLinksFor(words, 'de', ['genialokal']))).toBe(COMMISSION_NOTE);
  });

  it('knows which local-shop services earn', () => {
    const earning = { us: ['bookshop'], uk: [], de: ['genialokal'] };
    expect(localServiceEarns('genialokal', earning)).toBe(true);
    expect(localServiceEarns('bookshop', earning)).toBe(true);
    expect(localServiceEarns('bookshop-uk', earning)).toBe(false);
    expect(localServiceEarns('hive', earning)).toBe(false);
    expect(localServiceEarns('genialokal', undefined)).toBe(false);
  });
});

describe('the mark on a link that earns (ROADMAP 4.14)', () => {
  it('is not on Bookshop.org\'s title search, whose address carries no id', () => {
    const env = { NEXT_PUBLIC_SITE_MODE: 'shop', AFFILIATE_BOOKSHOP_ID_US: '129426' };
    const server = titleSearchLinksFor({ title: 'Emma' }, 'us', env).find(l => l.provider === 'bookshop-title')!;
    expect(server.url).not.toContain('129426');
    expect(server.affiliate).toBeUndefined();
    expect(titleSearchLinksIn({ title: 'Emma' }, 'us', ['bookshop']).find(l => l.provider === 'bookshop-title')!.affiliate).toBeUndefined();
  });
});
