import type { Metadata } from 'next';
import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import AuthorWorks from '@/components/AuthorWorks';
import InCollections from '@/components/InCollections';
import CoverImage from '@/components/CoverImage';
import SiteFooter from '@/components/SiteFooter';
import HeaderSearch from '@/components/HeaderSearch';
import SiteHeader from '@/components/SiteHeader';
import BackLink from '@/components/BackLink';
import { collectionsOfWork } from '@/lib/collections-live';
import { indexSignatures } from '@/lib/coverindex';
import { decadeLine, groupByDecade, printingOf, worthAPage } from '@/lib/decades';
import { authorLine, SITE_URL } from '@/lib/seo';
import { getWorkDetail, isWorkId, MAX_EDITIONS_SCANNED } from '@/lib/work';
import { foldDuplicateCovers } from '@/lib/works';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locale';
import { translator } from '@/lib/i18n/server';
import { measure } from '@/app/api/measure';
import { coverHref } from '@/lib/coverlink';

/**
 * One book through the decades (ROADMAP 5.4a, PLAN-5 §3).
 *
 * The first of the generated page genres, and the reason it is first: it
 * needs **no model and no Google request**. Every line on it is counted from
 * edition records the site already loads for the wall, so there is nothing
 * here a script could not prove — which is the strictest possible reading of
 * PLAN-5's rule R1.
 *
 * **What it says that the work page does not** (R8): the wall groups covers
 * by language and hides the year in a caption; this groups them by the
 * decade of their earliest printing and counts what changed — how many
 * publishers, which format, how many languages. That is the product's
 * promise as a picture: one book, eight decades of faces.
 *
 * **Thin data makes no page** (R6): under 20 covers or 4 decades this is a
 * 404, not a thin page. And the footer says the page was generated and from
 * what (R10).
 *
 * The path is English, not the plan's `/jahrzehnte`: the interface is
 * English (E9) and the searches this is meant to meet are "gatsby book
 * covers over time".
 */
export const revalidate = 86400;

/**
 * No path is built ahead; each is rendered on its first request and then kept
 * for `revalidate` (ROADMAP 2.18p). Without this export Next treats the
 * dynamic segment as dynamic: measured 2026-10-05 (2.18b), every call answered
 * `no-store` and rendered in a function, crawlers included.
 */
export function generateStaticParams(): Array<{ id: string }> {
  return [];
}

/** Covers loaded eagerly at the top of the page; the rest lazy-load on scroll. */
const EAGER_TILES = 12;

interface PageProps {
  params: Promise<{ id: string }>;
  /** Set by the German tree (ROADMAP 6.85); Next itself passes none. */
  locale?: Locale;
}

/**
 * Records read for one decade page: the same cap as the wall's walk
 * (`MAX_EDITIONS_SCANNED`). It was 600 until 2026-09-30, the cap of the
 * candidate scan, and *The Great Gatsby* then read 600 of its 1,180 records
 * and showed 159 covers beside a wall of 293 (ROADMAP 6.71). Measured cold:
 * 1,500 gives Gatsby 348 covers in 6 s, *Pride and Prejudice* 194 in 10 s.
 * Raising it only adds covers, so a work the candidate scan qualified still
 * qualifies.
 */
const DECADE_RECORDS = MAX_EDITIONS_SCANNED;

/**
 * Thrown when the catalogue stopped answering part of the way (ROADMAP 6.43,
 * 6.71). Rendering what arrived would be a failure presented as a finding,
 * and ISR would keep it for a day; a thrown render keeps the last good page,
 * or shows the error page, which is never cached (N12).
 */
class CatalogueSilent extends Error {}

async function load(id: string) {
  if (!isWorkId(id)) return null;
  /*
    No catch-all here any more (6.71): it turned a silent catalogue into
    `null`, and `null` into a 404 — "no such page" for a book that has one.
    `getWorkDetail` answers null only when the work does not exist.
  */
  /*
    Three deliberate limits, all measured on 2026-09-09:
    - `googleBooks: false`, or a cold render spends a request of the daily
      thousand for data this page does not use (E10);
    - `dedupeCovers: false`, because folding downloads and hashes every
      cover server-side, which is seconds a page render cannot afford — the
      wall folds in the browser instead (SPEC §9.3 step 11);
    - `DECADE_RECORDS` records (above).
  */
  const detail = await getWorkDetail(id, { maxEntries: DECADE_RECORDS, dedupeCovers: false, googleBooks: false });
  if (!detail) return null;
  if (!detail.complete) throw new CatalogueSilent(`Open Library stopped answering for ${id}`);
  /*
    Folded from the **built index** rather than by hashing here (Julian,
    2026-09-09: „hier fallen ähnliche cover schneller auf"). A decade group
    puts printings of one era side by side, so two scans of one jacket land
    next to each other where the wall would have spread them out.

    `indexSignatures` reads signatures that are already on disk, so this
    costs no request and no decoding — unlike `dedupeCovers: true`, which
    downloads and hashes every cover and is what made this page time out.
    Covers the index does not know keep their own tile; that is a gap, not
    a claim of uniqueness (N12).
  */
  const covers = foldDuplicateCovers(detail.covers, indexSignatures(detail.covers.map(c => c.id)), detail.editions);
  const decades = groupByDecade(covers, detail.editions);
  return { work: detail.work, editions: detail.editions, decades };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const loaded = await load(id);
  if (!loaded || !worthAPage(loaded.decades)) return {};
  const { work, decades } = loaded;
  const author = authorLine(work.authors);
  const title = `${work.title} covers by decade`;
  const description =
    `${decades.coverCount} covers of ${work.title}${author ? ` by ${author}` : ''}, grouped by the decade of the printing they belong to` +
    `${decades.from && decades.to ? `, from the ${decades.to}s back to the ${decades.from}s` : ''}. Counted from Open Library edition records.`;
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/book/${id}/decades` },
    openGraph: { type: 'article', title, description, url: `${SITE_URL}/book/${id}/decades` },
  };
}

export default async function Page({ params, locale = DEFAULT_LOCALE }: PageProps) {
  measure('page-decades');
  const t = translator(locale);
  const { id } = await params;
  const loaded = await load(id);
  if (!loaded || !worthAPage(loaded.decades)) notFound();
  const { work, editions, decades } = loaded;
  const author = authorLine(work.authors);
  // The published collections the work stands in (6.107 Teil A), as on the work page.
  const collections = await collectionsOfWork(id);
  /*
    The first screenful loads eagerly, the rest stays lazy (Julian,
    2026-09-09). Counted across the decades rather than within one, because
    the newest decade may hold two covers and the eager dozen would then be
    two. Twelve is two rows of six on a desktop, four rows of three on a
    phone — enough that the top of the page is there on arrival, few enough
    that nothing is fetched for a reader who never scrolls.
  */
  /*
    The tile's alt text (ROADMAP 6.107 Teil C): the page is indexed and ranks,
    so its images are the likeliest to reach an image search, and an empty alt
    also left each link without a name. Publisher and year as the records
    give them (`printingOf`), nothing guessed.
  */
  const altOf = (cover: (typeof decades.undated)[number]): string => {
    const { year, publisher } = printingOf(cover, editions);
    const parts = { title: work.title, year: year ? String(year) : '', publisher: publisher ?? '' };
    if (publisher && year) return t('{title} book cover, {publisher}, {year}', parts);
    if (year) return t('{title} book cover, {year}', parts);
    if (publisher) return t('{title} book cover, {publisher}', parts);
    return t('{title} book cover', parts);
  };
  const eagerIds = new Set(
    decades.groups.flatMap(g => g.covers).slice(0, EAGER_TILES).map(c => c.id),
  );

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        left={<BackLink href={`/book/${id}`} label={t('The wall')} />}
        search={<HeaderSearch />}
      />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-8 sm:px-6">
        <h1 className="text-3xl leading-tight text-ink sm:text-4xl">
          {work.title} <em className="text-accent">{t('by decade')}</em>
        </h1>
        <p className="mt-2 text-ink-2">{author}</p>
        <p className="mt-1 text-sm text-ink-3">
          {/* Only printings with a year can sit in a decade; the count says so (6.71). */}
          {t('{covers} covers from {records} printings with a known year', { covers: decades.coverCount, records: editions.filter(e => e.year).length })}
          {decades.from && decades.to ? t(', {to}s back to {from}s', { to: String(decades.to), from: String(decades.from) }) : ''}
        </p>

        <div className="mt-10 space-y-12">
          {decades.groups.map(group => (
            <section key={group.decade}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-line pb-2">
                <h2 className="font-display text-2xl text-ink">{t('{decade}s', { decade: String(group.decade) })}</h2>
                <p className="text-sm text-ink-3">{decadeLine(group, t)}</p>
              </div>
              <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4">
                {group.covers.map(cover => {
                  const eager = eagerIds.has(cover.id);
                  return (
                    <li key={cover.id}>
                      <Link href={coverHref(id, cover.id)} className="group block">
                        <div className="cover-shadow relative aspect-[2/3] overflow-hidden rounded-card bg-surface-2 transition-transform duration-300 group-hover:-translate-y-1">
                          <CoverImage src={cover.urlSmall ?? cover.url} alt={altOf(cover)} sizes="(max-width: 640px) 30vw, 15vw" priority={eager} />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}

          {decades.undated.length > 0 && (
            <section>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-line pb-2">
                <h2 className="font-display text-2xl text-ink">{t('No year on record')}</h2>
                <p className="text-sm text-ink-3">{decades.undated.length === 1 ? t('{n} cover', { n: 1 }) : t('{n} covers', { n: decades.undated.length })}</p>
              </div>
              <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4">
                {decades.undated.map(cover => (
                  <li key={cover.id}>
                    <Link href={coverHref(id, cover.id)} className="group block">
                      <div className="cover-shadow relative aspect-[2/3] overflow-hidden rounded-card bg-surface-2 transition-transform duration-300 group-hover:-translate-y-1">
                        <CoverImage src={cover.urlSmall ?? cover.url} alt={altOf(cover)} sizes="(max-width: 640px) 30vw, 15vw" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/*
          "More by …" here too (Julian, 2026-09-26, PLAN-6.53 §9.7). Asked
          from the browser when the row comes near, so the page render itself
          makes no extra request and ISR caches nothing about the author.
        */}
        <InCollections collections={collections} />
        {work.authors[0] && work.authors[0] !== 'Unknown' && (
          <AuthorWorks author={work.authors[0]} authorKey={work.authorKeys?.[0]} workId={work.id} workTitle={work.title} />
        )}

        {/*
          R10, and SPEC N13 (Julian, 2026-09-09: „die beschreibung ist zu
          wissenschaftlich. die nutzer interessieren sich nicht für die
          schwellen"). What is on screen, where it came from, what is missing,
          and the way back. The thresholds that decide whether this page
          exists at all, the sort order and the handling of records without a
          year were all in here; they are rules of the machine, and they
          belong in SPEC §9.3, not under a reader's eyes.
        */}
        <p className="mt-16 border-t border-line pt-4 text-xs leading-relaxed text-ink-3">
          {t('Covers from Open Library, each in the decade of the earliest printing that carries it. What the catalogues never scanned is missing here too.')}{' '}
          <Link href={`/book/${id}`} className="underline underline-offset-2 hover:text-accent">{t('See the whole wall')}</Link>.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
