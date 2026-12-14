'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { pageView } from '../lib/shipsite-events';

let lastPath: string | undefined;

export function Measurement() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname && pathname !== lastPath) {
      lastPath = pathname;
      pageView();
    }
  }, [pathname]);
  return null;
}
