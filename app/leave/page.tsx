import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SiteFooter from '@/components/SiteFooter';
import HeaderSearch from '@/components/HeaderSearch';
import SiteHeader from '@/components/SiteHeader';
import { rich } from '@/components/rich';
import { networkShopLabel } from '@/lib/buylinks';
import { choiceHref, clickPath, shopIdOf } from '@/lib/networkchoice';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locale';
import { translator } from '@/lib/i18n/server';

/**
 * Asks before a shop link goes through Awin (ROADMAP 4.14,
 * `lib/networkchoice.ts`). Both answers look the same on purpose: consent
 * counts only when declining is as easy. Plain `<a>`, not `Link` — a
 * prefetch would be a click nobody made.
 */
type Props = { searchParams: Promise<{ to?: string | string[] }>; locale?: Locale };

/** Who Awin is, in the reader's language. */
const AWIN_HOME: Record<Locale, string> = { en: 'https://www.awin.com/gb', de: 'https://www.awin.com/de' };

export const metadata: Metadata = {
  title: 'Before you go to the shop',
  robots: { index: false, follow: false },
};

export default async function LeavePage({ searchParams, locale = DEFAULT_LOCALE }: Props) {
  const t = translator(locale);
  const click = clickPath((await searchParams).to);
  const shop = click && networkShopLabel(shopIdOf(click));
  if (!click || !shop) notFound();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader search={<HeaderSearch />} />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-24 pt-12 sm:px-6">
        <h1 className="text-4xl leading-[1.1] text-ink">{t('Before you go to {shop}', { shop })}</h1>
        <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-ink-2">
          <p>
            {rich(t('May the affiliate network {awin} store a cookie in your browser? It records your click, so that a purchase at {shop} is credited to this site and earns it a small commission.', { shop }), {
              // A new tab, so the question stays open (Julian, 2026-12-28).
              awin: <a className="underline underline-offset-2 hover:text-accent" href={AWIN_HOME[locale]} target="_blank" rel="noopener noreferrer">Awin</a>,
            })}
          </p>
          <p>{t('Without your consent this site gets no commission. You then go straight to {shop}, and Awin learns nothing about it.', { shop })}{' '}<strong className="font-semibold text-ink">{t('The price is the same for you either way.')}</strong></p>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <a href={choiceHref(click, 'yes')} rel="noopener noreferrer sponsored" className="btn">{t('Allow the cookie and continue')}</a>
          <a href={choiceHref(click, 'no')} rel="noopener noreferrer" className="btn">{t('Continue without the cookie')}</a>
        </div>
        <p className="mt-6 text-xs leading-relaxed text-ink-3">
          {rich(t('Your answer counts for this one click; next time you will be asked again. To withdraw it later, delete the cookies of awin1.com in your browser. What Awin does with the data: {link}.'), {
            link: <a className="underline underline-offset-2 hover:text-accent" href="https://www.awin.com/privacy" target="_blank" rel="noopener noreferrer">awin.com/privacy</a>,
          })}
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
