import { useEffect, useState } from 'react';

/**
 * Debounces a rapidly changing value (such as search queries) to reduce render work.
 * Properly cleans up pending timers on change or unmount.
 * @param value Input value to debounce
 * @param delayMs Debounce delay in milliseconds (default 250ms)
 * @returns Debounced value
 */
export function useDebounce<T>(value: T, delayMs: number = 250): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debounced;
}
