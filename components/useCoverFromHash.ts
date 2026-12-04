'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { coverFromHash } from '@/lib/coverlink';

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  window.addEventListener('popstate', onChange);
  return () => {
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener('popstate', onChange);
  };
}

const snapshot = () => coverFromHash(window.location.hash);
const serverSnapshot = () => null;

/**
 * The cover an internal link named in the fragment (`/book/<id>#cover=…`,
 * ROADMAP 6.107 Teil B, `lib/coverlink.ts`), handed over to the query.
 *
 * Returns the fragment's cover while it is there, so the page selects it
 * before the query catches up; then replaces the address with `?cover=` and no
 * fragment, which is where the selection lives from then on (SPEC F2.6) and
 * what a reader copies. The server never sees a fragment, so its render and
 * the hydration render both have none — no mismatch. After a client-side
 * navigation the first render still sees the old address (Next pushes the
 * new one in a commit-phase effect); the store's re-check after subscribing
 * picks the fragment up. The wall is built only once page 0 has arrived,
 * which is later, so that render shows no wall to refold.
 */
export function useCoverFromHash(): string | null {
  const router = useRouter();
  const pathname = usePathname();
  const cover = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  useEffect(() => {
    if (!cover) return;
    const next = new URLSearchParams(window.location.search);
    next.set('cover', cover);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }, [cover, pathname, router]);
  return cover;
}
