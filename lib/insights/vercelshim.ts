/**
 * The inline script that stands in for Vercel's analytics until it loads, and
 * decides what may leave the browser (`components/Analytics.tsx`). A string,
 * because it runs during parsing, before any module.
 *
 * - `/admin/…` and `/curate…` are not counted (Julian, 2026-12-28: „ja,
 *   ausschließen“): only he opens them, and with a few readers a day his own
 *   visits were a visible share. `/admin/insights` leaves him out by his
 *   admin cookie; Vercel cannot. His visits to the public pages still count.
 * - `/leave` is not counted either (ROADMAP 4.14): its address carries the
 *   shop link with the book's title, and it is a step of a click, not a page.
 * - The search words are replaced before a page view is sent.
 */
export const ANALYTICS_SHIM = `window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
window.va('beforeSend', function (event) {
  try {
    var url = new URL(event.url);
    if (/^\\/(admin|curate|leave)(\\/|$)/.test(url.pathname)) return null;
    if (url.searchParams.has('q')) { url.searchParams.set('q', 'redacted'); return Object.assign({}, event, { url: url.toString() }); }
  } catch (e) {}
  return event;
});`;
