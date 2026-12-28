/**
 * The prefilled mail behind "Report illegal content by e-mail" (ROADMAP 4.14;
 * docs/recht-shop-modus.md §3.5). It asks for what Art. 16(2) DSA wants in a
 * notice: the exact address, the reason, a name and the statement of good
 * faith; the sender's e-mail comes with the mail. Client-safe and pure: the
 * recipient is passed in, because the imprint is read on the server only.
 */
import { SITE_URL } from '../seo';
import type { Translate } from '../i18n/translate';

export function reportMail(to: string, wallId: string, t: Translate): string {
  const subject = t('Report: collection {id}', { id: wallId });
  const body = [
    `${t('Address of the collection:')} ${SITE_URL}/c/${wallId}`,
    '',
    t('What is illegal about it, and why:'),
    '',
    '',
    t('My name:'),
    '',
    t('To the best of my knowledge, what I write here is true, and I leave nothing out.'),
  ].join('\r\n');
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
