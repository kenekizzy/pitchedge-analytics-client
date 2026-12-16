'use client';

import { useEffect, useState } from 'react';

/**
 * Returns true once `loading` has remained true for at least `delayMs` (default 4s),
 * useful for showing a friendly "Waking prediction server..." hint during cold starts.
 */
export function useSlowLoading(loading: boolean, delayMs = 4000): boolean {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (!loading) {
      setIsSlow(false);
      return;
    }
    const timer = setTimeout(() => setIsSlow(true), delayMs);
    return () => clearTimeout(timer);
  }, [loading, delayMs]);

  return isSlow;
}
