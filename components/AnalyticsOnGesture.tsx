'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import { onFirstGesture } from '@/lib/insights/gesture';

/**
 * Loads Vercel's analytics script at the reader's first gesture (ROADMAP
 * 2.18t, `lib/insights/gesture.ts`). The script counts the page view when it
 * runs, so a visitor that never touches the page is never counted. Address
 * and `document.referrer` are still those of the page the visit began on; it
 * is preloaded, so it runs before a first tap on a link has changed the page.
 */
export default function AnalyticsOnGesture({ src }: { src: string }) {
  const [touched, setTouched] = useState(false);
  useEffect(() => onFirstGesture(() => setTouched(true)), []);
  return (
    <>
      <link rel="preload" as="script" href={src} />
      {touched && <Script src={src} strategy="afterInteractive" />}
    </>
  );
}
