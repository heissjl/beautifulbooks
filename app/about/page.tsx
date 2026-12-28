import type { Metadata } from 'next';
import Link from '@/components/Link';
import SiteFooter from '@/components/SiteFooter';
import HeaderSearch from '@/components/HeaderSearch';
import SiteHeader from '@/components/SiteHeader';
import { rich } from '@/components/rich';
import { commerceEnabled } from '@/lib/sitemode';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locale';
import { translator } from '@/lib/i18n/server';
import { readImprint } from '@/lib/imprint';

/**
 * What the site knows, what it does not, and what its judgements mean
 * (SPEC §10 B4).
 *
 * The detail page says some of this in footnotes. Trust comes from stating
 * the gaps in one place and in order, which is what SPEC §9.2 asks for. Every
 * number here has been measured; none of it claims completeness.
 *
 * Shortened 2026-10-02 (Julian: "can you shorten the about page"), from
 * about 1,000 words to about 500. Rewriting it in the first person is still
 * ROADMAP 4.12, Julian's. German since 6.85: every sentence goes through
 * `t`. Rewritten 2026-12-28 (Julian: "unsloppe sie"): plain sentences, and two
 * statements the site had outgrown are gone (the "+2" badge, a note under
 * each buy link).
 */
export const metadata: Metadata = {
  title: 'About',
  alternates: { canonical: '/about' },
  description:
    'Where the cover images come from, what is missing, and how the buy links are ordered.',
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl text-ink">{title}</h2>
      <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-ink-2">{children}</div>
    </section>
  );
}

const ext = 'underline underline-offset-2 hover:text-accent';

/**
 * The site's own accounts, the one place they are written (ROADMAP 5.6b,
 * 2026-10-05, Julian: "we can list social media accounts in a contact section
 * within the about page"). `rel="me"` is not decoration: Mastodon marks the
 * link in a profile field verified only when the page that field points at
 * links back this way. Change an address here and that check goes with it, so
 * a second copy elsewhere would break it silently. Listed are the accounts
 * that post; Pinterest and the GitHub organisation exist but are empty.
 */
const ACCOUNTS: { name: string; handle: string; href: string }[] = [
  { name: 'Mastodon', handle: '@buyitscovers@mastodon.social', href: 'https://mastodon.social/@buyitscovers' },
  { name: 'Bluesky', handle: '@buyitscovers.com', href: 'https://bsky.app/profile/buyitscovers.com' },
  { name: 'X', handle: '@buyitscovers', href: 'https://x.com/buyitscovers' },
];

export default function AboutPage({ locale = DEFAULT_LOCALE }: { locale?: Locale } = {}) {
  const t = translator(locale);
  const { email } = readImprint();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader search={<HeaderSearch />} />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-24 pt-12 sm:px-6">
        <h1 className="text-4xl leading-[1.1] text-ink">{t('About')}</h1>

        <p className="mt-6 text-[15px] leading-relaxed text-ink-2">
          {t('Many books have been printed again and again, often with a new cover. This site shows those covers side by side, so you can pick the edition you want on your shelf.')}
        </p>

        <Section title={t('Where the images come from')}>
          <p>
            {rich(t('Nearly all come from {openlibrary}, a few from {googlebooks}. Both have gaps, so some covers you remember may not be here.'), {
              openlibrary: <a className={ext} href="https://openlibrary.org" target="_blank" rel="noopener noreferrer">Open Library</a>,
              googlebooks: <a className={ext} href="https://books.google.com" target="_blank" rel="noopener noreferrer">Google Books</a>,
            })}
          </p>
          {/* The way to have a cover taken down (ROADMAP 2.18k): an entry in data/hidden-covers.json and a deploy. */}
          <p>
            {rich(t('If you hold the rights to a cover and want it removed, write to {email} with the address of the page. It will be taken down here. The catalogue it came from keeps its own copy, so ask there as well.'), {
              email: <a className={ext} href={`mailto:${email}`}>{email}</a>,
            })}
          </p>
        </Section>

        <Section title={t('What is missing')}>
          <ul className="list-disc space-y-3 pl-5 marker:text-ink-3">
            <li>{t('Most editions in the catalogues have no picture. The line under a book’s title says how many editions were checked.')}</li>
            <li>{t('Most books printed before about 1970 have no ISBN, so shops cannot look them up by number. For these you get searches by title, publisher and year, and a reverse image search.')}</li>
            <li>{t('Near-identical scans of a cover share one tile. If it is unclear whether two scans show the same cover, both stay.')}</li>
            <li>{t('For books with very many editions, the site stops after 1,500.')}</li>
          </ul>
        </Section>

        <Section title={t('Buy links')}>
          {/* The wording of each note lives in lib/verdicts.ts and shows in the sidebar; only a mismatch or an open comparison speaks there (SPEC F2.9). */}
          <p>{t('Publishers sometimes change a cover and keep the ISBN, so a buy link can lead to a different cover from the one you picked. The site looks up the image on file for the ISBN, usually the publisher’s current one. If it is a different cover, or the two could not be compared, you see it next to the buy links. The shops themselves are not checked, so look at the photo there before you order.')}{' '}{t('If there is no note, that does not mean the covers match: there may be no image on file, or the lookup may have failed.')}</p>
          {/* Hobby mode (E20): neutral links, and the page says so; the shop-mode sentence waits here so the two never drift apart. */}
          {commerceEnabled() ? (
            <p>{t('Some links earn this site a commission if you buy. The order of the shops does not depend on what they pay, and no shop pays to be listed.')}</p>
          ) : (
            <p>{t('No link on this site earns money. There are no affiliate links, ads or paid placements.')}</p>
          )}
          <p>{t('The order follows the ISBN, whose first digits show where it was issued. If it comes from your language area and the publisher still uses this cover, shops for new books come first. If the publisher’s image is not this cover, a second-hand marketplace comes first. For ISBNs from elsewhere, marketplaces that sell copies from many countries lead.')}</p>
          <p>
            {rich(t('Clicks on shop links are counted without recording anything about you. The {privacy} has the details.'), {
              privacy: <Link href="/privacy" className={ext}>{t('privacy notice')}</Link>,
            })}
          </p>
        </Section>

        <Section title={t('Contact')}>
          <p>
            {rich(t('Found a wrong cover or edition, or have a question? Write to {email}. The site also posts on:'), {
              email: <a className={ext} href={`mailto:${email}`}>{email}</a>,
            })}
          </p>
          <ul className="list-disc space-y-3 pl-5 marker:text-ink-3">
            {ACCOUNTS.map(account => (
              <li key={account.name}>
                <a className={`${ext} hit`} href={account.href} target="_blank" rel="me noopener noreferrer">{account.name}</a>{' '}
                <span className="text-ink-3">{account.handle}</span>
              </li>
            ))}
          </ul>
        </Section>

        <p className="mt-12 text-sm">
          <Link href="/" className="text-accent underline underline-offset-2">{t('Search for a book')}</Link>
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
