'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { track } from '../lib/shipsite-events';

let lastPath: string | undefined;

export function Measurement() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname && pathname !== lastPath) {
      lastPath = pathname;
      track('page_view');
    }
  }, [pathname]);
  return null;
}
