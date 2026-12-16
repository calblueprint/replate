import { useCallback, useEffect, useRef } from 'react';
import { Href, router } from 'expo-router';

/** Schedules a `router.replace` transition and cancels it if the caller unmounts. */
export function useDelayedReplace() {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return useCallback((href: Href, delayMs: number) => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      router.replace(href);
    }, delayMs);
  }, []);
}
