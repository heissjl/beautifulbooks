import type { Metadata } from 'next';
import Link from '@/components/Link';
import SiteFooter from '@/components/SiteFooter';
import HeaderSearch from '@/components/HeaderSearch';
import SiteHeader from '@/components/SiteHeader';
import { rich } from '@/components/rich';
import { readImprint } from '@/lib/imprint';
import { availabilityEnabled, commerceEnabled } from '@/lib/sitemode';
import { affiliateNetworks, affiliateShops, type AffiliateNetwork } from '@/lib/buylinks';
import { versusEnabled } from '@/lib/hotornot/switch';
import { inspirationEnabled } from '@/lib/inspiration/switch';
import { wallsEnabled } from '@/lib/walls/switch';
import { hasApiKey } from '@/lib/recognize';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locale';
import { translator } from '@/lib/i18n/server';

/**
 * The privacy notice (SPEC F6, ROADMAP 2.3; basis docs/recht-hobbyseite.md).
 * Each processing the site does is listed. Rewritten 2026-12-28 against the code
 * (docs/history.md): what a sentence says here is what the code does. Sections for the game, the
 * Shelf-Portrait and the friends' suggestions appear only where those are switched on, so the notice
 * never names a setting that is not set (N12).
 *
 * German since 6.85 through `t`; the German is a translation of this text,
 * not a second notice — the English stays the one that is maintained.
 */
export const metadata: Metadata = {
  title: 'Privacy',
  alternates: { canonical: '/privacy' },
  description: 'What data this site processes, who receives it, how long it is kept, and who is responsible.',
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl text-ink">{title}</h2>
      <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-ink-2">{children}</div>
    </section>
  );
}

/** The network's own notice, which Awin's publisher terms ask a site to link (GDPR annex 2.5.4). */
const NETWORK_NOTICE: Record<AffiliateNetwork, string> = { Awin: 'https://www.awin.com/privacy' };

const ext = 'underline underline-offset-2 hover:text-accent';

export default function PrivacyPage({ locale = DEFAULT_LOCALE }: { locale?: Locale } = {}) {
  const t = translator(locale);
  const imprint = readImprint();
  const shop = commerceEnabled();
  // The shops whose links carry a partner id right now (ROADMAP 4.13 step 5): named
  // from the variables that are set, so a partner joins or leaves the notice with them.
  // A network link (Awin) reaches the network's server before the shop's, so the notice names it (ROADMAP 4.3).
  const networks = affiliateNetworks();
  // Network shops hear of this site only after consent, so they stand in their own sentence below.
  const partners = affiliateShops().filter(shop => !networks.some(n => n.shops.includes(shop)));
  const game = versusEnabled();
  const list = (names: string[]) => new Intl.ListFormat(locale, { type: 'conjunction' }).format(names);
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader search={<HeaderSearch />} />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-24 pt-12 sm:px-6">
        <h1 className="text-4xl leading-[1.1] text-ink">{t('Privacy')}</h1>
        <p className="mt-2 text-sm text-ink-3">Datenschutzerklärung · {t('last updated {date}', { date: t('28 December 2026') })}</p>

        {/* Shop mode names the affiliate links (4.13). No claim about consent or "tracking" here: the page lists what happens and leaves the judgement to the reader. */}
        <p className="mt-6 text-[15px] leading-relaxed text-ink-2">{shop
          ? t('This site has no accounts and no ad banners, and it sets no cookies for advertising or statistics. Some shop links earn it a commission. Below is what it processes, who else receives it and how long it is kept.')
          : t('This site has no accounts and no advertising, and it sets no cookies for advertising or statistics. Below is what it processes, who else receives it and how long it is kept.')}</p>

        <Section title={t('Who is responsible')}>
          <address className="not-italic">
            {imprint.name}
            <br />
            {imprint.street}
            <br />
            {imprint.city}
            <br />
            <a href={`mailto:${imprint.email}`} className={ext}>{imprint.email}</a>
          </address>
          <p>{rich(t('The same details are on the {impressum} page.'), { impressum: <Link href="/contact" className={ext}>Impressum</Link> })}</p>
        </Section>

        <Section title={t('Hosting')}>
          <p>
            {t('The site runs on servers of Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA. When your browser requests a page, Vercel receives your IP address, the address of the page, the time and what your browser says about itself. If you search, the address contains your search words. Vercel keeps these logs for one hour.')}
          </p>
          <p>
            {t('The site’s own code runs in Frankfurt, but Vercel is a US company and may process data in the United States. It is certified under the EU-US Data Privacy Framework, which the European Commission recognises as adequate protection.')}{' '}
            {rich(t('Vercel’s own notice: {link}.'), { link: <a className={ext} href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">vercel.com/legal/privacy-notice</a> })}
          </p>
          {/* The rate limits (lib/ratelimit.ts) and the CSP reports (ROADMAP 2.12). */}
          <p>{t('To stop anyone from flooding the site with requests, the server counts requests per IP address. The count is held in working memory and never written to a database or log.')}</p>
          <p>{t('If a page tries to load something from a source the site does not allow, your browser reports it. The site keeps the rule, the blocked address and the path of the page in the one-hour log, and nothing about you.')}</p>
        </Section>

        <Section title={t('Visitor statistics')}>
          <p>
            {t('Vercel Web Analytics counts page views, starting with your first mouse movement, tap or key press on the page. It sets no cookie and stores nothing in your browser. For each view it records the page, the page you came from, your country and region, device type, browser and the time. It tells visits apart by a hash of the request, which is discarded after 24 hours and cannot be used to recognise you later or on other sites. Your search words are removed before the view is sent.')}{' '}
            {rich(t('Details: {link}.'), { link: <a className={ext} href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noopener noreferrer">vercel.com/docs/analytics/privacy-policy</a> })}
          </p>
        </Section>

        {/* ROADMAP 3.1b. Nothing is stored on the device (§ 25 TDDDG, plan §6). */}
        <Section title={t('What is counted when you leave a page')}>
          <p>{t('When you leave a book page, a search, the home page, a collection or a shared Shelf-Portrait, your browser sends the site a short summary: for example which book it was, roughly how many covers you saw and whether you used a shop link. It also says what kind of site your visit began on, such as a search engine or Reddit, or which of this site’s own posts you followed.')}</p>
          <p>{t('The site adds the summary to daily totals and keeps those for about thirteen months. It stores no ID, IP address or exact address you came from, so the totals cannot be traced to you. The words of searches that found nothing are kept for 90 days to improve the catalogue.')}</p>
        </Section>

        <Section title={t('Covers and searches')}>
          <p>{t('Book data and covers come from Open Library, run by the Internet Archive, and from Google Books. This site’s server fetches them for you. Open Library receives your search words, and both may receive the book you open. Neither receives your IP address from this site.')}</p>
          <p>{t('If you import a Calibre library or a Goodreads export, your browser reads the file and does not upload it. It sends the title, first author and ISBNs of each book to the server, which looks them up at Open Library and does not store them.')}</p>
        </Section>

        <Section title={t('What is kept in your browser')}>
          <p>{t('The site remembers a few things in your browser so that its functions work:')}</p>
          <ul className="list-disc space-y-3 pl-5 marker:text-ink-3">
            <li>{t('your last searches, to offer them again')}</li>
            <li>{t('the market you chose for shop links, also in a cookie named “market” that lasts a year, and the country you chose for local bookshops')}</li>
            <li>{t('the language you chose, in a cookie named “locale” that lasts a year')}</li>
            {wallsEnabled() && <li>{t('the collection you last added a cover to and, if you make a collection, a cookie with a random ID (see “Your collections”)')}</li>}
            <li>{t('until you close the tab: the book you are opening, and the collection you came from or are editing')}</li>
          </ul>
          <p>{t('Your browser sends the cookies to this site with each request. The rest stays on your device. Each item serves a function you used (§ 25(2) TDDDG). You can delete all of it by clearing the site’s data in your browser.')}</p>
        </Section>

        <Section title={t('Shop links and click counting')}>
          <p>{t('A shop link first goes through this site, which logs the shop, market, time and, where the link has one, the ISBN. That log is kept for one hour. The site also keeps daily totals by shop, market and kind of link for about thirteen months. Neither contains anything about you. Once you are at the shop, its own privacy notice applies.')}</p>
          <p>
            {shop
              ? t('Some links tell the shop that you came from this site, so that it earns a commission if you buy.')
              : t('The links carry no affiliate or tracking parameter.')}
            {partners.length > 0 && (
              <>
                {' '}
                {t('At present these are the links to {shops}. The shop may set a cookie to credit the purchase to this site. That happens on the shop’s own site, and this site learns nothing about you from it.', { shops: list(partners) })}
              </>
            )}
            {/* The reader is asked before each of these links (ROADMAP 4.14, app/leave). */}
            {networks.map(({ network, shops }) => (
              <span key={network}>
                {' '}
                {rich(t('Links to {shops} go through the affiliate network {network} only if you agree on the page shown before the shop. {network} then records the click and sets a cookie to credit the purchase. Without your consent you go straight to the shop, {network} learns nothing about it, and this site gets no commission. You are asked each time. The network’s privacy notice: {link}.', { shops: list(shops), network }), {
                  link: <a className={ext} href={NETWORK_NOTICE[network]} target="_blank" rel="noopener noreferrer">{NETWORK_NOTICE[network].replace('https://www.', '')}</a>,
                })}
              </span>
            ))}
          </p>
          {availabilityEnabled() && (
            <p>{t('The “Check the shops” button, when you press it, asks this site’s server to load each shop’s page for the ISBN. The shops see the server, not you.')}</p>
          )}
        </Section>

        {game && (
          <Section title={t('The cover game')}>
            <p>{t('When you pick a cover, the site stores the two covers shown, your pick and the day. When you report a picture as “not a cover”, it stores the picture and the reason. Neither entry says anything about you, so your picks cannot be linked to you or to each other. The ranking is counted from these entries, so they are kept as long as the game runs.')}</p>
          </Section>
        )}

        {wallsEnabled() && (
          <Section title={t('Your collections')}>
            <p>{t('If you make a collection, the site stores its title, the books and covers in it and, if you add them, a description and a name. An unsaved collection is deleted after 48 hours; a saved one stays until it is deleted. Anyone with the link can see it; it is listed on the site only if you choose to show it.')}</p>
            <p>{t('Your browser also gets a cookie with a random ID, which lasts two years. It shows which collections this browser may change, and it makes sure a report from this browser counts only once. The site stores only a one-way hash of the ID, next to the collections you made or reported. If you delete the cookie, your collections stay online, and you need your ID to change them again. If you only look at collections, no cookie is set.')}</p>
            {hasApiKey() && <p>{t('If you upload a photo of your books, the site sends it to Anthropic, a company in the United States, whose model reads the titles. Anthropic receives the picture without your name, cookie or IP address and, under its API terms, does not train its models on it. This site does not store the photo.')}</p>}
          </Section>
        )}

        {inspirationEnabled() && (
          <Section title={t('Your Shelf-Portrait')}>
            <p>{t('When you finish a Shelf-Portrait, the site stores the books, the covers you chose, the day and, if you typed them, your name and the line under the title. Anyone with the link can see it. It stores nothing else about you and sets no cookie. The entry stays until you ask for it to be deleted: send the link to the address above.')}</p>
          </Section>
        )}

        <Section title={t('Where the entries are stored')}>
          <p>{t('Daily totals, game picks, collections and Shelf-Portraits are in a Redis database that this site rents from Redis through Vercel.')}</p>
        </Section>

        <Section title={t('Legal basis and objection')}>
          <p>{shop
            ? t('The legal basis for the processing described here is legitimate interest (Art. 6(1)(f) GDPR): running and securing the site, knowing how it is used, earning a commission through shop links, and providing the functions you use, such as the game or a collection. You may object at any time, including to the counting (Art. 21 GDPR). Write to the address above.')
            : t('The legal basis for the processing described here is legitimate interest (Art. 6(1)(f) GDPR): running and securing the site, knowing how it is used, and providing the functions you use, such as the game or a collection. You may object at any time, including to the counting (Art. 21 GDPR). Write to the address above.')}</p>
          {networks.map(({ network }) => (
            <p key={network}>{t('The exception is {network}: its cookie and its record of your click rest on your consent (Art. 6(1)(a) GDPR, § 25(1) TDDDG). You can withdraw it at any time with effect for the future by deleting the cookies of awin1.com in your browser.', { network })}</p>
          ))}
        </Section>

        <Section title={t('Your rights')}>
          <p>{t('Under the GDPR you may ask what personal data is held about you, have it corrected, deleted or restricted, object to its processing, and receive it in a portable form (Art. 15–21). Write to the address above. Most of what the site stores cannot be linked to a person; for a collection or a Shelf-Portrait, include its link. You may also complain to a data protection authority, for instance the one where you live.')}</p>
          <p>{t('You do not have to provide any data beyond what your browser sends by itself. The site makes no automated decisions about you.')}</p>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
