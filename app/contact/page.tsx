import type { Metadata } from 'next';
import Link from '@/components/Link';
import SiteFooter from '@/components/SiteFooter';
import HeaderSearch from '@/components/HeaderSearch';
import SiteHeader from '@/components/SiteHeader';
import { rich } from '@/components/rich';
import { readImprint } from '@/lib/imprint';
import { commerceEnabled } from '@/lib/sitemode';
import { wallsEnabled } from '@/lib/walls/switch';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locale';
import { translator } from '@/lib/i18n/server';

/**
 * The legal notice (SPEC F6, ROADMAP 2.3): name, address and e-mail from
 * `IMPRINT_*`, never from the repository. The German words „Impressum“ and
 * the paragraph line stay in both languages, because the law they cite is
 * German (docs/recht-hobbyseite.md §2).
 */
export const metadata: Metadata = {
  title: 'Impressum',
  alternates: { canonical: '/contact' },
  description: 'Legal notice: who runs this site and how to reach them.',
};

const ext = 'underline underline-offset-2 hover:text-accent';

export default function ContactPage({ locale = DEFAULT_LOCALE }: { locale?: Locale } = {}) {
  const t = translator(locale);
  const imprint = readImprint();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader search={<HeaderSearch />} />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-24 pt-12 sm:px-6">
        <h1 className="text-4xl leading-[1.1] text-ink">Impressum</h1>
        <p className="mt-2 text-sm text-ink-3">{t('Legal notice')} · Angaben gemäß § 5 DDG und § 18 Abs. 1 MStV</p>
        <section className="mt-10 text-[15px] leading-relaxed text-ink-2">
          <p className="kicker">{t('Responsible for this site')}</p>
          <address className="mt-3 not-italic text-ink">
            {imprint.name}
            <br />
            {imprint.street}
            <br />
            {imprint.city}
          </address>
          <p className="mt-4">
            {t('E-mail')}:{' '}
            <a href={`mailto:${imprint.email}`} className={ext}>{imprint.email}</a>
          </p>
          <p className="mt-4">{t('Responsible for editorial content under § 18(2) MStV: {name}, address as above.', { name: imprint.name })}</p>
          {wallsEnabled() && (
            <p className="mt-4">{t('The e-mail address is also the point of contact for users and authorities under the Digital Services Act (Art. 11 and 12). You can write in German or English.')}</p>
          )}
        </section>
        <section className="mt-10 space-y-4 text-[15px] leading-relaxed text-ink-2">
          <p>
            {/*
              "Non-commercial" is true only in hobby mode (E20). In shop mode the links
              earn, and genialokal's terms ask that what a partner's site says be
              correct and current (ROADMAP 4.3, 2026-10-07). It no longer calls itself private: with a
              commission it acts as a business (UWG annex no. 22, ROADMAP 4.14).
            */}
            {rich(commerceEnabled()
              ? t('This site is run by one person; some of its shop links earn it a small commission. Book data comes from {openlibrary} and {googlebooks}; cover images are shown from those catalogues and belong to their publishers. If you hold rights to an image and want it removed from view here, write to the address above.')
              : t('This is a private, non-commercial site. Book data comes from {openlibrary} and {googlebooks}; cover images are shown from those catalogues and belong to their publishers. If you hold rights to an image and want it removed from view here, write to the address above.'), {
              openlibrary: <a className={ext} href="https://openlibrary.org" target="_blank" rel="noopener noreferrer">Open Library</a>,
              googlebooks: <a className={ext} href="https://books.google.com" target="_blank" rel="noopener noreferrer">Google Books</a>,
            })}
          </p>
          <p>
            {rich(t('What the site does with data is described in the {privacy}.'), {
              privacy: <Link href="/privacy" className={ext}>{t('privacy notice')}</Link>,
            })}
          </p>
        </section>
        {/* What a reader may put on the site and what happens to a report (Art. 14, 16, 17 DSA; ROADMAP 4.14). */}
        {wallsEnabled() && (
          <section id="collections" className="mt-10 scroll-mt-24 space-y-4 text-[15px] leading-relaxed text-ink-2">
            <h2 className="font-display text-2xl text-ink">{t('Rules for collections')}</h2>
            <p>{t('The title, name and text of a collection must not break the law, insult or threaten anyone, or give away private details about someone.')}</p>
            <p>{t('You can report a collection by e-mail, through the link under it or at the address above. Please include its link and the reason. You will get a confirmation and then our decision.')}</p>
            <p>{t('A person decides about each report. One step is automatic: after reports from five browsers, a collection leaves Collections by readers until we have looked at it. Its maker sees a note on the collection and can object by e-mail.')}</p>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
