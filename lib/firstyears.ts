/**
 * A first-publication year checked against a second source (ROADMAP 6.16
 * Schritt 2). Open Library's `first_publish_year` is wrong for a third of the
 * curated books (Lolita 1777, Gatsby 1920, measured 2026-09-08);
 * `lib/firstyear.ts` only drops the absurd outlier. This file holds what two
 * sources agree on, or what Julian confirmed, keyed by work id — proposed
 * once by `lab/first-years/propose.ts` from Wikidata. For every other work
 * a book page asks Wikidata at run time and states the year only where both
 * agree (`withSecondSourceYear`, SPEC E24). Server only: the data file travels with the server bundle, the
 * client gets the year on the `Work` it already receives.
 *
 * Applied last — after `mergeWorks`, which takes the smaller of two years and
 * would otherwise keep a wrong earlier one — and only where the file has a
 * row; everything else stays Open Library's year, marked as such, so the
 * sentence on the page can say which it is (N12: a quoted year is not a
 * checked one).
 */
import firstYears from '@/data/first-years.json';
import type { Work } from './model';
import type { WikidataYear } from './sources/wikidata';

interface CheckedYear {
  /**
   * `null` where no year fits "first published" — The Canterbury Tales were
   * written c. 1387–1400 and first printed c. 1476 — so the page withholds
   * the catalogue's year rather than quote a wrong one (Julian, 2026-10-19).
   */
  year: number | null;
  /** Where the year was checked: both sources agreeing, or Julian's reading of a difference. */
  source: string;
}

const CHECKED: Readonly<Record<string, CheckedYear>> = firstYears as Record<string, CheckedYear>;

export function checkedFirstYear(workId: string): CheckedYear | undefined {
  return CHECKED[workId];
}

/** The work with its checked year where there is one (none at all for a `null` row), else as it came, marked `openlibrary` when it has a year. */
export function withCheckedYear<T extends Work>(work: T): T {
  const checked = checkedFirstYear(work.id);
  if (checked?.year === null) {
    const withheld = { ...work };
    delete withheld.firstPublishYear;
    delete withheld.firstPublishYearSource;
    return withheld;
  }
  if (checked) return { ...work, firstPublishYear: checked.year, firstPublishYearSource: 'checked' };
  if (work.firstPublishYear !== undefined && !work.firstPublishYearSource) return { ...work, firstPublishYearSource: 'openlibrary' };
  return work;
}

/**
 * Open Library's year confirmed by a second source at run time (ROADMAP 6.16,
 * Weg B; SPEC E24): where Wikidata names the same year, the page may state it
 * ("First published in …"); where it names another, none, or did not answer,
 * nothing changes and the page keeps quoting Open Library. A row in
 * `data/first-years.json` is already checked and always wins.
 *
 * Agreement, not Wikidata alone: in the October check Wikidata was wrong or
 * disputed for 3 of 22 differences, Open Library for most of the rest; two
 * independent records naming one year is what the sentence needs.
 */
export function withSecondSourceYear<T extends Work>(work: T, second: WikidataYear): T {
  if (checkedFirstYear(work.id)) return work;
  if (second.kind !== 'year' || work.firstPublishYear === undefined) return work;
  // A disagreement is shown, not resolved: the page quotes both years (Julian, 2026-12-04: „Beide nennen“).
  if (second.year !== work.firstPublishYear) return { ...work, wikidataFirstYear: second.year };
  return { ...work, firstPublishYearSource: 'checked' };
}
