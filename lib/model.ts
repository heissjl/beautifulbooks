/**
 * Domain model as defined in SPEC.md §2.
 *
 * A Work is the abstract book; an Edition is one published version with its
 * own cover. Language is an edition attribute, never part of work identity.
 */

export type Source = 'openlibrary' | 'googlebooks';

export interface Work {
  /** Open Library work id (`OL30751W`) or synthetic `t:<title>::a:<author>`. */
  id: string;
  title: string;
  /** At least one entry. First entry is the primary author. */
  authors: string[];
  /** Open Library author keys aligned with `authors`, when known. */
  authorKeys?: string[];
  firstPublishYear?: number;
  /**
   * Where the year comes from (ROADMAP 6.16): `checked` from `data/first-years.json`
   * (two sources agree, or Julian read the difference) or, on a book page, from Wikidata
   * naming Open Library's year at run time (SPEC E24); else Open Library's own
   * number, which is wrong for a third of the curated books. The page words the two apart.
   */
  firstPublishYearSource?: 'openlibrary' | 'checked';
  /**
   * Wikidata's year where it names another than Open Library's (ROADMAP 6.16, SPEC E24): the page
   * then quotes both (Julian, 2026-12-04: „Beide nennen“) and states neither. Absent where they agree,
   * where Wikidata has none or did not answer, and wherever the checked file holds the year.
   */
  wikidataFirstYear?: number;
  /** Total edition count reported by the source, not just what was loaded. */
  editionCount?: number;
  /**
   * The work's own description from Open Library, cleaned of markdown
   * (ROADMAP 6.46). Present only when the server decided to ask for it: as a
   * fallback when no edition on page 0 has a blurb, or always when
   * BLURB_SOURCE=work. Its presence is the signal the panel reads.
   */
  description?: string;
  /** Who the text names as its origin; Wikipedia is CC BY-SA and gets named. */
  descriptionSource?: 'openlibrary' | 'wikipedia';
}

export interface Edition {
  /** `ol:OL123M` or `gb:abc123` */
  id: string;
  workId: string;
  source: Source;
  title: string;
  /** ISO 639-1 (`en`, `de`). Unknown = undefined. */
  language?: string;
  publisher?: string;
  publishedDate?: string;
  year?: number;
  isbn13?: string;
  isbn10?: string;
  pageCount?: number;
  format?: 'hardcover' | 'paperback' | 'ebook' | 'other';
  description?: string;
  previewUrl?: string;
}

/**
 * A cover image carried by one or more editions (SPEC §2.3, decision E8).
 * Identity is the image, never the ISBN: reprints change covers under the
 * same ISBN, and one design appears under several ISBNs.
 */
export interface Cover {
  /** `ol:<cover_i>` or `gb:<volumeId>` */
  id: string;
  url: string;
  urlSmall?: string;
  source: Source;
  /** Ids of editions that carry this cover, at least one. */
  editionIds: string[];
  /** Ids of covers folded into this one because their image is the same design (SPEC §2.3 phase 2). */
  similarIds?: string[];
}

/** An edition as parsed from a source, before covers are split out. */
export interface SourceEdition extends Edition {
  covers: Array<Pick<Cover, 'id' | 'url' | 'urlSmall'>>;
  /** Open Library author keys on this edition (translators appear here). */
  authorKeys?: string[];
}

/**
 * How many readers a work has at Open Library (SPEC §9.3 step 10).
 *
 * Open Library's own search ranks by this and gets `1984` right; our ranking
 * ignored it and put an eight-edition record above the real work.
 */
export interface Popularity {
  /** People who put the work on a reading list. The most telling of the three. */
  readinglog?: number;
  wantToRead?: number;
  ratings?: number;
}

/** A work as it appears in search results: enough to render a card. */
export interface WorkSummary extends Work {
  /** Up to 4 distinct cover URLs for the mosaic; first is the primary cover. */
  coverUrls: string[];
  /** ISO 639-1 codes of languages this work has editions in (from the source). */
  languages: string[];
  popularity?: Popularity;
  /** Position in the source's own ranking, 0-based. Absent for merged works. */
  sourceRank?: number;
  /** The title of the edition the search matched — the search's language; `lib/titleshown.ts` decides whether it is shown (6.2). */
  matchedTitle?: string;
  /** That edition's language, ISO 639-1. */
  matchedLanguage?: string;
}

/** Covers of one work grouped for the detail page (SPEC §3 F2.3). */
export interface LanguageGroup {
  /** ISO 639-1 code, or `undefined` for covers whose editions lack language data. */
  language?: string;
  coverIds: string[];
}

/** A purchase link generated from an ISBN at display time (SPEC §2.3). */
export interface BuyLink {
  provider: string;
  label: string;
  url: string;
  /**
   * Does the link open one book's page, or a list of results? Knowable from
   * the URL alone; no shop is ever contacted to find out (SPEC §9.3 step 16).
   */
  kind?: 'product' | 'search';
  /**
   * The URL carries an affiliate id, so a purchase through it may earn a
   * commission. Set only in shop mode with the market's variable present
   * (SPEC 2.4, E20); the commission note under the links reads it rather
   * than guessing from the mode (ROADMAP 4.11).
   */
  affiliate?: boolean;
}

/** Edition as delivered by /api/works/[id]: with display-time purchase links. */
export interface EditionView extends Edition {
  buyLinks: BuyLink[];
}
