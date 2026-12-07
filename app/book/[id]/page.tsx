import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BookDetailPage from '@/components/BookDetail';
import { wallsEnabled } from '@/lib/walls/switch';
import { collectionsOfWork } from '@/lib/collections-live';
import { WALL_WORKS } from '@/lib/curated';
import type { Cover, Edition, Work } from '@/lib/model';
import { bookJsonLd, jsonLdHtml, workDescription, workPageTitle, workUrl } from '@/lib/seo';
import { getWorkPage, isWorkId } from '@/lib/work';
import { readableAuthor, shownTitle } from '@/lib/titleshown';
import { getWork } from '@/lib/sources/openlibrary';
import { measure } from '@/app/api/measure';

/**
 * The work page (SPEC §3 F2, §10 D10).
 *
 * A server component for one reason: metadata. The interactive part is
 * `components/BookDetail.tsx` and is unchanged — the wall still loads its
 * edition pages in the browser. What the server adds is the part a crawler
 * or a chat window reads before any JavaScript runs: a title naming the
 * book, a description quoting the source's own edition count, a cover mosaic
 * as the Open Graph image, and schema.org data.
 *
 * Cost: the work record and page 0, both from Open Library and both cached.
 * `googleBooks: false` keeps the Google quota out of it entirely (§8.7).
 */
export const revalidate = 86400;

/**
 * Prerender the eighteen the home page links to, not all hundred of the
 * sitemap (ROADMAP 5.1). A hundred would mean a hundred Open Library page-0
 * requests inside the build, and a build that runs during one of the
 * catalogue's silent episodes would ship a hundred pages without titles,
 * cached for a day. The rest are generated when first asked for and then
 * revalidate like everything else.
 */
export function generateStaticParams() {
  return WALL_WORKS.map(w => ({ id: w.id }));
}

interface PageProps {
  params: Promise<{ id: string }>;
}

async function loadWork(id: string): Promise<{ work: Work; covers: Cover[]; editions: Edition[] } | null> {
  if (!isWorkId(id)) return null;
  try {
    // Siblings and the work's blurb feed the wall, not the metadata: the render that a crawler
    // triggers asks Open Library for the work and its first editions page only (ROADMAP 2.18s step 3,
    // measured 2026-12-06: four requests per cold page became two). The browser's /api/works asks for the rest.
    const page = await getWorkPage(id, { offset: 0, googleBooks: false, siblings: false, workDescription: 'never' });
    if (!page) return null;
    // Metadata stay English: a title not in Latin script is named after the English editions (6.2, PLAN-6.107 step 3).
    const title = shownTitle(page.work.title, { editions: page.editions, languages: ['en'] }).title;
    return { work: { ...page.work, title, authors: page.work.authors.map(readableAuthor) }, covers: page.covers, editions: page.editions };
  } catch {
    // Open Library is having a moment. The page still works, it just goes out
    // with the site's default metadata rather than none at all.
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const loaded = await loadWork(id);
  if (!loaded) return {};
  const { work } = loaded;

  const title = workPageTitle(work);
  const description = workDescription(work);
  return {
    title,
    description,
    alternates: { canonical: workUrl(work.id) },
    // og:image comes from opengraph-image.tsx, which draws the mosaic.
    openGraph: { type: 'book', title, description, url: workUrl(work.id) },
    twitter: { card: 'summary_large_image', title, description },
  };
}

/**
 * Streamed separately so the page shell does not wait on Open Library, which
 * takes 2-7 s from Germany often enough to matter (SPEC §4 N3).
 */
async function WorkJsonLd({ id }: { id: string }) {
  const loaded = await loadWork(id);
  if (!loaded) return null;
  return (
    <script
      type="application/ld+json"
      // Not typed by a visitor here, but written by whoever edits the catalogues: escaped so no title can close the script.
      dangerouslySetInnerHTML={{ __html: jsonLdHtml(bookJsonLd(loaded.work, loaded.covers, loaded.editions)) }}
    />
  );
}

export default async function Page({ params }: PageProps) {
  measure('page-book');
  const { id } = await params;
  if (!isWorkId(id)) notFound();
  /*
    A well-formed id that the catalogue does not know is a 404, not a page
    that says "Book not found" with status 200 (ROADMAP 1.7): a crawler
    indexes the latter. The lookup is the same cached request that
    `generateMetadata` has already made, so it costs no second wait. Only a
    definite "no such work" is a 404; a silent catalogue renders the page and
    lets the client report the outage, because an outage is not an absence.
  */
  let known = true;
  try {
    known = (await getWork(id)) !== null;
  } catch {
    known = true;
  }
  if (!known) notFound();
  // The published collections this work stands in (ROADMAP 6.107 Teil A): from the instance's memory
  // of the live records (2.18c), so the page links what the site shows and never a draft.
  const collections = await collectionsOfWork(id);

  return (
    <>
      <Suspense fallback={null}>
        <WorkJsonLd id={id} />
      </Suspense>
      <BookDetailPage walls={wallsEnabled()} collections={collections} />
    </>
  );
}
