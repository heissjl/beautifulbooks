/**
 * Has a person touched this page? (ROADMAP 2.18t, 2026-12-28.) Client-safe.
 *
 * From 18 December a scraper with a real, current browser opened one book
 * page per address: 4,680 "visitors" on Windows Chrome in a week, where
 * readers were a few a day. Neither its user agent nor Vercel's bot detection
 * tells it from a reader (`isBot` was false for every one of them), but it
 * does nothing on the page. So both counters — Vercel Web Analytics
 * (`components/AnalyticsOnGesture.tsx`) and the site's own signal
 * (`components/useInsights.tsx`) — wait for the first sign of a hand: a
 * pointer that moves or presses, a touch, a wheel, a key.
 *
 * `scroll` is deliberately not in the list: `window.scrollTo` in a script
 * fires a trusted `scroll` event, and scrolling is the one thing scrapers do.
 * A reader who scrolls uses the wheel, a finger, a key or the scrollbar.
 *
 * The price: somebody who opens a page and leaves without a single movement
 * is not counted. A scraper that also drives the mouse still is.
 *
 * Nothing is stored or sent: the answer is one boolean in this page's memory.
 */
export const GESTURES = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'click'] as const;

export interface GestureWatch {
  /** Whether a gesture has been seen since the page loaded. */
  seen(): boolean;
  /** Calls back once, at the first gesture, or at once if there was one. Returns the unsubscribe. */
  onFirst(callback: () => void): () => void;
}

type Target = Pick<EventTarget, 'addEventListener' | 'removeEventListener'>;

export function watchGestures(target: Target): GestureWatch {
  let seen = false;
  const waiting = new Set<() => void>();
  const options = { capture: true, passive: true };
  const listener = (event: Event) => {
    // An event a script made up (`dispatchEvent`) is not a hand.
    if (!event.isTrusted || seen) return;
    seen = true;
    for (const name of GESTURES) target.removeEventListener(name, listener, options);
    for (const callback of [...waiting]) callback();
    waiting.clear();
  };
  for (const name of GESTURES) target.addEventListener(name, listener, options);
  return {
    seen: () => seen,
    onFirst(callback) {
      if (seen) {
        callback();
        return () => {};
      }
      waiting.add(callback);
      return () => {
        waiting.delete(callback);
      };
    },
  };
}

/* One watch per page load, from the moment this module runs; on the server there is no page and no hand. */
const page: GestureWatch = typeof window === 'undefined' ? { seen: () => false, onFirst: () => () => {} } : watchGestures(window);

export const gestureSeen = (): boolean => page.seen();
export const onFirstGesture = (callback: () => void): (() => void) => page.onFirst(callback);
