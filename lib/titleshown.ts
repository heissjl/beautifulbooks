/**
 * Which title a reader sees (ROADMAP 6.2, T13; red team 2026-10-09 U1).
 *
 * Open Library names a work after one of its records, often the original:
 * `crime and punishment` found «Преступление и наказание», `the master and
 * margarita` «Мастер и Маргарита» — the right work in a script the reader did
 * not type. Julian, 2026-10-10 („ok“): the title of the edition in the language
 * of the search, else in the reader's language, where there is one; else a
 * transliteration of Cyrillic; the catalogue's title small underneath.
 *
 * The order, first that applies:
 * 1. **The edition the search matched** (`matched`, Open Library's own best
 *    edition for the query) — the search's language: `die verwandlung` shows
 *    „Die Verwandlung“, not „Metamorphosis“. For a title in Latin script only
 *    when that edition is not English (see the note in `shownTitle`).
 * 2. **An edition whose title carries every word of the query**, on a page
 *    reached from a search — the same choice made from the editions loaded.
 * 3. Only for a title **not in Latin script**: the commonest title among the
 *    editions in the reader's languages, then English; then, for Cyrillic, a
 *    transliteration. A Latin title is left as the catalogue has it — "Der
 *    Proceß" stays "Der Proceß" on a page reached from outside.
 *
 * Before all of that, `guardedWorkTitle` (6.112): a work title that looks like
 * spam — a trademark sign, a phone number, a web address, or more than twice
 * as long as every edition title on page 0 — gives way to the commonest
 * edition title. Nothing else is touched: "Der Proceß" stays.
 *
 * Pure and client-safe.
 */
import { displayTitle, normalizeTitle } from './normalize';

export interface ShownTitle {
  /** What the reader sees as the title. */
  title: string;
  /** The catalogue's own title, set only when it differs from `title`. */
  catalogueTitle?: string;
}

export interface EditionTitle {
  title: string;
  /** ISO 639-1, as on `Edition`. */
  language?: string;
}

/** True when every letter is Latin (accents included); no letters counts as Latin. */
export function isLatinScript(text: string): boolean {
  return !/[\p{L}]/u.test(text.replace(/\p{Script=Latin}/gu, ''));
}

function isCyrillic(text: string): boolean {
  return /\p{Script=Cyrillic}/u.test(text);
}

// Russian, with the Ukrainian and Belarusian letters, after the BGN/PCGN table a reader knows from English books.
const CYRILLIC: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', і: 'i', ї: 'yi', є: 'ye', ґ: 'g', ў: 'w',
};

/** Cyrillic letters in Latin ones; anything else stays as it is. */
export function transliterateCyrillic(text: string): string {
  return [...text].map(ch => {
    const lower = ch.toLowerCase();
    const latin = CYRILLIC[lower];
    if (latin === undefined) return ch;
    if (ch === lower || latin === '') return latin;
    return latin.charAt(0).toUpperCase() + latin.slice(1);
  }).join('');
}

/** An author's name a reader of Latin script can read: Cyrillic transliterated, the rest as given. */
export function readableAuthor(name: string): string {
  return isCyrillic(name) && !isLatinScript(name) ? transliterateCyrillic(name) : name;
}

function words(text: string): string[] {
  return normalizeTitle(text).split(' ').filter(Boolean);
}

/**
 * The commonest title among these editions, by normalised form, written the way
 * most of them write it ("The Great Gatsby", not the first record's "The great
 * Gatsby"); the first seen wins a tie.
 */
function commonest(editions: readonly EditionTitle[]): string | undefined {
  const counts = new Map<string, { n: number; spellings: Map<string, number> }>();
  for (const e of editions) {
    const shown = displayTitle(e.title);
    const key = normalizeTitle(shown);
    if (!key) continue;
    const entry = counts.get(key) ?? { n: 0, spellings: new Map<string, number>() };
    entry.n += 1;
    entry.spellings.set(shown, (entry.spellings.get(shown) ?? 0) + 1);
    counts.set(key, entry);
  }
  const most = <T>(entries: Iterable<[T, number]>): T | undefined => {
    let best: [T, number] | undefined;
    for (const entry of entries) if (!best || entry[1] > best[1]) best = entry;
    return best?.[0];
  };
  const group = most([...counts.values()].map(e => [e, e.n] as [typeof e, number]));
  return group ? most(group.spellings) : undefined;
}

function differs(a: string, b: string): boolean {
  return normalizeTitle(a) !== normalizeTitle(b);
}

export function shownTitle(workTitle: string, options: {
  /** The edition Open Library matched to the search (the result card). */
  matched?: string;
  /** Its language, ISO 639-1. */
  matchedLanguage?: string;
  /** The search that led here (the book page). */
  query?: string;
  /** Editions loaded so far. */
  editions?: readonly EditionTitle[];
  /** ISO 639-1 codes in order of preference: the reader's language first. */
  languages?: readonly string[];
} = {}): ShownTitle {
  const pick = (title: string | undefined): ShownTitle | undefined =>
    title && differs(title, workTitle) ? { title: displayTitle(title), catalogueTitle: workTitle } : undefined;

  // A Latin title gives way to the match only for an edition in another language than English — the
  // searcher typed that language. An English match is often a stray record: `1984` matched Burgess's
  // *1985* to an edition called "1984-85" (2026-10-19).
  // Without a language on the edition, the query decides: the match's title is what was typed
  // (word for word, either way) and the catalogue's is not.
  const queryWords = options.query ? words(options.query) : [];
  const carries = (title: string) => { const own = new Set(words(title)); return queryWords.length > 0 && queryWords.every(w => own.has(w)); };
  const isTyped = (title: string) => carries(title) && words(title).every(w => queryWords.includes(w));
  // A match in another script never replaces anything: `1984` matched a Russian edition «1984 / Скотный двор».
  const matchCounts = options.matched && isLatinScript(options.matched) && (
    !isLatinScript(workTitle)
    || (options.matchedLanguage !== undefined ? options.matchedLanguage !== 'en' : isTyped(options.matched) && !carries(workTitle))
  );
  if (options.matched && matchCounts) {
    const chosen = pick(options.matched);
    if (chosen) return chosen;
  }
  if (options.matched && !options.editions) return { title: workTitle };

  const editions = options.editions ?? [];
  if (queryWords.length > 0) {
    const latin = isLatinScript(workTitle);
    const carrying = editions.filter(e => {
      // The same caution as for the match: a Latin title gives way only to another language.
      if (latin && (!e.language || e.language === 'en')) return false;
      const own = new Set(words(e.title));
      return queryWords.every(w => own.has(w));
    });
    const chosen = pick(commonest(carrying));
    if (chosen) return chosen;
  }

  if (isLatinScript(workTitle)) return { title: workTitle };
  for (const language of [...(options.languages ?? []), 'en']) {
    const chosen = pick(commonest(editions.filter(e => e.language === language && isLatinScript(e.title))));
    if (chosen) return chosen;
  }
  if (isCyrillic(workTitle)) return pick(transliterateCyrillic(workTitle)) ?? { title: workTitle };
  return { title: workTitle };
}

/*
  Spam in a work title (ROADMAP 6.112). 2026-11-03: someone renamed The Hobbit
  (OL27482W, revision 28) to "Reliable List of Expedia™ Customer Service Phone
  Numbers in the USA – Detailed Guide", and the page carried it into h1,
  <title>, metadata and the link card. Only a title that looks like this is
  replaced; Julian, 2026-12-06: „nur verdächtige“ — a rule against every
  title that differs from its editions would turn „Der Proceß“ into „The Trial“.
*/
const TRADEMARK = /[\u2122\u00AE\u2120]/; // ™ ® ℠
// A North American number with or without separators: 1-888-555-0100, (888) 555 0100, 8885550100.
// Not a run of years: "1914-1918 1939-1945" has no 3-3-4 grouping.
const PHONE = /(?<!\d)\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}(?!\d)/;
const URL_LIKE = /\bhttps?:\/\/|\bwww\.|\b[a-z0-9-]+\.(?:com|net|org|info|biz|io|co|xyz|shop|online|site|top|live)\b/i;
/** The length test needs a few editions to stand against: one short edition title proves little. */
const LENGTH_EDITIONS = 2;

/** Why a work title looks like spam, or undefined. Edition titles are the ones on page 0. */
export function suspiciousTitle(workTitle: string, editionTitles: readonly string[] = []): 'trademark' | 'phone' | 'url' | 'length' | undefined {
  if (TRADEMARK.test(workTitle)) return 'trademark';
  if (PHONE.test(workTitle)) return 'phone';
  if (URL_LIKE.test(workTitle)) return 'url';
  const lengths = editionTitles.map(t => displayTitle(t).length).filter(n => n > 0);
  if (lengths.length >= LENGTH_EDITIONS && displayTitle(workTitle).length > 2 * Math.max(...lengths)) return 'length';
  return undefined;
}

/**
 * The title to put in place of a work title that looks like spam: the
 * commonest edition title that does not look like spam itself. Undefined when
 * the title looks fine, or when no edition offers anything better — then the
 * catalogue's title stands; a page without editions cannot judge.
 */
export function guardedWorkTitle(workTitle: string, editions: readonly EditionTitle[]): { title: string; reason: NonNullable<ReturnType<typeof suspiciousTitle>> } | undefined {
  const reason = suspiciousTitle(workTitle, editions.map(e => e.title));
  if (!reason) return undefined;
  const clean = editions.filter(e => !suspiciousTitle(e.title));
  const title = commonest(clean);
  return title && differs(title, workTitle) ? { title, reason } : undefined;
}
